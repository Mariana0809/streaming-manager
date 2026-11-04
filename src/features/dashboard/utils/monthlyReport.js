// Porcentaje entero de `part` sobre `total`. Null si no hay total contra qué
// medir: sin ingresos el margen no es 0%, simplemente no existe.
export function getPercentage(part, total) {
  if (!(total > 0)) return null
  return Math.round((part / total) * 100)
}

// El costo de una cuenta es mensual. Para otros períodos se prorratea: la
// semana es 7/30 de un mes (un mes comercial de 30 días, igual que el plazo de
// las suscripciones) y el año son 12 meses. Es una estimación: asume que las
// cuentas activas hoy lo estuvieron todo el período.
const PERIOD_COST_FACTOR = { week: 7 / 30, month: 1, year: 12 }

export function getPeriodCost(monthlyCost, period = 'month') {
  return Math.round(monthlyCost * PERIOD_COST_FACTOR[period])
}

// Ganancias de un período (mes por defecto): ingresos = pagos registrados en
// él; costo = lo que se paga por cada cuenta que hoy tiene al menos una
// suscripción activa, prorrateado al período. El proveedor cobra por perfil:
// una cuenta cuesta su costo por perfil por los perfiles que tiene.
export function getMonthlyReport({ accounts, subscriptions, payments, period = 'month' } = {}) {
  // Los hooks arrancan en null mientras cargan, así que no se puede confiar
  // en los valores por defecto de la desestructuración (solo cubren undefined).
  const accountList = accounts ?? []
  const subscriptionList = subscriptions ?? []
  const paymentList = payments ?? []

  const accountIdsInUse = new Set(
    subscriptionList.filter((sub) => sub.is_active).map((sub) => sub.account_id)
  )

  const monthlyCost = accountList
    .filter((account) => accountIdsInUse.has(account.id))
    .reduce((sum, account) => sum + Number(account.cost_price ?? 0) * (Number(account.max_profiles) || 1), 0)
  const cost = getPeriodCost(monthlyCost, period)

  const income = paymentList.reduce((sum, payment) => sum + Number(payment.amount ?? 0), 0)

  const byPlatform = new Map()
  for (const payment of paymentList) {
    const platformName = payment.subscriptions?.accounts?.platforms?.name ?? 'Sin plataforma'
    byPlatform.set(platformName, (byPlatform.get(platformName) ?? 0) + Number(payment.amount ?? 0))
  }

  return {
    income,
    cost,
    profit: income - cost,
    // De mayor a menor ingreso, que es como se muestra en pantalla.
    incomeByPlatform: [...byPlatform.entries()]
      .map(([name, amount]) => ({ name, amount }))
      .sort((a, b) => b.amount - a.amount),
  }
}
