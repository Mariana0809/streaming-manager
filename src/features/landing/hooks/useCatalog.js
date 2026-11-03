import { useCallback, useEffect, useState } from 'react'
import { getPublicCatalog } from '../services/catalogService'

export function useCatalog() {
  const [catalog, setCatalog] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchCatalog = useCallback(
    () =>
      getPublicCatalog()
        .then((data) => {
          setCatalog(data)
          setError(null)
        })
        .catch(setError)
        .finally(() => setIsLoading(false)),
    []
  )

  useEffect(() => {
    fetchCatalog()
  }, [fetchCatalog])

  const refetch = useCallback(() => {
    setIsLoading(true)
    return fetchCatalog()
  }, [fetchCatalog])

  return { catalog, isLoading, error, refetch }
}
