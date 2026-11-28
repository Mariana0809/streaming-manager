import { useId } from 'react'
import { getAreaPath, getChartPoints, getSmoothPath } from '../utils/chartPaths'

const WIDTH = 600
const HEIGHT = 200

// Gráfico de área de varios meses: línea suave con relleno de degradado, líneas guía y un punto
// por mes que muestra su valor al pasar el mouse o al enfocarlo con el teclado. `months` es
// [{ key, label, amount }]; `formatValue` da el texto de cada cifra; `onSelect(month)` se llama al presionar un punto. Está dibujado con SVG
// (la línea) y HTML (los puntos y los meses), para que nada se deforme al cambiar de ancho.
function AreaChart({ months, formatValue, onSelect }) {
  const gradientId = useId()
  const points = getChartPoints(
    months.map((month) => month.amount),
    { width: WIDTH, height: HEIGHT, padX: 24, padY: 24 }
  )
  const summary = months.map((month) => `${month.label}: ${formatValue(month.amount)}`).join(', ')

  return (
    <div role="img" aria-label={`Ingresos de los últimos meses. ${summary}`}>
      <div className="relative h-56">
        {/* Líneas guía */}
        {[0, 1, 2, 3].map((line) => (
          <span
            key={line}
            aria-hidden="true"
            className="absolute inset-x-0 border-t border-dashed border-gray-200 dark:border-gray-800"
            style={{ top: `${(line / 3) * 100}%` }}
          />
        ))}

        <svg
          aria-hidden="true"
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full text-violet-500"
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.3" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={getAreaPath(points, HEIGHT)} fill={`url(#${gradientId})`} />
          <path
            d={getSmoothPath(points)}
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* Un punto por mes, con su valor al pasar por encima */}
        {points.map((point, index) => {
          const isCurrent = index === points.length - 1
          const month = months[index]

          return (
            <button
              key={month.key}
              type="button"
              onClick={() => onSelect?.(month)}
              aria-label={`${month.label}: ${formatValue(month.amount)}. Ver detalle`}
              className="group absolute cursor-pointer -translate-x-1/2 -translate-y-1/2 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500"
              style={{ left: `${(point.x / WIDTH) * 100}%`, top: `${(point.y / HEIGHT) * 100}%` }}
            >
              <span
                className={`block rounded-full border-2 border-white bg-violet-500 shadow transition group-hover:scale-125 dark:border-gray-900 ${
                  isCurrent ? 'h-4 w-4 ring-4 ring-violet-500/25' : 'h-3 w-3'
                }`}
              />
              <span className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-gray-900 px-2.5 py-1.5 text-xs font-semibold text-white opacity-0 shadow-lg transition group-hover:opacity-100 group-focus-visible:opacity-100 dark:bg-gray-700">
                <span className="capitalize">{month.label}</span>: {formatValue(month.amount)}
                <span className="block text-[10px] font-normal text-gray-300">Presione para ver el detalle</span>
              </span>
            </button>
          )
        })}
      </div>

      {/* Meses, alineados con sus puntos */}
      <div aria-hidden="true" className="relative mt-3 h-4">
        {points.map((point, index) => (
          <span
            key={months[index].key}
            className={`absolute -translate-x-1/2 text-xs font-semibold capitalize ${
              index === points.length - 1 ? 'text-violet-700 dark:text-violet-200' : 'text-gray-500 dark:text-gray-400'
            }`}
            style={{ left: `${(point.x / WIDTH) * 100}%` }}
          >
            {months[index].label}
          </span>
        ))}
      </div>
    </div>
  )
}

export default AreaChart
