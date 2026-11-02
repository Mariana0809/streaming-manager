import { getButtonClass } from '../utils/buttonStyles'

// Variantes: primary (acción principal), outline (secundaria), danger,
// outline-danger, ghost e icon (acciones de tarjeta y tabla, con `tone`).
function Button({ variant = 'primary', tone = 'neutral', className = '', ...props }) {
  return <button className={getButtonClass({ variant, tone, className })} {...props} />
}

export default Button
