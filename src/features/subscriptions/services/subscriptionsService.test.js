import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { ok, fails, findCall as find, countCalls as count } from '../../../test/supabaseMock'

const state = vi.hoisted(() => ({ responses: {}, calls: [] }))

vi.mock('../../../lib/supabaseClient', async () => {
  const { createSupabaseMock } = await import('../../../test/supabaseMock')
  return { supabase: createSupabaseMock(state) }
})

const {
  createSubscription,
  updateSubscription,
  deleteSubscription,
  setSubscriptionActive,
  renewSubscription,
  getPaymentsThisMonth,
  getSubscriptions,
  getSubscriptionById,
} = await import('./subscriptionsService')

// Envoltorios para no repetir `state` en cada llamada.
const findCall = (table, op) => find(state, table, op)
const countCalls = (table, op) => count(state, table, op)

beforeEach(() => {
  state.responses = {}
  state.calls = []
})

afterEach(() => {
  vi.useRealTimers()
})

// Datos base de una suscripción nueva y válida.
const nuevaSuscripcion = {
  account_id: 7,
  client_id: 3,
  start_date: '2026-01-15',
  end_date: '2026-02-14', // exactamente 30 días
  is_paid: false,
}

// Prepara las respuestas para un alta que debería pasar todos los controles.
function altaConCupo({
  maxProfiles = 3,
  ocupados = 1,
  platformName = 'Netflix',
  salePrice = 5000,
  price = null,
} = {}) {
  state.responses.accounts = [
    ok({ max_profiles: maxProfiles }),
    ok({ platforms: { name: platformName } }),
  ]
  state.responses.subscriptions = [
    ok(null, { count: ocupados }),
    ok({ id: 99, price, accounts: { platforms: { sale_price: salePrice } } }),
  ]
  state.responses.subscription_payments = [ok(null)]
}

describe('cupo de perfiles por cuenta', () => {
  it('permite el alta cuando queda lugar', async () => {
    altaConCupo({ maxProfiles: 3, ocupados: 2 })

    await expect(createSubscription(nuevaSuscripcion)).resolves.toMatchObject({ id: 99 })
    expect(countCalls('subscriptions', 'insert')).toBe(1)
  })

  it('rechaza el alta cuando la cuenta está llena', async () => {
    altaConCupo({ maxProfiles: 3, ocupados: 3 })

    await expect(createSubscription(nuevaSuscripcion)).rejects.toThrow(
      'Esta cuenta ya tiene 3 de 3 perfiles ocupados. No hay cupo disponible.'
    )
  })

  it('no da de alta nada si no hay cupo', async () => {
    altaConCupo({ maxProfiles: 2, ocupados: 2 })

    await expect(createSubscription(nuevaSuscripcion)).rejects.toThrow()
    expect(countCalls('subscriptions', 'insert')).toBe(0)
  })

  it('rechaza también si de algún modo se pasó del máximo', async () => {
    altaConCupo({ maxProfiles: 2, ocupados: 5 })

    await expect(createSubscription(nuevaSuscripcion)).rejects.toThrow('No hay cupo disponible')
  })

  // Al editar, la propia suscripción no debe contarse como perfil ocupado:
  // si no, mover una suscripción dentro de una cuenta llena sería imposible.
  it('al editar no se cuenta a sí misma dentro del cupo', async () => {
    state.responses.accounts = [ok({ max_profiles: 2 })]
    state.responses.subscriptions = [
      ok(null, { count: 1 }),
      ok({ account_id: 7, start_date: '2026-01-15', end_date: '2026-02-14' }),
      ok({ id: 42 }),
    ]

    await updateSubscription(42, { account_id: 7 })

    const conteo = state.calls.find((call) => call.filters.some(([tipo]) => tipo === 'neq'))
    expect(conteo.filters).toContainEqual(['neq', 'id', 42])
  })
})

