import Badge from '../../../components/Badge'
import Button from '../../../components/Button'
import Card from '../../../components/Card'
import PlatformIcon from '../../../components/PlatformIcon'
import { formatPrice } from '../../../utils/formatPrice'
import { COMBO_DISCOUNT, STATUS } from '../utils/comboPricing'

const STATUS_BADGES = {
  [STATUS.RECOMMENDED]: { variant: 'success', label: 'Recomendada' },
  [STATUS.ADJUSTED]: { variant: 'warning', label: 'Precio ajustado' },
  [STATUS.NOT_WORTH]: { variant: 'neutral', label: 'No conviene' },
}

const BASE_DISCOUNT = Math.round(COMBO_DISCOUNT * 100)

const NOTES = {
  [STATUS.RECOMMENDED]: `Lleva el descuento normal de ${BASE_DISCOUNT} % y le deja su ganancia mínima.`,
  [STATUS.ADJUSTED]: `Con el descuento normal de ${BASE_DISCOUNT} % no le quedaría su ganancia mínima, así que se subió el precio: el descuento es menor.`,
  [STATUS.NOT_WORTH]: 'Con estos costos no queda un descuento real sin pasar de su margen mínimo. No la ofrezca.',
}

function Row({ label, value, strong = false }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="text-gray-500 dark:text-gray-400">{label}</span>
      <span className={strong ? 'font-bold text-gray-900 dark:text-gray-50' : 'text-gray-700 dark:text-gray-200'}>
        {value}
      </span>
    </div>
  )
}

function OfferCard({ offer, onPublish }) {
  const badge = STATUS_BADGES[offer.status]
  const isOffered = offer.status !== STATUS.NOT_WORTH

  return (
    <Card className={`flex h-full flex-col gap-4 ${isOffered ? '' : 'opacity-75'}`}>
      <div className="-mx-5 -mt-5 flex items-center justify-between gap-3 bg-linear-to-br from-violet-100 to-indigo-50 p-4 dark:from-violet-500/20 dark:to-indigo-500/5">
        <div className="flex -space-x-2">
          {offer.platforms.map((platform) => (
            <PlatformIcon key={platform.id} name={platform.name} iconUrl={platform.icon_url} size="sm" />
          ))}
        </div>
        <Badge variant={badge.variant} className="shrink-0">
          {badge.label}
        </Badge>
      </div>

      <div>
        <h2 className="font-bold text-gray-900 dark:text-gray-50">
          {offer.platforms.map((platform) => platform.name).join(' + ')}
        </h2>
        <div className="mt-2 flex items-baseline gap-2">
          <p className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-gray-50">
            {formatPrice(offer.price)}
          </p>
          {isOffered && (
            <p className="text-sm text-gray-400 line-through dark:text-gray-500">{formatPrice(offer.sumSale)}</p>
          )}
        </div>
        {isOffered && (
          <p className="mt-1 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
            El cliente ahorra {formatPrice(offer.savings)}{' '}
            ({offer.status === STATUS.RECOMMENDED ? BASE_DISCOUNT : Math.round(offer.savingsRate * 100)} % de descuento)
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5 rounded-xl bg-violet-50/70 p-3.5 ring-1 ring-violet-100 dark:bg-violet-500/5 dark:ring-violet-500/15">
        <Row label="Lo que le cuesta" value={formatPrice(offer.sumCost)} />
        <Row label="Su ganancia" value={`${formatPrice(offer.profit)} (${Math.round(offer.margin * 100)} %)`} strong />
        <Row label="Vendiendo por separado" value={formatPrice(offer.separateProfit)} />
      </div>

      <p className="mt-auto text-xs text-gray-500 dark:text-gray-400">{NOTES[offer.status]}</p>

      {isOffered && (
        <Button onClick={() => onPublish(offer)}>
          Crear oferta
        </Button>
      )}
    </Card>
  )
}

export default OfferCard
