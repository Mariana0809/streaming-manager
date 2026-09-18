import Spinner from './Spinner'

// Reemplaza el típico "Cargando..." en texto plano de cada página por un
// spinner centrado. `label` es el mensaje que va al lado (opcional).
function PageLoader({ label = 'Cargando...' }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-gray-500 dark:text-gray-400">
      <Spinner className="h-6 w-6" />
      <span>{label}</span>
    </div>
  )
}

export default PageLoader
