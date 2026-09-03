import { describe, it, expect } from 'vitest'
import { AppError, getFriendlyError, getErrorDetail } from './errors'

describe('getFriendlyError', () => {
  // Lo más importante: los mensajes de nuestras reglas de negocio ya están
  // escritos para el usuario y no deben terminar aplastados en un genérico.
  it('deja pasar intacto el mensaje de un AppError', () => {
    const message = 'Esta cuenta ya tiene 3 de 3 perfiles ocupados. No hay cupo disponible.'
    expect(getFriendlyError(new AppError(message))).toBe(message)
  })

  it('explica los fallos de red sin jerga', () => {
    const message = getFriendlyError(new TypeError('Failed to fetch'))
    expect(message).toContain('No fue posible conectar con el servidor')
    expect(message).not.toContain('fetch')
  })

  it('reconoce el fallo de red de cada navegador', () => {
    const variantes = [
      'Failed to fetch',
      'NetworkError when attempting to fetch resource.',
      'Load failed',
      'fetch failed',
    ]
    for (const texto of variantes) {
      expect(getFriendlyError(new TypeError(texto))).toContain('No fue posible conectar')
    }
  })

  it('traduce los códigos de Postgres conocidos', () => {
    expect(getFriendlyError({ code: '23505' })).toBe('Ya existe un registro con esos datos.')
    expect(getFriendlyError({ code: '42501' })).toBe('No cuenta con permisos para realizar esta acción.')
    expect(getFriendlyError({ code: '23503' })).toContain('vinculado a otros datos')
    expect(getFriendlyError({ code: 'PGRST301' })).toContain('La sesión expiró')
  })

  it('traduce los códigos de estado HTTP', () => {
    expect(getFriendlyError({ status: 403 })).toBe('No cuenta con permisos para realizar esta acción.')
    expect(getFriendlyError({ status: 500 })).toContain('El servidor presentó un problema')
    // Supabase Storage usa statusCode en vez de status.
    expect(getFriendlyError({ statusCode: 413 })).toBe('El archivo es demasiado grande.')
  })

  it('cae en un mensaje genérico ante un error desconocido', () => {
    const generico = 'Ocurrió un error. Intente nuevamente en unos momentos.'
    expect(getFriendlyError({ code: 'XX999', message: 'internal_error' })).toBe(generico)
    expect(getFriendlyError(new Error('algo raro'))).toBe(generico)
    expect(getFriendlyError(null)).toBe(generico)
    expect(getFriendlyError(undefined)).toBe(generico)
  })

  it('nunca deja escapar el texto crudo de la librería', () => {
    const crudo = 'duplicate key value violates unique constraint "clients_phone_key"'
    expect(getFriendlyError({ code: '23505', message: crudo })).not.toContain('constraint')
  })
})

describe('getErrorDetail', () => {
  it('arma el detalle técnico con código, mensaje, detalle y sugerencia', () => {
    const detalle = getErrorDetail({
      code: '23505',
      message: 'duplicate key value',
      details: 'Key (phone)=(1234) already exists.',
      hint: 'usar otro teléfono',
    })
    expect(detalle).toBe('23505 — duplicate key value — Key (phone)=(1234) already exists. — usar otro teléfono')
  })

  it('omite las partes que el error no trae', () => {
    expect(getErrorDetail({ message: 'Internal Server Error' })).toBe('Internal Server Error')
  })

  // El mensaje de una regla de negocio ya se explica solo; repetirlo abajo
  // como "detalle técnico" no aporta nada.
  it('no devuelve detalle para un AppError', () => {
    expect(getErrorDetail(new AppError('No hay cupo disponible.'))).toBeNull()
  })

  it('no devuelve detalle cuando no hay error', () => {
    expect(getErrorDetail(null)).toBeNull()
  })
})
