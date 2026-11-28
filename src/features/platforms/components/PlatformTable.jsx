import { useNavigate } from 'react-router-dom'
import Badge from '../../../components/Badge'
import Button from '../../../components/Button'
import DataTable, { DataRow } from '../../../components/DataTable'
import PlatformIcon from '../../../components/PlatformIcon'
import Spinner from '../../../components/Spinner'
import { IconImage, IconPencil, IconTrash } from '../../../components/icons'

function PlatformTable({ platforms, accountCountByPlatform, onEdit, onDelete, onCreateImage, deletingId }) {
  const navigate = useNavigate()

  return (
    <DataTable headers={['Plataforma', 'Cuentas asociadas', 'Precio de venta']}>
      {platforms.map((platform) => {
        const accountCount = accountCountByPlatform.get(platform.id) ?? 0

        return (
          <DataRow key={platform.id} onClick={() => navigate(`/plataformas/${platform.id}`)}>
            <td className="px-5 py-4">
              <div className="flex min-w-0 items-center gap-3">
                <PlatformIcon name={platform.name} iconUrl={platform.icon_url} size="sm" />
                <span className="truncate font-semibold text-gray-900 dark:text-gray-50">{platform.name}</span>
                {platform.is_public === false && <Badge variant="neutral">Fuera del catálogo</Badge>}
              </div>
            </td>
            <td className="px-5 py-4 text-gray-600 dark:text-gray-300">
              {accountCount === 0
                ? 'Sin cuentas asociadas'
                : accountCount === 1
                  ? '1 cuenta asociada'
                  : `${accountCount} cuentas asociadas`}
            </td>
            <td className="px-5 py-4 font-bold text-gray-900 dark:text-gray-50">${platform.sale_price}</td>
            <td className="px-5 py-4" onClick={(event) => event.stopPropagation()}>
              <div className="flex justify-center gap-1.5">
                <Button
                  variant="icon"
                  onClick={() => onCreateImage(platform)}
                  tone="brand"
                  title="Crear imagen promocional"
                  aria-label={`Crear imagen promocional de ${platform.name}`}
                >
                  <IconImage />
                </Button>
                <Button
                  variant="icon"
                  onClick={() => onEdit(platform)}
                  title="Editar"
                  aria-label={`Editar ${platform.name}`}
                >
                  <IconPencil />
                </Button>
                <Button
                  variant="icon"
                  onClick={() => onDelete(platform)}
                  disabled={deletingId === platform.id}
                  tone="danger"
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
