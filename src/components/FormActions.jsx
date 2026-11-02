import Button from './Button'
import Spinner from './Spinner'

// Botones del pie del formulario: quedan fijos abajo del panel, con aire
// alrededor. Los márgenes negativos compensan el padding horizontal del panel
// para que el borde superior llegue de lado a lado. Sin ícono: el texto
// ("Guardar cambios", "Agregar cuenta") ya dice qué hace el botón.
function FormActions({ onCancel, isSubmitting, submitLabel }) {
  return (
    <div className="-mx-5 flex shrink-0 gap-3 border-t border-gray-100 bg-white px-5 pb-6 pt-4 dark:border-gray-800 dark:bg-gray-900">
      <Button type="button" variant="outline" onClick={onCancel} className="grow basis-0">
        Cancelar
      </Button>
      <Button type="submit" disabled={isSubmitting} className="grow-2 basis-0">
        {isSubmitting && <Spinner />}
        {isSubmitting ? 'Guardando...' : submitLabel}
      </Button>
    </div>
  )
}

export default FormActions
