import { useNavigate } from 'react-router-dom'
import Badge from '../../../components/Badge'
import Button from '../../../components/Button'
import PlatformIcon from '../../../components/PlatformIcon'
import Spinner from '../../../components/Spinner'
import { IconPencil, IconTrash, IconPower } from '../../../components/icons'

function AccountTable({ accounts, onEdit, onDelete, onToggleActive, deletingId, togglingId }) {
  const navigate = useNavigate()

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-gray-200 text-xs text-gray-500 dark:border-gray-800 dark:text-gray-400">
            <th className="px-4 py-3 font-medium">Cuenta</th>
            <th className="px-4 py-3 font-medium">Estado</th>
            <th className="px-4 py-3 font-medium">Venta</th>
            <th className="px-4 py-3 font-medium">Costo</th>
            <th className="px-4 py-3">
              <span className="sr-only">Acciones</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
          {accounts.map((account) => (
            <tr
              key={account.id}
              onClick={() => navigate(`/cuentas/${account.id}`)}
              className="cursor-pointer transition hover:bg-gray-50 dark:hover:bg-gray-800/60"
            >
              <td className="px-4 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <PlatformIcon name={account.platforms?.name ?? '?'} iconUrl={account.platforms?.icon_url} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-gray-800 dark:text-gray-100">{account.platforms?.name}</p>
                    <p className="truncate text-xs text-gray-500 dark:text-gray-400">{account.email}</p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-3">
                <Badge variant={account.is_active ? 'success' : 'neutral'}>
                  {account.is_active ? 'Activa' : 'Inactiva'}
                </Badge>
              </td>
              <td className="px-4 py-3 font-medium text-gray-800 dark:text-gray-100">${account.platforms?.sale_price}</td>
              <td className="px-4 py-3 font-medium text-gray-800 dark:text-gray-100">${account.cost_price}</td>
              <td className="px-4 py-3" onClick={(event) => event.stopPropagation()}>
                <div className="flex justify-end gap-1">
                  <Button
                    variant="ghost"
                    onClick={() => onToggleActive(account)}
                    disabled={togglingId === account.id}
                    className={`!px-2 ${account.is_active ? 'text-amber-600 hover:text-amber-700' : 'text-emerald-600 hover:text-emerald-700'}`}
                    aria-label={account.is_active ? `Desactivar cuenta ${account.email}` : `Activar cuenta ${account.email}`}
                  >
                    {togglingId === account.id ? <Spinner /> : <IconPower />}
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
                    disabled={deletingId === account.id}
                    className="!px-2"
                    aria-label={`Eliminar cuenta ${account.email}`}
                  >
                    {deletingId === account.id ? <Spinner /> : <IconTrash />}
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default AccountTable
