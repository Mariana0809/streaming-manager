import { useEffect, useState } from 'react'
import { getPublicOffers } from '../services/offersService'

// Si falla (por ejemplo, la función aún no existe en la base) la landing simplemente
// no muestra la sección de combos: no vale la pena un error para algo opcional.
export function usePublicOffers() {
  const [offers, setOffers] = useState([])

  useEffect(() => {
    let cancelled = false
    getPublicOffers()
      .then((data) => {
        if (!cancelled) setOffers(data)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  return offers
}
