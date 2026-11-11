function Field({ label, required, hint, className = '', children }) {
  return (
    <div className={`group/field ${className}`}>
      <label className="mb-1.5 block text-[13px] font-semibold text-gray-600 dark:text-gray-300">
        {label}
        {required && (
          <span className="ml-0.5 text-red-500 dark:text-red-400" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {hint && <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">{hint}</p>}
      {/* Mensajes de error: se muestran solos cuando un campo de este bloque queda marcado
          como inválido (ver markInvalidFields en utils/formValidation.js). */}
      <p
        role="alert"
        className="mt-1.5 hidden text-xs font-semibold text-red-600 group-has-[[data-invalid=required]]/field:block dark:text-red-400"
      >
        Este campo es obligatorio.
      </p>
      <p
        role="alert"
        className="mt-1.5 hidden text-xs font-semibold text-red-600 group-has-[[data-invalid=format]]/field:block dark:text-red-400"
      >
        Revise el valor de este campo.
      </p>
    </div>
  )
}

export default Field
