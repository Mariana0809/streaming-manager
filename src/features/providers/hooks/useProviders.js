import { useCallback, useEffect, useState } from 'react'
import { getProviders } from '../services/providersService'

export function useProviders() {
  const [providers, setProviders] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchProviders = useCallback(
    () =>
      getProviders()
        .then((data) => {
          setProviders(data)
          setError(null)
        })
        .catch(setError)
        .finally(() => setIsLoading(false)),
    []
  )

  useEffect(() => {
    fetchProviders()
  }, [fetchProviders])

  const refetch = useCallback(() => {
    setIsLoading(true)
    return fetchProviders()
  }, [fetchProviders])

  return { providers, isLoading, error, refetch }
}
