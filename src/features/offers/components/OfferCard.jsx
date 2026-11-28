import EntityCard from '../../../components/EntityCard'
import Badge from '../../../components/Badge'
import Button from '../../../components/Button'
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
  const discount = offer.status === STATUS.RECOMMENDED ? BASE_DISCOUNT : Math.round(offer.savingsRate * 100)

  return (
    <EntityCard
      dimmed={!isOffered}
      lead={
        <span className="flex -space-x-3 rounded-2xl bg-white p-1 shadow-lg ring-1 ring-violet-100 dark:bg-gray-800 dark:ring-violet-500/20">
          {offer.platforms.map((platform) => (
            <span key={platform.id} className="rounded-xl ring-2 ring-white dark:ring-gray-800">
              <PlatformIcon name={platform.name} iconUrl={platform.icon_url} size="sm" />
            </span>
          ))}
        </span>
      }
      title={offer.platforms.map((platform) => platform.name).join(' + ')}
      subtitle={isOffered ? `El cliente ahorra ${formatPrice(offer.savings)} (${discount} %)` : undefined}
      status={<Badge variant={badge.variant}>{badge.label}</Badge>}
      stats={[
        { label: 'Precio', value: formatPrice(offer.price) },
        {
          label: 'Por separado',
          value: formatPrice(offer.sumSale),
          valueClassName: 'text-gray-400 line-through dark:text-gray-500',
        },
      ]}
      actions={
        isOffered ? (
          <Button
            onClick={() => onPublish(offer)}
            title="Abre el formulario con el nombre y el precio ya sugeridos para que los revise"
            className="!rounded-xl"
          >
            Revisar y crear
          </Button>
        ) : undefined
      }
    >
      <div className="flex flex-col gap-1.5 rounded-2xl bg-violet-50/70 p-3.5 ring-1 ring-violet-100 dark:bg-violet-500/5 dark:ring-violet-500/15">
        <Row label="Lo que le cuesta" value={formatPrice(offer.sumCost)} />
        <Row label="Su ganancia" value={`${formatPrice(offer.profit)} (${Math.round(offer.margin * 100)} %)`} strong />
        <Row label="Vendiendo por separado" value={formatPrice(offer.separateProfit)} />
      </div>
      <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">{NOTES[offer.status]}</p>
      {isOffered && (
        <p className="mt-2 text-xs font-medium text-violet-700 dark:text-violet-300">
          «Revisar y crear» abre el formulario con el precio sugerido. Se guarda oculta: usted decide cuándo publicarla.
        </p>
      )}
    </EntityCard>
  )
}

export default OfferCard
