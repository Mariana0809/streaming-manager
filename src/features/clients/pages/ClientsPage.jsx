import { useMemo, useState } from 'react'
import { useClients } from '../hooks/useClients'
import { createClient, updateClient, deleteClient } from '../services/clientsService'
import ClientForm from '../components/ClientForm'
import ClientCard from '../components/ClientCard'
import ClientTable from '../components/ClientTable'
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
import ViewToggle from '../../../components/ViewToggle'
import { IconUsers, IconPlusCircle, IconSearch } from '../../../components/icons'

function getStoredView() {
  try {
    return localStorage.getItem('clients-view') === 'table' ? 'table' : 'cards'
  } catch {
    return 'cards'
  }
}

function ClientsPage() {
  const confirm = useConfirm()
  const alert = useAlert()
  const toast = useToast()
  const { clients, isLoading, error, refetch } = useClients()
  const [editingClient, setEditingClient] = useState(null)
  const [isPanelOpen, setIsPanelOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [deletingId, setDeletingId] = useState(null)
  const [search, setSearch] = useState('')
  const [view, setViewState] = useState(getStoredView)

  function setView(next) {
    setViewState(next)
    try {
      localStorage.setItem('clients-view', next)
    } catch {
      // localStorage puede fallar en modo privado del navegador; no es crítico
    }
  }

  function openCreatePanel() {
    setEditingClient(null)
    setSubmitError(null)
    setIsPanelOpen(true)
  }

  function openEditPanel(client) {
    setEditingClient(client)
    setSubmitError(null)
    setIsPanelOpen(true)
  }

  function closePanel() {
    setIsPanelOpen(false)
    setSubmitError(null)
  }

  async function handleSubmit(clientData) {
    setIsSubmitting(true)
    setSubmitError(null)
    try {
      if (editingClient) {
        await updateClient(editingClient.id, clientData)
      } else {
        await createClient(clientData)
      }
      toast.success(editingClient ? 'Cliente actualizado correctamente.' : 'Cliente creado correctamente.')
      await refetch()
      closePanel()
    } catch (err) {
      setSubmitError(err)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleDelete(client) {
    const confirmed = await confirm({
      title: 'Eliminar cliente',
      message: `¿Eliminar a ${client.name}? Esta acción no se puede deshacer.`,
      confirmLabel: 'Eliminar',
      variant: 'danger',
    })
    if (!confirmed) return

    setDeletingId(client.id)
    try {
      await deleteClient(client.id)
      await refetch()
      toast.success('Cliente eliminado correctamente.')
    } catch (err) {
      await alert({ title: 'No se pudo eliminar', message: getFriendlyError(err) })
    } finally {
      setDeletingId(null)
    }
  }

  const filteredClients = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return clients
    return clients.filter((client) =>
      [client.name, client.phone].some((value) => value?.toLowerCase().includes(term))
    )
  }, [clients, search])

  if (isLoading) {
    return <PageLoader label="Cargando clientes..." />
  }

  if (error) {
    return <ErrorState title="No fue posible cargar los clientes" error={error} onRetry={refetch} />
  }

  return (
    <div>
      <PageHeader
        icon={IconUsers}
        title="Clientes"
        subtitle="Administre y organice la información de sus clientes."
        actions={
          <Button onClick={openCreatePanel}>
            <IconPlusCircle />
            Nuevo cliente
          </Button>
        }
      />

      <Toolbar>
        <div className="min-w-48 flex-1">
          <IconInput
            icon={IconSearch}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar clientes..."
          />
        </div>
        <ViewToggle value={view} onChange={setView} />
      </Toolbar>

      {filteredClients.length === 0 ? (
        clients.length === 0 ? (
          <EmptyState icon={IconUsers} title="Sin clientes" message="Agregue su primer cliente para empezar." />
        ) : (
          <EmptyState title="Sin resultados" message="Pruebe con otro nombre o limpie la búsqueda." />
        )
      ) : (
        <>
          {filteredClients.length !== clients.length && (
            <p className="mb-3 text-sm text-gray-500 dark:text-gray-400">
              Mostrando {filteredClients.length} de {clients.length} clientes
            </p>
          )}
          {view === 'cards' ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredClients.map((client) => (
                <ClientCard
                  key={client.id}
                  client={client}
                  onEdit={openEditPanel}
                  onDelete={handleDelete}
                  isDeleting={deletingId === client.id}
                />
              ))}
            </div>
          ) : (
            <ClientTable
              clients={filteredClients}
              onEdit={openEditPanel}
              onDelete={handleDelete}
              deletingId={deletingId}
            />
          )}
        </>
      )}

      <SidePanel
        isOpen={isPanelOpen}
        onClose={closePanel}
        title={editingClient ? 'Editar cliente' : 'Nuevo cliente'}
        description={
          editingClient
            ? 'Actualice la información de este cliente.'
            : 'Complete la información para registrar un nuevo cliente.'
        }
      >
        {isPanelOpen && (
          <>
            <ErrorBanner error={submitError} className="mb-4" />
            <ClientForm
              key={editingClient?.id ?? 'create'}
              initialValues={editingClient}
              submitLabel={editingClient ? 'Guardar cambios' : 'Agregar cliente'}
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

export default ClientsPage
