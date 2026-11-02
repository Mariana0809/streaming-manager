// Edge Function de Supabase — corre en la nube (no en tu compu ni en el
// navegador), en un runtime llamado Deno. Revisa qué suscripciones están
// por vencer (o ya vencidas) y te avisa por Telegram. Cada línea trae un
// enlace "Avisar por WhatsApp" que abre el chat del cliente con el mensaje de
// renovación ya escrito: solo hay que tocar enviar (no se envía nada solo).
//
// Este archivo se pega tal cual en el editor de Funciones del Dashboard de
// Supabase (Edge Functions → Create a new function). No hace falta el CLI.
// Tiene que ser autocontenido: no importa nada del repositorio. Por eso el
// armado del teléfono y del mensaje está repetido acá; la copia de la
// aplicación es src/features/subscriptions/utils/whatsapp.js. Si se cambia el
// texto del mensaje, hay que cambiarlo en los dos lugares.
//
// Necesita 2 "secretos" configurados en el proyecto (Edge Functions →
// Manage secrets):
//   TELEGRAM_BOT_TOKEN  → el token que te dio @BotFather
//   TELEGRAM_CHAT_ID    → tu chat ID (el que sacamos con getUpdates)
//
// SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY los agrega Supabase automático,
// no hace falta configurarlos.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const TELEGRAM_BOT_TOKEN = Deno.env.get('TELEGRAM_BOT_TOKEN')
const TELEGRAM_CHAT_ID = Deno.env.get('TELEGRAM_CHAT_ID')

// Avisamos si una suscripción vence en este número de días o menos
// (incluye las que ya vencieron, porque end_date quedaría en el pasado).
const DAYS_AHEAD = 3

// La función corre en hora UTC; "hoy" se calcula en la zona de la usuaria para
// que los días que faltan coincidan con los que muestra la aplicación.
const TIMEZONE = 'America/Bogota'

// Código de país que se agrega a los teléfonos guardados sin él (Colombia).
const COUNTRY_CODE = '57'

// Telegram acepta hasta 4096 caracteres por mensaje; se corta antes, con margen.
const MESSAGE_CHUNK_LIMIT = 3500

const MONTHS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
]

type Subscription = {
  end_date: string
  is_paid: boolean
  price: number | string | null
  clients: { name: string; phone: string | null } | null
  accounts: { email: string; platforms: { name: string; sale_price: number | string } | null } | null
}

// ---- Fechas: se trabaja con texto YYYY-MM-DD, sin horas ni zonas horarias ----

function todayInTimezone(): string {
  // 'en-CA' formatea la fecha como YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', { timeZone: TIMEZONE }).format(new Date())
}

// Date.UTC trabaja a medianoche UTC: no depende de la zona horaria del servidor.
function daysBetween(fromDate: string, toDate: string): number {
  const [fromYear, fromMonth, fromDay] = fromDate.split('-').map(Number)
  const [toYear, toMonth, toDay] = toDate.split('-').map(Number)
  return Math.round((Date.UTC(toYear, toMonth - 1, toDay) - Date.UTC(fromYear, fromMonth - 1, fromDay)) / 86_400_000)
}

function addDays(date: string, days: number): string {
  const [year, month, day] = date.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10)
}

// "7 de noviembre"; con el año solo si no es el actual.
function formatLongDate(date: string, today: string): string {
  const [year, month, day] = date.split('-').map(Number)
  const base = `${day} de ${MONTHS[month - 1]}`
  return year === Number(today.slice(0, 4)) ? base : `${base} de ${year}`
}

// "$15.000": con punto de miles, como se escribe un precio en Colombia.
function formatPrice(value: number): string {
  return `$${String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`
}

// ---- WhatsApp: mismo armado que src/features/subscriptions/utils/whatsapp.js ----

// Deja solo los dígitos, con código de país, que es como lo pide wa.me.
// Devuelve null si no parece un número completo.
function normalizePhone(phone: string | null | undefined): string | null {
  if (!phone) return null

  const text = String(phone).trim()
  const hasCountryPrefix = text.startsWith('+') || text.startsWith('00')
  let digits = text.replace(/\D/g, '')
  if (text.startsWith('00')) digits = digits.slice(2)

  if (digits.length === 10 && !hasCountryPrefix) return COUNTRY_CODE + digits
  if (digits.length >= 11 && digits.length <= 15) return digits

  return null
}

// El precio acordado con el cliente, o el de lista si no tiene uno. 0 es un
// precio válido (cuenta regalada), por eso no se pregunta si es "falsy".
function getPrice(subscription: Subscription): number {
  const hasCustomPrice = subscription.price !== null && subscription.price !== undefined
  const price = Number(hasCustomPrice ? subscription.price : subscription.accounts?.platforms?.sale_price)
  return Number.isFinite(price) ? price : 0
}

