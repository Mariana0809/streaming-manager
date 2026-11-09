import { useState } from 'react'
import { IconChevronDown } from '../../../components/icons'
import { formatPaymentMethods } from '../utils/paymentMethods'
import Reveal from './Reveal'

const QUESTIONS = [
  {
    question: '¿Qué es un perfil?',
    answer:
      'Es su espacio dentro de la cuenta de la plataforma, con su propio nombre y su PIN personal, para que su historial y sus preferencias no se mezclen con los de otras personas.',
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
]

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500'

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

      <ul className="flex flex-col gap-3">
        {QUESTIONS.map(({ question, answer }, index) => {
          const isOpen = openIndex === index

          return (
            <Reveal as="li" key={question} delay={index * 90}>
              <div
                className={`overflow-hidden rounded-2xl border bg-white transition duration-300 motion-reduce:transition-none dark:bg-gray-900 ${
                  isOpen
                    ? 'border-violet-300 shadow-lg shadow-violet-600/10 dark:border-violet-500/40'
                    : 'border-gray-200 shadow-sm hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-md dark:border-violet-500/15 dark:hover:border-violet-500/30'
                }`}
              >
                <h3>
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    aria-expanded={isOpen}
                    aria-controls={`respuesta-${index}`}
                    className={`flex w-full items-center gap-4 px-5 py-4 text-left font-semibold text-gray-900 dark:text-gray-50 ${FOCUS}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold transition duration-300 motion-reduce:transition-none ${
                        isOpen
                          ? 'bg-linear-to-br from-violet-500 to-violet-700 text-white shadow-md shadow-violet-600/30'
                          : 'bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300'
                      }`}
                    >
                      {index + 1}
                    </span>
                    <span className="flex-1">{question}</span>
                    <IconChevronDown
                      className={`h-5 w-5 shrink-0 text-gray-400 transition-transform duration-300 motion-reduce:transition-none dark:text-gray-500 ${
                        isOpen ? 'rotate-180 text-violet-500' : ''
                      }`}
                    />
                  </button>
                </h3>

                {/* La respuesta se despliega suavemente: la fila pasa de 0 a su alto real. */}
                <div
                  id={`respuesta-${index}`}
                  inert={!isOpen}
                  className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${
                    isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="px-5 pb-5 pl-18 text-gray-600 dark:text-gray-300">{answer}</p>
                  </div>
                </div>
              </div>
            </Reveal>
          )
        })}
      </ul>
    </section>
  )
}

export default FaqSection
