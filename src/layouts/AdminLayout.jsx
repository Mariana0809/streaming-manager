import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../features/auth/AuthProvider'
import { useConfirm } from '../components/ConfirmProvider'
import { useTheme } from '../components/ThemeProvider'
import mstreamIcon from '../assets/mstream-icon.svg'
import {
  IconDashboard,
  IconUsers,
  IconPlatforms,
  IconAccounts,
  IconSubscriptions,
  IconReports,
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
  { to: '/reportes', label: 'Reportes', Icon: IconReports },
]

function getStoredCollapsed() {
  try {
    return localStorage.getItem('sidebar-collapsed') === 'true'
  } catch {
    return false
  }
}

// Interruptor de sol/luna. Los dos íconos quedan siempre visibles en los
// extremos, afuera del recorrido de la perilla, para que nunca se tapen.
function ThemeSwitch({ theme, toggleTheme, className = '' }) {
  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      onClick={toggleTheme}
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      className={`inline-flex shrink-0 items-center gap-2 rounded-full border border-gray-200 bg-white px-2.5 py-1.5 shadow-sm transition dark:border-gray-700 dark:bg-gray-900 ${className}`}
    >
      <IconSun className={`h-4 w-4 shrink-0 ${isDark ? 'text-gray-300 dark:text-gray-600' : 'text-amber-500'}`} />
      <span
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
          isDark ? 'bg-violet-600' : 'bg-gray-300'
        }`}
      >
        <span
          className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
            isDark ? 'translate-x-[18px]' : 'translate-x-1'
          }`}
        />
      </span>
      <IconMoon className={`h-4 w-4 shrink-0 ${isDark ? 'text-violet-400' : 'text-gray-300 dark:text-gray-600'}`} />
    </button>
  )
}

function AdminLayout() {
  const { user, signOut } = useAuth()
  const confirm = useConfirm()
  const { theme, toggleTheme } = useTheme()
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
    <div className="flex min-h-screen bg-gray-100 dark:bg-gray-950">
      {/* Interruptor de tema para escritorio: fijo arriba a la derecha, afuera
          de la barra superior (que solo existe en celular). */}
      <div className="fixed top-4 right-4 z-30 hidden sm:block">
        <ThemeSwitch theme={theme} toggleTheme={toggleTheme} />
      </div>

      {/* Barra superior, solo visible en celular */}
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
        className={`fixed inset-y-0 left-0 z-50 flex w-60 flex-col border-r border-gray-200 bg-white transition-all duration-200 dark:border-gray-800 dark:bg-gray-900 sm:static sm:translate-x-0 ${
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

        <nav className="flex flex-1 flex-col gap-1 px-3 py-2">
          {navItems.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setIsMobileOpen(false)}
              title={isCollapsed ? label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100'
                } ${isCollapsed ? 'sm:justify-center' : ''}`
              }
            >
              <Icon />
              <span className={isCollapsed ? 'sm:hidden' : ''}>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-gray-100 px-3 py-3 dark:border-gray-800">
          <button
            onClick={handleSignOut}
            title={isCollapsed ? 'Cerrar sesión' : undefined}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100 ${
              isCollapsed ? 'sm:justify-center' : ''
            }`}
          >
            <IconLogout />
            <span className={`min-w-0 flex-1 truncate text-left ${isCollapsed ? 'sm:hidden' : ''}`}>
              {isCollapsed ? 'Salir' : (user?.email ?? 'Cerrar sesión')}
            </span>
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
