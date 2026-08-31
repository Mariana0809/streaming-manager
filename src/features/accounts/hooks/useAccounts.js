import { useCallback, useEffect, useState } from 'react'
import { getAccounts } from '../services/accountsService'

export function useAccounts() {
  const [accounts, setAccounts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    getAccounts()
      .then(setAccounts)
      .catch(setError)
      .finally(() => setIsLoading(false))
  }, [])

  const refetch = useCallback(() => {
    setIsLoading(true)
    return getAccounts()
      .then(setAccounts)
      .catch(setError)
      .finally(() => setIsLoading(false))
  }, [])

  return { accounts, isLoading, error, refetch }
}
