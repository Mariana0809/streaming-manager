import { Link } from 'react-router-dom'
import EntityCard from '../../../components/EntityCard'
import Badge from '../../../components/Badge'
import Button from '../../../components/Button'
import PlatformIcon from '../../../components/PlatformIcon'
import Spinner from '../../../components/Spinner'
import Occupancy from './Occupancy'
import { IconPencil, IconTrash, IconPower } from '../../../components/icons'
import { formatPrice } from '../../../utils/formatPrice'

function AccountCard({ account, occupancy, onEdit, onDelete, onToggleActive, isDeleting, isToggling }) {
  return (
    <EntityCard
      to={`/cuentas/${account.id}`}
      dimmed={!account.is_active}
      lead={
        <span className="block rounded-2xl bg-white p-0.5 shadow-lg ring-1 ring-violet-100 dark:bg-gray-800 dark:ring-violet-500/20">
          <PlatformIcon name={account.platforms?.name ?? '?'} iconUrl={account.platforms?.icon_url} size="lg" />
        </span>
      }
      title={
        <Link to={`/cuentas/${account.id}`} className="hover:underline">
          {account.platforms?.name}
        </Link>
      }
      subtitle={account.email}
      meta={account.providers?.name ? `Proveedor: ${account.providers.name}` : undefined}
      status={<Badge variant={account.is_active ? 'success' : 'neutral'}>{account.is_active ? 'Activa' : 'Inactiva'}</Badge>}
      stats={[
        { label: 'Venta', value: formatPrice(Number(account.platforms?.sale_price ?? 0)) },
        { label: 'Costo por perfil', value: formatPrice(Number(account.cost_price)) },
      ]}
      footerStart={<Occupancy occupancy={occupancy} showLabel={false} />}
      actions={
        <>
          <Button
            variant="icon"
            onClick={() => onToggleActive(account)}
            disabled={isToggling}
            tone={account.is_active ? 'warning' : 'success'}
            title={account.is_active ? 'Desactivar' : 'Activar'}
            aria-label={account.is_active ? `Desactivar cuenta ${account.email}` : `Activar cuenta ${account.email}`}
          >
            {isToggling ? <Spinner /> : <IconPower />}
          </Button>
          <Button variant="icon" onClick={() => onEdit(account)} title="Editar" aria-label={`Editar cuenta ${account.email}`}>
            <IconPencil />
          </Button>
          <Button
            variant="icon"
            onClick={() => onDelete(account)}
            disabled={isDeleting}
            tone="danger"
            title="Eliminar"
            aria-label={`Eliminar cuenta ${account.email}`}
          >
            {isDeleting ? <Spinner /> : <IconTrash />}
          </Button>
        </>
      }
    />
  )
}

export default AccountCard
