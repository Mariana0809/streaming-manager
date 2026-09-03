import { describe, it, expect, beforeEach, vi } from 'vitest'
import { ok, fails, findCall } from '../../../test/supabaseMock'
import { AppError } from '../../../utils/errors'

const state = vi.hoisted(() => ({ responses: {}, calls: [] }))

vi.mock('../../../lib/supabaseClient', async () => {
  const { createSupabaseMock } = await import('../../../test/supabaseMock')
  return { supabase: createSupabaseMock(state) }
})

const { deleteClient } = await import('./clientsService')

beforeEach(() => {
  state.responses = {}
  state.calls = []
})

describe('deleteClient', () => {
  it('borra cuando no hay nada que lo impida', async () => {
    state.responses.clients = [ok(null)]

    await expect(deleteClient(7)).resolves.toBeUndefined()

    const borrado = findCall(state, 'clients', 'delete')
    expect(borrado.filters).toContainEqual(['eq', 'id', 7])
  })

  // 23503 = foreign_key_violation. El mensaje crudo de Postgres habla de
  // constraints y nombres de tablas; el usuario necesita saber qué hacer.
  it('explica en castellano que tiene suscripciones asociadas', async () => {
    state.responses.clients = [
      fails({
        code: '23503',
        message: 'update or delete on table "clients" violates foreign key constraint',
      }),
    ]

    await expect(deleteClient(7)).rejects.toThrow('No es posible eliminar este cliente porque tiene suscripciones asociadas')
  })

  it('marca ese mensaje como listo para mostrar', async () => {
    state.responses.clients = [fails({ code: '23503', message: 'foreign key violation' })]

    // Si no fuera un AppError, getFriendlyError lo reemplazaría por un genérico.
    await expect(deleteClient(7)).rejects.toBeInstanceOf(AppError)
  })

  it('no inventa explicaciones para otros errores', async () => {
    const original = { code: '42501', message: 'permission denied' }
    state.responses.clients = [fails(original)]

    // Se propaga tal cual: getFriendlyError se encarga de traducirlo.
    await expect(deleteClient(7)).rejects.toBe(original)
  })
})
