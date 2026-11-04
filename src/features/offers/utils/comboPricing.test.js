import { describe, it, expect } from 'vitest'
import {
  STATUS,
  COMBO_DISCOUNT,
  getPlatformUnitCosts,
  getCombinations,
  priceCombo,
  buildOffers,
  getPlatformsWithoutCost,
} from './comboPricing'

const cuenta = (platform_id, cost_price, is_active = true, max_profiles = 1) => ({
  platform_id,
  cost_price,
  is_active,
  max_profiles,
})
const parte = (salePrice, unitCost) => ({ salePrice, unitCost })

describe('costo de un perfil por plataforma', () => {
  it('es el promedio del costo por perfil de sus cuentas', () => {
    const costs = getPlatformUnitCosts([cuenta(1, 9000), cuenta(1, 7000)])

    expect(costs.get(1)).toBe(8000)
  })

  it('el costo es por perfil: no cambia con cuántos perfiles tenga la cuenta', () => {
    const costs = getPlatformUnitCosts([cuenta(1, 4000, true, 5)])

    expect(costs.get(1)).toBe(4000)
  })

  it('mezcla cuentas de distinto cupo sin dividir', () => {
    const costs = getPlatformUnitCosts([cuenta(1, 4000, true, 1), cuenta(1, 5000, true, 5)])

    expect(costs.get(1)).toBe(4500)
  })

  it('ignora las cuentas inactivas', () => {
    const costs = getPlatformUnitCosts([cuenta(1, 9000), cuenta(1, 1, false)])

    expect(costs.get(1)).toBe(9000)
  })

  it('una plataforma sin cuentas activas no tiene costo', () => {
    const costs = getPlatformUnitCosts([cuenta(1, 9000, false)])

    expect(costs.has(1)).toBe(false)
  })

  it('tolera listas que todavía no cargaron', () => {
    expect(getPlatformUnitCosts(null).size).toBe(0)
  })
})

describe('combinaciones posibles', () => {
  it('con 4 plataformas hay 11 (6 pares, 4 tríos y 1 con todas)', () => {
    const combos = getCombinations(['a', 'b', 'c', 'd'])

    expect(combos).toHaveLength(11)
    expect(combos.filter((combo) => combo.length === 2)).toHaveLength(6)
    expect(combos.filter((combo) => combo.length === 3)).toHaveLength(4)
    expect(combos.filter((combo) => combo.length === 4)).toHaveLength(1)
  })

  it('con menos de dos plataformas no hay combos', () => {
    expect(getCombinations(['a'])).toEqual([])
    expect(getCombinations([])).toEqual([])
  })
})

