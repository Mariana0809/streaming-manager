import { useLayoutEffect } from 'react'

const clamp = (value) => Math.min(1, Math.max(0, value))

// Hasta qué avance las tarjetas siguen inertes: solo mientras se ve el título solo (nada
// que tocar). Después ya se pueden mover y usar, aunque aún estén llegando.
const INERT_UNTIL = 0.2

// Cuánto se acerca el valor mostrado al valor real en cada cuadro (0 a 1). Más bajo = más suave.
const EASE = 0.14

// Ata un efecto al scroll de una escena fija ("pinned"): el contenedor es alto, su interior
// queda pegado a la pantalla (sticky) mientras se baja por él, y este hook escribe en el
// contenedor la variable CSS `--p` (0 al entrar, 1 al salir) con el avance del recorrido.
// Los estilos hijos la usan con calc(), así se mueve todo sin volver a pintar React
// (solo se escribe una variable por cuadro).
//
// El valor se suaviza: la rueda del mouse avanza a saltos, y si --p los siguiera tal cual las
// tarjetas darían tirones. En su lugar --p persigue al valor real con una curva suave, y solo
// hay animación mientras todavía le falta llegar.
//
// También escribe --sw y --sh (ancho y alto de la escena en px) y --far y --near (hasta
// dónde se aleja y se acerca cada tarjeta en el eje de profundidad). Con `interactive`,
// las tarjetas (`[data-stage-cards]`) quedan inertes solo al inicio, cuando aún no se ven.
export function useScrollScrub(ref, { enabled = true, interactive = false, reserveTop = false } = {}) {
  useLayoutEffect(() => {
    const element = ref.current
    if (!enabled || !element) return undefined

    let target = 0
    let current = 0
    let frame = 0
    let settle = 0
    let first = true

    const write = (value) => {
      element.style.setProperty('--p', value.toFixed(4))
    }

    const tick = () => {
      current += (target - current) * EASE
      if (Math.abs(target - current) < 0.0005) {
        current = target
        frame = 0
      } else {
        frame = requestAnimationFrame(tick)
      }
      write(current)
    }

    const measure = () => {
      const vh = window.innerHeight
      const travel = Math.max(element.offsetHeight - vh, 1)
      target = clamp(-element.getBoundingClientRect().top / travel)
      const isMobile = window.innerWidth < 768

      // Con botones dentro, no se tocan ni se enfocan mientras no se ven (al inicio).
      if (interactive) {
        const cards = element.querySelector('[data-stage-cards]')
        if (cards) cards.inert = target < INERT_UNTIL
      }
      // Si hay un panel que podría no caber en pantallas bajas (`[data-stage-fit]`), se escribe
      // --fit: cuánto hay que achicarlo (máximo 1) para que entre completo en la ventana.
      // Con `reserveTop`, además se descuenta la barra superior fija (que tapa la parte de arriba
      // de la escena) y se escribe --top para que la escena se centre en el espacio libre.
      const top = reserveTop ? (document.querySelector('header')?.offsetHeight ?? 0) : 0
      const fit = element.querySelector('[data-stage-fit]')
      if (fit) element.style.setProperty('--fit', Math.min(1, (vh - top - 40) / fit.offsetHeight).toFixed(3))
      element.style.setProperty('--top', `${top}px`)
      element.style.setProperty('--sw', String(element.clientWidth))
      element.style.setProperty('--sh', String(vh))
      element.style.setProperty('--far', isMobile ? '-900' : '-1100')
      element.style.setProperty('--near', isMobile ? '350' : '500')

      // La primera medida se muestra tal cual (sin viajar desde cero).
      if (first) {
        first = false
        current = target
        write(current)
      } else if (!frame) {
        frame = requestAnimationFrame(tick)
      }
    }

    // Por seguridad, un instante después de terminar el scroll se muestra el valor final:
    // así nunca queda a medias si el navegador salta cuadros.
    const onScroll = () => {
      measure()
      clearTimeout(settle)
      settle = setTimeout(() => {
        measure()
        cancelAnimationFrame(frame)
        frame = 0
        current = target
        write(current)
      }, 700)
    }

    measure()
    // Si el panel cambia de alto por dentro (por ejemplo, al elegir otro combo con un nombre más
    // largo), se vuelve a calcular cuánto hay que achicarlo para que siga entrando completo.
    const fitElement = element.querySelector('[data-stage-fit]')
    const resizeObserver = fitElement ? new ResizeObserver(measure) : null
    resizeObserver?.observe(fitElement)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(settle)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      resizeObserver?.disconnect()
    }
  }, [ref, enabled, interactive, reserveTop])
}
