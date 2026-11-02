import { describe, it, expect } from 'vitest'
import { getAccountOccupancy } from './accountOccupancy'

const cuenta = (id, max_profiles) => ({ id, max_profiles })
const suscripcion = (account_id, is_active = true) => ({ account_id, is_active })

describe('perfiles ocupados por cuenta', () => {
  it('cuenta las suscripciones activas de cada cuenta', () => {
    const result = getAccountOccupancy(
      [cuenta(1, 5), cuenta(2, 3)],
      [suscripcion(1), suscripcion(1), suscripcion(2)]
    )

    expect(result.get(1)).toEqual({ used: 2, max: 5, free: 3 })
    expect(result.get(2)).toEqual({ used: 1, max: 3, free: 2 })
  })

  it('una suscripción dada de baja libera su perfil', () => {
    const result = getAccountOccupancy([cuenta(1, 2)], [suscripcion(1), suscripcion(1, false)])

    expect(result.get(1)).toEqual({ used: 1, max: 2, free: 1 })
  })

  it('una cuenta sin suscripciones tiene todo el cupo libre', () => {
    expect(getAccountOccupancy([cuenta(1, 4)], []).get(1)).toEqual({ used: 0, max: 4, free: 4 })
  })

  it('una cuenta llena no tiene cupo libre', () => {
    expect(getAccountOccupancy([cuenta(1, 2)], [suscripcion(1), suscripcion(1)]).get(1).free).toBe(0)
  })

  it('nunca informa cupo libre negativo si hay más ocupados que el máximo', () => {
    const result = getAccountOccupancy([cuenta(1, 1)], [suscripcion(1), suscripcion(1), suscripcion(1)])

    expect(result.get(1)).toEqual({ used: 3, max: 1, free: 0 })
  })

  it('ignora suscripciones de cuentas que no están en la lista', () => {
    const result = getAccountOccupancy([cuenta(1, 2)], [suscripcion(99)])

    expect(result.size).toBe(1)
    expect(result.get(1).used).toBe(0)
  })

  it('tolera listas que todavía no cargaron', () => {
    expect(getAccountOccupancy(null, null).size).toBe(0)
  })
})
