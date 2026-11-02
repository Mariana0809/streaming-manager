// Clases compartidas para que todos los inputs de la app se vean iguales,
// sin repetir el mismo string larguísimo en cada formulario.
//
// El ícono del selector nativo de fecha (input type="date") lo dibuja el
// navegador en negro y no sigue el `currentColor` del resto — sin esto, en
// modo oscuro queda casi invisible contra el fondo. `invert` no afecta a los
// demás tipos de input: solo existe ese pseudoelemento en los de fecha/hora.
//
// Las flechitas del selector nativo de número (input type="number") también
// son del navegador: no se pueden colorear ni siguen el diseño de la app, así
// que se ocultan (Chrome/Safari con appearance-none, Firefox con la
// propiedad -moz-appearance).
export const inputClass =
  'w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-800 shadow-sm transition hover:border-gray-400 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30 dark:border-violet-500/20 dark:bg-gray-800/70 dark:text-gray-100 dark:hover:border-gray-500 dark:[&::-webkit-calendar-picker-indicator]:invert [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [-moz-appearance:textfield]'
