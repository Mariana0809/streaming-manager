import { IconMessage } from '../../../components/icons'
import { getRenewalWhatsAppUrl } from '../utils/whatsapp'

// Abre WhatsApp con el aviso de renovación ya escrito; quien lo usa solo toca
// enviar. No se muestra si no corresponde avisar (ver getRenewalWhatsAppUrl).
// Con `label` es un botón con texto; sin él, solo el ícono. `keepSpace` deja
// el hueco vacío cuando no aparece, para que los íconos de una tabla queden alineados.
function WhatsAppButton({ subscription, label, keepSpace = false }) {
  const url = getRenewalWhatsAppUrl(subscription)

  if (!url) {
    return keepSpace ? <span className="w-9" aria-hidden="true" /> : null
  }

  const link = { href: url, target: '_blank', rel: 'noopener noreferrer' }

  if (label) {
    return (
      <a
        {...link}
        className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-emerald-600 shadow-sm transition hover:bg-emerald-50 dark:border-gray-700 dark:bg-gray-900 dark:text-emerald-400 dark:hover:bg-emerald-500/10"
      >
        <IconMessage />
        {label}
      </a>
    )
  }

  return (
    <a
      {...link}
      title="Avisar por WhatsApp"
      aria-label={`Avisar por WhatsApp a ${subscription.clients?.name}`}
      className="inline-flex items-center justify-center h-9 w-9 rounded-xl text-sm font-medium text-emerald-600 transition hover:bg-current/12 hover:text-emerald-700 hover:shadow-sm active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-current dark:text-emerald-400 dark:hover:text-emerald-300"
    >
      <IconMessage />
    </a>
  )
}

export default WhatsAppButton
