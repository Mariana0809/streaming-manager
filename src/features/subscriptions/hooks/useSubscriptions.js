import { useCallback, useEffect, useState } from 'react'
import { getSubscriptions } from '../services/subscriptionsService'

export function useSubscriptions() {
  const [subscriptions, setSubscriptions] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  // Al recibir datos limpiamos el error anterior, así un reintento exitoso
  // deja de mostrar el aviso de la vez que falló.
  const fetchSubscriptions = useCallback(
    () =>
      getSubscriptions()
        .then((data) => {
          setSubscriptions(data)
          setError(null)
        })
        .catch(setError)
        .finally(() => setIsLoading(false)),
    []
  )

  useEffect(() => {
    fetchSubscriptions()
  }, [fetchSubscriptions])

  const refetch = useCallback(() => {
    setIsLoading(true)
    return fetchSubscriptions()
  }, [fetchSubscriptions])

  return { subscriptions, isLoading, error, refetch }
}
