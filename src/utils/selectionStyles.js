// Todo lo que la usuaria SELECCIONA (filtro, ítem del menú, vista, opción de
// una lista, casilla, interruptor) usa lila suave: violeta claro translúcido con
// borde fino. Los botones que EJECUTAN una acción usan el violeta sólido de la
// marca con degradado (ver buttonStyles.js): se distinguen por la forma.
// Para cambiar el color de las selecciones de toda la app, se cambia acá.
const TONAL =
  'bg-violet-100 text-violet-700 ring-1 ring-violet-300 dark:bg-violet-400/15 dark:text-violet-200 dark:ring-violet-400/40'

export const selectedSolid = TONAL
export const selectedNav = TONAL
export const selectedSoft = 'bg-violet-100 text-violet-700 dark:bg-violet-400/15 dark:text-violet-200'
export const selectedText = 'text-violet-600 dark:text-violet-300'
export const selectableHover =
  'hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700 dark:hover:border-violet-400/40 dark:hover:bg-violet-400/10 dark:hover:text-violet-200'
export const selectedFocus = 'border-violet-400 ring-2 ring-violet-400/30'
