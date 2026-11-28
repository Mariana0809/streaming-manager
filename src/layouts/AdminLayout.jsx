import { useCallback, useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../features/auth/AuthProvider'
import { useConfirm } from '../components/ConfirmProvider'
import CommandPalette from '../components/CommandPalette'
import { useTheme } from '../components/ThemeProvider'
import { useSubscriptions } from '../features/subscriptions/hooks/useSubscriptions'
import { daysUntil } from '../utils/dateMath'
import { selectedNav } from '../utils/selectionStyles'
import mstreamIcon from '../assets/mstream-icon.svg'
import {
  IconDashboard,
  IconUsers,
  IconPlatforms,
  IconAccounts,
  IconTruck,
  IconSubscriptions,
  IconReports,
  IconTag,
  IconMenu,
  IconClose,
  IconChevronDown,
  IconLogout,
  IconSearch,
  IconSun,
  IconMoon,
} from '../components/icons'

// El menú va en bloques: el día a día ("Operación") y lo que sostiene el negocio ("Negocio").
// `badge: 'expiring'` marca el ítem que muestra cuántas suscripciones vencen pronto.
const navGroups = [
  { label: null, items: [{ to: '/dashboard', label: 'Dashboard', Icon: IconDashboard }] },
  {
    label: 'Operación',
    items: [
      { to: '/clientes', label: 'Clientes', Icon: IconUsers },
      { to: '/suscripciones', label: 'Suscripciones', Icon: IconSubscriptions, badge: 'expiring' },
      { to: '/cuentas', label: 'Cuentas', Icon: IconAccounts },
    ],
  },
  {
    label: 'Negocio',
    items: [
      { to: '/plataformas', label: 'Plataformas', Icon: IconPlatforms },
      { to: '/proveedores', label: 'Proveedores', Icon: IconTruck },
      { to: '/ofertas', label: 'Ofertas', Icon: IconTag },
      { to: '/reportes', label: 'Reportes', Icon: IconReports },
    ],
  },
]

const allPages = navGroups.flatMap((group) => group.items)

// Cuántas suscripciones activas vencen en 7 días o ya vencieron, y si alguna ya venció.
function getExpiringSummary(subscriptions) {
  const active = (subscriptions ?? []).filter((subscription) => subscription.is_active)
  const expiring = active.filter((subscription) => daysUntil(subscription.end_date) <= 7)
  return { count: expiring.length, hasOverdue: expiring.some((subscription) => daysUntil(subscription.end_date) < 0) }
}

function getStoredCollapsed() {
  try {
    return localStorage.getItem('sidebar-collapsed') === 'true'
  } catch {
    return false
  }
}

// Interruptor de tema para la barra de celular: una sola pieza, con el sol o la luna en la perilla.
function ThemeSwitch({ theme, toggleTheme }) {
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
      }`}
    >
      <span
        className={`flex h-5 w-5 transform items-center justify-center rounded-full bg-white shadow transition-transform ${
          isDark ? 'translate-x-8' : 'translate-x-1'
        }`}
      >
        {isDark ? <IconMoon className="h-3 w-3 text-violet-400" /> : <IconSun className="h-3 w-3 text-amber-500" />}
      </span>
    </button>
  )
}

// Fila de la barra lateral. `group` hace que el ícono y la etiqueta reaccionen al hover de la fila.
const ITEM_CLASS = 'group relative flex items-center gap-3 rounded-2xl px-2.5 py-2 text-sm font-semibold transition'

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

// Ruta de la barra superior: "MStream › Clientes" o "MStream › Clientes › Detalle".
function getBreadcrumb(pathname) {
  const [segment, detail] = pathname.split('/').filter(Boolean)
  const page = allPages.find((item) => item.to === `/${segment}`)
  return { page: page?.label ?? 'Panel', hasDetail: Boolean(detail) }
}

function AdminLayout() {
  const { user, signOut } = useAuth()
  const confirm = useConfirm()
  const { theme, toggleTheme } = useTheme()
  const { pathname } = useLocation()
  const themeLabel = theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'
  const [isCollapsed, setIsCollapsed] = useState(getStoredCollapsed)
  // Si la consulta falla o aún carga, simplemente no hay aviso.
  const { subscriptions } = useSubscriptions()
  const expiring = getExpiringSummary(subscriptions)
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const closeSearch = useCallback(() => setIsSearchOpen(false), [])
  const breadcrumb = getBreadcrumb(pathname)
  const todayLabel = new Date().toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' })

  // Ctrl + K (o Cmd + K) abre y cierra el buscador rápido.
  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setIsSearchOpen((open) => !open)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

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
    <div className="relative flex min-h-screen bg-linear-to-b from-violet-100/70 via-gray-100 to-gray-100 dark:from-violet-950/50 dark:via-gray-950 dark:to-gray-950">
      {/* Fondo decorativo: un resplandor lila arriba y una rejilla de puntos que se desvanece hacia abajo. */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -right-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-violet-300/25 blur-3xl dark:bg-violet-500/10" />
        <div className="absolute -left-20 top-1/3 h-80 w-80 rounded-full bg-sky-200/25 blur-3xl dark:bg-indigo-500/5" />
        <div
          className="absolute inset-0 bg-[radial-gradient(rgba(139,92,246,0.18)_1px,transparent_1px)] bg-size-[26px_26px] dark:bg-[radial-gradient(rgba(167,139,250,0.14)_1px,transparent_1px)]"
          style={{ maskImage: 'linear-gradient(to bottom, black, transparent 65%)', WebkitMaskImage: 'linear-gradient(to bottom, black, transparent 65%)' }}
        />
      </div>

      {/* Barra superior, solo visible en celular (en escritorio hay una barra propia dentro del contenido). */}
      <header className="fixed inset-x-0 top-0 z-30 flex items-center justify-between border-b border-gray-200 bg-white/90 px-4 py-3 backdrop-blur dark:border-gray-800 dark:bg-gray-900/90 sm:hidden">
        <div className="flex items-center gap-2">
          <img src={mstreamIcon} alt="MStream" className="h-8 w-8" />
          <span className="text-base font-bold text-gray-800 dark:text-gray-100">MStream</span>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            className="rounded-lg p-1.5 text-gray-600 dark:text-gray-300"
            aria-label="Buscar"
          >
            <IconSearch className="h-5 w-5" />
          </button>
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
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-gray-200 bg-linear-to-b from-white to-violet-50/60 shadow-sm transition-all duration-200 dark:border-gray-800 dark:from-gray-900 dark:to-gray-950 sm:sticky sm:inset-y-auto sm:top-0 sm:h-screen sm:shrink-0 sm:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        } ${isCollapsed ? 'sm:w-19' : 'sm:w-64'}`}
      >
        <div className={`flex items-center gap-3 px-4 pb-4 pt-5 ${isCollapsed ? 'sm:justify-center sm:px-2' : ''}`}>
          <button
            onClick={toggleCollapsed}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white shadow-md shadow-violet-600/15 ring-1 ring-violet-100 transition hover:scale-105 dark:bg-gray-800 dark:ring-violet-500/20"
            aria-label={isCollapsed ? 'Expandir menú' : 'Colapsar menú'}
          >
            <img src={mstreamIcon} alt="MStream" className="h-7 w-7" />
          </button>

          <div className={`min-w-0 flex-1 ${isCollapsed ? 'sm:hidden' : ''}`}>
            <p className="truncate text-lg font-extrabold leading-tight tracking-tight text-gray-900 dark:text-gray-50">MStream</p>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-300">Administración</p>
          </div>

          <button
            onClick={() => setIsMobileOpen(false)}
            className="shrink-0 text-gray-400 dark:text-gray-500 sm:hidden"
            aria-label="Cerrar menú"
          >
            <IconClose />
          </button>
        </div>

        {/* Colapsar o expandir: botón redondo sobre el borde de la barra (solo escritorio). */}
        <button
          onClick={toggleCollapsed}
          aria-label={isCollapsed ? 'Expandir menú' : 'Colapsar menú'}
          className="absolute -right-3 top-8 z-10 hidden h-6 w-6 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-500 shadow-sm transition hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700 focus-visible:outline-2 focus-visible:outline-violet-500 sm:flex dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400 dark:hover:border-violet-500/50 dark:hover:bg-violet-500/10 dark:hover:text-violet-300"
        >
          <IconChevronDown className={`h-3.5 w-3.5 transition-transform ${isCollapsed ? '-rotate-90' : 'rotate-90'}`} />
        </button>

        <nav className={`flex flex-1 flex-col gap-1 px-3 py-1 ${isCollapsed ? '' : 'overflow-y-auto'}`}>
          {navGroups.map((group, groupIndex) => (
            <div key={group.label ?? 'inicio'} className="flex flex-col gap-1">
              {group.label && (
                <>
                  <p
                    className={`px-3 pb-1 pt-4 text-[11px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 ${
                      isCollapsed ? 'sm:hidden' : ''
                    }`}
                  >
                    {group.label}
                  </p>
                  {/* Con la barra colapsada no hay rótulos: una línea separa los bloques. */}
                  {isCollapsed && groupIndex > 0 && (
                    <span aria-hidden="true" className="mx-3 my-2 hidden h-px bg-gray-200 dark:bg-gray-800 sm:block" />
                  )}
                </>
              )}

              {group.items.map(({ to, label, Icon, badge }) => {
                const badgeCount = badge === 'expiring' ? expiring.count : 0
                const badgeLabel = badgeCount > 0 ? `${label}: ${badgeCount} por vencer` : label

                return (
                  <NavLink
                    key={to}
                    to={to}
                    onClick={() => setIsMobileOpen(false)}
                    aria-label={isCollapsed || badgeCount > 0 ? badgeLabel : undefined}
                    className={({ isActive }) =>
                      `${ITEM_CLASS} ${
                        isActive
                          ? selectedNav
                          : 'text-gray-600 hover:bg-violet-50/80 hover:text-violet-700 dark:text-gray-400 dark:hover:bg-violet-400/10 dark:hover:text-violet-200'
                      } ${isCollapsed ? 'sm:justify-center sm:px-2' : ''}`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {/* Marca del ítem activo: una barra violeta pegada al borde de la barra lateral. */}
                        <span
                          aria-hidden="true"
                          className={`absolute -left-3 top-1/2 h-7 w-1 -translate-y-1/2 rounded-r-full bg-violet-500 transition duration-200 motion-reduce:transition-none ${
                            isActive ? 'scale-y-100 opacity-100' : 'scale-y-0 opacity-0'
                          }`}
                        />
                        {/* El ícono va en su propio recuadro: gris en reposo, violeta cuando es la página actual. */}
                        <span
                          className={`relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition ${
                            isActive
                              ? 'bg-linear-to-br from-violet-500 to-violet-700 text-white shadow-md shadow-violet-600/30'
                              : 'bg-gray-100/80 text-gray-500 group-hover:scale-105 group-hover:bg-violet-100 group-hover:text-violet-600 dark:bg-gray-800/70 dark:text-gray-400 dark:group-hover:bg-violet-500/15 dark:group-hover:text-violet-300'
                          }`}
                        >
                          <Icon className="h-[18px] w-[18px]" />
                          {/* Colapsada: un punto sobre el ícono avisa que hay vencimientos. */}
                          {badgeCount > 0 && (
                            <span
                              aria-hidden="true"
                              className={`absolute -right-1 -top-1 hidden h-2.5 w-2.5 rounded-full ring-2 ring-white dark:ring-gray-900 ${
                                expiring.hasOverdue ? 'bg-red-500' : 'bg-amber-500'
                              } ${isCollapsed ? 'sm:block' : ''}`}
                            />
                          )}
                        </span>
                        <span className={`min-w-0 flex-1 truncate ${isCollapsed ? 'sm:hidden' : ''}`}>{label}</span>
                        {badgeCount > 0 && (
                          <span
                            aria-hidden="true"
                            title="Vencen en 7 días o ya vencieron"
                            className={`min-w-5 rounded-full px-1.5 py-0.5 text-center text-[11px] font-bold leading-none text-white ${
                              expiring.hasOverdue ? 'bg-red-500' : 'bg-amber-500'
                            } ${isCollapsed ? 'sm:hidden' : ''}`}
                          >
                            {badgeCount}
                          </span>
                        )}
                        <NavTooltip isCollapsed={isCollapsed}>{badgeLabel}</NavTooltip>
                      </>
                    )}
                  </NavLink>
                )
              })}
            </div>
          ))}
        </nav>

        <div className="flex flex-col gap-2 border-t border-gray-100 px-3 py-3 dark:border-gray-800">
          {/* Quién tiene la sesión abierta */}
          <div
            className={`group relative flex items-center gap-3 rounded-2xl bg-white/80 px-3 py-2.5 shadow-sm ring-1 ring-violet-100 dark:bg-white/5 dark:ring-violet-500/15 ${
              isCollapsed ? 'sm:justify-center sm:px-2' : ''
            }`}
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-violet-500 to-violet-700 text-sm font-bold uppercase text-white shadow-md shadow-violet-600/30">
              {user?.email?.[0] ?? '?'}
            </span>
            <div className={`min-w-0 flex-1 ${isCollapsed ? 'sm:hidden' : ''}`}>
              <p className="text-[11px] font-semibold uppercase leading-tight tracking-wider text-gray-400 dark:text-gray-500">
                Panel de administración
              </p>
              <p className="truncate text-sm font-semibold leading-tight text-gray-800 dark:text-gray-100">{user?.email}</p>
            </div>
            <NavTooltip isCollapsed={isCollapsed}>{user?.email}</NavTooltip>
          </div>

          <button
            onClick={handleSignOut}
            aria-label="Cerrar sesión"
            className={`${ITEM_CLASS} w-full text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-500/10 dark:hover:text-red-300 ${
              isCollapsed ? 'sm:justify-center sm:px-2' : ''
            }`}
          >
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-500 transition group-hover:scale-105 dark:bg-red-500/10">
              <IconLogout className="h-[18px] w-[18px]" />
            </span>
            <span className={`min-w-0 flex-1 truncate text-left ${isCollapsed ? 'sm:hidden' : ''}`}>Cerrar sesión</span>
            <NavTooltip isCollapsed={isCollapsed}>Cerrar sesión</NavTooltip>
          </button>
        </div>
      </aside>

      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        {/* Barra superior de escritorio: dónde está, el buscador (Ctrl + K), la fecha y el tema. */}
        <div className="sticky top-0 z-20 hidden h-16 items-center gap-4 border-b border-gray-200/70 bg-white/70 px-8 backdrop-blur-xl sm:flex dark:border-violet-500/10 dark:bg-gray-950/60">
          <nav aria-label="Ruta" className="min-w-0 flex-1">
            <ol className="flex items-center gap-2 text-sm">
              <li className="font-semibold text-gray-400 dark:text-gray-500">MStream</li>
              <li aria-hidden="true" className="text-gray-300 dark:text-gray-600">
                /
              </li>
              <li
                aria-current={breadcrumb.hasDetail ? undefined : 'page'}
                className={`truncate font-bold ${breadcrumb.hasDetail ? 'text-gray-500 dark:text-gray-400' : 'text-gray-900 dark:text-gray-50'}`}
              >
                {breadcrumb.page}
              </li>
              {breadcrumb.hasDetail && (
                <>
                  <li aria-hidden="true" className="text-gray-300 dark:text-gray-600">
                    /
                  </li>
                  <li aria-current="page" className="font-bold text-gray-900 dark:text-gray-50">
                    Detalle
                  </li>
                </>
              )}
            </ol>
          </nav>

          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            className="flex w-72 items-center gap-2.5 rounded-xl border border-gray-200 bg-white/80 px-3.5 py-2 text-left text-sm text-gray-400 shadow-sm transition hover:border-violet-300 hover:text-gray-600 focus-visible:outline-2 focus-visible:outline-violet-500 dark:border-violet-500/20 dark:bg-gray-900/70 dark:hover:border-violet-500/40"
          >
            <IconSearch className="h-4 w-4 shrink-0" />
            <span className="flex-1 truncate">Buscar...</span>
            <kbd className="rounded-md border border-gray-200 bg-gray-50 px-1.5 py-0.5 text-[11px] font-semibold text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400">
              Ctrl K
            </kbd>
          </button>

          <span className="hidden whitespace-nowrap rounded-full bg-violet-50 px-3 py-1.5 text-xs font-semibold capitalize text-violet-700 ring-1 ring-violet-100 lg:block dark:bg-violet-500/10 dark:text-violet-200 dark:ring-violet-500/20">
            {todayLabel}
          </span>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={themeLabel}
            title={themeLabel}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white/80 text-gray-500 shadow-sm transition hover:border-violet-300 hover:text-violet-700 focus-visible:outline-2 focus-visible:outline-violet-500 dark:border-violet-500/20 dark:bg-gray-900/70 dark:text-gray-400 dark:hover:text-violet-300"
          >
            {theme === 'dark' ? <IconSun className="h-[18px] w-[18px]" /> : <IconMoon className="h-[18px] w-[18px]" />}
          </button>
        </div>

        <main className="min-w-0 flex-1 overflow-x-auto p-6 pt-20 sm:p-8">
          <div className="mx-auto w-full max-w-screen-2xl">
            <Outlet />
          </div>
        </main>
      </div>

      <CommandPalette isOpen={isSearchOpen} onClose={closeSearch} pages={allPages} />
    </div>
  )
}

export default AdminLayout
