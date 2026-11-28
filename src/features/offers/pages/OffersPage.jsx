import { useState } from 'react'
import { usePlatforms } from '../../platforms/hooks/usePlatforms'
import { useAccounts } from '../../accounts/hooks/useAccounts'
import ErrorBanner from '../../../components/ErrorBanner'
import EmptyState from '../../../components/EmptyState'
import ErrorState from '../../../components/ErrorState'
import PageHeader from '../../../components/PageHeader'
import PageLoader from '../../../components/PageLoader'
import SidePanel from '../../../components/SidePanel'
import { useConfirm, useAlert } from '../../../components/ConfirmProvider'
import { useToast } from '../../../components/ToastProvider'
import { getFriendlyError } from '../../../utils/errors'
import { formatPrice } from '../../../utils/formatPrice'
import { IconTag, IconPlusCircle } from '../../../components/icons'
import Button from '../../../components/Button'
import ComboBuilder from '../components/ComboBuilder'
import ComboImagePanel from '../components/ComboImagePanel'
import OfferCard from '../components/OfferCard'
import OfferForm from '../components/OfferForm'
import PromotionsTab from '../components/PromotionsTab'
import PublishedOfferCard from '../components/PublishedOfferCard'
import { useOffers } from '../hooks/useOffers'
import { createOffer, updateOffer, deleteOffer } from '../services/offersService'
import { STATUS, buildOffers, getPlatformUnitCosts, getPlatformsWithoutCost, priceCombo } from '../utils/comboPricing'
import { buildOfferDescription, getOfferCost, getOfferKey, judgePrice } from '../utils/publishedOffers'

// Ganancia mínima que debe dejar un combo (25 % del precio). Es fija a propósito.
const MIN_MARGIN = 0.25

const TABS = [
  { value: 'combos', label: 'Combos' },
  { value: 'promociones', label: 'Promociones' },
]

