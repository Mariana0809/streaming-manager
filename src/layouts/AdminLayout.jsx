import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../features/auth/AuthProvider'
import { useConfirm } from '../components/ConfirmProvider'
import { useTheme } from '../components/ThemeProvider'
import { selectedNav } from '../utils/selectionStyles'
import mstreamIcon from '../assets/mstream-icon.svg'
import {
  IconDashboard,
  IconUsers,
  IconPlatforms,
  IconAccounts,
  IconSubscriptions,
  IconReports,
  IconTag,
  IconMenu,
  IconClose,
  IconLogout,
  IconSun,
  IconMoon,
} from '../components/icons'

const navItems = [
  { to: '/dashboard', label: 'Dashboard', Icon: IconDashboard },
  { to: '/clientes', label: 'Clientes', Icon: IconUsers },
  { to: '/plataformas', label: 'Plataformas', Icon: IconPlatforms },
  { to: '/cuentas', label: 'Cuentas', Icon: IconAccounts },
  { to: '/suscripciones', label: 'Suscripciones', Icon: IconSubscriptions },
  { to: '/ofertas', label: 'Ofertas', Icon: IconTag },
  { to: '/reportes', label: 'Reportes', Icon: IconReports },
]

function getStoredCollapsed() {
  try {
    return localStorage.getItem('sidebar-collapsed') === 'true'
  } catch {
    return false
  }
}

// Interruptor de tema: una sola pieza, con el sol o la luna dentro de la perilla.
function ThemeSwitch({ theme, toggleTheme, className = '' }) {
  const isDark = theme === 'dark'
  const label = isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'

  return (
    <button
      type="button"
      onClick={toggleTheme}
      role="switch"
      aria-checked={isDark}
      aria-label={label}
      title={label}
      className={`relative inline-flex h-7 w-14 shrink-0 items-center rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/40 ${
        isDark ? 'bg-violet-400' : 'bg-gray-300'
      } ${className}`}
    >
      <span
        className={`flex h-5 w-5 transform items-center justify-center rounded-full bg-white shadow transition-transform ${
          isDark ? 'translate-x-8' : 'translate-x-1'
        }`}
      >
        {isDark ? (
          <IconMoon className="h-3 w-3 text-violet-400" />
        ) : (
          <IconSun className="h-3 w-3 text-amber-500" />
        )}
      </span>
    </button>
  )
}

// Fila de la barra lateral. `group` hace que el ícono y la etiqueta reaccionen al hover de la fila.
const ITEM_CLASS = 'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition'
const NEUTRAL_HOVER =
  'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100'

// Con la barra colapsada solo se ven íconos: esta etiqueta aparece a la
// derecha al pasar el mouse (o al enfocar con el teclado) con el nombre.
function NavTooltip({ isCollapsed, children }) {
  return (
    <span
      role="tooltip"
      className={`pointer-events-none absolute left-full top-1/2 z-50 ml-3 hidden -translate-y-1/2 whitespace-nowrap rounded-lg bg-gray-900 px-2.5 py-1.5 text-xs font-semibold text-white opacity-0 shadow-lg transition group-hover:opacity-100 group-focus-visible:opacity-100 dark:bg-gray-700 ${
        isCollapsed ? 'sm:block' : ''
      }`}
    >
      <span className="absolute -left-1 top-1/2 h-2 w-2 -translate-y-1/2 rotate-45 bg-gray-900 dark:bg-gray-700" />
      {children}
    </span>
  )
}

