import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import BackLink from '../../../components/BackLink'
import LandingFooter from '../components/LandingFooter'
import { IconLock } from '../../../components/icons'

const TERMS = [
  {
    title: 'El servicio',
    text: 'MStream ofrece perfiles en cuentas de plataformas de streaming. Cada perfil es de uso personal, con su propio nombre y su PIN.',
  },
  {
    title: 'Duración y renovación',
    text: 'Cada suscripción dura 30 días como mínimo y puede renovarse cuando termine. El precio de cada plataforma es el que aparece en el catálogo al momento de solicitarla.',
  },
  {
    title: 'Uso del perfil',
    text: 'No comparta sus credenciales con otras personas. No cambie la contraseña de la cuenta ni el PIN de su perfil.',
  },
  {
    title: 'Soporte y compensación',
    text: 'Si su cuenta falla, escríbanos por WhatsApp para ayudarle a resolverlo. El tiempo sin servicio se compensa: por cada día sin acceso, se le repone un día más.',
  },
  {
    title: 'Marcas',
    text: 'MStream no está afiliado ni patrocinado por las plataformas ni por los medios de pago que aparecen en esta página. Sus nombres y logotipos pertenecen a sus respectivos propietarios.',
  },
]

const PRIVACY = [
  {
    title: 'Qué datos usamos',
    text: 'Para prestarle el servicio usamos su nombre y su número de teléfono, y su correo si nos lo entrega. Los usamos para gestionar su suscripción y avisarle por WhatsApp antes de que venza.',
  },
  {
    title: 'Esta página',
    text: 'Esta página pública no le pide datos, no usa herramientas de análisis ni cookies de seguimiento. Solo guarda en su navegador su preferencia de modo claro u oscuro.',
  },
  {
    title: 'Sus datos no se publican',
    text: 'Los datos de nuestros clientes no se muestran en esta página: el catálogo solo muestra plataformas y precios.',
  },
  {
    title: 'Sus derechos',
    text: 'Puede pedirnos por WhatsApp que le informemos qué datos suyos tenemos, que los corrijamos o que los eliminemos, conforme a la Ley 1581 de 2012.',
  },
]

const SECTIONS = [
  { id: 'terminos', eyebrow: 'Condiciones', title: 'Términos de uso', items: TERMS },
  { id: 'privacidad', eyebrow: 'Sus datos', title: 'Política de privacidad', items: PRIVACY },
]

function Block({ id, eyebrow, title, items }) {
  return (
    <section
      id={id}
      className="scroll-mt-24 overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm dark:border-violet-500/15 dark:bg-gray-900"
    >
      <header className="border-b border-violet-100 bg-linear-to-br from-violet-50 to-white px-6 py-5 dark:border-violet-500/15 dark:from-violet-500/10 dark:to-gray-900">
        <p className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">{eyebrow}</p>
        <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-gray-900 dark:text-gray-50">{title}</h2>
      </header>

      <ol className="divide-y divide-gray-100 dark:divide-violet-500/10">
        {items.map((item, index) => (
          <li key={item.title} id={`${id}-${index}`} className="flex scroll-mt-24 gap-4 px-6 py-5">
            <span
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-sm font-extrabold text-violet-700 dark:bg-violet-500/20 dark:text-violet-200"
            >
              {index + 1}
            </span>
            <div className="min-w-0">
              <h3 className="font-bold text-gray-900 dark:text-gray-50">{item.title}</h3>
              <p className="mt-1 leading-relaxed text-gray-600 dark:text-gray-300">{item.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

// Texto corto de términos y privacidad. Es público, igual que la landing.
function LegalPage() {
  const { hash } = useLocation()

  // Al llegar desde el pie con #terminos o #privacidad, baja a esa sección.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash])

  return (
    <div className="min-h-screen bg-linear-to-b from-violet-100/70 via-gray-100 to-gray-100 dark:from-violet-950/50 dark:via-gray-950 dark:to-gray-950">
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <BackLink to="/">Volver al inicio</BackLink>

        <div className="relative animate-fade-up overflow-hidden rounded-3xl border border-violet-100 bg-linear-to-br from-white via-violet-50 to-indigo-50 p-7 shadow-sm motion-reduce:animate-none sm:p-9 dark:border-violet-500/20 dark:from-gray-900 dark:via-violet-950/40 dark:to-gray-900">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-violet-300/30 blur-3xl dark:bg-violet-500/20"
          />
          <div className="relative flex items-center gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-violet-600 shadow-lg ring-1 ring-violet-100 dark:bg-gray-800 dark:text-violet-300 dark:ring-violet-500/20">
              <IconLock className="h-7 w-7" />
            </span>
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl dark:text-gray-50">
                Términos y privacidad
              </h1>
              <p className="mt-1 text-gray-500 dark:text-gray-400">Última actualización: 3 de noviembre de 2026.</p>
            </div>
          </div>
        </div>

        {/* Accesos rápidos a cada sección. */}
        <nav aria-label="Secciones" className="mt-6 flex gap-2">
          {SECTIONS.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className="rounded-full border border-violet-200 bg-white px-4 py-2 text-sm font-semibold text-violet-700 shadow-sm transition hover:bg-violet-50 dark:border-violet-500/25 dark:bg-gray-900 dark:text-violet-200 dark:hover:bg-violet-500/10"
            >
              {section.title}
            </a>
          ))}
        </nav>

        <div className="mt-8">
          <div className="flex flex-col gap-8">
            {SECTIONS.map((section) => (
              <Block key={section.id} {...section} />
            ))}
          </div>
        </div>
      </main>

      <LandingFooter />
    </div>
  )
}

export default LegalPage
