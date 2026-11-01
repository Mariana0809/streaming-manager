import { Link } from 'react-router-dom'
import Card from '../../../components/Card'
import Button from '../../../components/Button'
import PlatformIcon from '../../../components/PlatformIcon'
import Spinner from '../../../components/Spinner'
import Stat from '../../../components/Stat'
import { IconPencil, IconTrash, IconDollar, IconLayers } from '../../../components/icons'

function PlatformCard({ platform, accountCount, onEdit, onDelete, isDeleting }) {
  return (
    <Card className="flex h-full flex-col gap-4">
      <Link to={`/plataformas/${platform.id}`} className="flex min-w-0 items-center gap-3">
        <PlatformIcon name={platform.name} iconUrl={platform.icon_url} />
        <p className="truncate font-semibold text-gray-900 hover:text-violet-600 dark:text-gray-50 dark:hover:text-violet-400">
          {platform.name}
        </p>
      </Link>

      <div className="grid grid-cols-2 gap-3 rounded-lg bg-gray-50 p-3 dark:bg-gray-800">
        <Stat icon={IconDollar} tone="violet" label="Precio de venta">
          ${platform.sale_price}
        </Stat>
        <Stat icon={IconLayers} tone="gray" label="Cuentas">
          {accountCount === 0 ? 'Sin cuentas' : accountCount === 1 ? '1 cuenta' : `${accountCount} cuentas`}
        </Stat>
      </div>

      <div className="mt-auto flex justify-end gap-1 border-t border-gray-100 pt-3 dark:border-gray-800">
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
          disabled={isDeleting}
          className="!px-2 text-red-600 hover:text-red-700"
          title="Eliminar"
          aria-label={`Eliminar ${platform.name}`}
        >
          {isDeleting ? <Spinner /> : <IconTrash />}
        </Button>
      </div>
    </Card>
  )
}

export default PlatformCard
