// Cupo de una cuenta: de 1 a 5 perfiles. Una cuenta empieza con los perfiles que el
// proveedor entregó y crece cuando entrega otro de la misma cuenta. Si cambia el
// tope, hay que cambiarlo también en supabase/perfiles-de-1-a-5.sql y en la
// restricción de `accounts`.
export const MAX_PROFILES = 5
export const PROFILE_OPTIONS = Array.from({ length: MAX_PROFILES }, (_, index) => index + 1)
export const DEFAULT_MAX_PROFILES = 1

export function isValidMaxProfiles(value) {
  const count = Number(value)
  return Number.isInteger(count) && count >= 1 && count <= MAX_PROFILES
}
