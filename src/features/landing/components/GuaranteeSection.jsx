import Reveal from './Reveal'
import { IconRefresh, IconLock, IconCheck } from '../../../components/icons'

// Cada garantía repite algo que el negocio ya cumple (ver soporte y preguntas
// frecuentes): no se promete nada más.
const GUARANTEES = [
  {
    icon: IconRefresh,
    title: 'Reposición día por día',
    text: 'Si su cuenta falla, le reponemos un día por cada día que se quede sin acceso.',
  },
  {
    icon: IconLock,
    title: 'Un perfil solo suyo',
    text: 'Cada perfil lleva su nombre y su PIN personal. No se comparte con nadie más.',
  },
  {
    icon: IconCheck,
    title: 'Entrega tras su pago',
    text: 'Cuando confirmamos su pago, le enviamos los datos de acceso por WhatsApp.',
  },
]

function GuaranteeSection() {
  return (
    <section id="garantia" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14 sm:px-6">
      <div className="rounded-3xl bg-linear-to-br from-violet-100 via-white to-indigo-100 p-6 ring-1 ring-violet-200/70 sm:p-10 dark:from-violet-950/60 dark:via-gray-900 dark:to-indigo-950/50 dark:ring-violet-500/20">
        <div className="mb-8 text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">Garantía</p>
          <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-gray-900 dark:text-gray-50">
            Compre con tranquilidad
          </h2>
        </div>

        <ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {GUARANTEES.map(({ icon: Icon, title, text }, index) => (
            <Reveal as="li" key={title} delay={index * 150} className="flex flex-col items-center text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-violet-500 to-violet-700 text-white shadow-lg shadow-violet-600/30">
                <Icon className="h-7 w-7" />
              </span>
              <h3 className="mt-4 font-bold text-gray-900 dark:text-gray-50">{title}</h3>
              <p className="mt-1 max-w-xs text-sm text-gray-600 dark:text-gray-300">{text}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default GuaranteeSection
