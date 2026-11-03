import { IconMessage, IconRefresh, IconCalendar, IconLock, IconCheck } from '../../../components/icons'
import { getButtonClass } from '../../../utils/buttonStyles'
import { buildSupportUrl } from '../utils/requestUrl'

const SUPPORT_STEPS = [
  { icon: IconMessage, text: 'Si su cuenta deja de funcionar, escríbanos por WhatsApp.' },
  { icon: IconRefresh, text: 'Le ayudamos a resolver el inconveniente.' },
  { icon: IconCalendar, text: 'Le compensamos el tiempo sin servicio: por cada día sin acceso, se le repone un día más.' },
]

const RECOMMENDATIONS = [
  'No comparta sus credenciales con otras personas.',
  'No cambie la contraseña de la cuenta.',
  'No cambie el PIN de su perfil.',
]

// Sin el número de WhatsApp configurado, el botón de soporte no aparece.
function SupportSection({ whatsappNumber }) {
  const supportUrl = buildSupportUrl(whatsappNumber)

  return (
    <section id="soporte" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14 sm:px-6">
      <div className="mb-10 text-center">
        <p className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">Tranquilidad</p>
        <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-gray-900 dark:text-gray-50">
          Soporte y recomendaciones
        </h2>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <article className="flex flex-col gap-5 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-violet-500/15 dark:bg-gray-900">
          <h3 className="text-lg font-bold text-gray-900 dark:text-gray-50">Soporte y garantía</h3>

          <ul className="flex flex-col gap-4">
            {SUPPORT_STEPS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300">
                  <Icon className="h-5 w-5" />
                </span>
                <p className="pt-2 text-gray-600 dark:text-gray-300">{text}</p>
              </li>
            ))}
          </ul>

          {supportUrl && (
            <a
              href={supportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={getButtonClass({ variant: 'primary', className: 'mt-auto w-full sm:w-auto sm:self-start' })}
            >
              <IconMessage />
              Reportar un problema por WhatsApp
            </a>
          )}
        </article>

        <article className="flex flex-col gap-5 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-violet-500/15 dark:bg-gray-900">
          <h3 className="flex items-center gap-2 text-lg font-bold text-gray-900 dark:text-gray-50">
            <IconLock className="h-5 w-5 text-violet-600 dark:text-violet-300" />
            Recomendaciones para su cuenta
          </h3>

          <ul className="flex flex-col gap-3">
            {RECOMMENDATIONS.map((text) => (
              <li
                key={text}
                className="flex items-center gap-3 rounded-xl bg-violet-50/70 p-3.5 text-gray-700 ring-1 ring-violet-100 dark:bg-violet-500/5 dark:text-gray-200 dark:ring-violet-500/15"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
                  <IconCheck className="h-3.5 w-3.5" />
                </span>
                {text}
              </li>
            ))}
          </ul>

          <p className="text-sm text-gray-500 dark:text-gray-400">
            Así su perfil se mantiene seguro y el servicio funciona sin interrupciones.
          </p>
        </article>
      </div>
    </section>
  )
}

export default SupportSection
