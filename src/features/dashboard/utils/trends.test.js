import { describe, it, expect } from 'vitest'
import {
  getMonthKey,
  getLastMonths,
  getMonthsRange,
  getMonthlyIncome,
  getMonthlyProfit,
  countByMonth,
  getTrend,
  getRecentPayments,
} from './trends'

const noviembre = new Date(2026, 10, 15)

describe('meses', () => {
  it('saca el mes de una fecha con y sin hora', () => {
    expect(getMonthKey('2026-07-15')).toBe('2026-07')
    expect(getMonthKey(new Date(2026, 6, 15, 12).toISOString())).toBe('2026-07')
    expect(getMonthKey(null)).toBeNull()
  })

  it('lista los últimos meses del más viejo al más nuevo, cruzando el año', () => {
    const months = getLastMonths(new Date(2026, 1, 10), 4)

    expect(months.map((month) => month.key)).toEqual(['2025-11', '2025-12', '2026-01', '2026-02'])
    expect(months[3].label).toBe('feb')
  })

  it('el rango cubre desde el primer día del primer mes hasta el último del actual', () => {
    expect(getMonthsRange(noviembre, 6)).toEqual({ start: '2026-06-01', end: '2026-11-30' })
  })
})

describe('ingresos por mes', () => {
  it('suma y cuenta los pagos de cada mes, y deja en cero los meses sin pagos', () => {
    const payments = [
      { paid_at: '2026-11-02', amount: '15000' },
      { paid_at: '2026-11-20', amount: 10000 },
      { paid_at: '2026-09-05', amount: 12000 },
      { paid_at: '2025-01-01', amount: 99999 },
    ]

    const months = getMonthlyIncome(payments, noviembre, 3)

    expect(months.map((month) => month.amount)).toEqual([12000, 0, 25000])
    expect(months.map((month) => month.count)).toEqual([1, 0, 2])
  })

  it('tolera una lista que todavía no cargó', () => {
    expect(getMonthlyIncome(null, noviembre, 2).map((month) => month.amount)).toEqual([0, 0])
  })
})

describe('ganancia por mes', () => {
  it('resta, a cada pago, el costo de su perfil', () => {
    const cuenta = (cost) => ({ accounts: { cost_price: cost } })
    const payments = [
      { paid_at: '2026-11-02', amount: 15000, subscriptions: cuenta(9000) },
      { paid_at: '2026-11-20', amount: 10000, subscriptions: cuenta('7000') },
      { paid_at: '2026-09-05', amount: 12000, subscriptions: cuenta(8000) },
    ]

    const months = getMonthlyProfit(payments, noviembre, 3)

    expect(months.map((month) => month.amount)).toEqual([4000, 0, 9000])
    expect(months.map((month) => month.count)).toEqual([1, 0, 2])
  })
})

describe('conteo por mes', () => {
  it('cuenta lo del mes actual y lo del anterior', () => {
    const clients = [
      { created_at: '2026-11-01T10:00:00' },
      { created_at: '2026-11-10T10:00:00' },
      { created_at: '2026-10-20T10:00:00' },
      { created_at: '2026-05-20T10:00:00' },
    ]

    expect(countByMonth(clients, 'created_at', noviembre)).toEqual({ current: 2, previous: 1 })
  })
})

describe('tendencia', () => {
  it('sube, baja o se queda igual, con su porcentaje', () => {
    expect(getTrend(150, 100)).toEqual({ direction: 'up', percent: 50 })
    expect(getTrend(50, 100)).toEqual({ direction: 'down', percent: 50 })
    expect(getTrend(100, 100)).toEqual({ direction: 'flat', percent: 0 })
  })

  it('sin mes anterior es "nuevo" (no hay porcentaje), y sin nada no se muestra', () => {
    expect(getTrend(5, 0)).toEqual({ direction: 'new', percent: null })
    expect(getTrend(0, 0)).toBeNull()
  })

  it('si se pierde todo frente al mes anterior, baja 100 %', () => {
    expect(getTrend(0, 40)).toEqual({ direction: 'down', percent: 100 })
  })
})

describe('pagos recientes', () => {
  it('deja primero los más nuevos y respeta el límite', () => {
    const payments = [
      { paid_at: '2026-11-01', amount: 1 },
      { paid_at: '2026-11-09', amount: 2 },
      { paid_at: '2026-11-05', amount: 3 },
    ]

    expect(getRecentPayments(payments, 2).map((payment) => payment.amount)).toEqual([2, 3])
    expect(getRecentPayments(null)).toEqual([])
  })
})
