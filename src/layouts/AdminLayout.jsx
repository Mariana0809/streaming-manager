import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../features/auth/AuthProvider'
import { useConfirm } from '../components/ConfirmProvider'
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

function AdminLayout() {
  const { user, signOut } = useAuth()
  const confirm = useConfirm()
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
    <div className="flex min-h-screen bg-gray-100">
      {/* Barra superior, solo visible en celular */}
      <header className="fixed inset-x-0 top-0 z-30 flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3 sm:hidden">
        <div className="flex items-center gap-2">
          <img src={mstreamIcon} alt="MStream" className="h-8 w-8" />
          <span className="text-base font-bold text-gray-800">MStream</span>
        </div>
        <button onClick={() => setIsMobileOpen(true)} className="text-gray-600" aria-label="Abrir menú">
          <IconMenu />
        </button>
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
        className={`fixed inset-y-0 left-0 z-50 flex w-60 flex-col border-r border-gray-200 bg-white transition-all duration-200 sm:static sm:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        } ${isCollapsed ? 'sm:w-16' : 'sm:w-60'}`}
      >
        <div className="flex items-center gap-2 px-4 py-5">
          <button
            onClick={toggleCollapsed}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition hover:bg-gray-100"
            aria-label={isCollapsed ? 'Expandir menú' : 'Colapsar menú'}
          >
            <img src={mstreamIcon} alt="MStream" className="h-7 w-7" />
          </button>

          <span className={`min-w-0 flex-1 truncate text-base font-bold text-gray-800 ${isCollapsed ? 'sm:hidden' : ''}`}>
            MStream
          </span>

          <button
            onClick={() => setIsMobileOpen(false)}
            className="shrink-0 text-gray-400 sm:hidden"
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
                  isActive ? 'bg-violet-50 text-violet-700' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                } ${isCollapsed ? 'sm:justify-center' : ''}`
              }
            >
              <Icon />
              <span className={isCollapsed ? 'sm:hidden' : ''}>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-gray-100 px-3 py-3">
          <button
            onClick={handleSignOut}
            title={isCollapsed ? 'Cerrar sesión' : undefined}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-100 hover:text-gray-900 ${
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
