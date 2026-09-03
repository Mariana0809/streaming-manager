// El precio de venta vive en la plataforma (precio de lista, igual para todos).
// Una suscripción puede tener un precio propio acordado con ese cliente; si no
// lo tiene, paga el de lista.
//
// Ojo: 0 es un precio válido (una cuenta regalada), así que no alcanza con
// preguntar si el valor es "falsy".
export function resolvePrice(price, listPrice) {
  if (price !== null && price !== undefined && price !== '') {
    const custom = Number(price)
    if (Number.isFinite(custom)) return custom
  }

  const list = Number(listPrice)
  return Number.isFinite(list) ? list : 0
}

// Precio de una suscripción tal como viene de la base, con la plataforma anidada.
export function getSubscriptionPrice(subscription) {
  return resolvePrice(subscription?.price, subscription?.accounts?.platforms?.sale_price)
}

// True si esta suscripción tiene un precio distinto al de lista, para poder
// señalarlo en pantalla.
export function hasCustomPrice(subscription) {
  return subscription?.price !== null && subscription?.price !== undefined
}
