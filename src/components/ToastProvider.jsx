import { createContext, useCallback, useContext, useState } from 'react'
import Button from './Button'
import { IconCheck } from './icons'

const ToastContext = createContext(null)

// Envuelve toda la app. Expone `toast.success(mensaje)`: una ventana en el
// centro de la pantalla que confirma que una acción salió bien (guardar,
// eliminar, renovar...). Espera a que se la cierre con "Aceptar" o tocando
// afuera: no se cierra sola, para que el mensaje no desaparezca sin haberse
// leído. Si llega otro aviso mientras hay uno abierto, lo reemplaza. Los
// errores no pasan por acá: se muestran con `useAlert`.
export function ToastProvider({ children }) {
  const [message, setMessage] = useState(null)

  const dismiss = useCallback(() => setMessage(null), [])
  const success = useCallback((text) => setMessage(text), [])

  return (
    <ToastContext.Provider value={{ success }}>
      {children}

      {/* Capa 100: por encima del panel lateral y de los diálogos, para que el aviso nunca quede tapado. */}
      {message && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div onClick={dismiss} aria-hidden="true" className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
          <div
            role="status"
            aria-live="polite"
            className="relative w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-xl dark:bg-gray-900"
          >
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
              <IconCheck className="h-7 w-7" />
            </span>
            <p className="mt-4 text-lg font-semibold text-gray-900 dark:text-gray-50">{message}</p>
            <Button onClick={dismiss} className="mt-5 w-full">
              Aceptar
            </Button>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  )
}

// Mismo patrón que useConfirm: el hook vive junto a su Context.
// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast debe usarse dentro de <ToastProvider>')
  }
  return context
}
