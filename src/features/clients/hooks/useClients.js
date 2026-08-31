import { useCallback, useEffect, useState } from 'react'
import { getClients } from '../services/clientsService'

export function useClients() {
  const [clients, setClients] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    getClients()
      .then(setClients)
      .catch(setError)
      .finally(() => setIsLoading(false))
  }, [])

  const refetch = useCallback(() => {
    setIsLoading(true)
    return getClients()
      .then(setClients)
      .catch(setError)
      .finally(() => setIsLoading(false))
  }, [])

  return { clients, isLoading, error, refetch }
}
