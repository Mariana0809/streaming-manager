import { describe, it, expect } from 'vitest'
import {
  getPeriodBuckets,
  getProfitByBucket,
  filterPaymentsByBucket,
  filterSubscriptionsExpiringIn,
  filterSubscriptionsOverlapping,
} from './periodBuckets'

const miercoles = new Date(2026, 10, 18) // semana del 16 al 22 de noviembre

describe('getPeriodBuckets', () => {
  it('semana: siete días de lunes a domingo', () => {
    const buckets = getPeriodBuckets('week', miercoles)

    expect(buckets).toHaveLength(7)
    expect(buckets[0]).toMatchObject({ from: '2026-11-16', to: '2026-11-16', label: 'lun' })
    expect(buckets[6].from).toBe('2026-11-22')
  })

  it('mes: tramos de 7 días y el último más corto', () => {
    const buckets = getPeriodBuckets('month', miercoles)

    expect(buckets.map((bucket) => bucket.label)).toEqual(['1–7', '8–14', '15–21', '22–28', '29–30'])
    expect(buckets[4]).toMatchObject({ from: '2026-11-29', to: '2026-11-30' })
  })

  it('año: doce meses', () => {
    const buckets = getPeriodBuckets('year', miercoles)

    expect(buckets).toHaveLength(12)
    expect(buckets[1]).toMatchObject({ from: '2026-02-01', to: '2026-02-28', label: 'feb' })
  })
})

describe('ganancia por tramo', () => {
  const payments = [
    { amount: 10, paid_at: '2026-11-02', subscriptions: { accounts: { cost_price: 4 } } },
    { amount: 10, paid_at: '2026-11-14', subscriptions: { accounts: { cost_price: 4 } } },
    { amount: 8, paid_at: '2026-11-15', subscriptions: { accounts: { cost_price: 3 } } },
  ]

  it('reparte los pagos por tramo, con los extremos incluidos', () => {
    const result = getProfitByBucket(payments, getPeriodBuckets('month', miercoles))

    expect(result.map((bucket) => [bucket.amount, bucket.count])).toEqual([[6, 1], [6, 1], [5, 1], [0, 0], [0, 0]])
  })

  it('filtra los pagos de un tramo', () => {
    expect(filterPaymentsByBucket(payments, { from: '2026-11-14', to: '2026-11-15' })).toHaveLength(2)
  })
})

describe('suscripciones del período', () => {
  const period = { start: '2026-11-01', end: '2026-11-30' }
  const subscriptions = [
    { id: 1, start_date: '2026-10-01', end_date: '2026-10-31' },
    { id: 2, start_date: '2026-10-20', end_date: '2026-11-19' },
    { id: 3, start_date: '2026-11-05', end_date: '2026-12-05' },
  ]

  it('las que vencen dentro del período', () => {
    expect(filterSubscriptionsExpiringIn(subscriptions, period).map((s) => s.id)).toEqual([2])
  })

  it('las que cruzan el período', () => {
    expect(filterSubscriptionsOverlapping(subscriptions, period).map((s) => s.id)).toEqual([2, 3])
  })
})
