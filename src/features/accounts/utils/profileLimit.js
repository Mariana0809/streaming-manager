// Toda cuenta tiene el mismo cupo. Si cambia, hay que cambiarlo también en
// supabase/perfiles-por-cuenta.sql y en la restricción de `accounts`.
export const PROFILES_PER_ACCOUNT = 5
