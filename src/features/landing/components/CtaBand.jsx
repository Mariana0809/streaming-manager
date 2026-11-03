import { IconMessage } from '../../../components/icons'
import { getButtonClass } from '../../../utils/buttonStyles'
import { buildContactUrl } from '../utils/requestUrl'

// Banda de cierre antes del pie. Sin el número de WhatsApp solo ofrece volver al catálogo.
function CtaBand({ whatsappNumber }) {
  const contactUrl = buildContactUrl(whatsappNumber)

  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-violet-100 via-violet-50 to-indigo-100 px-6 py-12 text-center shadow-sm ring-1 ring-violet-200 dark:from-violet-500/25 dark:via-violet-500/10 dark:to-indigo-500/15 dark:ring-violet-500/20 sm:px-12">
        <span
          aria-hidden="true"
          className="absolute -right-10 -top-16 h-52 w-52 rounded-full bg-violet-300/30 dark:bg-violet-400/10"
        />

        <div className="relative">
          <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            ¿Listo para elegir su plataforma?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-gray-600 dark:text-violet-100">
            Revise el catálogo y solicite la que prefiera. Si tiene dudas, escríbanos y con gusto le ayudamos.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a
              href="#catalogo"
              className={getButtonClass({ variant: contactUrl ? 'outline' : 'primary', className: 'px-6 py-3' })}
            >
              Ver catálogo
            </a>
            {contactUrl && (
              <a
                href={contactUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={getButtonClass({ variant: 'primary', className: 'px-6 py-3' })}
              >
                <IconMessage />
                Escribir por WhatsApp
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default CtaBand
