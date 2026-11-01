import { Link } from 'react-router-dom'
import { IconArrowLeft } from './icons'

// Enlace para volver al listado desde una página de detalle.
function BackLink({ to, children, className = '' }) {
  return (
    <Link
      to={to}
      className={`group mb-5 inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm font-medium text-violet-600 shadow-sm transition hover:border-violet-300 hover:bg-violet-50 dark:border-gray-700 dark:bg-gray-900 dark:text-violet-300 dark:hover:border-violet-500/50 dark:hover:bg-violet-500/10 ${className}`}
    >
      <IconArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
      {children}
    </Link>
  )
}

export default BackLink
