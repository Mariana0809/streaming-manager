import { useNavigate } from 'react-router-dom'
import Badge from '../../../components/Badge'
import Button from '../../../components/Button'
import DataTable, { DataRow } from '../../../components/DataTable'
import PlatformIcon from '../../../components/PlatformIcon'
import Occupancy from './Occupancy'
import Spinner from '../../../components/Spinner'
import { IconPencil, IconTrash, IconPower } from '../../../components/icons'
import { useSort } from '../../../utils/useSort'

const HEADERS = [
  { label: 'Cuenta', sortKey: 'platform' },
  { label: 'Estado', sortKey: 'status' },
  { label: 'Perfiles', sortKey: 'profiles' },
  { label: 'Venta', sortKey: 'salePrice' },
  { label: 'Costo por perfil', sortKey: 'cost' },
]
const SORT_GETTERS = {
  platform: (account) => account.platforms?.name,
  status: (account) => Number(account.is_active),
  profiles: (account) => Number(account.max_profiles),
  salePrice: (account) => Number(account.platforms?.sale_price),
  cost: (account) => Number(account.cost_price),
}

function AccountTable({ accounts, occupancy, onEdit, onDelete, onToggleActive, deletingId, togglingId }) {
  const navigate = useNavigate()
  const { sortedRows, sort, toggleSort } = useSort(accounts, SORT_GETTERS)

  return (
    <DataTable headers={HEADERS} sort={sort} onSort={toggleSort}>
      {sortedRows.map((account) => (
        <DataRow
          key={account.id}
          onClick={() => navigate(`/cuentas/${account.id}`)}
          className={account.is_active ? '' : 'opacity-75'}
        >
          <td className="px-5 py-4">
            <div className="flex min-w-0 items-center gap-3">
              <PlatformIcon name={account.platforms?.name ?? '?'} iconUrl={account.platforms?.icon_url} size="sm" />
              <div className="min-w-0">
                <p className="truncate font-semibold text-gray-900 dark:text-gray-50">{account.platforms?.name}</p>
                <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                  {account.email}
                  {account.providers?.name && ` · ${account.providers.name}`}
                </p>
              </div>
            </div>
          </td>
          <td className="px-5 py-4">
            <Badge variant={account.is_active ? 'success' : 'neutral'}>
              {account.is_active ? 'Activa' : 'Inactiva'}
            </Badge>
          </td>
          <td className="w-px whitespace-nowrap px-5 py-4">
            <Occupancy occupancy={occupancy.get(account.id)} showLabel={false} />
          </td>
          <td className="px-5 py-4 font-bold text-gray-900 dark:text-gray-50">${account.platforms?.sale_price}</td>
          <td className="px-5 py-4 font-medium text-gray-600 dark:text-gray-300">${account.cost_price}</td>
          <td className="px-5 py-4" onClick={(event) => event.stopPropagation()}>
            <div className="flex justify-center gap-1.5">
              <Button
                variant="icon"
                onClick={() => onToggleActive(account)}
                disabled={togglingId === account.id}
                tone={account.is_active ? 'warning' : 'success'}
                title={account.is_active ? 'Desactivar' : 'Activar'}
                aria-label={account.is_active ? `Desactivar cuenta ${account.email}` : `Activar cuenta ${account.email}`}
              >
                {togglingId === account.id ? <Spinner /> : <IconPower />}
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
                disabled={deletingId === account.id}
                tone="danger"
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
