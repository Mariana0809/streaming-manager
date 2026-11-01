// Tabla de listado. `headers` son los rótulos de las columnas de datos; la
// última columna ("Acciones", alineada a la derecha) se agrega sola.
function DataTable({ headers, children }) {
  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500 dark:bg-gray-800/60 dark:text-gray-400">
              {headers.map((header) => (
                <th key={header} className="px-4 py-3 font-semibold">
                  {header}
                </th>
              ))}
              {/* w-px + nowrap: la columna mide lo que miden sus botones y el rótulo queda centrado sobre ellos. */}
              <th className="w-px whitespace-nowrap px-4 py-3 text-center font-semibold">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">{children}</tbody>
        </table>
      </div>
    </div>
  )
}

// Fila clickeable (lleva al detalle). Las celdas de acciones deben detener el clic.
export function DataRow({ className = '', ...props }) {
  return (
    <tr
      className={`cursor-pointer transition hover:bg-violet-50/60 dark:hover:bg-violet-500/5 ${className}`}
      {...props}
    />
  )
}

export default DataTable
