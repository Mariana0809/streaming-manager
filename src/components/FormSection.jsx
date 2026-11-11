// Grupo de campos relacionados dentro de un formulario, con su título.
// `columns={2}` pone los campos de a dos (en pantallas donde entran).
function FormSection({ title, columns = 1, children }) {
  return (
    <section className="flex flex-col gap-4 rounded-3xl border border-gray-200 bg-white p-5 shadow-sm [counter-increment:step] dark:border-violet-500/15 dark:bg-white/3">
      <h3 className="flex items-center gap-2.5 text-sm font-extrabold text-gray-900 dark:text-gray-50">
        {/* El número del paso lo pone el CSS (contador), así no hay que pasarlo. */}
        <span
          aria-hidden="true"
          className="flex h-6 w-6 items-center justify-center rounded-lg bg-violet-100 text-xs font-extrabold text-violet-700 before:content-[counter(step)] dark:bg-violet-500/20 dark:text-violet-200"
        />
        {title}
      </h3>
      <div className={`grid gap-4 ${columns === 2 ? 'sm:grid-cols-2' : ''}`}>{children}</div>
    </section>
  )
}

export default FormSection
