import { useCallback, useSyncExternalStore } from 'react'

// Si la pantalla cumple una media query (por ejemplo '(min-width: 1024px)'); se actualiza
// sola al cambiar el tamaño o girar el dispositivo.
export function useMediaQuery(query) {
  const subscribe = useCallback(
    (onChange) => {
      const media = window.matchMedia(query)
      media.addEventListener('change', onChange)
      return () => media.removeEventListener('change', onChange)
    },
    [query]
  )

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false
  )
}
