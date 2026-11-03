import { normalizePhone } from '../../subscriptions/utils/whatsapp'
import { formatPrice } from '../../../utils/formatPrice'

// Enlace de WhatsApp para que el cliente pida una plataforma a la dueña del
// negocio. Devuelve null si el número no está configurado o no es válido: en ese
// caso la tarjeta simplemente no muestra el botón.
// El mensaje va sin emojis a propósito: WhatsApp los daña al abrir el enlace y
// llegarían como "�".
export function buildRequestUrl(phone, platform) {
  const number = normalizePhone(phone)
  if (!number) return null

  const message = `Hola, quisiera solicitar ${platform.name} por 30 días (${formatPrice(platform.salePrice)}). ¿Tienen disponibilidad?`

  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}
