// Gráfico de anillo hecho con CSS (conic-gradient). `segments` es [{ label, value, color }],
// con el color en hexadecimal (el degradado lo necesita). En el centro va `children`. Con
// todo en cero se dibuja un anillo gris. La leyenda lista cada segmento con su cantidad.
function DonutChart({ segments, children }) {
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

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:justify-center xl:flex-col">
      <div
        role="img"
        aria-label={summary}
        style={ringStyle}
        className="relative h-40 w-40 shrink-0 rounded-full bg-gray-200 dark:bg-gray-800"
      >
        <div className="absolute inset-4 flex flex-col items-center justify-center rounded-full bg-white text-center dark:bg-gray-900">
          {children}
        </div>
      </div>

      <ul className="flex w-full max-w-56 flex-col gap-2.5">
        {segments.map((segment) => (
          <li key={segment.label} className="flex items-center gap-2.5 text-sm">
            <span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: segment.color }} />
            <span className="flex-1 text-gray-600 dark:text-gray-300">{segment.label}</span>
            <span className="font-bold text-gray-900 dark:text-gray-50">{segment.value}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default DonutChart
