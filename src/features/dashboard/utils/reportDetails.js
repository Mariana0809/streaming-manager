import { daysUntil } from '../../../utils/dateMath'
import { getPaymentCost, getPaymentProfit } from './monthlyReport'
import { getAccountOccupancy } from '../../accounts/utils/accountOccupancy'

const NO_PLATFORM = 'Sin plataforma'

export function getPaymentPlatformName(payment) {
  return payment?.subscriptions?.accounts?.platforms?.name ?? NO_PLATFORM
}

// Pagos de una plataforma, para el detalle de cada gráfica.
export function filterPaymentsByPlatform(payments, platformName) {
  return (payments ?? []).filter((payment) => getPaymentPlatformName(payment) === platformName)
}

// Suma los pagos agrupados por lo que diga `keyOf`; la ganancia de cada grupo sale del costo
// de cada perfil, igual que en el reporte. Mayor ganancia primero.
function groupPayments(payments, keyOf, extra) {
  const groups = new Map()
  for (const payment of payments ?? []) {
    const key = keyOf(payment)
    const group = groups.get(key) ?? { name: key, income: 0, cost: 0, profit: 0, count: 0, ...extra(payment) }
    group.income += Number(payment.amount ?? 0)
    group.cost += getPaymentCost(payment)
    group.profit += getPaymentProfit(payment)
    group.count += 1
    groups.set(key, group)
  }
  return [...groups.values()].sort((a, b) => b.profit - a.profit || a.name.localeCompare(b.name, 'es'))
}

// Detalle de un conjunto de pagos: totales, y desglose por plataforma y por cliente.
export function getPaymentsBreakdown(payments) {
  const list = payments ?? []
  const income = list.reduce((sum, payment) => sum + Number(payment.amount ?? 0), 0)
  const cost = list.reduce((sum, payment) => sum + getPaymentCost(payment), 0)

  return {
    count: list.length,
    income,
    cost,
    profit: income - cost,
    byPlatform: groupPayments(list, getPaymentPlatformName, (payment) => ({
      iconUrl: payment.subscriptions?.accounts?.platforms?.icon_url ?? null,
    })),
    byClient: groupPayments(list, (payment) => payment.subscriptions?.clients?.name ?? 'Sin cliente', () => ({})),
  }
}

// Suscripciones activas en un estado de la cartera ('ok' | 'soon' | 'overdue'), con la misma
// regla que getSubscriptionHealth. Las que vencen antes, primero.
export function getSubscriptionsByHealth(subscriptions, status) {
  return (subscriptions ?? [])
    .filter((subscription) => {
      if (!subscription.is_active) return false
      const days = daysUntil(subscription.end_date)
      if (status === 'overdue') return days < 0
      if (status === 'soon') return days >= 0 && days <= 7
      return days > 7
    })
    .sort((a, b) => String(a.end_date).localeCompare(String(b.end_date)))
}

// Cuentas activas de una plataforma con sus perfiles ocupados y los clientes que los usan.
export function getPlatformAccountsDetail(accounts, subscriptions, platformName) {
  const occupancy = getAccountOccupancy(accounts, subscriptions)

  return (accounts ?? [])
    .filter((account) => account.is_active && (account.platforms?.name ?? NO_PLATFORM) === platformName)
    .map((account) => ({
      id: account.id,
      email: account.email,
      ...occupancy.get(account.id),
      clients: (subscriptions ?? [])
        .filter((subscription) => subscription.is_active && subscription.account_id === account.id)
        .map((subscription) => ({
          id: subscription.id,
          name: subscription.clients?.name ?? 'Sin cliente',
          endDate: subscription.end_date,
        })),
    }))
    .sort((a, b) => b.free - a.free || String(a.email).localeCompare(String(b.email), 'es'))
}
