import { useNavigate } from 'react-router-dom'
import Button from '../../../components/Button'
import DataTable, { DataRow } from '../../../components/DataTable'
import Spinner from '../../../components/Spinner'
import { IconPencil, IconTrash } from '../../../components/icons'
import { colorFromString } from '../../../utils/colorFromString'
import { getInitials } from '../../../utils/getInitials'

function ClientTable({ clients, onEdit, onDelete, deletingId }) {
  const navigate = useNavigate()

  return (
    <DataTable headers={['Cliente', 'Teléfono']}>
      {clients.map((client) => {
        const { bg, text } = colorFromString(client.name)

        return (
          <DataRow key={client.id} onClick={() => navigate(`/clientes/${client.id}`)}>
            <td className="px-4 py-3.5">
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${bg} ${text}`}
                >
                  {getInitials(client.name)}
                </span>
                <span className="truncate font-semibold text-gray-900 dark:text-gray-50">{client.name}</span>
              </div>
            </td>
            <td className="px-4 py-3.5 text-gray-600 dark:text-gray-300">{client.phone ?? 'sin teléfono'}</td>
            <td className="px-4 py-3.5" onClick={(event) => event.stopPropagation()}>
              <div className="flex justify-center gap-1">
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
                  disabled={deletingId === client.id}
                  className="!px-2 text-red-600 hover:text-red-700"
                  title="Eliminar"
                  aria-label={`Eliminar ${client.name}`}
                >
                  {deletingId === client.id ? <Spinner /> : <IconTrash />}
                </Button>
              </div>
            </td>
          </DataRow>
        )
      })}
    </DataTable>
  )
}

export default ClientTable
