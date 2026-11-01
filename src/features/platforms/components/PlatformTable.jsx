import { useNavigate } from 'react-router-dom'
import Button from '../../../components/Button'
import DataTable, { DataRow } from '../../../components/DataTable'
import PlatformIcon from '../../../components/PlatformIcon'
import Spinner from '../../../components/Spinner'
import { IconPencil, IconTrash } from '../../../components/icons'

function PlatformTable({ platforms, accountCountByPlatform, onEdit, onDelete, deletingId }) {
  const navigate = useNavigate()

  return (
    <DataTable headers={['Plataforma', 'Cuentas asociadas', 'Precio de venta']}>
      {platforms.map((platform) => {
        const accountCount = accountCountByPlatform.get(platform.id) ?? 0

        return (
          <DataRow key={platform.id} onClick={() => navigate(`/plataformas/${platform.id}`)}>
            <td className="px-4 py-3.5">
              <div className="flex min-w-0 items-center gap-3">
                <PlatformIcon name={platform.name} iconUrl={platform.icon_url} size="sm" />
                <span className="truncate font-semibold text-gray-900 dark:text-gray-50">{platform.name}</span>
              </div>
            </td>
            <td className="px-4 py-3.5 text-gray-600 dark:text-gray-300">
              {accountCount === 0
                ? 'Sin cuentas asociadas'
                : accountCount === 1
                  ? '1 cuenta asociada'
                  : `${accountCount} cuentas asociadas`}
            </td>
            <td className="px-4 py-3.5 font-bold text-gray-900 dark:text-gray-50">${platform.sale_price}</td>
            <td className="px-4 py-3.5" onClick={(event) => event.stopPropagation()}>
              <div className="flex justify-center gap-1">
                <Button
                  variant="ghost"
                  onClick={() => onEdit(platform)}
                  className="!px-2"
                  title="Editar"
                  aria-label={`Editar ${platform.name}`}
                >
                  <IconPencil />
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => onDelete(platform)}
                  disabled={deletingId === platform.id}
                  className="!px-2 text-red-600 hover:text-red-700"
                  title="Eliminar"
                  aria-label={`Eliminar ${platform.name}`}
                >
                  {deletingId === platform.id ? <Spinner /> : <IconTrash />}
                </Button>
              </div>
            </td>
          </DataRow>
        )
      })}
    </DataTable>
  )
}

export default PlatformTable
