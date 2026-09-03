import { useCallback, useEffect, useState } from 'react'
import { getAccounts } from '../services/accountsService'

export function useAccounts() {
  const [accounts, setAccounts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  // Al recibir datos limpiamos el error anterior, así un reintento exitoso
  // deja de mostrar el aviso de la vez que falló.
  const fetchAccounts = useCallback(
    () =>
      getAccounts()
        .then((data) => {
          setAccounts(data)
          setError(null)
        })
        .catch(setError)
        .finally(() => setIsLoading(false)),
    []
  )

  useEffect(() => {
    fetchAccounts()
  }, [fetchAccounts])

  const refetch = useCallback(() => {
    setIsLoading(true)
    return fetchAccounts()
  }, [fetchAccounts])

  return { accounts, isLoading, error, refetch }
}
