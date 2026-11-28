// Porcentaje entero de `part` sobre `total`. Null si no hay total contra qué
// medir: sin ingresos el margen no es 0%, simplemente no existe.
export function getPercentage(part, total) {
  if (!(total > 0)) return null
  return Math.round((part / total) * 100)
}

// Lo que costó, al proveedor, el perfil al que corresponde un pago. El proveedor cobra por
// perfil (`accounts.cost_price`), y cada pago es de una suscripción, o sea de un perfil.
export function getPaymentCost(payment) {
  return Number(payment?.subscriptions?.accounts?.cost_price ?? 0)
}

// Lo que se gana con un pago: lo cobrado menos lo que cuesta ese perfil. Puede dar negativo
// (cuenta regalada o vendida por debajo del costo).
export function getPaymentProfit(payment) {
  return Number(payment?.amount ?? 0) - getPaymentCost(payment)
}

// Reporte de un período a partir de sus pagos. Lo que importa es la ganancia: por cada pago,
// precio cobrado menos costo del proveedor por ese perfil. Los ingresos y el costo se
// devuelven aparte solo como contexto.
export function getMonthlyReport({ payments } = {}) {
  // Los hooks arrancan en null mientras cargan, así que no se puede confiar
  // en los valores por defecto de la desestructuración (solo cubren undefined).
  const paymentList = payments ?? []

  let income = 0
  let cost = 0
  const byPlatform = new Map()
  for (const payment of paymentList) {
    income += Number(payment.amount ?? 0)
    cost += getPaymentCost(payment)
    const platformName = payment.subscriptions?.accounts?.platforms?.name ?? 'Sin plataforma'
    byPlatform.set(platformName, (byPlatform.get(platformName) ?? 0) + getPaymentProfit(payment))
  }

  return {
    income,
    cost,
    profit: income - cost,
    // De mayor a menor ganancia, que es como se muestra en pantalla.
    profitByPlatform: [...byPlatform.entries()]
      .map(([name, amount]) => ({ name, amount }))
      .sort((a, b) => b.amount - a.amount),
  }
}
