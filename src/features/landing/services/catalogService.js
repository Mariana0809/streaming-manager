import { supabase } from '../../../lib/supabaseClient'

// Catálogo que ve cualquiera, sin iniciar sesión. Viene de una función de la
// base (get_public_catalog). Las plataformas siempre se ofrecen: los perfiles se
// piden al proveedor según lo que el cliente necesite, así que no se muestra cupo.
export async function getPublicCatalog() {
  const { data, error } = await supabase.rpc('get_public_catalog')

  if (error) throw error

  return (data ?? []).map((platform) => ({
    id: platform.id,
    name: platform.name,
    iconUrl: platform.icon_url,
    salePrice: Number(platform.sale_price),
    description: platform.description ?? null,
  }))
}
