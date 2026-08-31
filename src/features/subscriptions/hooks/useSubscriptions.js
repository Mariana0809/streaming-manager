import { useCallback, useEffect, useState } from 'react'
import { getSubscriptions } from '../services/subscriptionsService'

export function useSubscriptions() {
  const [subscriptions, setSubscriptions] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    getSubscriptions()
      .then(setSubscriptions)
      .catch(setError)
      .finally(() => setIsLoading(false))
  }, [])

  const refetch = useCallback(() => {
    setIsLoading(true)
    return getSubscriptions()
      .then(setSubscriptions)
      .catch(setError)
      .finally(() => setIsLoading(false))
  }, [])

  return { subscriptions, isLoading, error, refetch }
}
