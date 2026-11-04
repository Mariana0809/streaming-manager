import { Link } from 'react-router-dom'
import Card from '../../../components/Card'
import Badge from '../../../components/Badge'
import Button from '../../../components/Button'
import PlatformIcon from '../../../components/PlatformIcon'
import Spinner from '../../../components/Spinner'
import Stat from '../../../components/Stat'
import Occupancy from './Occupancy'
import { IconPencil, IconTrash, IconPower, IconDollar, IconTag } from '../../../components/icons'

function AccountCard({ account, occupancy, onEdit, onDelete, onToggleActive, isDeleting, isToggling }) {
  return (
    <Card className={`flex h-full flex-col gap-4 ${account.is_active ? '' : 'opacity-75'}`}>
      <div className="-mx-5 -mt-5 flex items-start justify-between gap-3 bg-linear-to-br from-violet-100 to-indigo-50 dark:from-violet-500/20 dark:to-indigo-500/5 p-4">
        <Link to={`/cuentas/${account.id}`} className="flex min-w-0 items-center gap-3">
          <PlatformIcon name={account.platforms?.name ?? '?'} iconUrl={account.platforms?.icon_url} />
          <div className="min-w-0">
            <p className="truncate font-bold text-gray-900 dark:text-white hover:underline">{account.platforms?.name}</p>
            <p className="truncate text-sm text-gray-500 dark:text-violet-200">{account.email}</p>
          </div>
        </Link>
        <Badge variant={account.is_active ? 'success' : 'neutral'} className="shrink-0">
          {account.is_active ? 'Activa' : 'Inactiva'}
        </Badge>
      </div>

      <div className="grid grid-cols-2 gap-3 rounded-xl bg-violet-50/70 p-3.5 ring-1 ring-violet-100 dark:bg-violet-500/5 dark:ring-violet-500/15">
        <Stat icon={IconDollar} tone="violet" label="Venta">
          ${account.platforms?.sale_price}
        </Stat>
        <Stat icon={IconTag} tone="gray" label="Costo por perfil">
          ${account.cost_price}
        </Stat>
      </div>

      <Occupancy occupancy={occupancy} />

      <div className="mt-auto flex justify-end gap-2 pt-1">
        <Button
          variant="icon"
          onClick={() => onToggleActive(account)}
          disabled={isToggling}
          tone={account.is_active ? 'warning' : 'success'}
          title={account.is_active ? 'Desactivar' : 'Activar'}
          aria-label={account.is_active ? `Desactivar cuenta ${account.email}` : `Activar cuenta ${account.email}`}
        >
          {isToggling ? <Spinner /> : <IconPower />}
        </Button>
        <Button
          variant="icon"
          onClick={() => onEdit(account)}
                    title="Editar"
          aria-label={`Editar cuenta ${account.email}`}
        >
          <IconPencil />
        </Button>
        <Button
          variant="icon"
          onClick={() => onDelete(account)}
          disabled={isDeleting}
          tone="danger"
          title="Eliminar"
          aria-label={`Eliminar cuenta ${account.email}`}
        >
          {isDeleting ? <Spinner /> : <IconTrash />}
        </Button>
      </div>
    </Card>
  )
}

export default AccountCard
