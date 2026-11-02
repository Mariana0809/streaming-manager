import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { normalizePhone, buildRenewalMessage, getRenewalWhatsAppUrl } from './whatsapp'

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-11-01T12:00:00'))
})

afterEach(() => {
  vi.useRealTimers()
})

function suscripcion(overrides = {}) {
  return {
    is_active: true,
    end_date: '2026-11-08', // en 7 días
    price: null,
    clients: { name: 'Sandra Pérez', phone: '300 123 4567' },
    accounts: { platforms: { name: 'Netflix', sale_price: 15000 } },
    ...overrides,
  }
}

describe('normalizePhone', () => {
  it('agrega el código de país a un número nacional de 10 dígitos', () => {
    expect(normalizePhone('3001234567')).toBe('573001234567')
  })

  it('ignora espacios, guiones y paréntesis', () => {
    expect(normalizePhone('300 123 4567')).toBe('573001234567')
    expect(normalizePhone('(300) 123-4567')).toBe('573001234567')
  })

  it('respeta un número que ya trae el código de país', () => {
    expect(normalizePhone('+57 300 123 4567')).toBe('573001234567')
    expect(normalizePhone('573001234567')).toBe('573001234567')
    expect(normalizePhone('0057 300 123 4567')).toBe('573001234567')
  })

  it('respeta el código de otro país', () => {
    expect(normalizePhone('+1 555 123 4567')).toBe('15551234567')
  })

  it('devuelve null si falta o no parece un número completo', () => {
    expect(normalizePhone(null)).toBeNull()
    expect(normalizePhone('')).toBeNull()
    expect(normalizePhone('sin teléfono')).toBeNull()
    expect(normalizePhone('123456')).toBeNull()
  })
})

describe('buildRenewalMessage', () => {
  it('avisa cuántos días faltan, con la fecha y el precio con punto de miles', () => {
    expect(buildRenewalMessage(suscripcion())).toBe(
      [
        '👋 Hola *Sandra*,',
        '⏰ Te recuerdo que tu *Netflix* vence en 7 días (8 de noviembre).',
        '💰 Valor de la renovación: *$15.000*',
        '¿Quieres renovarlo? 😊',
      ].join('\n\n')
    )
  })

  it('usa palabras para hoy y mañana', () => {
    expect(buildRenewalMessage(suscripcion({ end_date: '2026-11-01' }))).toContain('vence hoy')
    expect(buildRenewalMessage(suscripcion({ end_date: '2026-11-02' }))).toContain('vence mañana')
  })

  it('si ya venció, lo dice en pasado', () => {
    expect(buildRenewalMessage(suscripcion({ end_date: '2026-10-18' }))).toBe(
      [
        '👋 Hola *Sandra*,',
        '⚠️ Tu *Netflix* venció el 18 de octubre.',
        '💰 Valor de la renovación: *$15.000*',
        '¿Quieres renovarlo? 😊',
      ].join('\n\n')
    )
  })

  it('agrega el año si la fecha no es del año en curso', () => {
    expect(buildRenewalMessage(suscripcion({ end_date: '2025-12-20' }))).toContain('20 de diciembre de 2025')
  })

  it('cobra el precio acordado con el cliente, no el de lista', () => {
    expect(buildRenewalMessage(suscripcion({ price: 12000 }))).toContain('$12.000')
  })

  it('un precio acordado de 0 se dice como $0, no se reemplaza por el de lista', () => {
    expect(buildRenewalMessage(suscripcion({ price: 0 }))).toContain('*$0*')
  })

  it('no incluye contraseñas ni PIN', () => {
    const message = buildRenewalMessage(
      suscripcion({ pin: '1234', accounts: { password: 'secreto', platforms: { name: 'Netflix', sale_price: 15000 } } })
    )

    expect(message).not.toContain('1234')
    expect(message).not.toContain('secreto')
  })

  it('tolera datos que faltan', () => {
    const message = buildRenewalMessage(suscripcion({ clients: null, accounts: null }))

    expect(message.startsWith('👋 Hola,')).toBe(true)
    expect(message).toContain('tu *suscripción*')
  })
})

describe('getRenewalWhatsAppUrl', () => {
  it('arma el enlace de wa.me con el número completo y el mensaje codificado', () => {
    const url = getRenewalWhatsAppUrl(suscripcion())

    expect(url.startsWith('https://wa.me/573001234567?text=')).toBe(true)
    expect(decodeURIComponent(url.split('?text=')[1])).toBe(buildRenewalMessage(suscripcion()))
  })

  it('ofrece el aviso también cuando ya venció', () => {
    expect(getRenewalWhatsAppUrl(suscripcion({ end_date: '2026-10-01' }))).not.toBeNull()
  })

  it('no lo ofrece mientras falta más de una semana', () => {
    expect(getRenewalWhatsAppUrl(suscripcion({ end_date: '2026-11-09' }))).toBeNull()
  })

  it('no lo ofrece para una suscripción dada de baja', () => {
    expect(getRenewalWhatsAppUrl(suscripcion({ is_active: false }))).toBeNull()
  })

  it('no lo ofrece si el cliente no tiene un teléfono válido', () => {
    expect(getRenewalWhatsAppUrl(suscripcion({ clients: { name: 'Sandra', phone: null } }))).toBeNull()
    expect(getRenewalWhatsAppUrl(suscripcion({ clients: { name: 'Sandra', phone: 'sin teléfono' } }))).toBeNull()
  })
})
