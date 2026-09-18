import { useNavigate } from 'react-router-dom'
import Badge from '../../../components/Badge'
import Button from '../../../components/Button'
import PlatformIcon from '../../../components/PlatformIcon'
import Spinner from '../../../components/Spinner'
import { IconPencil, IconTrash, IconCalendarPlus } from '../../../components/icons'
import { daysUntil, formatDaysUntil, daysUntilVariant } from '../../../utils/dateMath'
import { getSubscriptionPrice, hasCustomPrice } from '../utils/subscriptionPrice'

// Misma información que SubscriptionCard, más densa: sin el historial de
// fecha desplegable (eso queda para el detalle), para que entren más filas
// en pantalla — es justamente el motivo de elegir esta vista.
function SubscriptionTable({ subscriptions, onEdit, onDelete, onRenew, deletingId, renewingId }) {
  const navigate = useNavigate()

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-gray-200 text-xs text-gray-500 dark:border-gray-800 dark:text-gray-400">
            <th className="px-4 py-3 font-medium">Cliente</th>
            <th className="px-4 py-3 font-medium">Cuenta</th>
            <th className="px-4 py-3 font-medium">Vencimiento</th>
            <th className="px-4 py-3 font-medium">Estado</th>
            <th className="px-4 py-3 font-medium">Precio</th>
            <th className="px-4 py-3">
              <span className="sr-only">Acciones</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
          {subscriptions.map((subscription) => {
            const days = daysUntil(subscription.end_date)
            const price = getSubscriptionPrice(subscription)

            return (
              <tr
                key={subscription.id}
                onClick={() => navigate(`/suscripciones/${subscription.id}`)}
                className="cursor-pointer transition hover:bg-gray-50 dark:hover:bg-gray-800/60"
              >
                <td className="px-4 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <PlatformIcon
                      name={subscription.accounts?.platforms?.name ?? '?'}
                      iconUrl={subscription.accounts?.platforms?.icon_url}
                      size="sm"
                    />
                    <span className="truncate font-medium text-gray-800 dark:text-gray-100">
                      {subscription.clients?.name}
                    </span>
                  </div>
                </td>
                <td className="max-w-48 truncate px-4 py-3 text-gray-600 dark:text-gray-300">
                  {subscription.accounts?.platforms?.name} · {subscription.accounts?.email}
                </td>
                <td className="px-4 py-3">
                  <Badge variant={daysUntilVariant(days)}>{formatDaysUntil(days)}</Badge>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    <Badge variant={subscription.is_paid ? 'success' : 'warning'}>
                      {subscription.is_paid ? 'Pagó' : 'No pagó'}
                    </Badge>
                    <Badge variant={subscription.is_active ? 'success' : 'neutral'}>
                      {subscription.is_active ? 'Activa' : 'Inactiva'}
                    </Badge>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <span className="font-medium text-gray-800 dark:text-gray-100">${price}</span>
                    {hasCustomPrice(subscription) && <Badge variant="warning">Especial</Badge>}
                  </div>
                </td>
                <td className="px-4 py-3" onClick={(event) => event.stopPropagation()}>
                  <div className="flex justify-end gap-1">
                    <Button
                      variant="ghost"
                      onClick={() => onRenew(subscription)}
                      disabled={renewingId === subscription.id}
                      className="!px-2 text-violet-600 hover:text-violet-700"
                      aria-label={`Renovar suscripción de ${subscription.clients?.name}`}
                    >
                      {renewingId === subscription.id ? <Spinner /> : <IconCalendarPlus />}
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
                      disabled={deletingId === subscription.id}
                      className="!px-2"
                      aria-label={`Eliminar suscripción de ${subscription.clients?.name}`}
                    >
                      {deletingId === subscription.id ? <Spinner /> : <IconTrash />}
                    </Button>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default SubscriptionTable
