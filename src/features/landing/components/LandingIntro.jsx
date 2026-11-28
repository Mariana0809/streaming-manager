import { useEffect, useRef, useState } from 'react'

// Introducción de la landing, de unos 4,5 segundos: un personajito original (un botón de "play"
// con ojos) entra saltando por la derecha, se para sobre cada letra de "MStream" y la enciende
// de un golpe; luego salta sobre la M del logo, guiña y se acomoda en su centro, donde queda
// convertido en el triángulo de "play" del logo de verdad. Es propio de MStream: no copia ningún
// personaje ni logotipo de otra marca.
//
// Se muestra una sola vez por visita, se salta con un clic o una tecla y no aparece si la persona
// pidió menos movimiento. La animación usa la API nativa de animaciones del navegador
// (element.animate), sin librerías.

const STORAGE_KEY = 'mstream-intro-seen'
// La "M" de la palabra es el propio ícono del logo, así que aquí solo van las demás letras.
const WORD = 'Stream'
// Mismo degradado del texto del logo (magenta, violeta, azul, celeste), repartido letra por letra.
const LETTER_COLORS = ['#b038ff', '#8c46ff', '#6552ff', '#4e5eff', '#2f95ff', '#12d8ff']

// Tiempos (segundos desde que arranca).
const ENTER_AT = 0.4 // el personaje empieza a entrar
const FIRST_LAND = 0.8 // aterriza en la primera letra (la última, de derecha a izquierda)
const HOP = 0.22 // lo que tarda cada salto entre letras
const ICON_HOP = 0.3 // salto de la última letra al ícono
const HOLD = 0.35 // pausa sobre la M (guiño)
const DOCK_HOP = 0.5 // salto final hasta el centro de la M
const OUT_AT = 4.2 // empieza a desvanecerse todo
const END_AT = 4.7 // se retira del todo

// Medidas del ícono del logo (mismo trazado que src/assets/mstream-logo.svg): la caja de la M
// y el lugar y tamaño del triángulo de "play" dentro de ella.
const ICON_BOX = { x: 56, y: 74, w: 400, h: 364 }
const PLAY = { cx: 271, cy: 278, w: 132 }
// El triángulo del personaje ocupa ~67 de sus 100 unidades de ancho.
const BODY_RATIO = 0.67

function shouldPlay() {
  if (typeof window === 'undefined') return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  // Si se llega a una sección concreta (por ejemplo desde "Volver al inicio"), no estorba.
  if (window.location.hash) return false
  try {
    return sessionStorage.getItem(STORAGE_KEY) !== '1'
  } catch {
    return true
  }
}

