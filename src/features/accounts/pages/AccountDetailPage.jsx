import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAccount } from '../hooks/useAccount'
import { updateAccount, deleteAccount } from '../services/accountsService'
import { useSubscriptions } from '../../subscriptions/hooks/useSubscriptions'
import AccountForm from '../components/AccountForm'
import BackLink from '../../../components/BackLink'
import Card from '../../../components/Card'
import Badge from '../../../components/Badge'
import Button from '../../../components/Button'
import PlatformIcon from '../../../components/PlatformIcon'
import SidePanel from '../../../components/SidePanel'
import Stat from '../../../components/Stat'
import SectionTitle from '../../../components/SectionTitle'
import { useConfirm, useAlert } from '../../../components/ConfirmProvider'
import { useToast } from '../../../components/ToastProvider'
import PageLoader from '../../../components/PageLoader'
import ErrorState from '../../../components/ErrorState'
import ErrorBanner from '../../../components/ErrorBanner'
import { getFriendlyError } from '../../../utils/errors'
import Spinner from '../../../components/Spinner'
import {
  IconPencil,
  IconTrash,
  IconPower,
  IconDollar,
  IconTag,
  IconLayers,
  IconLock,
  IconSubscriptions,
} from '../../../components/icons'
import { daysUntil, formatDaysUntil, daysUntilVariant } from '../../../utils/dateMath'
import { PROFILES_PER_ACCOUNT } from '../utils/profileLimit'

function AccountDetailPage() {
  const confirm = useConfirm()
  const alert = useAlert()
  const toast = useToast()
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
      toast.success('Cuenta actualizada correctamente.')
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
      toast.success('Cuenta eliminada correctamente.')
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
      toast.success(activating ? 'Cuenta activada correctamente.' : 'Cuenta desactivada correctamente.')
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
      <BackLink to="/cuentas">Volver a Cuentas</BackLink>

      <div className="flex flex-col gap-4">
        <Card className="flex flex-col gap-5 p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-4">
              <PlatformIcon name={account.platforms?.name ?? '?'} iconUrl={account.platforms?.icon_url} />
              <div className="min-w-0">
                <h1 className="truncate text-2xl font-bold text-gray-900 dark:text-gray-50">
                  {account.platforms?.name}
                </h1>
                <p className="truncate text-sm text-gray-500 dark:text-gray-400">{account.email}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Badge variant={account.is_active ? 'success' : 'neutral'}>
                    {account.is_active ? 'Activa' : 'Inactiva'}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                onClick={handleToggleActive}
                disabled={isToggling}
                className={account.is_active ? 'text-amber-600' : 'text-emerald-600'}
              >
                {isToggling ? <Spinner /> : <IconPower />}
                {account.is_active ? 'Desactivar' : 'Activar'}
              </Button>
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

          <div className="grid gap-3 rounded-xl bg-violet-50/70 p-4 ring-1 ring-violet-100 dark:bg-violet-500/5 dark:ring-violet-500/15 sm:grid-cols-3">
            <Stat icon={IconDollar} tone="violet" label="Precio de venta">
              ${account.platforms?.sale_price}
            </Stat>
            <Stat icon={IconTag} tone="gray" label="Costo">
              ${account.cost_price}
            </Stat>
            <Stat icon={IconLayers} tone="gray" label="Perfiles">
              {PROFILES_PER_ACCOUNT}
            </Stat>
          </div>
        </Card>

        {!isEditing && <ErrorBanner error={actionError} />}

        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="p-5">
            <SectionTitle icon={IconLock}>Datos de acceso</SectionTitle>
            <Stat
              icon={IconLock}
              tone="violet"
              label="Contraseña"
              valueClassName="break-all font-mono text-gray-900 dark:text-gray-50"
            >
              {account.password ?? 'sin datos'}
            </Stat>
          </Card>

          <Card className="p-5">
            <SectionTitle icon={IconSubscriptions}>Suscripciones asociadas</SectionTitle>
            {accountSubscriptions.length === 0 ? (
              <p className="text-sm text-gray-500 dark:text-gray-400">Ninguna suscripción usa esta cuenta todavía.</p>
            ) : (
              <ul className="space-y-2">
                {accountSubscriptions.map((sub) => (
                  <li key={sub.id}>
                    <Link
                      to={`/suscripciones/${sub.id}`}
                      className="flex items-center justify-between gap-3 rounded-xl bg-violet-50/70 p-3 ring-1 ring-violet-100 dark:bg-violet-500/5 dark:ring-violet-500/15 text-sm transition hover:bg-violet-100/70 dark:hover:bg-violet-500/10"
                    >
                      <span className="font-semibold text-gray-800 dark:text-gray-100">{sub.clients?.name}</span>
                      <Badge variant={daysUntilVariant(daysUntil(sub.end_date))}>
                        {formatDaysUntil(daysUntil(sub.end_date))}
                      </Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>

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
