import { useRef } from 'react'
import EmptyState from '../../../components/EmptyState'
import ErrorState from '../../../components/ErrorState'
import PageLoader from '../../../components/PageLoader'
import { IconPlatforms } from '../../../components/icons'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { useScrollScrub } from '../hooks/useScrollScrub'
import { HEADING_REVEAL_STYLE, settledAnchorTop } from '../utils/flight'
import CatalogCard from './CatalogCard'
import CatalogCarousel from './CatalogCarousel'
import StageIntro from './StageIntro'

const STAGE_HEIGHT = '200svh'

function CatalogHeading({ style }) {
  return (
    <div style={style} className="mb-8">
      <p className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">Catálogo</p>
      <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-gray-900 dark:text-gray-50">
        Plataformas disponibles
      </h2>
      <p className="mt-1 text-gray-500 dark:text-gray-400">Precios vigentes, por 30 días.</p>
    </div>
  )
}

// Catálogo. En pantallas anchas es una escena fija: al bajar, las tarjetas llegan volando y se
// acomodan en el carrusel de siempre, que queda listo para usar (igual que los combos). En
// celular, con "reducir movimiento" o mientras carga, se ve el carrusel normal.
function CatalogSection({ catalog, isLoading, error, onRetry, whatsappNumber }) {
  const sectionRef = useRef(null)
  const isWide = useMediaQuery('(min-width: 1024px)')
  const reduce = useMediaQuery('(prefers-reduced-motion: reduce)')
  const staged = isWide && !reduce && !isLoading && !error && catalog.length > 0
  useScrollScrub(sectionRef, { enabled: staged, interactive: true })

  const carousel = (
    <CatalogCarousel
      items={catalog}
      label="Plataformas disponibles"
      getName={(platform) => platform.name}
      renderItem={(platform) => <CatalogCard platform={platform} whatsappNumber={whatsappNumber} />}
      flight={staged}
    />
  )

  if (staged) {
    return (
      <section id="catalogo-escena" ref={sectionRef} style={{ height: STAGE_HEIGHT }} className="relative">
        {/* Ancla del menú: lleva al punto en que las tarjetas ya están acomodadas */}
        <span
          id="catalogo"
          aria-hidden="true"
          className="absolute left-0 w-px scroll-mt-20"
          style={{ top: settledAnchorTop(STAGE_HEIGHT) }}
        />

        <div className="sticky top-0 flex h-svh items-center">
          <StageIntro eyebrow="Catálogo" title="Plataformas disponibles" hint="Siga bajando" />
          <div className="relative z-10 mx-auto w-full max-w-6xl px-6">
            <div data-stage-fit style={{ transform: 'scale(var(--fit, 1))' }}>
              <CatalogHeading style={HEADING_REVEAL_STYLE} />
              <div data-stage-cards className="relative">
                {carousel}
              </div>
            </div>
          </div>
        </div>
      </section>
    )
  }

  let content
  if (isLoading) {
    content = <PageLoader label="Cargando catálogo..." />
  } else if (error) {
    content = <ErrorState title="No fue posible cargar el catálogo" error={error} onRetry={onRetry} />
  } else if (catalog.length === 0) {
    content = (
      <EmptyState
        icon={IconPlatforms}
        title="Catálogo en preparación"
        message="Muy pronto encontrará aquí las plataformas disponibles."
      />
    )
  } else {
    content = carousel
  }

  return (
    <section id="catalogo" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14 sm:px-6">
      <CatalogHeading />
      {content}
    </section>
  )
}

export default CatalogSection
