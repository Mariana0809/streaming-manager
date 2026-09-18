import { useState } from 'react'
import { useClients } from '../../clients/hooks/useClients'
import { useAccounts } from '../../accounts/hooks/useAccounts'
import Field from '../../../components/Field'
import Button from '../../../components/Button'
import IconInput from '../../../components/IconInput'
import IconSelect from '../../../components/IconSelect'
import { useConfirm, useAlert } from '../../../components/ConfirmProvider'
import Spinner from '../../../components/Spinner'
import { getChangedFields } from '../../../utils/diffValues'
import {
  IconUser,
  IconAccounts,
  IconTag,
  IconHash,
  IconCalendar,
  IconDollar,
  IconCheck,
  IconPlusCircle,
} from '../../../components/icons'
import { addDays, daysBetween } from '../../../utils/dateMath'
import { getPinLength, validatePin } from '../../../utils/pinRules'
import { resolvePrice } from '../utils/subscriptionPrice'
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
      price: form.price === '' ? null : Number(form.price),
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
        price: resolvePrice(form.price, listPrice),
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
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <p className="text-xs text-gray-500 dark:text-gray-400">Los campos marcados con * son obligatorios.</p>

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

      <Field label="Perfil (opcional)">
        <IconInput
          icon={IconTag}
          value={form.profileName}
          onChange={handleChange('profileName')}
          placeholder="Ingresar perfil"
        />
      </Field>

      <Field
        label={
          pinLength.min === pinLength.max
            ? `PIN del perfil (opcional, ${pinLength.min} dígitos)`
            : `PIN del perfil (opcional, ${pinLength.min}-${pinLength.max} dígitos)`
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

      <Field label="Precio para este cliente (opcional)">
        <IconInput
          icon={IconDollar}
          type="number"
          step="0.01"
          min="0"
          value={form.price}
          onChange={handleChange('price')}
          placeholder={listPrice === undefined ? 'Precio de lista' : `Precio de lista: $${listPrice}`}
        />
        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
          {form.price === ''
            ? 'Vacío: paga el precio de lista de la plataforma.'
            : `Este cliente paga $${form.price} en vez del precio de lista.`}
        </p>
      </Field>

      <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
        <input
          type="checkbox"
          checked={form.isPaid}
          onChange={handleChange('isPaid')}
          className="h-4 w-4 rounded border-gray-300 text-violet-600 focus:ring-violet-500/30 dark:border-gray-600 dark:bg-gray-800"
        />
        <IconCheck className="h-4 w-4 text-gray-400 dark:text-gray-500" />
        Ya pagó
      </label>

      {endDateChanged && (
        <Field label="Motivo del cambio de fecha" required>
          <IconInput
            icon={IconTag}
            value={dateChangeReason}
            onChange={(event) => setDateChangeReason(event.target.value)}
            required
            placeholder="Ej: se atrasó 3 días la reasignación de cuenta"
          />
        </Field>
      )}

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

export default SubscriptionForm
