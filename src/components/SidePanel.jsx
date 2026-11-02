import { IconClose } from './icons'

function SidePanel({ isOpen, onClose, title, description, children }) {
  return (
    <>
      {/* Fondo oscuro. Sigue en el DOM cuando está cerrado para poder animarlo,
          pero no bloquea clics ni se ve. */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm transition-opacity ${
          isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`fixed inset-y-0 right-0 z-[70] flex w-full max-w-md flex-col overflow-hidden rounded-l-3xl border-l border-gray-200 bg-white shadow-2xl transition-transform duration-200 dark:border-gray-800 dark:bg-gray-900 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-start justify-between gap-3 border-b border-violet-100 bg-linear-to-br from-violet-50 to-white p-5 dark:border-violet-500/15 dark:from-violet-500/10 dark:to-gray-900">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50">{title}</h2>
            {description && <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{description}</p>}
          </div>
          <button
            onClick={onClose}
            className="shrink-0 rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:text-gray-500 dark:hover:bg-gray-800 dark:hover:text-gray-300"
            aria-label="Cerrar"
          >
            <IconClose />
          </button>
        </div>

        {/* Cada formulario hace scroll por dentro (FormBody) y deja su botonera fija abajo. */}
        <div className="flex min-h-0 flex-1 flex-col px-5 pt-5">{children}</div>
      </aside>
    </>
  )
}

export default SidePanel
