// Marca cada campo inválido (aria-invalid y data-invalid) para que se vea en rojo y su Field
// muestre el mensaje; la marca se quita sola cuando la persona edita el campo. Con un
// formulario simulado (los tests) no hace nada.
function markInvalidFields(form) {
  if (typeof form.querySelectorAll !== 'function') return

  const invalid = [...form.querySelectorAll(':invalid')].filter((el) => el.tagName !== 'FORM' && el.tagName !== 'FIELDSET')

  invalid.forEach((el) => {
    el.setAttribute('aria-invalid', 'true')
    el.setAttribute('data-invalid', el.validity?.valueMissing ? 'required' : 'format')
    const clear = () => {
      el.removeAttribute('aria-invalid')
      el.removeAttribute('data-invalid')
    }
    el.addEventListener('input', clear, { once: true })
    el.addEventListener('change', clear, { once: true })
  })

  try {
    invalid[0]?.focus()
  } catch {
    // un campo oculto puede no aceptar el foco; no es crítico
  }
}

// Traduce el primer campo inválido de un formulario a un título y un mensaje
// para el diálogo propio de la app (useAlert), en vez de la burbuja nativa
// del navegador. `form` es lo que llega en `event.target` de un onSubmit.
// Devuelve null si el formulario es válido.
export function getFormValidationError(form) {
  const field = form.querySelector(':invalid')
  if (!field) return null

  markInvalidFields(form)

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
