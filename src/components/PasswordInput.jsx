import { useState } from 'react'
import { inputClass } from '../utils/formStyles'
import { IconLock, IconEye, IconEyeOff } from './icons'

function PasswordInput({ className = '', ...props }) {
  const [isVisible, setIsVisible] = useState(false)

  return (
    <div className="relative">
      <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-gray-400 dark:text-gray-500">
        <IconLock className="h-4 w-4" />
      </span>
      <input type={isVisible ? 'text' : 'password'} className={`${inputClass} px-9 ${className}`} {...props} />
      <button
        type="button"
        onClick={() => setIsVisible((prev) => !prev)}
        aria-label={isVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
        className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300"
      >
        {isVisible ? <IconEyeOff className="h-4 w-4" /> : <IconEye className="h-4 w-4" />}
      </button>
    </div>
  )
}

export default PasswordInput
