// Cuánto del recorrido dura el viaje de cada tarjeta (0 a 1). Se escalonan para que
// lleguen una tras otra.
export const FLIGHT_SPAN = 0.45

// Avance de la escena en el que llega la última tarjeta. Desde ahí hasta el final queda un
// tramo con todo acomodado, para usar el carrusel con calma.
export const FLIGHT_END = 0.75

// Estilo de "llegada" de una tarjeta que está dentro de una escena fija (ver
// useScrollScrub): con la variable --p en 0 la tarjeta está lejos, pequeña, girada y
// transparente, y al llegar --p a 1 queda en su lugar. Todo se calcula en el navegador con
// calc(), sin volver a pintar React. Sin escena (sin --p) la tarjeta se ve normal.
//
// Es la versión plana (sin profundidad 3D) para tarjetas dentro de un contenedor con
// scroll, que no puede conservar la perspectiva.
export function flightStyle(index, total) {
  const angle = index * 137.5 * (Math.PI / 180) // ángulo áureo: reparte sin amontonar
  const rotation = (index % 2 === 0 ? 1 : -1) * (2 + (index % 3) * 2)

  return {
    '--s': ((index / total) * (FLIGHT_END - FLIGHT_SPAN)).toFixed(3),
    '--ax': (Math.cos(angle) * 0.24).toFixed(3),
    '--ay': Math.sin(angle).toFixed(3),
    '--rot': rotation,
    '--lp': `clamp(0, calc((var(--p, 1) - var(--s)) / ${FLIGHT_SPAN}), 1)`,
    '--e': 'calc(var(--lp) * var(--lp) * (3 - 2 * var(--lp)))',
    transform:
      'translate(calc(var(--ax) * var(--sw, 1200) * 1px * (1 - var(--e))), calc(var(--ay) * 40px * (1 - var(--e)))) rotate(calc(var(--rot) * (1 - var(--e)) * 1deg)) scale(calc(0.65 + 0.35 * var(--e)))',
    opacity: 'min(1, calc(var(--lp) / 0.3))',
  }
}

// Posición (dentro de una escena fija de alto `height`) de la ancla del menú. Es el punto en el
// que, al saltar con el menú (que deja 5rem arriba para la barra), la escena ya está casi al final
// del recorrido: todo acomodado y todavía fija en pantalla. Con un porcentaje del alto total la
// ancla quedaba más allá del final de la escena y el salto se pasaba.
export function settledAnchorTop(height) {
  return `calc((${height} - 100svh) * 0.98 + 5rem)`
}

// Estilo del encabezado que aparece cuando ya está todo acomodado (de p = 0,45 a 0,7).
export const HEADING_REVEAL_STYLE = { opacity: 'clamp(0, calc((var(--p, 0) - 0.45) / 0.25), 1)' }
