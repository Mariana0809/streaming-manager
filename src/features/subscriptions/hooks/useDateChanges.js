import { useCallback, useState } from 'react'
import { getDateChanges } from '../services/subscriptionsService'

export function useDateChanges(subscriptionId) {
  const [changes, setChanges] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  const load = useCallback(() => {
    setIsLoading(true)
    setError(null)
    return getDateChanges(subscriptionId)
      .then(setChanges)
      .catch(setError)
      .finally(() => setIsLoading(false))
  }, [subscriptionId])

  return { changes, isLoading, error, load }
}
