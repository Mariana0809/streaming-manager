import { useEffect, useState } from 'react'
import PlatformIcon from '../../../components/PlatformIcon'
import { IconMessage } from '../../../components/icons'
import { formatPrice } from '../../../utils/formatPrice'
import { buildRequestMessage } from '../utils/requestUrl'
import mstreamIcon from '../../../assets/mstream-icon.svg'

// Una vuelta de la demostración dura CYCLE pasos de TICK_MS. En cada vuelta el
// cursor elige una plataforma disponible, pulsa "Solicitar" y se abre el chat con
// el mensaje real. Fases de cada vuelta:
//   0-2 cursor llega a la tarjeta · 2-9 tarjeta resaltada · 3-9 cursor en el botón
//   4 botón presionado · 5-9 chat visible · 10-11 el chat se cierra
const TICK_MS = 700
const CYCLE = 12

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function Cursor({ style }) {
  return (
    <svg
      viewBox="0 0 24 24"
      style={style}
      className="absolute z-10 h-5 w-5 drop-shadow-md transition-all duration-700 ease-in-out"
    >
      <path d="M5 3l14 8-6 2-3 6z" fill="white" stroke="#111827" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  )
}

// Laptop decorativa que simula la propia página con el catálogo real, y que repite
// el proceso de solicitar una plataforma. Es solo adorno, por eso va oculta para los
// lectores de pantalla. Con "reducir movimiento" activado queda quieta.
function LaptopMockup({ catalog }) {
  const items = catalog.slice(0, 3)
  const candidates = items.map((platform, index) => index).filter((index) => items[index].isAvailable)
  const animated = candidates.length > 0 && !prefersReducedMotion()
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (!animated) return undefined
    const timer = setInterval(() => setTick((current) => current + 1), TICK_MS)
    return () => clearInterval(timer)
  }, [animated])

  const phase = tick % CYCLE
  const activeIndex = animated ? candidates[Math.floor(tick / CYCLE) % candidates.length] : -1
  const isHighlighted = animated && phase >= 2 && phase <= 9
  const isPressed = animated && phase === 4
  const isChatOpen = animated && phase >= 5 && phase <= 9
  const cursorAtButton = phase >= 3 && phase <= 9

  const cursorStyle = animated
    ? { left: `${(activeIndex + 0.5) * (100 / 3)}%`, top: cursorAtButton ? '84%' : '40%' }
    : { display: 'none' }

  return (
    <div aria-hidden="true" className="mx-auto w-full max-w-lg animate-bob motion-reduce:animate-none">
      <div className="relative overflow-hidden rounded-t-2xl border-8 border-b-0 border-gray-900 bg-white shadow-2xl shadow-violet-600/30 dark:border-gray-700 dark:bg-gray-900">
        <div className="flex items-center gap-1.5 border-b border-gray-100 px-3 py-2 dark:border-gray-800">
          <span className="h-2 w-2 rounded-full bg-red-400" />
          <span className="h-2 w-2 rounded-full bg-amber-400" />
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          <span className="ml-3 h-4 flex-1 rounded-md bg-gray-100 dark:bg-gray-800" />
        </div>

        <div className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <img src={mstreamIcon} alt="" className="h-6 w-6" />
              <span className="text-sm font-bold text-gray-900 dark:text-gray-50">MStream</span>
            </div>
            <div className="flex gap-2">
              <span className="h-1.5 w-10 rounded-full bg-gray-200 dark:bg-gray-700" />
              <span className="h-1.5 w-10 rounded-full bg-gray-200 dark:bg-gray-700" />
              <span className="h-1.5 w-10 rounded-full bg-gray-200 dark:bg-gray-700" />
            </div>
          </div>

          <p className="mt-5 text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">
            Catálogo
          </p>
          <p className="text-base font-extrabold text-gray-900 dark:text-gray-50">Plataformas disponibles</p>

          <div className="relative mt-3">
            <ul className="grid grid-cols-3 gap-2">
              {items.map((platform, index) => {
                const active = index === activeIndex && isHighlighted

                return (
                  <li
                    key={platform.id}
                    className={`flex min-w-0 flex-col gap-1.5 rounded-xl bg-violet-50/70 p-2.5 ring-1 transition duration-300 dark:bg-violet-500/5 ${
                      active
                        ? '-translate-y-1 shadow-lg shadow-violet-600/20 ring-2 ring-violet-400'
                        : 'ring-violet-100 dark:ring-violet-500/15'
                    }`}
                  >
                    <PlatformIcon name={platform.name} iconUrl={platform.iconUrl} size="sm" />
                    <p className="truncate text-xs font-bold text-gray-900 dark:text-gray-50">{platform.name}</p>
                    <p className="text-sm font-extrabold text-gray-900 dark:text-gray-50">
                      {formatPrice(platform.salePrice)}
                    </p>
                    <span
                      className={`self-start rounded-full px-1.5 py-0.5 text-xs font-semibold ${
                        platform.isAvailable
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                          : 'bg-gray-100 text-gray-600 dark:bg-gray-500/15 dark:text-gray-300'
                      }`}
                    >
                      {platform.isAvailable ? 'Disponible' : 'Agotado'}
                    </span>
                    {platform.isAvailable && (
                      <span
                        className={`rounded-lg bg-linear-to-b from-violet-500 to-violet-600 py-1 text-center text-xs font-semibold text-white shadow-sm shadow-violet-600/30 transition duration-150 ${
                          active && isPressed ? 'scale-90' : ''
                        }`}
                      >
                        Solicitar
                      </span>
                    )}
                  </li>
                )
              })}
            </ul>

            <Cursor style={cursorStyle} />
          </div>
        </div>

        {/* Chat de WhatsApp con el mensaje real que enviaría el botón */}
        <div
          className={`absolute bottom-3 right-3 z-20 w-52 rounded-xl border border-gray-200 bg-white shadow-xl transition duration-300 dark:border-gray-700 dark:bg-gray-800 ${
            isChatOpen ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
          }`}
        >
          <div className="flex items-center gap-1.5 rounded-t-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white">
            <IconMessage className="h-3.5 w-3.5" />
            WhatsApp
          </div>
          <p className="m-2 rounded-lg bg-emerald-100 p-2 text-xs text-gray-800 dark:bg-emerald-500/15 dark:text-gray-100">
            {activeIndex >= 0 ? buildRequestMessage(items[activeIndex]) : ''}
          </p>
        </div>
      </div>

      {/* Base de la laptop: más ancha que la pantalla, con la muesca al centro */}
      <div className="-mx-3 h-3 rounded-b-2xl bg-gray-800 dark:bg-gray-600">
        <div className="mx-auto h-1 w-20 rounded-b-md bg-gray-600 dark:bg-gray-500" />
      </div>
    </div>
  )
}

export default LaptopMockup
