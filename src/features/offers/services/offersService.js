import { supabase } from '../../../lib/supabaseClient'

// Ofertas publicadas, con los ids de sus plataformas.
export async function getOffers() {
  const { data, error } = await supabase
    .from('offers')
    .select('*, offer_platforms(platform_id)')
    .order('created_at', { ascending: false })

  if (error) throw error

  return (data ?? []).map(({ offer_platforms: links, ...offer }) => ({
    ...offer,
    platformIds: (links ?? []).map((link) => link.platform_id),
  }))
}

// La descripción vacía se guarda como null, no como texto en blanco.
function toDescription(description) {
  const text = description?.trim()
  return text ? text : null
}

export async function createOffer({ name, description, price, isVisible, platformIds }) {
  const { data: offer, error } = await supabase
    .from('offers')
    .insert({ name: name.trim(), description: toDescription(description), price, is_visible: isVisible })
    .select()
    .single()

  if (error) throw error

  const { error: linkError } = await supabase
    .from('offer_platforms')
    .insert(platformIds.map((platformId) => ({ offer_id: offer.id, platform_id: platformId })))

  if (linkError) {
    // Sin sus plataformas la oferta no sirve: se deshace para no dejarla a medias.
    await supabase.from('offers').delete().eq('id', offer.id)
    throw linkError
  }

  return offer
}

// Las plataformas de una oferta no se editan: para otro combo se publica otra oferta.
export async function updateOffer(id, { name, description, price, isVisible }) {
  const { data, error } = await supabase
    .from('offers')
    .update({ name: name.trim(), description: toDescription(description), price, is_visible: isVisible })
    .eq('id', id)
    .select()
    .single()

  if (error) throw error

  return data
}

export async function deleteOffer(id) {
  const { error } = await supabase.from('offers').delete().eq('id', id)

  if (error) throw error
}
