const TONES = {
  violet: 'bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300',
  emerald: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300',
  amber: 'bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300',
  red: 'bg-red-100 text-red-600 dark:bg-red-500/15 dark:text-red-300',
  gray: 'bg-gray-200 text-gray-600 dark:bg-gray-500/15 dark:text-gray-300',
}

// Dato de una tarjeta: círculo con ícono, rótulo chico y valor en negrita.
function Stat({
  icon: Icon,
  tone = 'violet',
  label,
  valueClassName = 'text-gray-900 dark:text-gray-50',
  className = '',
  children,
  ...props
}) {
  return (
    <div className={`flex min-w-0 items-center gap-2.5 ${className}`}>
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${TONES[tone]}`}>
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
        <div
          className={`flex items-center gap-1.5 text-sm font-bold ${valueClassName}`}
          {...props}
        >
          {children}
        </div>
      </div>
    </div>
  )
}

export default Stat
