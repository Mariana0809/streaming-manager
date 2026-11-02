// Grupo de campos relacionados dentro de un formulario, con su título.
// `columns={2}` pone los campos de a dos (en pantallas donde entran).
function FormSection({ title, columns = 1, children }) {
  return (
    <section className="flex flex-col gap-4 rounded-2xl bg-violet-50/60 p-4 ring-1 ring-violet-100 dark:bg-violet-500/5 dark:ring-violet-500/15">
      <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-violet-500" />
        {title}
      </h3>
      <div className={`grid gap-4 ${columns === 2 ? 'sm:grid-cols-2' : ''}`}>{children}</div>
    </section>
  )
}

export default FormSection
