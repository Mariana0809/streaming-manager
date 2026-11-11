import { describe, it, expect } from 'vitest'
import { getChartPoints, getSmoothPath, getAreaPath } from './chartPaths'

describe('puntos del gráfico', () => {
  it('reparte los valores a lo ancho y el mayor queda arriba', () => {
    const points = getChartPoints([0, 50, 100], { width: 100, height: 40, padX: 0, padY: 0 })

    expect(points.map((point) => point.x)).toEqual([0, 50, 100])
    expect(points.map((point) => point.y)).toEqual([40, 20, 0])
  })

  it('respeta el aire de los bordes', () => {
    const [first, , last] = getChartPoints([1, 2, 3], { width: 100, height: 40, padX: 10, padY: 5 })

    expect(first.x).toBe(10)
    expect(last.x).toBe(90)
    expect(last.y).toBe(5)
    expect(first.y).toBe(35)
  })

  it('con todos los valores en cero la línea queda plana abajo', () => {
    const points = getChartPoints([0, 0, 0], { width: 100, height: 40, padX: 0, padY: 4 })

    expect(points.every((point) => point.y === 36)).toBe(true)
  })

  it('con valores iguales y mayores que cero queda plana a media altura', () => {
    const points = getChartPoints([5, 5], { width: 100, height: 40, padX: 0, padY: 0 })

    expect(points.every((point) => point.y === 20)).toBe(true)
  })

  it('un solo valor queda al centro, y sin valores no hay puntos', () => {
    expect(getChartPoints([7], { width: 100, height: 40 })[0].x).toBe(50)
    expect(getChartPoints([])).toEqual([])
    expect(getChartPoints(null)).toEqual([])
  })
})

describe('trazados', () => {
  const points = [
    { x: 0, y: 10 },
    { x: 10, y: 0 },
  ]

  it('la línea empieza en el primer punto y termina en el último', () => {
    const path = getSmoothPath(points)

    expect(path.startsWith('M 0,10')).toBe(true)
    expect(path.endsWith('10,0')).toBe(true)
  })

  it('el área cierra hacia el borde de abajo', () => {
    const path = getAreaPath(points, 40)

    expect(path).toContain('L 10,40 L 0,40 Z')
    expect(getAreaPath([points[0]], 40)).toBe('')
    expect(getSmoothPath([])).toBe('')
  })
})
