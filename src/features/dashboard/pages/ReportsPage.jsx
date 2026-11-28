import { useState } from 'react'
import { useAccounts } from '../../accounts/hooks/useAccounts'
import { useSubscriptions } from '../../subscriptions/hooks/useSubscriptions'
import { usePaymentsInRange } from '../../subscriptions/hooks/usePaymentsInRange'
import Card from '../../../components/Card'
import KpiCard from '../../../components/KpiCard'
import Badge from '../../../components/Badge'
import FilterChips from '../../../components/FilterChips'
import PageHeader from '../../../components/PageHeader'
import PageLoader from '../../../components/PageLoader'
import PlatformIcon from '../../../components/PlatformIcon'
import ErrorState from '../../../components/ErrorState'
import FadeIn from '../../../components/FadeIn'
import AreaChart from '../components/AreaChart'
import DonutChart from '../components/DonutChart'
import PlatformOccupancy from '../components/PlatformOccupancy'
import ReportDetailPanel from '../components/ReportDetailPanel'
import {
  IconReports,
  IconDollar,
  IconTag,
  IconLayers,
  IconSubscriptions,
  IconAccounts,
} from '../../../components/icons'
import { getMonthlyReport, getPercentage } from '../utils/monthlyReport'
import {
  filterSubscriptionsExpiringIn,
  filterSubscriptionsOverlapping,
  getPeriodBuckets,
  getProfitByBucket,
} from '../utils/periodBuckets'
import { getPlatformOccupancy, getSubscriptionHealth } from '../utils/dashboardStats'
import { PERIOD_OPTIONS, PERIOD_PHRASE, getPeriodRange, getPeriodSubtitle } from '../utils/reportPeriods'

function money(value) {
  return `$${value.toLocaleString('es')}`
}

const BUCKET_NOUN = {
  week: { chart: 'Ganancia por día', best: 'Mejor día', unit: 'día' },
  month: { chart: 'Ganancia por semana', best: 'Mejor semana', unit: 'semana' },
  year: { chart: 'Ganancia por mes', best: 'Mejor mes', unit: 'mes' },
}

