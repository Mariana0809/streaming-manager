// Un solo descuento para todos los combos, sin importar cuántas plataformas lleven:
// lo bastante grande para notarse y lo bastante chico para no regalar el margen.
export const COMBO_DISCOUNT = 0.15

// Precios redondos que el cliente recuerda ($24.500, no $24.760).
const ROUNDING = 500

// Por debajo de este ahorro el combo ya no se siente como una oferta.
const MIN_SAVINGS_RATE = 0.03

export const STATUS = { RECOMMENDED: 'recomendado', ADJUSTED: 'ajustado', NOT_WORTH: 'no-conviene' }

const roundTo = (value) => Math.round(value / ROUNDING) * ROUNDING
const ceilTo = (value) => Math.ceil(value / ROUNDING) * ROUNDING

// Costo de un perfil de cada plataforma: el promedio del costo por perfil de sus
// cuentas activas (el proveedor cobra por perfil, y así se guarda). Una plataforma
// sin cuentas activas no aparece en el resultado (no se puede calcular).
export function getPlatformUnitCosts(accounts) {
  const costs = new Map()

  for (const account of accounts ?? []) {
    if (!account.is_active) continue
    const unit = Number(account.cost_price)
    const entry = costs.get(account.platform_id) ?? { total: 0, count: 0 }
    entry.total += unit
    entry.count += 1
    costs.set(account.platform_id, entry)
  }

  return new Map([...costs].map(([platformId, { total, count }]) => [platformId, total / count]))
}

// Todas las combinaciones de 2 o más plataformas (con 4 plataformas son 11).
export function getCombinations(items) {
  const combos = []
  for (let mask = 1; mask < 1 << items.length; mask += 1) {
    const combo = items.filter((item, index) => mask & (1 << index))
    if (combo.length >= 2) combos.push(combo)
  }
  return combos
}

// Precio de un combo. `parts` son { salePrice, unitCost }.
//  - ideal: el precio de lista menos el descuento, redondeado a los $500 más cercanos.
//  - floor: lo mínimo que se puede cobrar dejando al menos `minMargin` de ganancia.
// Se cobra el mayor de los dos; si ni así queda un ahorro real, no conviene.
export function priceCombo(parts, { minMargin }) {
  const sumSale = parts.reduce((total, part) => total + part.salePrice, 0)
  const sumCost = parts.reduce((total, part) => total + part.unitCost, 0)

  const ideal = roundTo(sumSale * (1 - COMBO_DISCOUNT))
  const floor = ceilTo(sumCost / (1 - minMargin))
  const price = Math.max(ideal, floor)

  const savings = sumSale - price
  const savingsRate = savings / sumSale

  let status = price === ideal ? STATUS.RECOMMENDED : STATUS.ADJUSTED
  if (floor >= sumSale || savingsRate < MIN_SAVINGS_RATE) status = STATUS.NOT_WORTH

  // Si no conviene, se muestra el precio de lista: nunca se sugiere vender con pérdida.
  const finalPrice = status === STATUS.NOT_WORTH ? sumSale : price
  const profit = finalPrice - sumCost

  return {
    sumSale,
    sumCost,
    price: finalPrice,
    savings: sumSale - finalPrice,
    savingsRate: (sumSale - finalPrice) / sumSale,
    profit,
    margin: profit / finalPrice,
    separateProfit: sumSale - sumCost,
    status,
  }
}

const STATUS_ORDER = { [STATUS.RECOMMENDED]: 0, [STATUS.ADJUSTED]: 1, [STATUS.NOT_WORTH]: 2 }

// Todas las ofertas posibles con sus precios, de las más convenientes a las que no.
export function buildOffers(platforms, accounts, { minMargin = 0.3 } = {}) {
  const unitCosts = getPlatformUnitCosts(accounts)
  const known = (platforms ?? [])
    .filter((platform) => unitCosts.has(platform.id))
    .map((platform) => ({ platform, salePrice: Number(platform.sale_price), unitCost: unitCosts.get(platform.id) }))

  return getCombinations(known)
    .map((combo) => ({
      platforms: combo.map((part) => part.platform),
      ...priceCombo(combo, { minMargin }),
    }))
    .sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || b.profit - a.profit)
}

// Plataformas que no entran a ninguna oferta porque no tienen cuentas activas.
export function getPlatformsWithoutCost(platforms, accounts) {
  const unitCosts = getPlatformUnitCosts(accounts)
  return (platforms ?? []).filter((platform) => !unitCosts.has(platform.id))
}
