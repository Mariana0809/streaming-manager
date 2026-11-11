import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useClients } from '../../clients/hooks/useClients'
import { useAccounts } from '../../accounts/hooks/useAccounts'
import { useSubscriptions } from '../../subscriptions/hooks/useSubscriptions'
import { usePaymentsInRange } from '../../subscriptions/hooks/usePaymentsInRange'
import { usePlatforms } from '../../platforms/hooks/usePlatforms'
import ButtonLink from '../../../components/ButtonLink'
import Badge from '../../../components/Badge'
import PlatformIcon from '../../../components/PlatformIcon'
import PageHeader from '../../../components/PageHeader'
import PageLoader from '../../../components/PageLoader'
import EmptyState from '../../../components/EmptyState'
import ErrorState from '../../../components/ErrorState'
import FadeIn from '../../../components/FadeIn'
import FilterChips from '../../../components/FilterChips'
import KpiCard from '../../../components/KpiCard'
import TrendBadge from '../../../components/TrendBadge'
import {
  IconDashboard,
  IconUsers,
  IconAccounts,
  IconCalendar,
  IconDollar,
  IconAlertTriangle,
  IconArrowLeft,
  IconSubscriptions,
  IconLayers,
} from '../../../components/icons'
import { daysUntil, formatDaysUntilLong } from '../../../utils/dateMath'
import { formatPrice } from '../../../utils/formatPrice'
import { getDueTone } from '../../subscriptions/utils/dueTone'
import { getMonthlyIncome, getMonthsRange, getRecentPayments, getTrend } from '../utils/trends'
import { getGreeting, getPlatformOccupancy, getSubscriptionHealth } from '../utils/dashboardStats'

function plural(count, singular, pluralForm) {
  return `${count} ${count === 1 ? singular : pluralForm}`
}

// Frase de estado del banner: lo más urgente primero.
function getSummary({ overdue, soon }) {
  if (overdue > 0) return `${plural(overdue, 'suscripción vencida', 'suscripciones vencidas')} sin renovar.`
  if (soon > 0) return `${plural(soon, 'suscripción vence', 'suscripciones vencen')} esta semana.`
  return 'Todo al día: nada vence esta semana.'
}

const FILTERS = [
  { value: 'all', label: 'Próximas' },
  { value: 'overdue', label: 'Vencidas' },
  { value: 'week', label: 'Esta semana' },
]

const FILTER_EMPTY = {
  all: 'Cuando registre una suscripción, aparecerá aquí con su vencimiento.',
  overdue: 'No hay suscripciones vencidas. Todo al día.',
  week: 'Ninguna suscripción vence en los próximos 7 días.',
}

// Panel de una lista. Los dos del dashboard usan la misma estructura (encabezado, franja de
// herramientas de alto fijo y filas del mismo alto), así sus listas empiezan y terminan alineadas.
function Panel({ eyebrow, title, action, toolbar, children }) {
  return (
    <section className="flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-violet-500/15 dark:bg-gray-900">
      <header className="flex items-center justify-between gap-3 px-5 pt-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-300">{eyebrow}</p>
          <h2 className="text-lg font-bold text-gray-900 dark:text-gray-50">{title}</h2>
        </div>
        {action}
      </header>
      {/* Alto fijo: así las dos listas empiezan en la misma línea sin importar qué lleve cada franja. */}
      <div className="flex h-14 items-center px-5">{toolbar}</div>
      <div className="flex flex-1 flex-col">{children}</div>
    </section>
  )
}

function SeeAll({ to, children }) {
  return (
    <ButtonLink to={to} className="group shrink-0">
      {children}
      <IconArrowLeft className="h-4 w-4 rotate-180 transition-transform group-hover:translate-x-0.5" />
    </ButtonLink>
  )
}

// Fila de una lista: ícono de la plataforma, dos líneas de texto y lo que va a la derecha.
const ROW = 'flex items-center gap-3.5 border-t border-gray-100 px-5 py-3.5 dark:border-gray-800'

