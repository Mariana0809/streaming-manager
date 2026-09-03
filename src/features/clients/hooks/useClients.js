import { useCallback, useEffect, useState } from 'react'
import { getClients } from '../services/clientsService'

export function useClients() {
  const [clients, setClients] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  // Al recibir datos limpiamos el error anterior, así un reintento exitoso
  // deja de mostrar el aviso de la vez que falló.
  const fetchClients = useCallback(
    () =>
      getClients()
        .then((data) => {
          setClients(data)
          setError(null)
        })
        .catch(setError)
        .finally(() => setIsLoading(false)),
    []
  )

  useEffect(() => {
    fetchClients()
  }, [fetchClients])

  const refetch = useCallback(() => {
    setIsLoading(true)
    return fetchClients()
  }, [fetchClients])

  return { clients, isLoading, error, refetch }
}
