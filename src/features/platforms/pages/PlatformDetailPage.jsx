import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { usePlatform } from '../hooks/usePlatform'
import { updatePlatform, deletePlatform } from '../services/platformsService'
import PlatformForm from '../components/PlatformForm'
import Card from '../../../components/Card'
import Button from '../../../components/Button'
import PlatformIcon from '../../../components/PlatformIcon'
import SidePanel from '../../../components/SidePanel'
import { useConfirm, useAlert } from '../../../components/ConfirmProvider'
import PageLoader from '../../../components/PageLoader'
import ErrorState from '../../../components/ErrorState'
import ErrorBanner from '../../../components/ErrorBanner'
import { getFriendlyError } from '../../../utils/errors'
import Spinner from '../../../components/Spinner'
import { IconPencil, IconTrash } from '../../../components/icons'

function PlatformDetailPage() {
  const confirm = useConfirm()
  const alert = useAlert()
  const { id } = useParams()
  const navigate = useNavigate()
  const { platform, isLoading, error, refetch } = usePlatform(id)
  const [isEditing, setIsEditing] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [actionError, setActionError] = useState(null)

  function closePanel() {
    setIsEditing(false)
    setActionError(null)
  }

  async function handleUpdate(platformData) {
    setIsSubmitting(true)
    setActionError(null)
    try {
      await updatePlatform(id, platformData)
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
      title: 'Eliminar plataforma',
      message: `¿Eliminar la plataforma ${platform.name}? Esta acción no se puede deshacer.`,
      confirmLabel: 'Eliminar',
      variant: 'danger',
    })
    if (!confirmed) return

    setIsDeleting(true)
    try {
      await deletePlatform(id)
      navigate('/plataformas')
    } catch (err) {
      await alert({ title: 'No se pudo eliminar', message: getFriendlyError(err) })
      setIsDeleting(false)
    }
  }

  if (isLoading) {
    return <PageLoader label="Cargando plataforma..." />
  }

  if (error) {
    return <ErrorState title="No fue posible cargar la plataforma" error={error} onRetry={refetch} />
  }

  return (
    <div>
      <Link to="/plataformas" className="mb-4 inline-block text-sm text-violet-600 hover:underline">
        ← Volver a Plataformas
      </Link>

      <Card className="max-w-md">
        <div className="flex items-center gap-3">
          <PlatformIcon name={platform.name} iconUrl={platform.icon_url} />
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-50">{platform.name}</h1>
        </div>

        <div className="mt-4 border-t border-gray-100 pt-4 dark:border-gray-800">
          <p className="text-sm text-gray-500 dark:text-gray-400">Precio de venta</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-50">${platform.sale_price}</p>
        </div>

        {!isEditing && <ErrorBanner error={actionError} className="mt-4" />}

        <div className="mt-6 flex gap-3 border-t border-gray-100 pt-4 dark:border-gray-800">
          <Button
            variant="ghost"
            onClick={() => setIsEditing(true)}
            className="!px-2"
            aria-label="Editar plataforma"
          >
            <IconPencil />
          </Button>
          <Button
            variant="outline-danger"
            onClick={handleDelete}
            disabled={isDeleting}
            className="!px-2"
            aria-label="Eliminar plataforma"
          >
            {isDeleting ? <Spinner /> : <IconTrash />}
          </Button>
        </div>
      </Card>

      <SidePanel
        isOpen={isEditing}
        onClose={closePanel}
        title="Editar plataforma"
        description="Actualice el nombre o el ícono de esta plataforma."
      >
        {isEditing && (
          <>
            <ErrorBanner error={actionError} className="mb-4" />
            <PlatformForm
              initialValues={platform}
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

export default PlatformDetailPage
