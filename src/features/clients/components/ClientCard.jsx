import { Link } from 'react-router-dom'
import Card from '../../../components/Card'
import Button from '../../../components/Button'
import Spinner from '../../../components/Spinner'
import { IconPhone, IconMail, IconPencil, IconTrash } from '../../../components/icons'
import { colorFromString } from '../../../utils/colorFromString'
import { getInitials } from '../../../utils/getInitials'

function ClientCard({ client, onEdit, onDelete, isDeleting }) {
  const { bg, text } = colorFromString(client.name)

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold ${bg} ${text}`}
        >
          {getInitials(client.name)}
        </span>
        <Link to={`/clientes/${client.id}`} className="truncate font-semibold text-gray-900 hover:text-violet-600">
          {client.name}
        </Link>
      </div>

      <div className="space-y-2 border-t border-gray-100 pt-3 text-sm text-gray-600">
        <div className="flex items-center gap-2">
          <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md ${bg} ${text}`}>
            <IconPhone className="h-3.5 w-3.5" />
          </span>
          {client.phone ?? 'sin teléfono'}
        </div>
        <div className="flex items-center gap-2">
          <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md ${bg} ${text}`}>
            <IconMail className="h-3.5 w-3.5" />
          </span>
          <span className="truncate">{client.email ?? 'sin email'}</span>
        </div>
      </div>

      <div className="flex justify-end gap-2 border-t border-gray-100 pt-3">
        <Button variant="ghost" onClick={() => onEdit(client)} className="!px-2" aria-label={`Editar ${client.name}`}>
          <IconPencil />
        </Button>
        <Button
          variant="outline-danger"
          onClick={() => onDelete(client)}
          disabled={isDeleting}
          className="!px-2"
          aria-label={`Eliminar ${client.name}`}
        >
          {isDeleting ? <Spinner /> : <IconTrash />}
        </Button>
      </div>
    </Card>
  )
}

export default ClientCard
