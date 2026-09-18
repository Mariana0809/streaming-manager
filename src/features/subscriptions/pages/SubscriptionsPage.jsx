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
import SubscriptionTable from '../components/SubscriptionTable'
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
import {
  IconSubscriptions,
  IconPlusCircle,
  IconSearch,
  IconDashboard,
  IconTable,
  IconPrinter,
} from '../../../components/icons'
import { inputClass } from '../../../utils/formStyles'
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

        <Button
          variant="outline"
          onClick={handlePrint}
          disabled={visibleSubscriptions.length === 0}
        >
          <IconPrinter />
          Imprimir / PDF
        </Button>

        <div className="inline-flex items-center gap-1 self-start rounded-lg border border-gray-200 bg-white p-1 dark:border-gray-700 dark:bg-gray-900">
          <button
            type="button"
            onClick={() => setView('cards')}
            aria-label="Ver en tarjetas"
            aria-pressed={view === 'cards'}
            className={`rounded-md p-1.5 transition ${
              view === 'cards'
                ? 'bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400'
                : 'text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300'
            }`}
          >
            <IconDashboard className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setView('table')}
            aria-label="Ver en tabla"
            aria-pressed={view === 'table'}
            className={`rounded-md p-1.5 transition ${
              view === 'table'
                ? 'bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400'
                : 'text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300'
            }`}
          >
            <IconTable className="h-4 w-4" />
          </button>
        </div>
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
        <p className="text-gray-500 dark:text-gray-400">
          {subscriptions.length === 0
            ? 'Todavía no hay suscripciones cargadas.'
            : 'Ninguna suscripción coincide con la búsqueda.'}
        </p>
      ) : (
        <>
          <p className="mb-3 text-sm text-gray-500 dark:text-gray-400">
            Mostrando {visibleSubscriptions.length} de {subscriptions.length} suscripciones
          </p>
          {view === 'cards' ? (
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
          ) : (
            <SubscriptionTable
              subscriptions={visibleSubscriptions}
              onEdit={openEditPanel}
              onDelete={handleDelete}
              onRenew={handleRenew}
              deletingId={deletingId}
              renewingId={renewingId}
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
