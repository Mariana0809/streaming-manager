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

// Semana (lunes a domingo) a la que pertenece `reference`, como "YYYY-MM-DD".
export function getWeekRange(reference = new Date()) {
  const year = reference.getFullYear()
  const month = reference.getMonth()
  const day = reference.getDate()
  // getDay(): domingo = 0. Se cuenta desde el lunes, que es como se lee la semana acá.
  const daysSinceMonday = (reference.getDay() + 6) % 7

  return {
    start: toDateString(new Date(year, month, day - daysSinceMonday)),
    end: toDateString(new Date(year, month, day - daysSinceMonday + 6)),
  }
}

// Primer y último día del año de `reference`, como "YYYY-MM-DD".
export function getYearRange(reference = new Date()) {
  const year = reference.getFullYear()

  return { start: `${year}-01-01`, end: `${year}-12-31` }
}

export function formatDaysUntil(days) {
  if (days < 0) return `Vencida hace ${Math.abs(days)}d`
  if (days === 0) return 'Vence hoy'
  return `Vence en ${days}d`
}

// Versión con las palabras completas, para donde hay espacio (la tarjeta).
export function formatDaysUntilLong(days) {
  const unit = (n) => `${n} ${n === 1 ? 'día' : 'días'}`
  if (days < 0) return `Vencida hace ${unit(Math.abs(days))}`
  if (days === 0) return 'Vence hoy'
  if (days === 1) return 'Vence mañana'
  return `Vence en ${unit(days)}`
}

export function daysUntilVariant(days) {
  if (days < 0) return 'danger'
  if (days <= 3) return 'warning'
  return 'neutral'
}
