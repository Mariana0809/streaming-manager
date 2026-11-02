import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { usePlatform } from '../hooks/usePlatform'
import { updatePlatform, deletePlatform } from '../services/platformsService'
import PlatformForm from '../components/PlatformForm'
import BackLink from '../../../components/BackLink'
import Card from '../../../components/Card'
import Button from '../../../components/Button'
import PlatformIcon from '../../../components/PlatformIcon'
import SidePanel from '../../../components/SidePanel'
import Stat from '../../../components/Stat'
import { useConfirm, useAlert } from '../../../components/ConfirmProvider'
import { useToast } from '../../../components/ToastProvider'
import PageLoader from '../../../components/PageLoader'
import ErrorState from '../../../components/ErrorState'
import ErrorBanner from '../../../components/ErrorBanner'
import { getFriendlyError } from '../../../utils/errors'
import Spinner from '../../../components/Spinner'
import { IconPencil, IconTrash, IconDollar } from '../../../components/icons'

function PlatformDetailPage() {
  const confirm = useConfirm()
  const alert = useAlert()
  const toast = useToast()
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
      toast.success('Plataforma actualizada correctamente.')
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
      toast.success('Plataforma eliminada correctamente.')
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
      <BackLink to="/plataformas">Volver a Plataformas</BackLink>

      <div className="flex flex-col gap-4">
        <Card className="flex flex-col gap-5 p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-4">
              <PlatformIcon name={platform.name} iconUrl={platform.icon_url} />
              <h1 className="truncate text-2xl font-bold text-gray-900 dark:text-gray-50">{platform.name}</h1>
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
            <Stat icon={IconDollar} tone="violet" label="Precio de venta">
              ${platform.sale_price}
            </Stat>
          </div>
        </Card>

        {!isEditing && <ErrorBanner error={actionError} />}
      </div>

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
