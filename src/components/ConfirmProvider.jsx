import { createContext, useCallback, useContext, useState } from 'react'
import Button from './Button'
import { IconAlertTriangle } from './icons'

const ConfirmContext = createContext(null)

// Envuelve toda la app. Expone `confirm(options)` y `alert(options)` —
// funcionan como `window.confirm`/`window.alert`, pero devuelven una
// Promise y muestran un diálogo con nuestro propio estilo en vez del popup
// feo del navegador.
export function ConfirmProvider({ children }) {
  const [dialog, setDialog] = useState(null)

  const confirm = useCallback((options) => {
    return new Promise((resolve) => {
      setDialog({ ...options, resolve })
    })
  }, [])

  // Igual que confirm, pero solo muestra un botón ("Entendido") — se usa
  // para avisar de un error o advertencia, no para pedir una decisión.
  const alert = useCallback((options) => {
    return new Promise((resolve) => {
      setDialog({ ...options, alertOnly: true, resolve })
    })
  }, [])

  function handleClose(result) {
    dialog?.resolve(result)
    setDialog(null)
  }

  return (
    <ConfirmContext.Provider value={{ confirm, alert }}>
      {children}

      {dialog && (
        <>
          <div
            onClick={() => handleClose(false)}
            aria-hidden="true"
            className="fixed inset-0 z-[80] bg-black/50 backdrop-blur-sm"
          />
          <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
            <div
              role="alertdialog"
              aria-modal="true"
              aria-label={dialog.title}
              className="w-full max-w-sm rounded-3xl border border-violet-100 bg-white p-6 shadow-2xl dark:border-violet-500/20 dark:bg-gray-900"
            >
              {dialog.alertOnly ? (
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-500/15 dark:text-red-400">
                    <IconAlertTriangle className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-gray-50">{dialog.title}</h3>
                    {dialog.message && <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">{dialog.message}</p>}
                  </div>
                </div>
              ) : (
                <>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-gray-50">{dialog.title}</h3>
                  {dialog.message && <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{dialog.message}</p>}
                </>
              )}

              {dialog.changes && dialog.changes.length > 0 && (
                <ul className="mt-3 max-h-64 space-y-2 overflow-y-auto rounded-xl bg-violet-50/70 p-3 text-sm ring-1 ring-violet-100 dark:bg-violet-500/5 dark:ring-violet-500/15">
                  {dialog.changes.map((change) => (
                    <li key={change.label}>
                      <span className="font-medium text-gray-700 dark:text-gray-300">{change.label}: </span>
                      <span className="text-gray-400 line-through dark:text-gray-500">{change.before || 'vacío'}</span>
                      {' → '}
                      <span className="font-medium text-gray-800 dark:text-gray-100">{change.after || 'vacío'}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-5 flex gap-3">
                {dialog.alertOnly ? (
                  <Button
                    variant={dialog.variant ?? 'primary'}
                    onClick={() => handleClose(true)}
                    className="flex-1"
                  >
                    {dialog.confirmLabel ?? 'Entendido'}
                  </Button>
                ) : (
                  <>
                    <Button
                      variant="ghost"
                      onClick={() => handleClose(false)}
                      className="flex-1 border border-gray-200 dark:border-gray-700"
                    >
                      {dialog.cancelLabel ?? 'Cancelar'}
                    </Button>
                    <Button variant={dialog.variant ?? 'primary'} onClick={() => handleClose(true)} className="flex-1">
                      {dialog.confirmLabel ?? 'Confirmar'}
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </ConfirmContext.Provider>
  )
}

// Este archivo exporta el componente `ConfirmProvider` y también los hooks
// `useConfirm`/`useAlert` — es el patrón normal para un Context de React
// (los hooks necesitan vivir junto al Context que usan). ESLint (plugin de
// Fast Refresh) preferiría un solo export por archivo; lo desactivamos acá
// a propósito.
// eslint-disable-next-line react-refresh/only-export-components
export function useConfirm() {
  const context = useContext(ConfirmContext)
  if (!context) {
    throw new Error('useConfirm debe usarse dentro de <ConfirmProvider>')
  }
  return context.confirm
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAlert() {
  const context = useContext(ConfirmContext)
  if (!context) {
    throw new Error('useAlert debe usarse dentro de <ConfirmProvider>')
  }
  return context.alert
}
