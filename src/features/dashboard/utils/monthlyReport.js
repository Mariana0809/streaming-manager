// Ganancias del mes: ingresos = pagos registrados este mes; costo = lo que
// se paga por cada cuenta que hoy tiene al menos una suscripción activa.
// Una cuenta se cuenta una sola vez, tenga los perfiles que tenga ocupados.
export function getMonthlyReport({ accounts, subscriptions, payments } = {}) {
  // Los hooks arrancan en null mientras cargan, así que no se puede confiar
  // en los valores por defecto de la desestructuración (solo cubren undefined).
  const accountList = accounts ?? []
  const subscriptionList = subscriptions ?? []
  const paymentList = payments ?? []

  const accountIdsInUse = new Set(
    subscriptionList.filter((sub) => sub.is_active).map((sub) => sub.account_id)
  )

  const cost = accountList
    .filter((account) => accountIdsInUse.has(account.id))
    .reduce((sum, account) => sum + Number(account.cost_price ?? 0), 0)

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
