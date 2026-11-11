import { describe, it, expect } from 'vitest'
import { sortRows } from './sortRows'

const name = (row) => row.name

describe('ordenar filas', () => {
  it('ordena texto de la A a la Z sin distinguir mayúsculas ni tildes', () => {
    const rows = [{ name: 'zoe' }, { name: 'Álvaro' }, { name: 'bruno' }]

    expect(sortRows(rows, name).map(name)).toEqual(['Álvaro', 'bruno', 'zoe'])
  })

  it('en descendente invierte el orden', () => {
    const rows = [{ name: 'a' }, { name: 'c' }, { name: 'b' }]

    expect(sortRows(rows, name, 'desc').map(name)).toEqual(['c', 'b', 'a'])
  })

  it('ordena números como números, no como texto', () => {
    const rows = [{ n: 10 }, { n: 2 }, { n: 33 }]

    expect(sortRows(rows, (row) => row.n).map((row) => row.n)).toEqual([2, 10, 33])
    expect(sortRows(rows, (row) => row.n, 'desc').map((row) => row.n)).toEqual([33, 10, 2])
  })

  it('lo que no tiene valor va al final en los dos sentidos', () => {
    const rows = [{ name: null }, { name: 'b' }, { name: '' }, { name: 'a' }]

    expect(sortRows(rows, name).map(name)).toEqual(['a', 'b', null, ''])
    expect(sortRows(rows, name, 'desc').map(name)).toEqual(['b', 'a', null, ''])
  })

  it('no modifica la lista original y, sin criterio, la devuelve igual', () => {
    const rows = [{ name: 'b' }, { name: 'a' }]
    sortRows(rows, name)

    expect(rows.map(name)).toEqual(['b', 'a'])
    expect(sortRows(rows, undefined)).toBe(rows)
  })
})
