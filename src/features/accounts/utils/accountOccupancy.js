import { PROFILES_PER_ACCOUNT } from './profileLimit'

// Perfiles ocupados de cada cuenta. Solo cuentan las suscripciones activas:
// es la misma regla con la que el servicio decide si todavía hay cupo (una
// suscripción dada de baja libera su perfil).
//
// El máximo es el mismo para todas las cuentas (PROFILES_PER_ACCOUNT).
//
// Devuelve un Map de id de cuenta a { used, max, free }.
export function getAccountOccupancy(accounts, subscriptions) {
  const usedByAccount = new Map()
  for (const subscription of subscriptions ?? []) {
    if (!subscription.is_active) continue
    usedByAccount.set(subscription.account_id, (usedByAccount.get(subscription.account_id) ?? 0) + 1)
  }

  return new Map(
    (accounts ?? []).map((account) => {
      const used = usedByAccount.get(account.id) ?? 0
      const max = PROFILES_PER_ACCOUNT
      // Nunca negativo: si de algún modo hay más ocupados que el máximo, queda en 0 libres.
      return [account.id, { used, max, free: Math.max(max - used, 0) }]
    })
  )
}
