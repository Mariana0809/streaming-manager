import { getMonthRange, getWeekRange, getYearRange } from '../../../utils/dateMath'

export const PERIOD_OPTIONS = [
  { value: 'week', label: 'Semanal' },
  { value: 'month', label: 'Mensual' },
  { value: 'year', label: 'Anual' },
]

const RANGE_BY_PERIOD = { week: getWeekRange, month: getMonthRange, year: getYearRange }

export function getPeriodRange(period, reference = new Date()) {
  return RANGE_BY_PERIOD[period](reference)
}

// Cómo se nombra el período dentro de una frase ("pagos registrados esta semana").
export const PERIOD_PHRASE = { week: 'esta semana', month: 'este mes', year: 'este año' }

function parseDay(dateString) {
  return new Date(`${dateString}T00:00:00`)
}

// Subtítulo de la página: "Semana del 12 oct al 18 oct de 2026", "Ganancias de
// octubre de 2026" o "Ganancias de 2026".
export function getPeriodSubtitle(period, reference = new Date()) {
  if (period === 'year') return `Ganancias de ${reference.getFullYear()}.`
  if (period === 'month') {
    return `Ganancias de ${reference.toLocaleDateString('es', { month: 'long', year: 'numeric' })}.`
  }

  const { start, end } = getPeriodRange('week', reference)
  const short = { day: 'numeric', month: 'short' }
  return `Semana del ${parseDay(start).toLocaleDateString('es', short)} al ${parseDay(end).toLocaleDateString('es', {
    ...short,
    year: 'numeric',
  })}.`
}
