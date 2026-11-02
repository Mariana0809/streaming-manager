// Más de esta cantidad de perfiles, los puntos ya no entran en una fila: queda solo el conteo.
const MAX_DOTS = 10

// Perfiles de la cuenta en una píldora: un punto por perfil (lleno = ocupado,
// vacío = libre) y el conteo "3/5" al lado, para ver de un vistazo cuánto lugar queda.
// `showLabel={false}` omite el rótulo "Perfiles" (en la tabla ya lo dice la columna).
function Occupancy({ occupancy, showLabel = true, className = '' }) {
  if (!occupancy) return null

  const { used, max } = occupancy
  const showDots = max > 0 && max <= MAX_DOTS

  return (
    <div className={`flex items-center justify-between gap-3 text-sm ${className}`}>
      {showLabel && <span className="text-gray-500 dark:text-gray-400">Perfiles</span>}
      <span
        role="img"
        aria-label={`${used} de ${max} perfiles ocupados`}
        className="inline-flex items-center gap-2.5 rounded-full bg-violet-50 px-3 py-1.5 dark:bg-violet-500/10"
      >
        {showDots && (
          <span className="flex items-center gap-1" aria-hidden="true">
            {Array.from({ length: max }, (_, index) => (
              <span
                key={index}
                className={`h-3 w-3 rounded-full ${
                  index < used
                    ? 'bg-violet-600 shadow-sm dark:bg-violet-400'
                    : 'border-2 border-violet-300 dark:border-violet-500/40'
                }`}
              />
            ))}
          </span>
        )}
        <span className="font-bold tabular-nums text-violet-700 dark:text-violet-200" aria-hidden="true">
          {used}
          <span className="mx-0.5 font-medium text-violet-400 dark:text-violet-400/70">/</span>
          {max}
        </span>
      </span>
    </div>
  )
}

export default Occupancy
