import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { useAlert } from './ConfirmProvider'
import { getFriendlyError } from '../utils/errors'

const UndoContext = createContext(null)

// Tiempo que se tiene para deshacer; la barra del aviso (animate-drain en index.css) dura lo mismo.
const UNDO_MS = 6000

// Permite eliminar con "Deshacer": en vez de borrar al instante, el registro se oculta, aparece un
// aviso abajo y recién pasados 6 segundos se borra de verdad. Vive por encima de las pantallas
// para que el borrado se complete aunque se cambie de página mientras tanto.
//
//   const { scheduleDelete, isPending } = useUndoDelete()
//   scheduleDelete({ id, message, commit: () => deleteX(id), onDone: refetch })
//   rows.filter((row) => !isPending(row.id))
//
// Si el borrado falla al final (por ejemplo, el registro tiene datos asociados), el registro
// vuelve a mostrarse y se explica el error.
export function UndoProvider({ children }) {
  const alert = useAlert()
  const [items, setItems] = useState([])
  const [hidden, setHidden] = useState(() => new Set())
  const timers = useRef(new Map())

  const release = useCallback((id) => {
    setItems((current) => current.filter((item) => item.id !== id))
  }, [])

  const unhide = useCallback((id) => {
    setHidden((current) => {
      const next = new Set(current)
      next.delete(id)
      return next
    })
  }, [])

  const scheduleDelete = useCallback(
    ({ id, message, commit, onDone }) => {
      setHidden((current) => new Set(current).add(id))
      setItems((current) => [...current, { id, message }])

      const timer = setTimeout(async () => {
        timers.current.delete(id)
        release(id)
        try {
          await commit()
          await onDone?.()
        } catch (err) {
          await alert({ title: 'No se pudo eliminar', message: getFriendlyError(err) })
        } finally {
          unhide(id)
        }
      }, UNDO_MS)
      timers.current.set(id, timer)
    },
    [alert, release, unhide]
  )

  const undo = useCallback(
    (id) => {
      clearTimeout(timers.current.get(id))
      timers.current.delete(id)
      release(id)
      unhide(id)
    },
    [release, unhide]
  )

  // Al cerrar la app por completo se limpian los temporizadores pendientes.
  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach((timer) => clearTimeout(timer))
  }, [])

  const isPending = useCallback((id) => hidden.has(id), [hidden])

  return (
    <UndoContext.Provider value={{ scheduleDelete, isPending }}>
      {children}

      <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[90] flex flex-col items-center gap-2 px-4">
        {items.map((item) => (
          <div
            key={item.id}
            role="status"
            className="pointer-events-auto relative flex w-full max-w-md animate-rise items-center gap-4 overflow-hidden rounded-2xl bg-gray-900 py-3 pl-5 pr-3 text-sm text-white shadow-2xl ring-1 ring-white/10 motion-reduce:animate-none dark:bg-gray-800"
          >
            <span className="min-w-0 flex-1 truncate font-medium">{item.message}</span>
            <button
              type="button"
              onClick={() => undo(item.id)}
              className="shrink-0 rounded-xl bg-white/10 px-3.5 py-1.5 font-bold text-violet-200 transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-violet-300"
            >
              Deshacer
            </button>
            <span
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-1 origin-left animate-drain bg-violet-400 motion-reduce:animate-none"
            />
          </div>
        ))}
      </div>
    </UndoContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useUndoDelete() {
  const context = useContext(UndoContext)
  if (!context) {
    throw new Error('useUndoDelete debe usarse dentro de <UndoProvider>')
  }
  return context
}
