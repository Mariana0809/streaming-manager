import { useState } from 'react'
import PlatformIcon from '../../../components/PlatformIcon'

// Formatos que se aceptan, en este orden. Los archivos viven en
// public/medios-de-pago/ y se llaman como el medio, en minúsculas:
// nequi.svg, bre-b.png, daviplata.webp, nu.svg...
const EXTENSIONS = ['svg', 'png', 'webp']

// Muestra el logo del medio de pago si el archivo existe. Si no hay ninguno
// (o no carga), cae al cuadro con el color de la marca y sus iniciales.
function PaymentLogo({ name, small = false }) {
  const [attempt, setAttempt] = useState(0)

  if (attempt >= EXTENSIONS.length) {
    return <PlatformIcon name={name} size={small ? 'sm' : 'md'} />
  }

  return (
    <img
      src={`/medios-de-pago/${name.toLowerCase()}.${EXTENSIONS[attempt]}`}
      alt={name}
      onError={() => setAttempt((current) => current + 1)}
      className={`w-auto max-w-full rounded-xl bg-white ring-1 ring-gray-200 dark:ring-gray-700 ${small ? 'h-9 p-1' : 'h-14 p-2'}`}
    />
  )
}

export default PaymentLogo
