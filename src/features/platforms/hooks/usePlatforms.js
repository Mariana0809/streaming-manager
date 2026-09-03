import { useCallback, useEffect, useState } from 'react'
import { getPlatforms } from '../services/platformsService'

export function usePlatforms() {
  const [platforms, setPlatforms] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  // Al recibir datos limpiamos el error anterior, así un reintento exitoso
  // deja de mostrar el aviso de la vez que falló.
  const fetchPlatforms = useCallback(
    () =>
      getPlatforms()
        .then((data) => {
          setPlatforms(data)
          setError(null)
        })
        .catch(setError)
        .finally(() => setIsLoading(false)),
    []
  )

  useEffect(() => {
    fetchPlatforms()
  }, [fetchPlatforms])

  const refetch = useCallback(() => {
    setIsLoading(true)
    return fetchPlatforms()
  }, [fetchPlatforms])

  return { platforms, isLoading, error, refetch }
}
