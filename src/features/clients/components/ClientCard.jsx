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
      <div className="-mx-5 -mt-5 flex items-center gap-3 bg-linear-to-br from-violet-100 to-indigo-50 dark:from-violet-500/20 dark:to-indigo-500/5 p-4">
        <span
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-sm font-bold shadow-md ring-1 ring-black/5 ${bg} ${text}`}
        >
          {getInitials(client.name)}
        </span>
        <Link to={`/clientes/${client.id}`} className="truncate font-bold text-gray-900 dark:text-white hover:underline">
          {client.name}
        </Link>
      </div>

      <div className="rounded-xl bg-violet-50/70 p-3.5 ring-1 ring-violet-100 dark:bg-violet-500/5 dark:ring-violet-500/15">
        <Stat icon={IconPhone} tone="violet" label="Teléfono">
          {client.phone ?? 'sin teléfono'}
        </Stat>
      </div>

      <div className="mt-auto flex justify-end gap-2 pt-1">
        <Button
          variant="icon"
          onClick={() => onEdit(client)}
                    title="Editar"
          aria-label={`Editar ${client.name}`}
        >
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
      </div>
    </Card>
  )
}

export default ClientCard
