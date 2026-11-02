import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useSubscription } from '../hooks/useSubscription'
import { usePaymentHistory } from '../hooks/usePaymentHistory'
import {
  getDateChanges,
  updateSubscription,
  deleteSubscription,
  setSubscriptionActive,
  renewSubscription,
} from '../services/subscriptionsService'
import SubscriptionForm from '../components/SubscriptionForm'
import BackLink from '../../../components/BackLink'
import Card from '../../../components/Card'
import Badge from '../../../components/Badge'
import PlatformIcon from '../../../components/PlatformIcon'
import Button from '../../../components/Button'
import SidePanel from '../../../components/SidePanel'
import Stat from '../../../components/Stat'
import WhatsAppButton from '../components/WhatsAppButton'
import SectionTitle from '../../../components/SectionTitle'
import { useConfirm, useAlert } from '../../../components/ConfirmProvider'
import { useToast } from '../../../components/ToastProvider'
import PageLoader from '../../../components/PageLoader'
import ErrorState from '../../../components/ErrorState'
import ErrorBanner from '../../../components/ErrorBanner'
import { getFriendlyError } from '../../../utils/errors'
import Spinner from '../../../components/Spinner'
import {
  IconPencil,
  IconTrash,
  IconCalendar,
  IconRefresh,
  IconPower,
  IconUser,
  IconHash,
  IconLock,
  IconDollar,
  IconClock,
  IconCheck,
} from '../../../components/icons'
import { addDays, daysUntil, formatDaysUntilLong } from '../../../utils/dateMath'
import { getSubscriptionPrice, hasCustomPrice } from '../utils/subscriptionPrice'
import { getDueTone } from '../utils/dueTone'

function Loading() {
  return (
    <p className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
      <Spinner className="h-3.5 w-3.5" />
      Cargando...
    </p>
  )
}