describe('duración mínima de 30 días', () => {
  it('acepta exactamente 30 días', async () => {
    altaConCupo()

    await expect(
      createSubscription({ ...nuevaSuscripcion, start_date: '2026-01-15', end_date: '2026-02-14' })
    ).resolves.toBeTruthy()
  })

  it('acepta más de 30 días', async () => {
    altaConCupo()

    await expect(
      createSubscription({ ...nuevaSuscripcion, start_date: '2026-01-15', end_date: '2026-03-15' })
    ).resolves.toBeTruthy()
  })

  it('rechaza 29 días', async () => {
    altaConCupo()

    await expect(
      createSubscription({ ...nuevaSuscripcion, start_date: '2026-01-15', end_date: '2026-02-13' })
    ).rejects.toThrow('La suscripción debe durar al menos 30 días desde la fecha de inicio.')
  })

  it('rechaza una fecha de fin anterior a la de inicio', async () => {
    altaConCupo()

    await expect(
      createSubscription({ ...nuevaSuscripcion, start_date: '2026-02-15', end_date: '2026-01-15' })
    ).rejects.toThrow('al menos 30 días')
  })

  it('no da de alta nada si la duración es inválida', async () => {
    altaConCupo()

    await expect(
      createSubscription({ ...nuevaSuscripcion, end_date: '2026-01-20' })
    ).rejects.toThrow()
    expect(countCalls('subscriptions', 'insert')).toBe(0)
  })

  // Al editar solo la fecha de fin, el mínimo se mide contra el inicio
  // que ya tenía guardado la suscripción.
  it('al editar mide contra la fecha de inicio guardada', async () => {
    state.responses.accounts = []
    state.responses.subscriptions = [
      ok({ account_id: 7, start_date: '2026-01-15', end_date: '2026-02-14' }),
    ]

    await expect(
      updateSubscription(42, { end_date: '2026-02-01', date_change_reason: 'ajuste' })
    ).rejects.toThrow('al menos 30 días')
  })
})

describe('motivo obligatorio al mover el vencimiento', () => {
  it('rechaza el cambio de fecha sin motivo', async () => {
    state.responses.subscriptions = [
      ok({ account_id: 7, start_date: '2026-01-15', end_date: '2026-02-14' }),
    ]

    await expect(updateSubscription(42, { end_date: '2026-03-16' })).rejects.toThrow(
      'Para cambiar la fecha de vencimiento debe indicar el motivo.'
    )
    expect(countCalls('subscriptions', 'update')).toBe(0)
  })

  it('registra el motivo en el historial cuando se indica', async () => {
    state.responses.subscriptions = [
      ok({ account_id: 7, start_date: '2026-01-15', end_date: '2026-02-14' }),
      ok({ id: 42 }),
    ]
    state.responses.subscription_date_changes = [ok(null)]

    await updateSubscription(42, { end_date: '2026-03-16', date_change_reason: 'El cliente pagó tarde' })

    expect(findCall('subscription_date_changes', 'insert').payload).toEqual({
      subscription_id: 42,
      previous_end_date: '2026-02-14',
      new_end_date: '2026-03-16',
      reason: 'El cliente pagó tarde',
    })
  })

  // date_change_reason no es una columna de subscriptions: si se colara en
  // el update, Postgres rechazaría la operación entera.
  it('no manda el motivo como si fuera un campo de la suscripción', async () => {
    state.responses.subscriptions = [
      ok({ account_id: 7, start_date: '2026-01-15', end_date: '2026-02-14' }),
      ok({ id: 42 }),
    ]
    state.responses.subscription_date_changes = [ok(null)]

    await updateSubscription(42, { end_date: '2026-03-16', date_change_reason: 'atraso' })

    const update = findCall('subscriptions', 'update')
    expect(update.payload).not.toHaveProperty('date_change_reason')
    expect(update.payload).toEqual({ end_date: '2026-03-16' })
  })

  it('no pide motivo si la fecha de vencimiento no cambió', async () => {
    state.responses.subscriptions = [
      ok({ account_id: 7, start_date: '2026-01-15', end_date: '2026-02-14' }),
      ok({ id: 42 }),
    ]

    await expect(updateSubscription(42, { is_paid: true })).resolves.toBeTruthy()
    expect(findCall('subscription_date_changes', 'insert')).toBeUndefined()
  })
})

