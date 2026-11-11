import { useNavigate } from 'react-router-dom'
import Button from '../../../components/Button'
import DataTable, { DataRow } from '../../../components/DataTable'
import Spinner from '../../../components/Spinner'
import { IconPencil, IconTrash } from '../../../components/icons'
import { colorFromString } from '../../../utils/colorFromString'
import { getInitials } from '../../../utils/getInitials'
import { useSort } from '../../../utils/useSort'

const HEADERS = [
  { label: 'Cliente', sortKey: 'name' },
  { label: 'Teléfono', sortKey: 'phone' },
]
const SORT_GETTERS = {
  name: (client) => client.name,
  phone: (client) => client.phone,
}

function ClientTable({ clients, onEdit, onDelete, deletingId }) {
  const navigate = useNavigate()
  const { sortedRows, sort, toggleSort } = useSort(clients, SORT_GETTERS)

  return (
    <DataTable headers={HEADERS} sort={sort} onSort={toggleSort}>
      {sortedRows.map((client) => {
        const { bg, text } = colorFromString(client.name)

        return (
          <DataRow key={client.id} onClick={() => navigate(`/clientes/${client.id}`)}>
            <td className="px-5 py-4">
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${bg} ${text}`}
                >
                  {getInitials(client.name)}
                </span>
                <span className="truncate font-semibold text-gray-900 dark:text-gray-50">{client.name}</span>
              </div>
            </td>
            <td className="px-5 py-4 text-gray-600 dark:text-gray-300">{client.phone ?? 'sin teléfono'}</td>
            <td className="px-5 py-4" onClick={(event) => event.stopPropagation()}>
              <div className="flex justify-center gap-1.5">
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
                  disabled={deletingId === client.id}
                  tone="danger"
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
