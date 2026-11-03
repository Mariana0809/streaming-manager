import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createSupabaseMock, ok, fails } from '../../../test/supabaseMock'

const state = { responses: {}, calls: [] }

vi.mock('../../../lib/supabaseClient', () => ({
  supabase: createSupabaseMock(state),
}))

const { getPublicCatalog } = await import('./catalogService')

beforeEach(() => {
  state.responses = {}
  state.calls = []
})

describe('catálogo público', () => {
  it('pide la función pública y no lee las tablas', async () => {
    state.responses['rpc:get_public_catalog'] = [ok([])]

    await getPublicCatalog()

    expect(state.calls).toHaveLength(1)
    expect(state.calls[0].table).toBe('rpc:get_public_catalog')
  })

  it('marca como disponible solo la plataforma con perfiles libres', async () => {
    state.responses['rpc:get_public_catalog'] = [
      ok([
        { id: 1, name: 'Netflix', icon_url: 'n.png', sale_price: '15000.00', description: 'Calidad HD', free_profiles: 3 },
        { id: 2, name: 'HBO MAX', icon_url: null, sale_price: '10000.00', free_profiles: 0 },
      ]),
    ]

    const catalog = await getPublicCatalog()

    expect(catalog).toEqual([
      { id: 1, name: 'Netflix', iconUrl: 'n.png', salePrice: 15000, description: 'Calidad HD', isAvailable: true },
      { id: 2, name: 'HBO MAX', iconUrl: null, salePrice: 10000, description: null, isAvailable: false },
    ])
  })

  it('no deja pasar ningún dato que no sea del catálogo', async () => {
    state.responses['rpc:get_public_catalog'] = [
      ok([{ id: 1, name: 'Netflix', icon_url: null, sale_price: 1, free_profiles: 1, password: 'secreta' }]),
    ]

    const [platform] = await getPublicCatalog()

    expect(Object.keys(platform).sort()).toEqual(['description', 'iconUrl', 'id', 'isAvailable', 'name', 'salePrice'])
  })

  it('devuelve lista vacía si la base no responde con datos', async () => {
    state.responses['rpc:get_public_catalog'] = [ok(null)]

    await expect(getPublicCatalog()).resolves.toEqual([])
  })

  it('propaga el error de la base', async () => {
    const error = { message: 'boom' }
    state.responses['rpc:get_public_catalog'] = [fails(error)]

    await expect(getPublicCatalog()).rejects.toBe(error)
  })
})
