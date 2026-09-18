import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAccount } from '../hooks/useAccount'
import { updateAccount, deleteAccount } from '../services/accountsService'
import { useSubscriptions } from '../../subscriptions/hooks/useSubscriptions'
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
import { IconPencil, IconTrash, IconPower } from '../../../components/icons'
import { daysUntil, formatDaysUntil, daysUntilVariant } from '../../../utils/dateMath'

function AccountDetailPage() {
  const confirm = useConfirm()
  const alert = useAlert()
  const { id } = useParams()
  const navigate = useNavigate()
  const { account, isLoading, error, refetch } = useAccount(id)
  const { subscriptions } = useSubscriptions()
  const accountSubscriptions = useMemo(
    () => subscriptions.filter((sub) => String(sub.account_id) === id),
    [subscriptions, id]
  )
  const [isEditing, setIsEditing] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isToggling, setIsToggling] = useState(false)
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

  async function handleToggleActive() {
    const activating = !account.is_active

    const confirmed = await confirm({
      title: activating ? 'Activar cuenta' : 'Desactivar cuenta',
      message: activating
        ? `¿Activar la cuenta ${account.email}?`
        : `¿Desactivar la cuenta ${account.email}? Ya no va a estar disponible para nuevas suscripciones.`,
      confirmLabel: activating ? 'Activar' : 'Desactivar',
    })
    if (!confirmed) return

    setIsToggling(true)
    try {
      await updateAccount(id, { is_active: activating })
      await refetch()
    } catch (err) {
      await alert({ title: 'No se pudo actualizar', message: getFriendlyError(err) })
    } finally {
      setIsToggling(false)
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
      <Link to="/cuentas" className="mb-4 inline-block text-sm text-violet-600 hover:underline">
        ← Volver a Cuentas
      </Link>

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

        <div className="mt-6 border-t border-gray-100 pt-4 dark:border-gray-800">
          <h2 className="mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">Suscripciones asociadas</h2>
          {accountSubscriptions.length === 0 ? (
            <p className="text-sm text-gray-500 dark:text-gray-400">Ninguna suscripción usa esta cuenta todavía.</p>
          ) : (
            <ul className="space-y-2">
              {accountSubscriptions.map((sub) => (
                <li key={sub.id}>
                  <Link
                    to={`/suscripciones/${sub.id}`}
                    className="flex items-center justify-between gap-3 rounded bg-gray-50 p-2 text-sm transition hover:bg-gray-100 dark:bg-gray-800 dark:hover:bg-gray-700"
                  >
                    <span className="font-medium text-gray-700 dark:text-gray-300">{sub.clients?.name}</span>
                    <Badge variant={daysUntilVariant(daysUntil(sub.end_date))}>
                      {formatDaysUntil(daysUntil(sub.end_date))}
                    </Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {!isEditing && <ErrorBanner error={actionError} className="mt-4" />}

        <div className="mt-6 flex gap-3 border-t border-gray-100 pt-4 dark:border-gray-800">
          <Button
            variant="ghost"
            onClick={handleToggleActive}
            disabled={isToggling}
            className={`!px-2 ${account.is_active ? 'text-amber-600 hover:text-amber-700' : 'text-emerald-600 hover:text-emerald-700'}`}
            aria-label={account.is_active ? 'Desactivar cuenta' : 'Activar cuenta'}
          >
            {isToggling ? <Spinner /> : <IconPower />}
          </Button>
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
