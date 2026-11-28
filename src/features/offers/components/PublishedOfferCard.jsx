import EntityCard from '../../../components/EntityCard'
import Badge from '../../../components/Badge'
import Button from '../../../components/Button'
import PlatformIcon from '../../../components/PlatformIcon'
import Spinner from '../../../components/Spinner'
import { IconEye, IconEyeOff, IconImage, IconPencil, IconTrash } from '../../../components/icons'
import { formatPrice } from '../../../utils/formatPrice'

const VERDICT_NOTES = {
  loss: { tone: 'text-red-600 dark:text-red-400', text: 'Ojo: este precio no cubre lo que le cuesta.' },
  low: { tone: 'text-amber-600 dark:text-amber-400', text: 'Queda por debajo de su margen mínimo.' },
}

// `platforms` son las del combo, `sumSale` lo que suman por separado y `verdict` el
// resultado de judgePrice (solo se avisa si algo anda mal).
function PublishedOfferCard({ offer, platforms, sumSale, verdict, onEdit, onCreateImage,onToggleVisible, isToggling, suggestedPrice, onApplySuggestedPrice, onDelete, isDeleting }) {
  const price = Number(offer.price)
  const savings = sumSale - price
  const note = VERDICT_NOTES[verdict]
  // Solo se ofrece cuando el precio de hoy sería menor: es decir, el cliente ahorraría más.
  const hasBetterPrice = suggestedPrice !== null && suggestedPrice < price

  return (
    <EntityCard
      dimmed={!offer.is_visible}
      lead={
        <span className="flex -space-x-3 rounded-2xl bg-white p-1 shadow-lg ring-1 ring-violet-100 dark:bg-gray-800 dark:ring-violet-500/20">
          {platforms.map((platform) => (
            <span key={platform.id} className="rounded-xl ring-2 ring-white dark:ring-gray-800">
              <PlatformIcon name={platform.name} iconUrl={platform.icon_url} size="sm" />
            </span>
          ))}
        </span>
      }
      title={offer.name}
      subtitle={platforms.map((platform) => platform.name).join(' + ')}
      status={
        <Badge variant={offer.is_visible ? 'success' : 'neutral'}>{offer.is_visible ? 'Publicada' : 'Sin publicar'}</Badge>
      }
      stats={[
        { label: 'Precio', value: formatPrice(price) },
        {
          label: 'Por separado',
          value: formatPrice(sumSale),
          valueClassName: 'text-gray-400 line-through dark:text-gray-500',
          title: savings > 0 ? `El cliente ahorra ${formatPrice(savings)}` : undefined,
        },
      ]}
      actions={
        <>
          <Button
            variant="icon"
            onClick={() => onCreateImage(offer)}
            tone="brand"
            title="Crear imagen promocional"
            aria-label={`Crear imagen promocional de ${offer.name}`}
          >
            <IconImage />
          </Button>
          <Button
            variant="icon"
            onClick={() => onToggleVisible(offer)}
            disabled={isToggling}
            tone={offer.is_visible ? 'warning' : 'success'}
            title={offer.is_visible ? 'Ocultar de la landing' : 'Publicar en la landing'}
            aria-label={offer.is_visible ? `Ocultar ${offer.name}` : `Publicar ${offer.name}`}
          >
            {isToggling ? <Spinner /> : offer.is_visible ? <IconEyeOff /> : <IconEye />}
          </Button>
          <Button variant="icon" onClick={() => onEdit(offer)} title="Editar" aria-label={`Editar ${offer.name}`}>
            <IconPencil />
          </Button>
          <Button
            variant="icon"
            onClick={() => onDelete(offer)}
            disabled={isDeleting}
            tone="danger"
            title="Eliminar"
            aria-label={`Eliminar ${offer.name}`}
          >
            {isDeleting ? <Spinner /> : <IconTrash />}
          </Button>
        </>
      }
    >
      {(offer.description || note || hasBetterPrice) && (
        <div className="flex flex-col gap-3">
          {offer.description && <p className="text-sm text-gray-600 dark:text-gray-300">{offer.description}</p>}
          {note && <p className={`text-sm font-semibold ${note.tone}`}>{note.text}</p>}
          {hasBetterPrice && (
            <div className="rounded-2xl bg-violet-50/70 p-3 text-sm ring-1 ring-violet-100 dark:bg-violet-500/5 dark:ring-violet-500/15">
              <p className="text-gray-600 dark:text-gray-300">
                Con el descuento actual, este combo costaría{' '}
                <span className="font-bold text-gray-900 dark:text-gray-50">{formatPrice(suggestedPrice)}</span>.
              </p>
              <Button
                variant="outline"
                className="mt-2 w-full"
                disabled={isToggling}
                onClick={() => onApplySuggestedPrice(offer, suggestedPrice)}
              >
                Usar este precio
              </Button>
            </div>
          )}
        </div>
      )}
    </EntityCard>
  )
}

export default PublishedOfferCard
