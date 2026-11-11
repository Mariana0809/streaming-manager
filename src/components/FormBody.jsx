import { useEffect, useRef, useState } from 'react'

// Cuenta los campos obligatorios del formulario y cuántos ya tienen valor.
function countRequired(form) {
  const fields = [...form.querySelectorAll('[required]')].filter((el) => !el.disabled && el.type !== 'hidden')
  const done = fields.filter((el) => (el.type === 'checkbox' ? el.checked : String(el.value ?? '').trim() !== '')).length
  return { done, total: fields.length }
}

// Parte de un formulario que hace scroll, dentro de SidePanel. Los márgenes
// negativos devuelven el ancho que le quita el padding del panel, para que la
// barra de scroll quede en el borde y no pegada al contenido.
//
// Arriba muestra una barra de avance con cuántos campos obligatorios ya están completos.
// Lee el formulario directamente (no hay que pasarle nada) y se actualiza al escribir,
// elegir o cambiar de campo.
function FormBody({ children }) {
  const bodyRef = useRef(null)
  const [progress, setProgress] = useState({ done: 0, total: 0 })

  useEffect(() => {
    const form = bodyRef.current?.closest('form')
    if (!form) return undefined

    const update = () => {
      const next = countRequired(form)
      setProgress((current) => (current.done === next.done && current.total === next.total ? current : next))
    }

    const first = setTimeout(update, 0)
    // focusin cubre los valores que cambian sin evento (por ejemplo, una lista que termina de cargar).
    const events = ['input', 'change', 'focusin']
    events.forEach((name) => form.addEventListener(name, update))
    return () => {
      clearTimeout(first)
      events.forEach((name) => form.removeEventListener(name, update))
    }
  }, [])

  const { done, total } = progress
  const isComplete = total > 0 && done === total

  return (
    <div ref={bodyRef} className="-mx-6 flex flex-1 flex-col gap-4 overflow-y-auto px-6 pb-6 [counter-reset:step]">
      {total > 0 && (
        <div aria-live="polite" className="rounded-2xl bg-violet-50/70 px-4 py-3 ring-1 ring-violet-100 dark:bg-violet-500/5 dark:ring-violet-500/15">
          <div className="flex items-center justify-between gap-3 text-xs font-semibold text-gray-600 dark:text-gray-300">
            <span>{isComplete ? 'Todo listo para guardar' : 'Campos obligatorios completos'}</span>
            <span className={isComplete ? 'text-emerald-600 dark:text-emerald-400' : ''}>
              {done} de {total}
            </span>
          </div>
          <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-violet-100 dark:bg-violet-500/15">
            {/* Único estilo inline: el ancho depende del avance. */}
            <div
              className={`h-2 rounded-full transition-all duration-300 ${isComplete ? 'bg-emerald-500' : 'bg-violet-400'}`}
              style={{ width: `${(done / total) * 100}%` }}
            />
          </div>
        </div>
      )}
      {children}
    </div>
  )
}

export default FormBody
