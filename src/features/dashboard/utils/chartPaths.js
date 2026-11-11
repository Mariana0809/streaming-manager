// Geometría de los gráficos de líneas de Reportes (sin librería: SVG y CSS).

// Puntos { x, y } dentro de un lienzo de `width` x `height`. Los valores se reparten a lo
// ancho y se escalan entre el mínimo y el máximo; `padX` y `padY` dejan aire en los bordes
// para que ni la línea ni los puntos queden cortados. Con todos los valores iguales (por
// ejemplo, todos en cero) la línea queda plana, abajo si valen cero.
export function getChartPoints(values, { width = 100, height = 32, padX = 0, padY = 3 } = {}) {
  if (!values || values.length === 0) return []

  const max = Math.max(...values)
  const min = Math.min(...values)
  const range = max - min
  const usableWidth = width - padX * 2
  const usableHeight = height - padY * 2

  return values.map((value, index) => {
    const x = values.length === 1 ? width / 2 : padX + (index / (values.length - 1)) * usableWidth
    let ratio
    if (range > 0) ratio = (value - min) / range
    else ratio = max > 0 ? 0.5 : 0
    return { x, y: padY + (1 - ratio) * usableHeight }
  })
}

const round = (value) => Math.round(value * 100) / 100

// Línea suave que pasa por todos los puntos (curvas con tangente horizontal en cada punto,
// que no se pasan por encima ni por debajo de los datos).
export function getSmoothPath(points) {
  if (points.length === 0) return ''
  if (points.length === 1) return `M ${round(points[0].x)},${round(points[0].y)}`

  let path = `M ${round(points[0].x)},${round(points[0].y)}`
  for (let index = 1; index < points.length; index += 1) {
    const previous = points[index - 1]
    const current = points[index]
    const middle = (previous.x + current.x) / 2
    path += ` C ${round(middle)},${round(previous.y)} ${round(middle)},${round(current.y)} ${round(current.x)},${round(current.y)}`
  }
  return path
}

// La misma línea, cerrada hacia abajo hasta el borde del lienzo, para rellenarla con un degradado.
export function getAreaPath(points, height) {
  if (points.length < 2) return ''
  const last = points[points.length - 1]
  return `${getSmoothPath(points)} L ${round(last.x)},${height} L ${round(points[0].x)},${height} Z`
}
