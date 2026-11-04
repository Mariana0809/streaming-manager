import { useCallback, useEffect, useState } from 'react'
import { getOffers } from '../services/offersService'

export function useOffers() {
  const [offers, setOffers] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchOffers = useCallback(
    () =>
      getOffers()
        .then((data) => {
          setOffers(data)
          setError(null)
        })
        .catch(setError)
        .finally(() => setIsLoading(false)),
    []
  )

  useEffect(() => {
    fetchOffers()
  }, [fetchOffers])

  const refetch = useCallback(() => {
    setIsLoading(true)
    return fetchOffers()
  }, [fetchOffers])

  return { offers, isLoading, error, refetch }
}
