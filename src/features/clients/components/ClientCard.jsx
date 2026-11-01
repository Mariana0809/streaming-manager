import { Link } from 'react-router-dom'
import Card from '../../../components/Card'
import Button from '../../../components/Button'
import Spinner from '../../../components/Spinner'
import Stat from '../../../components/Stat'
import { IconPhone, IconPencil, IconTrash } from '../../../components/icons'
import { colorFromString } from '../../../utils/colorFromString'
import { getInitials } from '../../../utils/getInitials'

function ClientCard({ client, onEdit, onDelete, isDeleting }) {
  const { bg, text } = colorFromString(client.name)

  return (
    <Card className="flex h-full flex-col gap-4">
      <div className="flex items-center gap-3">
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold ${bg} ${text}`}
        >
          {getInitials(client.name)}
        </span>
        <Link
          to={`/clientes/${client.id}`}
          className="truncate font-semibold text-gray-900 hover:text-violet-600 dark:text-gray-50 dark:hover:text-violet-400"
        >
          {client.name}
        </Link>
      </div>

      <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-800">
        <Stat icon={IconPhone} tone="violet" label="Teléfono">
          {client.phone ?? 'sin teléfono'}
        </Stat>
      </div>

      <div className="mt-auto flex justify-end gap-1 border-t border-gray-100 pt-3 dark:border-gray-800">
        <Button
          variant="ghost"
          onClick={() => onEdit(client)}
          className="!px-2"
          title="Editar"
          aria-label={`Editar ${client.name}`}
        >
          <IconPencil />
        </Button>
        <Button
          variant="ghost"
          onClick={() => onDelete(client)}
          disabled={isDeleting}
          className="!px-2 text-red-600 hover:text-red-700"
          title="Eliminar"
          aria-label={`Eliminar ${client.name}`}
        >
          {isDeleting ? <Spinner /> : <IconTrash />}
        </Button>
      </div>
    </Card>
  )
}

export default ClientCard
