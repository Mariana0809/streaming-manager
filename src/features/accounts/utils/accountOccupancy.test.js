import { describe, it, expect } from 'vitest'
import { getAccountOccupancy } from './accountOccupancy'

const cuenta = (id) => ({ id })
const suscripcion = (account_id, is_active = true) => ({ account_id, is_active })

describe('perfiles ocupados por cuenta', () => {
  it('cuenta las suscripciones activas de cada cuenta sobre 5 perfiles', () => {
    const result = getAccountOccupancy(
      [cuenta(1), cuenta(2)],
      [suscripcion(1), suscripcion(1), suscripcion(2)]
    )

    expect(result.get(1)).toEqual({ used: 2, max: 5, free: 3 })
    expect(result.get(2)).toEqual({ used: 1, max: 5, free: 4 })
  })

  it('el máximo es 5 aunque la base tenga otro valor', () => {
    const result = getAccountOccupancy([{ id: 1, max_profiles: 1 }], [])

    expect(result.get(1)).toEqual({ used: 0, max: 5, free: 5 })
  })

  it('una suscripción dada de baja libera su perfil', () => {
    const result = getAccountOccupancy([cuenta(1)], [suscripcion(1), suscripcion(1, false)])

    expect(result.get(1)).toEqual({ used: 1, max: 5, free: 4 })
  })

  it('una cuenta sin suscripciones tiene todo el cupo libre', () => {
    expect(getAccountOccupancy([cuenta(1)], []).get(1)).toEqual({ used: 0, max: 5, free: 5 })
  })

  it('una cuenta llena no tiene cupo libre', () => {
    const llenas = Array.from({ length: 5 }, () => suscripcion(1))

    expect(getAccountOccupancy([cuenta(1)], llenas).get(1).free).toBe(0)
  })

  it('nunca informa cupo libre negativo si hay más ocupados que el máximo', () => {
    const result = getAccountOccupancy([cuenta(1)], Array.from({ length: 7 }, () => suscripcion(1)))

    expect(result.get(1)).toEqual({ used: 7, max: 5, free: 0 })
  })

  it('ignora suscripciones de cuentas que no están en la lista', () => {
    const result = getAccountOccupancy([cuenta(1)], [suscripcion(99)])

    expect(result.size).toBe(1)
    expect(result.get(1).used).toBe(0)
  })

  it('tolera listas que todavía no cargaron', () => {
    expect(getAccountOccupancy(null, null).size).toBe(0)
  })
})
