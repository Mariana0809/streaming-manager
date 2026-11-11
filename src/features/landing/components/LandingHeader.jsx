import { useEffect, useState } from 'react'
import { useTheme } from '../../../components/ThemeProvider'
import { IconSun, IconMoon, IconMenu, IconClose } from '../../../components/icons'
import LiquidNav from './LiquidNav'
import { getButtonClass } from '../../../utils/buttonStyles'
import { selectedNav, selectableHover } from '../../../utils/selectionStyles'
import mstreamLogo from '../../../assets/mstream-logo.svg'

const LINKS = [
  { href: '#catalogo', label: 'Catálogo' },
  { href: '#como-solicitar', label: 'Cómo solicitar' },
  { href: '#medios-de-pago', label: 'Medios de pago' },
  { href: '#soporte', label: 'Soporte' },
  { href: '#preguntas', label: 'Preguntas frecuentes' },
]

// Todas las secciones de la página, en su orden. Incluye las que no tienen enlace en el menú
// (combos y garantía): al estar en una de ellas no se marca ningún enlace, en vez de seguir
// marcando el de la sección anterior.
const SECTION_IDS = ['catalogo', 'combos', 'como-solicitar', 'medios-de-pago', 'garantia', 'soporte', 'preguntas']

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500'

// Enlace de sección: lila de "seleccionado" (el mismo de toda la app) cuando es la
// sección que se está viendo.
function linkClass(isActive, extra = '') {
  return `rounded-full px-4 py-2 text-sm font-semibold transition ${FOCUS} ${
    isActive
      ? selectedNav
      : `text-gray-600 ring-1 ring-transparent dark:text-gray-300 ${selectableHover}`
  } ${extra}`
}

// Qué sección se está viendo, si la página ya se desplazó y cuánto se ha recorrido
// (0 a 1, para la línea de progreso).
function useScrollState() {
  const [state, setState] = useState({ activeId: null, isScrolled: false, progress: 0 })

  useEffect(() => {
    let frame = 0
    const update = () => {
      let current = null
      for (const id of SECTION_IDS) {
        const section = document.getElementById(id)
        if (section && section.getBoundingClientRect().top <= 140) current = id
      }
      const scrollable = document.documentElement.scrollHeight - window.innerHeight
      setState({
        activeId: current,
        isScrolled: window.scrollY > 8,
        progress: scrollable > 0 ? Math.min(window.scrollY / scrollable, 1) : 0,
      })
    }
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }

    frame = requestAnimationFrame(update)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return state
}

function LandingHeader() {
  const { theme, toggleTheme } = useTheme()
  const { activeId, isScrolled, progress } = useScrollState()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const label = theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'

  // Escape cierra el menú del celular.
  useEffect(() => {
    if (!isMenuOpen) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setIsMenuOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [isMenuOpen])

  return (
    // La barra flota separada de los bordes, como una pastilla de vidrio; al desplazarse
    // se vuelve más sólida y se encoge un poco.
    // El margen negativo deja que el fondo de la portada llegue hasta arriba, por detrás de la
    // barra (la portada compensa con el mismo relleno), para que no se vea un recuadro distinto.
    <header className="sticky top-0 z-30 -mb-[5.5rem] px-3 pt-3 sm:px-4">
      <div
        // Toda la barra es una sola pastilla de vidrio (el mismo aspecto de la gota líquida).
        className={`relative mx-auto max-w-6xl overflow-hidden backdrop-blur-xl backdrop-saturate-125 transition-all duration-300 motion-reduce:transition-none shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),inset_0_0_0_1px_rgba(139,92,246,0.22),0_12px_32px_-14px_rgba(76,29,149,0.45),0_2px_6px_rgba(76,29,149,0.1)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),inset_0_0_0_1px_rgba(139,92,246,0.22),0_12px_32px_-14px_rgba(76,29,149,0.45),0_2px_6px_rgba(76,29,149,0.1)] ${
          isMenuOpen
            ? 'rounded-3xl bg-white/85 dark:bg-gray-950/85'
            : 'rounded-full'
        }`}
      >
        <div
          className={`flex items-center justify-between gap-4 px-4 transition-all duration-300 motion-reduce:transition-none sm:px-5 ${
            isScrolled ? 'py-2' : 'py-3'
          }`}
        >
          <a href="#inicio" aria-label="MStream, ir al inicio" className={`rounded-lg ${FOCUS}`}>
            <img src={mstreamLogo} alt="MStream" className="h-9 w-auto" />
          </a>

          {/* Enlaces de escritorio: pastilla de agua líquida que sigue a la sección actual */}
          <div className="hidden lg:block">
            <LiquidNav
              items={LINKS}
              active={LINKS.findIndex(({ href }) => href === `#${activeId}`)}
              tone={theme === 'dark' ? 'dark' : 'light'}
            />
          </div>

          <div className="flex items-center gap-2">
            <a
              href="#catalogo"
              className={getButtonClass({
                variant: 'primary',
                className: `hidden rounded-full px-5 py-2 shadow-md shadow-violet-600/30 sm:inline-flex ${FOCUS}`,
              })}
            >
              Ver catálogo
            </a>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={label}
              title={label}
              className={`rounded-full p-2.5 text-gray-500 ring-1 ring-gray-200 transition hover:bg-violet-50 hover:text-violet-700 dark:text-gray-400 dark:ring-violet-500/25 dark:hover:bg-violet-500/10 dark:hover:text-violet-300 ${FOCUS}`}
            >
              {theme === 'dark' ? <IconSun className="h-5 w-5" /> : <IconMoon className="h-5 w-5" />}
            </button>

            <button
              type="button"
              onClick={() => setIsMenuOpen((open) => !open)}
              aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={isMenuOpen}
              aria-controls="menu-landing"
              className={`rounded-full p-2.5 text-gray-600 ring-1 ring-gray-200 transition hover:bg-violet-50 hover:text-violet-700 dark:text-gray-300 dark:ring-violet-500/25 dark:hover:bg-violet-500/10 dark:hover:text-violet-300 lg:hidden ${FOCUS}`}
            >
              {isMenuOpen ? <IconClose className="h-5 w-5" /> : <IconMenu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {isMenuOpen && (
          <nav
            id="menu-landing"
            aria-label="Secciones"
            className="animate-fade-up border-t border-gray-200 px-3 pb-3 pt-2 motion-reduce:animate-none dark:border-violet-500/20 lg:hidden"
          >
            <ul className="flex flex-col gap-1">
              {LINKS.map(({ href, label: text }) => {
                const isActive = href === `#${activeId}`
                return (
                  <li key={href}>
                    <a
                      href={href}
                      onClick={() => setIsMenuOpen(false)}
                      aria-current={isActive ? 'location' : undefined}
                      className={linkClass(isActive, 'block py-3')}
                    >
                      {text}
                    </a>
                  </li>
                )
              })}
            </ul>
          </nav>
        )}

        {/* Línea de progreso de la página */}
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-linear-to-r from-violet-500 via-fuchsia-500 to-rose-500"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>
    </header>
  )
}

export default LandingHeader
