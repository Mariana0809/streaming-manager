import { useEffect, useState } from 'react'
import { getPaymentsThisMonth } from '../services/subscriptionsService'

export function usePaymentsThisMonth() {
  const [payments, setPayments] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    getPaymentsThisMonth()
      .then(setPayments)
      .catch(setError)
      .finally(() => setIsLoading(false))
  }, [])

  return { payments, isLoading, error }
}
