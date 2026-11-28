import { supabase } from '../../../lib/supabaseClient'
import { AppError } from '../../../utils/errors'

// El proveedor viene junto a la cuenta para mostrarlo sin una segunda consulta.
const ACCOUNT_SELECT = '*, platforms(name, icon_url, sale_price), providers(name)'

export async function getAccounts() {
  const { data, error } = await supabase
    .from('accounts')
    .select(ACCOUNT_SELECT)

  if (error) throw error

  return data
}

export async function getAccountById(id) {
  const { data, error } = await supabase
    .from('accounts')
    .select(ACCOUNT_SELECT)
    .eq('id', id)
    .single()

  if (error) throw error

  return data
}

export async function createAccount(account) {
  const { data, error } = await supabase
    .from('accounts')
    .insert(account)
    .select(ACCOUNT_SELECT)
    .single()

  if (error) throw error

  return data
}

export async function updateAccount(id, updates) {
  const { data, error } = await supabase
    .from('accounts')
    .update(updates)
    .eq('id', id)
    .select(ACCOUNT_SELECT)
    .single()

  if (error) throw error

  return data
}

export async function deleteAccount(id) {
  const { error } = await supabase.from('accounts').delete().eq('id', id)

  if (error) {
    // 23503 = foreign_key_violation: la cuenta tiene suscripciones que la referencian
    if (error.code === '23503') {
      throw new AppError(
        'No es posible eliminar esta cuenta porque tiene suscripciones asociadas. Elimine o reasigne esas suscripciones primero.'
      )
    }
    throw error
  }
}
