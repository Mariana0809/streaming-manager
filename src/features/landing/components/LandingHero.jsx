import { getButtonClass } from '../../../utils/buttonStyles'
import { IconPlatforms, IconMessage, IconCalendar } from '../../../components/icons'
import LaptopMockup from './LaptopMockup'

// Rejilla muy tenue que se desvanece hacia los bordes y hacia abajo: da profundidad
// y funde la portada con la sección siguiente. El color sale del texto (currentColor).
const GRID_MASK = 'radial-gradient(ellipse 75% 70% at 50% 35%, #000 25%, transparent 100%)'
const GRID_STYLE = {
  backgroundImage:
    'linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)',
  backgroundSize: '3rem 3rem',
  maskImage: GRID_MASK,
  WebkitMaskImage: GRID_MASK,
}

// Entrada escalonada: cada bloque aparece un poco después del anterior. Con
// "reducir movimiento" no hay animación y todo se ve de una vez.
const ENTER = 'animate-fade-up motion-reduce:animate-none'
const delay = (ms) => ({ animationDelay: `${ms}ms` })


const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500'

// `stats` y `catalog` llegan vacíos mientras carga el catálogo: la franja de cifras
// y la laptop se ocultan hasta que haya datos reales.
function LandingHero({ stats, catalog }) {
  const chips = stats && [
    { icon: IconPlatforms, text: `${stats.total} ${stats.total === 1 ? 'plataforma' : 'plataformas'}` },
    { icon: IconMessage, text: 'Pedido por WhatsApp' },
    { icon: IconCalendar, text: 'Suscripciones de 30 días' },
  ]
  const showLaptop = catalog.length > 0

  return (
    <section id="inicio" className="relative overflow-hidden pt-[5.5rem]">
      <span
        aria-hidden="true"
        className="absolute inset-0 text-violet-900/[0.07] dark:text-violet-200/[0.08]"
        style={GRID_STYLE}
      />
      <span
        aria-hidden="true"
        className="absolute -left-24 -top-24 h-80 w-80 animate-float rounded-full bg-violet-300/40 blur-3xl motion-reduce:animate-none dark:bg-violet-500/15"
      />
      <span
        aria-hidden="true"
        className="absolute -right-24 top-24 h-80 w-80 animate-float rounded-full bg-rose-200/50 blur-3xl motion-reduce:animate-none dark:bg-rose-400/10"
        style={{ animationDelay: '-4s' }}
      />
      <span
        aria-hidden="true"
        className="absolute bottom-0 left-1/3 h-72 w-72 animate-float rounded-full bg-indigo-300/30 blur-3xl motion-reduce:animate-none dark:bg-indigo-500/10"
        style={{ animationDelay: '-8s' }}
      />

      <div
        className={`relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-24 ${
          showLaptop ? 'lg:grid-cols-2' : 'max-w-3xl'
        }`}
      >
        <div className={`flex flex-col items-center text-center ${showLaptop ? 'lg:items-start lg:text-left' : ''}`}>
          <p
            style={delay(0)}
            className={`${ENTER} inline-flex items-center gap-2 rounded-full bg-white/70 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-violet-700 shadow-sm ring-1 ring-violet-200 backdrop-blur dark:bg-violet-500/15 dark:text-violet-200 dark:ring-violet-500/30`}
          >
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Cuentas de streaming
          </p>

          <h1
            style={delay(100)}
            className={`${ENTER} mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight text-gray-900 dark:text-gray-50 sm:text-5xl lg:text-6xl`}
          >
            Disfrute sus plataformas de{' '}
            <span className="bg-linear-to-r from-violet-600 via-fuchsia-500 to-rose-500 bg-clip-text text-transparent dark:from-violet-300 dark:via-fuchsia-300 dark:to-rose-300">
              streaming favoritas
            </span>
          </h1>
          <p style={delay(200)} className={`${ENTER} mt-5 max-w-xl text-lg text-gray-600 dark:text-gray-300`}>
            Consulte qué plataformas ofrecemos y cuánto cuesta cada una.
          </p>

          <div
            style={delay(300)}
            className={`${ENTER} mt-8 flex flex-wrap items-center justify-center gap-3 ${showLaptop ? 'lg:justify-start' : ''}`}
          >
            <a
              href="#catalogo"
              className={getButtonClass({
                variant: 'primary',
                className: `group relative overflow-hidden px-7 py-3.5 text-base shadow-lg shadow-violet-600/40 hover:shadow-xl hover:shadow-violet-600/50 ${FOCUS}`,
              })}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-white/30 transition-transform duration-700 group-hover:translate-x-[300%] motion-reduce:transition-none"
              />
              <span className="relative">Ver catálogo</span>
            </a>
            <a
              href="#preguntas"
              className={getButtonClass({
                variant: 'ghost',
                className: `px-5 py-3 !font-semibold !text-violet-700 hover:!bg-violet-500/10 hover:!text-violet-800 hover:!no-underline dark:!text-violet-200 dark:hover:!text-violet-100 ${FOCUS}`,
              })}
            >
              Preguntas frecuentes
            </a>
          </div>

          {chips && (
            <ul
              style={delay(400)}
              className={`${ENTER} mt-10 flex flex-wrap justify-center gap-3 ${showLaptop ? 'lg:justify-start' : ''}`}
            >
              {chips.map(({ icon: Icon, text }) => (
                <li
                  key={text}
                  className="inline-flex items-center gap-2.5 rounded-full bg-white/75 py-1.5 pl-1.5 pr-4 text-sm font-semibold text-gray-800 shadow-sm ring-1 ring-violet-200/70 backdrop-blur dark:bg-gray-900/60 dark:text-gray-100 dark:ring-violet-500/25"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-200">
                    <Icon className="h-4 w-4" />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          )}
        </div>

        {showLaptop && (
          <div style={delay(300)} className={`${ENTER} relative`}>
            <span
              aria-hidden="true"
              className="absolute -inset-6 -z-10 rounded-full bg-violet-400/30 blur-3xl dark:bg-violet-500/20"
            />
            <LaptopMockup catalog={catalog} />
          </div>
        )}
      </div>
    </section>
  )
}

export default LandingHero
