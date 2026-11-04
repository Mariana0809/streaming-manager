import Badge from '../../../components/Badge'
import Button from '../../../components/Button'
import Card from '../../../components/Card'
import PlatformIcon from '../../../components/PlatformIcon'
import Spinner from '../../../components/Spinner'
import { IconEye, IconEyeOff, IconPencil, IconTrash } from '../../../components/icons'
import { formatPrice } from '../../../utils/formatPrice'

const VERDICT_NOTES = {
  loss: { tone: 'text-red-600 dark:text-red-400', text: 'Ojo: este precio no cubre lo que le cuesta.' },
  low: { tone: 'text-amber-600 dark:text-amber-400', text: 'Queda por debajo de su margen mínimo.' },
}

// `platforms` son las del combo, `sumSale` lo que suman por separado y `verdict` el
// resultado de judgePrice (solo se avisa si algo anda mal).
function PublishedOfferCard({ offer, platforms, sumSale, verdict, onEdit, onToggleVisible, isToggling, onDelete, isDeleting }) {
  const savings = sumSale - Number(offer.price)
  const note = VERDICT_NOTES[verdict]

  return (
    <Card className={`flex h-full flex-col gap-4 ${offer.is_visible ? '' : 'opacity-75'}`}>
      <div className="-mx-5 -mt-5 flex items-center justify-between gap-3 bg-linear-to-br from-violet-100 to-indigo-50 p-4 dark:from-violet-500/20 dark:to-indigo-500/5">
        <div className="flex -space-x-2">
          {platforms.map((platform) => (
            <PlatformIcon key={platform.id} name={platform.name} iconUrl={platform.icon_url} size="sm" />
          ))}
        </div>
        <Badge variant={offer.is_visible ? 'success' : 'neutral'} className="shrink-0">
          {offer.is_visible ? 'Publicada' : 'Sin publicar'}
        </Badge>
      </div>

      <div>
        <h3 className="font-bold text-gray-900 dark:text-gray-50">{offer.name}</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">{platforms.map((platform) => platform.name).join(' + ')}</p>
        <div className="mt-2 flex items-baseline gap-2">
          <p className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-gray-50">
            {formatPrice(Number(offer.price))}
          </p>
          {savings > 0 && (
            <p className="text-sm text-gray-400 line-through dark:text-gray-500">{formatPrice(sumSale)}</p>
          )}
        </div>
        {offer.description && <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{offer.description}</p>}
        {note && <p className={`mt-2 text-sm font-semibold ${note.tone}`}>{note.text}</p>}
      </div>

      <div className="mt-auto flex justify-end gap-2 pt-1">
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
      </div>
    </Card>
  )
}

export default PublishedOfferCard
