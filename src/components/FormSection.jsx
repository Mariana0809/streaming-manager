// Grupo de campos relacionados dentro de un formulario, con su título.
// `columns={2}` pone los campos de a dos (en pantallas donde entran).
function FormSection({ title, columns = 1, children }) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-violet-600 dark:text-violet-300">{title}</h3>
      <div className={`grid gap-3 ${columns === 2 ? 'sm:grid-cols-2' : ''}`}>{children}</div>
    </section>
  )
}

export default FormSection
