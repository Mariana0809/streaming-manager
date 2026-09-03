import { useCallback, useEffect, useState } from 'react'
import { getPaymentHistory } from '../services/subscriptionsService'

export function usePaymentHistory(subscriptionId) {
  const [payments, setPayments] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchPayments = useCallback(
    () =>
      getPaymentHistory(subscriptionId)
        .then((data) => {
          setPayments(data)
          setError(null)
        })
        .catch(setError)
        .finally(() => setIsLoading(false)),
    [subscriptionId]
  )

  useEffect(() => {
    fetchPayments()
  }, [fetchPayments])

  const refetch = useCallback(() => {
    setIsLoading(true)
    return fetchPayments()
  }, [fetchPayments])

  return { payments, isLoading, error, refetch }
}
