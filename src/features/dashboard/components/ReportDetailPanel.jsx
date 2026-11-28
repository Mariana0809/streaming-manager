import SidePanel from '../../../components/SidePanel'
import Badge from '../../../components/Badge'
import PlatformIcon from '../../../components/PlatformIcon'
import { daysUntil, daysUntilVariant, formatDaysUntilLong } from '../../../utils/dateMath'
import { getSubscriptionPrice } from '../../subscriptions/utils/subscriptionPrice'
import { filterPaymentsByBucket } from '../utils/periodBuckets'
import {
  filterPaymentsByPlatform,
  getPaymentsBreakdown,
  getSubscriptionsByHealth,
  getPlatformAccountsDetail,
} from '../utils/reportDetails'

function money(value) {
  return `$${value.toLocaleString('es')}`
}

function Section({ title, children }) {
  return (
    <section className="mt-6">
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">{title}</h3>
      {children}
    </section>
  )
}

function Empty({ children }) {
  return (
    <p className="rounded-lg bg-gray-50 p-4 text-center text-sm text-gray-500 dark:bg-gray-800 dark:text-gray-400">
      {children}
    </p>
  )
}

function profitClass(value) {
  return value >= 0 ? 'text-violet-600 dark:text-violet-300' : 'text-red-600 dark:text-red-400'
}

