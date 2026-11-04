import { describe, it, expect } from 'vitest'
import { getMonthlyReport, getPercentage, getPeriodCost } from './monthlyReport'

describe('getPeriodCost', () => {
  it('el mes conserva el costo mensual', () => {
    expect(getPeriodCost(76000, 'month')).toBe(76000)
    expect(getPeriodCost(76000)).toBe(76000)
  })

  it('la semana es 7/30 del costo mensual, redondeada', () => {
    expect(getPeriodCost(30000, 'week')).toBe(7000)
    expect(getPeriodCost(76000, 'week')).toBe(17733)
  })

  it('el año son doce meses de costo', () => {
    expect(getPeriodCost(76000, 'year')).toBe(912000)
  })

  it('sin costo mensual, ningún período tiene costo', () => {
    expect(getPeriodCost(0, 'week')).toBe(0)
    expect(getPeriodCost(0, 'year')).toBe(0)
  })
})

describe('el reporte según el período', () => {
  const accounts = [{ id: 1, cost_price: 30000 }]
  const subscriptions = [{ account_id: 1, is_active: true }]

  it('prorratea el costo y la ganancia, pero no los ingresos', () => {
    const payments = [{ amount: 15000, subscriptions: null }]

    const week = getMonthlyReport({ accounts, subscriptions, payments, period: 'week' })
    const year = getMonthlyReport({ accounts, subscriptions, payments, period: 'year' })

    expect(week).toMatchObject({ income: 15000, cost: 7000, profit: 8000 })
    expect(year).toMatchObject({ income: 15000, cost: 360000, profit: -345000 })
  })

  it('sin indicar período se comporta como el mensual', () => {
    expect(getMonthlyReport({ accounts, subscriptions, payments: [] }).cost).toBe(30000)
  })
})

describe('getPercentage', () => {
  it('calcula el porcentaje entero de una parte sobre el total', () => {
    expect(getPercentage(9000, 85000)).toBe(11)
    expect(getPercentage(75000, 85000)).toBe(88)
  })

  it('admite partes negativas (ganancia en pérdida)', () => {
    expect(getPercentage(-5000, 10000)).toBe(-50)
  })

  it('devuelve null cuando no hay total contra qué medir', () => {
    expect(getPercentage(100, 0)).toBeNull()
    expect(getPercentage(0, 0)).toBeNull()
    expect(getPercentage(100, -5)).toBeNull()
  })
})

function pago(amount, platformName) {
  return {
    amount,
    subscriptions: platformName ? { accounts: { platforms: { name: platformName } } } : null,
  }
}

describe('ingresos del mes', () => {
  it('suma todos los pagos registrados', () => {
    const { income } = getMonthlyReport({
      payments: [pago(5000, 'Netflix'), pago(3000, 'Disney+'), pago(2500, 'Netflix')],
    })

    expect(income).toBe(10500)
  })

  // Los importes vienen de Postgres como texto: sin Number() se concatenarían
  // ("5000" + "3000" = "50003000") en vez de sumarse.
  it('suma importes que llegan como texto', () => {
    const { income } = getMonthlyReport({ payments: [pago('5000'), pago('3000')] })

    expect(income).toBe(8000)
  })

  it('da 0 si no hubo pagos', () => {
    expect(getMonthlyReport({ payments: [] }).income).toBe(0)
  })
})

