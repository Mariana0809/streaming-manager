import EmptyState from '../../../components/EmptyState'
import ErrorState from '../../../components/ErrorState'
import PageLoader from '../../../components/PageLoader'
import { IconPlatforms } from '../../../components/icons'
import CatalogCard from './CatalogCard'
import CatalogCarousel from './CatalogCarousel'

function CatalogSection({ catalog, isLoading, error, onRetry, whatsappNumber }) {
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
    content = (
      <CatalogCarousel
        items={catalog}
        label="Plataformas disponibles"
        getName={(platform) => platform.name}
        renderItem={(platform) => <CatalogCard platform={platform} whatsappNumber={whatsappNumber} />}
      />
    )
  }

  return (
    <section id="catalogo" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14 sm:px-6">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">Catálogo</p>
          <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-gray-900 dark:text-gray-50">
            Plataformas disponibles
          </h2>
          <p className="mt-1 text-gray-500 dark:text-gray-400">Precios vigentes, por 30 días.</p>
        </div>
      </div>

      {content}
    </section>
  )
}

export default CatalogSection
