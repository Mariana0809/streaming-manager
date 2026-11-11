import { IconClose } from './icons'

function SidePanel({ isOpen, onClose, title, description, children }) {
  return (
    <>
      {/* Fondo oscuro. Sigue en el DOM cuando está cerrado para poder animarlo,
          pero no bloquea clics ni se ve. */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`fixed inset-0 z-[60] bg-gray-950/50 backdrop-blur-[2px] transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`fixed inset-y-0 right-0 z-[70] flex w-full max-w-lg flex-col overflow-hidden rounded-l-[2rem] border-l border-gray-200 bg-white shadow-2xl shadow-violet-900/20 transition-transform duration-300 ease-out motion-reduce:transition-none dark:border-violet-500/20 dark:bg-gray-900 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="relative flex items-start justify-between gap-3 overflow-hidden border-b border-violet-100 bg-linear-to-br from-violet-50 via-white to-white p-6 dark:border-violet-500/15 dark:from-violet-500/10 dark:via-gray-900 dark:to-gray-900">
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

        {/* Cada formulario hace scroll por dentro (FormBody) y deja su botonera fija abajo. */}
        <div className="flex min-h-0 flex-1 flex-col px-6 pt-5">{children}</div>
      </aside>
    </>
  )
}

export default SidePanel
