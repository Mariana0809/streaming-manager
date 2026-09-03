import { describe, it, expect } from 'vitest'
import { getPinLength, validatePin } from './pinRules'

describe('getPinLength', () => {
  it('pide 5 dígitos en Amazon Prime Video', () => {
    expect(getPinLength('Amazon Prime Video')).toEqual({ min: 5, max: 5 })
    expect(getPinLength('Prime Video')).toEqual({ min: 5, max: 5 })
  })

  it('pide 4 dígitos en el resto de las plataformas', () => {
    expect(getPinLength('Netflix')).toEqual({ min: 4, max: 4 })
    expect(getPinLength('Disney+')).toEqual({ min: 4, max: 4 })
    expect(getPinLength('HBO Max')).toEqual({ min: 4, max: 4 })
  })

  it('no distingue mayúsculas ni espacios sobrantes', () => {
    expect(getPinLength('  amazon PRIME video  ')).toEqual({ min: 5, max: 5 })
  })

  it('usa 4 dígitos cuando no se conoce la plataforma', () => {
    expect(getPinLength(null)).toEqual({ min: 4, max: 4 })
    expect(getPinLength(undefined)).toEqual({ min: 4, max: 4 })
    expect(getPinLength('')).toEqual({ min: 4, max: 4 })
  })
})

describe('validatePin', () => {
  // El PIN es opcional: no cargarlo nunca es un error.
  it('acepta un PIN vacío', () => {
    expect(validatePin('', 'Netflix')).toBeNull()
    expect(validatePin(null, 'Netflix')).toBeNull()
    expect(validatePin(undefined, 'Netflix')).toBeNull()
  })

  it('acepta 4 dígitos en una plataforma común', () => {
    expect(validatePin('1234', 'Netflix')).toBeNull()
    expect(validatePin('0000', 'Netflix')).toBeNull()
  })

  it('acepta 5 dígitos en Amazon Prime Video', () => {
    expect(validatePin('12345', 'Amazon Prime Video')).toBeNull()
  })

  it('rechaza un PIN con letras o símbolos', () => {
    expect(validatePin('12a4', 'Netflix')).toBe('El PIN solo puede tener números.')
    expect(validatePin('12-4', 'Netflix')).toBe('El PIN solo puede tener números.')
    expect(validatePin('abcd', 'Netflix')).toBe('El PIN solo puede tener números.')
  })

  it('rechaza un PIN más corto de lo que pide la plataforma', () => {
    expect(validatePin('123', 'Netflix')).toBe('El PIN debe tener 4 dígitos.')
    expect(validatePin('1234', 'Amazon Prime Video')).toBe('El PIN debe tener 5 dígitos.')
  })

  it('rechaza un PIN más largo de lo que pide la plataforma', () => {
    expect(validatePin('12345', 'Netflix')).toBe('El PIN debe tener 4 dígitos.')
    expect(validatePin('123456', 'Amazon Prime Video')).toBe('El PIN debe tener 5 dígitos.')
  })

  it('el largo válido depende de la plataforma, no del PIN', () => {
    // El mismo PIN de 5 dígitos: válido en Prime Video, inválido en Netflix.
    expect(validatePin('54321', 'Prime Video')).toBeNull()
    expect(validatePin('54321', 'Netflix')).toBe('El PIN debe tener 4 dígitos.')
  })
})
