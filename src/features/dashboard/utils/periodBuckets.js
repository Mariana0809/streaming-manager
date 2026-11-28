import { getPeriodRange } from './reportPeriods'
import { toDateString } from '../../../utils/dateMath'
import { getPaymentProfit } from './monthlyReport'

function parseDay(dateString) {
  return new Date(`${dateString}T00:00:00`)
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

// Tramos en los que se divide el período para la gráfica de ganancia: los 7 días de la
// semana, las semanas del mes (de 7 en 7 días desde el 1) o los 12 meses del año.
// Cada uno trae `from` y `to` ("YYYY-MM-DD", inclusivos), su rótulo corto y su título.
export function getPeriodBuckets(period, reference = new Date()) {
  const { start, end } = getPeriodRange(period, reference)
  const first = parseDay(start)

  if (period === 'year') {
    return Array.from({ length: 12 }, (_, month) => {
      const from = new Date(first.getFullYear(), month, 1)
      return {
        key: toDateString(from),
        from: toDateString(from),
        to: toDateString(new Date(first.getFullYear(), month + 1, 0)),
        label: from.toLocaleDateString('es', { month: 'short' }).replace('.', ''),
        title: capitalize(from.toLocaleDateString('es', { month: 'long', year: 'numeric' })),
      }
    })
  }

  if (period === 'month') {
    const last = parseDay(end)
    const monthName = first.toLocaleDateString('es', { month: 'long' })
    const buckets = []
    for (let day = 1; day <= last.getDate(); day += 7) {
      const to = Math.min(day + 6, last.getDate())
      const from = new Date(first.getFullYear(), first.getMonth(), day)
      buckets.push({
        key: toDateString(from),
        from: toDateString(from),
        to: toDateString(new Date(first.getFullYear(), first.getMonth(), to)),
        label: day === to ? `${day}` : `${day}–${to}`,
        title: day === to ? `El ${day} de ${monthName}` : `Del ${day} al ${to} de ${monthName}`,
      })
    }
    return buckets
  }

  return Array.from({ length: 7 }, (_, offset) => {
    const date = new Date(first.getFullYear(), first.getMonth(), first.getDate() + offset)
    const text = toDateString(date)
    return {
      key: text,
      from: text,
      to: text,
      label: date.toLocaleDateString('es', { weekday: 'short' }).replace('.', ''),
      title: capitalize(date.toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' })),
    }
  })
}

// Pagos cuya fecha cae dentro del tramo (los dos extremos incluidos).
export function filterPaymentsByBucket(payments, bucket) {
  return (payments ?? []).filter((payment) => {
    const day = String(payment.paid_at).slice(0, 10)
    return day >= bucket.from && day <= bucket.to
  })
}

// Ganancia y cantidad de pagos de cada tramo.
export function getProfitByBucket(payments, buckets) {
  return buckets.map((bucket) => {
    const inBucket = filterPaymentsByBucket(payments, bucket)
    return {
      ...bucket,
      amount: inBucket.reduce((sum, payment) => sum + getPaymentProfit(payment), 0),
      count: inBucket.length,
    }
  })
}

// Suscripciones con vencimiento dentro del período, para el estado de la cartera.
export function filterSubscriptionsExpiringIn(subscriptions, { start, end }) {
  return (subscriptions ?? []).filter((subscription) => subscription.end_date >= start && subscription.end_date <= end)
}

// Suscripciones que ocupan un perfil durante parte del período (su vigencia lo cruza).
export function filterSubscriptionsOverlapping(subscriptions, { start, end }) {
  return (subscriptions ?? []).filter(
    (subscription) => subscription.start_date <= end && subscription.end_date >= start
  )
}
