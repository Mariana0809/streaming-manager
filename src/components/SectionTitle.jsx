// Título de una sección dentro de una tarjeta de detalle.
function SectionTitle({ icon: Icon, children }) {
  return (
    <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-gray-100">
      <Icon className="h-4 w-4 text-violet-600 dark:text-violet-300" />
      {children}
    </h2>
  )
}

export default SectionTitle
