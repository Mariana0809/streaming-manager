import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createSupabaseMock, ok, fails } from '../../../test/supabaseMock'

const state = { responses: {}, calls: [] }

vi.mock('../../../lib/supabaseClient', () => ({
  supabase: createSupabaseMock(state),
}))

const { getPublicOffers } = await import('./offersService')

beforeEach(() => {
  state.responses = {}
  state.calls = []
})

describe('ofertas públicas', () => {
  it('pide la función pública y no lee las tablas', async () => {
    state.responses['rpc:get_public_offers'] = [ok([])]

    await getPublicOffers()

    expect(state.calls).toHaveLength(1)
    expect(state.calls[0].table).toBe('rpc:get_public_offers')
  })

  it('calcula lo que ahorra el cliente frente a comprar por separado', async () => {
    state.responses['rpc:get_public_offers'] = [
      ok([
        {
          id: 1,
          name: 'Dúo',
          description: null,
          price: '24500.00',
          platforms: [
            { id: 1, name: 'Netflix', icon_url: 'n.png', sale_price: '15000.00' },
            { id: 2, name: 'Disney+', icon_url: null, sale_price: '12000.00' },
          ],
        },
      ]),
    ]

    const [offer] = await getPublicOffers()

    expect(offer.price).toBe(24500)
    expect(offer.separatePrice).toBe(27000)
    expect(offer.savings).toBe(2500)
    expect(offer.platforms.map((platform) => platform.name)).toEqual(['Netflix', 'Disney+'])
  })

  it('el ahorro nunca es negativo si los precios de lista bajaron', async () => {
    state.responses['rpc:get_public_offers'] = [
      ok([{ id: 1, name: 'Dúo', price: 30000, platforms: [{ id: 1, name: 'A', sale_price: 10000 }] }]),
    ]

    const [offer] = await getPublicOffers()

    expect(offer.savings).toBe(0)
  })

  it('propaga el error de la base', async () => {
    state.responses['rpc:get_public_offers'] = [fails({ message: 'boom' })]

    await expect(getPublicOffers()).rejects.toEqual({ message: 'boom' })
  })
})
