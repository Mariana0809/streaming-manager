import Reveal from './Reveal'
import { IconPlatforms, IconMessage, IconDollar, IconUser, IconRefresh } from '../../../components/icons'
import { PAYMENT_METHODS, formatPaymentMethods } from '../utils/paymentMethods'

// Cada paso describe algo que el negocio ya hace: no se promete nada más.
const STEPS = [
  {
    icon: IconPlatforms,
    title: 'Elija su plataforma',
    text: 'Revise el catálogo: cada plataforma muestra su precio por 30 días.',
  },
  {
    icon: IconMessage,
    title: 'Solicítela por WhatsApp',
    text: 'Con un solo toque se abre el chat con el mensaje ya escrito. Usted solo lo envía.',
  },
  {
    icon: IconDollar,
    title: 'Realice su pago',
    text: `Le indicamos los medios de pago (${formatPaymentMethods(PAYMENT_METHODS)}). Pague con el que prefiera y envíenos el comprobante por el mismo chat.`,
  },
  {
    icon: IconUser,
    title: 'Reciba su perfil',
    text: 'Cuando confirmamos su pago, le enviamos por WhatsApp los datos de acceso. Su perfil es solo suyo, con su nombre y su PIN personal.',
  },
  {
    icon: IconRefresh,
    title: 'Renueve cuando quiera',
    text: 'Antes de que venza le avisamos por WhatsApp, y puede renovar por otros 30 días.',
  },
]

// Línea de tiempo: en pantallas anchas va en horizontal, con los cinco pasos colgando de una línea
// que se dibuja al aparecer; en celular va en vertical, con la línea a la izquierda.
function HowItWorksSection() {
  return (
    <section id="como-solicitar" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14 sm:px-6">
      <div className="mb-10 text-center">
        <p className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">
          Paso a paso
        </p>
        <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-gray-900 dark:text-gray-50">
          Cómo solicitar su cuenta
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-gray-500 dark:text-gray-400">
          Cinco pasos sencillos, de elegir la plataforma a disfrutarla.
        </p>
      </div>

      <Reveal className="relative">
        {/* Línea horizontal (pantallas anchas): va de un extremo a otro de los círculos */}
        <span
          aria-hidden="true"
          className="absolute left-[10%] right-[10%] top-6 hidden h-0.5 origin-left scale-x-0 rounded-full bg-linear-to-r from-violet-200 via-violet-300 to-fuchsia-300 dark:from-violet-500/40 dark:via-violet-400/50 dark:to-fuchsia-400/40 transition-transform duration-1000 ease-out group-data-[visible=true]/reveal:scale-x-100 motion-reduce:scale-x-100 motion-reduce:transition-none lg:block"
        />
        {/* Línea vertical (celular) */}
        <span
          aria-hidden="true"
          className="absolute bottom-6 left-6 top-6 w-0.5 origin-top -translate-x-1/2 scale-y-0 rounded-full bg-linear-to-b from-violet-200 via-violet-300 to-fuchsia-300 dark:from-violet-500/40 dark:via-violet-400/50 dark:to-fuchsia-400/40 transition-transform duration-1000 ease-out group-data-[visible=true]/reveal:scale-y-100 motion-reduce:scale-y-100 motion-reduce:transition-none lg:hidden"
        />

        <ol className="grid grid-cols-1 gap-6 lg:grid-cols-5 lg:gap-4">
          {STEPS.map(({ icon: Icon, title, text }, index) => (
            <Reveal as="li" key={title} delay={index * 150} className="relative pl-16 lg:flex lg:flex-col lg:pl-0">
              <span className="absolute left-0 top-0 z-10 flex h-12 w-12 items-center justify-center rounded-full border-2 border-violet-300 bg-violet-100 text-lg font-extrabold text-violet-700 shadow-md ring-4 ring-gray-100 dark:border-violet-500/50 dark:bg-gray-900 dark:text-violet-200 lg:static lg:mx-auto dark:ring-gray-950">
                {index + 1}
              </span>

              <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-violet-300 hover:shadow-lg hover:shadow-violet-600/10 motion-reduce:transition-none lg:mt-5 lg:flex-1 lg:text-center dark:border-violet-500/15 dark:bg-gray-900 dark:hover:border-violet-500/40">
                <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-600 lg:mx-auto dark:bg-violet-500/15 dark:text-violet-300">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="font-bold text-gray-900 dark:text-gray-50">{title}</h3>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">{text}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </Reveal>
    </section>
  )
}

export default HowItWorksSection
