import { IconPlatforms, IconMessage, IconUser, IconRefresh } from '../../../components/icons'

// Cada paso describe algo que el negocio ya hace: no se promete nada más.
const STEPS = [
  {
    icon: IconPlatforms,
    title: 'Elija su plataforma',
    text: 'Revise el catálogo: cada plataforma muestra su precio y si tiene perfiles disponibles.',
  },
  {
    icon: IconMessage,
    title: 'Solicítela por WhatsApp',
    text: 'Con un solo toque se abre el chat con el mensaje ya escrito. Usted solo lo envía.',
  },
  {
    icon: IconUser,
    title: 'Reciba su perfil',
    text: 'Su perfil es solo suyo, con su nombre y su PIN personal.',
  },
  {
    icon: IconRefresh,
    title: 'Renueve cuando quiera',
    text: 'Antes de que venza le avisamos por WhatsApp, y puede renovar por otros 30 días.',
  },
]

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
          Cuatro pasos sencillos, de elegir la plataforma a disfrutarla.
        </p>
      </div>

      <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map(({ icon: Icon, title, text }, index) => (
          <li
            key={title}
            className="relative flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-violet-300 hover:shadow-xl hover:shadow-violet-600/10 dark:border-violet-500/15 dark:bg-gray-900 dark:hover:border-violet-500/40"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br from-violet-500 to-violet-700 text-white shadow-lg shadow-violet-600/30">
                <Icon className="h-6 w-6" />
              </span>
              <span aria-hidden="true" className="text-4xl font-extrabold text-violet-200 dark:text-violet-500/30">
                {index + 1}
              </span>
            </div>
            <div>
              <h3 className="font-bold text-gray-900 dark:text-gray-50">{title}</h3>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default HowItWorksSection
