import { describe, it, expect, beforeEach, vi } from 'vitest'
import { ok, fails, findCall } from '../../../test/supabaseMock'
import { AppError } from '../../../utils/errors'

const state = vi.hoisted(() => ({ responses: {}, calls: [] }))

vi.mock('../../../lib/supabaseClient', async () => {
  const { createSupabaseMock } = await import('../../../test/supabaseMock')
  return { supabase: createSupabaseMock(state) }
})

const { createProvider, updateProvider, deleteProvider } = await import('./providersService')

beforeEach(() => {
  state.responses = {}
  state.calls = []
})

describe('createProvider', () => {
  it('envía el payload tal cual y devuelve la fila creada', async () => {
    const creado = { id: 1, name: 'Proveedor Juan', contact: null }
    state.responses.providers = [ok(creado)]

    await expect(createProvider({ name: 'Proveedor Juan', contact: null })).resolves.toEqual(creado)

    expect(findCall(state, 'providers', 'insert').payload).toEqual({ name: 'Proveedor Juan', contact: null })
  })

  // 23505 = unique_violation: el nombre es único.
  it('explica en castellano que el nombre ya existe', async () => {
    state.responses.providers = [fails({ code: '23505', message: 'duplicate key value' })]

    const promesa = createProvider({ name: 'Proveedor Juan' })

    await expect(promesa).rejects.toThrow('Ya existe un proveedor con ese nombre')
    await expect(promesa).rejects.toBeInstanceOf(AppError)
  })

  it('no inventa explicaciones para otros errores', async () => {
    const original = { code: '42501', message: 'permission denied' }
    state.responses.providers = [fails(original)]

    await expect(createProvider({ name: 'X' })).rejects.toBe(original)
  })
})

describe('updateProvider', () => {
  it('actualiza solo la fila indicada', async () => {
    state.responses.providers = [ok({ id: 3, name: 'Nuevo' })]

    await updateProvider(3, { name: 'Nuevo' })

    const llamada = findCall(state, 'providers', 'update')
    expect(llamada.filters).toContainEqual(['eq', 'id', 3])
    expect(llamada.payload).toEqual({ name: 'Nuevo' })
  })

  it('explica en castellano que el nombre ya existe', async () => {
    state.responses.providers = [fails({ code: '23505', message: 'duplicate key value' })]

    await expect(updateProvider(3, { name: 'Repetido' })).rejects.toThrow('Ya existe un proveedor con ese nombre')
  })
})

describe('deleteProvider', () => {
  it('borra cuando no hay nada que lo impida', async () => {
    state.responses.providers = [ok(null)]

    await expect(deleteProvider(7)).resolves.toBeUndefined()

    expect(findCall(state, 'providers', 'delete').filters).toContainEqual(['eq', 'id', 7])
  })

  // 23503 = foreign_key_violation: el mensaje crudo de Postgres no le sirve a nadie.
  it('explica en castellano que tiene cuentas asociadas', async () => {
    state.responses.providers = [fails({ code: '23503', message: 'violates foreign key constraint' })]

    const promesa = deleteProvider(7)

    await expect(promesa).rejects.toThrow('No es posible eliminar este proveedor porque tiene cuentas asociadas')
    await expect(promesa).rejects.toBeInstanceOf(AppError)
  })

  it('no inventa explicaciones para otros errores', async () => {
    const original = { code: '42501', message: 'permission denied' }
    state.responses.providers = [fails(original)]

    await expect(deleteProvider(7)).rejects.toBe(original)
  })
})
