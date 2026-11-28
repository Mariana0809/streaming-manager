import { supabase } from '../../../lib/supabaseClient'
import { AppError } from '../../../utils/errors'

// 23505 = unique_violation: ya existe un proveedor con ese nombre
function translateSaveError(error) {
  if (error.code === '23505') {
    return new AppError('Ya existe un proveedor con ese nombre. Use otro nombre o edite el existente.')
  }
  return error
}

export async function getProviders() {
  const { data, error } = await supabase.from('providers').select('*').order('name')

  if (error) throw error

  return data
}

export async function createProvider(provider) {
  const { data, error } = await supabase
    .from('providers')
    .insert(provider)
    .select()
    .single()

  if (error) throw translateSaveError(error)

  return data
}

export async function updateProvider(id, updates) {
  const { data, error } = await supabase
    .from('providers')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) throw translateSaveError(error)

  return data
}

export async function deleteProvider(id) {
  const { error } = await supabase.from('providers').delete().eq('id', id)

  if (error) {
    // 23503 = foreign_key_violation: el proveedor tiene cuentas que lo referencian
    if (error.code === '23503') {
      throw new AppError(
        'No es posible eliminar este proveedor porque tiene cuentas asociadas. Cambie el proveedor de esas cuentas primero.'
      )
    }
    throw error
  }
}
