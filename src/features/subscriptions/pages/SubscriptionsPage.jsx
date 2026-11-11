import FadeIn from '../../../components/FadeIn'
import { useMemo, useState } from 'react'
import { useSubscriptions } from '../hooks/useSubscriptions'
import {
  createSubscription,
  updateSubscription,
  deleteSubscription,
  setSubscriptionActive,
  renewSubscription,
} from '../services/subscriptionsService'
import SubscriptionForm from '../components/SubscriptionForm'
import SubscriptionCard from '../components/SubscriptionCard'
import SubscriptionTable from '../components/SubscriptionTable'
import Button from '../../../components/Button'
import IconInput from '../../../components/IconInput'
import IconSelect from '../../../components/IconSelect'
import FilterChips from '../../../components/FilterChips'
import SidePanel from '../../../components/SidePanel'
import PageHeader from '../../../components/PageHeader'
import Toolbar from '../../../components/Toolbar'
import EmptyState from '../../../components/EmptyState'
import ViewToggle from '../../../components/ViewToggle'
import { useConfirm, useAlert } from '../../../components/ConfirmProvider'
import { useUndoDelete } from '../../../components/UndoProvider'
import { useToast } from '../../../components/ToastProvider'
import PageLoader from '../../../components/PageLoader'
import ErrorState from '../../../components/ErrorState'
import ErrorBanner from '../../../components/ErrorBanner'
import { getFriendlyError } from '../../../utils/errors'
import {
  IconSubscriptions,
  IconPlusCircle,
  IconSearch,
  IconPrinter,
} from '../../../components/icons'
import { addDays, daysUntil } from '../../../utils/dateMath'
import { getSubscriptionPrice } from '../utils/subscriptionPrice'

const SORT_OPTIONS = [
  { value: 'soonest', label: 'Más próximas' },
  { value: 'latest', label: 'Más lejanas' },
  { value: 'name', label: 'Nombre del cliente' },
]

function getStoredView() {
  try {
    return localStorage.getItem('subscriptions-view') === 'table' ? 'table' : 'cards'
  } catch {
    return 'cards'
  }
}

