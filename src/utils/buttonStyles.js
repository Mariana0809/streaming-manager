// Estilos de botón compartidos por Button (<button>) y ButtonLink (<Link>),
// para que un enlace con aspecto de botón se vea igual que el botón.
const VARIANTS = {
  primary:
    'bg-linear-to-b from-violet-500 to-violet-600 text-white shadow-sm shadow-violet-600/30 hover:from-violet-600 hover:to-violet-700 hover:shadow-md',
  danger: 'bg-red-600 text-white shadow-sm hover:bg-red-700 hover:shadow',
  'outline-danger':
    'border border-red-200 bg-white text-red-600 hover:bg-red-50 dark:border-red-900 dark:bg-gray-900 dark:text-red-400 dark:hover:bg-red-500/10',
  outline:
    'border border-gray-200 bg-white text-gray-700 shadow-sm hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:border-violet-500/50 dark:hover:bg-violet-500/10 dark:hover:text-violet-300',
  icon: 'h-9 w-9 !gap-0 !rounded-xl !p-0 hover:bg-current/12 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-current',
  ghost: 'text-gray-500 hover:text-gray-700 hover:underline dark:text-gray-400 dark:hover:text-gray-200',
}

// Color del botón de ícono según lo que hace la acción (siempre el mismo):
// editar = neutro, renovar = marca, activar = verde, dar de baja = ámbar, eliminar = rojo.
const ICON_TONES = {
  neutral: 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200',
  brand: 'text-violet-600 hover:text-violet-700 dark:text-violet-300 dark:hover:text-violet-200',
  success: 'text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300',
  warning: 'text-amber-600 hover:text-amber-700 dark:text-amber-400 dark:hover:text-amber-300',
  danger: 'text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300',
}

const BASE =
  'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50'

export function getButtonClass({ variant = 'primary', tone = 'neutral', className = '' } = {}) {
  return `${BASE} ${VARIANTS[variant]} ${variant === 'icon' ? ICON_TONES[tone] : ''} ${className}`
}
