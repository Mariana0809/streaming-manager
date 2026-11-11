// Fila de búsqueda, filtros y vista de un listado, dentro de una barra con fondo propio. Los
// controles se acomodan en una sola línea y pasan a la siguiente solo si no entran.
function Toolbar({ children, className = '' }) {
  return (
    <div
      className={`mb-6 flex flex-wrap items-center gap-3 rounded-2xl border border-gray-200 bg-white/70 p-3 shadow-sm backdrop-blur dark:border-violet-500/15 dark:bg-gray-900/60 ${className}`}
    >
      {children}
    </div>
  )
}

export default Toolbar
