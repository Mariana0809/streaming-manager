import { useCallback, useEffect, useState } from 'react'
import { getSubscriptionById } from '../services/subscriptionsService'

export function useSubscription(id) {
  const [subscription, setSubscription] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchSubscription = useCallback(
    () =>
      getSubscriptionById(id)
        .then((data) => {
          setSubscription(data)
          setError(null)
        })
        .catch(setError)
        .finally(() => setIsLoading(false)),
    [id]
  )

  useEffect(() => {
    fetchSubscription()
  }, [fetchSubscription])

  const refetch = useCallback(() => {
    setIsLoading(true)
    return fetchSubscription()
  }, [fetchSubscription])

  return { subscription, isLoading, error, refetch }
}
