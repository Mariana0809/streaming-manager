// Traduce el primer campo inválido de un formulario a un título y un mensaje
// para el diálogo propio de la app (useAlert), en vez de la burbuja nativa
// del navegador. `form` es lo que llega en `event.target` de un onSubmit.
// Devuelve null si el formulario es válido.
export function getFormValidationError(form) {
  const field = form.querySelector(':invalid')
  if (!field) return null

  // Un email vacío es "obligatorio" (valueMissing), no "mal escrito"
  // (typeMismatch): solo este segundo caso es el de formato inválido.
  if (field.type === 'email' && field.validity.typeMismatch) {
    return {
      title: 'Email inválido',
      message: 'Ingrese un email con un formato válido, por ejemplo nombre@dominio.com.',
    }
  }

  return {
    title: 'Faltan datos',
    message: 'Complete los campos obligatorios antes de continuar.',
  }
}
