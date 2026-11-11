import { describe, it, expect } from 'vitest'
import { toDateString } from '../../../utils/dateMath'
import { getGreeting, getSubscriptionHealth, getPlatformOccupancy } from './dashboardStats'

// Fecha "YYYY-MM-DD" a tantos días de hoy (negativo = ya pasó).
function inDays(days) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return toDateString(date)
}

const plataforma = { name: 'Netflix', sale_price: 15000, icon_url: 'n.png' }

describe('saludo', () => {
  it('cambia según la hora', () => {
    expect(getGreeting(7)).toBe('Buenos días')
    expect(getGreeting(12)).toBe('Buenas tardes')
    expect(getGreeting(18)).toBe('Buenas tardes')
    expect(getGreeting(19)).toBe('Buenas noches')
    expect(getGreeting(2)).toBe('Buenos días')
  })
})

describe('salud de las suscripciones', () => {
  const sub = (days, extra = {}) => ({
    is_active: true,
    is_paid: true,
    end_date: inDays(days),
    price: null,
    accounts: { platforms: plataforma },
    ...extra,
  })

  it('separa al día, por vencer y vencidas, y deja fuera las dadas de baja', () => {
    const health = getSubscriptionHealth([sub(20), sub(7), sub(0), sub(-1), sub(30, { is_active: false })])

    expect(health).toMatchObject({ total: 4, ok: 1, soon: 2, overdue: 1 })
  })

  it('suma lo que falta cobrar con el precio de cada una (el propio o el de lista)', () => {
    const health = getSubscriptionHealth([
      sub(20, { is_paid: false }),
      sub(20, { is_paid: false, price: 10000 }),
      sub(20),
    ])

    expect(health.unpaidCount).toBe(2)
    expect(health.unpaidAmount).toBe(25000)
    expect(health.paidPercent).toBe(33)
  })

  it('sin suscripciones todo está en cero', () => {
    expect(getSubscriptionHealth(null)).toMatchObject({ total: 0, paidPercent: 0, unpaidAmount: 0 })
  })
})

describe('cupos por plataforma', () => {
  const cuenta = (id, platform, max, is_active = true) => ({
    id,
    is_active,
    max_profiles: max,
    platforms: platform,
  })

  it('suma los cupos de las cuentas activas de cada plataforma', () => {
    const accounts = [cuenta(1, plataforma, 5), cuenta(2, plataforma, 2), cuenta(3, plataforma, 4, false)]
    const subscriptions = [
      { account_id: 1, is_active: true },
      { account_id: 1, is_active: true },
      { account_id: 2, is_active: true },
      { account_id: 2, is_active: false },
    ]

    expect(getPlatformOccupancy(accounts, subscriptions)).toEqual([
      { name: 'Netflix', iconUrl: 'n.png', used: 3, max: 7, free: 4 },
    ])
  })

  it('deja primero la plataforma con más cupos libres', () => {
    const disney = { name: 'Disney+', icon_url: null }
    const accounts = [cuenta(1, plataforma, 2), cuenta(2, disney, 5)]

    expect(getPlatformOccupancy(accounts, []).map((entry) => entry.name)).toEqual(['Disney+', 'Netflix'])
    expect(getPlatformOccupancy(null, null)).toEqual([])
  })
})
