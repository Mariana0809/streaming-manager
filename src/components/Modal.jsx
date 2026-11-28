import { useEffect } from 'react'
import { IconClose } from './icons'

const SIZES = {
  md: 'max-w-2xl',
  lg: 'max-w-5xl',
}

// Ventana centrada para trabajos que necesitan espacio (a diferencia del panel lateral, que es
// para formularios cortos). Sigue en el DOM cerrada para poder animarla, pero ni se ve ni
// recibe clics. Escape y el fondo la cierran, y mientras está abierta la página de atrás no se
// desplaza. El contenido debe repartirse solo el alto: el cuerpo llena lo que sobra.
function Modal({ isOpen, onClose, title, description, size = 'lg', children }) {
  useEffect(() => {
    if (!isOpen) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen, onClose])

  return (
    <div
      className={`fixed inset-0 z-[70] flex items-center justify-center p-3 transition-opacity duration-200 sm:p-6 ${
        isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      <div onClick={onClose} aria-hidden="true" className="absolute inset-0 bg-gray-950/60 backdrop-blur-[2px]" />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative flex h-[min(94vh,56rem)] w-full flex-col overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-2xl shadow-violet-900/25 transition-transform duration-200 motion-reduce:transition-none dark:border-violet-500/20 dark:bg-gray-900 ${SIZES[size]} ${
          isOpen ? 'scale-100' : 'scale-95'
        }`}
      >
        <div className="relative flex shrink-0 items-start justify-between gap-3 overflow-hidden border-b border-violet-100 bg-linear-to-br from-violet-50 via-white to-white px-6 py-5 dark:border-violet-500/15 dark:from-violet-500/10 dark:via-gray-900 dark:to-gray-900">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-14 h-40 w-40 rounded-full bg-violet-300/25 blur-2xl dark:bg-violet-500/15"
          />
          <div className="relative">
            <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 dark:text-gray-50">{title}</h2>
            {description && <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{description}</p>}
          </div>
          <button
            onClick={onClose}
            className="relative shrink-0 rounded-xl p-2 text-gray-400 ring-1 ring-gray-200 transition hover:bg-white hover:text-gray-700 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-violet-500 dark:text-gray-500 dark:ring-violet-500/20 dark:hover:bg-gray-800 dark:hover:text-gray-200"
            aria-label="Cerrar"
          >
            <IconClose />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      </div>
    </div>
  )
}

export default Modal
