import { describe, it, expect } from 'vitest'
import { MAX_PROFILES, PROFILE_OPTIONS, DEFAULT_MAX_PROFILES, isValidMaxProfiles } from './profileLimit'

describe('cupo de una cuenta', () => {
  it('va de 1 a 5 perfiles, y por defecto empieza en 1', () => {
    expect(MAX_PROFILES).toBe(5)
    expect(PROFILE_OPTIONS).toEqual([1, 2, 3, 4, 5])
    expect(DEFAULT_MAX_PROFILES).toBe(1)
  })

  it('acepta de 1 a 5 (también escritos como texto)', () => {
    expect(isValidMaxProfiles(1)).toBe(true)
    expect(isValidMaxProfiles('3')).toBe(true)
    expect(isValidMaxProfiles(5)).toBe(true)
  })

  it('rechaza lo que queda fuera o no es un número entero', () => {
    expect(isValidMaxProfiles(0)).toBe(false)
    expect(isValidMaxProfiles(6)).toBe(false)
    expect(isValidMaxProfiles(2.5)).toBe(false)
    expect(isValidMaxProfiles('')).toBe(false)
  })
})
