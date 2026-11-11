import Card from './Card'
import CountUp from './CountUp'

const CHIP_TONES = {
  emerald: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300',
  violet: 'bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300',
  amber: 'bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300',
  red: 'bg-red-100 text-red-600 dark:bg-red-500/15 dark:text-red-300',
  gray: 'bg-gray-200 text-gray-600 dark:bg-gray-500/15 dark:text-gray-300',
}

// Tarjeta de un indicador: círculo con ícono, rótulo, cifra grande y una nota.
// `compact` la pone en horizontal (ícono al costado) y mucho más baja.
function KpiCard({
  icon: Icon,
  tone,
  label,
  value,
  valueClassName = 'text-gray-900 dark:text-gray-50',
  note,
  badge,
  compact = false,
}) {
  if (compact) {
    return (
      <Card className="flex items-center gap-4 p-4">
        <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${CHIP_TONES[tone]}`}>
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm text-gray-500 dark:text-gray-400">{label}</p>
          <p className={`text-2xl font-bold leading-tight ${valueClassName}`}>
            <CountUp value={value} />
          </p>
          <p className="truncate text-xs text-gray-500 dark:text-gray-400">{note}</p>
        </div>
        {badge}
      </Card>
    )
  }

  return (
    <Card className="flex flex-col gap-3 p-5">
      <div className="flex items-center justify-between gap-3">
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${CHIP_TONES[tone]}`}>
          <Icon className="h-5 w-5" />
        </span>
        {badge}
      </div>
      <div>
        <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
        <p className={`mt-0.5 text-3xl font-bold ${valueClassName}`}>
          <CountUp value={value} />
        </p>
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400">{note}</p>
    </Card>
  )
}

export default KpiCard