function SubscriptionsPage() {
  const confirm = useConfirm()
  const alert = useAlert()
  const { scheduleDelete, isPending } = useUndoDelete()
  const toast = useToast()
  const { subscriptions: allSubscriptions, isLoading, error, refetch } = useSubscriptions()
  const subscriptions = useMemo(() => allSubscriptions.filter((subscription) => !isPending(subscription.id)), [allSubscriptions, isPending])
  const [editingSubscription, setEditingSubscription] = useState(null)
  const [isPanelOpen, setIsPanelOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [renewingId, setRenewingId] = useState(null)
  const [togglingId, setTogglingId] = useState(null)
  const [actionError, setActionError] = useState(null)
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('soonest')
  const [statusFilter, setStatusFilter] = useState('all')
  const [view, setViewState] = useState(getStoredView)

  function setView(next) {
    setViewState(next)
    try {
      localStorage.setItem('subscriptions-view', next)
    } catch {
      // localStorage puede fallar en modo privado del navegador; no es crítico
    }
  }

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
      toast.success(editingSubscription ? 'Suscripción actualizada correctamente.' : 'Suscripción creada correctamente.')
      await refetch()
      closePanel()
    } catch (err) {
      setActionError(err)
    } finally {
      setIsSubmitting(false)
    }
  }

  // Se oculta al instante y se borra pasados unos segundos, con la opción de deshacer.
  function handleDelete(subscription) {
    scheduleDelete({
      id: subscription.id,
      message: `Se eliminó la suscripción de ${subscription.clients?.name}.`,
      commit: () => deleteSubscription(subscription.id),
      onDone: refetch,
    })
  }

  async function handleToggleActive(subscription) {
    const activating = !subscription.is_active

    const confirmed = await confirm({
      title: activating ? 'Reactivar suscripción' : 'Dar de baja la suscripción',
      message: activating
        ? `¿Reactivar la suscripción de ${subscription.clients?.name}? Volverá a ocupar un perfil de la cuenta.`
        : `¿Dar de baja la suscripción de ${subscription.clients?.name}? Liberará su perfil en la cuenta y se conservarán sus pagos.`,
      confirmLabel: activating ? 'Reactivar' : 'Dar de baja',
    })
    if (!confirmed) return

    setTogglingId(subscription.id)
    try {
      await setSubscriptionActive(subscription.id, activating)
      await refetch()
      toast.success(activating ? 'Suscripción reactivada correctamente.' : 'Suscripción dada de baja correctamente.')
    } catch (err) {
      await alert({ title: 'No se pudo actualizar', message: getFriendlyError(err) })
    } finally {
      setTogglingId(null)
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
      const renewed = await renewSubscription(subscription.id)
      await refetch()
      toast.success(`Suscripción renovada. Nuevo vencimiento: ${renewed.end_date}.`)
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
    // Las activas primero y las dadas de baja al final. sort es estable: dentro
    // de cada grupo queda el orden que eligió la usuaria.
    sorted.sort((a, b) => Number(b.is_active) - Number(a.is_active))
    return sorted
  }, [subscriptions, search, sortBy, statusFilter])

  function handlePrint() {
    window.print()
  }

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
        actions={
          <>
            <Button variant="outline" onClick={handlePrint} disabled={visibleSubscriptions.length === 0}>
              <IconPrinter />
              Imprimir / PDF
            </Button>
            <Button onClick={openCreatePanel}>
              <IconPlusCircle />
              Nueva suscripción
            </Button>
          </>
        }
      />

      <Toolbar>
        <div className="min-w-48 flex-1">
          <IconInput
            icon={IconSearch}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar suscripciones..."
          />
        </div>
        <FilterChips
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { value: 'all', label: 'Todas' },
            { value: 'unpaid', label: 'No pagaron' },
            { value: 'overdue', label: 'Vencidas' },
          ]}
        />
        <IconSelect
          value={sortBy}
          onChange={(event) => setSortBy(event.target.value)}
          aria-label="Ordenar suscripciones"
          className="sm:w-48"
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </IconSelect>
        <ViewToggle value={view} onChange={setView} />
      </Toolbar>

      {visibleSubscriptions.length === 0 ? (
        subscriptions.length === 0 ? (
          <EmptyState
            icon={IconSubscriptions}
            title="Sin suscripciones"
            message="Registre su primera suscripción para empezar."
            action={{ label: 'Registrar suscripción', onClick: openCreatePanel }}
          />
        ) : (
          <EmptyState title="Sin resultados" message="Pruebe con otro término o cambie el filtro." />
        )
      ) : (
        <>
          {visibleSubscriptions.length !== subscriptions.length && (
            <p className="mb-3 text-sm text-gray-500 dark:text-gray-400">
              Mostrando {visibleSubscriptions.length} de {subscriptions.length} suscripciones
            </p>
          )}
          {view === 'cards' ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibleSubscriptions.map((sub, index) => (
                <FadeIn key={sub.id} delay={Math.min(index, 8) * 40} className="h-full">
                  <SubscriptionCard
                    subscription={sub}
                    onEdit={openEditPanel}
                    onDelete={handleDelete}
                    onRenew={handleRenew}
                    onToggleActive={handleToggleActive}
                    isRenewing={renewingId === sub.id}
                    isToggling={togglingId === sub.id}
                  />
                </FadeIn>
              ))}
            </div>
          ) : (
            <SubscriptionTable
              subscriptions={visibleSubscriptions}
              onEdit={openEditPanel}
              onDelete={handleDelete}
              onRenew={handleRenew}
              onToggleActive={handleToggleActive}
              renewingId={renewingId}
              togglingId={togglingId}
            />
          )}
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

      {/* Solo se ve al imprimir (window.print, disparado por "Imprimir / PDF"):
          una versión prolija para mandarle al proveedor, sin la barra lateral
          ni los botones. Colores fijos, no dark:, porque el papel es siempre
          claro. */}
      <div className="print-area hidden print:block">
        <div className="flex items-center justify-between border-b border-gray-300 pb-4">
          <div>
            <p className="text-lg font-bold text-gray-900">MStream</p>
            <p className="text-sm text-gray-500">Reporte de suscripciones</p>
          </div>
          <p className="text-sm text-gray-500">
            {new Date().toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>

        <table className="mt-4 w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-300 text-xs text-gray-500">
              <th className="py-2 pr-3 font-medium">Cliente</th>
              <th className="py-2 pr-3 font-medium">Plataforma</th>
              <th className="py-2 pr-3 font-medium">Cuenta</th>
              <th className="py-2 pr-3 font-medium">Vencimiento</th>
              <th className="py-2 font-medium">Precio</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {visibleSubscriptions.map((sub) => (
              <tr key={sub.id}>
                <td className="py-2 pr-3 text-gray-800">{sub.clients?.name}</td>
                <td className="py-2 pr-3 text-gray-800">{sub.accounts?.platforms?.name}</td>
                <td className="py-2 pr-3 text-gray-800">{sub.accounts?.email}</td>
                <td className="py-2 pr-3 text-gray-800">{sub.end_date}</td>
                <td className="py-2 text-gray-800">${getSubscriptionPrice(sub)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <p className="mt-4 text-xs text-gray-500">Total: {visibleSubscriptions.length} suscripciones</p>
      </div>
    </div>
  )
}

export default SubscriptionsPage
