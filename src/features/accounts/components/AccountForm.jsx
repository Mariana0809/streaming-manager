import { useState } from 'react'
import { usePlatforms } from '../../platforms/hooks/usePlatforms'
import { useProviders } from '../../providers/hooks/useProviders'
import Field from '../../../components/Field'
import FormActions from '../../../components/FormActions'
import FormBody from '../../../components/FormBody'
import FormSection from '../../../components/FormSection'
import IconInput from '../../../components/IconInput'
import IconSelect from '../../../components/IconSelect'
import PasswordInput from '../../../components/PasswordInput'
import Checkbox from '../../../components/Checkbox'
import { useConfirm, useAlert } from '../../../components/ConfirmProvider'
import { getChangedFields } from '../../../utils/diffValues'
import { getFormValidationError } from '../../../utils/formValidation'
import { PROFILE_OPTIONS, DEFAULT_MAX_PROFILES } from '../utils/profileLimit'
import { IconPlatforms, IconMail, IconDollar, IconLayers, IconTruck } from '../../../components/icons'

const FIELD_LABELS = {
  platformName: 'Plataforma',
  providerName: 'Proveedor',
  email: 'Email',
  maxProfiles: 'Perfiles',
  costPrice: 'Costo por perfil',
  isActive: 'Activa',
}

const emptyForm = {
  platformId: '',
  providerId: '',
  email: '',
  password: '',
  maxProfiles: String(DEFAULT_MAX_PROFILES),
  costPrice: '',
  isActive: true,
}

function toFormValues(account) {
  if (!account) return emptyForm
  return {
    platformId: String(account.platform_id),
    providerId: account.provider_id ? String(account.provider_id) : '',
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
  const { providers } = useProviders()
  const [form, setForm] = useState(toFormValues(initialValues))
  const selectedPlatform = platforms.find((platform) => String(platform.id) === form.platformId)
  const selectedProvider = providers.find((provider) => String(provider.id) === form.providerId)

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
      provider_id: form.providerId === '' ? null : Number(form.providerId),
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
        providerName: initialValues.providers?.name ?? 'Sin proveedor',
        email: initialValues.email,
        maxProfiles: initialValues.max_profiles,
        costPrice: initialValues.cost_price,
        isActive: initialValues.is_active ? 'Sí' : 'No',
      }
      const after = {
        platformName: selectedPlatform?.name,
        providerName: selectedProvider?.name ?? 'Sin proveedor',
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
    <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col" noValidate>
      <FormBody>

      <FormSection title="Datos de la cuenta">
        <Field
          label="Plataforma"
          required
          hint={
            selectedPlatform && (
              <>
                Precio de venta de {selectedPlatform.name}:{' '}
                <span className="font-medium dark:text-gray-300">${selectedPlatform.sale_price}</span>
              </>
            )
          }
        >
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
        </Field>

        <Field label="Proveedor (opcional)">
          <IconSelect icon={IconTruck} value={form.providerId} onChange={handleChange('providerId')}>
            <option value="">Sin proveedor</option>
            {providers.map((provider) => (
              <option key={provider.id} value={provider.id}>
                {provider.name}
              </option>
            ))}
          </IconSelect>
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
      </FormSection>

      <FormSection title="Cupo y costo">
        <Field
          label="Perfiles"
          required
        >
          <IconSelect icon={IconLayers} value={form.maxProfiles} onChange={handleChange('maxProfiles')} required>
            {PROFILE_OPTIONS.map((count) => (
              <option key={count} value={count}>
                {count === 1 ? '1 perfil' : `${count} perfiles`}
              </option>
            ))}
          </IconSelect>
        </Field>

        <Field
          label="Costo por perfil"
          required
        >
          <IconInput
            icon={IconDollar}
            type="number"
            step="0.01"
            value={form.costPrice}
            onChange={handleChange('costPrice')}
            required
          />
        </Field>
      </FormSection>

      <Checkbox label="Cuenta activa" checked={form.isActive} onChange={handleChange('isActive')} />

      </FormBody>

      <FormActions
        onCancel={onCancel}
        isSubmitting={isSubmitting}
        submitLabel={submitLabel}
      />
    </form>
  )
}

export default AccountForm
