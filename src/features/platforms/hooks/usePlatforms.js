import { useCallback, useEffect, useState } from 'react'
import { getPlatforms } from '../services/platformsService'

export function usePlatforms() {
  const [platforms, setPlatforms] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    getPlatforms()
      .then(setPlatforms)
      .catch(setError)
      .finally(() => setIsLoading(false))
  }, [])

  const refetch = useCallback(() => {
    setIsLoading(true)
    return getPlatforms()
      .then(setPlatforms)
      .catch(setError)
      .finally(() => setIsLoading(false))
  }, [])

  return { platforms, isLoading, error, refetch }
}
