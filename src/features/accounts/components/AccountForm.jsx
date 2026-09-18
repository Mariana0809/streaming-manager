import { useState } from 'react'
import { usePlatforms } from '../../platforms/hooks/usePlatforms'
import Field from '../../../components/Field'
import Button from '../../../components/Button'
import IconInput from '../../../components/IconInput'
import IconSelect from '../../../components/IconSelect'
import PasswordInput from '../../../components/PasswordInput'
import { useConfirm, useAlert } from '../../../components/ConfirmProvider'
import Spinner from '../../../components/Spinner'
import { getChangedFields } from '../../../utils/diffValues'
import { getFormValidationError } from '../../../utils/formValidation'
import { IconPlatforms, IconMail, IconLayers, IconDollar, IconCheck, IconPlusCircle } from '../../../components/icons'

const FIELD_LABELS = {
  platformName: 'Plataforma',
  email: 'Email',
  maxProfiles: 'Máx. perfiles',
  costPrice: 'Costo proveedor',
  isActive: 'Activa',
}

const emptyForm = {
  platformId: '',
  email: '',
  password: '',
  maxProfiles: '1',
  costPrice: '',
  isActive: true,
}

function toFormValues(account) {
  if (!account) return emptyForm
  return {
    platformId: String(account.platform_id),
    email: account.email,
    password: account.password,
    maxProfiles: String(account.max_profiles),
    costPrice: String(account.cost_price),
    isActive: account.is_active,
  }
}

function AccountForm({ onSubmit, onCancel, isSubmitting, initialValues, submitLabel = 'Guardar cuenta' }) {
  const confirm = useConfirm()
  const alert = useAlert()
  const { platforms } = usePlatforms()
  const [form, setForm] = useState(toFormValues(initialValues))
  const selectedPlatform = platforms.find((platform) => String(platform.id) === form.platformId)

  function handleChange(field) {
    return (event) => {
      const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value
      setForm({ ...form, [field]: value })
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const validationError = getFormValidationError(event.target)
    if (validationError) {
      await alert(validationError)
      return
    }

    const payload = {
      platform_id: Number(form.platformId),
      email: form.email,
      password: form.password,
      max_profiles: Number(form.maxProfiles),
      cost_price: Number(form.costPrice),
      is_active: form.isActive,
    }

    if (initialValues) {
      // Comparamos con nombres legibles (plataforma) en vez de IDs crudos.
      const before = {
        platformName: initialValues.platforms?.name,
        email: initialValues.email,
        maxProfiles: initialValues.max_profiles,
        costPrice: initialValues.cost_price,
        isActive: initialValues.is_active ? 'Sí' : 'No',
      }
      const after = {
        platformName: selectedPlatform?.name,
        email: form.email,
        maxProfiles: form.maxProfiles,
        costPrice: form.costPrice,
        isActive: form.isActive ? 'Sí' : 'No',
      }
      const changes = getChangedFields(before, after, FIELD_LABELS)

      // La contraseña se compara aparte y se muestra enmascarada: nunca
      // mostramos la contraseña en texto plano en el diálogo de confirmación.
      if (form.password !== initialValues.password) {
        changes.push({ label: 'Contraseña', before: '••••••', after: '••••••' })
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

    onSubmit(payload)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <p className="text-xs text-gray-500 dark:text-gray-400">Los campos marcados con * son obligatorios.</p>

      <Field label="Plataforma" required>
        <IconSelect icon={IconPlatforms} value={form.platformId} onChange={handleChange('platformId')} required>
          <option value="" disabled>
            Elegir...
          </option>
          {platforms.map((platform) => (
            <option key={platform.id} value={platform.id}>
              {platform.name}
            </option>
          ))}
        </IconSelect>
        {selectedPlatform && (
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Precio de venta de {selectedPlatform.name}:{' '}
            <span className="font-medium dark:text-gray-300">${selectedPlatform.sale_price}</span>
          </p>
        )}
      </Field>

      <Field label="Email de la cuenta" required>
        <IconInput
          icon={IconMail}
          type="email"
          value={form.email}
          onChange={handleChange('email')}
          required
          placeholder="Ingresar email"
        />
      </Field>

      <Field label="Contraseña" required>
        <PasswordInput
          value={form.password}
          onChange={handleChange('password')}
          required
          placeholder="Ingresar contraseña"
        />
      </Field>

      <Field label="Máx. perfiles" required>
        <IconInput
          icon={IconLayers}
          type="number"
          min="1"
          value={form.maxProfiles}
          onChange={handleChange('maxProfiles')}
          required
        />
      </Field>

      <Field label="Costo proveedor" required>
        <IconInput
          icon={IconDollar}
          type="number"
          step="0.01"
          value={form.costPrice}
          onChange={handleChange('costPrice')}
          required
        />
      </Field>

      <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
        <input
          type="checkbox"
          checked={form.isActive}
          onChange={handleChange('isActive')}
          className="h-4 w-4 rounded border-gray-300 text-violet-600 focus:ring-violet-500/30 dark:border-gray-600 dark:bg-gray-800"
        />
        <IconCheck className="h-4 w-4 text-gray-400 dark:text-gray-500" />
        Cuenta activa
      </label>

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

export default AccountForm
