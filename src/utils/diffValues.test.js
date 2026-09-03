import { describe, it, expect } from 'vitest'
import { getChangedFields } from './diffValues'

const LABELS = { name: 'Nombre', phone: 'Teléfono' }

describe('getChangedFields', () => {
  it('lista solo los campos que cambiaron', () => {
    const cambios = getChangedFields(
      { name: 'Ana', phone: '111' },
      { name: 'Ana María', phone: '111' },
      LABELS
    )
    expect(cambios).toEqual([{ label: 'Nombre', before: 'Ana', after: 'Ana María' }])
  })

  it('devuelve una lista vacía si no cambió nada', () => {
    const valores = { name: 'Ana', phone: '111' }
    expect(getChangedFields(valores, { ...valores }, LABELS)).toEqual([])
  })

  it('ignora las claves que no están en las etiquetas', () => {
    const cambios = getChangedFields({ name: 'Ana', id: 1 }, { name: 'Ana', id: 2 }, LABELS)
    expect(cambios).toEqual([])
  })

  // Los formularios devuelven strings y la base números: '30' y 30 son lo mismo.
  it('no marca cambio entre un número y su texto', () => {
    expect(getChangedFields({ phone: 111 }, { phone: '111' }, LABELS)).toEqual([])
  })

  it('trata null, undefined y vacío como el mismo valor', () => {
    expect(getChangedFields({ phone: null }, { phone: '' }, LABELS)).toEqual([])
    expect(getChangedFields({ phone: undefined }, { phone: null }, LABELS)).toEqual([])
  })

  it('detecta cuando se completa un campo que estaba vacío', () => {
    const cambios = getChangedFields({ phone: null }, { phone: '111' }, LABELS)
    expect(cambios).toEqual([{ label: 'Teléfono', before: null, after: '111' }])
  })

  it('tolera que falte alguno de los dos objetos', () => {
    expect(getChangedFields(null, { name: 'Ana' }, LABELS)).toEqual([
      { label: 'Nombre', before: undefined, after: 'Ana' },
    ])
  })
})
