import { useState } from 'react'
import { useClients } from '../../clients/hooks/useClients'
import { useAccounts } from '../../accounts/hooks/useAccounts'
import Field from '../../../components/Field'
import FormActions from '../../../components/FormActions'
import FormBody from '../../../components/FormBody'
import FormSection from '../../../components/FormSection'
import IconInput from '../../../components/IconInput'
import IconSelect from '../../../components/IconSelect'
import Checkbox from '../../../components/Checkbox'
import { useConfirm, useAlert } from '../../../components/ConfirmProvider'
import { getChangedFields } from '../../../utils/diffValues'
import { IconUser, IconAccounts, IconTag, IconHash, IconCalendar, IconDollar } from '../../../components/icons'
import { addDays, daysBetween } from '../../../utils/dateMath'
import { getPinLength, validatePin } from '../../../utils/pinRules'
import { resolvePrice } from '../utils/subscriptionPrice'
import { formatPrice } from '../../../utils/formatPrice'
import { getFormValidationError } from '../../../utils/formValidation'

const MIN_SUBSCRIPTION_DAYS = 30

const FIELD_LABELS = {
  clientName: 'Cliente',
  accountLabel: 'Cuenta',
  profileName: 'Perfil',
  profilePin: 'PIN',
  startDate: 'Fecha inicio',
  endDate: 'Fecha vencimiento',
  price: 'Precio',
  isPaid: 'Pagó',
}

function accountLabelOf(account) {
  if (!account) return ''
  return `${account.platforms?.name ?? ''} — ${account.email ?? ''}`
}

const emptyForm = {
  clientId: '',
  accountId: '',
  profileName: '',
  profilePin: '',
  startDate: '',
  endDate: '',
  price: '',
  useListPrice: true,
  isPaid: false,
}

function toFormValues(subscription) {
  if (!subscription) return emptyForm
  return {
    clientId: String(subscription.client_id),
    accountId: String(subscription.account_id),
    profileName: subscription.profile_name ?? '',
    profilePin: subscription.pin ?? '',
    startDate: subscription.start_date,
    endDate: subscription.end_date,
    // null = paga el precio de lista; en el formulario eso es el campo vacío.
    price: subscription.price === null || subscription.price === undefined ? '' : String(subscription.price),
    useListPrice: subscription.price === null || subscription.price === undefined,
    isPaid: subscription.is_paid,
  }
}