function LandingIntro() {
  const [enabled] = useState(shouldPlay)
  const [phase, setPhase] = useState(enabled ? 'play' : 'done')
  const trackRef = useRef(null)
  const iconRef = useRef(null)
  const letterRefs = useRef([])
  const walkerRef = useRef(null)
  const hopperRef = useRef(null)
  const eyesRef = useRef(null)
  const pupilsRef = useRef(null)
  const logoFillRef = useRef(null)
  const flashRef = useRef(null)
  const taglineRef = useRef(null)

  // Salta la introducción (clic o tecla): se desvanece enseguida.
  useEffect(() => {
    if (phase !== 'play') return undefined
    const skip = () => setPhase('out')
    window.addEventListener('keydown', skip)
    return () => window.removeEventListener('keydown', skip)
  }, [phase])

  // Mientras se ve, la página de atrás no se desplaza.
  useEffect(() => {
    if (phase !== 'play') return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [phase])

  // Reproduce la animación (una sola vez; si se salta, solo se desvanece lo que ya está).
  useEffect(() => {
    if (!enabled) return undefined

    try {
      sessionStorage.setItem(STORAGE_KEY, '1')
    } catch {
      // Sin almacenamiento disponible, simplemente puede volver a verse; no es grave.
    }

    const track = trackRef.current
    const icon = iconRef.current
    const walker = walkerRef.current
    const hopper = hopperRef.current
    const letters = letterRefs.current
    const animations = []
    const run = (element, keyframes, options) => {
      if (!element) return
      animations.push(element.animate(keyframes, { fill: 'both', ...options }))
    }

    // --- Medidas, todas relativas a la esquina del logo ---
    const trackRect = track.getBoundingClientRect()
    const iconRect = icon.getBoundingClientRect()
    const fontSize = parseFloat(getComputedStyle(track).fontSize)
    const size = walker.offsetWidth
    const feet = fontSize * 0.07 // los pies quedan un poco por debajo del borde de la caja de la letra

    const stand = (rect, atX) => ({
      x: (atX ?? rect.left + rect.width / 2) - trackRect.left - size / 2,
      y: rect.top - trackRect.top + feet - size,
      scale: 1,
    })

    // De derecha a izquierda: la última letra primero.
    const order = letters.map((_, index) => letters.length - 1 - index)
    const letterSpots = order.map((index) => stand(letters[index].getBoundingClientRect()))
    const shoulder = stand(iconRect, iconRect.left + (344 / ICON_BOX.w) * iconRect.width)
    shoulder.y = iconRect.top - trackRect.top + 2 - size

    const dockScale = ((PLAY.w / ICON_BOX.w) * iconRect.width) / (size * BODY_RATIO)
    const dock = {
      x:
        iconRect.left - trackRect.left + ((PLAY.cx - ICON_BOX.x) / ICON_BOX.w) * iconRect.width - size / 2 -
        0.08 * size * dockScale,
      y: iconRect.top - trackRect.top + ((PLAY.cy - ICON_BOX.y) / ICON_BOX.h) * iconRect.height - size / 2,
      scale: dockScale,
    }
    const start = { ...letterSpots[0], x: window.innerWidth - trackRect.left + 20 }

    // --- Instantes ---
    const landings = letterSpots.map((_, k) => FIRST_LAND + k * HOP)
    const lastLetter = landings[landings.length - 1]
    const iconLand = lastLetter + ICON_HOP
    const dockStart = iconLand + HOLD
    const dockLand = dockStart + DOCK_HOP
    const total = dockLand + 0.35

    // Recorrido: lineal entre aterrizajes, siempre hacia la izquierda.
    const points = [
      { t: 0, ...start },
      { t: ENTER_AT, ...start },
      ...landings.map((t, k) => ({ t, ...letterSpots[k] })),
      { t: iconLand, ...shoulder },
      { t: dockStart, ...shoulder },
      { t: dockLand, ...dock },
      { t: total, ...dock },
    ]
    run(
      walker,
      points.map((p) => ({
        offset: p.t / total,
        transform: `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) scale(${p.scale.toFixed(3)})`,
        easing: 'linear',
      })),
      { duration: total * 1000 },
    )

    // Saltos: se estira al despegar, sube, cae y se aplasta al aterrizar.
    const jump = []
    const push = (t, transform, easing) => jump.push({ offset: Math.min(1, t / total), transform, easing })
    push(0, 'translateY(0) scale(1,1)', 'linear')
    const hops = [{ from: ENTER_AT, to: landings[0], height: size * 1.7 }]
    landings.slice(1).forEach((t, index) => hops.push({ from: landings[index] + 0.05, to: t, height: size * 0.85 }))
    hops.push({ from: lastLetter + 0.05, to: iconLand, height: size * 1.0 })
    hops.push({ from: dockStart, to: dockLand, height: size * 1.1 })
    hops.forEach((hop, index) => {
      const mid = (hop.from + hop.to) / 2
      push(hop.from, 'translateY(0) scale(0.88,1.18)', 'cubic-bezier(0.2,0.7,0.4,1)')
      push(mid, `translateY(${-hop.height.toFixed(0)}px) scale(1,1)`, 'cubic-bezier(0.6,0,0.8,0.4)')
      push(hop.to, 'translateY(0) scale(1.22,0.78)', 'ease-out')
      // Recupera su forma antes del siguiente salto (o, en las pausas largas, con calma).
      const next = hops[index + 1]
      push(next ? Math.min(hop.to + 0.3, next.from - 0.01) : hop.to + 0.2, 'translateY(0) scale(1,1)', 'linear')
    })
    push(total, 'translateY(0) scale(1,1)', 'linear')
    run(hopper, jump, { duration: total * 1000 })

    // Cada letra (y luego la M) se enciende y se aplasta cuando el personaje cae sobre ella.
    const lightUp = (element, at) =>
      run(
        element,
        [
          { opacity: 0.22, transform: 'translateY(0) scale(1,1)' },
          { opacity: 1, transform: 'translateY(10px) scale(1.18,0.78)', offset: 0.3 },
          { opacity: 1, transform: 'translateY(-5px) scale(0.96,1.07)', offset: 0.65 },
          { opacity: 1, transform: 'translateY(0) scale(1,1)' },
        ],
        { duration: 480, delay: at * 1000, easing: 'ease-out' },
      )
    order.forEach((letterIndex, k) => lightUp(letters[letterIndex], landings[k]))
    lightUp(icon, iconLand)

    // Mirada: va hacia donde avanza (izquierda) y, al acomodarse, mira al frente como el logo.
    run(
      pupilsRef.current,
      [
        { transform: 'translateX(-3px)', offset: 0 },
        { transform: 'translateX(-3px)', offset: dockStart / total },
        { transform: 'translateX(2px)', offset: dockLand / total },
        { transform: 'translateX(2px)', offset: 1 },
      ],
      { duration: total * 1000 },
    )
    // Guiño sobre la M.
    run(
      eyesRef.current,
      [
        { transform: 'scaleY(1)', opacity: 1 },
        { transform: 'scaleY(0.1)', opacity: 1, offset: 0.4 },
        { transform: 'scaleY(1)', opacity: 1 },
      ],
      { duration: 260, delay: (iconLand + 0.1) * 1000 },
    )
    // Al acomodarse pierde los ojos y toma los colores del triángulo del logo.
    run(
      eyesRef.current,
      [{ opacity: 1 }, { opacity: 0 }],
      { duration: 220, delay: dockLand * 1000, composite: 'replace' },
    )
    run(logoFillRef.current, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: dockLand * 1000 })

    // Destello al completarse el logo (sin contorno luminoso alrededor del ícono).
    run(
      flashRef.current,
      [{ opacity: 0 }, { opacity: 0.5, offset: 0.25 }, { opacity: 0 }],
      { duration: 700, delay: (dockLand + 0.05) * 1000 },
    )
    run(
      taglineRef.current,
      [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'translateY(0)' }],
      { duration: 500, delay: (dockLand + 0.3) * 1000, easing: 'ease-out' },
    )

    const toOut = setTimeout(() => setPhase('out'), OUT_AT * 1000)
    return () => {
      clearTimeout(toOut)
      animations.forEach((animation) => animation.cancel())
    }
  }, [enabled])

  // Desvanecimiento final y retiro.
  useEffect(() => {
    if (phase !== 'out') return undefined
    const timer = setTimeout(() => setPhase('done'), (END_AT - OUT_AT) * 1000)
    return () => clearTimeout(timer)
  }, [phase])

  if (phase === 'done') return null

  return (
    <div
      onClick={() => setPhase('out')}
      className={`fixed inset-0 z-[100] flex cursor-pointer flex-col items-center justify-center overflow-hidden bg-[radial-gradient(60%_50%_at_50%_45%,#2a1a5e_0%,#120b2e_55%,#07040f_100%)] transition-opacity duration-500 ${
        phase === 'out' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Cono de luz sobre el logo */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[70%] bg-linear-to-b from-violet-300/20 to-transparent [clip-path:polygon(42%_0,58%_0,86%_100%,14%_100%)]"
      />
      <div ref={flashRef} aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_center,#ffffff_0%,#c4b5fd_40%,transparent_75%)] opacity-0" />

      <div className="relative">
        {/* Personaje: un botón de play con ojos */}
        <div ref={walkerRef} aria-hidden="true" className="absolute left-0 top-0 z-10 w-[clamp(2.5rem,7vw,4.5rem)]">
          <div ref={hopperRef} className="origin-bottom">
            <svg viewBox="0 0 100 100" className="block w-full drop-shadow-[0_8px_14px_rgba(0,0,0,0.45)]">
              <defs>
                <linearGradient id="intro-body" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#c4b5fd" />
                  <stop offset="1" stopColor="#7c3aed" />
                </linearGradient>
                {/* Colores del triángulo de play del logo */}
                <linearGradient id="intro-play" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#ff42d8" />
                  <stop offset="0.48" stopColor="#8d55ff" />
                  <stop offset="1" stopColor="#18d7ff" />
                </linearGradient>
              </defs>
              <path d="M24 12Q24 8 29 10L86 44Q92 50 86 56L29 90Q24 92 24 88Z" fill="url(#intro-body)" />
              <path
                ref={logoFillRef}
                style={{ opacity: 0 }}
                d="M24 12Q24 8 29 10L86 44Q92 50 86 56L29 90Q24 92 24 88Z"
                fill="url(#intro-play)"
              />
              <ellipse cx="36" cy="26" rx="7" ry="4" fill="#ffffff" opacity="0.45" transform="rotate(-25 36 26)" />
              <g ref={eyesRef} style={{ transformOrigin: '50px 48px' }}>
                <circle cx="44" cy="46" r="8.5" fill="#ffffff" />
                <circle cx="62" cy="50" r="8.5" fill="#ffffff" />
                <g ref={pupilsRef}>
                  <circle cx="46" cy="47" r="4.2" fill="#1e1b4b" />
                  <circle cx="64" cy="51" r="4.2" fill="#1e1b4b" />
                </g>
              </g>
            </svg>
          </div>
        </div>

        {/* Logo: la M y la palabra, apagados hasta que el personaje pasa por encima */}
        <div
          ref={trackRef}
          role="img"
          aria-label="MStream"
          className="flex items-center gap-[0.22em] text-[clamp(2.75rem,12vw,7rem)] font-extrabold leading-[0.85] tracking-tight"
        >
          <svg
            ref={iconRef}
            aria-hidden="true"
            viewBox={`${ICON_BOX.x} ${ICON_BOX.y} ${ICON_BOX.w} ${ICON_BOX.h}`}
            style={{ opacity: 0.22, transformOrigin: '50% 100%' }}
            className="h-[1.6em] w-auto shrink-0"
          >
            <defs>
              <linearGradient id="intro-gradM" x1="40" y1="28" x2="304" y2="266" gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor="#ff2fd5" />
                <stop offset="0.34" stopColor="#b52cff" />
                <stop offset="0.68" stopColor="#425bff" />
                <stop offset="1" stopColor="#11d9ff" />
              </linearGradient>
            </defs>
            <path
              fill="url(#intro-gradM)"
              d="M105 74C78 74 56 96 56 123V389C56 416 78 438 105 438H158C176 438 190 424 190 406V246L236 284C248 294 264 294 276 284L322 246V406C322 424 336 438 354 438H407C434 438 456 416 456 389V123C456 96 434 74 407 74H356C344 74 333 78 324 85L256 142L188 85C179 78 168 74 156 74Z"
            />
          </svg>
          {WORD.split('').map((letter, index) => (
            <span
              key={index}
              ref={(element) => {
                letterRefs.current[index] = element
              }}
              aria-hidden="true"
              style={{ color: LETTER_COLORS[index], opacity: 0.22, transformOrigin: '50% 100%' }}
              className="inline-block"
            >
              {letter}
            </span>
          ))}
        </div>
      </div>

      <p
        ref={taglineRef}
        style={{ opacity: 0 }}
        className="relative mt-8 text-sm font-semibold uppercase tracking-[0.35em] text-violet-200/90"
      >
        Cuentas de streaming
      </p>

      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation()
          setPhase('out')
        }}
        className="absolute bottom-6 right-6 rounded-full border border-white/20 bg-white/5 px-4 py-1.5 text-xs font-semibold text-white/80 transition hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-violet-300"
      >
        Saltar
      </button>
    </div>
  )
}

export default LandingIntro
