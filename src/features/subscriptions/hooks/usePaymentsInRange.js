import { useCallback, useEffect, useState } from 'react'
import { getPaymentsInRange } from '../services/subscriptionsService'

// Pagos entre dos fechas. Al cambiar el rango se vuelve a consultar; `key`
// recuerda de qué rango son los datos guardados, así `isLoading` es verdadero
// mientras lo que hay no corresponde al rango pedido (y una respuesta tardía
// de un rango anterior no pisa a la actual).
export function usePaymentsInRange(start, end) {
  const key = `${start}|${end}`
  const [result, setResult] = useState({ key: null, payments: null, error: null })

  const fetchPayments = useCallback(
    (isCurrent = () => true) =>
      getPaymentsInRange({ start, end })
        .then((payments) => isCurrent() && setResult({ key, payments, error: null }))
        .catch((error) => isCurrent() && setResult({ key, payments: null, error })),
    [start, end, key]
  )

  useEffect(() => {
    let isCurrent = true
    fetchPayments(() => isCurrent)
    return () => {
      isCurrent = false
    }
  }, [fetchPayments])

  const isFresh = result.key === key

  return {
    payments: isFresh ? result.payments : null,
    isLoading: !isFresh,
    error: isFresh ? result.error : null,
    refetch: () => fetchPayments(),
  }
}
