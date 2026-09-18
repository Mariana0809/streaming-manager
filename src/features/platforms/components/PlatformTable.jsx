import { useNavigate } from 'react-router-dom'
import Button from '../../../components/Button'
import PlatformIcon from '../../../components/PlatformIcon'
import Spinner from '../../../components/Spinner'
import { IconPencil, IconTrash } from '../../../components/icons'

function PlatformTable({ platforms, accountCountByPlatform, onEdit, onDelete, deletingId }) {
  const navigate = useNavigate()

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-gray-200 text-xs text-gray-500 dark:border-gray-800 dark:text-gray-400">
            <th className="px-4 py-3 font-medium">Plataforma</th>
            <th className="px-4 py-3 font-medium">Cuentas asociadas</th>
            <th className="px-4 py-3 font-medium">Precio de venta</th>
            <th className="px-4 py-3">
              <span className="sr-only">Acciones</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
          {platforms.map((platform) => {
            const accountCount = accountCountByPlatform.get(platform.id) ?? 0

            return (
              <tr
                key={platform.id}
                onClick={() => navigate(`/plataformas/${platform.id}`)}
                className="cursor-pointer transition hover:bg-gray-50 dark:hover:bg-gray-800/60"
              >
                <td className="px-4 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <PlatformIcon name={platform.name} iconUrl={platform.icon_url} size="sm" />
                    <span className="truncate font-medium text-gray-800 dark:text-gray-100">{platform.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                  {accountCount === 0
                    ? 'Sin cuentas asociadas'
                    : accountCount === 1
                      ? '1 cuenta asociada'
                      : `${accountCount} cuentas asociadas`}
                </td>
                <td className="px-4 py-3 font-medium text-gray-800 dark:text-gray-100">${platform.sale_price}</td>
                <td className="px-4 py-3" onClick={(event) => event.stopPropagation()}>
                  <div className="flex justify-end gap-1">
                    <Button
                      variant="ghost"
                      onClick={() => onEdit(platform)}
                      className="!px-2"
                      aria-label={`Editar ${platform.name}`}
                    >
                      <IconPencil />
                    </Button>
                    <Button
                      variant="outline-danger"
                      onClick={() => onDelete(platform)}
                      disabled={deletingId === platform.id}
                      className="!px-2"
                      aria-label={`Eliminar ${platform.name}`}
                    >
                      {deletingId === platform.id ? <Spinner /> : <IconTrash />}
                    </Button>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default PlatformTable
