import PaymentLogo from './PaymentLogo'
import { PAYMENT_METHODS } from '../utils/paymentMethods'

function PaymentMethodsSection() {
  return (
    <section id="medios-de-pago" className="mx-auto max-w-4xl scroll-mt-20 px-4 py-14 sm:px-6">
      <div className="mb-8 text-center">
        <p className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">Pagos</p>
        <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-gray-900 dark:text-gray-50">
          Medios de pago
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-gray-500 dark:text-gray-400">
          Puede pagar con cualquiera de estos medios.
        </p>
      </div>

      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {PAYMENT_METHODS.map((name) => (
          <li
            key={name}
            className="flex flex-col items-center gap-3 rounded-2xl border border-gray-200 bg-white px-4 py-6 text-center shadow-sm transition duration-200 hover:-translate-y-1 hover:border-violet-300 hover:shadow-xl hover:shadow-violet-600/10 dark:border-violet-500/15 dark:bg-gray-900 dark:hover:border-violet-500/40"
          >
            <PaymentLogo name={name} />
            <span className="font-bold text-gray-900 dark:text-gray-50">{name}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default PaymentMethodsSection
