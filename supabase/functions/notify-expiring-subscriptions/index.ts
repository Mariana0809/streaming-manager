// Edge Function de Supabase — corre en la nube (no en tu compu ni en el
// navegador), en un runtime llamado Deno. Revisa qué suscripciones están
// por vencer (o ya vencidas) y te avisa por Telegram.
//
// Este archivo se pega tal cual en el editor de Funciones del Dashboard de
// Supabase (Edge Functions → Create a new function). No hace falta el CLI.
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

Deno.serve(async () => {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  const limitDate = new Date()
  limitDate.setDate(limitDate.getDate() + DAYS_AHEAD)
  const limitDateStr = limitDate.toISOString().split('T')[0]

  const { data: subscriptions, error } = await supabase
    .from('subscriptions')
    .select('end_date, is_paid, clients(name), accounts(email, platforms(name))')
    .eq('is_active', true)
    .lte('end_date', limitDateStr)

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 })
  }

  if (!subscriptions || subscriptions.length === 0) {
    return new Response(JSON.stringify({ sent: false, reason: 'nada por vencer' }))
  }

  const today = new Date().toISOString().split('T')[0]
  const lines = subscriptions.map((sub) => {
    const vencida = sub.end_date < today
    const estado = vencida ? '🔴 VENCIDA' : '🟡 vence pronto'
    const pago = sub.is_paid ? 'pagó' : 'NO pagó'
    return `${estado} — ${sub.clients?.name} — ${sub.accounts?.platforms?.name} (${sub.accounts?.email}) — vence ${sub.end_date} — ${pago}`
  })

  const text = `📋 Suscripciones a revisar:\n\n${lines.join('\n')}`

  const telegramRes = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text }),
  })

  const telegramData = await telegramRes.json()

  return new Response(
    JSON.stringify({ sent: true, count: subscriptions.length, telegramData }),
    { headers: { 'Content-Type': 'application/json' } }
  )
})
