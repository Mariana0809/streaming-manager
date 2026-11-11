import { Link } from 'react-router-dom'
import EntityCard from '../../../components/EntityCard'
import Button from '../../../components/Button'
import Spinner from '../../../components/Spinner'
import { IconPencil, IconTrash } from '../../../components/icons'
import { colorFromString } from '../../../utils/colorFromString'
import { getInitials } from '../../../utils/getInitials'

function ClientCard({ client, onEdit, onDelete, isDeleting }) {
  const { bg, text } = colorFromString(client.name)

  return (
    <EntityCard
      to={`/clientes/${client.id}`}
      lead={
        <span
          className={`flex h-14 w-14 items-center justify-center rounded-2xl text-lg font-extrabold shadow-lg ring-4 ring-white dark:ring-gray-900 ${bg} ${text}`}
        >
          {getInitials(client.name)}
        </span>
      }
      title={
        <Link to={`/clientes/${client.id}`} className="hover:underline">
          {client.name}
        </Link>
      }
      subtitle={client.email}
      stats={[
        {
          label: 'Teléfono',
          value: client.phone ?? 'Sin teléfono',
          valueClassName: client.phone ? undefined : 'text-gray-400 dark:text-gray-500',
        },
      ]}
      actions={
        <>
          <Button variant="icon" onClick={() => onEdit(client)} title="Editar" aria-label={`Editar ${client.name}`}>
            <IconPencil />
          </Button>
          <Button
            variant="icon"
            onClick={() => onDelete(client)}
            disabled={isDeleting}
            tone="danger"
            title="Eliminar"
            aria-label={`Eliminar ${client.name}`}
          >
            {isDeleting ? <Spinner /> : <IconTrash />}
          </Button>
        </>
      }
    />
  )
}

export default ClientCard
