// Amazon Prime Video usa PIN de 5 dígitos; el resto de plataformas, 4.
const EXTENDED_PIN_PLATFORMS = ['amazon prime video', 'prime video']

export function getPinLength(platformName) {
  const normalized = (platformName ?? '').trim().toLowerCase()
  return EXTENDED_PIN_PLATFORMS.includes(normalized) ? { min: 5, max: 5 } : { min: 4, max: 4 }
}

// Devuelve un mensaje de error si el PIN no es válido, o null si está OK
// (el PIN es opcional: un valor vacío siempre es válido).
export function validatePin(pin, platformName) {
  if (!pin) return null

  if (!/^\d+$/.test(pin)) {
    return 'El PIN solo puede tener números.'
  }

  const { min, max } = getPinLength(platformName)
  if (pin.length < min || pin.length > max) {
    return `El PIN debe tener ${min} dígitos.`
  }

  return null
}
