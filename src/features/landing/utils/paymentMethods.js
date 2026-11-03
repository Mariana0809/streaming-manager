// Los medios de pago que el negocio recibe hoy. Va solo el nombre: no se usan
// logotipos de marca (ver ui-design-system.md).
export const PAYMENT_METHODS = ['Nequi', 'Bre-B', 'Daviplata', 'Nu']

// "Nequi, Bre-B, Daviplata y Nu"
export function formatPaymentMethods(methods = PAYMENT_METHODS) {
  if (methods.length <= 1) return methods.join('')
  return `${methods.slice(0, -1).join(', ')} y ${methods[methods.length - 1]}`
}
