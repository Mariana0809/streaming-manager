import { daysUntil } from '../../../utils/dateMath'
import { getSubscriptionPrice } from '../../subscriptions/utils/subscriptionPrice'
import { getAccountOccupancy } from '../../accounts/utils/accountOccupancy'

// Saludo según la hora del día.
export function getGreeting(hour) {
  if (hour < 12) return 'Buenos días'
  if (hour < 19) return 'Buenas tardes'
  return 'Buenas noches'
}

// Cómo está la cartera de suscripciones activas: cuántas están al día, por vencer (en 7 días
// o menos) o vencidas, cuántas no han pagado y cuánto se les debe cobrar.
export function getSubscriptionHealth(subscriptions) {
  const active = (subscriptions ?? []).filter((subscription) => subscription.is_active)
  let ok = 0
  let soon = 0
  let overdue = 0

  for (const subscription of active) {
    const days = daysUntil(subscription.end_date)
    if (days < 0) overdue += 1
    else if (days <= 7) soon += 1
    else ok += 1
  }

  const unpaid = active.filter((subscription) => !subscription.is_paid)
  const paid = active.length - unpaid.length

  return {
    total: active.length,
    ok,
    soon,
    overdue,
    unpaidCount: unpaid.length,
    unpaidAmount: unpaid.reduce((sum, subscription) => sum + getSubscriptionPrice(subscription), 0),
    paidPercent: active.length > 0 ? Math.round((paid / active.length) * 100) : 0,
  }
}

// Perfiles usados y totales de cada plataforma (sumando sus cuentas activas), las que más
// cupos libres tienen primero. Una plataforma sin cuentas activas no aparece.
export function getPlatformOccupancy(accounts, subscriptions) {
  const occupancy = getAccountOccupancy(accounts, subscriptions)
  const byPlatform = new Map()

  for (const account of accounts ?? []) {
    if (!account.is_active) continue
    const name = account.platforms?.name ?? 'Sin plataforma'
    const { used, max } = occupancy.get(account.id)
    const entry = byPlatform.get(name) ?? { name, iconUrl: account.platforms?.icon_url ?? null, used: 0, max: 0 }
    entry.used += used
    entry.max += max
    byPlatform.set(name, entry)
  }

  return [...byPlatform.values()]
    .map((entry) => ({ ...entry, free: Math.max(entry.max - entry.used, 0) }))
    .sort((a, b) => b.free - a.free || a.name.localeCompare(b.name, 'es'))
}
