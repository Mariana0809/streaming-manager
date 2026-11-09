import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { IconArrowLeft } from '../../../components/icons'
import { flightStyle } from '../utils/flight'

// Cada tarjeta mide 18rem (w-72); el relleno lateral deja la primera y la última
// centradas. Son valores calculados, por eso van en objetos y no en clases.
const TRACK_STYLE = { paddingInline: 'calc(50% - 9rem)', scrollbarWidth: 'none' }

// Qué tan lejos del centro está una tarjeta (en tarjetas): 0 = centrada. Las
// vecinas se achican, se inclinan y se atenúan; más allá de una, quedan igual.
function applyDepth(item, distance) {
  const depth = Math.min(Math.abs(distance), 1)
  const tilt = Math.sign(distance) * 3 * depth
  item.style.transform = `scale(${1 - 0.12 * depth}) rotate(${tilt}deg)`
  item.style.opacity = String(1 - 0.45 * depth)
}

// Carrusel genérico: lo usan el catálogo de plataformas y los combos. `renderItem` dibuja
// cada tarjeta, `getName` da el texto de su punto de navegación y `label` nombra el carrusel.
// Con `flight`, cada tarjeta llega volando según la variable --p de la escena fija que la contiene.
function CatalogCarousel({ items, renderItem, getName, label, flight = false }) {
  const trackRef = useRef(null)
  const itemRefs = useRef([])
  const hasInteractedRef = useRef(false)
  // Empieza en la tarjeta del medio (la misma que se centra al montar).
  const [activeIndex, setActiveIndex] = useState(() => Math.floor((items.length - 1) / 2))

  const update = useCallback(() => {
    const track = trackRef.current
    if (!track) return

    const trackCenter = track.scrollLeft + track.clientWidth / 2
    let nearest = 0
    let nearestDistance = Infinity

    itemRefs.current.forEach((item, index) => {
      if (!item) return
      const itemCenter = item.offsetLeft + item.offsetWidth / 2
      const distance = (itemCenter - trackCenter) / item.offsetWidth
      applyDepth(item, distance)
      if (Math.abs(distance) < nearestDistance) {
        nearestDistance = Math.abs(distance)
        nearest = index
      }
    })

    setActiveIndex(nearest)
  }, [])

  // Centra la tarjeta del medio: así, al entrar, siempre se ve igual (una al frente
  // y vecinas a los dos lados). Es instantáneo, sin animación.
  const centerStart = useCallback((length) => {
    const track = trackRef.current
    const start = itemRefs.current[Math.floor((length - 1) / 2)]
    if (!track || !start) return
    track.scrollTo({ left: start.offsetLeft + start.offsetWidth / 2 - track.clientWidth / 2, behavior: 'instant' })
  }, [])

  // useLayoutEffect: se centra antes del primer pintado, sin que se vea saltar.
  // También corre al cambiar el filtro (hay otras tarjetas).
  useLayoutEffect(() => {
    const track = trackRef.current
    hasInteractedRef.current = false
    centerStart(items.length)
    update()

    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }
    // Si el ancho cambia (aparece la barra de la página, se gira el celular) y la
    // persona todavía no tocó el carrusel, se vuelve a centrar.
    const observer = new ResizeObserver(() => {
      if (!hasInteractedRef.current) centerStart(items.length)
      update()
    })
    track.addEventListener('scroll', onScroll, { passive: true })
    observer.observe(track)

    return () => {
      cancelAnimationFrame(frame)
      track.removeEventListener('scroll', onScroll)
      observer.disconnect()
    }
  }, [items.length, centerStart, update])

  function goTo(index) {
    hasInteractedRef.current = true
    const track = trackRef.current
    const item = itemRefs.current[index]
    if (!track || !item) return
    track.scrollTo({ left: item.offsetLeft + item.offsetWidth / 2 - track.clientWidth / 2, behavior: 'smooth' })
  }

  const lastIndex = items.length - 1

  return (
    <div role="group" aria-roledescription="carrusel" aria-label={label}>
      <div className="relative">
        <ul
          ref={trackRef}
          onPointerDown={() => {
            hasInteractedRef.current = true
          }}
          onWheel={() => {
            hasInteractedRef.current = true
          }}
          style={TRACK_STYLE}
          className="relative flex snap-x snap-mandatory items-stretch gap-4 overflow-x-auto scroll-smooth py-8 motion-reduce:scroll-auto [&::-webkit-scrollbar]:hidden"
        >
          {items.map((item, index) => (
            <li
              key={item.id}
              ref={(element) => {
                itemRefs.current[index] = element
              }}
              aria-label={`${index + 1} de ${items.length}`}
              className="w-72 shrink-0 snap-center transition-[transform,opacity] duration-300 motion-reduce:transition-none"
            >
              {flight ? (
                <div className="h-full" style={flightStyle(index, items.length)}>
                  {renderItem(item)}
                </div>
              ) : (
                renderItem(item)
              )}
            </li>
          ))}
        </ul>

        {items.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => goTo(Math.max(activeIndex - 1, 0))}
              disabled={activeIndex === 0}
              aria-label="Anterior"
              className="absolute left-0 top-1/2 hidden -translate-y-1/2 rounded-full border border-gray-200 bg-white p-3 text-gray-600 shadow-md transition hover:border-violet-300 hover:text-violet-700 disabled:opacity-0 dark:border-violet-500/20 dark:bg-gray-900 dark:text-gray-300 sm:block"
            >
              <IconArrowLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => goTo(Math.min(activeIndex + 1, lastIndex))}
              disabled={activeIndex === lastIndex}
              aria-label="Siguiente"
              className="absolute right-0 top-1/2 hidden -translate-y-1/2 rounded-full border border-gray-200 bg-white p-3 text-gray-600 shadow-md transition hover:border-violet-300 hover:text-violet-700 disabled:opacity-0 dark:border-violet-500/20 dark:bg-gray-900 dark:text-gray-300 sm:block"
            >
              <IconArrowLeft className="h-5 w-5 rotate-180" />
            </button>
          </>
        )}
      </div>

      {items.length > 1 && (
        <div className="mt-2 flex justify-center gap-2">
          {items.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => goTo(index)}
              aria-label={`Ir a ${getName(item)}`}
              aria-current={index === activeIndex}
              className={`h-2.5 rounded-full transition-all duration-300 ${
                index === activeIndex
                  ? 'w-8 bg-violet-400 dark:bg-violet-300'
                  : 'w-2.5 bg-gray-300 hover:bg-violet-300 dark:bg-gray-600 dark:hover:bg-violet-500/60'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default CatalogCarousel
