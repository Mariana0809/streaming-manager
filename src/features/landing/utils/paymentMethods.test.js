import { describe, it, expect } from 'vitest'
import { PAYMENT_METHODS, formatPaymentMethods } from './paymentMethods'

describe('medios de pago', () => {
  it('son los cuatro que recibe el negocio', () => {
    expect(PAYMENT_METHODS).toEqual(['Nequi', 'Bre-B', 'Daviplata', 'Nu'])
  })

  it('los une como se lee en castellano', () => {
    expect(formatPaymentMethods()).toBe('Nequi, Bre-B, Daviplata y Nu')
    expect(formatPaymentMethods(['Nequi', 'Nu'])).toBe('Nequi y Nu')
    expect(formatPaymentMethods(['Nequi'])).toBe('Nequi')
  })
})
