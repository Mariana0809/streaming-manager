import { useState } from 'react'
import Field from '../../../components/Field'
import FormActions from '../../../components/FormActions'
import FormBody from '../../../components/FormBody'
import FormSection from '../../../components/FormSection'
import IconInput from '../../../components/IconInput'
import { useConfirm, useAlert } from '../../../components/ConfirmProvider'
import { getChangedFields } from '../../../utils/diffValues'
import { getFormValidationError } from '../../../utils/formValidation'
import { IconUser, IconPhone } from '../../../components/icons'

const FIELD_LABELS = { name: 'Nombre', phone: 'Teléfono' }

function ClientForm({ onSubmit, onCancel, isSubmitting, initialValues, submitLabel = 'Guardar cliente' }) {
  const confirm = useConfirm()
  const alert = useAlert()
  const [name, setName] = useState(initialValues?.name ?? '')
  const [phone, setPhone] = useState(initialValues?.phone ?? '')

  async function handleSubmit(event) {
    event.preventDefault()

    const validationError = getFormValidationError(event.target)
    if (validationError) {
      await alert(validationError)
      return
    }

    const payload = { name, phone }

    // Si estamos editando, mostramos qué cambió y pedimos confirmación
    // explícita antes de guardar. Si no cambió nada, no molestamos.
    if (initialValues) {
      const changes = getChangedFields(initialValues, payload, FIELD_LABELS)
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
      <p className="text-xs text-gray-500 dark:text-gray-400">Los campos marcados con * son obligatorios.</p>

      <FormSection title="Datos del cliente">
        <Field label="Nombre" required>
          <IconInput
            icon={IconUser}
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            placeholder="Ingresar nombre"
          />
        </Field>
        <Field label="Teléfono">
          <IconInput
            icon={IconPhone}
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="Ingresar teléfono"
          />
        </Field>
      </FormSection>

      </FormBody>

      <FormActions
        onCancel={onCancel}
        isSubmitting={isSubmitting}
        submitLabel={submitLabel}
        isEditing={Boolean(initialValues)}
      />
    </form>
  )
}

export default ClientForm