describe('formato del PIN según la plataforma', () => {
  it('acepta 4 dígitos en una plataforma común', async () => {
    altaConCupo({ platformName: 'Netflix' })

    await expect(createSubscription({ ...nuevaSuscripcion, pin: '1234' })).resolves.toBeTruthy()
  })

  it('rechaza 4 dígitos en Amazon Prime Video', async () => {
    altaConCupo({ platformName: 'Amazon Prime Video' })

    await expect(createSubscription({ ...nuevaSuscripcion, pin: '1234' })).rejects.toThrow(
      'El PIN debe tener 5 dígitos.'
    )
  })

  it('rechaza un PIN con letras', async () => {
    altaConCupo({ platformName: 'Netflix' })

    await expect(createSubscription({ ...nuevaSuscripcion, pin: '12a4' })).rejects.toThrow(
      'El PIN solo puede tener números.'
    )
  })

  it('no consulta la plataforma si no se cargó PIN', async () => {
    altaConCupo()

    await createSubscription(nuevaSuscripcion)

    // Solo la consulta del cupo toca la tabla de cuentas.
    expect(countCalls('accounts', 'select')).toBe(1)
  })
})

describe('renovación rápida', () => {
  it('extiende 30 días desde el vencimiento real, no desde hoy', async () => {
    // Vencida hace casi dos meses y recién ahora se renueva.
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-03-01T10:00:00'))

    state.responses.subscriptions = [
      ok({ end_date: '2026-01-10', accounts: { platforms: { sale_price: 5000 } } }),
      ok({ account_id: 7, start_date: '2025-12-11', end_date: '2026-01-10' }),
      ok({ id: 42 }),
    ]
    state.responses.subscription_date_changes = [ok(null)]
    state.responses.subscription_payments = [ok(null)]

    await renewSubscription(42)

    const update = findCall('subscriptions', 'update')
    expect(update.payload.end_date).toBe('2026-02-09') // 2026-01-10 + 30
    expect(update.payload.end_date).not.toBe('2026-03-31') // hoy + 30
  })

  it('marca la suscripción como pagada', async () => {
    state.responses.subscriptions = [
      ok({ end_date: '2026-01-10', accounts: { platforms: { sale_price: 5000 } } }),
      ok({ account_id: 7, start_date: '2025-12-11', end_date: '2026-01-10' }),
      ok({ id: 42 }),
    ]
    state.responses.subscription_date_changes = [ok(null)]
    state.responses.subscription_payments = [ok(null)]

    await renewSubscription(42)

    expect(findCall('subscriptions', 'update').payload.is_paid).toBe(true)
  })

  it('deja el motivo del cambio de fecha en el historial', async () => {
    state.responses.subscriptions = [
      ok({ end_date: '2026-01-10', accounts: { platforms: { sale_price: 5000 } } }),
      ok({ account_id: 7, start_date: '2025-12-11', end_date: '2026-01-10' }),
      ok({ id: 42 }),
    ]
    state.responses.subscription_date_changes = [ok(null)]
    state.responses.subscription_payments = [ok(null)]

    await renewSubscription(42)

    expect(findCall('subscription_date_changes', 'insert').payload.reason).toBe(
      'Renovación rápida (+30 días)'
    )
  })

  it('renueva sobre el vencimiento anterior también en una renovación al día', async () => {
    state.responses.subscriptions = [
      ok({ end_date: '2026-06-30', accounts: { platforms: { sale_price: 5000 } } }),
      ok({ account_id: 7, start_date: '2026-05-31', end_date: '2026-06-30' }),
      ok({ id: 42 }),
    ]
    state.responses.subscription_date_changes = [ok(null)]
    state.responses.subscription_payments = [ok(null)]

    await renewSubscription(42)

    expect(findCall('subscriptions', 'update').payload.end_date).toBe('2026-07-30')
  })
})

