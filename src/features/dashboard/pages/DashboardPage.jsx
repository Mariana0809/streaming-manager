import { Link } from 'react-router-dom'
import { useClients } from '../../clients/hooks/useClients'
import { useAccounts } from '../../accounts/hooks/useAccounts'
import { useSubscriptions } from '../../subscriptions/hooks/useSubscriptions'
import Card from '../../../components/Card'
import Badge from '../../../components/Badge'
import PlatformIcon from '../../../components/PlatformIcon'
import PageHeader from '../../../components/PageHeader'
import PageLoader from '../../../components/PageLoader'
import ErrorState from '../../../components/ErrorState'
import {
  IconDashboard,
  IconUsers,
  IconAccounts,
  IconSubscriptions,
  IconCalendar,
  IconDollar,
  IconAlertTriangle,
} from '../../../components/icons'
import { daysUntil, formatDaysUntil, daysUntilVariant } from '../../../utils/dateMath'

const STAT_COLORS = {
  violet: 'bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400',
  emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400',
  amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400',
  red: 'bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400',
}

function StatCard({ icon: Icon, label, value, hint, color = 'violet' }) {
  return (
    <Card className="flex items-start gap-3">
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${STAT_COLORS[color]}`}>
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
        <p className="mt-0.5 text-2xl font-bold text-gray-900 dark:text-gray-50">{value}</p>
        {hint && <p className="mt-0.5 text-xs text-gray-400 dark:text-gray-500">{hint}</p>}
      </div>
    </Card>
  )
}

function DashboardPage() {
  const { clients, isLoading: isLoadingClients, error: clientsError, refetch: refetchClients } = useClients()
  const { accounts, isLoading: isLoadingAccounts, error: accountsError, refetch: refetchAccounts } = useAccounts()
  const {
    subscriptions,
    isLoading: isLoadingSubscriptions,
    error: subscriptionsError,
    refetch: refetchSubscriptions,
  } = useSubscriptions()

  const isLoading = isLoadingClients || isLoadingAccounts || isLoadingSubscriptions
  const error = clientsError || accountsError || subscriptionsError

  // El dashboard junta tres consultas, así que el reintento las repite todas.
  function retry() {
    return Promise.all([refetchClients(), refetchAccounts(), refetchSubscriptions()])
  }

  if (isLoading) {
    return <PageLoader label="Cargando dashboard..." />
  }

  if (error) {
    return <ErrorState title="No fue posible cargar el dashboard" error={error} onRetry={retry} />
  }

  const activeSubscriptions = subscriptions.filter((sub) => sub.is_active)
  const expiringSoon = activeSubscriptions.filter((sub) => daysUntil(sub.end_date) <= 7)
  const overdue = activeSubscriptions.filter((sub) => daysUntil(sub.end_date) < 0)
  const unpaid = activeSubscriptions.filter((sub) => !sub.is_paid)

  const upcoming = [...activeSubscriptions]
    .sort((a, b) => new Date(a.end_date) - new Date(b.end_date))
    .slice(0, 8)

  return (
    <div>
      <PageHeader icon={IconDashboard} title="Dashboard" subtitle="Resumen general del negocio." />

      {overdue.length > 0 && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-700 dark:border-red-900 dark:bg-red-500/10 dark:text-red-300">
          <IconAlertTriangle className="h-5 w-5 shrink-0" />
          <p className="text-sm font-medium">
            Hay {overdue.length} {overdue.length === 1 ? 'suscripción vencida' : 'suscripciones vencidas'} sin
            renovar.
          </p>
        </div>
      )}

      {/* Lo más urgente primero (por vencer, sin pagar), lo más estable al final. */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <StatCard
          icon={IconCalendar}
          label="Por vencer (7 días)"
          value={expiringSoon.length}
          hint={overdue.length > 0 ? `${overdue.length} ya vencidas` : undefined}
          color="amber"
        />
        <StatCard icon={IconDollar} label="Sin pagar" value={unpaid.length} color="red" />
        <StatCard
          icon={IconSubscriptions}
          label="Suscripciones activas"
          value={activeSubscriptions.length}
          color="emerald"
        />
        <StatCard icon={IconUsers} label="Clientes" value={clients.length} color="violet" />
        <StatCard icon={IconAccounts} label="Cuentas" value={accounts.length} color="violet" />
      </div>

      <div className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">Próximos vencimientos</h2>
          <Link to="/suscripciones" className="text-sm text-violet-600 hover:underline">
            Ver todas
          </Link>
        </div>

        {upcoming.length === 0 ? (
          <Card className="text-gray-500 dark:text-gray-400">No hay suscripciones activas.</Card>
        ) : (
          <div className="space-y-2">
            {upcoming.map((sub) => {
              const days = daysUntil(sub.end_date)
              return (
                <Link key={sub.id} to={`/suscripciones/${sub.id}`} className="block">
                  <Card className="flex items-center gap-3">
                    <PlatformIcon
                      name={sub.accounts?.platforms?.name ?? '?'}
                      iconUrl={sub.accounts?.platforms?.icon_url}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-gray-800 dark:text-gray-100">{sub.clients?.name}</p>
                      <p className="truncate text-sm text-gray-500 dark:text-gray-400">
                        {sub.accounts?.platforms?.name} · {sub.accounts?.email}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <Badge variant={daysUntilVariant(days)}>{formatDaysUntil(days)}</Badge>
                      {!sub.is_paid && <Badge variant="warning">No pagó</Badge>}
                    </div>
                  </Card>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default DashboardPage
