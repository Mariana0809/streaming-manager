import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useSubscription } from '../hooks/useSubscription'
import { usePaymentHistory } from '../hooks/usePaymentHistory'
import {
  getDateChanges,
  updateSubscription,
  deleteSubscription,
  renewSubscription,
} from '../services/subscriptionsService'
import SubscriptionForm from '../components/SubscriptionForm'
import Card from '../../../components/Card'
import Badge from '../../../components/Badge'
import PlatformIcon from '../../../components/PlatformIcon'
import Button from '../../../components/Button'
import SidePanel from '../../../components/SidePanel'
import { useConfirm, useAlert } from '../../../components/ConfirmProvider'
import PageLoader from '../../../components/PageLoader'
import ErrorState from '../../../components/ErrorState'
import ErrorBanner from '../../../components/ErrorBanner'
import { getFriendlyError } from '../../../utils/errors'
import Spinner from '../../../components/Spinner'
import { IconPencil, IconTrash, IconCalendarPlus } from '../../../components/icons'
import { addDays, daysUntil, formatDaysUntil, daysUntilVariant } from '../../../utils/dateMath'
import { getSubscriptionPrice, hasCustomPrice } from '../utils/subscriptionPrice'

function SubscriptionDetailPage() {
  const confirm = useConfirm()
  const alert = useAlert()
  const { id } = useParams()
  const navigate = useNavigate()
  const { subscription, isLoading, error, refetch } = useSubscription(id)
  const { payments, isLoading: isLoadingPayments, refetch: refetchPayments } = usePaymentHistory(id)
  const [changes, setChanges] = useState(null)
  const [isLoadingHistory, setIsLoadingHistory] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isRenewing, setIsRenewing] = useState(false)
  const [actionError, setActionError] = useState(null)

  useEffect(() => {
    getDateChanges(id)
      .then(setChanges)
      .catch(() => setChanges([]))
      .finally(() => setIsLoadingHistory(false))
  }, [id])

  // Para volver a cargar el historial después de renovar (no se llama desde
  // el useEffect de arriba, por eso está separada).
  function loadDateChanges() {
    setIsLoadingHistory(true)
    return getDateChanges(id)
      .then(setChanges)
      .catch(() => setChanges([]))
      .finally(() => setIsLoadingHistory(false))
  }

  function closePanel() {
    setIsEditing(false)
    setActionError(null)
  }

  async function handleUpdate(subscriptionData) {
    setIsSubmitting(true)
    setActionError(null)
    try {
      await updateSubscription(id, subscriptionData)
      await refetch()
      closePanel()
    } catch (err) {
      setActionError(err)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleDelete() {
    const confirmed = await confirm({
      title: 'Eliminar suscripción',
      message: `¿Eliminar la suscripción de ${subscription.clients?.name}? Esta acción no se puede deshacer.`,
      confirmLabel: 'Eliminar',
      variant: 'danger',
    })
    if (!confirmed) return

    setIsDeleting(true)
    try {
      await deleteSubscription(id)
      navigate('/suscripciones')
    } catch (err) {
      await alert({ title: 'No se pudo eliminar', message: getFriendlyError(err) })
      setIsDeleting(false)
    }
  }

  async function handleRenew() {
    const newEndDate = addDays(subscription.end_date, 30)

    const confirmed = await confirm({
      title: 'Renovar suscripción',
      message: `¿Renovar por 30 días más? Nueva fecha de vencimiento: ${newEndDate}. Se marcará como pagada.`,
      confirmLabel: 'Renovar',
    })
    if (!confirmed) return

    setIsRenewing(true)
    try {
      await renewSubscription(id)
      await refetch()
      await loadDateChanges()
      await refetchPayments()
    } catch (err) {
      await alert({ title: 'No se pudo renovar', message: getFriendlyError(err) })
    } finally {
      setIsRenewing(false)
    }
  }

  if (isLoading) {
    return <PageLoader label="Cargando suscripción..." />
  }

  if (error) {
    return <ErrorState title="No fue posible cargar la suscripción" error={error} onRetry={refetch} />
  }

  return (
    <div>
      <Link to="/suscripciones" className="mb-4 inline-block text-sm text-violet-600 hover:underline">
        ← Volver a Suscripciones
      </Link>

      <Card className="max-w-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <PlatformIcon
              name={subscription.accounts?.platforms?.name ?? '?'}
              iconUrl={subscription.accounts?.platforms?.icon_url}
            />
            <div>
              <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100">{subscription.clients?.name}</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {subscription.accounts?.platforms?.name} · {subscription.accounts?.email}
              </p>
            </div>
          </div>
          <Badge variant={daysUntilVariant(daysUntil(subscription.end_date))} className="shrink-0">
            {formatDaysUntil(daysUntil(subscription.end_date))}
          </Badge>
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-gray-500 dark:text-gray-400">Perfil</dt>
            <dd className="font-medium text-gray-800 dark:text-gray-100">{subscription.profile_name ?? 'sin datos'}</dd>
          </div>
          <div>
            <dt className="text-gray-500 dark:text-gray-400">PIN del perfil</dt>
            <dd className="font-medium text-gray-800 dark:text-gray-100">{subscription.pin ?? 'sin datos'}</dd>
          </div>
          <div>
            <dt className="text-gray-500 dark:text-gray-400">Contraseña de la cuenta</dt>
            <dd className="font-medium text-gray-800 dark:text-gray-100">{subscription.accounts?.password ?? 'sin datos'}</dd>
          </div>
          <div>
            <dt className="text-gray-500 dark:text-gray-400">Estado</dt>
            <dd className="mt-1 flex gap-2">
              <Badge variant={subscription.is_paid ? 'success' : 'warning'}>
                {subscription.is_paid ? 'Pagó' : 'No pagó'}
              </Badge>
              <Badge variant={subscription.is_active ? 'success' : 'neutral'}>
                {subscription.is_active ? 'Activa' : 'Inactiva'}
              </Badge>
            </dd>
          </div>
          <div>
            <dt className="text-gray-500 dark:text-gray-400">Fecha inicio</dt>
            <dd className="font-medium text-gray-800 dark:text-gray-100">{subscription.start_date}</dd>
          </div>
          <div>
            <dt className="text-gray-500 dark:text-gray-400">Fecha vencimiento</dt>
            <dd className="font-medium text-gray-800 dark:text-gray-100">{subscription.end_date}</dd>
          </div>
          <div>
            <dt className="text-gray-500 dark:text-gray-400">Precio</dt>
            <dd className="font-medium text-gray-800 dark:text-gray-100">
              ${getSubscriptionPrice(subscription)}
              {hasCustomPrice(subscription) && (
                <span className="ml-1 text-xs font-normal text-gray-500 dark:text-gray-400">
                  (especial; lista ${subscription.accounts?.platforms?.sale_price})
                </span>
              )}
            </dd>
          </div>
        </dl>

        <div className="mt-6 border-t border-gray-100 pt-4 dark:border-gray-800">
          <h2 className="mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">Historial de cambios de fecha</h2>
          {isLoadingHistory && (
            <p className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <Spinner className="h-3.5 w-3.5" />
              Cargando...
            </p>
          )}
          {!isLoadingHistory && changes?.length === 0 && (
            <p className="text-sm text-gray-500 dark:text-gray-400">Sin cambios de fecha registrados.</p>
          )}
          {!isLoadingHistory && changes?.length > 0 && (
            <ul className="space-y-2">
              {changes.map((change) => (
                <li key={change.id} className="rounded bg-gray-50 p-2 text-sm dark:bg-gray-800">
                  <p className="font-medium text-gray-700 dark:text-gray-300">
                    {change.previous_end_date} → {change.new_end_date}
                  </p>
                  <p className="text-gray-500 dark:text-gray-400">{change.reason}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-6 border-t border-gray-100 pt-4 dark:border-gray-800">
          <h2 className="mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">Historial de pagos</h2>
          {isLoadingPayments && (
            <p className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <Spinner className="h-3.5 w-3.5" />
              Cargando...
            </p>
          )}
          {!isLoadingPayments && payments?.length === 0 && (
            <p className="text-sm text-gray-500 dark:text-gray-400">Sin pagos registrados todavía.</p>
          )}
          {!isLoadingPayments && payments?.length > 0 && (
            <ul className="space-y-2">
              {payments.map((payment) => (
                <li key={payment.id} className="flex items-center justify-between rounded bg-gray-50 p-2 text-sm dark:bg-gray-800">
                  <span className="text-gray-500 dark:text-gray-400">{payment.paid_at}</span>
                  <span className="font-medium text-gray-800 dark:text-gray-100">${payment.amount}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-6 flex gap-3 border-t border-gray-100 pt-4 dark:border-gray-800">
          <Button
            variant="ghost"
            onClick={handleRenew}
            disabled={isRenewing}
            className="!px-2 text-violet-600 hover:text-violet-700"
            aria-label="Renovar suscripción"
          >
            {isRenewing ? <Spinner /> : <IconCalendarPlus />}
          </Button>
          <Button
            variant="ghost"
            onClick={() => setIsEditing(true)}
            className="!px-2"
            aria-label="Editar suscripción"
          >
            <IconPencil />
          </Button>
          <Button
            variant="outline-danger"
            onClick={handleDelete}
            disabled={isDeleting}
            className="!px-2"
            aria-label="Eliminar suscripción"
          >
            {isDeleting ? <Spinner /> : <IconTrash />}
          </Button>
        </div>
      </Card>

      <SidePanel
        isOpen={isEditing}
        onClose={closePanel}
        title="Editar suscripción"
        description="Actualice los datos de esta suscripción."
      >
        {isEditing && (
          <>
            <ErrorBanner error={actionError} className="mb-4" />
            <SubscriptionForm
              initialValues={subscription}
              onSubmit={handleUpdate}
              onCancel={closePanel}
              isSubmitting={isSubmitting}
              submitLabel="Guardar cambios"
            />
          </>
        )}
      </SidePanel>
    </div>
  )
}

export default SubscriptionDetailPage