// El dashboard es para actuar hoy: qué vence, qué falta cobrar y qué se cobró. Los gráficos y
// el análisis por meses viven en Reportes.
function DashboardPage() {
  const { clients, isLoading: isLoadingClients, error: clientsError, refetch: refetchClients } = useClients()
  const { accounts, isLoading: isLoadingAccounts, error: accountsError, refetch: refetchAccounts } = useAccounts()
  const {
    subscriptions,
    isLoading: isLoadingSubscriptions,
    error: subscriptionsError,
    refetch: refetchSubscriptions,
  } = useSubscriptions()
  const { platforms } = usePlatforms()
  const [filter, setFilter] = useState('all')

  // Pagos de los últimos 2 meses: para el ingreso del mes, su cambio y los cobros recientes.
  // Si fallan, el resto del dashboard se muestra igual (sin esas cifras).
  const range = useMemo(() => getMonthsRange(new Date(), 2), [])
  const { payments, isLoading: isLoadingPayments } = usePaymentsInRange(range.start, range.end)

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

  const now = new Date()
  const health = getSubscriptionHealth(subscriptions)
  const activeSubscriptions = subscriptions
    .filter((sub) => sub.is_active)
    .sort((a, b) => new Date(a.end_date) - new Date(b.end_date))

  const dueByFilter = {
    all: activeSubscriptions,
    overdue: activeSubscriptions.filter((sub) => daysUntil(sub.end_date) < 0),
    week: activeSubscriptions.filter((sub) => daysUntil(sub.end_date) <= 7),
  }
  const upcoming = dueByFilter[filter].slice(0, 5)
  const filterOptions = FILTERS.map((option) => ({
    ...option,
    label: option.value === 'all' ? option.label : `${option.label} (${dueByFilter[option.value].length})`,
  }))

  const [previousMonth, currentMonth] = getMonthlyIncome(payments, now, 2)
  const recentPayments = getRecentPayments(payments, 5)
  const platformOccupancy = getPlatformOccupancy(accounts, subscriptions)
  const freeProfiles = platformOccupancy.reduce((sum, platform) => sum + platform.free, 0)

  const kpis = [
    {
      icon: IconDollar,
      tone: 'emerald',
      label: 'Ingresos del mes',
      value: isLoadingPayments ? '—' : formatPrice(currentMonth.amount),
      note: 'Pagos registrados este mes',
      badge: <TrendBadge trend={isLoadingPayments ? null : getTrend(currentMonth.amount, previousMonth.amount)} />,
    },
    {
      icon: IconAlertTriangle,
      tone: 'amber',
      label: 'Por cobrar',
      value: formatPrice(health.unpaidAmount),
      note:
        health.unpaidCount === 0
          ? 'Nada pendiente de cobro'
          : plural(health.unpaidCount, 'suscripción sin pagar', 'suscripciones sin pagar'),
    },
    {
      icon: IconCalendar,
      tone: health.overdue > 0 ? 'red' : 'amber',
      label: 'Por vencer',
      value: health.soon,
      note: health.overdue > 0 ? `En 7 días · ${plural(health.overdue, 'vencida', 'vencidas')}` : 'En los próximos 7 días',
    },
    {
      icon: IconLayers,
      tone: 'violet',
      label: 'Perfiles libres',
      value: freeProfiles,
      note:
        platformOccupancy.length === 0
          ? 'Sin cuentas activas'
          : `En ${plural(platformOccupancy.filter((platform) => platform.free > 0).length, 'plataforma', 'plataformas')}`,
    },
  ]

  const dateLabel = now.toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' })
  const hasAlert = health.overdue > 0

  return (
    <div>
      <PageHeader
        icon={IconDashboard}
        title="Dashboard"
        subtitle={`${plural(clients.length, 'cliente', 'clientes')} · ${plural(accounts.length, 'cuenta', 'cuentas')} · ${plural(platforms.length, 'plataforma', 'plataformas')}`}
      />

      {/* Banner: saludo, estado de hoy y accesos rápidos */}
      <section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-violet-100 via-violet-50 to-indigo-100 p-6 text-gray-900 shadow-sm ring-1 ring-violet-200 dark:from-violet-500/25 dark:via-violet-500/10 dark:to-indigo-500/15 dark:text-white dark:ring-violet-500/20">
        <span aria-hidden="true" className="absolute -right-10 -top-16 h-44 w-44 rounded-full bg-violet-300/30 dark:bg-violet-400/10" />

        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold capitalize text-violet-700 dark:text-violet-200">
              {getGreeting(now.getHours())} · {dateLabel}
            </p>
            <p className="mt-1 text-4xl font-extrabold leading-none tracking-tight">
              {health.total}
              <span className="ml-2 text-lg font-bold text-gray-600 dark:text-violet-100">
                {health.total === 1 ? 'suscripción activa' : 'suscripciones activas'}
              </span>
            </p>
            <p className="mt-3 flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-violet-100">
              {hasAlert ? (
                <IconAlertTriangle className="h-4 w-4 shrink-0 text-amber-500 dark:text-amber-300" />
              ) : (
                <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-emerald-500 dark:bg-emerald-300" />
              )}
              {getSummary({ overdue: health.overdue, soon: health.soon })}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 lg:justify-end">
            <ButtonLink to="/suscripciones">
              <IconSubscriptions className="h-4 w-4" />
              Suscripciones
            </ButtonLink>
            <ButtonLink to="/clientes">
              <IconUsers className="h-4 w-4" />
              Clientes
            </ButtonLink>
            <ButtonLink to="/cuentas">
              <IconAccounts className="h-4 w-4" />
              Cuentas
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* Cuatro cifras, sin gráficos */}
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi, index) => (
          <FadeIn key={kpi.label} delay={index * 80}>
            <KpiCard {...kpi} />
          </FadeIn>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Panel
          eyebrow="Seguimiento"
          title="Vencimientos"
          action={<SeeAll to="/suscripciones">Ver todas</SeeAll>}
          toolbar={<FilterChips options={filterOptions} value={filter} onChange={setFilter} />}
        >
          {upcoming.length === 0 ? (
            <EmptyState
              icon={IconCalendar}
              title={filter === 'all' ? 'Sin suscripciones activas' : 'Nada por aquí'}
              message={FILTER_EMPTY[filter]}
              action={filter === 'all' ? { to: '/suscripciones', label: 'Ir a suscripciones' } : undefined}
              className="m-5"
            />
          ) : (
            <ul>
              {upcoming.map((sub, index) => {
                const days = daysUntil(sub.end_date)
                const tone = getDueTone(days)

                return (
                  <FadeIn as="li" key={sub.id} delay={index * 50}>
                    <Link
                      to={`/suscripciones/${sub.id}`}
                      className={`${ROW} transition hover:bg-violet-50/70 dark:hover:bg-violet-500/10`}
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
                  </FadeIn>
                )
              })}
            </ul>
          )}
        </Panel>

        <Panel
          eyebrow="Cobros"
          title="Actividad reciente"
          action={<SeeAll to="/reportes">Ver reportes</SeeAll>}
          toolbar={<p className="text-sm text-gray-500 dark:text-gray-400">Los últimos pagos registrados</p>}
        >
          {isLoadingPayments ? (
            <PageLoader label="Cargando actividad..." />
          ) : recentPayments.length === 0 ? (
            <EmptyState
              icon={IconDollar}
              title="Sin pagos registrados"
              message="Los cobros y renovaciones que registre aparecerán aquí."
              className="m-5"
            />
          ) : (
            <ul>
              {recentPayments.map((payment, index) => {
                const platform = payment.subscriptions?.accounts?.platforms
                const day = new Date(`${payment.paid_at}T00:00:00`).toLocaleDateString('es', {
                  day: 'numeric',
                  month: 'short',
                })

                return (
                  <FadeIn as="li" key={`${payment.paid_at}-${index}`} delay={index * 50} className={ROW}>
                    <PlatformIcon name={platform?.name ?? '?'} iconUrl={platform?.icon_url} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-gray-900 dark:text-gray-50">
                        {payment.subscriptions?.clients?.name ?? 'Cliente'}
                      </p>
                      <p className="truncate text-sm text-gray-500 dark:text-gray-400">
                        {platform?.name ?? 'Sin plataforma'} · {day}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                      +{formatPrice(Number(payment.amount))}
                    </span>
                  </FadeIn>
                )
              })}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  )
}

export default DashboardPage
