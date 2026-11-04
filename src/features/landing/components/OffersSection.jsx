import CatalogCarousel from './CatalogCarousel'
import Card from '../../../components/Card'
import PlatformIcon from '../../../components/PlatformIcon'
import { IconMessage, IconLayers } from '../../../components/icons'
import { getButtonClass } from '../../../utils/buttonStyles'
import { formatPrice } from '../../../utils/formatPrice'
import { buildOfferRequestUrl } from '../utils/requestUrl'

function OfferCard({ offer, whatsappNumber }) {
  const requestUrl = buildOfferRequestUrl(whatsappNumber, offer)

  return (
    <Card className="flex h-full flex-col gap-5">
      <div className="-mx-5 -mt-5 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 bg-linear-to-br from-violet-200 to-indigo-100 p-4 dark:from-violet-500/30 dark:to-indigo-500/10">
        <div className="flex -space-x-2">
          {offer.platforms.map((platform) => (
            <PlatformIcon
              key={platform.id}
              name={platform.name}
              iconUrl={platform.iconUrl}
              size={offer.platforms.length > 3 ? 'sm' : undefined}
            />
          ))}
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-violet-600 px-3 py-1.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-sm shadow-violet-600/40">
          <IconLayers className="h-3.5 w-3.5" />
          Combo {offer.platforms.length} en 1
        </span>
      </div>

      <div>
        <h3 className="text-lg font-extrabold text-gray-900 dark:text-white">{offer.name}</h3>
        <div className="mt-3 flex items-baseline gap-2">
          <p className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-gray-50">
            {formatPrice(offer.price)}
          </p>
          {offer.savings > 0 && (
            <p className="text-sm text-gray-400 line-through dark:text-gray-500">{formatPrice(offer.separatePrice)}</p>
          )}
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400">por 30 días, todo en un solo pago</p>
        {offer.description && (
          <p className="mt-3 line-clamp-3 text-sm text-gray-600 dark:text-gray-300">{offer.description}</p>
        )}
      </div>

      {requestUrl && (
        <a
          href={requestUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={getButtonClass({ variant: 'primary', className: 'mt-auto w-full' })}
        >
          <IconMessage />
          Solicitar combo por WhatsApp
        </a>
      )}
    </Card>
  )
}

// Combos que la dueña publicó desde el panel, sobre una banda de color para que se
// distingan del catálogo. Sin ofertas visibles, no se muestra nada.
function OffersSection({ offers, whatsappNumber }) {
  if (offers.length === 0) return null

  return (
    <section id="combos" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-10 sm:px-6">
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-violet-100 via-sky-50 to-indigo-100 px-5 py-10 ring-1 ring-violet-200/70 sm:px-10 sm:py-12 dark:from-violet-950/70 dark:via-gray-900 dark:to-indigo-950/60 dark:ring-violet-500/20">
        <span
          aria-hidden="true"
          className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-fuchsia-300/30 blur-3xl dark:bg-fuchsia-500/10"
        />
        <span
          aria-hidden="true"
          className="absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-sky-300/30 blur-3xl dark:bg-indigo-500/10"
        />

        <div className="relative mb-8 text-center">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-violet-700 ring-1 ring-violet-200 dark:bg-violet-500/15 dark:text-violet-200 dark:ring-violet-500/30">
            <IconLayers className="h-4 w-4" />
            Ofertas especiales
          </p>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl dark:text-gray-50">
            Combos que pueden interesarte
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-gray-600 dark:text-gray-300">
            Contrate varias plataformas en un solo pago y obtenga un mejor precio que adquiriéndolas por separado.
          </p>
        </div>

        <div className="relative">
          <CatalogCarousel
            items={offers}
            label="Combos disponibles"
            getName={(offer) => offer.name}
            renderItem={(offer) => <OfferCard offer={offer} whatsappNumber={whatsappNumber} />}
          />
        </div>
      </div>
    </section>
  )
}

export default OffersSection
