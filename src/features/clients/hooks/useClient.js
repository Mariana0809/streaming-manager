import { useCallback, useEffect, useState } from 'react'
import { getClientById } from '../services/clientsService'

export function useClient(id) {
  const [client, setClient] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    getClientById(id)
      .then(setClient)
      .catch(setError)
      .finally(() => setIsLoading(false))
  }, [id])

  const refetch = useCallback(() => {
    setIsLoading(true)
    return getClientById(id)
      .then(setClient)
      .catch(setError)
      .finally(() => setIsLoading(false))
  }, [id])

  return { client, isLoading, error, refetch }
}
