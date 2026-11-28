import { supabase } from '../../../lib/supabaseClient'
import { AppError } from '../../../utils/errors'
import { addDays, daysBetween, getMonthRange } from '../../../utils/dateMath'
import { validatePin } from '../../../utils/pinRules'
import { getSubscriptionPrice } from '../utils/subscriptionPrice'

const MIN_SUBSCRIPTION_DAYS = 30

// Registra un pago para una suscripción y la marca como pagada.
async function recordPayment(subscriptionId, amount) {
  const { error } = await supabase.from('subscription_payments').insert({
    subscription_id: subscriptionId,
    amount,
  })

  if (error) throw error
}

export async function getSubscriptions() {
  const { data, error } = await supabase
    .from('subscriptions')
    .select('*, clients(name, phone), accounts(email, platforms(name, icon_url, sale_price)), subscription_payments(id)')

  if (error) throw error

  // Con pagos registrados no se puede eliminar (ver deleteSubscription): la
  // lista solo necesita saber si hay alguno, no el detalle.
  return data.map(({ subscription_payments: payments, ...subscription }) => ({
    ...subscription,
    has_payments: payments.length > 0,
  }))
}

export async function getSubscriptionById(id) {
  const { data, error } = await supabase
    .from('subscriptions')
    // Acá sí traemos la contraseña de la cuenta (a diferencia de getSubscriptions,
    // que es la lista) porque el detalle la muestra para que la revendedora
    // pueda compartirla con el cliente.
    .select('*, clients(name, phone), accounts(email, password, platforms(name, icon_url, sale_price))')
    .eq('id', id)
    .single()

  if (error) throw error

  return data
}

// Revisa que la cuenta todavía tenga cupo libre antes de asignarle un cliente más.
// excludeSubscriptionId sirve para no contar la propia suscripción que se está editando.
async function assertAccountHasCapacity(accountId, excludeSubscriptionId) {
  const { data: account, error: accountError } = await supabase
    .from('accounts')
    .select('max_profiles')
    .eq('id', accountId)
    .single()

  if (accountError) throw accountError

  let query = supabase
    .from('subscriptions')
    .select('id', { count: 'exact', head: true })
    .eq('account_id', accountId)
    .eq('is_active', true)

  if (excludeSubscriptionId) {
    query = query.neq('id', excludeSubscriptionId)
  }

  const { count, error: countError } = await query

  if (countError) throw countError

  if (count >= account.max_profiles) {
    throw new AppError(
      `Esta cuenta ya tiene ${count} de ${account.max_profiles} perfiles ocupados. No hay cupo disponible.`
    )
  }
}

// La suscripción siempre dura al menos 30 días desde el inicio. Se puede
// extender más (por atrasos, con motivo), pero nunca ser más corta.
function assertMinimumDuration(startDate, endDate) {
  if (daysBetween(startDate, endDate) < MIN_SUBSCRIPTION_DAYS) {
    throw new AppError(`La suscripción debe durar al menos ${MIN_SUBSCRIPTION_DAYS} días desde la fecha de inicio.`)
  }
}

// El PIN es numérico y su largo permitido depende de la plataforma de la cuenta.
async function assertValidPin(accountId, pin) {
  if (!pin) return

  const { data: account, error } = await supabase
    .from('accounts')
    .select('platforms(name)')
    .eq('id', accountId)
    .single()

  if (error) throw error

  const pinError = validatePin(pin, account.platforms?.name)
  if (pinError) throw new AppError(pinError)
}

export async function createSubscription(subscription) {
  await assertAccountHasCapacity(subscription.account_id)
  assertMinimumDuration(subscription.start_date, subscription.end_date)
  await assertValidPin(subscription.account_id, subscription.pin)

  const { data, error } = await supabase
    .from('subscriptions')
    .insert(subscription)
    .select('*, clients(name), accounts(email, platforms(name, icon_url, sale_price))')
    .single()

  if (error) throw error

  // Si ya se creó marcada como pagada, ese primer pago también queda registrado.
  if (subscription.is_paid) {
    await recordPayment(data.id, getSubscriptionPrice(data))
  }

  return data
}

// Al marcar como pagada una suscripción que no lo estaba se registra el cobro
// (con el precio que le corresponde), igual que al darla de alta ya pagada: si
// no, el reporte de ingresos quedaría corto. La renovación registra su propio
// pago, por eso pasa `recordPaymentOnPaid: false`.
export async function updateSubscription(id, updates, { recordPaymentOnPaid = true } = {}) {
  if (updates.account_id) {
    await assertAccountHasCapacity(updates.account_id, id)
  }

  const { data: current, error: currentError } = await supabase
    .from('subscriptions')
    .select('account_id, start_date, end_date, is_paid')
    .eq('id', id)
    .single()

  if (currentError) throw currentError

  // Destildar no deshace el pago ya registrado y volver a tildar registraría otro:
  // una vez pagada, el siguiente cobro se registra con la renovación.
  if (updates.is_paid === false && current.is_paid === true) {
    throw new AppError('Una suscripción pagada no puede volver a "No pagó". Para registrar otro cobro, use Renovar.')
  }

  const effectiveAccountId = updates.account_id ?? current.account_id
  const effectiveStartDate = updates.start_date ?? current.start_date
  const effectiveEndDate = updates.end_date ?? current.end_date

  assertMinimumDuration(effectiveStartDate, effectiveEndDate)

  if (updates.pin !== undefined) {
    await assertValidPin(effectiveAccountId, updates.pin)
  }

  // Si la fecha de vencimiento cambió, hay que guardar por qué.
  if (updates.end_date && current.end_date !== updates.end_date) {
    if (!updates.date_change_reason) {
      throw new AppError('Para cambiar la fecha de vencimiento debe indicar el motivo.')
    }

    const { error: logError } = await supabase.from('subscription_date_changes').insert({
      subscription_id: id,
      previous_end_date: current.end_date,
      new_end_date: updates.end_date,
      reason: updates.date_change_reason,
    })

    if (logError) throw logError
  }

  // date_change_reason no es una columna de subscriptions, no se envía al update.
  const subscriptionUpdates = { ...updates }
  delete subscriptionUpdates.date_change_reason

  const { data, error } = await supabase
    .from('subscriptions')
    .update(subscriptionUpdates)
    .eq('id', id)
    .select('*, clients(name), accounts(email, platforms(name, icon_url, sale_price))')
    .single()

  if (error) throw error

  // `=== false` y no `!current.is_paid`: solo cuenta pasar de "no pagó" a "pagó".
  if (recordPaymentOnPaid && updates.is_paid === true && current.is_paid === false) {
    await recordPayment(id, getSubscriptionPrice(data))
  }

  return data
}

