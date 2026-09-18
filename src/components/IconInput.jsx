import { inputClass } from '../utils/formStyles'

function IconInput({ icon: Icon, className = '', ...props }) {
  return (
    <div className="relative">
      {Icon && (
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-gray-400 dark:text-gray-500">
          <Icon className="h-4 w-4" />
        </span>
      )}
      <input className={`${inputClass} ${Icon ? 'pl-9' : ''} ${className}`} {...props} />
    </div>
  )
}

export default IconInput
