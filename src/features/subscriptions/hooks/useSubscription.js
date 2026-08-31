import { useCallback, useEffect, useState } from 'react'
import { getSubscriptionById } from '../services/subscriptionsService'

export function useSubscription(id) {
  const [subscription, setSubscription] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    getSubscriptionById(id)
      .then(setSubscription)
      .catch(setError)
      .finally(() => setIsLoading(false))
  }, [id])

  const refetch = useCallback(() => {
    setIsLoading(true)
    return getSubscriptionById(id)
      .then(setSubscription)
      .catch(setError)
      .finally(() => setIsLoading(false))
  }, [id])

  return { subscription, isLoading, error, refetch }
}
