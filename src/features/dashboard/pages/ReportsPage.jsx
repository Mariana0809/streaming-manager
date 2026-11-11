import { useMemo, useState } from 'react'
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
import {
  IconReports,
  IconDollar,
  IconTag,
  IconLayers,
  IconSubscriptions,
  IconAccounts,
} from '../../../components/icons'
import { getMonthlyReport, getPercentage } from '../utils/monthlyReport'
import { getMonthlyIncome, getMonthsRange } from '../utils/trends'
import { getPlatformOccupancy, getSubscriptionHealth } from '../utils/dashboardStats'
import { PERIOD_OPTIONS, PERIOD_PHRASE, getPeriodRange, getPeriodSubtitle } from '../utils/reportPeriods'

// Nota bajo el costo: aclara de dónde sale la cifra según el período.
const COST_NOTES = {
  week: 'Estimado: costo mensual × 7/30',
  month: 'Cuentas con al menos 1 suscripción activa',
  year: 'Estimado: costo mensual × 12',
}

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
  const [period, setPeriod] = useState('month')
  const { start, end } = getPeriodRange(period)
  const {
    payments,
    isLoading: isLoadingPayments,
    error: paymentsError,
    refetch: refetchPayments,
  } = usePaymentsInRange(start, end)

  // Los últimos 6 meses para el gráfico de ingresos; no cambian con el período elegido.
  const monthsRange = useMemo(() => getMonthsRange(new Date(), 6), [])
  const { payments: monthsPayments, isLoading: isLoadingMonths } = usePaymentsInRange(monthsRange.start, monthsRange.end)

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

  const { income, cost, profit, incomeByPlatform } = getMonthlyReport({
    accounts,
    subscriptions,
    payments,
    period,
  })

  const paymentCount = payments?.length ?? 0
  const margin = getPercentage(profit, income)
  const isProfitable = profit >= 0
  const periodPhrase = PERIOD_PHRASE[period]

  // Lo de abajo no depende del período: ingresos por mes, estado de la cartera y cupos.
  const months = getMonthlyIncome(monthsPayments, new Date(), 6)
  const totalIncome = months.reduce((sum, month) => sum + month.amount, 0)
  const bestMonth = months.reduce((best, month) => (month.amount > best.amount ? month : best), months[0])
  const health = getSubscriptionHealth(subscriptions)
  const platformOccupancy = getPlatformOccupancy(accounts, subscriptions)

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
          icon={IconDollar}
          tone="emerald"
          label="Ingresos"
          value={money(income)}
          valueClassName="text-emerald-600 dark:text-emerald-400"
          note={
            paymentCount === 0
              ? `Sin pagos registrados ${periodPhrase}`
              : `${paymentCount} ${paymentCount === 1 ? 'pago registrado' : 'pagos registrados'} ${periodPhrase}`
          }
        />
        </FadeIn>
        <FadeIn delay={80}>
        <KpiCard
          icon={IconTag}
          tone="gray"
          label="Costo estimado"
          value={money(cost)}
          note={COST_NOTES[period]}
        />
        </FadeIn>
        <FadeIn delay={160}>
        <KpiCard
          icon={IconReports}
          tone={isProfitable ? 'violet' : 'red'}
          label="Ganancia estimada"
          value={money(profit)}
          valueClassName={isProfitable ? 'text-violet-600 dark:text-violet-300' : 'text-red-600 dark:text-red-400'}
          note="Ingresos menos costo estimado"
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
      </div>

      {period !== 'month' && (
        <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
          El costo de {period === 'week' ? 'la semana' : 'el año'} es una estimación a partir del costo mensual de las
          cuentas con suscripciones activas hoy.
        </p>
      )}

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[2fr_1fr]">
        <FadeIn>
          <Card className="h-full p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-gray-100">
                <IconReports className="h-4 w-4 text-violet-600 dark:text-violet-300" />
                Ingresos por mes
              </h2>
              <span className="text-xs text-gray-500 dark:text-gray-400">Últimos 6 meses</span>
            </div>

            {isLoadingMonths ? (
              <p className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">Cargando ingresos por mes...</p>
            ) : (
              <>
                <dl className="mb-5 grid grid-cols-3 gap-3">
                  {[
                    { label: 'Total', value: money(totalIncome) },
                    {
                      label: 'Mejor mes',
                      value: bestMonth.amount > 0 ? <span className="capitalize">{bestMonth.label}</span> : '—',
                    },
                    { label: 'Promedio', value: money(Math.round(totalIncome / months.length)) },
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
                <AreaChart months={months} formatValue={money} />
              </>
            )}
          </Card>
        </FadeIn>

        <FadeIn delay={80}>
          <Card className="h-full p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-gray-100">
                <IconSubscriptions className="h-4 w-4 text-violet-600 dark:text-violet-300" />
                Estado de las suscripciones
              </h2>
            </div>
            <DonutChart
              segments={[
                { label: 'Al día', value: health.ok, color: '#10b981' },
                { label: 'Por vencer', value: health.soon, color: '#f59e0b' },
                { label: 'Vencidas', value: health.overdue, color: '#ef4444' },
              ]}
            >
              <span className="text-3xl font-extrabold leading-none text-gray-900 dark:text-gray-50">{health.total}</span>
              <span className="mt-1 text-xs text-gray-500 dark:text-gray-400">activas</span>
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
            Ingresos por plataforma
          </h2>
          {incomeByPlatform.length > 0 && (
            <span className="text-xs text-gray-500 dark:text-gray-400">De mayor a menor</span>
          )}
        </div>

        {incomeByPlatform.length === 0 ? (
          <p className="rounded-lg bg-gray-50 p-4 text-center text-sm text-gray-500 dark:bg-gray-800 dark:text-gray-400">
            Todavía no hay pagos registrados {periodPhrase}. Cuando renueve o cobre una suscripción, verá acá cuánto
            aporta cada plataforma.
          </p>
        ) : (
          <ul className="space-y-4">
            {incomeByPlatform.map(({ name, amount }) => {
              const share = getPercentage(amount, income) ?? 0

              return (
                <li key={name}>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <PlatformIcon name={name} size="sm" />
                      <span className="truncate text-sm font-medium text-gray-800 dark:text-gray-100">{name}</span>
                    </div>
                    <div className="flex shrink-0 items-baseline gap-2">
                      <span className="text-xs text-gray-500 dark:text-gray-400">{share}% del total</span>
                      <span className="text-sm font-bold text-gray-900 dark:text-gray-50">{money(amount)}</span>
                    </div>
                  </div>
                  <div
                    role="img"
                    aria-label={`${name}: ${share}% de los ingresos`}
                    className="mt-2 h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800"
                  >
                    {/* Único estilo inline: el ancho depende del dato. */}
                    <div className="h-2 rounded-full bg-violet-500" style={{ width: `${share}%` }} />
                  </div>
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
              <span className="text-xs text-gray-500 dark:text-gray-400">Perfiles de cuentas activas</span>
            </div>

            {platformOccupancy.length === 0 ? (
              <p className="rounded-lg bg-gray-50 p-4 text-center text-sm text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                Todavía no hay cuentas activas. Cuando agregue una, verá acá cuántos perfiles quedan libres en cada plataforma.
              </p>
            ) : (
              <PlatformOccupancy platforms={platformOccupancy} />
            )}
          </Card>
        </FadeIn>
      </div>
        </>
      )}
    </div>
  )
}

export default ReportsPage
