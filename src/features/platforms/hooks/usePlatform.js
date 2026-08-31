import { useCallback, useEffect, useState } from 'react'
import { getPlatformById } from '../services/platformsService'

export function usePlatform(id) {
  const [platform, setPlatform] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    getPlatformById(id)
      .then(setPlatform)
      .catch(setError)
      .finally(() => setIsLoading(false))
  }, [id])

  const refetch = useCallback(() => {
    setIsLoading(true)
    return getPlatformById(id)
      .then(setPlatform)
      .catch(setError)
      .finally(() => setIsLoading(false))
  }, [id])

  return { platform, isLoading, error, refetch }
}
