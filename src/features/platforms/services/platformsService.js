import { supabase } from '../../../lib/supabaseClient'
import { AppError } from '../../../utils/errors'

export async function getPlatforms() {
  const { data, error } = await supabase.from('platforms').select('*')

  if (error) throw error

  return data
}

export async function getPlatformById(id) {
  const { data, error } = await supabase.from('platforms').select('*').eq('id', id).single()

  if (error) throw error

  return data
}

async function uploadIcon(file) {
  const fileExt = file.name.split('.').pop()
  const filePath = `${crypto.randomUUID()}.${fileExt}`

  const { error: uploadError } = await supabase.storage
    .from('platform-icons')
    .upload(filePath, file)

  if (uploadError) throw uploadError

  const { data } = supabase.storage.from('platform-icons').getPublicUrl(filePath)

  return data.publicUrl
}

// La descripción vacía se guarda como null, no como texto en blanco. Si no viene
// (undefined) no se toca la columna: así guardar una plataforma sin tocar la
// descripción funciona aunque esa columna todavía no exista en la base.
function toDescription(description) {
  const text = description?.trim()
  return text ? text : null
}

export async function createPlatform({ name, salePrice, isPublic, description, iconFile }) {
  const values = { name, sale_price: salePrice, is_public: isPublic }
  if (description !== undefined) values.description = toDescription(description)
  if (iconFile) {
    values.icon_url = await uploadIcon(iconFile)
  }

  const { data, error } = await supabase.from('platforms').insert(values).select().single()

  if (error) throw error

  return data
}

export async function updatePlatform(id, { name, salePrice, isPublic, description, iconFile }) {
  const values = { name, sale_price: salePrice, is_public: isPublic }
  if (description !== undefined) values.description = toDescription(description)
  if (iconFile) {
    values.icon_url = await uploadIcon(iconFile)
  }

  const { data, error } = await supabase
    .from('platforms')
    .update(values)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error

  return data
}

export async function deletePlatform(id) {
  const { error } = await supabase.from('platforms').delete().eq('id', id)

  if (error) {
    // 23503 = foreign_key_violation: hay cuentas que referencian esta plataforma
    if (error.code === '23503') {
      throw new AppError(
        'No es posible eliminar esta plataforma porque tiene cuentas asociadas. Elimine o reasigne esas cuentas primero.'
      )
    }
    throw error
  }
}
