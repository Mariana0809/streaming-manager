import { supabase } from '../../../lib/supabaseClient'

// Ofertas visibles que ve cualquiera. Vienen de la función pública get_public_offers:
// solo nombre, descripción, precio y plataformas; nunca costos ni ganancias.
export async function getPublicOffers() {
  const { data, error } = await supabase.rpc('get_public_offers')

  if (error) throw error

  return (data ?? []).map((offer) => {
    const platforms = (offer.platforms ?? []).map((platform) => ({
      id: platform.id,
      name: platform.name,
      iconUrl: platform.icon_url,
      salePrice: Number(platform.sale_price),
    }))
    const separatePrice = platforms.reduce((total, platform) => total + platform.salePrice, 0)
    const price = Number(offer.price)

    return {
      id: offer.id,
      name: offer.name,
      description: offer.description ?? null,
      price,
      separatePrice,
      savings: Math.max(separatePrice - price, 0),
      platforms,
    }
  })
}
