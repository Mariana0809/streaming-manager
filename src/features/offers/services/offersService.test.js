import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createSupabaseMock, ok, fails, findCall, countCalls } from '../../../test/supabaseMock'

const state = { responses: {}, calls: [] }

vi.mock('../../../lib/supabaseClient', () => ({
  supabase: createSupabaseMock(state),
}))

const { getOffers, createOffer, updateOffer, deleteOffer } = await import('./offersService')

beforeEach(() => {
  state.responses = {}
  state.calls = []
})

describe('ofertas publicadas', () => {
  it('devuelve cada oferta con los ids de sus plataformas', async () => {
    state.responses.offers = [
      ok([{ id: 1, name: 'Combo', price: 20000, offer_platforms: [{ platform_id: 3 }, { platform_id: 5 }] }]),
    ]

    const offers = await getOffers()

    expect(offers).toEqual([{ id: 1, name: 'Combo', price: 20000, platformIds: [3, 5] }])
  })

  it('crea la oferta y luego enlaza sus plataformas', async () => {
    state.responses.offers = [ok({ id: 7 })]
    state.responses.offer_platforms = [ok(null)]

    await createOffer({ name: ' Combo ', description: '  ', price: 20000, isVisible: true, platformIds: [3, 5] })

    expect(findCall(state, 'offers', 'insert').payload).toEqual({
      name: 'Combo',
      description: null,
      price: 20000,
      is_visible: true,
    })
    expect(findCall(state, 'offer_platforms', 'insert').payload).toEqual([
      { offer_id: 7, platform_id: 3 },
      { offer_id: 7, platform_id: 5 },
    ])
  })

  it('deshace la oferta si no se pueden guardar sus plataformas', async () => {
    state.responses.offers = [ok({ id: 7 }), ok(null)]
    state.responses.offer_platforms = [fails({ message: 'boom' })]

    await expect(
      createOffer({ name: 'Combo', description: '', price: 1, isVisible: true, platformIds: [3, 5] })
    ).rejects.toEqual({ message: 'boom' })

    expect(countCalls(state, 'offers', 'delete')).toBe(1)
    expect(findCall(state, 'offers', 'delete').filters).toEqual([['eq', 'id', 7]])
  })

  it('al editar cambia nombre, descripción, precio y visibilidad, no las plataformas', async () => {
    state.responses.offers = [ok({ id: 7 })]

    await updateOffer(7, { name: 'Nuevo', description: 'Texto', price: 18000, isVisible: false })

    expect(findCall(state, 'offers', 'update').payload).toEqual({
      name: 'Nuevo',
      description: 'Texto',
      price: 18000,
      is_visible: false,
    })
    expect(countCalls(state, 'offer_platforms', 'insert')).toBe(0)
  })

  it('elimina la oferta por su id', async () => {
    state.responses.offers = [ok(null)]

    await deleteOffer(7)

    expect(findCall(state, 'offers', 'delete').filters).toEqual([['eq', 'id', 7]])
  })

  it('propaga el error de la base', async () => {
    state.responses.offers = [fails({ message: 'boom' })]

    await expect(getOffers()).rejects.toEqual({ message: 'boom' })
  })
})
