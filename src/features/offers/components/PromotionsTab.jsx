import { useMemo, useState } from 'react'
import Badge from '../../../components/Badge'
import Button from '../../../components/Button'
import EmptyState from '../../../components/EmptyState'
import PlatformIcon from '../../../components/PlatformIcon'
import { IconImage } from '../../../components/icons'
import { formatPrice } from '../../../utils/formatPrice'
import { readSavedAd } from '../../adImages/utils/savedAds'
import { CatalogImagePanel, PlatformImagePanel } from '../../platforms/components/PlatformImagePanels'

// Un renglón que abre la imagen de algo (una plataforma o un combo).
function PromoRow({ icon, title, detail, hasSaved, onOpen, label }) {
  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        aria-label={label}
        className="flex w-full items-center gap-3 rounded-2xl border border-gray-200 bg-white p-3 text-left transition hover:border-violet-300 hover:shadow-md focus-visible:outline-2 focus-visible:outline-violet-500 dark:border-violet-500/15 dark:bg-gray-900 dark:hover:border-violet-500/40"
      >
        {icon}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold text-gray-900 dark:text-gray-50">{title}</span>
          <span className="block truncate text-xs text-gray-500 dark:text-gray-400">{detail}</span>
        </span>
        {hasSaved && <Badge variant="success">Guardada</Badge>}
        <IconImage className="h-5 w-5 shrink-0 text-violet-600 dark:text-violet-300" />
      </button>
    </li>
  )
}

/**
 * Pestaña "Promociones" de Ofertas: un solo lugar para crear las imágenes promocionales
 * (todas las plataformas, una plataforma o un combo) y ver cuáles ya tienen cambios guardados.
 *  - platforms: todas las plataformas.
 *  - combos: los combos creados, ya con sus plataformas: [{ offer, platforms, sumSale }].
 *  - onCreateComboImage(combo): abre la imagen de un combo.
 */
function PromotionsTab({ platforms, combos, onCreateComboImage }) {
  const [imagePlatform, setImagePlatform] = useState(null)
  const [isCatalogOpen, setIsCatalogOpen] = useState(false)
  // Sube al cerrar una ventana, para volver a leer lo que se guardó ahí.
  const [savedVersion, setSavedVersion] = useState(0)

  const catalogPlatforms = useMemo(
    () => platforms.filter((platform) => platform.is_public !== false).sort((a, b) => a.name.localeCompare(b.name, 'es')),
    [platforms]
  )
  const sortedPlatforms = useMemo(() => [...platforms].sort((a, b) => a.name.localeCompare(b.name, 'es')), [platforms])

  const isSaved = (key) => savedVersion >= 0 && Boolean(readSavedAd(key))

  function closePlatform() {
    setImagePlatform(null)
    setSavedVersion((value) => value + 1)
  }

  function closeCatalog() {
    setIsCatalogOpen(false)
    setSavedVersion((value) => value + 1)
  }

  return (
    <div className="space-y-8">
      <p className="text-sm text-gray-500 dark:text-gray-400">
        Cree imágenes promocionales listas para publicar o enviar por WhatsApp. Se arman con los precios de hoy y puede
        cambiar los textos y los colores antes de descargarlas.
      </p>

      <section aria-labelledby="promo-all">
        <h2 id="promo-all" className="mb-3 text-lg font-bold text-gray-900 dark:text-gray-50">
          Todas las plataformas
        </h2>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-violet-200 bg-violet-50 p-4 dark:border-violet-500/25 dark:bg-violet-500/10">
          <div>
            <p className="text-sm font-bold text-gray-900 dark:text-gray-50">Una sola imagen con todo lo disponible</p>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              {catalogPlatforms.length > 0
                ? `${catalogPlatforms.length} plataformas del catálogo, cada una con su precio.`
                : 'Aún no hay plataformas en el catálogo.'}
              {isSaved('promocion-catalogo') && ' Tiene cambios guardados.'}
            </p>
          </div>
          <Button onClick={() => setIsCatalogOpen(true)} disabled={catalogPlatforms.length === 0}>
            <IconImage />
            Crear imagen
          </Button>
        </div>
      </section>

      <section aria-labelledby="promo-platform">
        <h2 id="promo-platform" className="mb-3 text-lg font-bold text-gray-900 dark:text-gray-50">
          Una plataforma
        </h2>
        {sortedPlatforms.length === 0 ? (
          <EmptyState icon={IconImage} title="Aún no hay plataformas" message="Cree una plataforma para anunciarla." />
        ) : (
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {sortedPlatforms.map((platform) => (
              <PromoRow
                key={platform.id}
                icon={<PlatformIcon name={platform.name} iconUrl={platform.icon_url} />}
                title={platform.name}
                detail={formatPrice(Number(platform.sale_price))}
                hasSaved={isSaved(`plataforma-${platform.id}`)}
                label={`Crear imagen promocional de ${platform.name}`}
                onOpen={() => setImagePlatform(platform)}
              />
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="promo-combo">
        <h2 id="promo-combo" className="mb-3 text-lg font-bold text-gray-900 dark:text-gray-50">
          Un combo
        </h2>
        {combos.length === 0 ? (
          <EmptyState
            icon={IconImage}
            title="Aún no tiene combos"
            message="Cree un combo en la pestaña Combos y vuelva aquí para hacerle su imagen."
          />
        ) : (
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {combos.map((combo) => (
              <PromoRow
                key={combo.offer.id}
                icon={
                  <span className="flex -space-x-2">
                    {combo.platforms.slice(0, 3).map((platform) => (
                      <PlatformIcon key={platform.id} name={platform.name} iconUrl={platform.icon_url} size="sm" />
                    ))}
                  </span>
                }
                title={combo.offer.name}
                detail={`${formatPrice(Number(combo.offer.price))} · ${combo.platforms.length} plataformas`}
                hasSaved={isSaved(`combo-${combo.offer.id}`)}
                label={`Crear imagen promocional de ${combo.offer.name}`}
                onOpen={() => onCreateComboImage(combo)}
              />
            ))}
          </ul>
        )}
      </section>

      <PlatformImagePanel platform={imagePlatform} onClose={closePlatform} />
      <CatalogImagePanel isOpen={isCatalogOpen} platforms={catalogPlatforms} onClose={closeCatalog} />
    </div>
  )
}

export default PromotionsTab
