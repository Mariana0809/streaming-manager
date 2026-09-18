import { Link } from 'react-router-dom'
import Card from '../../../components/Card'
import Badge from '../../../components/Badge'
import Button from '../../../components/Button'
import PlatformIcon from '../../../components/PlatformIcon'
import Spinner from '../../../components/Spinner'
import { IconPencil, IconTrash, IconPower } from '../../../components/icons'

function AccountCard({ account, onEdit, onDelete, onToggleActive, isDeleting, isToggling }) {
  return (
    <Card className="flex flex-col gap-3 p-5">
      <div className="flex items-center gap-4">
        <Link to={`/cuentas/${account.id}`} className="flex min-w-0 flex-1 items-center gap-3">
          <PlatformIcon name={account.platforms?.name ?? '?'} iconUrl={account.platforms?.icon_url} />
          <div className="min-w-0">
            <p className="truncate font-semibold text-gray-900 hover:text-violet-600 dark:text-gray-100 dark:hover:text-violet-400">
              {account.platforms?.name}
            </p>
            <p className="truncate text-sm text-gray-500 dark:text-gray-400">{account.email}</p>
            <Badge variant={account.is_active ? 'success' : 'neutral'} className="mt-1">
              {account.is_active ? 'Activa' : 'Inactiva'}
            </Badge>
          </div>
        </Link>

        <div className="h-12 w-px shrink-0 bg-gray-200 dark:bg-gray-700" aria-hidden="true" />

        <div className="flex shrink-0 gap-5">
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Venta</p>
            <p className="text-lg font-bold text-gray-900 dark:text-gray-50">${account.platforms?.sale_price}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Costo</p>
            <p className="text-lg font-bold text-gray-900 dark:text-gray-50">${account.cost_price}</p>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-2 border-t border-gray-100 pt-3 dark:border-gray-800">
        <Button
          variant="ghost"
          onClick={() => onToggleActive(account)}
          disabled={isToggling}
          className={`!px-2 ${account.is_active ? 'text-amber-600 hover:text-amber-700' : 'text-emerald-600 hover:text-emerald-700'}`}
          aria-label={account.is_active ? `Desactivar cuenta ${account.email}` : `Activar cuenta ${account.email}`}
        >
          {isToggling ? <Spinner /> : <IconPower />}
        </Button>
        <Button
          variant="ghost"
          onClick={() => onEdit(account)}
          className="!px-2"
          aria-label={`Editar cuenta ${account.email}`}
        >
          <IconPencil />
        </Button>
        <Button
          variant="outline-danger"
          onClick={() => onDelete(account)}
          disabled={isDeleting}
          className="!px-2"
          aria-label={`Eliminar cuenta ${account.email}`}
        >
          {isDeleting ? <Spinner /> : <IconTrash />}
        </Button>
      </div>
    </Card>
  )
}

export default AccountCard
