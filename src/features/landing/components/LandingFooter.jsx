import { Link } from 'react-router-dom'
import { IconArrowLeft, IconMessage } from '../../../components/icons'
import { getButtonClass } from '../../../utils/buttonStyles'
import { PAYMENT_METHODS } from '../utils/paymentMethods'
import { buildContactUrl } from '../utils/requestUrl'
import PaymentLogo from './PaymentLogo'
import Reveal from './Reveal'
import mstreamLogo from '../../../assets/mstream-logo.svg'

// Los mismos enlaces de la barra superior.
const SECTIONS = [
  { href: '#catalogo', label: 'Catálogo' },
  { href: '#como-solicitar', label: 'Cómo solicitar' },
  { href: '#medios-de-pago', label: 'Medios de pago' },
  { href: '#soporte', label: 'Soporte' },
  { href: '#preguntas', label: 'Preguntas frecuentes' },
]

const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500'

const LINK = `group/link inline-flex items-center text-sm font-medium text-gray-600 transition hover:text-violet-700 dark:text-gray-300 dark:hover:text-violet-300 ${FOCUS}`

function FooterTitle({ children }) {
  return <h2 className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">{children}</h2>
}

// Enlace con una rayita que crece al pasar el mouse.
function FooterLink({ to, children, ...props }) {
  const Tag = to ? Link : 'a'
  return (
    <span className="inline-flex">
      <Tag {...(to ? { to } : {})} {...props} className={LINK}>
        <span
          aria-hidden="true"
          className="h-0.5 w-0 rounded-full bg-violet-400 transition-all duration-300 group-hover/link:mr-2 group-hover/link:w-3 motion-reduce:transition-none"
        />
        {children}
      </Tag>
    </span>
  )
}

function LandingFooter() {
  const contactUrl = buildContactUrl(WHATSAPP_NUMBER)

  return (
    <footer className="relative mt-10 overflow-hidden bg-linear-to-b from-transparent to-violet-100/70 dark:to-violet-950/40">
      {/* Línea de degradado que marca el inicio del pie */}
      <div aria-hidden="true" className="h-px bg-linear-to-r from-transparent via-violet-400/60 to-transparent" />

      {/* Resplandor de fondo, muy suave */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 left-1/2 h-64 w-3/4 -translate-x-1/2 rounded-full bg-violet-300/25 blur-3xl dark:bg-violet-600/15"
      />

      <div className="relative mx-auto max-w-6xl px-4 pb-6 pt-14 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.3fr]">
          <Reveal className="flex flex-col items-start gap-4">
            <img src={mstreamLogo} alt="MStream" className="h-9 w-auto" />
            <p className="-mt-2 text-sm font-medium text-gray-500 dark:text-gray-400">
              Cuentas de streaming
            </p>
            {contactUrl && (
              <a
                href={contactUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={getButtonClass({ variant: 'primary', className: FOCUS })}
              >
                <IconMessage className="h-5 w-5 shrink-0" />
                Escribanos por WhatsApp
              </a>
            )}
          </Reveal>

          <Reveal delay={100}>
            <nav aria-label="Secciones del pie">
              <FooterTitle>Secciones</FooterTitle>
              <ul className="mt-4 flex flex-col gap-2.5">
                {SECTIONS.map(({ href, label }) => (
                  <li key={href}>
                    <FooterLink href={href}>{label}</FooterLink>
                  </li>
                ))}
              </ul>
            </nav>
          </Reveal>

          <Reveal delay={150}>
            <nav aria-label="Información legal">
              <FooterTitle>Información</FooterTitle>
              <ul className="mt-4 flex flex-col gap-2.5">
                <li>
                  <FooterLink to="/legal#terminos">Términos de uso</FooterLink>
                </li>
                <li>
                  <FooterLink to="/legal#privacidad">Política de privacidad</FooterLink>
                </li>
              </ul>
            </nav>
          </Reveal>

          <Reveal delay={200}>
            <FooterTitle>Medios de pago</FooterTitle>
            {/* Insignias pequeñas y del mismo tamaño, como en cualquier tienda en línea */}
            <ul className="mt-4 flex flex-wrap gap-2">
              {PAYMENT_METHODS.map((name) => (
                <li key={name} title={name}>
                  <PaymentLogo name={name} tile />
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-gray-200/80 pt-6 sm:flex-row dark:border-violet-500/15">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            © {new Date().getFullYear()} MStream. Todos los derechos reservados.
          </p>

          <div className="flex items-center gap-5">
            <Link to="/login" className={`text-sm font-medium text-gray-500 transition hover:text-violet-700 dark:text-gray-400 dark:hover:text-violet-300 ${FOCUS}`}>
              Acceso administrativo
            </Link>
            <a
              href="#inicio"
              aria-label="Volver arriba"
              title="Volver arriba"
              className={`flex h-9 w-9 items-center justify-center rounded-full text-gray-500 ring-1 ring-gray-200 transition hover:-translate-y-0.5 hover:bg-violet-50 hover:text-violet-700 motion-reduce:transition-none dark:text-gray-400 dark:ring-violet-500/25 dark:hover:bg-violet-500/10 dark:hover:text-violet-300 ${FOCUS}`}
            >
              <IconArrowLeft className="h-4 w-4 rotate-90" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default LandingFooter
