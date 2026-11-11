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
  'w-full rounded-xl border border-gray-200 bg-gray-50/70 px-3.5 py-3 text-sm text-gray-800 transition hover:border-gray-300 focus:border-violet-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-violet-500/15 dark:border-violet-500/20 dark:bg-gray-800/70 dark:focus:bg-gray-800 dark:text-gray-100 dark:hover:border-gray-500 aria-invalid:border-red-400 aria-invalid:ring-2 aria-invalid:ring-red-400/30 dark:aria-invalid:border-red-400 dark:[&::-webkit-calendar-picker-indicator]:invert [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [-moz-appearance:textfield]'
