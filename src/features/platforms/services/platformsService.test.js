import { describe, it, expect, beforeEach, vi } from 'vitest'
import { ok, fails, findCall } from '../../../test/supabaseMock'
import { AppError } from '../../../utils/errors'

const state = vi.hoisted(() => ({ responses: {}, calls: [] }))

vi.mock('../../../lib/supabaseClient', async () => {
  const { createSupabaseMock } = await import('../../../test/supabaseMock')
  return { supabase: createSupabaseMock(state) }
})

const { createPlatform, updatePlatform, deletePlatform } = await import('./platformsService')

beforeEach(() => {
  state.responses = {}
  state.calls = []
})

describe('visibilidad en el catálogo público', () => {
  it('al crear envía si la plataforma se muestra en el catálogo', async () => {
    state.responses.platforms = [ok({ id: 1 })]

    await createPlatform({ name: 'Netflix', salePrice: 15000, isPublic: false })

    expect(findCall(state, 'platforms', 'insert').payload).toEqual({
      name: 'Netflix',
      sale_price: 15000,
      is_public: false,
    })
  })

  it('guarda la descripción recortada, y null si queda vacía', async () => {
    state.responses.platforms = [ok({ id: 1 }), ok({ id: 1 })]

    await createPlatform({ name: 'Netflix', salePrice: 1, isPublic: true, description: '  Calidad HD  ' })
    await updatePlatform(1, { name: 'Netflix', salePrice: 1, isPublic: true, description: '   ' })

    expect(findCall(state, 'platforms', 'insert').payload.description).toBe('Calidad HD')
    expect(findCall(state, 'platforms', 'update').payload.description).toBeNull()
  })

  it('si no se toca la descripción, no se envía la columna', async () => {
    state.responses.platforms = [ok({ id: 1 }), ok({ id: 1 })]

    await createPlatform({ name: 'Netflix', salePrice: 1, isPublic: true })
    await updatePlatform(1, { name: 'Netflix', salePrice: 1, isPublic: true })

    expect(findCall(state, 'platforms', 'insert').payload).not.toHaveProperty('description')
    expect(findCall(state, 'platforms', 'update').payload).not.toHaveProperty('description')
  })

  it('al editar guarda el cambio de visibilidad', async () => {
    state.responses.platforms = [ok({ id: 1 })]

    await updatePlatform(1, { name: 'Netflix', salePrice: 15000, isPublic: true })

    expect(findCall(state, 'platforms', 'update').payload).toMatchObject({ is_public: true })
  })
})

describe('deletePlatform', () => {
  it('borra cuando no hay nada que lo impida', async () => {
    state.responses.platforms = [ok(null)]

    await expect(deletePlatform(7)).resolves.toBeUndefined()

    const borrado = findCall(state, 'platforms', 'delete')
    expect(borrado.filters).toContainEqual(['eq', 'id', 7])
  })

  // 23503 = foreign_key_violation. El mensaje crudo de Postgres habla de
  // constraints y nombres de tablas; el usuario necesita saber qué hacer.
  it('explica en castellano que tiene cuentas asociadas', async () => {
    state.responses.platforms = [
      fails({
        code: '23503',
        message: 'update or delete on table "platforms" violates foreign key constraint',
      }),
    ]

    await expect(deletePlatform(7)).rejects.toThrow('No es posible eliminar esta plataforma porque tiene cuentas asociadas')
  })

  it('marca ese mensaje como listo para mostrar', async () => {
    state.responses.platforms = [fails({ code: '23503', message: 'foreign key violation' })]

    // Si no fuera un AppError, getFriendlyError lo reemplazaría por un genérico.
    await expect(deletePlatform(7)).rejects.toBeInstanceOf(AppError)
  })

  it('no inventa explicaciones para otros errores', async () => {
    const original = { code: '42501', message: 'permission denied' }
    state.responses.platforms = [fails(original)]

    // Se propaga tal cual: getFriendlyError se encarga de traducirlo.
    await expect(deletePlatform(7)).rejects.toBe(original)
  })
})
