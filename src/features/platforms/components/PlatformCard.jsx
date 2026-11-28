import { Link } from 'react-router-dom'
import EntityCard from '../../../components/EntityCard'
import Badge from '../../../components/Badge'
import Button from '../../../components/Button'
import PlatformIcon from '../../../components/PlatformIcon'
import Spinner from '../../../components/Spinner'
import { IconImage, IconPencil, IconTrash } from '../../../components/icons'
import { formatPrice } from '../../../utils/formatPrice'

function PlatformCard({ platform, accountCount, onEdit, onDelete, onCreateImage, isDeleting }) {
  return (
    <EntityCard
      to={`/plataformas/${platform.id}`}
      lead={
        <span className="block rounded-2xl bg-white p-0.5 shadow-lg ring-1 ring-violet-100 dark:bg-gray-800 dark:ring-violet-500/20">
          <PlatformIcon name={platform.name} iconUrl={platform.icon_url} size="lg" />
        </span>
      }
      title={
        <Link to={`/plataformas/${platform.id}`} className="hover:underline">
          {platform.name}
        </Link>
      }
      subtitle={platform.description}
      status={platform.is_public === false && <Badge variant="neutral">Fuera del catálogo</Badge>}
      stats={[
        { label: 'Precio de venta', value: formatPrice(Number(platform.sale_price)) },
        {
          label: 'Cuentas',
          value: accountCount === 0 ? 'Ninguna' : accountCount,
          valueClassName: accountCount === 0 ? 'text-gray-400 dark:text-gray-500' : undefined,
        },
      ]}
      actions={
        <>
          <Button
            variant="icon"
            onClick={() => onCreateImage(platform)}
            tone="brand"
            title="Crear imagen promocional"
            aria-label={`Crear imagen promocional de ${platform.name}`}
          >
            <IconImage />
          </Button>
          <Button variant="icon" onClick={() => onEdit(platform)} title="Editar" aria-label={`Editar ${platform.name}`}>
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
        </>
      }
    />
  )
}

export default PlatformCard
