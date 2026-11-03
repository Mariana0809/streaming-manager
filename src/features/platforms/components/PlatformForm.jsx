import { useState } from 'react'
import Field from '../../../components/Field'
import FormActions from '../../../components/FormActions'
import FormBody from '../../../components/FormBody'
import FormSection from '../../../components/FormSection'
import IconInput from '../../../components/IconInput'
import FileInput from '../../../components/FileInput'
import Checkbox from '../../../components/Checkbox'
import { useConfirm, useAlert } from '../../../components/ConfirmProvider'
import { inputClass } from '../../../utils/formStyles'
import { getChangedFields } from '../../../utils/diffValues'
import { getFormValidationError } from '../../../utils/formValidation'
import { IconTag, IconDollar } from '../../../components/icons'

const FIELD_LABELS = { name: 'Nombre', salePrice: 'Precio venta', isPublic: 'En el catálogo', description: 'Descripción' }

function PlatformForm({ onSubmit, onCancel, isSubmitting, initialValues, submitLabel = 'Guardar plataforma' }) {
  const confirm = useConfirm()
  const alert = useAlert()
  const [name, setName] = useState(initialValues?.name ?? '')
  const [salePrice, setSalePrice] = useState(initialValues ? String(initialValues.sale_price) : '')
  const [isPublic, setIsPublic] = useState(initialValues?.is_public ?? true)
  const [description, setDescription] = useState(initialValues?.description ?? '')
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
      const before = {
        name: initialValues.name,
        salePrice: initialValues.sale_price,
        isPublic: initialValues.is_public ? 'Sí' : 'No',
        description: initialValues.description ?? '',
      }
      const after = { name, salePrice, isPublic: isPublic ? 'Sí' : 'No', description }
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

    // Solo se envía si cambió: así no se toca la columna cuando no hace falta.
    const descriptionChanged = description !== (initialValues?.description ?? '')
    onSubmit({
      name,
      salePrice: Number(salePrice),
      isPublic,
      description: descriptionChanged ? description : undefined,
      iconFile,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col" noValidate>
      <FormBody>
      <p className="text-xs text-gray-500 dark:text-gray-400">Los campos marcados con * son obligatorios.</p>

      <FormSection title="Datos de la plataforma">
        <Field label="Nombre" required>
          <IconInput
            icon={IconTag}
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            placeholder="Ingresar nombre"
          />
        </Field>

        <Field label="Precio de venta" required hint="Precio fijo que se le cobra al cliente.">
          <IconInput
            icon={IconDollar}
            type="number"
            step="0.01"
            value={salePrice}
            onChange={(event) => setSalePrice(event.target.value)}
            required
            placeholder="Ingresar precio"
          />
        </Field>
      </FormSection>

      <FormSection title="Catálogo público">
        <Checkbox label="Mostrar en el catálogo" checked={isPublic} onChange={(event) => setIsPublic(event.target.checked)} />
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Si la desmarca, esta plataforma no aparece en la página pública.
        </p>

        <Field label="Descripción (opcional)" hint="Se muestra en la tarjeta del catálogo. Es texto público.">
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={3}
            maxLength={160}
            placeholder="Ejemplo: Calidad HD, 1 pantalla"
            className={`${inputClass} resize-none`}
          />
        </Field>
      </FormSection>

      <FormSection title="Imagen">
        <Field label="Ícono (opcional)">
          <FileInput
            preview={iconPreview}
            onChange={handleFileChange}
            accept="image/png,image/jpeg,image/webp,image/svg+xml"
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

export default PlatformForm
