import { Link } from 'react-router-dom'
import { useClients } from '../../clients/hooks/useClients'
import { useAccounts } from '../../accounts/hooks/useAccounts'
import { useSubscriptions } from '../../subscriptions/hooks/useSubscriptions'
import ButtonLink from '../../../components/ButtonLink'
import Badge from '../../../components/Badge'
import PlatformIcon from '../../../components/PlatformIcon'
import PageHeader from '../../../components/PageHeader'
import PageLoader from '../../../components/PageLoader'
import EmptyState from '../../../components/EmptyState'
import ErrorState from '../../../components/ErrorState'
import {
  IconDashboard,
  IconUsers,
  IconAccounts,
  IconCalendar,
  IconDollar,
  IconAlertTriangle,
  IconArrowLeft,
} from '../../../components/icons'
import { daysUntil, formatDaysUntilLong } from '../../../utils/dateMath'
import { getDueTone } from '../../subscriptions/utils/dueTone'

function plural(count, singular, pluralForm) {
  return `${count} ${count === 1 ? singular : pluralForm}`
}

// Frase de estado del banner: lo más urgente primero.
function getSummary({ overdue, expiringSoon }) {
  if (overdue > 0) return `${plural(overdue, 'suscripción vencida', 'suscripciones vencidas')} sin renovar.`
  if (expiringSoon > 0) return `${plural(expiringSoon, 'suscripción vence', 'suscripciones vencen')} esta semana.`
  return 'Todo al día: nada vence esta semana.'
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

  const hasAlert = overdue.length > 0

  // Indicadores secundarios dentro del banner.
  const tiles = [
    { icon: IconCalendar, label: 'Por vencer', value: expiringSoon.length, note: '7 días' },
    { icon: IconAlertTriangle, label: 'Vencidas', value: overdue.length, note: 'Sin renovar' },
    { icon: IconDollar, label: 'Sin pagar', value: unpaid.length, note: 'Por cobrar' },
  ]

  return (
    <div>
      <PageHeader
        icon={IconDashboard}
        title="Dashboard"
        subtitle={`${plural(clients.length, 'cliente', 'clientes')} · ${plural(accounts.length, 'cuenta', 'cuentas')}`}
        actions={
          <>
            <ButtonLink to="/clientes">
              <IconUsers className="h-4 w-4" />
              Clientes
            </ButtonLink>
            <ButtonLink to="/cuentas">
              <IconAccounts className="h-4 w-4" />
              Cuentas
            </ButtonLink>
          </>
        }
      />

      <section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-violet-100 via-violet-50 to-indigo-100 p-6 text-gray-900 shadow-sm ring-1 ring-violet-200 dark:from-violet-500/25 dark:via-violet-500/10 dark:to-indigo-500/15 dark:text-white dark:ring-violet-500/20">
        <span aria-hidden="true" className="absolute -right-10 -top-16 h-44 w-44 rounded-full bg-violet-300/30 dark:bg-violet-400/10" />

        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-violet-700 dark:text-violet-200">Suscripciones activas</p>
            <p className="mt-1 text-5xl font-extrabold leading-none tracking-tight">{activeSubscriptions.length}</p>
            <p className="mt-3 flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-violet-100">
              {hasAlert ? (
                <IconAlertTriangle className="h-4 w-4 shrink-0 text-amber-500 dark:text-amber-300" />
              ) : (
                <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-emerald-500 dark:bg-emerald-300" />
              )}
              {getSummary({ overdue: overdue.length, expiringSoon: expiringSoon.length })}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 lg:w-3/5">
            {tiles.map(({ icon: Icon, label, value, note }) => (
              <div key={label} className="rounded-2xl bg-white/70 p-4 ring-1 ring-violet-200 backdrop-blur dark:bg-white/5 dark:ring-violet-500/20">
                <div className="flex items-center gap-2 text-violet-700 dark:text-violet-200">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate text-xs font-medium">{label}</span>
                </div>
                <p className="mt-2 text-3xl font-bold leading-none">{value}</p>
                <p className="mt-1 truncate text-xs text-gray-500 dark:text-violet-200/80">{note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-6">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-300">
              Seguimiento
            </p>
            <h2 className="text-lg font-bold text-gray-900 dark:text-gray-50">Próximos vencimientos</h2>
          </div>
          <ButtonLink to="/suscripciones" className="group shrink-0">
            Ver todas
            <IconArrowLeft className="h-4 w-4 rotate-180 transition-transform group-hover:translate-x-0.5" />
          </ButtonLink>
        </div>

        {upcoming.length === 0 ? (
          <EmptyState
            icon={IconCalendar}
            title="Sin suscripciones activas"
            message="Cuando registre una, aparecerá aquí con su vencimiento."
          />
        ) : (
          <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {upcoming.map((sub) => {
              const days = daysUntil(sub.end_date)
              const tone = getDueTone(days)

              return (
                <li key={sub.id}>
                  <Link
                    to={`/suscripciones/${sub.id}`}
                    className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-3.5 shadow-sm transition hover:-translate-y-0.5 hover:border-violet-300 hover:shadow-lg dark:border-violet-500/15 dark:bg-gray-900 dark:hover:border-violet-500/40"
                  >
                    <PlatformIcon
                      name={sub.accounts?.platforms?.name ?? '?'}
                      iconUrl={sub.accounts?.platforms?.icon_url}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-gray-900 dark:text-gray-50">{sub.clients?.name}</p>
                      <p className="truncate text-sm text-gray-500 dark:text-gray-400">
                        {sub.accounts?.platforms?.name} · {sub.accounts?.email}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-2">
                      {!sub.is_paid && <Badge variant="warning">No pagó</Badge>}
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${tone.pill}`}>
                        {formatDaysUntilLong(days)}
                      </span>
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}

export default DashboardPage
