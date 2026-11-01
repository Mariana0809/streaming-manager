// Fila de búsqueda, filtros y vista de un listado. Los controles se acomodan
// en una sola línea y pasan a la siguiente solo si no entran.
function Toolbar({ children, className = '' }) {
  return <div className={`mb-6 flex flex-wrap items-center gap-3 ${className}`}>{children}</div>
}

export default Toolbar
