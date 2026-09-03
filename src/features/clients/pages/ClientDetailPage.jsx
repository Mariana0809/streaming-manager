import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useClient } from '../hooks/useClient'
import { updateClient, deleteClient } from '../services/clientsService'
import ClientForm from '../components/ClientForm'
import Card from '../../../components/Card'
import Button from '../../../components/Button'
import SidePanel from '../../../components/SidePanel'
import { useConfirm, useAlert } from '../../../components/ConfirmProvider'
import PageLoader from '../../../components/PageLoader'
import ErrorState from '../../../components/ErrorState'
import ErrorBanner from '../../../components/ErrorBanner'
import { getFriendlyError } from '../../../utils/errors'
import Spinner from '../../../components/Spinner'
import { IconPhone, IconMail, IconPencil, IconTrash } from '../../../components/icons'
import { colorFromString } from '../../../utils/colorFromString'
import { getInitials } from '../../../utils/getInitials'

function ClientDetailPage() {
  const confirm = useConfirm()
  const alert = useAlert()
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
      <Card className="max-w-md">
        <div className="flex items-center gap-3">
          <span
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-base font-bold ${bg} ${text}`}
          >
            {getInitials(client.name)}
          </span>
          <h1 className="text-xl font-bold text-gray-900">{client.name}</h1>
        </div>

        <div className="mt-4 space-y-2 border-t border-gray-100 pt-4 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md ${bg} ${text}`}>
              <IconPhone className="h-3.5 w-3.5" />
            </span>
            {client.phone ?? 'sin datos'}
          </div>
          <div className="flex items-center gap-2">
            <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md ${bg} ${text}`}>
              <IconMail className="h-3.5 w-3.5" />
            </span>
            {client.email ?? 'sin datos'}
          </div>
        </div>

        <div className="mt-6 flex gap-3 border-t border-gray-100 pt-4">
          <Button
            variant="ghost"
            onClick={() => setIsEditing(true)}
            className="!px-2"
            aria-label="Editar cliente"
          >
            <IconPencil />
          </Button>
          <Button
            variant="outline-danger"
            onClick={handleDelete}
            disabled={isDeleting}
            className="!px-2"
            aria-label="Eliminar cliente"
          >
            {isDeleting ? <Spinner /> : <IconTrash />}
          </Button>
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
