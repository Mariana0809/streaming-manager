import { useMemo, useState } from 'react'
import { useProviders } from '../hooks/useProviders'
import { useAccounts } from '../../accounts/hooks/useAccounts'
import { createProvider, updateProvider, deleteProvider } from '../services/providersService'
import ProviderForm from '../components/ProviderForm'
import ProviderCard from '../components/ProviderCard'
import PageHeader from '../../../components/PageHeader'
import Button from '../../../components/Button'
import IconInput from '../../../components/IconInput'
import SidePanel from '../../../components/SidePanel'
import { useConfirm, useAlert } from '../../../components/ConfirmProvider'
import { useToast } from '../../../components/ToastProvider'
import PageLoader from '../../../components/PageLoader'
import ErrorState from '../../../components/ErrorState'
import ErrorBanner from '../../../components/ErrorBanner'
import { getFriendlyError } from '../../../utils/errors'
import Toolbar from '../../../components/Toolbar'
import EmptyState from '../../../components/EmptyState'
import { IconTruck, IconPlusCircle, IconSearch } from '../../../components/icons'

function ProvidersPage() {
  const confirm = useConfirm()
  const alert = useAlert()
  const toast = useToast()
  const { providers, isLoading, error, refetch } = useProviders()
  const { accounts } = useAccounts()
  const [editingProvider, setEditingProvider] = useState(null)
  const [isPanelOpen, setIsPanelOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [deletingId, setDeletingId] = useState(null)
  const [search, setSearch] = useState('')

  function openCreatePanel() {
    setEditingProvider(null)
    setSubmitError(null)
    setIsPanelOpen(true)
  }

  function openEditPanel(provider) {
    setEditingProvider(provider)
    setSubmitError(null)
    setIsPanelOpen(true)
  }

  function closePanel() {
    setIsPanelOpen(false)
    setSubmitError(null)
  }

  async function handleSubmit(providerData) {
    setIsSubmitting(true)
    setSubmitError(null)
    try {
      if (editingProvider) {
        await updateProvider(editingProvider.id, providerData)
      } else {
        await createProvider(providerData)
      }
      toast.success(editingProvider ? 'Proveedor actualizado correctamente.' : 'Proveedor creado correctamente.')
      await refetch()
      closePanel()
    } catch (err) {
      setSubmitError(err)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleDelete(provider) {
    const confirmed = await confirm({
      title: 'Eliminar proveedor',
      message: `¿Eliminar a ${provider.name}? Esta acción no se puede deshacer.`,
      confirmLabel: 'Eliminar',
      variant: 'danger',
    })
    if (!confirmed) return

    setDeletingId(provider.id)
    try {
      await deleteProvider(provider.id)
      await refetch()
      toast.success('Proveedor eliminado correctamente.')
    } catch (err) {
      await alert({ title: 'No se pudo eliminar', message: getFriendlyError(err) })
    } finally {
      setDeletingId(null)
    }
  }

  const accountCounts = useMemo(() => {
    const counts = new Map()
    for (const account of accounts) {
      if (account.provider_id) counts.set(account.provider_id, (counts.get(account.provider_id) ?? 0) + 1)
    }
    return counts
  }, [accounts])

  const filteredProviders = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return providers
    return providers.filter((provider) =>
      [provider.name, provider.contact].some((value) => value?.toLowerCase().includes(term))
    )
  }, [providers, search])

  if (isLoading) {
    return <PageLoader label="Cargando proveedores..." />
  }

  if (error) {
    return <ErrorState title="No fue posible cargar los proveedores" error={error} onRetry={refetch} />
  }

  return (
    <div>
      <PageHeader
        icon={IconTruck}
        title="Proveedores"
        actions={
          <Button onClick={openCreatePanel}>
            <IconPlusCircle />
            Nuevo proveedor
          </Button>
        }
      />

      <Toolbar>
        <div className="min-w-48 flex-1">
          <IconInput
            icon={IconSearch}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar proveedores..."
          />
        </div>
      </Toolbar>

      {filteredProviders.length === 0 ? (
        providers.length === 0 ? (
          <EmptyState icon={IconTruck} title="Sin proveedores" message="Agregue su primer proveedor para empezar." />
        ) : (
          <EmptyState title="Sin resultados" message="Pruebe con otro nombre o limpie la búsqueda." />
        )
      ) : (
        <>
          {filteredProviders.length !== providers.length && (
            <p className="mb-3 text-sm text-gray-500 dark:text-gray-400">
              Mostrando {filteredProviders.length} de {providers.length} proveedores
            </p>
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProviders.map((provider) => (
              <ProviderCard
                key={provider.id}
                provider={provider}
                accountCount={accountCounts.get(provider.id) ?? 0}
                onEdit={openEditPanel}
                onDelete={handleDelete}
                isDeleting={deletingId === provider.id}
              />
            ))}
          </div>
        </>
      )}

      <SidePanel
        isOpen={isPanelOpen}
        onClose={closePanel}
        title={editingProvider ? 'Editar proveedor' : 'Nuevo proveedor'}
      >
        {isPanelOpen && (
          <>
            <ErrorBanner error={submitError} className="mb-4" />
            <ProviderForm
              key={editingProvider?.id ?? 'create'}
              initialValues={editingProvider}
              submitLabel={editingProvider ? 'Guardar cambios' : 'Agregar proveedor'}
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

export default ProvidersPage
