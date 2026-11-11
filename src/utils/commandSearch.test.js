import { describe, it, expect } from 'vitest'
import { normalizeText, filterPaletteItems } from './commandSearch'

const items = [
  { label: 'Andrés Pérez', hint: '3001112233' },
  { label: 'Ana López', hint: '3004445566' },
  { label: 'Netflix', hint: 'andres@mail.com' },
  { label: 'Luis', hint: 'Disney+' },
]

describe('texto normalizado', () => {
  it('quita tildes y mayúsculas', () => {
    expect(normalizeText('  Andrés PÉREZ ')).toBe('andres perez')
    expect(normalizeText(null)).toBe('')
  })
})

describe('filtrar elementos del buscador', () => {
  it('sin búsqueda devuelve los primeros', () => {
    expect(filterPaletteItems(items, '', 2).map((item) => item.label)).toEqual(['Andrés Pérez', 'Ana López'])
  })

  it('encuentra sin importar tildes ni mayúsculas, y deja primero lo que empieza por lo escrito', () => {
    expect(filterPaletteItems(items, 'ANDRES').map((item) => item.label)).toEqual(['Andrés Pérez', 'Netflix'])
  })

  it('exige todas las palabras, en cualquier orden', () => {
    expect(filterPaletteItems(items, 'perez andres').map((item) => item.label)).toEqual(['Andrés Pérez'])
    expect(filterPaletteItems(items, 'ana zzz')).toEqual([])
  })

  it('busca también en la pista (teléfono, correo, plataforma)', () => {
    expect(filterPaletteItems(items, '3004445566').map((item) => item.label)).toEqual(['Ana López'])
    expect(filterPaletteItems(items, 'disney').map((item) => item.label)).toEqual(['Luis'])
  })

  it('respeta el límite', () => {
    expect(filterPaletteItems(items, 'a', 2)).toHaveLength(2)
  })
})
