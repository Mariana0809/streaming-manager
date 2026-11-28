import { toDateString } from '../../../utils/dateMath'
import { getPaymentProfit } from './monthlyReport'

function pad(value) {
  return String(value).padStart(2, '0')
}

// "2026-07" para un Date (en la hora local).
function keyOfDate(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`
}

// Mes ("YYYY-MM") de una fecha: "2026-07-15" (un día) o "2026-07-15T03:00:00Z" (con hora, que
// se pasa a la hora local para no correr el mes en los bordes).
export function getMonthKey(value) {
  if (!value) return null
  return value.length === 10 ? value.slice(0, 7) : keyOfDate(new Date(value))
}

// Los últimos `count` meses terminando en el de `reference`, del más viejo al más nuevo.
export function getLastMonths(reference = new Date(), count = 6) {
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(reference.getFullYear(), reference.getMonth() - (count - 1 - index), 1)
    return {
      key: keyOfDate(date),
      label: date.toLocaleDateString('es', { month: 'short' }).replace('.', ''),
    }
  })
}

// Rango de fechas ("YYYY-MM-DD") que cubre esos meses, para pedir los pagos de una vez.
export function getMonthsRange(reference = new Date(), count = 6) {
  return {
    start: toDateString(new Date(reference.getFullYear(), reference.getMonth() - (count - 1), 1)),
    end: toDateString(new Date(reference.getFullYear(), reference.getMonth() + 1, 0)),
  }
}

// Suma y cantidad de pagos de cada uno de los últimos meses. `valueOf` dice qué se suma de cada pago.
function sumByMonth(payments, reference, count, valueOf) {
  const months = getLastMonths(reference, count).map((month) => ({ ...month, amount: 0, count: 0 }))
  const byKey = new Map(months.map((month) => [month.key, month]))

  for (const payment of payments ?? []) {
    const month = byKey.get(getMonthKey(payment.paid_at))
    if (!month) continue
    month.amount += valueOf(payment)
    month.count += 1
  }

  return months
}

// Lo cobrado (ingresos) de cada uno de los últimos meses.
export function getMonthlyIncome(payments, reference = new Date(), count = 6) {
  return sumByMonth(payments, reference, count, (payment) => Number(payment.amount ?? 0))
}

// Lo que se ganó (cobrado menos costo del proveedor por ese perfil) de cada uno de los últimos meses.
export function getMonthlyProfit(payments, reference = new Date(), count = 6) {
  return sumByMonth(payments, reference, count, getPaymentProfit)
}

// Cuántos elementos de `items` caen en cada mes, por el campo de fecha `field`.
export function countByMonth(items, field, reference = new Date()) {
  const [previous, current] = getLastMonths(reference, 2)
  let previousCount = 0
  let currentCount = 0

  for (const item of items ?? []) {
    const key = getMonthKey(item[field])
    if (key === current.key) currentCount += 1
    else if (key === previous.key) previousCount += 1
  }

  return { current: currentCount, previous: previousCount }
}

// Cómo cambió una cifra frente al mes anterior. Devuelve null si no hay nada que mostrar
// (los dos en cero). Sin mes anterior contra qué comparar, es "nuevo": no existe un porcentaje.
export function getTrend(current, previous) {
  if (previous > 0) {
    const percent = Math.round(((current - previous) / previous) * 100)
    return { direction: percent > 0 ? 'up' : percent < 0 ? 'down' : 'flat', percent: Math.abs(percent) }
  }
  if (current > 0) return { direction: 'new', percent: null }
  return null
}

// Los pagos más recientes primero.
export function getRecentPayments(payments, limit = 6) {
  return [...(payments ?? [])]
    .sort((a, b) => String(b.paid_at).localeCompare(String(a.paid_at)))
    .slice(0, limit)
}
