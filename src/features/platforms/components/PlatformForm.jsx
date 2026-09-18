import { useState } from 'react'
import Field from '../../../components/Field'
import Button from '../../../components/Button'
import IconInput from '../../../components/IconInput'
import FileInput from '../../../components/FileInput'
import { useConfirm, useAlert } from '../../../components/ConfirmProvider'
import Spinner from '../../../components/Spinner'
import { getChangedFields } from '../../../utils/diffValues'
import { getFormValidationError } from '../../../utils/formValidation'
import { IconTag, IconDollar, IconPlusCircle } from '../../../components/icons'

const FIELD_LABELS = { name: 'Nombre', salePrice: 'Precio venta' }

function PlatformForm({ onSubmit, onCancel, isSubmitting, initialValues, submitLabel = 'Guardar plataforma' }) {
  const confirm = useConfirm()
  const alert = useAlert()
  const [name, setName] = useState(initialValues?.name ?? '')
  const [salePrice, setSalePrice] = useState(initialValues ? String(initialValues.sale_price) : '')
  const [iconFile, setIconFile] = useState(null)
  const [iconPreview, setIconPreview] = useState(initialValues?.icon_url ?? null)

  function handleFileChange(event) {
    const file = event.target.files[0]
    if (!file) return
    setIconFile(file)
    setIconPreview(URL.createObjectURL(file))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const validationError = getFormValidationError(event.target)
    if (validationError) {
      await alert(validationError)
      return
    }

    if (initialValues) {
      const before = { name: initialValues.name, salePrice: initialValues.sale_price }
      const after = { name, salePrice }
      const changes = getChangedFields(before, after, FIELD_LABELS)
      // El ícono no es un texto comparable (es un archivo), así que si se
      // eligió uno nuevo lo agregamos como un cambio aparte.
      if (iconFile) {
        changes.push({ label: 'Ícono', before: 'imagen actual', after: 'nueva imagen' })
      }
      if (changes.length > 0) {
        const confirmed = await confirm({
          title: 'Confirmar cambios',
          changes,
          confirmLabel: 'Confirmar',
        })
        if (!confirmed) return
      }
    }

    onSubmit({ name, salePrice: Number(salePrice), iconFile })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <p className="text-xs text-gray-500 dark:text-gray-400">Los campos marcados con * son obligatorios.</p>

      <Field label="Nombre" required>
        <IconInput
          icon={IconTag}
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          placeholder="Ingresar nombre"
        />
      </Field>

      <Field label="Precio de venta" required>
        <IconInput
          icon={IconDollar}
          type="number"
          step="0.01"
          value={salePrice}
          onChange={(event) => setSalePrice(event.target.value)}
          required
          placeholder="Precio fijo que le cobra al cliente"
        />
      </Field>

      <Field label="Ícono (opcional)">
        <FileInput
          preview={iconPreview}
          onChange={handleFileChange}
          accept="image/png,image/jpeg,image/webp,image/svg+xml"
        />
      </Field>

      <div className="mt-2 flex gap-3">
        <Button type="button" variant="ghost" onClick={onCancel} className="flex-1 border border-gray-200 dark:border-gray-700">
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

export default PlatformForm