describe('pagos del mes en curso', () => {
  it('pide los pagos entre el primer y el último día del mes actual', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 8, 17, 10, 0, 0)) // 17 de septiembre de 2026
    state.responses.subscription_payments = [ok([])]

    await getPaymentsThisMonth()

    const consulta = findCall('subscription_payments', 'select')
    expect(consulta.filters).toEqual([
      ['gte', 'paid_at', '2026-09-01'],
      ['lte', 'paid_at', '2026-09-30'],
    ])
  })

  // Los días de borde son los que se pierden si el rango está corrido:
  // un pago del día 1 o del último día tiene que entrar en el mes.
  it('incluye el primer día del mes parada ese mismo día', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 8, 1, 0, 30, 0))
    state.responses.subscription_payments = [ok([])]

    await getPaymentsThisMonth()

    expect(findCall('subscription_payments', 'select').filters[0]).toEqual([
      'gte',
      'paid_at',
      '2026-09-01',
    ])
  })

  it('incluye el último día del mes parada esa noche', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 8, 30, 23, 45, 0))
    state.responses.subscription_payments = [ok([])]

    await getPaymentsThisMonth()

    expect(findCall('subscription_payments', 'select').filters[1]).toEqual([
      'lte',
      'paid_at',
      '2026-09-30',
    ])
  })

  it('ajusta el último día en febrero', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2028, 1, 10, 12, 0, 0)) // 2028 es bisiesto
    state.responses.subscription_payments = [ok([])]

    await getPaymentsThisMonth()

    expect(findCall('subscription_payments', 'select').filters).toEqual([
      ['gte', 'paid_at', '2028-02-01'],
      ['lte', 'paid_at', '2028-02-29'],
    ])
  })
})

describe('precio acordado con el cliente', () => {
  it('cobra el precio acordado en vez del de lista al dar de alta', async () => {
    altaConCupo({ salePrice: 8000, price: 7000 })

    await createSubscription({ ...nuevaSuscripcion, price: 7000, is_paid: true })

    expect(findCall('subscription_payments', 'insert').payload.amount).toBe(7000)
  })

  it('cobra el de lista si la suscripción no tiene precio propio', async () => {
    altaConCupo({ salePrice: 8000, price: null })

    await createSubscription({ ...nuevaSuscripcion, price: null, is_paid: true })

    expect(findCall('subscription_payments', 'insert').payload.amount).toBe(8000)
  })

  // Una suscripción regalada: 0 es un precio acordado, no "sin precio".
  it('respeta un precio acordado de 0', async () => {
    altaConCupo({ salePrice: 8000, price: 0 })

    await createSubscription({ ...nuevaSuscripcion, price: 0, is_paid: true })

    expect(findCall('subscription_payments', 'insert').payload.amount).toBe(0)
  })

  it('la renovación también cobra el precio acordado', async () => {
    state.responses.subscriptions = [
      ok({ end_date: '2026-01-10', price: 7000, accounts: { platforms: { sale_price: 8000 } } }),
      ok({ account_id: 7, start_date: '2025-12-11', end_date: '2026-01-10' }),
      ok({ id: 42 }),
    ]
    state.responses.subscription_date_changes = [ok(null)]
    state.responses.subscription_payments = [ok(null)]

    await renewSubscription(42)

    expect(findCall('subscription_payments', 'insert').payload.amount).toBe(7000)
  })

  it('la renovación cobra el de lista si no hay precio acordado', async () => {
    state.responses.subscriptions = [
      ok({ end_date: '2026-01-10', price: null, accounts: { platforms: { sale_price: 8000 } } }),
      ok({ account_id: 7, start_date: '2025-12-11', end_date: '2026-01-10' }),
      ok({ id: 42 }),
    ]
    state.responses.subscription_date_changes = [ok(null)]
    state.responses.subscription_payments = [ok(null)]

    await renewSubscription(42)

    expect(findCall('subscription_payments', 'insert').payload.amount).toBe(8000)
  })

  it('guarda el precio acordado como campo de la suscripción', async () => {
    altaConCupo({ price: 7000 })

    await createSubscription({ ...nuevaSuscripcion, price: 7000 })

    expect(findCall('subscriptions', 'insert').payload.price).toBe(7000)
  })
})

