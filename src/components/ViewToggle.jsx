import { IconDashboard, IconTable } from './icons'

const OPTIONS = [
  { value: 'cards', label: 'Ver en tarjetas', icon: IconDashboard },
  { value: 'table', label: 'Ver en tabla', icon: IconTable },
]

// Interruptor entre la vista de tarjetas y la de tabla.
function ViewToggle({ value, onChange, className = '' }) {
  return (
    <div
      className={`inline-flex items-center gap-1 self-start rounded-lg border border-gray-200 bg-gray-50 p-1 dark:border-gray-700 dark:bg-gray-800 ${className}`}
    >
      {OPTIONS.map(({ value: optionValue, label, icon: Icon }) => (
        <button
          key={optionValue}
          type="button"
          onClick={() => onChange(optionValue)}
          title={label}
          aria-label={label}
          aria-pressed={value === optionValue}
          className={`rounded-md p-1.5 transition ${
            value === optionValue
              ? 'bg-white text-violet-600 shadow-sm dark:bg-gray-900 dark:text-violet-300'
              : 'text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300'
          }`}
        >
          <Icon className="h-4 w-4" />
        </button>
      ))}
    </div>
  )
}

export default ViewToggle
