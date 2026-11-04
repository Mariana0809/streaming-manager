import { describe, it, expect } from 'vitest'
import { getOfferKey, getOfferCost, judgePrice, buildOfferDescription } from './publishedOffers'

describe('clave del combo', () => {
  it('no depende del orden de las plataformas', () => {
    expect(getOfferKey([5, 3])).toBe(getOfferKey([3, 5]))
    expect(getOfferKey([3, 5])).not.toBe(getOfferKey([3, 6]))
  })
})

describe('costo del combo', () => {
  const costs = new Map([
    [1, 3000],
    [2, 4000],
  ])

  it('suma el costo de cada plataforma', () => {
    expect(getOfferCost([1, 2], costs)).toBe(7000)
  })

  it('es null si a alguna le falta el costo', () => {
    expect(getOfferCost([1, 9], costs)).toBeNull()
  })
})

describe('juicio del precio', () => {
  it('detecta un precio que no cubre el costo', () => {
    expect(judgePrice(6000, 7000, 0.3)).toBe('loss')
  })

  it('detecta un precio por debajo del margen mínimo', () => {
    expect(judgePrice(8000, 7000, 0.3)).toBe('low')
  })

  it('acepta un precio que cumple el margen', () => {
    expect(judgePrice(10000, 7000, 0.3)).toBe('ok')
  })

  it('no juzga sin costo o sin precio', () => {
    expect(judgePrice(10000, null, 0.3)).toBeNull()
    expect(judgePrice(0, 7000, 0.3)).toBeNull()
  })
})

describe('descripción propuesta', () => {
  it('nombra las plataformas y el período', () => {
    expect(buildOfferDescription(['Netflix', 'Disney+'])).toBe(
      'Combo de 2 plataformas: Netflix y Disney+ en un solo pago, por 30 días.'
    )
    expect(buildOfferDescription(['Netflix', 'Prime Video', 'Disney+'])).toBe(
      'Combo de 3 plataformas: Netflix, Prime Video y Disney+ en un solo pago, por 30 días.'
    )
  })

  it('cabe en el límite de 160 caracteres con cuatro plataformas largas', () => {
    const text = buildOfferDescription(['Amazon Prime Video', 'Disney+ Premium', 'HBO Max', 'Paramount+'])
    expect(text.length).toBeLessThanOrEqual(160)
  })
})
