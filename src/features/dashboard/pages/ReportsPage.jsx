import { useAccounts } from '../../accounts/hooks/useAccounts'
import { useSubscriptions } from '../../subscriptions/hooks/useSubscriptions'
import { usePaymentsThisMonth } from '../../subscriptions/hooks/usePaymentsThisMonth'
import Card from '../../../components/Card'
import PageHeader from '../../../components/PageHeader'
import PageLoader from '../../../components/PageLoader'
import ErrorState from '../../../components/ErrorState'
import { IconReports } from '../../../components/icons'
import { getMonthlyReport } from '../utils/monthlyReport'

function money(value) {
  return `$${value.toLocaleString('es')}`
}

function ReportsPage() {
  const { accounts, isLoading: isLoadingAccounts, error: accountsError, refetch: refetchAccounts } = useAccounts()
  const {
    subscriptions,
    isLoading: isLoadingSubscriptions,
    error: subscriptionsError,
    refetch: refetchSubscriptions,
  } = useSubscriptions()
  const {
    payments,
    isLoading: isLoadingPayments,
    error: paymentsError,
    refetch: refetchPayments,
  } = usePaymentsThisMonth()

  const isLoading = isLoadingAccounts || isLoadingSubscriptions || isLoadingPayments
  const error = accountsError || subscriptionsError || paymentsError

  // Los reportes juntan tres consultas, así que el reintento las repite todas.
  function retry() {
    return Promise.all([refetchAccounts(), refetchSubscriptions(), refetchPayments()])
  }

  if (isLoading) {
    return <PageLoader label="Cargando reportes..." />
  }

  if (error) {
    return <ErrorState title="No fue posible cargar los reportes" error={error} onRetry={retry} />
  }

  const { income, cost, profit, incomeByPlatform } = getMonthlyReport({
    accounts,
    subscriptions,
    payments,
  })

  return (
    <div>
      <PageHeader icon={IconReports} title="Reportes" subtitle="Ganancias del mes actual." />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-sm text-gray-500 dark:text-gray-400">Ingresos (pagos registrados)</p>
          <p className="mt-0.5 text-2xl font-bold text-emerald-600 dark:text-emerald-400">{money(income)}</p>
        </Card>
        <Card>
          <p className="text-sm text-gray-500 dark:text-gray-400">Costo estimado</p>
          <p className="mt-0.5 text-2xl font-bold text-gray-900 dark:text-gray-50">{money(cost)}</p>
          <p className="mt-0.5 text-xs text-gray-400 dark:text-gray-500">Cuentas con al menos 1 suscripción activa</p>
        </Card>
        <Card>
          <p className="text-sm text-gray-500 dark:text-gray-400">Ganancia estimada</p>
          <p
            className={`mt-0.5 text-2xl font-bold ${
              profit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
            }`}
          >
            {money(profit)}
          </p>
        </Card>
      </div>

      {incomeByPlatform.length > 0 && (
        <Card className="mt-4">
          <p className="mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">Ingresos por plataforma este mes</p>
          <ul className="divide-y divide-gray-100 dark:divide-gray-800">
            {incomeByPlatform.map(({ name, amount }) => (
              <li key={name} className="flex items-center justify-between py-1.5 text-sm">
                <span className="text-gray-600 dark:text-gray-300">{name}</span>
                <span className="font-medium text-gray-800 dark:text-gray-100">{money(amount)}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  )
}

export default ReportsPage
