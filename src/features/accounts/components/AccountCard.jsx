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
      <div className="flex items-start justify-between gap-3">
        <Link to={`/cuentas/${account.id}`} className="flex min-w-0 items-center gap-3">
          <PlatformIcon name={account.platforms?.name ?? '?'} iconUrl={account.platforms?.icon_url} />
          <div className="min-w-0">
            <p className="truncate font-semibold text-gray-900 hover:text-violet-600 dark:text-gray-50 dark:hover:text-violet-400">
              {account.platforms?.name}
            </p>
            <p className="truncate text-sm text-gray-500 dark:text-gray-400">{account.email}</p>
          </div>
        </Link>
        <Badge variant={account.is_active ? 'success' : 'neutral'} className="shrink-0">
          {account.is_active ? 'Activa' : 'Inactiva'}
        </Badge>
      </div>

      <div className="grid grid-cols-2 gap-3 rounded-lg bg-gray-50 p-3 dark:bg-gray-800">
        <Stat icon={IconDollar} tone="violet" label="Venta">
          ${account.platforms?.sale_price}
        </Stat>
        <Stat icon={IconTag} tone="gray" label="Costo">
          ${account.cost_price}
        </Stat>
      </div>

      <Occupancy occupancy={occupancy} />

      <div className="mt-auto flex justify-end gap-1 border-t border-gray-100 pt-3 dark:border-gray-800">
        <Button
          variant="ghost"
          onClick={() => onToggleActive(account)}
          disabled={isToggling}
          className={`!px-2 ${account.is_active ? 'text-amber-600 hover:text-amber-700' : 'text-emerald-600 hover:text-emerald-700'}`}
          title={account.is_active ? 'Desactivar' : 'Activar'}
          aria-label={account.is_active ? `Desactivar cuenta ${account.email}` : `Activar cuenta ${account.email}`}
        >
          {isToggling ? <Spinner /> : <IconPower />}
        </Button>
        <Button
          variant="ghost"
          onClick={() => onEdit(account)}
          className="!px-2"
          title="Editar"
          aria-label={`Editar cuenta ${account.email}`}
        >
          <IconPencil />
        </Button>
        <Button
          variant="ghost"
          onClick={() => onDelete(account)}
          disabled={isDeleting}
          className="!px-2 text-red-600 hover:text-red-700"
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
