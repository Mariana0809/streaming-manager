// Gráfico de anillo hecho con CSS (conic-gradient). `segments` es [{ label, value, color }],
// con el color en hexadecimal (el degradado lo necesita). En el centro va `children`. Con
// todo en cero se dibuja un anillo gris. La leyenda lista cada segmento con su cantidad; con `onSelect(segment)` cada fila se puede presionar para ver su detalle.
function DonutChart({ segments, children, onSelect }) {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0)

  // Cada tramo empieza donde terminó el anterior (porcentajes acumulados).
  const visible = segments.filter((segment) => segment.value > 0)
  const stops = visible.map((segment, index) => {
    const before = visible.slice(0, index).reduce((sum, other) => sum + other.value, 0)
    const start = (before / total) * 100
    const end = ((before + segment.value) / total) * 100
    return `${segment.color} ${start}% ${end}%`
  })
  // Único estilo inline: los tramos del anillo dependen de los datos.
  const ringStyle = { background: stops.length > 0 ? `conic-gradient(${stops.join(', ')})` : undefined }
  const summary = segments.map((segment) => `${segment.label}: ${segment.value}`).join(', ')

  // Qué tramo cae bajo el clic: el degradado arranca arriba y gira hacia la derecha. El
  // teclado llega al mismo detalle por la leyenda.
  function handleRingClick(event) {
    if (!onSelect || total === 0) return
    const box = event.currentTarget.getBoundingClientRect()
    const dx = event.clientX - (box.left + box.width / 2)
    const dy = event.clientY - (box.top + box.height / 2)
    // El hueco del centro (80 % del radio) no cuenta.
    if (Math.hypot(dx, dy) < (box.width / 2) * 0.8) return

    const percent = (((Math.atan2(dx, -dy) + 2 * Math.PI) % (2 * Math.PI)) / (2 * Math.PI)) * 100
    let accumulated = 0
    for (const segment of visible) {
      accumulated += (segment.value / total) * 100
      if (percent <= accumulated) return onSelect(segment)
    }
  }

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:justify-center xl:flex-col">
      <div
        role="img"
        aria-label={summary}
        style={ringStyle}
        onClick={handleRingClick}
        className={`relative h-40 w-40 shrink-0 rounded-full bg-gray-200 dark:bg-gray-800 ${
          onSelect && total > 0 ? 'cursor-pointer' : ''
        }`}
      >
        <div className="absolute inset-4 flex flex-col items-center justify-center rounded-full bg-white text-center dark:bg-gray-900">
          {children}
        </div>
      </div>

      <ul className="flex w-full max-w-56 flex-col gap-2.5">
        {segments.map((segment) => (
          <li key={segment.label}>
            <button
              type="button"
              disabled={!onSelect}
              onClick={() => onSelect?.(segment)}
              aria-label={`${segment.label}: ${segment.value}. Ver detalle`}
              className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm transition enabled:cursor-pointer enabled:hover:bg-violet-50 focus-visible:outline-2 focus-visible:outline-violet-500 dark:enabled:hover:bg-violet-500/10"
            >
              <span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: segment.color }} />
              <span className="flex-1 text-left text-gray-600 dark:text-gray-300">{segment.label}</span>
              <span className="font-bold text-gray-900 dark:text-gray-50">{segment.value}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default DonutChart
