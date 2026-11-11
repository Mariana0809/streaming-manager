// Cabecera de cada pantalla del panel: una tarjeta con degradado lila suave, el ícono de la
// sección, el título grande y la frase de apoyo. `actions` es la acción principal de la página
// (ej. "Nueva suscripción"): va a la derecha en pantallas anchas y debajo en celular.
function PageHeader({ icon: Icon, title, subtitle, actions }) {
  return (
    <div className="relative mb-6 overflow-hidden rounded-3xl border border-violet-100 bg-linear-to-br from-white via-violet-50/70 to-indigo-50/60 p-5 shadow-sm sm:p-6 dark:border-violet-500/15 dark:from-gray-900 dark:via-violet-500/5 dark:to-indigo-500/5">
      {/* Adorno: un círculo suave en la esquina */}
      <span aria-hidden="true" className="absolute -right-8 -top-12 h-40 w-40 rounded-full bg-violet-300/25 dark:bg-violet-400/10" />
      <span aria-hidden="true" className="absolute -bottom-16 right-1/3 h-32 w-32 rounded-full bg-sky-200/30 dark:bg-indigo-400/5" />

      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-violet-500 to-violet-700 text-white shadow-lg shadow-violet-600/30 ring-4 ring-white/80 dark:ring-violet-500/10">
            <Icon className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-3xl dark:text-gray-50">{title}</h1>
            {subtitle && <p className="mt-0.5 truncate text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>}
          </div>
        </div>
        {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
      </div>
    </div>
  )
}

export default PageHeader