describe('costo del mes', () => {
  const accounts = [
    { id: 1, cost_price: 2000 },
    { id: 2, cost_price: 3000 },
    { id: 3, cost_price: 4000 },
  ]

  it('suma solo las cuentas con alguna suscripción activa', () => {
    const { cost } = getMonthlyReport({
      accounts,
      subscriptions: [
        { account_id: 1, is_active: true },
        { account_id: 2, is_active: true },
      ],
    })

    // La cuenta 3 no se usa: no se paga.
    expect(cost).toBe(5000)
  })

  it('el proveedor cobra por perfil: una cuenta cuesta su costo por sus perfiles', () => {
    const { cost } = getMonthlyReport({
      accounts: [{ id: 1, cost_price: 4000, max_profiles: 3 }],
      subscriptions: [{ account_id: 1, is_active: true }],
    })

    expect(cost).toBe(12000)
  })

  // Una cuenta con 4 perfiles vendidos se paga una sola vez.
  it('cuenta una sola vez una cuenta con varias suscripciones', () => {
    const { cost } = getMonthlyReport({
      accounts,
      subscriptions: [
        { account_id: 1, is_active: true },
        { account_id: 1, is_active: true },
        { account_id: 1, is_active: true },
      ],
    })

    expect(cost).toBe(2000)
  })

  it('ignora las suscripciones dadas de baja', () => {
    const { cost } = getMonthlyReport({
      accounts,
      subscriptions: [
        { account_id: 1, is_active: true },
        { account_id: 2, is_active: false },
      ],
    })

    expect(cost).toBe(2000)
  })

  it('da 0 si ninguna cuenta está en uso', () => {
    expect(getMonthlyReport({ accounts, subscriptions: [] }).cost).toBe(0)
  })

  it('suma costos que llegan como texto', () => {
    const { cost } = getMonthlyReport({
      accounts: [{ id: 1, cost_price: '2500' }],
      subscriptions: [{ account_id: 1, is_active: true }],
    })

    expect(cost).toBe(2500)
  })
})

describe('ganancia del mes', () => {
  it('es la diferencia entre ingresos y costo', () => {
    const { income, cost, profit } = getMonthlyReport({
      accounts: [{ id: 1, cost_price: 2000 }],
      subscriptions: [{ account_id: 1, is_active: true }],
      payments: [pago(5000)],
    })

    expect(income).toBe(5000)
    expect(cost).toBe(2000)
    expect(profit).toBe(3000)
  })

  // Un mes con cuentas pagadas y clientes que todavía no pagaron da negativo,
  // y la pantalla lo muestra en rojo. No debe quedar en 0.
  it('puede dar negativo si se gastó más de lo que entró', () => {
    const { profit } = getMonthlyReport({
      accounts: [{ id: 1, cost_price: 8000 }],
      subscriptions: [{ account_id: 1, is_active: true }],
      payments: [pago(3000)],
    })

    expect(profit).toBe(-5000)
  })

  it('da 0 sin datos', () => {
    expect(getMonthlyReport()).toEqual({ income: 0, cost: 0, profit: 0, incomeByPlatform: [] })
  })

  // Los hooks devuelven null mientras cargan; el reporte no debe romperse.
  it('tolera que las listas lleguen en null', () => {
    expect(getMonthlyReport({ accounts: null, subscriptions: null, payments: null })).toEqual({
      income: 0,
      cost: 0,
      profit: 0,
      incomeByPlatform: [],
    })
  })
})

describe('ingresos por plataforma', () => {
  it('agrupa los pagos por plataforma', () => {
    const { incomeByPlatform } = getMonthlyReport({
      payments: [pago(5000, 'Netflix'), pago(3000, 'Disney+'), pago(2500, 'Netflix')],
    })

    expect(incomeByPlatform).toEqual([
      { name: 'Netflix', amount: 7500 },
      { name: 'Disney+', amount: 3000 },
    ])
  })

  it('ordena de mayor a menor ingreso', () => {
    const { incomeByPlatform } = getMonthlyReport({
      payments: [pago(1000, 'Netflix'), pago(9000, 'HBO Max'), pago(5000, 'Disney+')],
    })

    expect(incomeByPlatform.map((fila) => fila.name)).toEqual(['HBO Max', 'Disney+', 'Netflix'])
  })

  // Si se borró la cuenta o la plataforma, el pago igual tiene que aparecer:
  // el dinero entró y no puede desaparecer del reporte.
  it('agrupa bajo "Sin plataforma" los pagos sin plataforma asociada', () => {
    const { incomeByPlatform, income } = getMonthlyReport({
      payments: [pago(5000, 'Netflix'), pago(2000, null)],
    })

    expect(incomeByPlatform).toContainEqual({ name: 'Sin plataforma', amount: 2000 })
    expect(income).toBe(7000)
  })

  it('devuelve una lista vacía si no hubo pagos', () => {
    expect(getMonthlyReport({ payments: [] }).incomeByPlatform).toEqual([])
  })
})
