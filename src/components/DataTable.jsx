import { Children } from 'react'

// Tabla de listado. `headers` son los rótulos de las columnas de datos; la
// última columna ("Acciones", alineada a la derecha) se agrega sola. Al pie
// muestra cuántos registros hay.
function DataTable({ headers, children }) {
  const count = Children.count(children)

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-violet-500/15 dark:bg-gray-900">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-violet-100 bg-violet-50/70 text-xs uppercase tracking-wider text-violet-700 dark:border-violet-500/15 dark:bg-violet-500/10 dark:text-violet-300">
              {headers.map((header) => (
                <th key={header} className="px-5 py-3.5 font-bold">
                  {header}
                </th>
              ))}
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
      className={`cursor-pointer transition even:bg-gray-50/50 hover:bg-violet-50 dark:even:bg-white/2 dark:hover:bg-violet-500/10 ${className}`}
      {...props}
    />
  )
}

export default DataTable
