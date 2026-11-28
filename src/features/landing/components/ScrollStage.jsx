import { useRef, useState } from 'react'
import { useScrollScrub } from '../hooks/useScrollScrub'
import { settledAnchorTop } from '../utils/flight'

// Cuánto del recorrido dura el viaje de cada tarjeta (0 a 1). Se escalonan para que
// lleguen una tras otra.
const SPAN = 0.45

// Avance en el que llega la última tarjeta; después queda un tramo con todo acomodado.
const END = 0.75

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

// Casilla de cada tarjeta en la cuadrícula final, en "tarjetas" desde el centro
// (0 es el centro; -1,5 y 1,5 son los extremos de una fila de 4).
function gridSlot(index, total, cols) {
  const rows = Math.ceil(total / cols)
  const inLastRow = index >= (rows - 1) * cols ? total - (rows - 1) * cols : cols
  const col = index % cols
  const row = Math.floor(index / cols)
  // la última fila, si queda incompleta, se centra
  const x = col - (inLastRow - 1) / 2
  const y = row - (rows - 1) / 2
  return { x: x.toFixed(2), y: y.toFixed(2) }
}

// Una tarjeta. Su animación sale de la variable --p (ver useScrollScrub): el navegador
// calcula con ella la posición, la profundidad y la transparencia, así que React no vuelve
// a pintar mientras se hace scroll. Viaja desde el fondo, dispersa y girada, hasta su casilla.
function StageCard({ node, index, total, mobileCols, desktopCols }) {
  const angle = index * 137.5 * (Math.PI / 180) // ángulo áureo: reparte sin amontonar
  const radiusX = 0.26 + (index % 3) * 0.07
  const radiusY = 0.24 + (index % 2) * 0.08
  const rotation = (index % 2 === 0 ? 1 : -1) * (2 + (index % 3) * 2)
  const mobile = gridSlot(index, total, mobileCols)
  const desktop = gridSlot(index, total, desktopCols)

  const style = {
    '--s': ((index / total) * (END - SPAN)).toFixed(3),
    '--ax': (Math.cos(angle) * radiusX).toFixed(3),
    '--ay': (Math.sin(angle) * radiusY).toFixed(3),
    '--rot': rotation,
    '--gxm': mobile.x,
    '--gym': mobile.y,
    '--gxd': desktop.x,
    '--gyd': desktop.y,
    '--lp': `clamp(0, calc((var(--p, 0) - var(--s)) / ${SPAN}), 1)`,
    '--e': 'calc(var(--lp) * var(--lp) * (3 - 2 * var(--lp)))',
    transform:
      'translate3d(calc(-50% + var(--ax) * var(--sw, 1200) * 1px * (1 - var(--e)) + var(--gx) * (var(--cw) + var(--gap)) * var(--e)), calc(-50% + var(--ay) * var(--sh, 800) * 1px * (1 - var(--e)) + var(--gy) * (var(--ch) + var(--gap)) * var(--e) + var(--yoff, 0px) * var(--e)), calc(var(--far, -1700) * (1 - var(--e)) * 1px)) rotateZ(calc(var(--rot) * (1 - var(--e)) * 1deg))',
    opacity: 'min(1, calc(var(--lp) / 0.3))',
    zIndex: index + 1,
  }

  return (
    <li
      style={style}
      className="absolute left-1/2 top-1/2 h-(--ch) w-(--cw) [--gx:var(--gxm)] [--gy:var(--gym)] will-change-transform md:[--gx:var(--gxd)] md:[--gy:var(--gyd)]"
    >
      {node}
    </li>
  )
}

/**
 * Escena fija ligada al scroll. Al bajar, la pantalla se queda en su lugar mientras las
 * tarjetas llegan desde el fondo y se acomodan en una cuadrícula ordenada; al terminar, la
 * página sigue. Al subir, se desacomodan y se alejan. Con "reducir movimiento" se muestran
 * como cuadrícula normal.
 *
 *  - cards: [{ key, node }]. Cada `node` debe llenar su casilla (alto y ancho completos).
 *  - sizeClass: define --cw, --ch (ancho y alto de la tarjeta), --gap y --yoff.
 *  - anchorId: ancla para los enlaces del menú, situada ya con todo acomodado.
 */
