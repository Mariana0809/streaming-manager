// Círculo animado que gira — lo usamos en cualquier lugar de la app donde
// haya que esperar algo (cargar datos, guardar un formulario, borrar).
// `animate-spin` es una utilidad de Tailwind que lo rota sin parar.
function Spinner({ className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={`shrink-0 animate-spin ${className}`}
      role="status"
      aria-label="Cargando"
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" className="opacity-25" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

export default Spinner
