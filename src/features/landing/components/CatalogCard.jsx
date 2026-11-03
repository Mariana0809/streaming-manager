import Card from '../../../components/Card'
import Badge from '../../../components/Badge'
import PlatformIcon from '../../../components/PlatformIcon'
import { IconMessage } from '../../../components/icons'
import { getButtonClass } from '../../../utils/buttonStyles'
import { formatPrice } from '../../../utils/formatPrice'
import { buildRequestUrl } from '../utils/requestUrl'

// `whatsappNumber` es el de la dueña del negocio; sin él no se muestra el botón.
function CatalogCard({ platform, whatsappNumber }) {
  const requestUrl = platform.isAvailable ? buildRequestUrl(whatsappNumber, platform) : null

  return (
    <Card className={`flex h-full flex-col gap-5 ${platform.isAvailable ? '' : 'opacity-75'}`}>
      <div className="-mx-5 -mt-5 flex items-center justify-between gap-3 bg-linear-to-br from-violet-100 to-indigo-50 p-4 dark:from-violet-500/20 dark:to-indigo-500/5">
        <div className="flex min-w-0 items-center gap-3">
          <PlatformIcon name={platform.name} iconUrl={platform.iconUrl} />
          <h3 className="truncate font-bold text-gray-900 dark:text-white">{platform.name}</h3>
        </div>
        <Badge variant={platform.isAvailable ? 'success' : 'neutral'} className="shrink-0">
          {platform.isAvailable ? 'Disponible' : 'Agotado'}
        </Badge>
      </div>

      <div>
        <p className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-gray-50">
          {formatPrice(platform.salePrice)}
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-400">por 30 días</p>
        {platform.description && (
          <p className="mt-3 line-clamp-3 text-sm text-gray-600 dark:text-gray-300">{platform.description}</p>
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
          Solicitar por WhatsApp
        </a>
      )}
    </Card>
  )
}

export default CatalogCard
