import { IconMessage, IconRefresh, IconCalendar, IconLock, IconClose, IconCheck } from '../../../components/icons'
import { getButtonClass } from '../../../utils/buttonStyles'
import { buildSupportUrl } from '../utils/requestUrl'
import Reveal from './Reveal'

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

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500'

// Una sola tarjeta compacta, dividida en dos zonas: soporte (panel violeta con una gran burbuja
// de chat de fondo, como ilustración) y recomendaciones (zona clara). En celular, una sobre otra.
// Sin el número de WhatsApp configurado, el botón de soporte no aparece.
function SupportSection({ whatsappNumber }) {
  const supportUrl = buildSupportUrl(whatsappNumber)

  return (
    <section id="soporte" className="mx-auto max-w-5xl scroll-mt-20 px-4 py-14 sm:px-6">
      <div className="mb-8 text-center">
        <p className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">Tranquilidad</p>
        <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-gray-900 dark:text-gray-50">
          Soporte y recomendaciones
        </h2>
      </div>

      <Reveal>
        <div className="grid overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-lg shadow-violet-900/5 lg:grid-cols-[5fr_4fr] dark:border-violet-500/20 dark:bg-gray-900">
          {/* Soporte */}
          <div className="relative flex flex-col gap-5 overflow-hidden bg-linear-to-br from-violet-100 via-violet-50 to-indigo-100 p-6 sm:p-7 dark:from-violet-500/15 dark:via-gray-900 dark:to-indigo-500/10">
            {/* Ilustración: burbuja de chat gigante y resplandores, solo de adorno */}
            <IconMessage className="pointer-events-none absolute -bottom-10 -right-8 h-52 w-52 text-violet-300/25 dark:text-violet-300/10" />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -left-10 -top-12 h-40 w-40 rounded-full bg-fuchsia-300/30 blur-3xl dark:bg-fuchsia-500/10"
            />

            <div className="relative flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/80 text-violet-600 ring-1 ring-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:ring-violet-500/30">
                <IconMessage className="h-6 w-6" />
              </span>
              <h3 className="text-lg font-extrabold tracking-tight text-gray-900 dark:text-gray-50">Soporte y garantía</h3>
            </div>

            <ol className="relative flex flex-col gap-2.5">
              {SUPPORT_STEPS.map(({ icon: Icon, text }, index) => (
                <Reveal
                  as="li"
                  key={text}
                  delay={index * 80}
                  className="flex items-start gap-3 rounded-xl bg-white/70 p-2.5 ring-1 ring-violet-200/70 dark:bg-gray-900/60 dark:ring-violet-500/20"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300">
                    <Icon className="h-4 w-4" />
                  </span>
                  <p className="pt-1 text-sm text-gray-700 dark:text-gray-200">{text}</p>
                </Reveal>
              ))}
            </ol>

            {supportUrl && (
              <a
                href={supportUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={getButtonClass({
                  variant: 'primary',
                  className: `relative mt-auto w-full sm:w-auto sm:self-start ${FOCUS}`,
                })}
              >
                <IconMessage className="h-5 w-5 shrink-0" />
                Reportar un problema por WhatsApp
              </a>
            )}
          </div>

          {/* Recomendaciones */}
          <div className="flex flex-col gap-5 p-6 sm:p-7">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
                <IconLock className="h-6 w-6" />
              </span>
              <h3 className="text-lg font-extrabold tracking-tight text-gray-900 dark:text-gray-50">
                Recomendaciones para su cuenta
              </h3>
            </div>

            <ul className="flex flex-col gap-2.5">
              {RECOMMENDATIONS.map((text, index) => (
                <Reveal
                  as="li"
                  key={text}
                  delay={index * 80}
                  className="flex items-center gap-3 rounded-xl bg-rose-50/80 p-2.5 ring-1 ring-rose-100 dark:bg-rose-500/5 dark:ring-rose-500/20"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
                    <IconClose className="h-4 w-4" />
                  </span>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-200">{text}</p>
                </Reveal>
              ))}
            </ul>

            <p className="mt-auto flex items-start gap-2 text-sm text-gray-500 dark:text-gray-400">
              <IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              Así su perfil se mantiene seguro y el servicio funciona sin interrupciones.
            </p>
          </div>
        </div>
      </Reveal>
    </section>
  )
}

export default SupportSection
