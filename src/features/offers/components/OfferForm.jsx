import { useState } from 'react'
import Field from '../../../components/Field'
import FormActions from '../../../components/FormActions'
import FormBody from '../../../components/FormBody'
import FormSection from '../../../components/FormSection'
import IconInput from '../../../components/IconInput'
import Checkbox from '../../../components/Checkbox'
import { useConfirm, useAlert } from '../../../components/ConfirmProvider'
import { inputClass } from '../../../utils/formStyles'
import { getChangedFields } from '../../../utils/diffValues'
import { getFormValidationError } from '../../../utils/formValidation'
import { formatPrice } from '../../../utils/formatPrice'
import { IconTag, IconDollar } from '../../../components/icons'
import { judgePrice } from '../utils/publishedOffers'

const FIELD_LABELS = { name: 'Nombre', price: 'Precio', description: 'Descripción', isVisible: 'Visible en la landing' }

const VERDICTS = {
  loss: { tone: 'text-red-600 dark:text-red-400', text: 'Con este precio pierde dinero: no cubre lo que le cuesta.' },
  low: { tone: 'text-amber-600 dark:text-amber-400', text: 'Queda por debajo del margen mínimo que eligió.' },
  ok: { tone: 'text-emerald-600 dark:text-emerald-400', text: 'Cumple su margen mínimo.' },
}

// `platforms` son las del combo (solo se muestran), `cost` lo que cuestan sus perfiles
// (null si no se puede calcular) y `minMargin` el margen que eligió en la pantalla.
function OfferForm({ platforms, cost, sumSale, minMargin, initialValues, onSubmit, onCancel, isSubmitting, submitLabel }) {
  const confirm = useConfirm()
  const alert = useAlert()
  const [name, setName] = useState(initialValues.name)
  const [price, setPrice] = useState(String(initialValues.price))
  const [description, setDescription] = useState(initialValues.description ?? '')
  const [isVisible, setIsVisible] = useState(initialValues.is_visible)
  const isEditing = Boolean(initialValues.id)
  const verdict = VERDICTS[judgePrice(Number(price), cost, minMargin)]

  async function handleSubmit(event) {
    event.preventDefault()

    const validationError = getFormValidationError(event.target)
    if (validationError) {
      await alert(validationError)
      return
    }

    if (isEditing) {
      const before = {
        name: initialValues.name,
        price: initialValues.price,
        description: initialValues.description ?? '',
        isVisible: initialValues.is_visible ? 'Sí' : 'No',
      }
      const after = { name, price, description, isVisible: isVisible ? 'Sí' : 'No' }
      const changes = getChangedFields(before, after, FIELD_LABELS)
      if (changes.length > 0) {
        const confirmed = await confirm({ title: 'Confirmar cambios', changes, confirmLabel: 'Confirmar' })
        if (!confirmed) return
      }
    }

    onSubmit({ name, description, price: Number(price), isVisible })
  }

  return (
    <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col" noValidate>
      <FormBody>
        <p className="text-xs text-gray-500 dark:text-gray-400">Los campos marcados con * son obligatorios.</p>

        <p className="rounded-xl bg-violet-50/70 p-3 text-sm text-gray-600 ring-1 ring-violet-100 dark:bg-violet-500/5 dark:text-gray-300 dark:ring-violet-500/15">
          Incluye {platforms.map((platform) => platform.name).join(' + ')}. Por separado suman {formatPrice(sumSale)}.
        </p>

        <FormSection title="Datos de la oferta">
          <Field label="Nombre" required hint="Es el título que ve el cliente en la landing.">
            <IconInput
              icon={IconTag}
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              maxLength={60}
              placeholder="Ingresar nombre"
            />
          </Field>

          <Field
            label="Precio del combo"
            required
            hint={
              <>
                {cost !== null && <>Los perfiles le cuestan {formatPrice(cost)}. </>}
                {verdict && <span className={`font-semibold ${verdict.tone}`}>{verdict.text}</span>}
              </>
            }
          >
            <IconInput
              icon={IconDollar}
              type="number"
              step="0.01"
              min="0"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              required
              placeholder="Ingresar precio"
            />
          </Field>

          <Field label="Descripción (opcional)" hint="Se genera sola; puede cambiarla. Se muestra en la landing y es texto público.">
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={3}
              maxLength={160}
              placeholder="Ejemplo: Ideal para ver en familia"
              className={`${inputClass} resize-none`}
            />
          </Field>
        </FormSection>

        <FormSection title="Landing">
          <Checkbox
            label="Mostrar en la landing"
            checked={isVisible}
            onChange={(event) => setIsVisible(event.target.checked)}
          />
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Si la deja desmarcada, la oferta queda guardada pero el público no la ve. Puede publicarla después.
          </p>
        </FormSection>
      </FormBody>

      <FormActions onCancel={onCancel} isSubmitting={isSubmitting} submitLabel={submitLabel} />
    </form>
  )
}

export default OfferForm
