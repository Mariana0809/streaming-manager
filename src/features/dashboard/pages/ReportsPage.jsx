import { useAccounts } from '../../accounts/hooks/useAccounts'
import { useSubscriptions } from '../../subscriptions/hooks/useSubscriptions'
import { usePaymentsThisMonth } from '../../subscriptions/hooks/usePaymentsThisMonth'
import Card from '../../../components/Card'
import PageHeader from '../../../components/PageHeader'
import PageLoader from '../../../components/PageLoader'
import { IconReports } from '../../../components/icons'

function money(value) {
  return `$${value.toLocaleString('es')}`
}

function ReportsPage() {
  const { accounts, isLoading: isLoadingAccounts, error: accountsError } = useAccounts()
  const { subscriptions, isLoading: isLoadingSubscriptions, error: subscriptionsError } = useSubscriptions()
  const { payments, isLoading: isLoadingPayments, error: paymentsError } = usePaymentsThisMonth()

  const isLoading = isLoadingAccounts || isLoadingSubscriptions || isLoadingPayments
  const error = accountsError || subscriptionsError || paymentsError

  if (isLoading) {
    return <PageLoader label="Cargando reportes..." />
  }

  if (error) {
    return <p className="text-red-500">Error al cargar reportes: {error.message}</p>
  }

  // Ganancias del mes: ingresos = pagos registrados este mes; costo = lo que
  // pagás por cada cuenta que hoy tiene al menos una suscripción activa.
  const activeSubscriptions = subscriptions.filter((sub) => sub.is_active)
  const accountIdsInUse = new Set(activeSubscriptions.map((sub) => sub.account_id))
  const monthlyCost = accounts
    .filter((account) => accountIdsInUse.has(account.id))
    .reduce((sum, account) => sum + Number(account.cost_price), 0)

  const monthlyIncome = payments.reduce((sum, payment) => sum + Number(payment.amount), 0)
  const monthlyProfit = monthlyIncome - monthlyCost

  const incomeByPlatform = new Map()
  for (const payment of payments) {
    const platformName = payment.subscriptions?.accounts?.platforms?.name ?? 'Sin plataforma'
    incomeByPlatform.set(platformName, (incomeByPlatform.get(platformName) ?? 0) + Number(payment.amount))
  }

  return (
    <div>
      <PageHeader icon={IconReports} title="Reportes" subtitle="Ganancias del mes actual." />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-sm text-gray-500">Ingresos (pagos registrados)</p>
          <p className="mt-0.5 text-2xl font-bold text-emerald-600">{money(monthlyIncome)}</p>
        </Card>
        <Card>
          <p className="text-sm text-gray-500">Costo estimado</p>
          <p className="mt-0.5 text-2xl font-bold text-gray-900">{money(monthlyCost)}</p>
          <p className="mt-0.5 text-xs text-gray-400">Cuentas con al menos 1 suscripción activa</p>
        </Card>
        <Card>
          <p className="text-sm text-gray-500">Ganancia estimada</p>
          <p className={`mt-0.5 text-2xl font-bold ${monthlyProfit >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
            {money(monthlyProfit)}
          </p>
        </Card>
      </div>

      {incomeByPlatform.size > 0 && (
        <Card className="mt-4">
          <p className="mb-2 text-sm font-semibold text-gray-700">Ingresos por plataforma este mes</p>
          <ul className="divide-y divide-gray-100">
            {[...incomeByPlatform.entries()]
              .sort((a, b) => b[1] - a[1])
              .map(([platformName, amount]) => (
                <li key={platformName} className="flex items-center justify-between py-1.5 text-sm">
                  <span className="text-gray-600">{platformName}</span>
                  <span className="font-medium text-gray-800">{money(amount)}</span>
                </li>
              ))}
          </ul>
        </Card>
      )}
    </div>
  )
}

export default ReportsPage
