import { useCallback, useEffect, useState } from 'react'
import { getAccountById } from '../services/accountsService'

export function useAccount(id) {
  const [account, setAccount] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    getAccountById(id)
      .then(setAccount)
      .catch(setError)
      .finally(() => setIsLoading(false))
  }, [id])

  const refetch = useCallback(() => {
    setIsLoading(true)
    return getAccountById(id)
      .then(setAccount)
      .catch(setError)
      .finally(() => setIsLoading(false))
  }, [id])

  return { account, isLoading, error, refetch }
}