function AdminLayout() {
  const { user, signOut } = useAuth()
  const confirm = useConfirm()
  const { theme, toggleTheme } = useTheme()
  const themeLabel = theme === 'dark' ? 'Modo claro' : 'Modo oscuro'
  const [isCollapsed, setIsCollapsed] = useState(getStoredCollapsed)
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  async function handleSignOut() {
    const confirmed = await confirm({
      title: 'Cerrar sesión',
      message: '¿Confirma que desea cerrar sesión?',
      confirmLabel: 'Cerrar sesión',
      variant: 'danger',
    })
    if (confirmed) signOut()
  }

  function toggleCollapsed() {
    setIsCollapsed((prev) => {
      const next = !prev
      try {
        localStorage.setItem('sidebar-collapsed', String(next))
      } catch {
        // localStorage puede fallar en modo privado del navegador; no es crítico
      }
      return next
    })
  }

  return (
    <div className="flex min-h-screen bg-linear-to-b from-violet-100/70 via-gray-100 to-gray-100 dark:from-violet-950/50 dark:via-gray-950 dark:to-gray-950">
      {/* Barra superior, solo visible en celular (en escritorio el cambio de
          tema vive en la barra lateral). */}
      <header className="fixed inset-x-0 top-0 z-30 flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3 dark:border-gray-800 dark:bg-gray-900 sm:hidden">
        <div className="flex items-center gap-2">
          <img src={mstreamIcon} alt="MStream" className="h-8 w-8" />
          <span className="text-base font-bold text-gray-800 dark:text-gray-100">MStream</span>
        </div>
        <div className="flex items-center gap-3">
          <ThemeSwitch theme={theme} toggleTheme={toggleTheme} />
          <button onClick={() => setIsMobileOpen(true)} className="text-gray-600 dark:text-gray-300" aria-label="Abrir menú">
            <IconMenu />
          </button>
        </div>
      </header>

      {/* Fondo oscuro detrás del menú, solo en celular */}
      {isMobileOpen && (
        <div
          onClick={() => setIsMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/30 sm:hidden"
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-60 flex-col border-r border-gray-200 bg-white transition-all duration-200 dark:border-gray-800 dark:bg-gray-900 sm:sticky sm:inset-y-auto sm:top-0 sm:h-screen sm:shrink-0 sm:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        } ${isCollapsed ? 'sm:w-16' : 'sm:w-60'}`}
      >
        <div className="flex items-center gap-2 px-4 py-5">
          <button
            onClick={toggleCollapsed}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition hover:bg-gray-100 dark:hover:bg-gray-800"
            aria-label={isCollapsed ? 'Expandir menú' : 'Colapsar menú'}
          >
            <img src={mstreamIcon} alt="MStream" className="h-7 w-7" />
          </button>

          <span className={`min-w-0 flex-1 truncate text-base font-bold text-gray-800 dark:text-gray-100 ${isCollapsed ? 'sm:hidden' : ''}`}>
            MStream
          </span>

          <button
            onClick={() => setIsMobileOpen(false)}
            className="shrink-0 text-gray-400 dark:text-gray-500 sm:hidden"
            aria-label="Cerrar menú"
          >
            <IconClose />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1.5 px-3 py-2">
          {navItems.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setIsMobileOpen(false)}
              aria-label={isCollapsed ? label : undefined}
              className={({ isActive }) =>
                `${ITEM_CLASS} ${
                  isActive
                    ? selectedNav
                    : 'text-gray-600 hover:bg-violet-50 hover:text-violet-700 dark:text-gray-400 dark:hover:bg-violet-400/10 dark:hover:text-violet-200'
                } ${isCollapsed ? 'sm:justify-center' : ''}`
              }
            >
              <span className="inline-flex transition-transform group-hover:scale-110">
                <Icon />
              </span>
              <span className={isCollapsed ? 'sm:hidden' : ''}>{label}</span>
              <NavTooltip isCollapsed={isCollapsed}>{label}</NavTooltip>
            </NavLink>
          ))}
        </nav>

        <div className="flex flex-col gap-1 border-t border-gray-100 px-3 py-3 dark:border-gray-800">
          {/* Quién tiene la sesión abierta */}
          <div className={`group relative flex items-center gap-3 rounded-lg px-3 py-2 ${isCollapsed ? 'sm:justify-center' : ''}`}>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-100 text-sm font-bold uppercase text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
              {user?.email?.[0] ?? '?'}
            </span>
            <div className={`min-w-0 flex-1 ${isCollapsed ? 'sm:hidden' : ''}`}>
              <p className="text-xs leading-tight text-gray-400 dark:text-gray-500">Panel de administración</p>
              <p className="truncate text-sm font-semibold leading-tight text-gray-800 dark:text-gray-100">{user?.email}</p>
            </div>
            <NavTooltip isCollapsed={isCollapsed}>{user?.email}</NavTooltip>
          </div>

          {/* Expandida: el interruptor de tema, alineado con las demás filas. Colapsada no
              entra (mide más que la barra), así que queda un botón con el ícono del modo al que pasa.
              En celular el interruptor ya está en la barra superior, así que acá no se repite. */}
          <div className={`hidden px-3 py-1.5 ${isCollapsed ? '' : 'sm:block'}`}>
            <ThemeSwitch theme={theme} toggleTheme={toggleTheme} />
          </div>
          <div className={`hidden ${isCollapsed ? 'sm:block' : ''}`}>
            <button
              onClick={toggleTheme}
              aria-label={themeLabel}
              className={`${ITEM_CLASS} w-full justify-center ${NEUTRAL_HOVER}`}
            >
              <span className="inline-flex transition-transform group-hover:scale-110">
                {theme === 'dark' ? <IconSun /> : <IconMoon />}
              </span>
              <NavTooltip isCollapsed={isCollapsed}>{themeLabel}</NavTooltip>
            </button>
          </div>

          <button
            onClick={handleSignOut}
            aria-label="Cerrar sesión"
            className={`${ITEM_CLASS} w-full text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-500/10 dark:hover:text-red-300 ${
              isCollapsed ? 'sm:justify-center' : ''
            }`}
          >
            <span className="inline-flex transition-transform group-hover:scale-110">
              <IconLogout />
            </span>
            <span className={`min-w-0 flex-1 truncate text-left ${isCollapsed ? 'sm:hidden' : ''}`}>Cerrar sesión</span>
            <NavTooltip isCollapsed={isCollapsed}>Cerrar sesión</NavTooltip>
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 overflow-x-auto p-8 pt-20 sm:pt-8">
        <Outlet />
      </main>
    </div>
  )
}

export default AdminLayout
