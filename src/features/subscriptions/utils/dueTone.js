import { daysUntilVariant } from '../../../utils/dateMath'

// Color por urgencia: lo lejano se ve tranquilo (verde), lo cercano ámbar, lo vencido rojo.
// `text` es para texto suelto; `pill` es para una etiqueta con fondo.
const DUE_TONES = {
  danger: {
    tone: 'red',
    bar: 'bg-red-500',
    text: 'text-red-600 dark:text-red-400',
    pill: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300',
  },
  warning: {
    tone: 'amber',
    bar: 'bg-amber-500',
    text: 'text-amber-600 dark:text-amber-400',
    pill: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
  },
  neutral: {
    tone: 'emerald',
    bar: 'bg-emerald-500',
    text: 'text-emerald-600 dark:text-emerald-400',
    pill: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  },
}

// Cuánto de un ciclo de 30 días queda: 1 = lleno, 0 = vencida o por vencer hoy.
export function getRemainingFraction(days) {
  return Math.min(1, Math.max(0, days / 30))
}

export function getDueTone(days) {
  return DUE_TONES[daysUntilVariant(days)]
}