function ReportsPage() {
  const { accounts, isLoading: isLoadingAccounts, error: accountsError, refetch: refetchAccounts } = useAccounts()
  const {
    subscriptions,
    isLoading: isLoadingSubscriptions,
    error: subscriptionsError,
    refetch: refetchSubscriptions,
  } = useSubscriptions()
  const [period, setPeriod] = useState('month')
  // El detalle se conserva al cerrar para que el panel no se vacíe mientras se desliza.
  const [detail, setDetail] = useState(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  function openDetail(next) {
    setDetail(next)
    setIsDetailOpen(true)
  }
  const { start, end } = getPeriodRange(period)
  const {
    payments,
    isLoading: isLoadingPayments,
    error: paymentsError,
    refetch: refetchPayments,
  } = usePaymentsInRange(start, end)

  // Al cambiar de período solo se vuelven a cargar los pagos, no la página entera.
  const isLoading = isLoadingAccounts || isLoadingSubscriptions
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

  const { income, cost, profit, profitByPlatform } = getMonthlyReport({ payments })

  const paymentCount = payments?.length ?? 0
  const margin = getPercentage(profit, income)
  const isProfitable = profit >= 0
  const periodPhrase = PERIOD_PHRASE[period]

  // Todo se recalcula con el período: ganancia por tramo, vencimientos y perfiles ocupados.
  const buckets = getProfitByBucket(payments, getPeriodBuckets(period))
  const totalProfit = buckets.reduce((sum, bucket) => sum + bucket.amount, 0)
  const bestBucket = buckets.reduce((best, bucket) => (bucket.amount > best.amount ? bucket : best), buckets[0])
  const expiringSubscriptions = filterSubscriptionsExpiringIn(subscriptions, { start, end })
  const health = getSubscriptionHealth(expiringSubscriptions)
  const occupancySubscriptions = filterSubscriptionsOverlapping(subscriptions, { start, end })
  const platformOccupancy = getPlatformOccupancy(accounts, occupancySubscriptions)
  const bucketNoun = BUCKET_NOUN[period]

  return (
    <div>
      <PageHeader
        icon={IconReports}
        title="Reportes"
        subtitle={getPeriodSubtitle(period)}
        actions={<FilterChips value={period} onChange={setPeriod} options={PERIOD_OPTIONS} />}
      />

      {isLoadingPayments ? (
        <PageLoader label="Cargando reportes..." />
      ) : (
        <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <FadeIn>
        <KpiCard
          icon={IconReports}
          tone={isProfitable ? 'violet' : 'red'}
          label="Su ganancia"
          value={money(profit)}
          valueClassName={isProfitable ? 'text-violet-600 dark:text-violet-300' : 'text-red-600 dark:text-red-400'}
          badge={
            margin !== null && (
              <Badge variant={isProfitable ? 'success' : 'danger'}>
                {margin > 0 ? '+' : ''}
                {margin}% de margen
              </Badge>
            )
          }
        />
        </FadeIn>
        <FadeIn delay={80}>
        <KpiCard
          icon={IconDollar}
          tone="emerald"
          label="Cobrado a clientes"
          value={money(income)}
          valueClassName="text-emerald-600 dark:text-emerald-400"
          note={
            paymentCount === 0
              ? `Sin pagos registrados ${periodPhrase}`
              : `${paymentCount} ${paymentCount === 1 ? 'pago registrado' : 'pagos registrados'} ${periodPhrase}`
          }
        />
        </FadeIn>
        <FadeIn delay={160}>
        <KpiCard
          icon={IconTag}
          tone="gray"
          label="Costo de proveedores"
          value={money(cost)}
        />
        </FadeIn>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[2fr_1fr]">
        <FadeIn>
          <Card className="h-full p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-gray-100">
                <IconReports className="h-4 w-4 text-violet-600 dark:text-violet-300" />
                {bucketNoun.chart}
              </h2>
            </div>

            <>
                <dl className="mb-5 grid grid-cols-3 gap-3">
                  {[
                    { label: 'Total', value: money(totalProfit) },
                    {
                      label: bucketNoun.best,
                      value: bestBucket.amount > 0 ? <span className="capitalize">{bestBucket.label}</span> : '—',
                    },
                    { label: `Promedio por ${bucketNoun.unit}`, value: money(Math.round(totalProfit / buckets.length)) },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl bg-violet-50/70 p-3 ring-1 ring-violet-100 dark:bg-violet-500/5 dark:ring-violet-500/15"
                    >
                      <dt className="text-xs text-gray-500 dark:text-gray-400">{item.label}</dt>
                      <dd className="mt-0.5 truncate text-lg font-bold text-gray-900 dark:text-gray-50">{item.value}</dd>
                    </div>
                  ))}
                </dl>
                <AreaChart
                  months={buckets}
                  formatValue={money}
                  onSelect={(bucket) => openDetail({ type: 'bucket', key: bucket.key, label: bucket.title, bucket })}
                />
            </>
          </Card>
        </FadeIn>

        <FadeIn delay={80}>
          <Card className="h-full p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-gray-100">
                <IconSubscriptions className="h-4 w-4 text-violet-600 dark:text-violet-300" />
                Vencimientos del período
              </h2>
            </div>
            <DonutChart
              segments={[
                { key: 'ok', label: 'Al día', value: health.ok, color: '#10b981' },
                { key: 'soon', label: 'Por vencer', value: health.soon, color: '#f59e0b' },
                { key: 'overdue', label: 'Vencidas', value: health.overdue, color: '#ef4444' },
              ]}
              onSelect={(segment) => openDetail({ type: 'health', key: segment.key, label: segment.label })}
            >
              <span className="text-3xl font-extrabold leading-none text-gray-900 dark:text-gray-50">{health.total}</span>
              <span className="mt-1 text-xs text-gray-500 dark:text-gray-400">vencen {periodPhrase}</span>
            </DonutChart>
          </Card>
        </FadeIn>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
        <FadeIn delay={120}>
      <Card className="h-full p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-gray-100">
            <IconLayers className="h-4 w-4 text-violet-600 dark:text-violet-300" />
            Ganancia por plataforma
          </h2>
        </div>

        {profitByPlatform.length === 0 ? (
          <p className="rounded-lg bg-gray-50 p-4 text-center text-sm text-gray-500 dark:bg-gray-800 dark:text-gray-400">
            Sin pagos registrados {periodPhrase}.
          </p>
        ) : (
          <ul className="space-y-4">
            {profitByPlatform.map(({ name, amount }) => {
              const share = Math.max(0, getPercentage(amount, profit) ?? 0)

              return (
                <li key={name}>
                  <button
                    type="button"
                    onClick={() => openDetail({ type: 'platform', key: name, label: name })}
                    aria-label={`${name}: ver los clientes que pagaron`}
                    className="-m-2 block w-[calc(100%+1rem)] cursor-pointer rounded-xl p-2 text-left transition hover:bg-violet-50 focus-visible:outline-2 focus-visible:outline-violet-500 dark:hover:bg-violet-500/10"
                  >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <PlatformIcon name={name} size="sm" />
                      <span className="truncate text-sm font-medium text-gray-800 dark:text-gray-100">{name}</span>
                    </div>
                    <div className="flex shrink-0 items-baseline gap-2">
                      <span className="text-xs text-gray-500 dark:text-gray-400">{share}% de su ganancia</span>
                      <span className="text-sm font-bold text-gray-900 dark:text-gray-50">{money(amount)}</span>
                    </div>
                  </div>
                  <div
                    role="img"
                    aria-label={`${name}: ${share}% de la ganancia`}
                    className="mt-2 h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800"
                  >
                    {/* Único estilo inline: el ancho depende del dato. */}
                    <div className="h-2 rounded-full bg-violet-500" style={{ width: `${share}%` }} />
                  </div>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </Card>
        </FadeIn>

        <FadeIn delay={160}>
          <Card className="h-full p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-gray-100">
                <IconAccounts className="h-4 w-4 text-violet-600 dark:text-violet-300" />
                Cupos por plataforma
              </h2>
            </div>

            {platformOccupancy.length === 0 ? (
              <p className="rounded-lg bg-gray-50 p-4 text-center text-sm text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                Sin cuentas activas.
              </p>
            ) : (
              <PlatformOccupancy
                platforms={platformOccupancy}
                onSelect={(platform) => openDetail({ type: 'occupancy', key: platform.name, label: platform.name })}
              />
            )}
          </Card>
        </FadeIn>
      </div>
        </>
      )}

      <ReportDetailPanel
        detail={detail}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        periodPayments={payments ?? []}
        expiringSubscriptions={expiringSubscriptions}
        occupancySubscriptions={occupancySubscriptions}
        accounts={accounts ?? []}
        periodPhrase={periodPhrase}
      />
    </div>
  )
}

export default ReportsPage
