import BackLink from '../../../components/BackLink'
import LandingFooter from '../components/LandingFooter'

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
    text: 'Los datos de nuestros clientes no se muestran en esta página: el catálogo solo muestra plataformas, precios y disponibilidad.',
  },
  {
    title: 'Sus derechos',
    text: 'Puede pedirnos por WhatsApp que le informemos qué datos suyos tenemos, que los corrijamos o que los eliminemos, conforme a la Ley 1581 de 2012.',
  },
]

function Block({ id, eyebrow, title, items }) {
  return (
    <section id={id} className="scroll-mt-20">
      <p className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">{eyebrow}</p>
      <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-gray-900 dark:text-gray-50">{title}</h2>

      <ol className="mt-6 flex flex-col gap-4">
        {items.map((item, index) => (
          <li
            key={item.title}
            className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-violet-500/15 dark:bg-gray-900"
          >
            <h3 className="font-bold text-gray-900 dark:text-gray-50">
              {index + 1}. {item.title}
            </h3>
            <p className="mt-1 text-gray-600 dark:text-gray-300">{item.text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

// Texto corto de términos y privacidad. Es público, igual que la landing.
function LegalPage() {
  return (
    <div className="min-h-screen bg-linear-to-b from-violet-100/70 via-gray-100 to-gray-100 dark:from-violet-950/50 dark:via-gray-950 dark:to-gray-950">
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <BackLink to="/">Volver al inicio</BackLink>

        <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 dark:text-gray-50">
          Términos y privacidad
        </h1>
        <p className="mt-2 text-gray-500 dark:text-gray-400">Última actualización: 3 de noviembre de 2026.</p>

        <div className="mt-10 flex flex-col gap-14">
          <Block id="terminos" eyebrow="Condiciones" title="Términos de uso" items={TERMS} />
          <Block id="privacidad" eyebrow="Sus datos" title="Política de privacidad" items={PRIVACY} />
        </div>
      </main>

      <LandingFooter />
    </div>
  )
}

export default LegalPage