// El mock devuelve lo que se le carga sin mirar el select, así que un olvido
// en la lista de columnas no lo detecta ningún otro test: contra la base real
// el campo llegaría en undefined y el precio se calcularía mal en silencio.
describe('columnas que piden las consultas', () => {
  it('la renovación pide el precio acordado', async () => {
    state.responses.subscriptions = [
      ok({ end_date: '2026-01-10', price: 7000, accounts: { platforms: { sale_price: 8000 } } }),
      ok({ account_id: 7, start_date: '2025-12-11', end_date: '2026-01-10' }),
      ok({ id: 42 }),
    ]
    state.responses.subscription_date_changes = [ok(null)]
    state.responses.subscription_payments = [ok(null)]

    await renewSubscription(42)

    // Como columna suelta: "sale_price" también contiene "price", así que
    // buscar la subcadena a secas daría un test que nunca falla.
    expect(state.calls[0].columns).toMatch(/(^|,\s*)price\s*(,|$)/)
    expect(state.calls[0].columns).toContain('sale_price')
  })

  it('la lista trae el precio de lista para poder mostrarlo', async () => {
    state.responses.subscriptions = [ok([])]

    await getSubscriptions()

    expect(findCall('subscriptions', 'select').columns).toContain('sale_price')
  })

  it('la lista marca qué suscripciones tienen pagos y no expone el detalle de los pagos', async () => {
    state.responses.subscriptions = [
      ok([
        { id: 1, subscription_payments: [{ id: 10 }] },
        { id: 2, subscription_payments: [] },
      ]),
    ]

    const result = await getSubscriptions()

    expect(result).toEqual([
      { id: 1, has_payments: true },
      { id: 2, has_payments: false },
    ])
  })

  // Sin el teléfono en la consulta, el botón de WhatsApp nunca aparecería y nada fallaría a la vista.
  it('la lista y el detalle traen el teléfono del cliente', async () => {
    state.responses.subscriptions = [ok([])]
    await getSubscriptions()
    expect(findCall('subscriptions', 'select').columns).toContain('clients(name, phone)')

    state.calls = []
    state.responses.subscriptions = [ok({ id: 42 })]
    await getSubscriptionById(42)
    expect(findCall('subscriptions', 'select').columns).toContain('clients(name, phone)')
  })

  it('el detalle trae el precio de lista para poder mostrarlo', async () => {
    state.responses.subscriptions = [ok({ id: 42 })]

    await getSubscriptionById(42)

    expect(findCall('subscriptions', 'select').columns).toContain('sale_price')
  })
})

