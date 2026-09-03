import { useCallback, useEffect, useState } from 'react'
import { getAccountById } from '../services/accountsService'

export function useAccount(id) {
  const [account, setAccount] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchAccount = useCallback(
    () =>
      getAccountById(id)
        .then((data) => {
          setAccount(data)
          setError(null)
        })
        .catch(setError)
        .finally(() => setIsLoading(false)),
    [id]
  )

  useEffect(() => {
    fetchAccount()
  }, [fetchAccount])

  const refetch = useCallback(() => {
    setIsLoading(true)
    return fetchAccount()
  }, [fetchAccount])

  return { account, isLoading, error, refetch }
}
