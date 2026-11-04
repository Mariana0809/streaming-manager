import { describe, it, expect } from 'vitest'
import { getCatalogStats } from './catalogStats'

describe('cifras del catálogo', () => {
  it('cuenta las plataformas', () => {
    const catalog = [{}, {}, {}]

    expect(getCatalogStats(catalog)).toEqual({ total: 3 })
  })

  it('un catálogo vacío da ceros', () => {
    expect(getCatalogStats([])).toEqual({ total: 0 })
  })
})
