import { normalizePhone } from '../../subscriptions/utils/whatsapp'
import { formatPrice } from '../../../utils/formatPrice'

// El texto que se le envía a la dueña. Lo comparte el botón y la demostración de la portada.
export function buildRequestMessage(platform) {
  return `Hola, quisiera solicitar ${platform.name} por 30 días (${formatPrice(platform.salePrice)}). ¿Tienen disponibilidad?`
}

// Enlace de WhatsApp para que el cliente pida una plataforma a la dueña del
// negocio. Devuelve null si el número no está configurado o no es válido: en ese
// caso la tarjeta simplemente no muestra el botón.
// El mensaje va sin emojis a propósito: WhatsApp los daña al abrir el enlace y
// llegarían como "�".
export function buildRequestUrl(phone, platform) {
  const number = normalizePhone(phone)
  if (!number) return null

  const message = buildRequestMessage(platform)

  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}

// Enlace de WhatsApp para pedir un combo. Mismas reglas: null sin número válido y sin emojis.
export function buildOfferRequestUrl(phone, offer) {
  const number = normalizePhone(phone)
  if (!number) return null

  const names = offer.platforms.map((platform) => platform.name).join(' + ')
  const message = `Hola, quisiera solicitar el combo ${offer.name} (${names}) por 30 días (${formatPrice(offer.price)}). ¿Tienen disponibilidad?`

  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}

// Enlace de WhatsApp para una consulta general (sin elegir plataforma). Mismas
// reglas: null si no hay número válido, y el mensaje va sin emojis.
export function buildContactUrl(phone) {
  const number = normalizePhone(phone)
  if (!number) return null

  const message = 'Hola, quisiera información sobre las plataformas disponibles.'

  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}

// Enlace de WhatsApp para pedir soporte cuando una cuenta falla. Mismas reglas:
// null sin número válido y el mensaje va sin emojis.
export function buildSupportUrl(phone) {
  const number = normalizePhone(phone)
  if (!number) return null

  const message = 'Hola, tengo un problema con mi cuenta y necesito soporte.'

  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}
