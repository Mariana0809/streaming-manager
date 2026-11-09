import { useEffect, useState } from 'react'
import PlatformIcon from '../../../components/PlatformIcon'
import { formatPrice } from '../../../utils/formatPrice'
import mstreamIcon from '../../../assets/mstream-icon.svg'

// Cada cuánto pasa a la siguiente plataforma destacada.
const TICK_MS = 3200

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

// "Portada" de una plataforma, como la de una película: fondo con degradado y resplandor,
// el logo al centro y un sombreado abajo.
function Poster({ platform, size }) {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-xl bg-linear-to-br from-violet-600 via-fuchsia-600 to-indigo-700 shadow-lg shadow-black/40 ring-1 ring-white/20">
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(255,255,255,0.4),transparent_62%)]"
      />
      <span className="relative">
        <PlatformIcon name={platform.name} iconUrl={platform.iconUrl} size={size} />
      </span>
      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-black/60 to-transparent" />
    </div>
  )
}

// Fichas de plataformas que flotan alrededor de la laptop (solo en pantallas medianas y
// grandes). Cada una sube y baja a su propio ritmo.
const FLOATERS = [
  { position: '-left-8 top-2', rotate: '-rotate-6', delay: '0s' },
  { position: '-right-7 top-16', rotate: 'rotate-6', delay: '-2s' },
  { position: '-left-5 bottom-14', rotate: 'rotate-3', delay: '-4s' },
  { position: '-right-9 bottom-3', rotate: '-rotate-3', delay: '-1s' },
]

// Laptop decorativa con una pantalla estilo plataforma de streaming: una portada grande
// de la plataforma destacada, con su precio y el botón de solicitud, y debajo las demás.
// Cambia de plataforma sola. Es solo adorno, por eso va oculta para los lectores de
// pantalla. Con "reducir movimiento" queda quieta.
function LaptopMockup({ catalog }) {
  const items = catalog.slice(0, 5)
  const animated = items.length > 1 && !prefersReducedMotion()
  const [active, setActive] = useState(0)

  useEffect(() => {
    if (!animated) return undefined
    const timer = setInterval(() => setActive((current) => current + 1), TICK_MS)
    return () => clearInterval(timer)
  }, [animated])

  const featured = items[active % items.length]

  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-lg">
      {/* Fichas flotantes con los logos reales */}
      {items.slice(0, FLOATERS.length).map((platform, index) => (
        <div
          key={platform.id}
          style={{ animationDelay: FLOATERS[index].delay }}
          className={`absolute z-10 hidden animate-bob motion-reduce:animate-none md:block ${FLOATERS[index].position}`}
        >
          <div className={`rounded-2xl shadow-2xl shadow-violet-900/40 ring-2 ring-white/70 dark:ring-white/20 ${FLOATERS[index].rotate}`}>
            <PlatformIcon name={platform.name} iconUrl={platform.iconUrl} size="lg" />
          </div>
        </div>
      ))}

      <div className="animate-bob motion-reduce:animate-none">
        <div className="relative overflow-hidden rounded-t-2xl border-8 border-b-0 border-gray-900 bg-gray-950 shadow-2xl shadow-violet-600/30 dark:border-gray-700">
          <div className="flex items-center gap-1.5 border-b border-white/10 bg-gray-900 px-3 py-2">
            <span className="h-2 w-2 rounded-full bg-red-400" />
            <span className="h-2 w-2 rounded-full bg-amber-400" />
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <span className="ml-3 h-4 flex-1 rounded-md bg-white/10" />
          </div>

          {/* Pantalla estilo plataforma de streaming */}
          <div className="relative bg-linear-to-br from-gray-950 via-violet-950 to-gray-900 p-4 text-white">
            <span
              aria-hidden="true"
              className="absolute -right-10 top-6 h-40 w-40 rounded-full bg-fuchsia-500/25 blur-3xl"
            />

            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-2">
                <img src={mstreamIcon} alt="" className="h-6 w-6" />
                <span className="text-sm font-bold">MStream</span>
              </div>
              <div className="flex gap-2">
                <span className="h-1.5 w-10 rounded-full bg-white/20" />
                <span className="h-1.5 w-10 rounded-full bg-white/20" />
              </div>
            </div>

            {/* Plataforma destacada: se vuelve a montar al cambiar para repetir la entrada */}
            <div key={featured.id} className="relative mt-4 grid grid-cols-[1fr_auto] items-center gap-4">
              <div className="animate-fade-up motion-reduce:animate-none">
                <p className="text-3xl font-extrabold leading-tight tracking-tight">{featured.name}</p>
                <p className="mt-2 text-xl font-bold text-violet-200">{formatPrice(featured.salePrice)}</p>
                <p className="text-xs text-white/60">por 30 días</p>
                <span className="mt-3 inline-flex items-center rounded-full bg-linear-to-b from-violet-400 to-violet-600 px-5 py-2 text-xs font-bold shadow-lg shadow-violet-500/40 motion-safe:animate-pulse">
                  Solicitar
                </span>
              </div>
              <div className="h-40 w-30 animate-fade-up motion-reduce:animate-none">
                <Poster platform={featured} size="lg" />
              </div>
            </div>

            {/* Las demás, como la fila de una plataforma de streaming */}
            <ul className="relative mt-4 flex gap-2">
              {items.map((platform) => (
                <li
                  key={platform.id}
                  className={`h-14 min-w-0 flex-1 transition duration-300 ${
                    platform.id === featured.id ? '-translate-y-1 scale-105' : 'opacity-55'
                  }`}
                >
                  <div
                    className={`h-full rounded-xl ${
                      platform.id === featured.id ? 'ring-2 ring-violet-300' : ''
                    }`}
                  >
                    <Poster platform={platform} size="sm" />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Base de la laptop: más ancha que la pantalla, con la muesca al centro */}
        <div className="-mx-3 h-3 rounded-b-2xl bg-gray-800 dark:bg-gray-600">
          <div className="mx-auto h-1 w-20 rounded-b-md bg-gray-600 dark:bg-gray-500" />
        </div>
      </div>
    </div>
  )
}

export default LaptopMockup
