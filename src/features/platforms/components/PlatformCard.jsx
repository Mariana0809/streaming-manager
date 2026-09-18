import { Link } from 'react-router-dom'
import Card from '../../../components/Card'
import Button from '../../../components/Button'
import PlatformIcon from '../../../components/PlatformIcon'
import Spinner from '../../../components/Spinner'
import { IconPencil, IconTrash } from '../../../components/icons'

function PlatformCard({ platform, accountCount, onEdit, onDelete, isDeleting }) {
  return (
    <Card className="flex flex-col gap-3 p-5">
      <Link to={`/plataformas/${platform.id}`} className="flex min-w-0 items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <PlatformIcon name={platform.name} iconUrl={platform.icon_url} />
          <div className="min-w-0">
            <p className="truncate font-semibold text-gray-900 hover:text-violet-600 dark:text-gray-100 dark:hover:text-violet-400">
              {platform.name}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {accountCount === 0
                ? 'Sin cuentas asociadas'
                : accountCount === 1
                  ? '1 cuenta asociada'
                  : `${accountCount} cuentas asociadas`}
            </p>
          </div>
        </div>
        <p className="shrink-0 text-lg font-bold text-gray-900 dark:text-gray-50">${platform.sale_price}</p>
      </Link>
      <div className="flex justify-end gap-2 border-t border-gray-100 pt-3 dark:border-gray-800">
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
          disabled={isDeleting}
          className="!px-2"
          aria-label={`Eliminar ${platform.name}`}
        >
          {isDeleting ? <Spinner /> : <IconTrash />}
        </Button>
      </div>
    </Card>
  )
}

export default PlatformCard
