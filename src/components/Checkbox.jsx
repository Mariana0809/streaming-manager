import { IconCheck } from './icons'

// El checkbox nativo no se puede colorear bien entre navegadores; se
// esconde con appearance-none y se dibuja la marca a mano encima, visible
// solo cuando está tildado (peer-checked).
function Checkbox({ label, className = '', ...props }) {
  return (
    <label
      className={`flex cursor-pointer select-none items-center gap-2.5 text-sm font-medium text-gray-700 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60 dark:text-gray-200 ${className}`}
    >
      <span className="relative inline-flex h-5 w-5 shrink-0 items-center justify-center">
        <input
          type="checkbox"
          className="peer h-5 w-5 shrink-0 appearance-none rounded-md border border-gray-300 bg-white transition checked:border-violet-400 checked:bg-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-400/30 dark:border-gray-600 dark:bg-gray-800"
          {...props}
        />
        <IconCheck className="pointer-events-none absolute h-3.5 w-3.5 text-white opacity-0 transition peer-checked:opacity-100" />
      </span>
      {label}
    </label>
  )
}

export default Checkbox
