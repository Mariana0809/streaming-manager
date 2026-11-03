import { Link } from 'react-router-dom'
import Card from '../../../components/Card'
import Badge from '../../../components/Badge'
import Button from '../../../components/Button'
import PlatformIcon from '../../../components/PlatformIcon'
import Spinner from '../../../components/Spinner'
import Stat from '../../../components/Stat'
import { IconPencil, IconTrash, IconDollar, IconLayers } from '../../../components/icons'

function PlatformCard({ platform, accountCount, onEdit, onDelete, isDeleting }) {
  return (
    <Card className="flex h-full flex-col gap-4">
      <div className="-mx-5 -mt-5 flex items-center justify-between gap-3 bg-linear-to-br from-violet-100 to-indigo-50 p-4 dark:from-violet-500/20 dark:to-indigo-500/5">
        <Link to={`/plataformas/${platform.id}`} className="flex min-w-0 items-center gap-3">
          <PlatformIcon name={platform.name} iconUrl={platform.icon_url} />
          <p className="truncate font-bold text-gray-900 hover:underline dark:text-white">{platform.name}</p>
        </Link>
        {platform.is_public === false && (
          <Badge variant="neutral" className="shrink-0">
            Fuera del catálogo
          </Badge>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 rounded-xl bg-violet-50/70 p-3.5 ring-1 ring-violet-100 dark:bg-violet-500/5 dark:ring-violet-500/15">
        <Stat icon={IconDollar} tone="violet" label="Precio de venta">
          ${platform.sale_price}
        </Stat>
        <Stat icon={IconLayers} tone="gray" label="Cuentas">
          {accountCount === 0 ? 'Sin cuentas' : accountCount === 1 ? '1 cuenta' : `${accountCount} cuentas`}
        </Stat>
      </div>

      <div className="mt-auto flex justify-end gap-2 pt-1">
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
          disabled={isDeleting}
          tone="danger"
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
