import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAccounts } from '../hooks/useAccounts'
import { createAccount, updateAccount, deleteAccount } from '../services/accountsService'
import AccountForm from '../components/AccountForm'
import Card from '../../../components/Card'
import Badge from '../../../components/Badge'
import PlatformIcon from '../../../components/PlatformIcon'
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
import Spinner from '../../../components/Spinner'
import { IconAccounts, IconPencil, IconTrash, IconPlusCircle, IconSearch } from '../../../components/icons'

function AccountsPage() {
  const confirm = useConfirm()
  const alert = useAlert()
  const { accounts, isLoading, error, refetch } = useAccounts()
  const [editingAccount, setEditingAccount] = useState(null)
  const [isPanelOpen, setIsPanelOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [actionError, setActionError] = useState(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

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
        <p className="text-gray-500">
          {accounts.length === 0 ? 'Todavía no hay cuentas cargadas.' : 'Ninguna cuenta coincide con la búsqueda.'}
        </p>
      ) : (
        <>
          <p className="mb-3 text-sm text-gray-500">
            Mostrando {filteredAccounts.length} de {accounts.length} cuentas
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredAccounts.map((account) => (
              <Card key={account.id} className="flex flex-col gap-3 p-5">
                <div className="flex items-center gap-4">
                  <Link to={`/cuentas/${account.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                    <PlatformIcon
                      name={account.platforms?.name ?? '?'}
                      iconUrl={account.platforms?.icon_url}
                    />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-gray-900 hover:text-violet-600">
                        {account.platforms?.name}
                      </p>
                      <p className="truncate text-sm text-gray-500">{account.email}</p>
                      <Badge variant={account.is_active ? 'success' : 'neutral'} className="mt-1">
                        {account.is_active ? 'Activa' : 'Inactiva'}
                      </Badge>
                    </div>
                  </Link>

                  <div className="h-12 w-px shrink-0 bg-gray-200" aria-hidden="true" />

                  <div className="flex shrink-0 gap-5">
                    <div>
                      <p className="text-xs text-gray-500">Venta</p>
                      <p className="text-lg font-bold text-gray-900">${account.platforms?.sale_price}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Costo</p>
                      <p className="text-lg font-bold text-gray-900">${account.cost_price}</p>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-2 border-t border-gray-100 pt-3">
                  <Button
                    variant="ghost"
                    onClick={() => openEditPanel(account)}
                    className="!px-2"
                    aria-label={`Editar cuenta ${account.email}`}
                  >
                    <IconPencil />
                  </Button>
                  <Button
                    variant="outline-danger"
                    onClick={() => handleDelete(account)}
                    disabled={deletingId === account.id}
                    className="!px-2"
                    aria-label={`Eliminar cuenta ${account.email}`}
                  >
                    {deletingId === account.id ? <Spinner /> : <IconTrash />}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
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
