import { describe, it, expect } from 'vitest'
import {
  filterPaymentsByPlatform,
  getPaymentsBreakdown,
  getSubscriptionsByHealth,
  getPlatformAccountsDetail,
} from './reportDetails'

function payment(client, platform, amount, cost, paidAt) {
  return {
    amount,
    paid_at: paidAt,
    subscriptions: { clients: { name: client }, accounts: { cost_price: cost, platforms: { name: platform } } },
  }
}

const payments = [
  payment('Ana', 'Netflix', 10, 4, '2026-10-05'),
  payment('Ana', 'Disney+', 8, 3, '2026-10-20'),
  payment('Luis', 'Netflix', 10, 4, '2026-11-02'),
]

describe('filtros de pagos', () => {
  it('filtra por plataforma', () => {
    expect(filterPaymentsByPlatform(payments, 'Netflix')).toHaveLength(2)
    expect(filterPaymentsByPlatform(null, 'Netflix')).toEqual([])
  })
})

describe('getPaymentsBreakdown', () => {
  it('suma totales y desglosa por plataforma y cliente, mayor ganancia primero', () => {
    const result = getPaymentsBreakdown(payments)

    expect(result).toMatchObject({ count: 3, income: 28, cost: 11, profit: 17 })
    expect(result.byPlatform.map((p) => [p.name, p.profit, p.count])).toEqual([
      ['Netflix', 12, 2],
      ['Disney+', 5, 1],
    ])
    expect(result.byClient.map((c) => [c.name, c.profit])).toEqual([
      ['Ana', 11],
      ['Luis', 6],
    ])
  })

  it('con pagos nulos devuelve todo en cero', () => {
    expect(getPaymentsBreakdown(null)).toMatchObject({ count: 0, income: 0, profit: 0, byClient: [] })
  })
})

describe('getSubscriptionsByHealth', () => {
  function inDays(days) {
    const date = new Date()
    date.setDate(date.getDate() + days)
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  }
  const subscriptions = [
    { id: 1, is_active: true, end_date: inDays(-2) },
    { id: 2, is_active: true, end_date: inDays(5) },
    { id: 3, is_active: true, end_date: inDays(20) },
    { id: 4, is_active: false, end_date: inDays(-9) },
  ]

  it('separa vencidas, por vencer y al día, ignorando las inactivas', () => {
    expect(getSubscriptionsByHealth(subscriptions, 'overdue').map((s) => s.id)).toEqual([1])
    expect(getSubscriptionsByHealth(subscriptions, 'soon').map((s) => s.id)).toEqual([2])
    expect(getSubscriptionsByHealth(subscriptions, 'ok').map((s) => s.id)).toEqual([3])
  })
})

describe('getPlatformAccountsDetail', () => {
  const accounts = [
    { id: 'a', email: 'a@x.com', max_profiles: 2, is_active: true, platforms: { name: 'Netflix' } },
    { id: 'b', email: 'b@x.com', max_profiles: 1, is_active: true, platforms: { name: 'Netflix' } },
    { id: 'c', email: 'c@x.com', max_profiles: 1, is_active: false, platforms: { name: 'Netflix' } },
  ]
  const subscriptions = [{ id: 1, account_id: 'a', is_active: true, end_date: '2026-12-01', clients: { name: 'Ana' } }]

  it('lista las cuentas activas de la plataforma con sus clientes y cupos', () => {
    const result = getPlatformAccountsDetail(accounts, subscriptions, 'Netflix')

    // Empatan en cupos libres (1 y 1): desempata el correo.
    expect(result.map((account) => account.id)).toEqual(['a', 'b'])
    expect(result[0]).toMatchObject({ used: 1, max: 2, free: 1 })
    expect(result[0].clients[0].name).toBe('Ana')
  })
})
