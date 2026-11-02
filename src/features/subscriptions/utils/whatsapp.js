import { daysUntil } from '../../../utils/dateMath'
import { getSubscriptionPrice } from './subscriptionPrice'

// Código de país que se agrega a los teléfonos guardados sin él (Colombia).
const COUNTRY_CODE = '57'

// Se ofrece el aviso desde una semana antes del vencimiento, igual que "Por vencer" del dashboard.
const REMINDER_WINDOW_DAYS = 7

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

// Deja solo los dígitos del número, con código de país, que es como lo pide
// wa.me. Los teléfonos se guardan como texto libre, así que acepta "300 123
// 4567", "(300) 123-4567", "+57 300 123 4567" o "573001234567". Devuelve null
// si no parece un número completo.
export function normalizePhone(phone) {
  if (!phone) return null

  const text = String(phone).trim()
  const hasCountryPrefix = text.startsWith('+') || text.startsWith('00')
  let digits = text.replace(/\D/g, '')
  if (text.startsWith('00')) digits = digits.slice(2)

  // Un número de 10 dígitos sin prefijo es nacional: se le agrega el código.
  if (digits.length === 10 && !hasCountryPrefix) return COUNTRY_CODE + digits
  // Con 11 a 15 dígitos ya trae su código de país.
  if (digits.length >= 11 && digits.length <= 15) return digits

  return null
}

// "7 de noviembre"; con el año solo si no es el actual (una vencida de hace meses).
function formatLongDate(dateString) {
  const [year, month, day] = dateString.split('-').map(Number)
  const base = `${day} de ${MONTHS[month - 1]}`
  return year === new Date().getFullYear() ? base : `${base} de ${year}`
}

// "$15.000": con punto de miles, como se escribe un precio en Colombia.
function formatPrice(value) {
  return `$${String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`
}

// Mensaje para el cliente. Lo lee un cliente, no la usuaria, por eso va de tú.
// Nunca lleva la contraseña ni el PIN: solo el servicio, la fecha y el precio.
// WhatsApp muestra *texto* en negrita y admite emojis; las líneas en blanco
// separan el saludo, el aviso, el valor y la pregunta.
export function buildRenewalMessage(subscription) {
  const firstName = (subscription.clients?.name ?? '').trim().split(/\s+/)[0]
  const greeting = firstName ? `👋 Hola *${firstName}*,` : '👋 Hola,'
  const service = `*${subscription.accounts?.platforms?.name ?? 'suscripción'}*`
  const date = formatLongDate(subscription.end_date)
  const price = formatPrice(getSubscriptionPrice(subscription))
  const days = daysUntil(subscription.end_date)

  const notice =
    days < 0
      ? `⚠️ Tu ${service} venció el ${date}.`
      : `⏰ Te recuerdo que tu ${service} ${
          days === 0 ? 'vence hoy' : days === 1 ? 'vence mañana' : `vence en ${days} días`
        } (${date}).`

  return [greeting, notice, `💰 Valor de la renovación: *${price}*`, '¿Quieres renovarlo? 😊'].join('\n\n')
}

// Enlace que abre WhatsApp con el mensaje escrito; la usuaria solo toca enviar.
// Null si no corresponde avisar: suscripción inactiva, todavía lejos del
// vencimiento, o cliente sin un teléfono válido.
export function getRenewalWhatsAppUrl(subscription) {
  if (!subscription.is_active) return null
  if (daysUntil(subscription.end_date) > REMINDER_WINDOW_DAYS) return null

  const number = normalizePhone(subscription.clients?.phone)
  if (!number) return null

  return `https://wa.me/${number}?text=${encodeURIComponent(buildRenewalMessage(subscription))}`
}
