import { useCallback, useEffect, useState } from 'react'
import { getPaymentHistory } from '../services/subscriptionsService'

export function usePaymentHistory(subscriptionId) {
  const [payments, setPayments] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    getPaymentHistory(subscriptionId)
      .then(setPayments)
      .catch(setError)
      .finally(() => setIsLoading(false))
  }, [subscriptionId])

  const refetch = useCallback(() => {
    setIsLoading(true)
    return getPaymentHistory(subscriptionId)
      .then(setPayments)
      .catch(setError)
      .finally(() => setIsLoading(false))
  }, [subscriptionId])

  return { payments, isLoading, error, refetch }
}
