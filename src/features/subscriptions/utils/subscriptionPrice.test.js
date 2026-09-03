import { describe, it, expect } from 'vitest'
import { resolvePrice, getSubscriptionPrice, hasCustomPrice } from './subscriptionPrice'

describe('resolvePrice', () => {
  it('usa el precio de lista cuando no hay uno acordado', () => {
    expect(resolvePrice(null, 8000)).toBe(8000)
    expect(resolvePrice(undefined, 8000)).toBe(8000)
  })

  it('usa el precio acordado cuando lo hay', () => {
    expect(resolvePrice(7000, 8000)).toBe(7000)
  })

  it('el precio acordado puede ser mayor al de lista', () => {
    expect(resolvePrice(9500, 8000)).toBe(9500)
  })

  // Una cuenta regalada vale 0, y 0 es un precio tan válido como cualquiera:
  // no debe confundirse con "sin precio acordado".
  it('respeta un precio acordado de 0', () => {
    expect(resolvePrice(0, 8000)).toBe(0)
  })

  // Los formularios devuelven strings; el campo vacío significa "sin acordar".
  it('trata el campo vacío como sin precio acordado', () => {
    expect(resolvePrice('', 8000)).toBe(8000)
  })

  it('convierte a número los valores que llegan como texto', () => {
    expect(resolvePrice('7000', 8000)).toBe(7000)
    expect(resolvePrice(null, '8000')).toBe(8000)
    expect(resolvePrice('0', 8000)).toBe(0)
  })

  it('cae en 0 si no hay ningún precio', () => {
    expect(resolvePrice(null, null)).toBe(0)
    expect(resolvePrice(null, undefined)).toBe(0)
  })

  it('ignora un precio acordado que no es un número', () => {
    expect(resolvePrice('gratis', 8000)).toBe(8000)
  })
})

describe('getSubscriptionPrice', () => {
  const conPlataforma = (price) => ({
    price,
    accounts: { platforms: { name: 'Netflix', sale_price: 8000 } },
  })

  it('toma el precio de lista de la plataforma anidada', () => {
    expect(getSubscriptionPrice(conPlataforma(null))).toBe(8000)
  })

  it('prioriza el precio acordado con el cliente', () => {
    expect(getSubscriptionPrice(conPlataforma(7000))).toBe(7000)
  })

  // Si se borró la cuenta o la plataforma, no debe romperse.
  it('no falla si falta la plataforma', () => {
    expect(getSubscriptionPrice({ price: null, accounts: null })).toBe(0)
    expect(getSubscriptionPrice({ price: 5000, accounts: null })).toBe(5000)
    expect(getSubscriptionPrice(null)).toBe(0)
  })
})

describe('hasCustomPrice', () => {
  it('detecta la suscripción con precio acordado', () => {
    expect(hasCustomPrice({ price: 7000 })).toBe(true)
    expect(hasCustomPrice({ price: 0 })).toBe(true)
  })

  it('no marca como especial la que usa el precio de lista', () => {
    expect(hasCustomPrice({ price: null })).toBe(false)
    expect(hasCustomPrice({})).toBe(false)
    expect(hasCustomPrice(null)).toBe(false)
  })
})
