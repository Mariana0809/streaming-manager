import { useTheme } from '../../../components/ThemeProvider'
import { IconSun, IconMoon } from '../../../components/icons'
import mstreamLogo from '../../../assets/mstream-logo.svg'

const LINKS = [
  { href: '#catalogo', label: 'Catálogo' },
  { href: '#como-solicitar', label: 'Cómo solicitar' },
  { href: '#medios-de-pago', label: 'Medios de pago' },
  { href: '#soporte', label: 'Soporte' },
  { href: '#preguntas', label: 'Preguntas frecuentes' },
]

function LandingHeader() {
  const { theme, toggleTheme } = useTheme()
  const label = theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'

  return (
    <header className="sticky top-0 z-30 border-b border-gray-200/70 bg-white/70 backdrop-blur-xl dark:border-violet-500/15 dark:bg-gray-950/70">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <a href="#inicio" aria-label="MStream, ir al inicio">
          <img src={mstreamLogo} alt="MStream" className="h-9 w-auto" />
        </a>

        <div className="flex items-center gap-1">
          <nav aria-label="Secciones" className="hidden items-center gap-1 sm:flex">
            {LINKS.map(({ href, label: text }) => (
              <a
                key={href}
                href={href}
                className="rounded-xl px-3.5 py-2 text-sm font-semibold text-gray-600 transition hover:bg-violet-50 hover:text-violet-700 dark:text-gray-300 dark:hover:bg-violet-500/10 dark:hover:text-violet-300"
              >
                {text}
              </a>
            ))}
          </nav>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={label}
            title={label}
            className="rounded-xl p-2.5 text-gray-500 transition hover:bg-violet-50 hover:text-violet-700 dark:text-gray-400 dark:hover:bg-violet-500/10 dark:hover:text-violet-300"
          >
            {theme === 'dark' ? <IconSun className="h-5 w-5" /> : <IconMoon className="h-5 w-5" />}
          </button>
        </div>
      </div>
    </header>
  )
}

export default LandingHeader
