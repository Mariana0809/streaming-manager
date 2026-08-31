// Días entre hoy y una fecha "YYYY-MM-DD" (negativo si ya pasó).
export function daysUntil(dateStr) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(`${dateStr}T00:00:00`)
  return Math.round((target - today) / (1000 * 60 * 60 * 24))
}

// Días entre dos fechas "YYYY-MM-DD".
export function daysBetween(startStr, endStr) {
  const start = new Date(`${startStr}T00:00:00`)
  const end = new Date(`${endStr}T00:00:00`)
  return Math.round((end - start) / (1000 * 60 * 60 * 24))
}

// Suma (o resta, con un número negativo) días a una fecha "YYYY-MM-DD".
export function addDays(dateStr, days) {
  const date = new Date(`${dateStr}T00:00:00`)
  date.setDate(date.getDate() + days)
  return date.toISOString().slice(0, 10)
}

export function formatDaysUntil(days) {
  if (days < 0) return `Vencida hace ${Math.abs(days)}d`
  if (days === 0) return 'Vence hoy'
  return `Vence en ${days}d`
}

export function daysUntilVariant(days) {
  if (days < 0) return 'danger'
  if (days <= 3) return 'warning'
  return 'neutral'
}
