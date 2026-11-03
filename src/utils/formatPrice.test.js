import { describe, it, expect } from 'vitest'
import { formatPrice } from './formatPrice'

describe('formatPrice', () => {
  it('separa los miles con punto', () => {
    expect(formatPrice(15000)).toBe('$15.000')
    expect(formatPrice(1250000)).toBe('$1.250.000')
  })

  it('no agrega separador por debajo de mil', () => {
    expect(formatPrice(900)).toBe('$900')
    expect(formatPrice(0)).toBe('$0')
  })

  it('redondea los decimales (numeric de la base llega como número o texto)', () => {
    expect(formatPrice(12500.4)).toBe('$12.500')
    expect(formatPrice('10000.00')).toBe('$10.000')
  })
})
