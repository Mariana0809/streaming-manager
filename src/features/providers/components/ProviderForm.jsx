import { useState } from 'react'
import Field from '../../../components/Field'
import FormActions from '../../../components/FormActions'
import FormBody from '../../../components/FormBody'
import FormSection from '../../../components/FormSection'
import IconInput from '../../../components/IconInput'
import { useConfirm, useAlert } from '../../../components/ConfirmProvider'
import { getChangedFields } from '../../../utils/diffValues'
import { getFormValidationError } from '../../../utils/formValidation'
import { IconTruck, IconMessage } from '../../../components/icons'

const FIELD_LABELS = { name: 'Nombre', contact: 'Contacto' }

function ProviderForm({ onSubmit, onCancel, isSubmitting, initialValues, submitLabel = 'Guardar proveedor' }) {
  const confirm = useConfirm()
  const alert = useAlert()
  const [name, setName] = useState(initialValues?.name ?? '')
  const [contact, setContact] = useState(initialValues?.contact ?? '')

  async function handleSubmit(event) {
    event.preventDefault()

    const validationError = getFormValidationError(event.target)
    if (validationError) {
      await alert(validationError)
      return
    }

    const payload = { name: name.trim(), contact: contact.trim() === '' ? null : contact.trim() }

    if (initialValues) {
      const changes = getChangedFields(
        { name: initialValues.name, contact: initialValues.contact ?? '' },
        { name: payload.name, contact: payload.contact ?? '' },
        FIELD_LABELS
      )
      if (changes.length > 0) {
        const confirmed = await confirm({
          title: 'Confirmar cambios',
          changes,
          confirmLabel: 'Confirmar',
        })
        if (!confirmed) return
      }
    }

    onSubmit(payload)
  }

  return (
    <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col" noValidate>
      <FormBody>

      <FormSection title="Datos del proveedor">
        <Field label="Nombre" required>
          <IconInput
            icon={IconTruck}
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            placeholder="Ingresar nombre"
          />
        </Field>
        <Field label="Contacto (opcional)">
          <IconInput
            icon={IconMessage}
            value={contact}
            onChange={(event) => setContact(event.target.value)}
            placeholder="Ingresar contacto"
          />
        </Field>
      </FormSection>

      </FormBody>

      <FormActions
        onCancel={onCancel}
        isSubmitting={isSubmitting}
        submitLabel={submitLabel}
      />
    </form>
  )
}

export default ProviderForm
