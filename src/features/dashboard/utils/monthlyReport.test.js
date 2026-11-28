import { describe, it, expect } from 'vitest'
import { getMonthlyReport, getPaymentCost, getPaymentProfit, getPercentage } from './monthlyReport'

function pago(amount, { cost, platform } = {}) {
  return {
    amount,
    subscriptions:
      cost === undefined && !platform
        ? null
        : { accounts: { cost_price: cost, platforms: platform ? { name: platform } : null } },
  }
}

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

describe('ganancia de un pago', () => {
  it('es lo cobrado menos lo que cuesta ese perfil al proveedor', () => {
    expect(getPaymentProfit(pago(15000, { cost: 9000 }))).toBe(6000)
    expect(getPaymentCost(pago(15000, { cost: 9000 }))).toBe(9000)
  })

  it('el costo llega como texto desde la base y se convierte', () => {
    expect(getPaymentProfit(pago('15000', { cost: '9000' }))).toBe(6000)
  })

  it('sin costo conocido, todo lo cobrado es ganancia', () => {
    expect(getPaymentProfit(pago(15000))).toBe(15000)
    expect(getPaymentProfit({ amount: 15000, subscriptions: { accounts: { cost_price: null } } })).toBe(15000)
  })

  it('una cuenta regalada (pago de 0) resta el costo', () => {
    expect(getPaymentProfit(pago(0, { cost: 9000 }))).toBe(-9000)
  })
})

describe('reporte del período', () => {
  it('la ganancia suma, por pago, lo cobrado menos el costo de su perfil', () => {
    const report = getMonthlyReport({
      payments: [pago(15000, { cost: 9000, platform: 'Netflix' }), pago(12000, { cost: 8000, platform: 'Disney+' })],
    })

    expect(report).toMatchObject({ income: 27000, cost: 17000, profit: 10000 })
  })

  it('no resta el costo de perfiles que nadie pagó en el período', () => {
    // Antes se restaba el costo de la cuenta entera; ahora solo el de los perfiles cobrados.
    const { profit } = getMonthlyReport({ payments: [pago(15000, { cost: 9000 })] })
    expect(profit).toBe(6000)
  })

  it('la ganancia puede ser negativa', () => {
    expect(getMonthlyReport({ payments: [pago(0, { cost: 5000 })] }).profit).toBe(-5000)
  })

  it('sin pagos o con la carga pendiente, todo en cero', () => {
    const empty = { income: 0, cost: 0, profit: 0, profitByPlatform: [] }
    expect(getMonthlyReport()).toEqual(empty)
    expect(getMonthlyReport({ payments: [] })).toEqual(empty)
    expect(getMonthlyReport({ payments: null })).toEqual(empty)
  })

  it('agrupa la ganancia por plataforma, de mayor a menor', () => {
    const { profitByPlatform } = getMonthlyReport({
      payments: [
        pago(10000, { cost: 8000, platform: 'Disney+' }),
        pago(15000, { cost: 9000, platform: 'Netflix' }),
        pago(15000, { cost: 9000, platform: 'Netflix' }),
        pago(9000, { cost: 8000, platform: 'HBO Max' }),
      ],
    })

    expect(profitByPlatform).toEqual([
      { name: 'Netflix', amount: 12000 },
      { name: 'Disney+', amount: 2000 },
      { name: 'HBO Max', amount: 1000 },
    ])
  })

  it('los pagos sin plataforma caen en "Sin plataforma"', () => {
    const { profitByPlatform, profit } = getMonthlyReport({
      payments: [pago(5000, { cost: 3000, platform: 'Netflix' }), pago(2000)],
    })

    expect(profitByPlatform).toContainEqual({ name: 'Sin plataforma', amount: 2000 })
    expect(profit).toBe(4000)
  })
})
