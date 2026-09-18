import { useNavigate } from 'react-router-dom'
import Button from '../../../components/Button'
import Spinner from '../../../components/Spinner'
import { IconPencil, IconTrash } from '../../../components/icons'
import { colorFromString } from '../../../utils/colorFromString'
import { getInitials } from '../../../utils/getInitials'

function ClientTable({ clients, onEdit, onDelete, deletingId }) {
  const navigate = useNavigate()

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-gray-200 text-xs text-gray-500 dark:border-gray-800 dark:text-gray-400">
            <th className="px-4 py-3 font-medium">Cliente</th>
            <th className="px-4 py-3 font-medium">Teléfono</th>
            <th className="px-4 py-3">
              <span className="sr-only">Acciones</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
          {clients.map((client) => {
            const { bg, text } = colorFromString(client.name)

            return (
              <tr
                key={client.id}
                onClick={() => navigate(`/clientes/${client.id}`)}
                className="cursor-pointer transition hover:bg-gray-50 dark:hover:bg-gray-800/60"
              >
                <td className="px-4 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${bg} ${text}`}
                    >
                      {getInitials(client.name)}
                    </span>
                    <span className="truncate font-medium text-gray-800 dark:text-gray-100">{client.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{client.phone ?? 'sin teléfono'}</td>
                <td className="px-4 py-3" onClick={(event) => event.stopPropagation()}>
                  <div className="flex justify-end gap-1">
                    <Button
                      variant="ghost"
                      onClick={() => onEdit(client)}
                      className="!px-2"
                      aria-label={`Editar ${client.name}`}
                    >
                      <IconPencil />
                    </Button>
                    <Button
                      variant="outline-danger"
                      onClick={() => onDelete(client)}
                      disabled={deletingId === client.id}
                      className="!px-2"
                      aria-label={`Eliminar ${client.name}`}
                    >
                      {deletingId === client.id ? <Spinner /> : <IconTrash />}
                    </Button>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default ClientTable
