import { describe, it, expect } from 'vitest'
import { buildRequestUrl, buildContactUrl } from './requestUrl'

const platform = { name: 'Netflix', salePrice: 15000 }

describe('enlace para solicitar una plataforma', () => {
  it('arma el enlace de wa.me con el número completo y el mensaje', () => {
    const url = buildRequestUrl('300 123 4567', platform)

    expect(url.startsWith('https://wa.me/573001234567?text=')).toBe(true)
    expect(decodeURIComponent(url.split('?text=')[1])).toBe(
      'Hola, quisiera solicitar Netflix por 30 días ($15.000). ¿Tienen disponibilidad?'
    )
  })

  it('devuelve null si el número no está configurado o no es válido', () => {
    expect(buildRequestUrl(undefined, platform)).toBeNull()
    expect(buildRequestUrl('', platform)).toBeNull()
    expect(buildRequestUrl('sin número', platform)).toBeNull()
  })

  it('el mensaje no lleva emojis ni símbolos que WhatsApp daña', () => {
    const message = decodeURIComponent(buildRequestUrl('3001234567', platform).split('?text=')[1])

    // Las tildes y la ¿ son Latin-1 y llegan bien; los emojis quedan por encima de U+00FF.
    expect([...message].every((char) => char.codePointAt(0) <= 0xff)).toBe(true)
  })
})

describe('enlace para una consulta general', () => {
  it('arma el enlace con el número completo y un mensaje sin emojis', () => {
    const url = buildContactUrl('300 123 4567')
    const message = decodeURIComponent(url.split('?text=')[1])

    expect(url.startsWith('https://wa.me/573001234567?text=')).toBe(true)
    expect([...message].every((char) => char.codePointAt(0) <= 0xff)).toBe(true)
  })

  it('devuelve null si no hay número válido', () => {
    expect(buildContactUrl(undefined)).toBeNull()
    expect(buildContactUrl('sin número')).toBeNull()
  })
})
