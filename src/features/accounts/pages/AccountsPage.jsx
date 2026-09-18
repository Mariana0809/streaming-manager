import { useMemo, useState } from 'react'
import { useAccounts } from '../hooks/useAccounts'
import { createAccount, updateAccount, deleteAccount } from '../services/accountsService'
import AccountForm from '../components/AccountForm'
import AccountCard from '../components/AccountCard'
import AccountTable from '../components/AccountTable'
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
import { IconAccounts, IconPlusCircle, IconSearch, IconDashboard, IconTable } from '../../../components/icons'

function getStoredView() {
  try {
    return localStorage.getItem('accounts-view') === 'table' ? 'table' : 'cards'
  } catch {
    return 'cards'
  }
}

function AccountsPage() {
  const confirm = useConfirm()
  const alert = useAlert()
  const { accounts, isLoading, error, refetch } = useAccounts()
  const [editingAccount, setEditingAccount] = useState(null)
  const [isPanelOpen, setIsPanelOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [togglingId, setTogglingId] = useState(null)
  const [actionError, setActionError] = useState(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [view, setViewState] = useState(getStoredView)

  function setView(next) {
    setViewState(next)
    try {
      localStorage.setItem('accounts-view', next)
    } catch {
      // localStorage puede fallar en modo privado del navegador; no es crítico
    }
  }

  function openCreatePanel() {
    setEditingAccount(null)
    setActionError(null)
    setIsPanelOpen(true)
  }

  function openEditPanel(account) {
    setEditingAccount(account)
    setActionError(null)
    setIsPanelOpen(true)
  }

  function closePanel() {
    setIsPanelOpen(false)
    setActionError(null)
  }

  async function handleSubmit(accountData) {
    setIsSubmitting(true)
    setActionError(null)
    try {
      if (editingAccount) {
        await updateAccount(editingAccount.id, accountData)
      } else {
        await createAccount(accountData)
      }
      await refetch()
      closePanel()
    } catch (err) {
      setActionError(err)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleDelete(account) {
    const confirmed = await confirm({
      title: 'Eliminar cuenta',
      message: `¿Eliminar la cuenta ${account.email}? Esta acción no se puede deshacer.`,
      confirmLabel: 'Eliminar',
      variant: 'danger',
    })
    if (!confirmed) return

    setDeletingId(account.id)
    try {
      await deleteAccount(account.id)
      await refetch()
    } catch (err) {
      await alert({ title: 'No se pudo eliminar', message: getFriendlyError(err) })
    } finally {
      setDeletingId(null)
    }
  }

  async function handleToggleActive(account) {
    const activating = !account.is_active

    const confirmed = await confirm({
      title: activating ? 'Activar cuenta' : 'Desactivar cuenta',
      message: activating
        ? `¿Activar la cuenta ${account.email}?`
        : `¿Desactivar la cuenta ${account.email}? Ya no va a estar disponible para nuevas suscripciones.`,
      confirmLabel: activating ? 'Activar' : 'Desactivar',
    })
    if (!confirmed) return

    setTogglingId(account.id)
    try {
      await updateAccount(account.id, { is_active: activating })
      await refetch()
    } catch (err) {
      await alert({ title: 'No se pudo actualizar', message: getFriendlyError(err) })
    } finally {
      setTogglingId(null)
    }
  }

  const filteredAccounts = useMemo(() => {
    const term = search.trim().toLowerCase()
    return accounts.filter((account) => {
      const matchesSearch = term
        ? [account.platforms?.name, account.email].some((value) => value?.toLowerCase().includes(term))
        : true
      const matchesStatus =
        statusFilter === 'all' ? true : statusFilter === 'active' ? account.is_active : !account.is_active
      return matchesSearch && matchesStatus
    })
  }, [accounts, search, statusFilter])

  if (isLoading) {
    return <PageLoader label="Cargando cuentas..." />
  }

  if (error) {
    return <ErrorState title="No fue posible cargar las cuentas" error={error} onRetry={refetch} />
  }

  return (
    <div>
      <PageHeader
        icon={IconAccounts}
        title="Cuentas"
        subtitle="Las cuentas de streaming que revende a sus clientes."
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button onClick={openCreatePanel}>
          <IconPlusCircle />
          Nueva cuenta
        </Button>
        <div className="sm:max-w-xs sm:flex-1">
          <IconInput
            icon={IconSearch}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar cuentas..."
          />
        </div>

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
            { value: 'active', label: 'Activas' },
            { value: 'inactive', label: 'Inactivas' },
          ]}
        />
      </div>

      {filteredAccounts.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400">
          {accounts.length === 0 ? 'Todavía no hay cuentas cargadas.' : 'Ninguna cuenta coincide con la búsqueda.'}
        </p>
      ) : (
        <>
          <p className="mb-3 text-sm text-gray-500 dark:text-gray-400">
            Mostrando {filteredAccounts.length} de {accounts.length} cuentas
          </p>
          {view === 'cards' ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredAccounts.map((account) => (
                <AccountCard
                  key={account.id}
                  account={account}
                  onEdit={openEditPanel}
                  onDelete={handleDelete}
                  onToggleActive={handleToggleActive}
                  isDeleting={deletingId === account.id}
                  isToggling={togglingId === account.id}
                />
              ))}
            </div>
          ) : (
            <AccountTable
              accounts={filteredAccounts}
              onEdit={openEditPanel}
              onDelete={handleDelete}
              onToggleActive={handleToggleActive}
              deletingId={deletingId}
              togglingId={togglingId}
            />
          )}
        </>
      )}

      <SidePanel
        isOpen={isPanelOpen}
        onClose={closePanel}
        title={editingAccount ? 'Editar cuenta' : 'Nueva cuenta'}
        description={
          editingAccount
            ? 'Actualice los datos de esta cuenta.'
            : 'Complete la información para registrar una nueva cuenta.'
        }
      >
        {isPanelOpen && (
          <>
            <ErrorBanner error={actionError} className="mb-4" />
            <AccountForm
              key={editingAccount?.id ?? 'create'}
              initialValues={editingAccount}
              submitLabel={editingAccount ? 'Guardar cambios' : 'Agregar cuenta'}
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

export default AccountsPage
