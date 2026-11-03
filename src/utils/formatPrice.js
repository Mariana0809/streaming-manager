// "$15.000": con punto de miles, como se escribe un precio en Colombia.
export function formatPrice(value) {
  return `$${String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`
}
