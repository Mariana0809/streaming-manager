import { useMemo, useState } from 'react'
import { useSubscriptions } from '../hooks/useSubscriptions'
import {
  createSubscription,
  updateSubscription,
  deleteSubscription,
  renewSubscription,
} from '../services/subscriptionsService'
import SubscriptionForm from '../components/SubscriptionForm'
import SubscriptionCard from '../components/SubscriptionCard'
import Button from '../../../components/Button'
import IconInput from '../../../components/IconInput'
import FilterChips from '../../../components/FilterChips'
import SidePanel from '../../../components/SidePanel'
import PageHeader from '../../../components/PageHeader'
import { useConfirm, useAlert } from '../../../components/ConfirmProvider'
import PageLoader from '../../../components/PageLoader'
import ErrorState from '../../../components/ErrorState'
import ErrorBanner from '../../../components/ErrorBanner'
import { getFriendlyError } from '../../../utils/errors'
import { IconSubscriptions, IconPlusCircle, IconSearch } from '../../../components/icons'
import { inputClass } from '../../../utils/formStyles'
import { addDays, daysUntil } from '../../../utils/dateMath'

const SORT_OPTIONS = [
  { value: 'soonest', label: 'Más próximas' },
  { value: 'latest', label: 'Más lejanas' },
  { value: 'name', label: 'Nombre del cliente' },
]

function SubscriptionsPage() {
  const confirm = useConfirm()
  const alert = useAlert()
  const { subscriptions, isLoading, error, refetch } = useSubscriptions()
  const [editingSubscription, setEditingSubscription] = useState(null)
  const [isPanelOpen, setIsPanelOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [renewingId, setRenewingId] = useState(null)
  const [actionError, setActionError] = useState(null)
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('soonest')
  const [statusFilter, setStatusFilter] = useState('all')

  function openCreatePanel() {
    setEditingSubscription(null)
    setActionError(null)
    setIsPanelOpen(true)
  }

  function openEditPanel(subscription) {
    setEditingSubscription(subscription)
    setActionError(null)
    setIsPanelOpen(true)
  }

  function closePanel() {
    setIsPanelOpen(false)
    setActionError(null)
  }

  async function handleSubmit(subscriptionData) {
    setIsSubmitting(true)
    setActionError(null)
    try {
      if (editingSubscription) {
        await updateSubscription(editingSubscription.id, subscriptionData)
      } else {
        await createSubscription(subscriptionData)
      }
      await refetch()
      closePanel()
    } catch (err) {
      setActionError(err)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleDelete(subscription) {
    const confirmed = await confirm({
      title: 'Eliminar suscripción',
      message: `¿Eliminar la suscripción de ${subscription.clients?.name}? Esta acción no se puede deshacer.`,
      confirmLabel: 'Eliminar',
      variant: 'danger',
    })
    if (!confirmed) return

    setDeletingId(subscription.id)
    try {
      await deleteSubscription(subscription.id)
      await refetch()
    } catch (err) {
      await alert({ title: 'No se pudo eliminar', message: getFriendlyError(err) })
    } finally {
      setDeletingId(null)
    }
  }

  async function handleRenew(subscription) {
    const newEndDate = addDays(subscription.end_date, 30)

    const confirmed = await confirm({
      title: 'Renovar suscripción',
      message: `¿Renovar la suscripción de ${subscription.clients?.name} por 30 días más? Nueva fecha de vencimiento: ${newEndDate}. Se marcará como pagada.`,
      confirmLabel: 'Renovar',
    })
    if (!confirmed) return

    setRenewingId(subscription.id)
    try {
      await renewSubscription(subscription.id)
      await refetch()
    } catch (err) {
      await alert({ title: 'No se pudo renovar', message: getFriendlyError(err) })
    } finally {
      setRenewingId(null)
    }
  }

  const visibleSubscriptions = useMemo(() => {
    const term = search.trim().toLowerCase()
    const filtered = subscriptions.filter((sub) => {
      const matchesSearch = term
        ? [sub.clients?.name, sub.accounts?.platforms?.name, sub.accounts?.email].some((value) =>
            value?.toLowerCase().includes(term)
          )
        : true
      const matchesStatus =
        statusFilter === 'all'
          ? true
          : statusFilter === 'unpaid'
            ? !sub.is_paid
            : daysUntil(sub.end_date) < 0
      return matchesSearch && matchesStatus
    })

    const sorted = [...filtered]
    if (sortBy === 'soonest') {
      sorted.sort((a, b) => new Date(a.end_date) - new Date(b.end_date))
    } else if (sortBy === 'latest') {
      sorted.sort((a, b) => new Date(b.end_date) - new Date(a.end_date))
    } else if (sortBy === 'name') {
      sorted.sort((a, b) => (a.clients?.name ?? '').localeCompare(b.clients?.name ?? ''))
    }
    return sorted
  }, [subscriptions, search, sortBy, statusFilter])

  if (isLoading) {
    return <PageLoader label="Cargando suscripciones..." />
  }

  if (error) {
    return <ErrorState title="No fue posible cargar las suscripciones" error={error} onRetry={refetch} />
  }

  return (
    <div>
      <PageHeader
        icon={IconSubscriptions}
        title="Suscripciones"
        subtitle="Qué cliente está suscrito a qué cuenta, y cuándo vence."
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button onClick={openCreatePanel}>
          <IconPlusCircle />
          Nueva suscripción
        </Button>
        <div className="sm:max-w-xs sm:flex-1">
          <IconInput
            icon={IconSearch}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar suscripciones..."
          />
        </div>
        <select
          value={sortBy}
          onChange={(event) => setSortBy(event.target.value)}
          className={`${inputClass} sm:w-48`}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-4">
        <FilterChips
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { value: 'all', label: 'Todas' },
            { value: 'unpaid', label: 'No pagaron' },
            { value: 'overdue', label: 'Vencidas' },
          ]}
        />
      </div>

      {visibleSubscriptions.length === 0 ? (
        <p className="text-gray-500">
          {subscriptions.length === 0
            ? 'Todavía no hay suscripciones cargadas.'
            : 'Ninguna suscripción coincide con la búsqueda.'}
        </p>
      ) : (
        <>
          <p className="mb-3 text-sm text-gray-500">
            Mostrando {visibleSubscriptions.length} de {subscriptions.length} suscripciones
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleSubscriptions.map((sub) => (
              <SubscriptionCard
                key={sub.id}
                subscription={sub}
                onEdit={openEditPanel}
                onDelete={handleDelete}
                onRenew={handleRenew}
                isDeleting={deletingId === sub.id}
                isRenewing={renewingId === sub.id}
              />
            ))}
          </div>
        </>
      )}

      <SidePanel
        isOpen={isPanelOpen}
        onClose={closePanel}
        title={editingSubscription ? 'Editar suscripción' : 'Nueva suscripción'}
        description={
          editingSubscription
            ? 'Actualice los datos de esta suscripción.'
            : 'Complete la información para registrar una nueva suscripción.'
        }
      >
        {isPanelOpen && (
          <>
            <ErrorBanner error={actionError} className="mb-4" />
            <SubscriptionForm
              key={editingSubscription?.id ?? 'create'}
              initialValues={editingSubscription}
              submitLabel={editingSubscription ? 'Guardar cambios' : 'Agregar suscripción'}
              onSubmit={handleSubmit}
              onCancel={closePanel}
              isSubmitting={isSubmitting}
            />
          </>
        )}
      </SidePanel>
    </div>
  )
}

export default SubscriptionsPage
