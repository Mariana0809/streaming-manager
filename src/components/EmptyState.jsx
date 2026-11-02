import { IconSearch } from './icons'

// Estado vacío de un listado. `icon` es el de la sección; si no se pasa, se
// usa la lupa (el caso "nada coincide con la búsqueda").
function EmptyState({ icon: Icon = IconSearch, title, message, className = '' }) {
  return (
    <div
      className={`flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-violet-200 bg-white/60 px-6 py-14 text-center dark:border-violet-500/20 dark:bg-gray-900/40 ${className}`}
    >
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-violet-500 to-violet-700 text-white shadow-lg shadow-violet-600/30">
        <Icon className="h-7 w-7" />
      </span>
      <h2 className="text-lg font-bold text-gray-900 dark:text-gray-50">{title}</h2>
      {message && <p className="max-w-sm text-sm text-gray-500 dark:text-gray-400">{message}</p>}
    </div>
  )
}

export default EmptyState
