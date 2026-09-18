import { getFriendlyError, getErrorDetail } from '../utils/errors'
import { IconAlertTriangle } from './icons'

// Aviso compacto para errores de una acción puntual (guardar, editar) —
// va dentro del panel o formulario, sin sacar al usuario de lo que estaba haciendo.
function ErrorBanner({ error, className = '' }) {
  if (!error) return null

  const detail = getErrorDetail(error)

  return (
    <div
      role="alert"
      className={`flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-500/10 dark:text-red-300 ${className}`}
    >
      <IconAlertTriangle className="mt-0.5 h-4 w-4" />
      <div className="min-w-0">
        <p>{getFriendlyError(error)}</p>
        {detail && (
          <details className="mt-1">
            <summary className="cursor-pointer text-xs text-red-400 hover:text-red-600 dark:text-red-400 dark:hover:text-red-200">Detalle técnico</summary>
            <p className="mt-1 break-words font-mono text-xs text-red-500 dark:text-red-300">{detail}</p>
          </details>
        )}
      </div>
    </div>
  )
}

export default ErrorBanner
