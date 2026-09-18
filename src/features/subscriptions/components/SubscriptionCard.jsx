import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Card from '../../../components/Card'
import Badge from '../../../components/Badge'
import Button from '../../../components/Button'
import PlatformIcon from '../../../components/PlatformIcon'
import Spinner from '../../../components/Spinner'
import { IconPencil, IconTrash, IconCalendarPlus, IconClock } from '../../../components/icons'
import { useDateChanges } from '../hooks/useDateChanges'
import { daysUntil, formatDaysUntil, daysUntilVariant } from '../../../utils/dateMath'
import { getSubscriptionPrice, hasCustomPrice } from '../utils/subscriptionPrice'

function SubscriptionCard({ subscription, onEdit, onDelete, onRenew, isDeleting, isRenewing }) {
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

  return (
    <Card
      role="button"
      tabIndex={0}
      onClick={goToDetail}
      onKeyDown={(event) => {
        if (event.key === 'Enter') goToDetail()
      }}
      className="flex max-w-2xl cursor-pointer flex-col gap-3 transition hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <PlatformIcon
            name={subscription.accounts?.platforms?.name ?? '?'}
            iconUrl={subscription.accounts?.platforms?.icon_url}
          />
          <div className="min-w-0">
            <p className="truncate font-semibold text-gray-800 dark:text-gray-100">{subscription.clients?.name}</p>
            <p className="truncate text-sm text-gray-500 dark:text-gray-400">
              {subscription.accounts?.platforms?.name} · {subscription.accounts?.email}
            </p>
          </div>
        </div>
        <Badge variant={daysUntilVariant(days)} className="shrink-0">
          {formatDaysUntil(days)}
        </Badge>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
        <span>
          Vence <span className="font-medium text-gray-800 dark:text-gray-100">{subscription.end_date}</span>
        </span>
        <Badge variant={subscription.is_paid ? 'success' : 'warning'}>
          {subscription.is_paid ? 'Pagó' : 'No pagó'}
        </Badge>
        <Badge variant={subscription.is_active ? 'success' : 'neutral'}>
          {subscription.is_active ? 'Activa' : 'Inactiva'}
        </Badge>
        <span>
          Precio <span className="font-medium text-gray-800 dark:text-gray-100">${price}</span>
        </span>
        {hasCustomPrice(subscription) && <Badge variant="warning">Precio especial</Badge>}
      </div>

      {/* Todo lo de acá abajo detiene el clic para que no dispare la navegación al detalle */}
      <div onClick={(event) => event.stopPropagation()} className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2 border-t border-gray-100 pt-3 dark:border-gray-800">
          <button
            onClick={handleToggleHistory}
            className="flex items-center gap-1.5 text-xs font-medium text-violet-600 hover:underline"
          >
            <IconClock className="h-3.5 w-3.5" />
            {showHistory ? 'Ocultar historial de fecha' : 'Ver historial de fecha'}
          </button>

          <div className="flex shrink-0 gap-2">
            <Button
              variant="ghost"
              onClick={() => onRenew(subscription)}
              disabled={isRenewing}
              className="!px-2 text-violet-600 hover:text-violet-700"
              aria-label={`Renovar suscripción de ${subscription.clients?.name}`}
            >
              {isRenewing ? <Spinner /> : <IconCalendarPlus />}
            </Button>
            <Button
              variant="ghost"
              onClick={() => onEdit(subscription)}
              className="!px-2"
              aria-label={`Editar suscripción de ${subscription.clients?.name}`}
            >
              <IconPencil />
            </Button>
            <Button
              variant="outline-danger"
              onClick={() => onDelete(subscription)}
              disabled={isDeleting}
              className="!px-2"
              aria-label={`Eliminar suscripción de ${subscription.clients?.name}`}
            >
              {isDeleting ? <Spinner /> : <IconTrash />}
            </Button>
          </div>
        </div>

        {showHistory && (
          <div className="rounded bg-gray-50 p-2 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-300">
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
