import { useCallback, useEffect, useState } from 'react'
import { getPaymentsThisMonth } from '../services/subscriptionsService'

export function usePaymentsThisMonth() {
  const [payments, setPayments] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  // Al recibir datos limpiamos el error anterior, así un reintento exitoso
  // deja de mostrar el aviso de la vez que falló.
  const fetchPayments = useCallback(
    () =>
      getPaymentsThisMonth()
        .then((data) => {
          setPayments(data)
          setError(null)
        })
        .catch(setError)
        .finally(() => setIsLoading(false)),
    []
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