// Desactivar libera el perfil de la cuenta; reactivar lo vuelve a ocupar, por
// eso exige cupo. La baja conserva los pagos, a diferencia de eliminar.
export async function setSubscriptionActive(id, isActive) {
  if (isActive) {
    const { data: current, error: currentError } = await supabase
      .from('subscriptions')
      .select('account_id')
      .eq('id', id)
      .single()

    if (currentError) throw currentError

    await assertAccountHasCapacity(current.account_id, id)
  }

  const { error } = await supabase.from('subscriptions').update({ is_active: isActive }).eq('id', id)

  if (error) throw error
}

export async function getDateChanges(subscriptionId) {
  const { data, error } = await supabase
    .from('subscription_date_changes')
    .select('*')
    .eq('subscription_id', subscriptionId)
    .order('changed_at', { ascending: false })

  if (error) throw error

  return data
}

// Todos los pagos registrados dentro del mes calendario actual, con la
// plataforma de cada uno (para el reporte de ganancias del Dashboard).
export async function getPaymentsThisMonth() {
  return getPaymentsInRange(getMonthRange())
}

// Pagos con fecha entre `start` y `end` (ambas inclusive, "YYYY-MM-DD").
export async function getPaymentsInRange({ start, end }) {
  const { data, error } = await supabase
    .from('subscription_payments')
    .select('amount, paid_at, subscriptions(clients(name), accounts(cost_price, platforms(name, icon_url)))')
    .gte('paid_at', start)
    .lte('paid_at', end)

  if (error) throw error

  return data
}

export async function getPaymentHistory(subscriptionId) {
  const { data, error } = await supabase
    .from('subscription_payments')
    .select('*')
    .eq('subscription_id', subscriptionId)
    .order('paid_at', { ascending: false })

  if (error) throw error

  return data
}

// Renovación rápida: siempre extiende 30 días desde el vencimiento anterior
// (aunque ya esté vencida hace tiempo, porque el cliente pudo haber seguido
// usando la cuenta sin que todavía se confirme si renovó o no), marca la
// suscripción como pagada, y registra el pago con el precio que le corresponde
// (el acordado con ese cliente, o el de lista de la plataforma).
export async function renewSubscription(id) {
  const { data: current, error: currentError } = await supabase
    .from('subscriptions')
    .select('end_date, price, accounts(platforms(sale_price))')
    .eq('id', id)
    .single()

  if (currentError) throw currentError

  const newEndDate = addDays(current.end_date, MIN_SUBSCRIPTION_DAYS)

  const updated = await updateSubscription(id, {
    end_date: newEndDate,
    is_paid: true,
    date_change_reason: `Renovación rápida (+${MIN_SUBSCRIPTION_DAYS} días)`,
  }, { recordPaymentOnPaid: false })

  await recordPayment(id, getSubscriptionPrice(current))

  return updated
}

// Si esta era la última suscripción de la cuenta, nadie la está usando —
// se desactiva sola, y queda disponible para reactivarla a mano cuando haga falta.
async function deactivateAccountIfUnused(accountId) {
  const { count, error: countError } = await supabase
    .from('subscriptions')
    .select('id', { count: 'exact', head: true })
    .eq('account_id', accountId)

  if (countError) throw countError
  if (count > 0) return

  const { error: updateError } = await supabase.from('accounts').update({ is_active: false }).eq('id', accountId)

  if (updateError) throw updateError
}

export async function deleteSubscription(id) {
  const { data: subscription, error: fetchError } = await supabase
    .from('subscriptions')
    .select('account_id')
    .eq('id', id)
    .single()

  if (fetchError) throw fetchError

  const { error } = await supabase.from('subscriptions').delete().eq('id', id)

  if (error) {
    // 23503 = foreign_key_violation: los pagos cobrados protegen la suscripción
    if (error.code === '23503') {
      throw new AppError(
        'No es posible eliminar esta suscripción porque tiene pagos registrados, que forman parte de sus reportes de ingresos. Si el cliente ya no continúa, dé de baja la suscripción en lugar de eliminarla.'
      )
    }
    throw error
  }

  await deactivateAccountIfUnused(subscription.account_id)
}
