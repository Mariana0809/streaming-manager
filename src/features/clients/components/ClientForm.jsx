import { useState } from 'react'
import Field from '../../../components/Field'
import Button from '../../../components/Button'
import IconInput from '../../../components/IconInput'
import { useConfirm } from '../../../components/ConfirmProvider'
import Spinner from '../../../components/Spinner'
import { getChangedFields } from '../../../utils/diffValues'
import { IconUser, IconPhone, IconMail, IconPlusCircle } from '../../../components/icons'

const FIELD_LABELS = { name: 'Nombre', phone: 'Teléfono', email: 'Email' }

function ClientForm({ onSubmit, onCancel, isSubmitting, initialValues, submitLabel = 'Guardar cliente' }) {
  const confirm = useConfirm()
  const [name, setName] = useState(initialValues?.name ?? '')
  const [phone, setPhone] = useState(initialValues?.phone ?? '')
  const [email, setEmail] = useState(initialValues?.email ?? '')

  async function handleSubmit(event) {
    event.preventDefault()
    const payload = { name, phone, email }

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
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Field label="Nombre">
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
      <Field label="Email">
        <IconInput
          icon={IconMail}
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Ingresar email"
        />
      </Field>

      <div className="mt-2 flex gap-3">
        <Button type="button" variant="ghost" onClick={onCancel} className="flex-1 border border-gray-200">
          Cancelar
        </Button>
        <Button type="submit" disabled={isSubmitting} className="flex-1">
          {isSubmitting ? <Spinner /> : <IconPlusCircle />}
          {isSubmitting ? 'Guardando...' : submitLabel}
        </Button>
      </div>
    </form>
  )
}

export default ClientForm