describe('precio de un combo', () => {
  it('recomienda el precio con el descuento justo cuando el margen alcanza', () => {
    // 15.000 + 12.500 = 27.500; 15 % menos = 23.375, redondeado a 23.500.
    const result = priceCombo([parte(15000, 6000), parte(12500, 5000)], { minMargin: 0.25 })

    expect(result.status).toBe(STATUS.RECOMMENDED)
    expect(result.price).toBe(23500)
    expect(result.savings).toBe(4000)
    expect(result.profit).toBe(12500)
  })

  it('el descuento es el mismo (15 %) con 2, 3 o 4 plataformas', () => {
    expect(COMBO_DISCOUNT).toBe(0.15)

    const tres = priceCombo([parte(10000, 1000), parte(10000, 1000), parte(10000, 1000)], { minMargin: 0.2 })
    const cuatro = priceCombo([parte(10000, 1000), parte(10000, 1000), parte(10000, 1000), parte(10000, 1000)], {
      minMargin: 0.2,
    })

    expect(tres.price).toBe(25500) // 30.000 - 15 %
    expect(cuatro.price).toBe(34000) // 40.000 - 15 %
  })

  it('sube el precio para proteger el margen y avisa que fue ajustado', () => {
    // Costo 14.000: para ganar 25 % hay que cobrar al menos 18.667 -> 19.000.
    const result = priceCombo([parte(10000, 7000), parte(10000, 7000)], { minMargin: 0.25 })

    expect(result.status).toBe(STATUS.ADJUSTED)
    expect(result.price).toBe(19000)
    expect(result.margin).toBeGreaterThanOrEqual(0.25)
  })

  it('no conviene si casi no queda descuento', () => {
    // Costo 14.500: piso 19.500, ahorro de solo 2,5 %.
    const result = priceCombo([parte(10000, 7250), parte(10000, 7250)], { minMargin: 0.25 })

    expect(result.status).toBe(STATUS.NOT_WORTH)
    expect(result.price).toBe(20000)
    expect(result.savings).toBe(0)
  })

  it('no conviene si el costo ya se come el margen, y nunca sugiere vender con pérdida', () => {
    const result = priceCombo([parte(10000, 9000), parte(10000, 9000)], { minMargin: 0.3 })

    expect(result.status).toBe(STATUS.NOT_WORTH)
    expect(result.price).toBe(result.sumSale)
  })

  it('compara con la ganancia de vender por separado', () => {
    const result = priceCombo([parte(15000, 6000), parte(12500, 5000)], { minMargin: 0.25 })

    expect(result.separateProfit).toBe(16500)
    expect(result.separateProfit - result.profit).toBe(result.savings)
  })

  it('si el combo se ofrece, siempre deja al menos el margen mínimo', () => {
    for (let cost = 1000; cost <= 9500; cost += 500) {
      const result = priceCombo([parte(10000, cost), parte(12500, cost)], { minMargin: 0.3 })

      if (result.status !== STATUS.NOT_WORTH) {
        expect(result.margin).toBeGreaterThanOrEqual(0.3)
        expect(result.price).toBeLessThan(result.sumSale)
      }
    }
  })
})

describe('todas las ofertas', () => {
  const plataformas = [
    { id: 1, name: 'Netflix', sale_price: '15000.00' },
    { id: 2, name: 'Prime Video', sale_price: '10000.00' },
    { id: 3, name: 'Disney+', sale_price: '12500.00' },
    { id: 4, name: 'HBO MAX', sale_price: '10000.00' },
  ]
  const cuentas = [cuenta(1, 9000), cuenta(2, 5000), cuenta(3, 6000), cuenta(4, 5000)]

  it('arma las 11 combinaciones con sus precios', () => {
    const ofertas = buildOffers(plataformas, cuentas, { minMargin: 0.3 })

    expect(ofertas).toHaveLength(11)
    for (const oferta of ofertas) {
      expect(oferta.price).toBeLessThanOrEqual(oferta.sumSale)
      expect(oferta.profit).toBeGreaterThan(0)
    }
  })

  it('deja primero las recomendadas y al final las que no conviene ofrecer', () => {
    const ofertas = buildOffers(plataformas, [cuenta(1, 9000), cuenta(2, 9500), cuenta(3, 6000), cuenta(4, 5000)], {
      minMargin: 0.3,
    })
    const rank = { [STATUS.RECOMMENDED]: 0, [STATUS.ADJUSTED]: 1, [STATUS.NOT_WORTH]: 2 }
    const posiciones = ofertas.map((oferta) => rank[oferta.status])

    expect(posiciones).toEqual([...posiciones].sort((a, b) => a - b))
    expect(ofertas.at(-1).status).toBe(STATUS.NOT_WORTH)
  })

  it('deja fuera las plataformas sin cuentas activas', () => {
    const ofertas = buildOffers(plataformas, [cuenta(1, 9000), cuenta(2, 5000)], { minMargin: 0.3 })

    expect(ofertas).toHaveLength(1)
    expect(getPlatformsWithoutCost(plataformas, [cuenta(1, 9000), cuenta(2, 5000)]).map((p) => p.name)).toEqual([
      'Disney+',
      'HBO MAX',
    ])
  })
})
