import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import EntityCard from '../../../components/EntityCard'
import Badge from '../../../components/Badge'
import Button from '../../../components/Button'
import PlatformIcon from '../../../components/PlatformIcon'
import Spinner from '../../../components/Spinner'
import WhatsAppButton from './WhatsAppButton'
import { IconPencil, IconTrash, IconRefresh, IconClock, IconPower } from '../../../components/icons'
import { useDateChanges } from '../hooks/useDateChanges'
import { daysBetween, daysUntil, formatDaysUntilLong } from '../../../utils/dateMath'
import { formatPrice } from '../../../utils/formatPrice'
import { getSubscriptionPrice, hasCustomPrice } from '../utils/subscriptionPrice'
import { getDueTone, getRemainingFraction } from '../utils/dueTone'

// "25 oct 2026" a partir de "2026-10-25".
function formatShortDate(dateStr) {
  return new Date(`${dateStr}T00:00:00`)
    .toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' })
    .replaceAll('.', '')
}

function SubscriptionCard({ subscription, onEdit, onDelete, onRenew, onToggleActive, isDeleting, isRenewing, isToggling }) {
  const navigate = useNavigate()
  const [showHistory, setShowHistory] = useState(false)
  const { changes, isLoading, load } = useDateChanges(subscription.id)

  function handleToggleHistory() {
    if (!showHistory && changes === null) {
      load()
    }
    setShowHistory(!showHistory)
  }

  function goToDetail() {
    navigate(`/suscripciones/${subscription.id}`)
  }

  const days = daysUntil(subscription.end_date)
  const price = getSubscriptionPrice(subscription)
  const name = subscription.clients?.name
  const tone = getDueTone(days)

  return (
    <EntityCard
      role="button"
      tabIndex={0}
      onClick={goToDetail}
      onKeyDown={(event) => {
        if (event.key === 'Enter') goToDetail()
      }}
      className="max-w-2xl cursor-pointer"
      dimmed={!subscription.is_active}
      lead={
        <span className="block rounded-2xl bg-white p-0.5 shadow-lg ring-1 ring-violet-100 dark:bg-gray-800 dark:ring-violet-500/20">
          <PlatformIcon
            name={subscription.accounts?.platforms?.name ?? '?'}
            iconUrl={subscription.accounts?.platforms?.icon_url}
            size="lg"
          />
        </span>
      }
      title={name}
      subtitle={`${subscription.accounts?.platforms?.name ?? ''} · ${subscription.accounts?.email ?? ''}`}
      /* El estado de actividad se muestra siempre; "Pagó" es lo normal y solo se avisa si falta. */
      status={
        <div className="flex flex-col items-end gap-1">
          <Badge variant={subscription.is_active ? 'success' : 'neutral'}>
            {subscription.is_active ? 'Activa' : 'Inactiva'}
          </Badge>
          {!subscription.is_paid && <Badge variant="warning">No pagó</Badge>}
        </div>
      }
      stats={[
        {
          label: 'Vencimiento',
          value: formatDaysUntilLong(days),
          valueClassName: tone.text,
          title: `Fecha exacta: ${subscription.end_date}`,
        },
        {
          label: 'Precio',
          value: (
            <>
              {formatPrice(price)}
              {hasCustomPrice(subscription) && <Badge variant="warning">Especial</Badge>}
            </>
          ),
        },
      ]}
      footerStart={
        <button
          onClick={(event) => {
            event.stopPropagation()
            handleToggleHistory()
          }}
          aria-expanded={showHistory}
          title="Ver los cambios de fecha de vencimiento de esta suscripción"
          className="flex items-center gap-1.5 rounded-lg px-1 py-1 text-xs font-medium text-gray-500 transition hover:text-violet-600 focus-visible:outline-2 focus-visible:outline-violet-500 dark:text-gray-400 dark:hover:text-violet-300"
        >
          <IconClock className="h-3.5 w-3.5 shrink-0" />
          Cambios de fecha
        </button>
      }
      /* Los botones detienen el clic para que no disparen la navegación al detalle. */
      actions={
        <div onClick={(event) => event.stopPropagation()} className="flex items-center gap-1">
          <WhatsAppButton subscription={subscription} />
          <Button
            variant="icon"
            onClick={() => onRenew(subscription)}
            disabled={isRenewing}
            tone="brand"
            title="Renovar 30 días"
            aria-label={`Renovar suscripción de ${name}`}
          >
            {isRenewing ? <Spinner /> : <IconRefresh />}
          </Button>
          <Button
            variant="icon"
            onClick={() => onToggleActive(subscription)}
            disabled={isToggling}
            tone={subscription.is_active ? 'warning' : 'success'}
            title={subscription.is_active ? 'Dar de baja' : 'Reactivar'}
            aria-label={
              subscription.is_active ? `Dar de baja la suscripción de ${name}` : `Reactivar suscripción de ${name}`
            }
          >
            {isToggling ? <Spinner /> : <IconPower />}
          </Button>
          <Button variant="icon" onClick={() => onEdit(subscription)} title="Editar" aria-label={`Editar suscripción de ${name}`}>
            <IconPencil />
          </Button>
          {!subscription.has_payments && (
            <Button
              variant="icon"
              onClick={() => onDelete(subscription)}
              disabled={isDeleting}
              tone="danger"
              title="Eliminar"
              aria-label={`Eliminar suscripción de ${name}`}
            >
              {isDeleting ? <Spinner /> : <IconTrash />}
            </Button>
          )}
        </div>
      }
    >
      {/* Barra de tiempo restante (ciclo de 30 días): se vacía y cambia de color con la urgencia. */}
      <div
        role="img"
        aria-label={`Tiempo restante: ${formatDaysUntilLong(days)}`}
        className="mb-3 h-1.5 overflow-hidden rounded-full bg-gray-100 dark:bg-white/8"
      >
        <div
          className={`h-full origin-left rounded-full transition-transform duration-700 ease-out motion-reduce:transition-none ${tone.bar}`}
          style={{ transform: `scaleX(${getRemainingFraction(days)})` }}
        />
      </div>

      {showHistory && (
        <div onClick={(event) => event.stopPropagation()} className="rounded-2xl bg-gray-50/80 p-4 ring-1 ring-gray-100 dark:bg-white/3 dark:ring-violet-500/10">
          {isLoading && (
            <p className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
              <Spinner className="h-3.5 w-3.5" />
              Cargando...
            </p>
          )}
          {!isLoading && changes?.length === 0 && (
            <p className="text-xs text-gray-500 dark:text-gray-400">Sin cambios de fecha registrados.</p>
          )}
          {/* Línea de tiempo: el cambio más reciente arriba. */}
          {!isLoading && changes?.length > 0 && (
            <ol className="relative ml-1.5 flex flex-col gap-4 border-l-2 border-violet-100 pl-5 dark:border-violet-500/20">
              {changes.map((change) => {
                const delta = daysBetween(change.previous_end_date, change.new_end_date)
                return (
                  <li key={change.id} className="relative">
                    <span
                      aria-hidden="true"
                      className="absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-white bg-violet-400 dark:border-gray-900"
                    />
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-bold text-gray-800 dark:text-gray-100">
                      <span>{formatShortDate(change.previous_end_date)}</span>
                      <span aria-hidden="true" className="text-violet-400">→</span>
                      <span>{formatShortDate(change.new_end_date)}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          delta >= 0
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                            : 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                        }`}
                      >
                        {delta > 0 ? '+' : ''}
                        {delta} {Math.abs(delta) === 1 ? 'día' : 'días'}
                      </span>
                    </div>
                    {change.reason && <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">{change.reason}</p>}
                  </li>
                )
              })}
            </ol>
          )}
        </div>
      )}
    </EntityCard>
  )
}

export default SubscriptionCard