describe('precio por plataforma', () => {
  it('cobra la renovación al precio de venta de la plataforma', async () => {
    state.responses.subscriptions = [
      ok({ end_date: '2026-01-10', accounts: { platforms: { sale_price: 7500 } } }),
      ok({ account_id: 7, start_date: '2025-12-11', end_date: '2026-01-10' }),
      ok({ id: 42 }),
    ]
    state.responses.subscription_date_changes = [ok(null)]
    state.responses.subscription_payments = [ok(null)]

    await renewSubscription(42)

    expect(findCall('subscription_payments', 'insert').payload).toEqual({
      subscription_id: 42,
      amount: 7500,
    })
  })

  it('registra el primer pago si el alta ya viene marcada como pagada', async () => {
    altaConCupo({ salePrice: 5000 })

    await createSubscription({ ...nuevaSuscripcion, is_paid: true })

    expect(findCall('subscription_payments', 'insert').payload).toEqual({
      subscription_id: 99,
      amount: 5000,
    })
  })

  it('no registra ningún pago si el alta queda impaga', async () => {
    altaConCupo()

    await createSubscription({ ...nuevaSuscripcion, is_paid: false })

    expect(findCall('subscription_payments', 'insert')).toBeUndefined()
  })

  // Si la plataforma no tiene precio cargado, el pago queda en 0 en vez de
  // romper el alta: la revendedora puede corregirlo después.
  it('usa 0 cuando la plataforma no tiene precio cargado', async () => {
    state.responses.accounts = [ok({ max_profiles: 3 })]
    state.responses.subscriptions = [ok(null, { count: 0 }), ok({ id: 99, accounts: null })]
    state.responses.subscription_payments = [ok(null)]

    await createSubscription({ ...nuevaSuscripcion, is_paid: true })

    expect(findCall('subscription_payments', 'insert').payload.amount).toBe(0)
  })
})

describe('cobro al marcar como pagada una suscripción', () => {
  // La edición pide primero los datos actuales y después devuelve la fila ya actualizada.
  function edicion({ estabaPagada, price = null, salePrice = 8000 }) {
    state.responses.subscriptions = [
      ok({ account_id: 7, start_date: '2026-01-15', end_date: '2026-02-14', is_paid: estabaPagada }),
      ok({ id: 42, price, accounts: { platforms: { sale_price: salePrice } } }),
    ]
    state.responses.subscription_payments = [ok(null)]
  }

  it('registra el pago al pasar de "no pagó" a "pagó", al precio de lista', async () => {
    edicion({ estabaPagada: false })

    await updateSubscription(42, { is_paid: true })

    expect(countCalls('subscription_payments', 'insert')).toBe(1)
    expect(findCall('subscription_payments', 'insert').payload).toEqual({ subscription_id: 42, amount: 8000 })
  })

  it('cobra el precio acordado si la suscripción lo tiene', async () => {
    edicion({ estabaPagada: false, price: 7000 })

    await updateSubscription(42, { is_paid: true, price: 7000 })

    expect(findCall('subscription_payments', 'insert').payload.amount).toBe(7000)
  })

  it('respeta un precio acordado de 0', async () => {
    edicion({ estabaPagada: false, price: 0 })

    await updateSubscription(42, { is_paid: true, price: 0 })

    expect(findCall('subscription_payments', 'insert').payload.amount).toBe(0)
  })

  it('no registra nada si ya estaba pagada', async () => {
    edicion({ estabaPagada: true })

    await updateSubscription(42, { is_paid: true })

    expect(countCalls('subscription_payments', 'insert')).toBe(0)
  })

  it('no registra nada si la edición no toca el estado de pago', async () => {
    edicion({ estabaPagada: false })

    await updateSubscription(42, { profile_name: 'Perfil 2' })

    expect(countCalls('subscription_payments', 'insert')).toBe(0)
  })

  // Destildar no desharía el pago y volver a tildar registraría otro.
  it('rechaza volver a "No pagó" una suscripción ya pagada', async () => {
    edicion({ estabaPagada: true })

    await expect(updateSubscription(42, { is_paid: false })).rejects.toThrow('use Renovar')
    expect(countCalls('subscriptions', 'update')).toBe(0)
    expect(countCalls('subscription_payments', 'insert')).toBe(0)
    expect(countCalls('subscription_payments', 'delete')).toBe(0)
  })

  it('una suscripción impaga puede seguir impaga al editarla', async () => {
    edicion({ estabaPagada: false })

    await updateSubscription(42, { is_paid: false })

    expect(countCalls('subscription_payments', 'insert')).toBe(0)
  })

  // La renovación marca como pagada y registra su propio pago: no debe haber dos.
  it('la renovación de una suscripción impaga registra un solo pago', async () => {
    state.responses.subscriptions = [
      ok({ end_date: '2026-01-10', price: null, accounts: { platforms: { sale_price: 8000 } } }),
      ok({ account_id: 7, start_date: '2025-12-11', end_date: '2026-01-10', is_paid: false }),
      ok({ id: 42, price: null, accounts: { platforms: { sale_price: 8000 } } }),
    ]
    state.responses.subscription_date_changes = [ok(null)]
    state.responses.subscription_payments = [ok(null), ok(null)]

    await renewSubscription(42)

    expect(countCalls('subscription_payments', 'insert')).toBe(1)
  })
})

