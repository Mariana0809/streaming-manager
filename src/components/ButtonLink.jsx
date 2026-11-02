import { Link } from 'react-router-dom'
import { getButtonClass } from '../utils/buttonStyles'

// Enlace con el aspecto de un botón: navega, pero se ve igual que <Button>.
function ButtonLink({ variant = 'outline', tone = 'neutral', className = '', ...props }) {
  return <Link className={getButtonClass({ variant, tone, className })} {...props} />
}

export default ButtonLink
