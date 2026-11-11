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
import { useSort } from '../../../utils/useSort'

const HEADERS = [
  { label: 'Cliente', sortKey: 'client' },
  { label: 'Cuenta', sortKey: 'account' },
  { label: 'Vencimiento', sortKey: 'endDate' },
  { label: 'Estado', sortKey: 'status' },
  { label: 'Precio', sortKey: 'price' },
]
const SORT_GETTERS = {
  client: (subscription) => subscription.clients?.name,
  account: (subscription) => subscription.accounts?.platforms?.name,
  endDate: (subscription) => subscription.end_date,
  status: (subscription) => Number(subscription.is_paid),
  price: (subscription) => Number(getSubscriptionPrice(subscription)),
}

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
  const { sortedRows, sort, toggleSort } = useSort(subscriptions, SORT_GETTERS)

  return (
    <DataTable headers={HEADERS} sort={sort} onSort={toggleSort}>
      {sortedRows.map((subscription) => {
        const days = daysUntil(subscription.end_date)
        const tone = getDueTone(days)
        const name = subscription.clients?.name

        return (
          <DataRow
            key={subscription.id}
            onClick={() => navigate(`/suscripciones/${subscription.id}`)}
            className={subscription.is_active ? '' : 'opacity-75'}
          >
            <td className="px-5 py-4">
              <div className="flex min-w-0 items-center gap-3">
                <PlatformIcon
                  name={subscription.accounts?.platforms?.name ?? '?'}
                  iconUrl={subscription.accounts?.platforms?.icon_url}
                  size="sm"
                />
                <span className="truncate font-semibold text-gray-900 dark:text-gray-50">{name}</span>
              </div>
            </td>
            <td className="max-w-56 px-5 py-4">
              <p className="truncate font-medium text-gray-700 dark:text-gray-200">
                {subscription.accounts?.platforms?.name}
              </p>
              <p className="truncate text-xs text-gray-500 dark:text-gray-400">{subscription.accounts?.email}</p>
            </td>
            <td
              title={`Fecha exacta: ${subscription.end_date}`}
              className={`whitespace-nowrap px-5 py-4 font-semibold ${tone.text}`}
            >
              {formatDaysUntilLong(days)}
            </td>
            <td className="px-5 py-4">
              <div className="flex flex-wrap gap-1">
                <Badge variant={subscription.is_active ? 'success' : 'neutral'}>
                  {subscription.is_active ? 'Activa' : 'Inactiva'}
                </Badge>
                {!subscription.is_paid && <Badge variant="warning">No pagó</Badge>}
              </div>
            </td>
            <td className="px-5 py-4">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-gray-900 dark:text-gray-50">${getSubscriptionPrice(subscription)}</span>
                {hasCustomPrice(subscription) && <Badge variant="warning">Especial</Badge>}
              </div>
            </td>
            <td className="px-5 py-4" onClick={(event) => event.stopPropagation()}>
              <div className="flex justify-center gap-1.5">
                <WhatsAppButton subscription={subscription} keepSpace />
                <Button
                  variant="icon"
                  onClick={() => onRenew(subscription)}
                  disabled={renewingId === subscription.id}
                  tone="brand"
                  title="Renovar 30 días"
                  aria-label={`Renovar suscripción de ${name}`}
                >
                  {renewingId === subscription.id ? <Spinner /> : <IconRefresh />}
                </Button>
                <Button
                  variant="icon"
                  onClick={() => onToggleActive(subscription)}
                  disabled={togglingId === subscription.id}
                  tone={subscription.is_active ? 'warning' : 'success'}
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
                  variant="icon"
                  onClick={() => onEdit(subscription)}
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
                    variant="icon"
                    onClick={() => onDelete(subscription)}
                    disabled={deletingId === subscription.id}
                    tone="danger"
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