function ScrollStage({
  cards,
  eyebrow,
  title,
  titleId,
  finalText,
  hint,
  sizeClass,
  height = '240svh',
  mobileCols = 2,
  desktopCols = 4,
  anchorId,
}) {
  const sectionRef = useRef(null)
  const [reduce] = useState(prefersReducedMotion)
  useScrollScrub(sectionRef, { enabled: !reduce })

  if (reduce) {
    return (
      <section id={anchorId} aria-labelledby={titleId} className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14 sm:px-6">
        <div className="mb-8 text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">{eyebrow}</p>
          <h2 id={titleId} className="mt-1 text-3xl font-extrabold tracking-tight text-gray-900 dark:text-gray-50">
            {title}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-gray-500 dark:text-gray-400">{finalText}</p>
        </div>
        <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {cards.map(({ key, node }) => (
            <li key={key} className="h-40">
              {node}
            </li>
          ))}
        </ul>
      </section>
    )
  }

  return (
    <section ref={sectionRef} aria-labelledby={titleId} style={{ height }} className="relative">
      {anchorId && <span id={anchorId} aria-hidden="true" className="absolute left-0 w-px scroll-mt-20" style={{ top: settledAnchorTop(height) }} />}

      <div
        style={{
          '--rm': Math.ceil(cards.length / mobileCols),
          '--rd': Math.ceil(cards.length / desktopCols),
        }}
        className={`sticky top-0 flex h-svh items-center justify-center overflow-hidden [--rows:var(--rm)] [perspective:900px] md:[--rows:var(--rd)] md:[perspective:1200px] ${sizeClass}`}
      >
        {/* Resplandor suave detrás del título */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute h-[60vmin] w-[60vmin] rounded-full bg-violet-300/30 blur-3xl dark:bg-violet-500/15"
        />

        {/* Título grande: se ve al principio y se va mientras las tarjetas se acomodan */}
        <div
          style={{
            transform: 'scale(calc(0.9 + var(--p, 0) * 0.3))',
            opacity: 'clamp(0, calc((0.55 - var(--p, 0)) / 0.25), 1)',
          }}
          className="pointer-events-none relative z-0 flex max-w-xl flex-col items-center px-6 text-center"
        >
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-violet-600 dark:text-violet-300">{eyebrow}</p>
          <h2
            id={titleId}
            className="mt-3 text-4xl font-extrabold leading-[1.05] tracking-tight text-gray-900 sm:text-6xl dark:text-gray-50"
          >
            {title}
          </h2>
        </div>

        {/* Encabezado final: aparece cuando ya está todo acomodado */}
        <div
          style={{
            opacity: 'clamp(0, calc((var(--p, 0) - 0.62) / 0.2), 1)',
            transform: 'translateY(calc((1 - clamp(0, calc((var(--p, 0) - 0.62) / 0.2), 1)) * 12px))',
          }}
          // Queda justo encima de las tarjetas (con 1 rem de aire), sin importar el alto de la pantalla.
          className="pointer-events-none absolute inset-x-0 bottom-[calc(50%+var(--rows)*(var(--ch)+var(--gap))/2-var(--gap)/2-var(--yoff,0px)+1rem)] z-20 px-6 text-center"
        >
          <p className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">{eyebrow}</p>
          <p className="mt-1 text-xl font-extrabold tracking-tight text-gray-900 md:text-3xl dark:text-gray-50">
            {finalText}
          </p>
        </div>

        {/* Tarjetas: decorativas aquí (el contenido real está en el texto y más abajo) */}
        <ul
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {cards.map(({ key, node }, index) => (
            <StageCard
              key={key}
              node={node}
              index={index}
              total={cards.length}
              mobileCols={mobileCols}
              desktopCols={desktopCols}
            />
          ))}
        </ul>

        {/* Indicación: desaparece apenas se empieza a bajar */}
        <p
          style={{ opacity: 'clamp(0, calc(1 - var(--p, 0) * 10), 1)' }}
          className="pointer-events-none absolute bottom-8 z-20 text-xs font-bold uppercase tracking-[0.3em] text-gray-500 dark:text-gray-400"
        >
          {hint}
        </p>
      </div>
    </section>
  )
}

export default ScrollStage