// Mensaje para el cliente (va de tú, lo lee él). Sin contraseña ni PIN.
function buildClientMessage(subscription: Subscription, today: string): string {
  const firstName = (subscription.clients?.name ?? '').trim().split(/\s+/)[0]
  const greeting = firstName ? `👋 Hola *${firstName}*,` : '👋 Hola,'
  const service = `*${subscription.accounts?.platforms?.name ?? 'suscripción'}*`
  const date = formatLongDate(subscription.end_date, today)
  const price = formatPrice(getPrice(subscription))
  const days = daysBetween(today, subscription.end_date)

  const notice =
    days < 0
      ? `⚠️ Tu ${service} venció el ${date}.`
      : `⏰ Te recuerdo que tu ${service} ${
          days === 0 ? 'vence hoy' : days === 1 ? 'vence mañana' : `vence en ${days} días`
        } (${date}).`

  return [greeting, notice, `💰 Valor de la renovación: *${price}*`, '¿Quieres renovarlo? 😊'].join('\n\n')
}

// ---- Telegram ----

// Telegram interpreta HTML: los datos que vienen de la base se escapan.
function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

// El texto que se ve en el chat, sin las etiquetas: es lo que cuenta para el límite.
function visibleLength(html: string): number {
  return html.replace(/<[^>]*>/g, '').length
}

function splitIntoMessages(header: string, lines: string[]): string[] {
  const messages: string[] = []
  let current = header
  let currentLength = visibleLength(header)

  for (const line of lines) {
    const lineLength = visibleLength(line) + 1
    if (currentLength + lineLength > MESSAGE_CHUNK_LIMIT && current !== header) {
      messages.push(current)
      current = ''
      currentLength = 0
    }
    current += (current ? '\n' : '') + line
    currentLength += lineLength
  }

  messages.push(current)
  return messages
}

// Un fallo de Telegram no tumba la función: se informa en la respuesta.
async function sendTelegram(text: string): Promise<{ ok: boolean; error?: string }> {
  try {
    const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text,
        parse_mode: 'HTML',
        link_preview_options: { is_disabled: true },
      }),
    })
    const data = await response.json()
    return data.ok ? { ok: true } : { ok: false, error: data.description ?? 'Telegram rechazó el mensaje' }
  } catch (_error) {
    return { ok: false, error: 'No se pudo conectar con Telegram' }
  }
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

Deno.serve(async () => {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    return json({ sent: false, error: 'Faltan los secretos de Telegram' }, 500)
  }

  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)

  const today = todayInTimezone()

  const { data, error } = await supabase
    .from('subscriptions')
    .select('end_date, is_paid, price, clients(name, phone), accounts(email, platforms(name, sale_price))')
    .eq('is_active', true)
    .lte('end_date', addDays(today, DAYS_AHEAD))
    .order('end_date')

  if (error) {
    return json({ error: error.message }, 500)
  }

  const subscriptions = (data ?? []) as unknown as Subscription[]

  if (subscriptions.length === 0) {
    return json({ sent: false, reason: 'nada por vencer' })
  }

  const lines = subscriptions.map((sub) => {
    const vencida = sub.end_date < today
    const estado = vencida ? '🔴 VENCIDA' : '🟡 vence pronto'
    const pago = sub.is_paid ? 'pagó' : 'NO pagó'
    const cliente = escapeHtml(sub.clients?.name ?? 'Sin nombre')
    const plataforma = escapeHtml(sub.accounts?.platforms?.name ?? 'Sin plataforma')
    const correo = escapeHtml(sub.accounts?.email ?? '')

    const phone = normalizePhone(sub.clients?.phone)
    const aviso = phone
      ? `<a href="https://wa.me/${phone}?text=${encodeURIComponent(buildClientMessage(sub, today))}">💬 Avisar por WhatsApp</a>`
      : 'sin teléfono válido para WhatsApp'

    return `${estado} — ${cliente} — ${plataforma} (${correo}) — vence ${sub.end_date} — ${pago}\n${aviso}\n`
  })

  const messages = splitIntoMessages('📋 Suscripciones a revisar:\n', lines)

  for (const text of messages) {
    const result = await sendTelegram(text)
    if (!result.ok) {
      return json({ sent: false, error: result.error }, 502)
    }
  }

  // La respuesta no repite los datos de los clientes: solo cuántos avisos salieron.
  return json({ sent: true, count: subscriptions.length, messages: messages.length })
})
