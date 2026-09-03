import { useCallback, useEffect, useState } from 'react'
import { getClientById } from '../services/clientsService'

export function useClient(id) {
  const [client, setClient] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchClient = useCallback(
    () =>
      getClientById(id)
        .then((data) => {
          setClient(data)
          setError(null)
        })
        .catch(setError)
        .finally(() => setIsLoading(false)),
    [id]
  )

  useEffect(() => {
    fetchClient()
  }, [fetchClient])

  const refetch = useCallback(() => {
    setIsLoading(true)
    return fetchClient()
  }, [fetchClient])

  return { client, isLoading, error, refetch }
}
