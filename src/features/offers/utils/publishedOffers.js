// Identifica un combo por sus plataformas, sin importar el orden.
export function getOfferKey(platformIds) {
  return [...platformIds].sort((a, b) => a - b).join('-')
}

// Lo que cuestan los perfiles del combo. Null si a alguna plataforma le falta el
// costo (no tiene cuentas activas): no se puede calcular y no se adivina.
export function getOfferCost(platformIds, unitCosts) {
  let total = 0
  for (const platformId of platformIds) {
    if (!unitCosts.has(platformId)) return null
    total += unitCosts.get(platformId)
  }
  return total
}

// Juzga un precio contra el costo y el margen mínimo. Devuelve 'loss' si no cubre el
// costo, 'low' si queda por debajo del margen, 'ok' si cumple y null si no hay costo.
export function judgePrice(price, cost, minMargin) {
  if (cost === null || !(price > 0)) return null
  if (price < cost) return 'loss'
  if ((price - cost) / price < minMargin) return 'low'
  return 'ok'
}

// Descripción que se propone al publicar un combo; la dueña puede cambiarla.
export function buildOfferDescription(platformNames) {
  const list =
    platformNames.length > 1
      ? `${platformNames.slice(0, -1).join(', ')} y ${platformNames[platformNames.length - 1]}`
      : platformNames.join('')
  return `Combo de ${platformNames.length} plataformas: ${list} en un solo pago, por 30 días.`
}
