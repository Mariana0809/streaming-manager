import { Children } from 'react'
import { IconChevronDown } from './icons'

// Flecha de una columna ordenable: apagada si no es la ordenada, y girada según el sentido.
function SortArrow({ direction }) {
  return (
    <IconChevronDown
      className={`h-3.5 w-3.5 transition-transform ${
        direction ? 'text-violet-700 dark:text-violet-200' : 'opacity-40'
      } ${direction === 'asc' ? 'rotate-180' : ''}`}
    />
  )
}

// Tabla de listado. `headers` son los rótulos de las columnas de datos; la
// última columna ("Acciones", alineada a la derecha) se agrega sola. Al pie
// muestra cuántos registros hay. Un encabezado puede ser un texto o, para que se pueda
// ordenar pulsándolo, { label, sortKey } junto con `sort` y `onSort` (ver useSort).
function DataTable({ headers, sort, onSort, children }) {
  const count = Children.count(children)

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-violet-500/15 dark:bg-gray-900">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-violet-100 bg-linear-to-r from-violet-50 via-violet-50/70 to-indigo-50/60 text-xs uppercase tracking-wider text-violet-700 dark:border-violet-500/15 dark:from-violet-500/10 dark:via-violet-500/5 dark:to-transparent dark:text-violet-300">
              {headers.map((header) => {
                const label = typeof header === 'string' ? header : header.label
                const sortKey = typeof header === 'string' ? null : header.sortKey
                const direction = sort?.key === sortKey ? sort.direction : null

                return (
                  <th
                    key={label}
                    aria-sort={direction ? (direction === 'asc' ? 'ascending' : 'descending') : undefined}
                    className="px-5 py-3.5 font-bold"
                  >
                    {sortKey && onSort ? (
                      <button
                        type="button"
                        onClick={() => onSort(sortKey)}
                        title="Ordenar"
                        className="-mx-1.5 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-bold uppercase tracking-wider transition hover:bg-violet-100 focus-visible:outline-2 focus-visible:outline-violet-500 dark:hover:bg-violet-500/15"
                      >
                        {label}
                        <SortArrow direction={direction} />
                      </button>
                    ) : (
                      label
                    )}
                  </th>
                )
              })}
              {/* w-px + nowrap: la columna mide lo que miden sus botones y el rótulo queda centrado sobre ellos. */}
              <th className="w-px whitespace-nowrap px-5 py-3.5 text-center font-bold">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">{children}</tbody>
        </table>
      </div>

      <p className="border-t border-gray-100 bg-gray-50/60 px-5 py-2.5 text-xs font-medium text-gray-500 dark:border-gray-800 dark:bg-white/2 dark:text-gray-400">
        {count === 1 ? '1 registro' : `${count} registros`}
      </p>
    </div>
  )
}

// Fila clickeable (lleva al detalle). Las celdas de acciones deben detener el clic.
export function DataRow({ className = '', ...props }) {
  return (
    <tr
      className={`cursor-pointer transition even:bg-gray-50/50 hover:bg-violet-50 hover:shadow-[inset_3px_0_0_0_var(--color-violet-500)] dark:even:bg-white/2 dark:hover:bg-violet-500/10 ${className}`}
      {...props}
    />
  )
}

export default DataTable
