import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useClient } from '../hooks/useClient'
import { updateClient, deleteClient } from '../services/clientsService'
import ClientForm from '../components/ClientForm'
import BackLink from '../../../components/BackLink'
import Card from '../../../components/Card'
import Button from '../../../components/Button'
import SidePanel from '../../../components/SidePanel'
import Stat from '../../../components/Stat'
import { useConfirm, useAlert } from '../../../components/ConfirmProvider'
import { useToast } from '../../../components/ToastProvider'
import PageLoader from '../../../components/PageLoader'
import ErrorState from '../../../components/ErrorState'
import ErrorBanner from '../../../components/ErrorBanner'
import { getFriendlyError } from '../../../utils/errors'
import Spinner from '../../../components/Spinner'
import { IconPhone, IconPencil, IconTrash } from '../../../components/icons'
import { colorFromString } from '../../../utils/colorFromString'
import { getInitials } from '../../../utils/getInitials'

function ClientDetailPage() {
  const confirm = useConfirm()
  const alert = useAlert()
  const toast = useToast()
  const { id } = useParams()
  const navigate = useNavigate()
  const { client, isLoading, error, refetch } = useClient(id)
  const [isEditing, setIsEditing] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [actionError, setActionError] = useState(null)

  function closePanel() {
    setIsEditing(false)
    setActionError(null)
  }

  async function handleUpdate(clientData) {
    setIsSubmitting(true)
    setActionError(null)
    try {
      await updateClient(id, clientData)
      await refetch()
      toast.success('Cliente actualizado correctamente.')
      closePanel()
    } catch (err) {
      setActionError(err)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleDelete() {
    const confirmed = await confirm({
      title: 'Eliminar cliente',
      message: `¿Eliminar a ${client.name}? Esta acción no se puede deshacer.`,
      confirmLabel: 'Eliminar',
      variant: 'danger',
    })
    if (!confirmed) return

    setIsDeleting(true)
    try {
      await deleteClient(id)
      toast.success('Cliente eliminado correctamente.')
      navigate('/clientes')
    } catch (err) {
      await alert({ title: 'No se pudo eliminar', message: getFriendlyError(err) })
      setIsDeleting(false)
    }
  }

  if (isLoading) {
    return <PageLoader label="Cargando cliente..." />
  }

  if (error) {
    return <ErrorState title="No fue posible cargar el cliente" error={error} onRetry={refetch} />
  }

  const { bg, text } = colorFromString(client.name)

  return (
    <div>
      <BackLink to="/clientes">Volver a Clientes</BackLink>

      <Card className="flex flex-col gap-5 p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <span
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-base font-bold ${bg} ${text}`}
            >
              {getInitials(client.name)}
            </span>
            <h1 className="truncate text-2xl font-bold text-gray-900 dark:text-gray-50">{client.name}</h1>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => setIsEditing(true)}>
              <IconPencil />
              Editar
            </Button>
            <Button variant="outline-danger" onClick={handleDelete} disabled={isDeleting}>
              {isDeleting ? <Spinner /> : <IconTrash />}
              Eliminar
            </Button>
          </div>
        </div>

        <div className="rounded-xl bg-violet-50/70 p-4 ring-1 ring-violet-100 dark:bg-violet-500/5 dark:ring-violet-500/15">
          <Stat icon={IconPhone} tone="violet" label="Teléfono">
            {client.phone ?? 'sin datos'}
          </Stat>
        </div>
      </Card>

      <SidePanel
        isOpen={isEditing}
        onClose={closePanel}
        title="Editar cliente"
        description="Actualice la información de este cliente."
      >
        {isEditing && (
          <>
            <ErrorBanner error={actionError} className="mb-4" />
            <ClientForm
              initialValues={client}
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

export default ClientDetailPage
