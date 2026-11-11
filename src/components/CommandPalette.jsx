import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useClients } from '../features/clients/hooks/useClients'
import { useAccounts } from '../features/accounts/hooks/useAccounts'
import { useSubscriptions } from '../features/subscriptions/hooks/useSubscriptions'
import { filterPaletteItems } from '../utils/commandSearch'
import { IconSearch, IconUsers, IconAccounts, IconSubscriptions, IconArrowLeft } from './icons'

const GROUP_ICONS = { Páginas: IconArrowLeft, Clientes: IconUsers, Cuentas: IconAccounts, Suscripciones: IconSubscriptions }

// Contenido del buscador. Solo existe mientras está abierto, así que sus consultas (clientes,
// cuentas y suscripciones) se hacen únicamente al abrirlo.
function PaletteBody({ pages, onClose }) {
  const navigate = useNavigate()
  const inputRef = useRef(null)
  const { clients } = useClients()
  const { accounts } = useAccounts()
  const { subscriptions } = useSubscriptions()
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  // Grupos con lo que coincide con la búsqueda; la lista plana sirve para moverse con el teclado.
  const groups = useMemo(() => {
    const catalog = [
      { title: 'Páginas', items: pages.map((page) => ({ key: page.to, label: page.label, hint: '', to: page.to })) },
      {
        title: 'Clientes',
        items: (clients ?? []).map((client) => ({
          key: `c-${client.id}`,
          label: client.name,
          hint: client.phone ?? '',
          to: `/clientes/${client.id}`,
        })),
      },
      {
        title: 'Cuentas',
        items: (accounts ?? []).map((account) => ({
          key: `a-${account.id}`,
          label: account.platforms?.name ?? 'Cuenta',
          hint: account.email,
          to: `/cuentas/${account.id}`,
        })),
      },
      {
        title: 'Suscripciones',
        items: (subscriptions ?? []).map((subscription) => ({
          key: `s-${subscription.id}`,
          label: subscription.clients?.name ?? 'Suscripción',
          hint: subscription.accounts?.platforms?.name ?? '',
          to: `/suscripciones/${subscription.id}`,
        })),
      },
    ]

    return catalog
      .map((group) => ({ ...group, items: filterPaletteItems(group.items, query, query ? 5 : group.title === 'Páginas' ? 8 : 3) }))
      .filter((group) => group.items.length > 0)
  }, [pages, clients, accounts, subscriptions, query])

  const flat = groups.flatMap((group) => group.items)
  // Si la búsqueda cambia y la fila elegida ya no existe, se vuelve a la primera.
  const safeIndex = Math.min(activeIndex, Math.max(flat.length - 1, 0))

  function go(item) {
    onClose()
    navigate(item.to)
  }

  function onKeyDown(event) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((safeIndex + 1) % Math.max(flat.length, 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((safeIndex - 1 + flat.length) % Math.max(flat.length, 1))
    } else if (event.key === 'Enter' && flat[safeIndex]) {
      event.preventDefault()
      go(flat[safeIndex])
    }
  }

  let position = -1

  return (
    <div onKeyDown={onKeyDown}>
      <div className="flex items-center gap-3 border-b border-gray-200 px-4 dark:border-violet-500/15">
        <IconSearch className="h-5 w-5 shrink-0 text-violet-500" />
        <input
          ref={inputRef}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setActiveIndex(0)
          }}
          placeholder="Buscar clientes, cuentas, suscripciones o páginas..."
          aria-label="Buscar"
          role="combobox"
          aria-expanded="true"
          aria-controls="resultados-buscador"
          aria-activedescendant={flat[safeIndex] ? `resultado-${flat[safeIndex].key}` : undefined}
          className="h-14 w-full bg-transparent text-base text-gray-900 placeholder:text-gray-400 focus:outline-none dark:text-gray-50"
        />
        <kbd className="hidden rounded-md border border-gray-200 bg-gray-50 px-1.5 py-0.5 text-[11px] font-semibold text-gray-500 sm:block dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400">
          Esc
        </kbd>
      </div>

      <div id="resultados-buscador" role="listbox" className="max-h-[22rem] overflow-y-auto p-2">
        {flat.length === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-gray-500 dark:text-gray-400">
            Sin resultados para «{query}». Pruebe con otro nombre, teléfono o correo.
          </p>
        ) : (
          groups.map((group) => {
            const Icon = GROUP_ICONS[group.title]
            return (
              <div key={group.title} className="mb-1">
                <p className="px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                  {group.title}
                </p>
                {group.items.map((item) => {
                  position += 1
                  const isActive = position === safeIndex
                  const index = position

                  return (
                    <button
                      key={item.key}
                      id={`resultado-${item.key}`}
                      role="option"
                      aria-selected={isActive}
                      type="button"
                      onClick={() => go(item)}
                      onMouseMove={() => setActiveIndex(index)}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                        isActive
                          ? 'bg-violet-100 text-violet-800 dark:bg-violet-500/15 dark:text-violet-100'
                          : 'text-gray-700 dark:text-gray-200'
                      }`}
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                          isActive
                            ? 'bg-white text-violet-600 dark:bg-violet-500/20 dark:text-violet-200'
                            : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold">{item.label}</span>
                        {item.hint && <span className="block truncate text-xs text-gray-500 dark:text-gray-400">{item.hint}</span>}
                      </span>
                      {isActive && (
                        <kbd className="rounded-md border border-violet-200 bg-white px-1.5 py-0.5 text-[11px] font-semibold text-violet-600 dark:border-violet-500/30 dark:bg-gray-900 dark:text-violet-300">
                          Enter
                        </kbd>
                      )}
                    </button>
                  )
                })}
              </div>
            )
          })
        )}
      </div>

      <div className="flex items-center gap-4 border-t border-gray-200 bg-gray-50/70 px-4 py-2.5 text-xs text-gray-500 dark:border-violet-500/15 dark:bg-white/2 dark:text-gray-400">
        <span>↑ ↓ para moverse</span>
        <span>Enter para abrir</span>
        <span>Esc para cerrar</span>
      </div>
    </div>
  )
}

// Buscador rápido (Ctrl + K): un cuadro al centro para saltar a una página, un cliente, una cuenta
// o una suscripción escribiendo unas letras. `pages` es [{ to, label }].
function CommandPalette({ isOpen, onClose, pages }) {
  useEffect(() => {
    if (!isOpen) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center px-4 pt-[12vh]">
      <div onClick={onClose} aria-hidden="true" className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Buscador"
        className="relative w-full max-w-xl animate-fade-up overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-2xl shadow-violet-900/20 motion-reduce:animate-none dark:border-violet-500/20 dark:bg-gray-900"
      >
        <PaletteBody pages={pages} onClose={onClose} />
      </div>
    </div>
  )
}

export default CommandPalette
