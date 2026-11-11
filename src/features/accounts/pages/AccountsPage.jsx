import FadeIn from '../../../components/FadeIn'
import { useMemo, useState } from 'react'
import { useAccounts } from '../hooks/useAccounts'
import { useSubscriptions } from '../../subscriptions/hooks/useSubscriptions'
import { createAccount, updateAccount, deleteAccount } from '../services/accountsService'
import { getAccountOccupancy } from '../utils/accountOccupancy'
import AccountForm from '../components/AccountForm'
import AccountCard from '../components/AccountCard'
import AccountTable from '../components/AccountTable'
import Button from '../../../components/Button'
import IconInput from '../../../components/IconInput'
import FilterChips from '../../../components/FilterChips'
import SidePanel from '../../../components/SidePanel'
import PageHeader from '../../../components/PageHeader'
import { useConfirm, useAlert } from '../../../components/ConfirmProvider'
import { useUndoDelete } from '../../../components/UndoProvider'
import { useToast } from '../../../components/ToastProvider'
import PageLoader from '../../../components/PageLoader'
import ErrorState from '../../../components/ErrorState'
import ErrorBanner from '../../../components/ErrorBanner'
import { getFriendlyError } from '../../../utils/errors'
import Toolbar from '../../../components/Toolbar'
import EmptyState from '../../../components/EmptyState'
import ViewToggle from '../../../components/ViewToggle'
import { IconAccounts, IconPlusCircle, IconSearch } from '../../../components/icons'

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
  const { scheduleDelete, isPending } = useUndoDelete()
  const toast = useToast()
  const { accounts: allAccounts, isLoading: isLoadingAccounts, error: accountsError, refetch } = useAccounts()
  const accounts = useMemo(() => allAccounts.filter((account) => !isPending(account.id)), [allAccounts, isPending])
  const {
    subscriptions,
    isLoading: isLoadingSubscriptions,
    error: subscriptionsError,
    refetch: refetchSubscriptions,
  } = useSubscriptions()
  const [editingAccount, setEditingAccount] = useState(null)
  const [isPanelOpen, setIsPanelOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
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
      toast.success(editingAccount ? 'Cuenta actualizada correctamente.' : 'Cuenta creada correctamente.')
      await refetch()
      closePanel()
    } catch (err) {
      setActionError(err)
    } finally {
      setIsSubmitting(false)
    }
  }

  // Se oculta al instante y se borra pasados unos segundos, con la opción de deshacer.
  function handleDelete(account) {
    scheduleDelete({
      id: account.id,
      message: `Se eliminó la cuenta ${account.email}.`,
      commit: () => deleteAccount(account.id),
      onDone: refetch,
    })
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
      toast.success(activating ? 'Cuenta activada correctamente.' : 'Cuenta desactivada correctamente.')
    } catch (err) {
      await alert({ title: 'No se pudo actualizar', message: getFriendlyError(err) })
    } finally {
      setTogglingId(null)
    }
  }

  const occupancy = useMemo(() => getAccountOccupancy(accounts, subscriptions), [accounts, subscriptions])

  const filteredAccounts = useMemo(() => {
    const term = search.trim().toLowerCase()
    const filtered = accounts.filter((account) => {
      const matchesSearch = term
        ? [account.platforms?.name, account.email].some((value) => value?.toLowerCase().includes(term))
        : true
      // "Con cupo": una cuenta inactiva no se ofrece, aunque tenga perfiles libres.
      const matchesStatus =
        statusFilter === 'all'
          ? true
          : statusFilter === 'active'
            ? account.is_active
            : statusFilter === 'free'
              ? account.is_active && (occupancy.get(account.id)?.free ?? 0) > 0
              : !account.is_active
      return matchesSearch && matchesStatus
    })

    // Las activas primero y las inactivas al final. sort es estable: dentro de
    // cada grupo se conserva el orden con el que vienen de la base.
    return filtered.sort((a, b) => Number(b.is_active) - Number(a.is_active))
  }, [accounts, search, statusFilter, occupancy])

  const isLoading = isLoadingAccounts || isLoadingSubscriptions
  const error = accountsError || subscriptionsError

  // La página junta dos consultas (cuentas y suscripciones), así que el reintento las repite.
  function retry() {
    return Promise.all([refetch(), refetchSubscriptions()])
  }

  if (isLoading) {
    return <PageLoader label="Cargando cuentas..." />
  }

  if (error) {
    return <ErrorState title="No fue posible cargar las cuentas" error={error} onRetry={retry} />
  }

  return (
    <div>
      <PageHeader
        icon={IconAccounts}
        title="Cuentas"
        subtitle="Las cuentas de streaming que revende a sus clientes."
        actions={
          <Button onClick={openCreatePanel}>
            <IconPlusCircle />
            Nueva cuenta
          </Button>
        }
      />

      <Toolbar>
        <div className="min-w-48 flex-1">
          <IconInput
            icon={IconSearch}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar cuentas..."
          />
        </div>
        <FilterChips
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { value: 'all', label: 'Todas' },
            { value: 'free', label: 'Con cupo' },
            { value: 'active', label: 'Activas' },
            { value: 'inactive', label: 'Inactivas' },
          ]}
        />
        <ViewToggle value={view} onChange={setView} />
      </Toolbar>

      {filteredAccounts.length === 0 ? (
        accounts.length === 0 ? (
          <EmptyState
            icon={IconAccounts}
            title="Sin cuentas"
            message="Agregue su primera cuenta para empezar."
            action={{ label: 'Agregar cuenta', onClick: openCreatePanel }}
          />
        ) : (
          <EmptyState title="Sin resultados" message="Pruebe con otro término o cambie el filtro." />
        )
      ) : (
        <>
          {filteredAccounts.length !== accounts.length && (
            <p className="mb-3 text-sm text-gray-500 dark:text-gray-400">
              Mostrando {filteredAccounts.length} de {accounts.length} cuentas
            </p>
          )}
          {view === 'cards' ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredAccounts.map((account, index) => (
                <FadeIn key={account.id} delay={Math.min(index, 8) * 40} className="h-full">
                  <AccountCard
                    account={account}
                    occupancy={occupancy.get(account.id)}
                    onEdit={openEditPanel}
                    onDelete={handleDelete}
                    onToggleActive={handleToggleActive}
                    isToggling={togglingId === account.id}
                  />
                </FadeIn>
              ))}
            </div>
          ) : (
            <AccountTable
              accounts={filteredAccounts}
              occupancy={occupancy}
              onEdit={openEditPanel}
              onDelete={handleDelete}
              onToggleActive={handleToggleActive}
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
