import { useNavigate } from 'react-router-dom'
import Badge from '../../../components/Badge'
import Button from '../../../components/Button'
import DataTable, { DataRow } from '../../../components/DataTable'
import PlatformIcon from '../../../components/PlatformIcon'
import Spinner from '../../../components/Spinner'
import WhatsAppButton from './WhatsAppButton'
import { IconPencil, IconTrash, IconRefresh, IconPower } from '../../../components/icons'
import { daysUntil, formatDaysUntilLong } from '../../../utils/dateMath'
import { getSubscriptionPrice, hasCustomPrice } from '../utils/subscriptionPrice'
import { getDueTone } from '../utils/dueTone'

// Misma información que SubscriptionCard, más densa: sin el historial de
// fecha desplegable (eso queda para el detalle), para que entren más filas
// en pantalla — es justamente el motivo de elegir esta vista.
function SubscriptionTable({
  subscriptions,
  onEdit,
  onDelete,
  onRenew,
  onToggleActive,
  deletingId,
  renewingId,
  togglingId,
}) {
  const navigate = useNavigate()

  return (
    <DataTable headers={['Cliente', 'Cuenta', 'Vencimiento', 'Estado', 'Precio']}>
      {subscriptions.map((subscription) => {
        const days = daysUntil(subscription.end_date)
        const tone = getDueTone(days)
        const name = subscription.clients?.name

        return (
          <DataRow
            key={subscription.id}
            onClick={() => navigate(`/suscripciones/${subscription.id}`)}
            className={subscription.is_active ? '' : 'opacity-75'}
          >
            <td className="px-4 py-3.5">
              <div className="flex min-w-0 items-center gap-3">
                <PlatformIcon
                  name={subscription.accounts?.platforms?.name ?? '?'}
                  iconUrl={subscription.accounts?.platforms?.icon_url}
                  size="sm"
                />
                <span className="truncate font-semibold text-gray-900 dark:text-gray-50">{name}</span>
              </div>
            </td>
            <td className="max-w-56 px-4 py-3.5">
              <p className="truncate font-medium text-gray-700 dark:text-gray-200">
                {subscription.accounts?.platforms?.name}
              </p>
              <p className="truncate text-xs text-gray-500 dark:text-gray-400">{subscription.accounts?.email}</p>
            </td>
            <td
              title={`Fecha exacta: ${subscription.end_date}`}
              className={`whitespace-nowrap px-4 py-3.5 font-semibold ${tone.text}`}
            >
              {formatDaysUntilLong(days)}
            </td>
            <td className="px-4 py-3.5">
              <div className="flex flex-wrap gap-1">
                <Badge variant={subscription.is_active ? 'success' : 'neutral'}>
                  {subscription.is_active ? 'Activa' : 'Inactiva'}
                </Badge>
                {!subscription.is_paid && <Badge variant="warning">No pagó</Badge>}
              </div>
            </td>
            <td className="px-4 py-3.5">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-gray-900 dark:text-gray-50">${getSubscriptionPrice(subscription)}</span>
                {hasCustomPrice(subscription) && <Badge variant="warning">Especial</Badge>}
              </div>
            </td>
            <td className="px-4 py-3.5" onClick={(event) => event.stopPropagation()}>
              <div className="flex justify-center gap-1">
                <WhatsAppButton subscription={subscription} keepSpace />
                <Button
                  variant="ghost"
                  onClick={() => onRenew(subscription)}
                  disabled={renewingId === subscription.id}
                  className="!px-2 text-violet-600 hover:text-violet-700"
                  title="Renovar 30 días"
                  aria-label={`Renovar suscripción de ${name}`}
                >
                  {renewingId === subscription.id ? <Spinner /> : <IconRefresh />}
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => onToggleActive(subscription)}
                  disabled={togglingId === subscription.id}
                  className={`!px-2 ${subscription.is_active ? 'text-amber-600 hover:text-amber-700' : 'text-emerald-600 hover:text-emerald-700'}`}
                  title={subscription.is_active ? 'Dar de baja' : 'Reactivar'}
                  aria-label={
                    subscription.is_active
                      ? `Dar de baja la suscripción de ${name}`
                      : `Reactivar suscripción de ${name}`
                  }
                >
                  {togglingId === subscription.id ? <Spinner /> : <IconPower />}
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
                {subscription.has_payments ? (
                  // Reserva el lugar del botón de eliminar para que los íconos queden alineados en todas las filas.
                  <span className="w-8" aria-hidden="true" />
                ) : (
                  <Button
                    variant="ghost"
                    onClick={() => onDelete(subscription)}
                    disabled={deletingId === subscription.id}
                    className="!px-2 text-red-600 hover:text-red-700"
                    title="Eliminar"
                    aria-label={`Eliminar suscripción de ${name}`}
                  >
                    {deletingId === subscription.id ? <Spinner /> : <IconTrash />}
                  </Button>
                )}
              </div>
            </td>
          </DataRow>
        )
      })}
    </DataTable>
  )
}

export default SubscriptionTable
