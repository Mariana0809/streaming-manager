import { supabase } from '../../../lib/supabaseClient'
import { AppError } from '../../../utils/errors'

export async function getClients() {
  const { data, error } = await supabase.from('clients').select('*')

  if (error) throw error

  return data
}

export async function createClient(client) {
  const { data, error } = await supabase
    .from('clients')
    .insert(client)
    .select()
    .single()

  if (error) throw error

  return data
}

export async function getClientById(id) {
  const { data, error } = await supabase
    .from('clients')
    .select('*')
    .eq('id', id)
    .single()

  if (error) throw error

  return data
}

export async function updateClient(id, updates) {
  const { data, error } = await supabase
    .from('clients')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error

  return data
}

export async function deleteClient(id) {
  const { error } = await supabase.from('clients').delete().eq('id', id)

  if (error) {
    // 23503 = foreign_key_violation: el cliente tiene suscripciones que lo referencian
    if (error.code === '23503') {
      throw new AppError(
        'No es posible eliminar este cliente porque tiene suscripciones asociadas. Elimine o reasigne esas suscripciones primero.'
      )
    }
    throw error
  }
}
