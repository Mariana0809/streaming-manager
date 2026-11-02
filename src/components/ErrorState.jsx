import { useState } from 'react'
import Button from './Button'
import Spinner from './Spinner'
import { getFriendlyError, getErrorDetail } from '../utils/errors'
import { IconAlertTriangle, IconWifiOff, IconRefresh } from './icons'

// Bloque de error para cuando una página no pudo cargar sus datos.
// Reemplaza al texto rojo suelto: explica qué pasó y ofrece reintentar.
function ErrorState({ title = 'No fue posible cargar la información', error, onRetry }) {
  const [isRetrying, setIsRetrying] = useState(false)
  const detail = getErrorDetail(error)
  const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false
  const Icon = isOffline ? IconWifiOff : IconAlertTriangle

  async function handleRetry() {
    setIsRetrying(true)
    try {
      await onRetry()
    } finally {
      setIsRetrying(false)
    }
  }

  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-gray-200 bg-white px-6 py-12 text-center shadow-sm dark:border-violet-500/15 dark:bg-gray-900">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-600 dark:bg-red-500/15 dark:text-red-400">
        <Icon className="h-6 w-6" />
      </span>

      <h2 className="text-lg font-bold text-gray-900 dark:text-gray-50">{title}</h2>
      <p className="max-w-md text-sm text-gray-500 dark:text-gray-400">{getFriendlyError(error)}</p>

      {onRetry && (
        <Button onClick={handleRetry} disabled={isRetrying} className="mt-1">
          {isRetrying ? <Spinner /> : <IconRefresh />}
          {isRetrying ? 'Reintentando...' : 'Reintentar'}
        </Button>
      )}

      {detail && (
        <details className="mt-2 max-w-md text-left">
          <summary className="cursor-pointer text-xs text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300">Detalle técnico</summary>
          <p className="mt-1 break-words rounded-lg bg-gray-50 p-2 font-mono text-xs text-gray-500 dark:bg-gray-800 dark:text-gray-400">{detail}</p>
        </details>
      )}
    </div>
  )
}

export default ErrorState
