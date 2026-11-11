// Tarjeta de un registro del listado (cliente, plataforma, cuenta, proveedor, suscripción).
// Todas comparten el mismo esqueleto para que se lean igual:
//  - arriba: la imagen o iniciales (`lead`), el nombre (`title`), una línea de apoyo (`subtitle`)
//    y el estado (`status`);
//  - en medio: las cifras (`stats`), en una franja con divisores, y lo que se quiera agregar (`children`);
//  - abajo: algo a la izquierda (`footerStart`) y los botones de acción (`actions`) agrupados.
// `stats` es [{ label, value, valueClassName }]. `dimmed` atenúa la tarjeta (inactiva).
import { useNavigate } from 'react-router-dom'

// Con `to`, toda la tarjeta lleva al detalle; los botones y enlaces de adentro siguen
// funcionando por su cuenta (el clic en ellos no navega).
const INTERACTIVE = 'a, button, input, select, textarea, label'

function EntityCard({ to, lead, title, subtitle, meta, status, stats = [], children, footerStart, actions, dimmed = false, className = '', ...props }) {
  const navigate = useNavigate()
  const openProps = to
    ? {
        role: 'link',
        tabIndex: 0,
        'aria-label': typeof title === 'string' ? `Ver detalle de ${title}` : undefined,
        onClick: (event) => {
          if (!event.target.closest(INTERACTIVE)) navigate(to)
        },
        onKeyDown: (event) => {
          if (event.key === 'Enter' && event.target === event.currentTarget) navigate(to)
        },
      }
    : {}

  return (
    <article
      {...openProps}
      className={`group relative flex h-full flex-col overflow-hidden rounded-3xl border border-gray-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-violet-300 hover:shadow-2xl hover:shadow-violet-600/10 motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:border-violet-500/15 dark:bg-gray-900 dark:hover:border-violet-500/40 ${
        dimmed ? 'opacity-70' : ''
      } ${to ? 'cursor-pointer focus-visible:outline-2 focus-visible:outline-violet-500' : ''} ${className}`}
      {...props}
    >
      {/* Resplandor suave en la esquina; se intensifica al pasar el mouse */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-violet-300/20 blur-2xl transition duration-300 group-hover:bg-violet-400/30 dark:bg-violet-500/10 dark:group-hover:bg-violet-500/20"
      />

      <div className="relative flex items-start gap-4">
        {lead && <div className="shrink-0">{lead}</div>}
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="min-w-0 truncate text-lg font-extrabold leading-tight tracking-tight text-gray-900 dark:text-gray-50">
              {title}
            </h3>
            {status && <div className="shrink-0">{status}</div>}
          </div>
          {subtitle && <p className="mt-0.5 truncate text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>}
          {meta && <p className="truncate text-xs text-gray-400 dark:text-gray-500">{meta}</p>}
        </div>
      </div>

      {stats.length > 0 && (
        <dl
          className="relative mt-5 grid divide-x divide-gray-200/80 rounded-2xl bg-gray-50/80 ring-1 ring-gray-100 dark:divide-violet-500/10 dark:bg-white/3 dark:ring-violet-500/10"
          style={{ gridTemplateColumns: `repeat(${stats.length}, minmax(0, 1fr))` }}
        >
          {stats.map((stat) => (
            <div key={stat.label} className="min-w-0 px-4 py-3">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">{stat.label}</dt>
              <dd
                className={`mt-0.5 flex items-center gap-1.5 truncate text-lg font-extrabold tabular-nums ${
                  stat.valueClassName ?? 'text-gray-900 dark:text-gray-50'
                }`}
                title={stat.title}
              >
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      )}

      {children && <div className="relative mt-4">{children}</div>}

      <div className="relative mt-auto flex items-center justify-between gap-3 pt-5">
        <div className="min-w-0">{footerStart}</div>
        {actions && (
          <div className="inline-flex shrink-0 items-center gap-0.5 rounded-2xl bg-gray-50 p-1 ring-1 ring-gray-100 dark:bg-white/3 dark:ring-violet-500/10">
            {actions}
          </div>
        )}
      </div>
    </article>
  )
}

export default EntityCard
