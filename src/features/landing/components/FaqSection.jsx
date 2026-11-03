import { useState } from 'react'
import { IconChevronDown } from '../../../components/icons'
import { formatPaymentMethods } from '../utils/paymentMethods'

const QUESTIONS = [
  {
    question: '¿Qué es un perfil?',
    answer:
      'Cada cuenta tiene hasta 5 perfiles. Usted recibe el suyo, con su propio nombre y su PIN personal, para que su historial y sus preferencias no se mezclen con los de otras personas.',
  },
  {
    question: '¿Cuánto dura cada suscripción?',
    answer: 'Cada suscripción dura 30 días como mínimo y puede renovarse cuando termine.',
  },
  {
    question: '¿Cómo sabré cuándo vence la mía?',
    answer: 'Antes de que venza le avisamos por WhatsApp, para que usted decida si desea renovarla.',
  },
  {
    question: '¿Qué medios de pago aceptan?',
    answer: `Puede pagar con ${formatPaymentMethods()}.`,
  },
  {
    question: '¿Qué hago si mi cuenta falla?',
    answer:
      'Escríbanos por WhatsApp: le ayudamos a resolverlo y le compensamos el tiempo sin servicio. Por cada día sin acceso, se le repone un día más.',
  },
  {
    question: '¿Puedo cambiar la contraseña o el PIN?',
    answer:
      'No. Le pedimos no cambiar la contraseña de la cuenta ni el PIN de su perfil, y no compartirlos con otras personas.',
  },
  {
    question: '¿Qué significa «Agotado»?',
    answer:
      'Que en este momento no quedan perfiles libres en esa plataforma. El catálogo vuelve a mostrarla como disponible cuando se libera un perfil.',
  },
]

function FaqSection() {
  // Solo una respuesta abierta a la vez; tocar la que está abierta la cierra.
  const [openIndex, setOpenIndex] = useState(null)

  return (
    <section id="preguntas" className="mx-auto max-w-3xl scroll-mt-20 px-4 py-14 sm:px-6">
      <div className="mb-8 text-center">
        <p className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">Ayuda</p>
        <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-gray-900 dark:text-gray-50">
          Preguntas frecuentes
        </h2>
      </div>

      <div className="flex flex-col gap-3">
        {QUESTIONS.map(({ question, answer }, index) => (
          <details
            key={question}
            open={openIndex === index}
            className="group rounded-2xl border border-gray-200 bg-white shadow-sm transition open:border-violet-300 open:shadow-md dark:border-violet-500/15 dark:bg-gray-900 dark:open:border-violet-500/40"
          >
            <summary
              onClick={(event) => {
                // El <details> se abre y se cierra solo; se frena para que mande el estado.
                event.preventDefault()
                setOpenIndex(openIndex === index ? null : index)
              }}
              className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold text-gray-900 dark:text-gray-50 [&::-webkit-details-marker]:hidden">
              {question}
              <IconChevronDown className="h-5 w-5 shrink-0 text-gray-400 transition-transform group-open:rotate-180 dark:text-gray-500" />
            </summary>
            <p className="px-5 pb-5 text-gray-600 dark:text-gray-300">{answer}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

export default FaqSection
