import { Link } from 'react-router-dom'
import { useClients } from '../../clients/hooks/useClients'
import { useAccounts } from '../../accounts/hooks/useAccounts'
import { useSubscriptions } from '../../subscriptions/hooks/useSubscriptions'
import Badge from '../../../components/Badge'
import KpiCard from '../../../components/KpiCard'
import PlatformIcon from '../../../components/PlatformIcon'
import PageHeader from '../../../components/PageHeader'
import PageLoader from '../../../components/PageLoader'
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

  return (
    <div>
      <PageHeader icon={IconDashboard} title="Dashboard" subtitle="Resumen general del negocio." />

      <section className="relative overflow-hidden rounded-2xl bg-linear-to-br from-violet-600 via-violet-700 to-indigo-800 p-6 text-white shadow-lg">
        {/* Círculos decorativos del fondo */}
        <span aria-hidden="true" className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10" />
        <span aria-hidden="true" className="absolute -bottom-16 right-24 h-40 w-40 rounded-full bg-white/5" />

        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-violet-100">Suscripciones activas</p>
            <p className="mt-1 text-6xl font-bold leading-none">{activeSubscriptions.length}</p>
            <p className="mt-3 flex items-center gap-2 text-sm font-medium text-violet-100">
              {hasAlert && <IconAlertTriangle className="h-4 w-4 shrink-0 text-amber-300" />}
              {getSummary({ overdue: overdue.length, expiringSoon: expiringSoon.length })}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              to="/clientes"
              className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-2 text-sm font-medium transition hover:bg-white/25"
            >
              <IconUsers className="h-4 w-4" />
              {plural(clients.length, 'cliente', 'clientes')}
            </Link>
            <Link
              to="/cuentas"
              className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-2 text-sm font-medium transition hover:bg-white/25"
            >
              <IconAccounts className="h-4 w-4" />
              {plural(accounts.length, 'cuenta', 'cuentas')}
            </Link>
          </div>
        </div>
      </section>

      {/* Lo que requiere atención: por vencer, vencidas y sin pagar. */}
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard
          compact
          icon={IconCalendar}
          tone="amber"
          label="Por vencer (7 días)"
          value={expiringSoon.length}
          note="Incluye las ya vencidas"
        />
        <KpiCard
          compact
          icon={IconAlertTriangle}
          tone="red"
          label="Vencidas"
          value={overdue.length}
          note={overdue.length === 0 ? 'Ninguna sin renovar' : 'Sin renovar'}
        />
        <KpiCard
          compact
          icon={IconDollar}
          tone="amber"
          label="Sin pagar"
          value={unpaid.length}
          note={unpaid.length === 0 ? 'Todos al día con el pago' : 'Pendientes de cobro'}
        />
      </div>

      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-gray-50">Próximos vencimientos</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">Las suscripciones activas que vencen primero.</p>
          </div>
          <Link
            to="/suscripciones"
            className="group inline-flex shrink-0 items-center gap-2 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm font-medium text-violet-600 shadow-sm transition hover:border-violet-300 hover:bg-violet-50 dark:border-gray-700 dark:bg-gray-900 dark:text-violet-300 dark:hover:border-violet-500/50 dark:hover:bg-violet-500/10"
          >
            Ver todas
            <IconArrowLeft className="h-4 w-4 rotate-180 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {upcoming.length === 0 ? (
          <p className="rounded-xl border border-gray-200 bg-white p-5 text-sm text-gray-500 shadow-sm dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400">
            No hay suscripciones activas.
          </p>
        ) : (
          <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {upcoming.map((sub) => {
              const days = daysUntil(sub.end_date)
              const tone = getDueTone(days)

              return (
                <li key={sub.id}>
                  <Link
                    to={`/suscripciones/${sub.id}`}
                    className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-3 shadow-sm transition hover:border-violet-300 hover:shadow-md dark:border-gray-800 dark:bg-gray-900 dark:hover:border-violet-500/50"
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
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${tone.pill}`}>
                        {formatDaysUntilLong(days)}
                      </span>
                      {!sub.is_paid && <Badge variant="warning">No pagó</Badge>}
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
