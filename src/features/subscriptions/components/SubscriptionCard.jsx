import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Card from '../../../components/Card'
import Badge from '../../../components/Badge'
import Button from '../../../components/Button'
import PlatformIcon from '../../../components/PlatformIcon'
import Spinner from '../../../components/Spinner'
import Stat from '../../../components/Stat'
import WhatsAppButton from './WhatsAppButton'
import {
  IconPencil,
  IconTrash,
  IconCalendar,
  IconRefresh,
  IconDollar,
  IconClock,
  IconPower,
} from '../../../components/icons'
import { useDateChanges } from '../hooks/useDateChanges'
import { daysUntil, formatDaysUntilLong } from '../../../utils/dateMath'
import { getSubscriptionPrice, hasCustomPrice } from '../utils/subscriptionPrice'
import { getDueTone } from '../utils/dueTone'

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
    <Card
      role="button"
      tabIndex={0}
      onClick={goToDetail}
      onKeyDown={(event) => {
        if (event.key === 'Enter') goToDetail()
      }}
      className={`flex h-full max-w-2xl cursor-pointer flex-col gap-4 transition hover:shadow-md ${
        subscription.is_active ? '' : 'opacity-75'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <PlatformIcon
            name={subscription.accounts?.platforms?.name ?? '?'}
            iconUrl={subscription.accounts?.platforms?.icon_url}
          />
          <div className="min-w-0">
            <p className="truncate font-semibold text-gray-900 dark:text-gray-50">{name}</p>
            <p className="truncate text-sm text-gray-500 dark:text-gray-400">
              {subscription.accounts?.platforms?.name} · {subscription.accounts?.email}
            </p>
          </div>
        </div>
        {/* El estado de actividad se muestra siempre; "Pagó" es lo normal y solo se avisa si falta. */}
        <div className="flex shrink-0 flex-col items-end gap-1">
          <Badge variant={subscription.is_active ? 'success' : 'neutral'}>
            {subscription.is_active ? 'Activa' : 'Inactiva'}
          </Badge>
          {!subscription.is_paid && <Badge variant="warning">No pagó</Badge>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 rounded-lg bg-gray-50 p-3 dark:bg-gray-800">
        <Stat
          icon={IconCalendar}
          tone={tone.tone}
          label="Vencimiento"
          valueClassName={tone.text}
          title={`Fecha exacta: ${subscription.end_date}`}
        >
          {formatDaysUntilLong(days)}
        </Stat>
        <Stat icon={IconDollar} tone="violet" label="Precio">
          ${price}
          {hasCustomPrice(subscription) && <Badge variant="warning">Especial</Badge>}
        </Stat>
      </div>

      {/* Todo lo de acá abajo detiene el clic para que no dispare la navegación al detalle */}
      <div onClick={(event) => event.stopPropagation()} className="mt-auto flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2 border-t border-gray-100 pt-3 dark:border-gray-800">
          <button
            onClick={handleToggleHistory}
            aria-expanded={showHistory}
            title="Ver los cambios de fecha de vencimiento de esta suscripción"
            className="flex items-center gap-1.5 text-xs font-medium text-gray-500 transition hover:text-violet-600 dark:text-gray-400 dark:hover:text-violet-300"
          >
            <IconClock className="h-3.5 w-3.5 shrink-0" />
            Cambios de fecha
          </button>

          <div className="flex shrink-0 gap-1">
            <WhatsAppButton subscription={subscription} />
            <Button
              variant="ghost"
              onClick={() => onRenew(subscription)}
              disabled={isRenewing}
              className="!px-2 text-violet-600 hover:text-violet-700"
              title="Renovar 30 días"
              aria-label={`Renovar suscripción de ${name}`}
            >
              {isRenewing ? <Spinner /> : <IconRefresh />}
            </Button>
            <Button
              variant="ghost"
              onClick={() => onToggleActive(subscription)}
              disabled={isToggling}
              className={`!px-2 ${subscription.is_active ? 'text-amber-600 hover:text-amber-700' : 'text-emerald-600 hover:text-emerald-700'}`}
              title={subscription.is_active ? 'Dar de baja' : 'Reactivar'}
              aria-label={
                subscription.is_active ? `Dar de baja la suscripción de ${name}` : `Reactivar suscripción de ${name}`
              }
            >
              {isToggling ? <Spinner /> : <IconPower />}
            </Button>
            <Button
              variant="ghost"
              onClick={() => onEdit(subscription)}
              className="!px-2"
              title="Editar"
              aria-label={`Editar suscripción de ${name}`}
            >
              <IconPencil />
            </Button>
            {!subscription.has_payments && (
              <Button
                variant="ghost"
                onClick={() => onDelete(subscription)}
                disabled={isDeleting}
                className="!px-2 text-red-600 hover:text-red-700"
                title="Eliminar"
                aria-label={`Eliminar suscripción de ${name}`}
              >
                {isDeleting ? <Spinner /> : <IconTrash />}
              </Button>
            )}
          </div>
        </div>

        {showHistory && (
          <div className="rounded-lg bg-gray-50 p-3 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-300">
            {isLoading && (
              <p className="flex items-center gap-2">
                <Spinner className="h-3.5 w-3.5" />
                Cargando...
              </p>
            )}
            {!isLoading && changes?.length === 0 && <p>Sin cambios de fecha registrados.</p>}
            {!isLoading &&
              changes?.map((change) => (
                <div key={change.id} className="border-b border-gray-200 py-1 last:border-0 dark:border-gray-700">
                  <p className="font-medium text-gray-700 dark:text-gray-300">
                    {change.previous_end_date} → {change.new_end_date}
                  </p>
                  <p>{change.reason}</p>
                </div>
              ))}
          </div>
        )}
      </div>
    </Card>
  )
}

export default SubscriptionCard
