import { useCallback, useEffect, useState } from 'react'
import { getPlatformById } from '../services/platformsService'

export function usePlatform(id) {
  const [platform, setPlatform] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchPlatform = useCallback(
    () =>
      getPlatformById(id)
        .then((data) => {
          setPlatform(data)
          setError(null)
        })
        .catch(setError)
        .finally(() => setIsLoading(false)),
    [id]
  )

  useEffect(() => {
    fetchPlatform()
  }, [fetchPlatform])

  const refetch = useCallback(() => {
    setIsLoading(true)
    return fetchPlatform()
  }, [fetchPlatform])

  return { platform, isLoading, error, refetch }
}