describe('dar de baja y reactivar una suscripción', () => {
  it('desactivar solo cambia is_active y no consulta el cupo', async () => {
    state.responses.subscriptions = [ok(null)]

    await setSubscriptionActive(42, false)

    const update = findCall('subscriptions', 'update')
    expect(update.payload).toEqual({ is_active: false })
    expect(update.filters).toContainEqual(['eq', 'id', 42])
    expect(countCalls('accounts', 'select')).toBe(0)
  })

  it('no toca pagos ni historial al dar de baja', async () => {
    state.responses.subscriptions = [ok(null)]

    await setSubscriptionActive(42, false)

    expect(countCalls('subscription_payments', 'delete')).toBe(0)
    expect(countCalls('subscriptions', 'delete')).toBe(0)
  })

  it('reactiva cuando la cuenta tiene cupo', async () => {
    state.responses.subscriptions = [ok({ account_id: 7 }), ok(null, { count: 1 }), ok(null)]
    state.responses.accounts = [ok({ max_profiles: 2 })]

    await setSubscriptionActive(42, true)

    expect(findCall('subscriptions', 'update').payload).toEqual({ is_active: true })
  })

  it('rechaza reactivar si la cuenta ya está llena', async () => {
    state.responses.subscriptions = [ok({ account_id: 7 }), ok(null, { count: 2 })]
    state.responses.accounts = [ok({ max_profiles: 2 })]

    await expect(setSubscriptionActive(42, true)).rejects.toThrow('No hay cupo disponible')
    expect(countCalls('subscriptions', 'update')).toBe(0)
  })
})

describe('la cuenta se desactiva sola al quedar sin suscripciones', () => {
  it('desactiva la cuenta si la suscripción eliminada era la última que la usaba', async () => {
    state.responses.subscriptions = [ok({ account_id: 7 }), ok(null), ok(null, { count: 0 })]
    state.responses.accounts = [ok(null)]

    await deleteSubscription(42)

    const update = findCall('accounts', 'update')
    expect(update.payload).toEqual({ is_active: false })
    expect(update.filters).toContainEqual(['eq', 'id', 7])
  })

  it('no toca la cuenta si todavía le quedan otras suscripciones', async () => {
    state.responses.subscriptions = [ok({ account_id: 7 }), ok(null), ok(null, { count: 2 })]

    await deleteSubscription(42)

    expect(countCalls('accounts', 'update')).toBe(0)
  })

  it('explica que no se puede eliminar si la suscripción tiene pagos registrados', async () => {
    state.responses.subscriptions = [ok({ account_id: 7 }), fails({ code: '23503' })]

    await expect(deleteSubscription(42)).rejects.toThrow('tiene pagos registrados')
    expect(countCalls('accounts', 'update')).toBe(0)
  })

  it('no toca la cuenta si el borrado falla por otro motivo', async () => {
    state.responses.subscriptions = [ok({ account_id: 7 }), fails({ code: '42501' })]

    await expect(deleteSubscription(42)).rejects.toBeTruthy()
    expect(countCalls('accounts', 'update')).toBe(0)
  })
})
