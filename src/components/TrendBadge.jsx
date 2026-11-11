import { IconChevronDown } from './icons'

const BASE = 'inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset'

const TONES = {
  up: 'bg-emerald-100 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/15 dark:text-emerald-300',
  down: 'bg-red-100 text-red-700 ring-red-600/20 dark:bg-red-500/15 dark:text-red-300',
  flat: 'bg-gray-100 text-gray-600 ring-gray-500/20 dark:bg-gray-500/15 dark:text-gray-300',
  new: 'bg-violet-100 text-violet-700 ring-violet-600/20 dark:bg-violet-500/15 dark:text-violet-300',
}

// Cómo cambió una cifra frente al mes anterior (ver getTrend en dashboard/utils/trends.js).
// Sube = verde con flecha arriba, baja = rojo con flecha abajo, igual = gris, y "Nuevo" cuando
// el mes anterior no tenía nada con qué comparar.
function TrendBadge({ trend }) {
  if (!trend) return null

  if (trend.direction === 'new') return <span className={`${BASE} ${TONES.new}`}>Nuevo</span>
  if (trend.direction === 'flat') return <span className={`${BASE} ${TONES.flat}`}>Sin cambios</span>

  const isUp = trend.direction === 'up'

  return (
    <span className={`${BASE} ${isUp ? TONES.up : TONES.down}`} title="Frente al mes anterior">
      <IconChevronDown className={`h-3 w-3 ${isUp ? 'rotate-180' : ''}`} />
      {trend.percent} %
    </span>
  )
}

export default TrendBadge
