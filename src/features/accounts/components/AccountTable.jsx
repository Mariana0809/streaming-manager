import { useNavigate } from 'react-router-dom'
import Badge from '../../../components/Badge'
import Button from '../../../components/Button'
import DataTable, { DataRow } from '../../../components/DataTable'
import PlatformIcon from '../../../components/PlatformIcon'
import Occupancy from './Occupancy'
import Spinner from '../../../components/Spinner'
import { IconPencil, IconTrash, IconPower } from '../../../components/icons'

function AccountTable({ accounts, occupancy, onEdit, onDelete, onToggleActive, deletingId, togglingId }) {
  const navigate = useNavigate()

  return (
    <DataTable headers={['Cuenta', 'Estado', 'Perfiles', 'Venta', 'Costo']}>
      {accounts.map((account) => (
        <DataRow
          key={account.id}
          onClick={() => navigate(`/cuentas/${account.id}`)}
          className={account.is_active ? '' : 'opacity-75'}
        >
          <td className="px-4 py-3.5">
            <div className="flex min-w-0 items-center gap-3">
              <PlatformIcon name={account.platforms?.name ?? '?'} iconUrl={account.platforms?.icon_url} size="sm" />
              <div className="min-w-0">
                <p className="truncate font-semibold text-gray-900 dark:text-gray-50">{account.platforms?.name}</p>
                <p className="truncate text-xs text-gray-500 dark:text-gray-400">{account.email}</p>
              </div>
            </div>
          </td>
          <td className="px-4 py-3.5">
            <Badge variant={account.is_active ? 'success' : 'neutral'}>
              {account.is_active ? 'Activa' : 'Inactiva'}
            </Badge>
          </td>
          <td className="w-px whitespace-nowrap px-4 py-3.5">
            <Occupancy occupancy={occupancy.get(account.id)} showLabel={false} />
          </td>
          <td className="px-4 py-3.5 font-bold text-gray-900 dark:text-gray-50">${account.platforms?.sale_price}</td>
          <td className="px-4 py-3.5 font-medium text-gray-600 dark:text-gray-300">${account.cost_price}</td>
          <td className="px-4 py-3.5" onClick={(event) => event.stopPropagation()}>
            <div className="flex justify-center gap-1">
              <Button
                variant="ghost"
                onClick={() => onToggleActive(account)}
                disabled={togglingId === account.id}
                className={`!px-2 ${account.is_active ? 'text-amber-600 hover:text-amber-700' : 'text-emerald-600 hover:text-emerald-700'}`}
                title={account.is_active ? 'Desactivar' : 'Activar'}
                aria-label={account.is_active ? `Desactivar cuenta ${account.email}` : `Activar cuenta ${account.email}`}
              >
                {togglingId === account.id ? <Spinner /> : <IconPower />}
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
                disabled={deletingId === account.id}
                className="!px-2 text-red-600 hover:text-red-700"
                title="Eliminar"
                aria-label={`Eliminar cuenta ${account.email}`}
              >
                {deletingId === account.id ? <Spinner /> : <IconTrash />}
              </Button>
            </div>
          </td>
        </DataRow>
      ))}
    </DataTable>
  )
}

export default AccountTable
