import { supabase } from '../../../lib/supabaseClient'

export async function getAccounts() {
  const { data, error } = await supabase
    .from('accounts')
    .select('*, platforms(name, icon_url, sale_price)')

  if (error) throw error

  return data
}

export async function getAccountById(id) {
  const { data, error } = await supabase
    .from('accounts')
    .select('*, platforms(name, icon_url, sale_price)')
    .eq('id', id)
    .single()

  if (error) throw error

  return data
}

export async function createAccount(account) {
  const { data, error } = await supabase
    .from('accounts')
    .insert(account)
    .select('*, platforms(name, icon_url, sale_price)')
    .single()

  if (error) throw error

  return data
}

export async function updateAccount(id, updates) {
  const { data, error } = await supabase
    .from('accounts')
    .update(updates)
    .eq('id', id)
    .select('*, platforms(name, icon_url, sale_price)')
    .single()

  if (error) throw error

  return data
}

export async function deleteAccount(id) {
  const { error } = await supabase.from('accounts').delete().eq('id', id)

  if (error) {
    // 23503 = foreign_key_violation: la cuenta tiene suscripciones que la referencian
    if (error.code === '23503') {
      throw new Error(
        'No se puede borrar esta cuenta porque tiene suscripciones asociadas. Borrá o reasigná esas suscripciones primero.'
      )
    }
    throw error
  }
}
