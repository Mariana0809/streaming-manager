import { describe, it, expect } from 'vitest'
import { getCatalogStats } from './catalogStats'

describe('cifras del catálogo', () => {
  it('cuenta las plataformas y las que tienen cupo', () => {
    const catalog = [{ isAvailable: true }, { isAvailable: false }, { isAvailable: true }]

    expect(getCatalogStats(catalog)).toEqual({ total: 3, available: 2 })
  })

  it('un catálogo vacío da ceros', () => {
    expect(getCatalogStats([])).toEqual({ total: 0, available: 0 })
  })
})