// Detalle de pagos: totales, y el desglose por plataforma (si hay más de una) y por cliente.
function PaymentsDetail({ payments, showPlatforms, emptyText }) {
  const { count, income, cost, profit, byPlatform, byClient } = getPaymentsBreakdown(payments)

  if (count === 0) return <Empty>{emptyText}</Empty>

  return (
    <>
      <dl className="grid grid-cols-3 gap-3">
        {[
          { label: 'Ganancia', value: money(profit), className: profitClass(profit) },
          { label: 'Cobrado', value: money(income), className: 'text-emerald-600 dark:text-emerald-400' },
          { label: 'Costo', value: money(cost), className: 'text-gray-900 dark:text-gray-50' },
        ].map((item) => (
          <div key={item.label} className="rounded-xl bg-gray-50 p-3 ring-1 ring-gray-100 dark:bg-gray-800/60 dark:ring-gray-700">
            <dt className="text-xs text-gray-500 dark:text-gray-400">{item.label}</dt>
            <dd className={`mt-0.5 truncate text-base font-bold ${item.className}`}>{item.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
        {count} {count === 1 ? 'pago registrado' : 'pagos registrados'}
      </p>

      {showPlatforms && (
        <Section title="Por plataforma">
          <ul className="space-y-3">
            {byPlatform.map((platform) => (
              <li key={platform.name} className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <PlatformIcon name={platform.name} iconUrl={platform.iconUrl} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-gray-800 dark:text-gray-100">{platform.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {platform.count} {platform.count === 1 ? 'pago' : 'pagos'} · cobrado {money(platform.income)}
                    </p>
                  </div>
                </div>
                <span className={`shrink-0 text-sm font-bold ${profitClass(platform.profit)}`}>{money(platform.profit)}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title="Por cliente">
        <ul className="space-y-3">
          {byClient.map((client) => (
            <li key={client.name} className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-gray-800 dark:text-gray-100">{client.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {client.count} {client.count === 1 ? 'pago' : 'pagos'} · cobrado {money(client.income)}
                </p>
              </div>
              <span className={`shrink-0 text-sm font-bold ${profitClass(client.profit)}`}>{money(client.profit)}</span>
            </li>
          ))}
        </ul>
      </Section>
    </>
  )
}

const HEALTH_EMPTY = {
  ok: 'No hay suscripciones al día.',
  soon: 'No hay suscripciones por vencer.',
  overdue: 'No hay suscripciones vencidas.',
}

function HealthDetail({ subscriptions, status }) {
  const list = getSubscriptionsByHealth(subscriptions, status)

  if (list.length === 0) return <Empty>{HEALTH_EMPTY[status]}</Empty>

  return (
    <ul className="space-y-3">
      {list.map((subscription) => {
        const platform = subscription.accounts?.platforms
        const days = daysUntil(subscription.end_date)

        return (
          <li key={subscription.id} className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <PlatformIcon name={platform?.name ?? 'Sin plataforma'} iconUrl={platform?.icon_url} size="sm" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-gray-800 dark:text-gray-100">
                  {subscription.clients?.name ?? 'Sin cliente'}
                </p>
                <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                  {platform?.name ?? 'Sin plataforma'} · {money(getSubscriptionPrice(subscription))}
                  {!subscription.is_paid && ' · sin pagar'}
                </p>
              </div>
            </div>
            <Badge variant={daysUntilVariant(days)}>{formatDaysUntilLong(days)}</Badge>
          </li>
        )
      })}
    </ul>
  )
}

function OccupancyDetail({ accounts, subscriptions, platformName }) {
  const list = getPlatformAccountsDetail(accounts, subscriptions, platformName)

  if (list.length === 0) return <Empty>No hay cuentas activas en esta plataforma.</Empty>

  return (
    <ul className="space-y-4">
      {list.map((account) => (
        <li key={account.id} className="rounded-xl p-3 ring-1 ring-gray-200 dark:ring-gray-700">
          <div className="flex items-center justify-between gap-3">
            <p className="truncate text-sm font-semibold text-gray-900 dark:text-gray-50">{account.email}</p>
            <Badge variant={account.free === 0 ? 'neutral' : 'success'}>
              {account.free === 0 ? 'Sin cupos' : account.free === 1 ? '1 libre' : `${account.free} libres`}
            </Badge>
          </div>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            {account.used} de {account.max} perfiles ocupados
          </p>
          {account.clients.length > 0 && (
            <ul className="mt-2 space-y-1 border-t border-gray-100 pt-2 dark:border-gray-800">
              {account.clients.map((client) => (
                <li key={client.id} className="flex items-center justify-between gap-3 text-sm">
                  <span className="truncate text-gray-700 dark:text-gray-200">{client.name}</span>
                  <span className="shrink-0 text-xs text-gray-500 dark:text-gray-400">
                    {formatDaysUntilLong(daysUntil(client.endDate))}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  )
}

// Panel con el detalle de la gráfica que se presionó. `detail` es
// { type: 'bucket' | 'platform' | 'health' | 'occupancy', key, label }; se conserva al cerrar
// para que el contenido no desaparezca durante la animación.
function ReportDetailPanel({
  detail,
  isOpen,
  onClose,
  periodPayments,
  expiringSubscriptions,
  occupancySubscriptions,
  accounts,
  periodPhrase,
}) {
  let title = ''
  let body = null

  if (detail?.type === 'bucket') {
    title = detail.label
    body = (
      <PaymentsDetail
        payments={filterPaymentsByBucket(periodPayments, detail.bucket)}
        showPlatforms
        emptyText="No hay pagos registrados en ese tramo."
      />
    )
  } else if (detail?.type === 'platform') {
    title = detail.label
    body = (
      <PaymentsDetail
        payments={filterPaymentsByPlatform(periodPayments, detail.key)}
        showPlatforms={false}
        emptyText={`No hay pagos de esta plataforma ${periodPhrase}.`}
      />
    )
  } else if (detail?.type === 'health') {
    title = detail.label
    body = <HealthDetail subscriptions={expiringSubscriptions} status={detail.key} />
  } else if (detail?.type === 'occupancy') {
    title = detail.label
    body = <OccupancyDetail accounts={accounts} subscriptions={occupancySubscriptions} platformName={detail.key} />
  }

  return (
    <SidePanel isOpen={isOpen} onClose={onClose} title={title}>
      <div className="min-h-0 flex-1 overflow-y-auto pb-6">{body}</div>
    </SidePanel>
  )
}

export default ReportDetailPanel
