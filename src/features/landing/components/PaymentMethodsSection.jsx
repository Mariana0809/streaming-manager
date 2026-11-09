import PaymentLogo from './PaymentLogo'
import ScrollStage from './ScrollStage'
import { PAYMENT_METHODS } from '../utils/paymentMethods'

function PaymentCard({ name }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 rounded-2xl bg-white px-3 text-center shadow-xl shadow-violet-900/15 ring-1 ring-violet-200/80 dark:bg-gray-900 dark:ring-violet-500/30">
      <PaymentLogo name={name} />
      <span className="font-bold text-gray-900 dark:text-gray-50">{name}</span>
    </div>
  )
}

// Medios de pago: las tarjetas llegan desde el fondo mientras se baja y terminan acomodadas
// en una fila. Los enlaces del menú llevan al punto en que ya están todas a la vista.
function PaymentMethodsSection() {
  const cards = PAYMENT_METHODS.map((name) => ({ key: name, node: <PaymentCard name={name} /> }))

  return (
    <ScrollStage
      cards={cards}
      eyebrow="Pagos"
      title="Medios de pago"
      titleId="medios-de-pago-titulo"
      finalText="Puede pagar con cualquiera de estos medios."
      hint="Siga bajando"
      sizeClass="[--cw:8.5rem] [--ch:8rem] [--gap:0.5rem] [--yoff:1.5rem] md:[--cw:9.5rem] md:[--ch:9rem] md:[--gap:1rem] md:[--yoff:1.5rem]"
      height="200svh"
      anchorId="medios-de-pago"
    />
  )
}

export default PaymentMethodsSection
