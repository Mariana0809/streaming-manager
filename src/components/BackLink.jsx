import ButtonLink from './ButtonLink'
import { IconArrowLeft } from './icons'

// Enlace para volver al listado desde una página de detalle.
function BackLink({ to, children, className = '' }) {
  return (
    <ButtonLink to={to} className={`group mb-5 ${className}`}>
      <IconArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
      {children}
    </ButtonLink>
  )
}

export default BackLink
