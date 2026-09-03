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

// Formatea un Date como "YYYY-MM-DD" usando el día local. No se puede usar
// toISOString() para esto: convierte a UTC, y según la zona horaria la fecha
// resultante puede caer un día antes o un día después de la local.
export function toDateString(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// Primer y último día del mes al que pertenece `reference`, como "YYYY-MM-DD".
export function getMonthRange(reference = new Date()) {
  const year = reference.getFullYear()
  const month = reference.getMonth()

  return {
    start: toDateString(new Date(year, month, 1)),
    // El día 0 del mes siguiente es el último día de este mes.
    end: toDateString(new Date(year, month + 1, 0)),
  }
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
