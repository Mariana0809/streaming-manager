import { describe, it, expect } from 'vitest'
import { getFormValidationError } from './formValidation'

// Un formulario real expone querySelector(':invalid'); acá se simula con un
// objeto plano, sin necesidad de un DOM real (los tests corren en Node).
function formWith(field) {
  return { querySelector: () => field }
}

describe('getFormValidationError', () => {
  it('no devuelve error si no hay ningún campo inválido', () => {
    expect(getFormValidationError(formWith(null))).toBeNull()
  })

  it('avisa que faltan datos cuando el campo inválido es un obligatorio vacío', () => {
    const field = { type: 'text', validity: { valueMissing: true, typeMismatch: false } }
    expect(getFormValidationError(formWith(field))).toEqual({
      title: 'Faltan datos',
      message: 'Complete los campos obligatorios antes de continuar.',
    })
  })

  it('avisa de un email inválido cuando el campo es de tipo email con formato incorrecto', () => {
    const field = { type: 'email', validity: { valueMissing: false, typeMismatch: true } }
    expect(getFormValidationError(formWith(field))).toEqual({
      title: 'Email inválido',
      message: 'Ingrese un email con un formato válido, por ejemplo nombre@dominio.com.',
    })
  })

  // Un email vacío es "obligatorio", no "mal escrito": tiene que seguir
  // avisando que falta el dato, no el mensaje de formato.
  it('un email vacío (obligatorio) no dispara el mensaje de formato inválido', () => {
    const field = { type: 'email', validity: { valueMissing: true, typeMismatch: false } }
    expect(getFormValidationError(formWith(field))).toEqual({
      title: 'Faltan datos',
      message: 'Complete los campos obligatorios antes de continuar.',
    })
  })

  it('un campo no-email con formato inválido usa el mensaje genérico', () => {
    const field = { type: 'number', validity: { valueMissing: false, typeMismatch: false, rangeUnderflow: true } }
    expect(getFormValidationError(formWith(field))).toEqual({
      title: 'Faltan datos',
      message: 'Complete los campos obligatorios antes de continuar.',
    })
  })
})
