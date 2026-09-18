import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAccount } from '../hooks/useAccount'
import { updateAccount, deleteAccount } from '../services/accountsService'
import AccountForm from '../components/AccountForm'
import Card from '../../../components/Card'
import Badge from '../../../components/Badge'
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

function AccountDetailPage() {
  const confirm = useConfirm()
  const alert = useAlert()
  const { id } = useParams()
  const navigate = useNavigate()
  const { account, isLoading, error, refetch } = useAccount(id)
  const [isEditing, setIsEditing] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [actionError, setActionError] = useState(null)

  function closePanel() {
    setIsEditing(false)
    setActionError(null)
  }

  async function handleUpdate(accountData) {
    setIsSubmitting(true)
    setActionError(null)
    try {
      await updateAccount(id, accountData)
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
      title: 'Eliminar cuenta',
      message: `¿Eliminar la cuenta ${account.email}? Esta acción no se puede deshacer.`,
      confirmLabel: 'Eliminar',
      variant: 'danger',
    })
    if (!confirmed) return

    setIsDeleting(true)
    try {
      await deleteAccount(id)
      navigate('/cuentas')
    } catch (err) {
      await alert({ title: 'No se pudo eliminar', message: getFriendlyError(err) })
      setIsDeleting(false)
    }
  }

  if (isLoading) {
    return <PageLoader label="Cargando cuenta..." />
  }

  if (error) {
    return <ErrorState title="No fue posible cargar la cuenta" error={error} onRetry={refetch} />
  }

  return (
    <div>
      <Card className="max-w-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <PlatformIcon name={account.platforms?.name ?? '?'} iconUrl={account.platforms?.icon_url} />
            <div>
              <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100">{account.platforms?.name}</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">{account.email}</p>
            </div>
          </div>
          <Badge variant={account.is_active ? 'success' : 'neutral'} className="shrink-0">
            {account.is_active ? 'Activa' : 'Inactiva'}
          </Badge>
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-gray-500 dark:text-gray-400">Contraseña</dt>
            <dd className="font-medium text-gray-800 dark:text-gray-100">{account.password ?? 'sin datos'}</dd>
          </div>
          <div>
            <dt className="text-gray-500 dark:text-gray-400">Máx. perfiles</dt>
            <dd className="font-medium text-gray-800 dark:text-gray-100">{account.max_profiles}</dd>
          </div>
          <div>
            <dt className="text-gray-500 dark:text-gray-400">Precio venta</dt>
            <dd className="font-medium text-gray-800 dark:text-gray-100">${account.platforms?.sale_price}</dd>
          </div>
          <div>
            <dt className="text-gray-500 dark:text-gray-400">Costo</dt>
            <dd className="font-medium text-gray-800 dark:text-gray-100">${account.cost_price}</dd>
          </div>
        </dl>

        {!isEditing && <ErrorBanner error={actionError} className="mt-4" />}

        <div className="mt-6 flex gap-3 border-t border-gray-100 pt-4 dark:border-gray-800">
          <Button
            variant="ghost"
            onClick={() => setIsEditing(true)}
            className="!px-2"
            aria-label="Editar cuenta"
          >
            <IconPencil />
          </Button>
          <Button
            variant="outline-danger"
            onClick={handleDelete}
            disabled={isDeleting}
            className="!px-2"
            aria-label="Eliminar cuenta"
          >
            {isDeleting ? <Spinner /> : <IconTrash />}
          </Button>
        </div>
      </Card>

      <SidePanel
        isOpen={isEditing}
        onClose={closePanel}
        title="Editar cuenta"
        description="Actualice los datos de esta cuenta."
      >
        {isEditing && (
          <>
            <ErrorBanner error={actionError} className="mb-4" />
            <AccountForm
              initialValues={account}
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

export default AccountDetailPage
