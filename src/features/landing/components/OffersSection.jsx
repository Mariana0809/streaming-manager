import { useRef } from 'react'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { useScrollScrub } from '../hooks/useScrollScrub'
import ComboShowcase from './ComboShowcase'
import StageIntro from './StageIntro'
import { IconLayers } from '../../../components/icons'
import { HEADING_REVEAL_STYLE } from '../utils/flight'

// Combos que la dueña publicó, sobre una banda de color para que se distingan del catálogo.
// Es una escena fija (en cualquier ancho de ventana): al bajar aparece el escenario de combos, con
// la lista a la izquierda y, a la derecha, los íconos del elegido cayendo sobre el mostrador.
// Sin ofertas visibles, no se muestra nada.
function OffersSection({ offers, whatsappNumber }) {
  const sectionRef = useRef(null)
  const reduce = useMediaQuery('(prefers-reduced-motion: reduce)')
  const staged = !reduce && offers.length > 0
  useScrollScrub(sectionRef, { enabled: staged, interactive: true, reserveTop: true })

  if (offers.length === 0) return null

  const panel = (
    <div
      data-stage-fit={staged ? '' : undefined}
      style={staged ? { transform: 'scale(var(--fit, 1))' } : undefined}
      className="relative px-5 py-8 sm:px-10 sm:py-10"
    >
      {/* Fondo del recuadro: en la escena fija aparece poco a poco, al acomodarse las tarjetas */}
      <div
        aria-hidden="true"
        style={staged ? { opacity: 'clamp(0, calc((var(--p, 0) - 0.35) / 0.3), 1)' } : undefined}
        className="absolute inset-0 overflow-hidden rounded-3xl bg-linear-to-br from-violet-100 via-sky-50 to-indigo-100 ring-1 ring-violet-200/70 dark:from-violet-950/70 dark:via-gray-900 dark:to-indigo-950/60 dark:ring-violet-500/20"
      >
        <span className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-fuchsia-300/30 blur-3xl dark:bg-fuchsia-500/10" />
        <span className="absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-sky-300/30 blur-3xl dark:bg-indigo-500/10" />
      </div>

      <div style={staged ? HEADING_REVEAL_STYLE : undefined} className="relative mb-6 text-center">
        <p className="inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-violet-700 ring-1 ring-violet-200 dark:bg-violet-500/15 dark:text-violet-200 dark:ring-violet-500/30">
          <IconLayers className="h-4 w-4" />
          Ofertas especiales
        </p>
        <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl dark:text-gray-50">
          Combos que pueden interesarte
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-gray-600 dark:text-gray-300">
          Contrate varias plataformas en un solo pago y obtenga un mejor precio que adquiriéndolas por separado.
        </p>
      </div>

      <div
        data-stage-cards
        style={
          staged
            ? {
                opacity: 'clamp(0, calc((var(--p, 0) - 0.2) / 0.3), 1)',
                transform: 'translateY(calc((1 - clamp(0, calc((var(--p, 0) - 0.2) / 0.3), 1)) * 2rem))',
              }
            : undefined
        }
        className="relative"
      >
        <ComboShowcase offers={offers} whatsappNumber={whatsappNumber} reduce={reduce} />
      </div>
    </div>
  )

  if (staged) {
    return (
      <section id="combos" ref={sectionRef} style={{ height: '200svh' }} className="relative overflow-x-clip">
        <div style={{ paddingTop: 'var(--top, 0px)' }} className="sticky top-0 flex h-svh items-center">
          <StageIntro eyebrow="Ofertas especiales" title="Combos que pueden interesarte" hint="Siga bajando" />
          <div className="relative z-10 mx-auto w-full max-w-6xl px-6">{panel}</div>
        </div>
      </section>
    )
  }

  return (
    <section id="combos" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-10 sm:px-6">
      {panel}
    </section>
  )
}

export default OffersSection
