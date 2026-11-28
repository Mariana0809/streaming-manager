import { describe, it, expect } from 'vitest'
import {
  buildDefaultTagline,
  buildImageFileName,
  formatPhoneDisplay,
  getCatalogGrid,
  getSavings,
  getTileLayout,
  wrapWords,
} from './adLayout'

describe('getTileLayout', () => {
  it('sin plataformas no hay nada que acomodar', () => {
    expect(getTileLayout(0, 1080)).toEqual({ size: 0, height: 0, tiles: [] })
  })

  it('hasta tres plataformas van en una sola fila, centradas', () => {
    const { size, tiles } = getTileLayout(2, 1080)

    expect(tiles).toHaveLength(2)
    expect(tiles[0].y).toBe(0)
    expect(tiles[1].y).toBe(0)
    // El conjunto queda centrado: lo que sobra a la izquierda es lo mismo que a la derecha.
    const left = tiles[0].x
    const right = 1080 - (tiles[1].x + size)
    expect(Math.abs(left - right)).toBeLessThan(1)
  })

  it('con más de tres se reparten en dos filas', () => {
    const { tiles, height, size } = getTileLayout(5, 1080)

    expect(tiles).toHaveLength(5)
    expect(new Set(tiles.map((tile) => tile.y)).size).toBe(2)
    expect(height).toBeGreaterThan(size * 2)
  })

  it('las casillas nunca se salen de los márgenes', () => {
    for (const count of [1, 2, 3, 4, 5, 6]) {
      const { tiles, size } = getTileLayout(count, 1080)
      for (const tile of tiles) {
        expect(tile.x).toBeGreaterThanOrEqual(90)
        expect(tile.x + size).toBeLessThanOrEqual(1080 - 90)
      }
    }
  })
})

describe('formatPhoneDisplay', () => {
  it('da formato a un celular colombiano', () => {
    expect(formatPhoneDisplay('573206063657')).toBe('+57 320 606 3657')
    expect(formatPhoneDisplay('320 606 3657')).toBe('+57 320 606 3657')
  })

  it('devuelve null si no hay un número válido', () => {
    expect(formatPhoneDisplay('')).toBeNull()
    expect(formatPhoneDisplay(undefined)).toBeNull()
  })
})

describe('buildImageFileName', () => {
  it('arma un nombre sin tildes, símbolos ni espacios', () => {
    expect(buildImageFileName('Netflix + Disney+', 'square')).toBe('mstream-combo-netflix-disney-cuadrada.png')
    expect(buildImageFileName('Música & Películas', 'story')).toBe('mstream-combo-musica-peliculas-vertical.png')
  })

  it('con un nombre vacío usa uno genérico', () => {
    expect(buildImageFileName('+++', 'square')).toBe('mstream-combo-imagen-cuadrada.png')
  })
})

describe('getSavings', () => {
  it('es la diferencia contra comprar por separado', () => {
    expect(getSavings(30000, 25500)).toBe(4500)
  })

  it('nunca es negativo', () => {
    expect(getSavings(20000, 25000)).toBe(0)
  })
})

describe('wrapWords', () => {
  const measure = (text) => text.length * 10

  it('parte el texto en líneas que caben', () => {
    // Cada palabra se agrega mientras la línea siga cabiendo en 150 (15 letras).
    expect(wrapWords('Netflix + Disney+ + HBO Max', 150, measure)).toEqual(['Netflix +', 'Disney+ + HBO', 'Max'])
  })

  it('una palabra más larga que el ancho queda sola en su línea', () => {
    expect(wrapWords('Supercalifragilistico y más', 100, measure)).toEqual(['Supercalifragilistico', 'y más'])
  })

  it('texto vacío no produce líneas', () => {
    expect(wrapWords('  ', 100, measure)).toEqual([])
  })
})

describe('buildDefaultTagline', () => {
  it('dice cuántas plataformas lleva el combo', () => {
    expect(buildDefaultTagline(3)).toBe('3 plataformas en un solo pago, por 30 días')
  })
})

describe('nombre del archivo según el tipo de imagen', () => {
  it('lleva el tipo en el nombre', () => {
    expect(buildImageFileName('Netflix', 'square', 'plataforma')).toBe('mstream-plataforma-netflix-cuadrada.png')
    expect(buildImageFileName('Nuestro catálogo', 'story', 'promocion')).toBe('mstream-promocion-nuestro-catalogo-vertical.png')
  })
})

describe('getCatalogGrid', () => {
  it('sin plataformas no hay nada que acomodar', () => {
    expect(getCatalogGrid(0, 1080, 'square')).toMatchObject({ columns: 0, height: 0, cells: [] })
  })

  it('con pocas plataformas usa dos columnas; con más, tres', () => {
    expect(getCatalogGrid(3, 1080, 'square').columns).toBe(2)
    expect(getCatalogGrid(8, 1080, 'square').columns).toBe(2)
    expect(getCatalogGrid(9, 1080, 'square').columns).toBe(3)
    expect(getCatalogGrid(12, 1080, 'story').columns).toBe(2)
    expect(getCatalogGrid(13, 1080, 'story').columns).toBe(3)
  })

  it('es compacta: 12 plataformas caben en un panel bajo en la cuadrada', () => {
    expect(getCatalogGrid(12, 1080, 'square').height).toBeLessThan(560)
  })

  it('nada se sale del panel ni de los márgenes', () => {
    for (const count of [1, 2, 3, 5, 7, 10, 13]) {
      const { cells, cellWidth, cellHeight, rows, height, pad } = getCatalogGrid(count, 1080, 'square')
      expect(cells).toHaveLength(count)
      expect(rows).toBe(new Set(cells.map((cell) => cell.y)).size)
      for (const cell of cells) {
        expect(cell.x - pad).toBeGreaterThanOrEqual(80)
        expect(cell.x + cellWidth + pad).toBeLessThanOrEqual(1080 - 80 + 1)
        expect(cell.y + cellHeight + pad).toBeLessThanOrEqual(height)
      }
    }
  })
})
