// Cambios guardados de cada imagen promocional. Viven en este navegador, una clave por imagen:
// 'combo-<id>', 'plataforma-<id>' o 'promocion-catalogo'.

const PREFIX = 'mstream-ad:'

export function readSavedAd(key) {
  if (!key) return null
  try {
    const raw = localStorage.getItem(`${PREFIX}${key}`)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

// Con `value` null se olvida lo guardado. Devuelve false si el navegador no deja guardar.
export function writeSavedAd(key, value) {
  try {
    if (value) localStorage.setItem(`${PREFIX}${key}`, JSON.stringify(value))
    else localStorage.removeItem(`${PREFIX}${key}`)
    return true
  } catch {
    return false
  }
}