function SubscriptionForm({ onSubmit, onCancel, isSubmitting, initialValues, submitLabel = 'Guardar suscripción' }) {
  const confirm = useConfirm()
  const alert = useAlert()
  const { clients } = useClients()
  const { accounts } = useAccounts()
  const [form, setForm] = useState(toFormValues(initialValues))
  const [dateChangeReason, setDateChangeReason] = useState('')

  const endDateChanged = Boolean(initialValues) && form.endDate !== initialValues.end_date

  const selectedAccount = accounts.find((account) => String(account.id) === form.accountId)
  const selectedPlatformName = selectedAccount?.platforms?.name
  const pinLength = getPinLength(selectedPlatformName)
  const listPrice = selectedAccount?.platforms?.sale_price
  // Solo cuenta el precio propio si se destildó "usar precio de lista".
  const customPrice = form.useListPrice ? '' : form.price

  function handleChange(field) {
    return (event) => {
      const value =
        event.target.type === 'checkbox' ? event.target.checked : event.target.value
      const next = { ...form, [field]: value }

      // Al crear una suscripción nueva, si todavía no pusiste fecha de
      // vencimiento, la calculamos sola en +30 días desde el inicio.
      if (field === 'startDate' && !initialValues && !form.endDate && value) {
        next.endDate = addDays(value, MIN_SUBSCRIPTION_DAYS)
      }

      setForm(next)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const validationError = getFormValidationError(event.target)
    if (validationError) {
      await alert(validationError)
      return
    }

    const pinError = validatePin(form.profilePin, selectedPlatformName)
    if (pinError) {
      await alert({ title: 'PIN inválido', message: pinError })
      return
    }

    if (form.startDate && form.endDate && daysBetween(form.startDate, form.endDate) < MIN_SUBSCRIPTION_DAYS) {
      await alert({
        title: 'Duración inválida',
        message: `La suscripción debe durar al menos ${MIN_SUBSCRIPTION_DAYS} días desde la fecha de inicio.`,
      })
      return
    }

    const payload = {
      client_id: Number(form.clientId),
      account_id: Number(form.accountId),
      profile_name: form.profileName === '' ? null : form.profileName,
      pin: form.profilePin === '' ? null : form.profilePin,
      start_date: form.startDate,
      end_date: form.endDate,
      price: customPrice === '' ? null : Number(customPrice),
      is_paid: form.isPaid,
      ...(endDateChanged ? { date_change_reason: dateChangeReason } : {}),
    }

    if (initialValues) {
      // Armamos versiones "legibles" (nombre de cliente, plataforma — email
      // de la cuenta) en vez de mostrar los IDs crudos en el diálogo.
      const selectedClient = clients.find((client) => String(client.id) === form.clientId)
      const before = {
        clientName: initialValues.clients?.name,
        accountLabel: accountLabelOf(initialValues.accounts),
        profileName: initialValues.profile_name ?? '',
        profilePin: initialValues.pin ?? '',
        startDate: initialValues.start_date,
        endDate: initialValues.end_date,
        price: resolvePrice(initialValues.price, initialValues.accounts?.platforms?.sale_price),
        isPaid: initialValues.is_paid ? 'Sí' : 'No',
      }
      const after = {
        clientName: selectedClient?.name,
        accountLabel: accountLabelOf(selectedAccount),
        profileName: form.profileName,
        profilePin: form.profilePin,
        startDate: form.startDate,
        endDate: form.endDate,
        price: resolvePrice(customPrice, listPrice),
        isPaid: form.isPaid ? 'Sí' : 'No',
      }
      const changes = getChangedFields(before, after, FIELD_LABELS)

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

      <FormSection title="Cliente y cuenta">
        <Field label="Cliente" required>
          <IconSelect icon={IconUser} value={form.clientId} onChange={handleChange('clientId')} required>
            <option value="" disabled>
              Elegir cliente...
            </option>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name}
              </option>
            ))}
          </IconSelect>
        </Field>

        <Field label="Cuenta" required>
          <IconSelect icon={IconAccounts} value={form.accountId} onChange={handleChange('accountId')} required>
            <option value="" disabled>
              Elegir cuenta...
            </option>
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.platforms?.name} — {account.email}
              </option>
            ))}
          </IconSelect>
        </Field>
      </FormSection>

      <FormSection title="Perfil" columns={2}>
        <Field label="Perfil (opcional)">
          <IconInput
            icon={IconTag}
            value={form.profileName}
            onChange={handleChange('profileName')}
            placeholder="Ingresar perfil"
          />
        </Field>

        <Field
          label="PIN (opcional)"
          hint={
            pinLength.min === pinLength.max
              ? `${pinLength.min} dígitos`
              : `${pinLength.min} a ${pinLength.max} dígitos`
          }
        >
          <IconInput
            icon={IconHash}
            value={form.profilePin}
            onChange={handleChange('profilePin')}
            placeholder="Ingresar PIN"
            inputMode="numeric"
            maxLength={pinLength.max}
          />
        </Field>
      </FormSection>

      <FormSection title="Fechas" columns={2}>
        <Field label="Fecha inicio" required>
          <IconInput
            icon={IconCalendar}
            type="date"
            value={form.startDate}
            onChange={handleChange('startDate')}
            required
          />
        </Field>

        <Field label="Fecha vencimiento" required>
          <IconInput
            icon={IconCalendar}
            type="date"
            value={form.endDate}
            onChange={handleChange('endDate')}
            required
          />
        </Field>

        {endDateChanged && (
          <Field label="Motivo del cambio de fecha" required className="sm:col-span-2">
            <IconInput
              icon={IconTag}
              value={dateChangeReason}
              onChange={(event) => setDateChangeReason(event.target.value)}
              required
              placeholder="Ej: se atrasó 3 días la reasignación de cuenta"
            />
          </Field>
        )}
      </FormSection>

      <FormSection title="Cobro">
        <div className="space-y-3">
          <p className="text-sm text-gray-700 dark:text-gray-200">
            Precio de lista:{' '}
            <span className="font-semibold">
              {listPrice === undefined ? 'elija una cuenta para verlo' : formatPrice(listPrice)}
            </span>
          </p>

          <Checkbox
            label="Cobrar el precio de lista"
            checked={form.useListPrice}
            onChange={handleChange('useListPrice')}
          />

          {!form.useListPrice && (
            <Field
              label="Precio para este cliente"
              required
              hint="Este valor reemplaza al precio de lista solo para este cliente."
            >
              <IconInput
                icon={IconDollar}
                type="number"
                step="0.01"
                min="0"
                value={form.price}
                onChange={handleChange('price')}
                placeholder="Ingresar precio"
                required
              />
            </Field>
          )}
        </div>

        <div>
          {/* Una vez pagada no se puede destildar: el pago ya registrado no se deshace. */}
          <Checkbox
            label="Ya pagó"
            checked={form.isPaid}
            onChange={handleChange('isPaid')}
            disabled={Boolean(initialValues?.is_paid)}
          />
          {initialValues?.is_paid && (
            <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
              Ya está pagada. Para registrar otro cobro, use Renovar.
            </p>
          )}
          {form.isPaid && !initialValues?.is_paid && (
            <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
              Al guardar se registrará un pago de {formatPrice(resolvePrice(customPrice, listPrice))}.
            </p>
          )}
        </div>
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

export default SubscriptionForm
