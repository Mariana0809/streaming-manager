import EntityCard from '../../../components/EntityCard'
import Button from '../../../components/Button'
import Spinner from '../../../components/Spinner'
import { IconPencil, IconTrash } from '../../../components/icons'
import { colorFromString } from '../../../utils/colorFromString'
import { getInitials } from '../../../utils/getInitials'

function ProviderCard({ provider, accountCount, onEdit, onDelete, isDeleting }) {
  const { bg, text } = colorFromString(provider.name)

  return (
    <EntityCard
      lead={
        <span
          className={`flex h-14 w-14 items-center justify-center rounded-2xl text-lg font-extrabold shadow-lg ring-4 ring-white dark:ring-gray-900 ${bg} ${text}`}
        >
          {getInitials(provider.name)}
        </span>
      }
      title={provider.name}
      stats={[
        {
          label: 'Contacto',
          value: provider.contact ?? 'Sin contacto',
          valueClassName: provider.contact ? undefined : 'text-gray-400 dark:text-gray-500',
        },
        { label: 'Cuentas', value: accountCount },
      ]}
      actions={
        <>
          <Button variant="icon" onClick={() => onEdit(provider)} title="Editar" aria-label={`Editar ${provider.name}`}>
            <IconPencil />
          </Button>
          <Button
            variant="icon"
            onClick={() => onDelete(provider)}
            disabled={isDeleting}
            tone="danger"
            title="Eliminar"
            aria-label={`Eliminar ${provider.name}`}
          >
            {isDeleting ? <Spinner /> : <IconTrash />}
          </Button>
        </>
      }
    />
  )
}

export default ProviderCard
