import { getButtonClass } from '../../../utils/buttonStyles'
import { IconPlatforms, IconCheck, IconCalendar } from '../../../components/icons'

// `stats` es null mientras carga el catálogo: la franja de cifras se oculta.
function LandingHero({ stats }) {
  const chips = stats && [
    { icon: IconPlatforms, text: `${stats.total} ${stats.total === 1 ? 'plataforma' : 'plataformas'}` },
    { icon: IconCheck, text: `${stats.available} con perfiles disponibles` },
    { icon: IconCalendar, text: 'Suscripciones de 30 días' },
  ]

  return (
    <section id="inicio" className="relative overflow-hidden">
      <span
        aria-hidden="true"
        className="absolute -left-24 -top-24 h-80 w-80 animate-float rounded-full bg-violet-300/40 blur-3xl motion-reduce:animate-none dark:bg-violet-500/15"
      />
      <span
        aria-hidden="true"
        className="absolute -right-24 top-24 h-80 w-80 animate-float rounded-full bg-rose-200/50 blur-3xl motion-reduce:animate-none dark:bg-rose-400/10"
        style={{ animationDelay: '-4s' }}
      />

      <div className="relative mx-auto flex max-w-3xl animate-fade-up flex-col items-center px-4 py-20 text-center motion-reduce:animate-none sm:px-6 sm:py-28">
        <p className="inline-flex items-center gap-2 rounded-full bg-violet-100 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-violet-700 ring-1 ring-violet-200 dark:bg-violet-500/15 dark:text-violet-200 dark:ring-violet-500/30">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Cuentas de streaming
        </p>

        <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-gray-900 dark:text-gray-50 sm:text-5xl">
          Disfrute sus plataformas de streaming favoritas
        </h1>
        <p className="mt-5 max-w-xl text-lg text-gray-600 dark:text-gray-300">
          Consulte qué plataformas tienen perfiles disponibles hoy y cuánto cuesta cada una.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href="#catalogo" className={getButtonClass({ variant: 'primary', className: 'px-6 py-3' })}>
            Ver catálogo
          </a>
          <a href="#preguntas" className={getButtonClass({ variant: 'outline', className: 'px-6 py-3' })}>
            Preguntas frecuentes
          </a>
        </div>

        {chips && (
          <ul className="mt-10 flex flex-wrap justify-center gap-3">
            {chips.map(({ icon: Icon, text }) => (
              <li
                key={text}
                className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white/80 px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm backdrop-blur dark:border-violet-500/20 dark:bg-gray-900/60 dark:text-gray-200"
              >
                <Icon className="h-4 w-4 text-violet-600 dark:text-violet-300" />
                {text}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

export default LandingHero
