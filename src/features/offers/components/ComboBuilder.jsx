import { useState } from 'react'
import Button from '../../../components/Button'
import Checkbox from '../../../components/Checkbox'
import PlatformIcon from '../../../components/PlatformIcon'
import { formatPrice } from '../../../utils/formatPrice'
import { COMBO_DISCOUNT, priceCombo, STATUS } from '../utils/comboPricing'
import { getOfferKey } from '../utils/publishedOffers'

// Primer paso para armar un combo a gusto: elegir las plataformas. Propone un precio
// con la misma regla de las sugeridas (descuento justo sin bajar de su margen) y se
// ajusta después en el formulario. Un combo ya publicado no se puede repetir.
function ComboBuilder({ platforms, unitCosts, publishedKeys, minMargin, onContinue, onCancel }) {
  const [selectedIds, setSelectedIds] = useState([])
  const selected = platforms.filter((platform) => selectedIds.includes(platform.id))
  const isPublished = publishedKeys.has(getOfferKey(selectedIds))
  const canContinue = selected.length >= 2 && !isPublished

  const sumSale = selected.reduce((total, platform) => total + Number(platform.sale_price), 0)
  const allHaveCost = selected.every((platform) => unitCosts.has(platform.id))
  const priced =
    selected.length >= 2 && allHaveCost
      ? priceCombo(
          selected.map((platform) => ({
            salePrice: Number(platform.sale_price),
            unitCost: unitCosts.get(platform.id),
          })),
          { minMargin }
        )
      : null
  const suggestedPrice = priced ? priced.price : sumSale

  function toggle(platformId) {
    setSelectedIds((current) =>
      current.includes(platformId) ? current.filter((id) => id !== platformId) : [...current, platformId]
    )
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 space-y-4 overflow-y-auto pb-4">
        <p className="text-sm text-gray-600 dark:text-gray-300">Elija dos o más plataformas para el combo.</p>

        <ul className="flex flex-col gap-2">
          {platforms.map((platform) => (
            <li key={platform.id} className="rounded-xl border border-gray-200 p-3 dark:border-gray-700">
              <Checkbox
                checked={selectedIds.includes(platform.id)}
                onChange={() => toggle(platform.id)}
                label={
                  <span className="flex items-center gap-3">
                    <PlatformIcon name={platform.name} iconUrl={platform.icon_url} size="sm" />
                    <span>
                      {platform.name}
                      <span className="ml-2 text-gray-500 dark:text-gray-400">{formatPrice(Number(platform.sale_price))}</span>
                    </span>
                  </span>
                }
              />
            </li>
          ))}
        </ul>

        {selected.length >= 2 && (
          <div className="rounded-xl bg-violet-50/70 p-3.5 text-sm ring-1 ring-violet-100 dark:bg-violet-500/5 dark:ring-violet-500/15">
            <p className="text-gray-600 dark:text-gray-300">Por separado suman {formatPrice(sumSale)}.</p>
            <p className="font-semibold text-gray-900 dark:text-gray-50">
              Precio sugerido: {formatPrice(suggestedPrice)}
            </p>
            {priced && priced.status !== STATUS.NOT_WORTH && (
              <p className="text-gray-600 dark:text-gray-300">
                {priced.status === STATUS.RECOMMENDED
                  ? `Lleva el descuento normal de ${Math.round(COMBO_DISCOUNT * 100)} %.`
                  : `Descuento ajustado a ${Math.round(priced.savingsRate * 100)} % para cuidar su ganancia mínima.`}
              </p>
            )}
            {!allHaveCost && (
              <p className="mt-1 text-amber-600 dark:text-amber-400">
                Alguna plataforma no tiene cuentas activas: no se puede calcular su ganancia. Revise el precio.
              </p>
            )}
            {priced?.status === STATUS.NOT_WORTH && (
              <p className="mt-1 text-amber-600 dark:text-amber-400">
                Con sus costos no queda un descuento real sin bajar de su margen mínimo. Se propone el precio de lista.
              </p>
            )}
            {isPublished && (
              <p className="mt-1 text-red-600 dark:text-red-400">Ya publicó un combo con estas plataformas.</p>
            )}
          </div>
        )}
      </div>

      <div className="-mx-5 flex shrink-0 gap-3 px-5 pb-6 pt-3">
        <Button variant="outline" onClick={onCancel} className="grow basis-0">
          Cancelar
        </Button>
        <Button
          disabled={!canContinue}
          onClick={() => onContinue({ platformIds: selected.map((platform) => platform.id), price: suggestedPrice })}
          className="grow-2 basis-0"
        >
          Continuar
        </Button>
      </div>
    </div>
  )
}

export default ComboBuilder
