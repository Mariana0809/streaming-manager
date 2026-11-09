import { Link } from 'react-router-dom'
import { IconArrowLeft } from '../../../components/icons'
import { PAYMENT_METHODS } from '../utils/paymentMethods'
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

const LINK =
  'text-sm font-medium text-gray-600 transition hover:text-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 dark:text-gray-300 dark:hover:text-violet-300'

function FooterTitle({ children }) {
  return <h2 className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">{children}</h2>
}

function LandingFooter() {
  return (
    <footer className="relative mt-10 bg-linear-to-b from-transparent to-violet-100/70 dark:to-violet-950/40">
      {/* Línea de degradado que marca el inicio del pie */}
      <div aria-hidden="true" className="h-px bg-linear-to-r from-transparent via-violet-400/60 to-transparent" />

      <div className="mx-auto max-w-6xl px-4 pb-6 pt-12 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.2fr]">
          <Reveal className="flex flex-col items-start gap-3">
            <img src={mstreamLogo} alt="MStream" className="h-9 w-auto" />
            <p className="max-w-xs text-sm text-gray-600 dark:text-gray-300">Cuentas de streaming</p>
          </Reveal>

          <Reveal delay={100}>
            <nav aria-label="Secciones del pie">
              <FooterTitle>Secciones</FooterTitle>
              <ul className="mt-4 flex flex-col gap-2.5">
                {SECTIONS.map(({ href, label }) => (
                  <li key={href}>
                    <a href={href} className={LINK}>
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </Reveal>

          <Reveal delay={200}>
            <FooterTitle>Medios de pago</FooterTitle>
            <ul className="mt-4 flex flex-wrap gap-2">
              {PAYMENT_METHODS.map((name) => (
                <li key={name} title={name}>
                  <PaymentLogo name={name} small />
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-gray-200/80 pt-6 sm:flex-row dark:border-violet-500/15">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            © {new Date().getFullYear()} MStream. Todos los derechos reservados.
          </p>

          <div className="flex items-center gap-5">
            <Link to="/legal" className={LINK}>
              Términos y privacidad
            </Link>
            <Link to="/login" className={LINK}>
              Acceso administrativo
            </Link>
            <a
              href="#inicio"
              aria-label="Volver arriba"
              title="Volver arriba"
              className="flex h-9 w-9 items-center justify-center rounded-full text-gray-500 ring-1 ring-gray-200 transition hover:-translate-y-0.5 hover:bg-violet-50 hover:text-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 motion-reduce:transition-none dark:text-gray-400 dark:ring-violet-500/25 dark:hover:bg-violet-500/10 dark:hover:text-violet-300"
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