function SubscriptionDetailPage() {
  const confirm = useConfirm()
  const alert = useAlert()
  const toast = useToast()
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
  const [isToggling, setIsToggling] = useState(false)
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
      toast.success('Suscripción actualizada correctamente.')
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
      toast.success('Suscripción eliminada correctamente.')
      navigate('/suscripciones')
    } catch (err) {
      await alert({ title: 'No se pudo eliminar', message: getFriendlyError(err) })
      setIsDeleting(false)
    }
  }

  async function handleToggleActive() {
    const activating = !subscription.is_active

    const confirmed = await confirm({
      title: activating ? 'Reactivar suscripción' : 'Dar de baja la suscripción',
      message: activating
        ? `¿Reactivar la suscripción de ${subscription.clients?.name}? Volverá a ocupar un perfil de la cuenta.`
        : `¿Dar de baja la suscripción de ${subscription.clients?.name}? Liberará su perfil en la cuenta y se conservarán sus pagos.`,
      confirmLabel: activating ? 'Reactivar' : 'Dar de baja',
    })
    if (!confirmed) return

    setIsToggling(true)
    try {
      await setSubscriptionActive(id, activating)
      await refetch()
      toast.success(activating ? 'Suscripción reactivada correctamente.' : 'Suscripción dada de baja correctamente.')
    } catch (err) {
      await alert({ title: 'No se pudo actualizar', message: getFriendlyError(err) })
    } finally {
      setIsToggling(false)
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
      const renewed = await renewSubscription(id)
      await refetch()
      await loadDateChanges()
      await refetchPayments()
      toast.success(`Suscripción renovada. Nuevo vencimiento: ${renewed.end_date}.`)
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

  const days = daysUntil(subscription.end_date)
  const tone = getDueTone(days)

  return (
    <div>
      <BackLink to="/suscripciones">Volver a Suscripciones</BackLink>

      <div className="flex flex-col gap-4">
        <Card className="flex flex-col gap-5 p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-4">
              <PlatformIcon
                name={subscription.accounts?.platforms?.name ?? '?'}
                iconUrl={subscription.accounts?.platforms?.icon_url}
              />
              <div className="min-w-0">
                <h1 className="truncate text-2xl font-bold text-gray-900 dark:text-gray-50">
                  {subscription.clients?.name}
                </h1>
                <p className="truncate text-sm text-gray-500 dark:text-gray-400">
                  {subscription.accounts?.platforms?.name} · {subscription.accounts?.email}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Badge variant={subscription.is_active ? 'success' : 'neutral'}>
                    {subscription.is_active ? 'Activa' : 'Inactiva'}
                  </Badge>
                  <Badge variant={subscription.is_paid ? 'success' : 'warning'}>
                    {subscription.is_paid ? 'Pagó' : 'No pagó'}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <WhatsAppButton subscription={subscription} label="Avisar por WhatsApp" />
              <Button onClick={handleRenew} disabled={isRenewing}>
                {isRenewing ? <Spinner /> : <IconRefresh />}
                Renovar
              </Button>
              <Button
                variant="outline"
                onClick={handleToggleActive}
                disabled={isToggling}
                className={subscription.is_active ? 'text-amber-600' : 'text-emerald-600'}
              >
                {isToggling ? <Spinner /> : <IconPower />}
                {subscription.is_active ? 'Dar de baja' : 'Reactivar'}
              </Button>
              <Button variant="outline" onClick={() => setIsEditing(true)}>
                <IconPencil />
                Editar
              </Button>
              {/* Mientras cargan los pagos tampoco se ofrece: mejor no mostrarlo que mostrarlo y fallar. */}
              {!isLoadingPayments && payments?.length === 0 && (
                <Button variant="outline-danger" onClick={handleDelete} disabled={isDeleting}>
                  {isDeleting ? <Spinner /> : <IconTrash />}
                  Eliminar
                </Button>
              )}
            </div>
          </div>

          <div className="grid gap-3 rounded-xl bg-violet-50/70 p-4 ring-1 ring-violet-100 dark:bg-violet-500/5 dark:ring-violet-500/15 sm:grid-cols-3">
            <Stat icon={IconCalendar} tone={tone.tone} label="Vencimiento" valueClassName={tone.text}>
              {formatDaysUntilLong(days)}
            </Stat>
            <Stat icon={IconClock} tone="gray" label="Período">
              {subscription.start_date} → {subscription.end_date}
            </Stat>
            <Stat icon={IconDollar} tone="violet" label="Precio" valueClassName="flex-wrap text-gray-900 dark:text-gray-50">
              ${getSubscriptionPrice(subscription)}
              {hasCustomPrice(subscription) && (
                <>
                  <Badge variant="warning">Especial</Badge>
                  <span className="text-xs font-normal text-gray-500 dark:text-gray-400">
                    lista ${subscription.accounts?.platforms?.sale_price}
                  </span>
                </>
              )}
            </Stat>
          </div>
        </Card>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="h-full p-5">
            <SectionTitle icon={IconLock}>Datos de acceso</SectionTitle>
            <div className="grid gap-4 sm:grid-cols-2">
              <Stat icon={IconUser} tone="violet" label="Perfil">
                {subscription.profile_name ?? 'sin datos'}
              </Stat>
              <Stat icon={IconHash} tone="violet" label="PIN del perfil" valueClassName="font-mono text-gray-900 dark:text-gray-50">
                {subscription.pin ?? 'sin datos'}
              </Stat>
              <Stat
                icon={IconLock}
                tone="violet"
                label="Contraseña de la cuenta"
                className="sm:col-span-2"
                valueClassName="break-all font-mono text-gray-900 dark:text-gray-50"
              >
                {subscription.accounts?.password ?? 'sin datos'}
              </Stat>
            </div>
          </Card>

          <Card className="h-full p-5">
            <SectionTitle icon={IconDollar}>Pagos registrados</SectionTitle>
            {isLoadingPayments && <Loading />}
            {!isLoadingPayments && payments?.length === 0 && (
              <p className="text-sm text-gray-500 dark:text-gray-400">Sin pagos registrados todavía.</p>
            )}
            {!isLoadingPayments && payments?.length > 0 && (
              <ul className="space-y-2">
                {payments.map((payment) => (
                  <li
                    key={payment.id}
                    className="flex items-center justify-between gap-3 rounded-xl bg-violet-50/70 p-3 ring-1 ring-violet-100 dark:bg-violet-500/5 dark:ring-violet-500/15 text-sm"
                  >
                    <span className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
                        <IconCheck className="h-3.5 w-3.5" />
                      </span>
                      {payment.paid_at}
                    </span>
                    <span className="font-bold text-gray-900 dark:text-gray-50">${payment.amount}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="p-5 lg:col-span-2">
            <SectionTitle icon={IconCalendar}>Cambios de fecha de vencimiento</SectionTitle>
            {isLoadingHistory && <Loading />}
            {!isLoadingHistory && changes?.length === 0 && (
              <p className="text-sm text-gray-500 dark:text-gray-400">Sin cambios de fecha registrados.</p>
            )}
            {!isLoadingHistory && changes?.length > 0 && (
              <ul className="space-y-2">
                {changes.map((change) => (
                  <li key={change.id} className="rounded-xl bg-violet-50/70 p-3 ring-1 ring-violet-100 dark:bg-violet-500/5 dark:ring-violet-500/15 text-sm">
                    <p className="font-semibold text-gray-800 dark:text-gray-100">
                      {change.previous_end_date} → {change.new_end_date}
                    </p>
                    <p className="text-gray-500 dark:text-gray-400">{change.reason}</p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>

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