function OffersPage() {
  const confirm = useConfirm()
  const alert = useAlert()
  const toast = useToast()
  const platformsQuery = usePlatforms()
  const accountsQuery = useAccounts()
  const offersQuery = useOffers()
  // Lo que se está publicando o editando en el panel: { platformIds, initialValues } o null.
  const [panel, setPanel] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [togglingId, setTogglingId] = useState(null)
  const [actionError, setActionError] = useState(null)
  const [isBuilding, setIsBuilding] = useState(false)
  // Combo del que se está creando la imagen publicitaria, o null.
  const [imageOffer, setImageOffer] = useState(null)
  // Pestaña abierta, y cuántas veces se cerró una imagen de combo (para que Promociones relea lo guardado).
  const [tab, setTab] = useState('combos')
  const [imagesClosed, setImagesClosed] = useState(0)

  const isLoading = platformsQuery.isLoading || accountsQuery.isLoading
  const error = platformsQuery.error || accountsQuery.error

  if (isLoading) return <PageLoader label="Calculando ofertas..." />

  if (error) {
    return (
      <ErrorState
        title="No fue posible cargar los datos de las ofertas"
        error={error}
        onRetry={() => Promise.all([platformsQuery.refetch(), accountsQuery.refetch()])}
      />
    )
  }

  const { platforms } = platformsQuery
  const { accounts } = accountsQuery
  const published = offersQuery.offers
  const publishedKeys = new Set(published.map((offer) => getOfferKey(offer.platformIds)))
  // Solo las que conviene ofrecer, y sin repetir las que ya están publicadas.
  const offers = buildOffers(platforms, accounts, { minMargin: MIN_MARGIN }).filter(
    (offer) =>
      offer.status !== STATUS.NOT_WORTH && !publishedKeys.has(getOfferKey(offer.platforms.map((platform) => platform.id)))
  )
  const withoutCost = getPlatformsWithoutCost(platforms, accounts)
  const unitCosts = getPlatformUnitCosts(accounts)
  const platformById = new Map(platforms.map((platform) => [platform.id, platform]))

  function describe(platformIds) {
    const parts = platformIds.map((id) => platformById.get(id)).filter(Boolean)
    return {
      platforms: parts,
      sumSale: parts.reduce((total, platform) => total + Number(platform.sale_price), 0),
      cost: getOfferCost(platformIds, unitCosts),
    }
  }

  // Precio que el sistema pondría hoy a este combo con el descuento y la ganancia
  // mínima actuales. Null si no se puede calcular o si hoy no conviene ofrecerlo.
  function getSuggestedPrice(platformIds) {
    const parts = platformIds.map((id) => platformById.get(id))
    if (parts.some((platform) => !platform || !unitCosts.has(platform.id))) return null
    const result = priceCombo(
      parts.map((platform) => ({ salePrice: Number(platform.sale_price), unitCost: unitCosts.get(platform.id) })),
      { minMargin: MIN_MARGIN }
    )
    return result.status === STATUS.NOT_WORTH ? null : result.price
  }

  async function handleApplySuggestedPrice(offer, price) {
    const confirmed = await confirm({
      title: 'Actualizar precio',
      message: `El precio de ${offer.name} pasará de ${formatPrice(Number(offer.price))} a ${formatPrice(price)}.`,
      confirmLabel: 'Actualizar',
    })
    if (!confirmed) return

    setTogglingId(offer.id)
    try {
      await updateOffer(offer.id, {
        name: offer.name,
        description: offer.description,
        price,
        isVisible: offer.is_visible,
      })
      await offersQuery.refetch()
      toast.success('Precio actualizado correctamente.')
    } catch (err) {
      await alert({ title: 'No se pudo actualizar el precio', message: getFriendlyError(err) })
    } finally {
      setTogglingId(null)
    }
  }

  function openPublish(offer) {
    setActionError(null)
    setPanel({
      platformIds: offer.platforms.map((platform) => platform.id),
      initialValues: {
        name: offer.platforms.map((platform) => platform.name).join(' + '),
        price: offer.price,
        description: buildOfferDescription(offer.platforms.map((platform) => platform.name)),
        is_visible: false,
      },
    })
  }

  function openBuilder() {
    setActionError(null)
    setIsBuilding(true)
  }

  // Combo armado a mano: pasa al formulario con el precio sugerido y nombre y descripción propuestos.
  function continueFromBuilder({ platformIds, price }) {
    const names = platformIds.map((id) => platformById.get(id).name)
    setIsBuilding(false)
    setPanel({
      platformIds,
      initialValues: {
        name: names.join(' + '),
        price,
        description: buildOfferDescription(names),
        is_visible: false,
      },
    })
  }

  function openEdit(offer) {
    setActionError(null)
    setPanel({ platformIds: offer.platformIds, initialValues: offer })
  }

  function closePanel() {
    setIsBuilding(false)
    setPanel(null)
    setActionError(null)
  }

  async function handleSubmit(values) {
    setIsSubmitting(true)
    setActionError(null)
    const editingId = panel.initialValues.id
    try {
      if (editingId) {
        await updateOffer(editingId, values)
      } else {
        await createOffer({ ...values, platformIds: panel.platformIds })
      }
      toast.success(
        editingId
          ? 'Oferta actualizada correctamente.'
          : 'Oferta creada. Aún no se ve en la landing: publíquela cuando esté lista.'
      )
      await offersQuery.refetch()
      closePanel()
    } catch (err) {
      setActionError(err)
    } finally {
      setIsSubmitting(false)
    }
  }

  // Publicar u ocultar sin abrir el formulario.
  async function handleToggleVisible(offer) {
    setTogglingId(offer.id)
    try {
      await updateOffer(offer.id, {
        name: offer.name,
        description: offer.description,
        price: Number(offer.price),
        isVisible: !offer.is_visible,
      })
      await offersQuery.refetch()
      toast.success(offer.is_visible ? 'La oferta ya no se ve en la landing.' : 'Oferta publicada en la landing.')
    } catch (err) {
      await alert({ title: 'No se pudo cambiar la visibilidad', message: getFriendlyError(err) })
    } finally {
      setTogglingId(null)
    }
  }

  async function handleDelete(offer) {
    const confirmed = await confirm({
      title: 'Eliminar oferta',
      message: `¿Eliminar la oferta ${offer.name}? Deja de verse en la landing. Esta acción no se puede deshacer.`,
      confirmLabel: 'Eliminar',
      variant: 'danger',
    })
    if (!confirmed) return

    setDeletingId(offer.id)
    try {
      await deleteOffer(offer.id)
      await offersQuery.refetch()
      toast.success('Oferta eliminada correctamente.')
    } catch (err) {
      await alert({ title: 'No se pudo eliminar', message: getFriendlyError(err) })
    } finally {
      setDeletingId(null)
    }
  }

  const panelInfo = panel && describe(panel.platformIds)

  return (
    <div>
      <PageHeader
        icon={IconTag}
        title="Ofertas"
        actions={
          tab === 'combos' && (
            <Button onClick={openBuilder}>
              <IconPlusCircle />
              Armar un combo
            </Button>
          )
        }
      />

      <div role="tablist" aria-label="Secciones de Ofertas" className="mb-6 flex gap-1 border-b border-gray-200 dark:border-violet-500/15">
        {TABS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            role="tab"
            id={`offers-tab-${value}`}
            aria-selected={tab === value}
            aria-controls={`offers-panel-${value}`}
            onClick={() => setTab(value)}
            className={`-mb-px border-b-2 px-4 py-2.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-violet-500 ${
              tab === value
                ? 'border-violet-600 text-violet-700 dark:border-violet-400 dark:text-violet-300'
                : 'border-transparent text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-100'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'promociones' && (
        <div role="tabpanel" id="offers-panel-promociones" aria-labelledby="offers-tab-promociones">
          <PromotionsTab
            key={imagesClosed}
            platforms={platforms}
            combos={published.map((offer) => {
              const info = describe(offer.platformIds)
              return { offer, platforms: info.platforms, sumSale: info.sumSale }
            })}
            onCreateComboImage={({ offer, platforms: parts, sumSale }) => setImageOffer({ ...offer, sumSale, platforms: parts })}
          />
        </div>
      )}

      <div role="tabpanel" id="offers-panel-combos" aria-labelledby="offers-tab-combos" hidden={tab !== 'combos'}>

      <h2 className="mb-3 text-lg font-bold text-gray-900 dark:text-gray-50">Mis ofertas</h2>
      {offersQuery.error ? (
        <ErrorBanner error={offersQuery.error} className="mb-6" />
      ) : published.length === 0 ? (
        <p className="mb-8 text-sm text-gray-500 dark:text-gray-400">
          Aún no tiene ofertas. Elija una de las sugeridas o arme un combo propio; se guardan ocultas hasta que usted las publique.
        </p>
      ) : (
        <ul className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {published.map((offer) => {
            const info = describe(offer.platformIds)
            return (
              <li key={offer.id}>
                <PublishedOfferCard
                  offer={offer}
                  platforms={info.platforms}
                  sumSale={info.sumSale}
                  verdict={judgePrice(Number(offer.price), info.cost, MIN_MARGIN)}
                  onEdit={openEdit}
                  onCreateImage={(target) => setImageOffer({ ...target, sumSale: info.sumSale, platforms: info.platforms })}
                  onToggleVisible={handleToggleVisible}
                  suggestedPrice={getSuggestedPrice(offer.platformIds)}
                  onApplySuggestedPrice={handleApplySuggestedPrice}
                  isToggling={togglingId === offer.id}
                  onDelete={handleDelete}
                  isDeleting={deletingId === offer.id}
                />
              </li>
            )
          })}
        </ul>
      )}

      <h2 className="mb-3 text-lg font-bold text-gray-900 dark:text-gray-50">Sugeridas</h2>
      {offers.length === 0 ? (
        <EmptyState
          icon={IconTag}
          title={published.length > 0 ? 'No quedan sugerencias' : 'Faltan plataformas con cuentas'}
          message={
            published.length > 0
              ? 'Todas las combinaciones posibles ya están publicadas.'
              : 'Para armar combos se necesitan al menos dos plataformas con una cuenta activa cada una.'
          }
        />
      ) : (
        <>
          <p className="mb-3 text-sm text-gray-500 dark:text-gray-400">
            {offers.length} {offers.length === 1 ? 'combinación se puede ofrecer' : 'combinaciones se pueden ofrecer'} con
            este margen.
          </p>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {offers.map((offer) => (
              <li key={offer.platforms.map((platform) => platform.id).join('-')}>
                <OfferCard offer={offer} onPublish={openPublish} />
              </li>
            ))}
          </ul>
        </>
      )}

      {withoutCost.length > 0 && offers.length > 0 && (
        <p className="mt-6 text-sm text-gray-500 dark:text-gray-400">
          Sin cuentas activas, no entran en ningún combo: {withoutCost.map((platform) => platform.name).join(', ')}.
        </p>
      )}

      </div>

      <ComboImagePanel
        offer={imageOffer}
        onClose={() => {
          setImageOffer(null)
          setImagesClosed((value) => value + 1)
        }}
      />

      <SidePanel
        isOpen={Boolean(panel) || isBuilding}
        onClose={closePanel}
        title={isBuilding ? 'Armar un combo' : panel?.initialValues.id ? 'Editar oferta' : 'Crear oferta'}
      >
        {isBuilding && (
          <ComboBuilder
            platforms={platforms}
            unitCosts={unitCosts}
            publishedKeys={publishedKeys}
            minMargin={MIN_MARGIN}
            onContinue={continueFromBuilder}
            onCancel={closePanel}
          />
        )}
        {panel && (
          <>
            <ErrorBanner error={actionError} className="mb-4" />
            <OfferForm
              key={panel.initialValues.id ?? 'create'}
              platforms={panelInfo.platforms}
              cost={panelInfo.cost}
              sumSale={panelInfo.sumSale}
              minMargin={MIN_MARGIN}
              initialValues={panel.initialValues}
              submitLabel={panel.initialValues.id ? 'Guardar cambios' : 'Crear oferta'}
              onSubmit={handleSubmit}
              onCancel={closePanel}
              isSubmitting={isSubmitting}
            />
          </>
        )}
      </SidePanel>
    </div>
  )
}

export default OffersPage
