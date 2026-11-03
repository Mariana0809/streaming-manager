import { supabase } from '../../../lib/supabaseClient'

// Catálogo que ve cualquiera, sin iniciar sesión. Viene de una función de la
// base (get_public_catalog) que devuelve solo nombre, ícono, precio y cuántos
// perfiles libres quedan: las tablas siguen cerradas para quien no tiene sesión.
export async function getPublicCatalog() {
  const { data, error } = await supabase.rpc('get_public_catalog')

  if (error) throw error

  return (data ?? []).map((platform) => ({
    id: platform.id,
    name: platform.name,
    iconUrl: platform.icon_url,
    salePrice: Number(platform.sale_price),
    description: platform.description ?? null,
    isAvailable: platform.free_profiles > 0,
  }))
}
