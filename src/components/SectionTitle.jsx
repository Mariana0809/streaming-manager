// Título de una sección dentro de una tarjeta de detalle.
function SectionTitle({ icon: Icon, children }) {
  return (
    <h2 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-gray-800 dark:text-gray-100">
      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300"><Icon className="h-4 w-4" /></span>
      {children}
    </h2>
  )
}

export default SectionTitle
