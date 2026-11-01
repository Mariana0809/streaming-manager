import { Children, useEffect, useId, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { inputClass } from '../utils/formStyles'
import { IconCheck, IconChevronDown } from './icons'

// La lista nativa de un <select> la dibuja el sistema operativo y no se puede
// estilizar, así que acá se dibuja una propia. Se usa igual que un <select>:
// hijos <option>, `value` y `onChange(event)` (event.target.value). Debajo
// queda un <select> real, invisible, para que `required` y la validación del
// formulario (`:invalid`) sigan funcionando.
//
// Una <option value="" disabled> es el texto de ayuda ("Elegir...") y no se
// ofrece como opción.
function parseOptions(children) {
  return Children.toArray(children)
    .filter((child) => child?.props)
    .map((child) => ({
      value: String(child.props.value ?? ''),
      label: child.props.children,
      disabled: Boolean(child.props.disabled),
    }))
}

const LIST_MAX_HEIGHT = 240

// `className` va al contenedor (para fijarle un ancho, por ejemplo).
function IconSelect({
  icon: Icon,
  value,
  onChange,
  required,
  disabled,
  className = '',
  children,
  'aria-label': ariaLabel,
  ...props
}) {
  const listId = useId()
  const buttonRef = useRef(null)
  const listRef = useRef(null)
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const [position, setPosition] = useState(null)

  const options = useMemo(() => parseOptions(children), [children])
  const placeholder = options.find((option) => option.value === '' && option.disabled)
  const choices = options.filter((option) => option !== placeholder)
  const selected = choices.find((option) => option.value === String(value ?? ''))

  function open() {
    if (disabled) return
    const rect = buttonRef.current.getBoundingClientRect()
    const spaceBelow = window.innerHeight - rect.bottom
    // Si abajo no entra la lista y arriba hay más lugar, se abre hacia arriba.
    const opensUp = spaceBelow < LIST_MAX_HEIGHT && rect.top > spaceBelow
    setPosition({
      left: rect.left,
      width: rect.width,
      ...(opensUp
        ? { bottom: window.innerHeight - rect.top + 4, maxHeight: Math.min(LIST_MAX_HEIGHT, rect.top - 12) }
        : { top: rect.bottom + 4, maxHeight: Math.min(LIST_MAX_HEIGHT, spaceBelow - 12) }),
    })
    const selectedIndex = choices.findIndex((option) => option === selected)
    setActiveIndex(selectedIndex === -1 ? 0 : selectedIndex)
    setIsOpen(true)
  }

  function close() {
    setIsOpen(false)
  }

  function choose(option) {
    if (option.disabled) return
    onChange?.({ target: { value: option.value, type: 'select-one' } })
    close()
    buttonRef.current?.focus()
  }

  // Cierra al hacer clic afuera, al redimensionar o al hacer scroll en otro lado.
  useEffect(() => {
    if (!isOpen) return undefined

    function handlePointerDown(event) {
      if (!buttonRef.current?.contains(event.target) && !listRef.current?.contains(event.target)) close()
    }
    function handleScroll(event) {
      if (!listRef.current?.contains(event.target)) close()
    }

    document.addEventListener('mousedown', handlePointerDown)
    window.addEventListener('scroll', handleScroll, true)
    window.addEventListener('resize', close)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      window.removeEventListener('scroll', handleScroll, true)
      window.removeEventListener('resize', close)
    }
  }, [isOpen])

  // Mantiene visible la opción activa al moverse con el teclado.
  useEffect(() => {
    if (isOpen) listRef.current?.children[activeIndex]?.scrollIntoView({ block: 'nearest' })
  }, [isOpen, activeIndex])

  function handleKeyDown(event) {
    if (event.key === 'Escape' && isOpen) {
      // No se propaga para no cerrar también el panel lateral que lo contiene.
      event.stopPropagation()
      close()
    } else if (event.key === 'Tab') {
      close()
    } else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
      event.preventDefault()
      if (!isOpen) return open()
      setActiveIndex((current) => {
        if (event.key === 'Home') return 0
        if (event.key === 'End') return choices.length - 1
        const step = event.key === 'ArrowDown' ? 1 : -1
        return Math.min(Math.max(current + step, 0), choices.length - 1)
      })
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      if (!isOpen) open()
      else if (choices[activeIndex]) choose(choices[activeIndex])
    }
  }

  return (
    <div className={`relative ${className}`}>
      {Icon && (
        <span className="pointer-events-none absolute inset-y-0 left-3 z-10 flex items-center text-gray-400 dark:text-gray-500">
          <Icon className="h-4 w-4" />
        </span>
      )}

      <button
        ref={buttonRef}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listId}
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={isOpen ? close : open}
        onKeyDown={handleKeyDown}
        className={`${inputClass} flex items-center justify-between gap-2 text-left disabled:cursor-not-allowed disabled:opacity-50 ${
          Icon ? 'pl-9' : ''
        } ${isOpen ? 'border-violet-500 ring-2 ring-violet-500/30' : ''}`}
      >
        <span className={`truncate ${selected ? '' : 'text-gray-400 dark:text-gray-500'}`}>
          {selected ? selected.label : placeholder?.label}
        </span>
        <IconChevronDown
          className={`h-4 w-4 shrink-0 text-gray-400 transition dark:text-gray-500 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {/* <select> real, invisible: solo aporta `required` y el valor al formulario. */}
      <select
        value={value ?? ''}
        onChange={() => {}}
        required={required}
        disabled={disabled}
        tabIndex={-1}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
        {...props}
      >
        {children}
      </select>

      {isOpen &&
        position &&
        createPortal(
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            style={position}
            className="fixed z-[75] overflow-y-auto rounded-xl border border-gray-200 bg-white p-1 shadow-xl dark:border-gray-700 dark:bg-gray-800"
          >
            {choices.map((option, index) => {
              const isSelected = option === selected
              const isActive = index === activeIndex

              return (
                <li
                  key={option.value}
                  role="option"
                  aria-selected={isSelected}
                  aria-disabled={option.disabled}
                  onMouseEnter={() => setActiveIndex(index)}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => choose(option)}
                  className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm transition ${
                    isActive
                      ? 'bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300'
                      : 'text-gray-700 dark:text-gray-200'
                  } ${isSelected ? 'font-semibold' : ''} ${option.disabled ? 'cursor-not-allowed opacity-50' : ''}`}
                >
                  <span className="truncate">{option.label}</span>
                  {isSelected && <IconCheck className="h-4 w-4 text-violet-600 dark:text-violet-300" />}
                </li>
              )
            })}
          </ul>,
          document.body
        )}
    </div>
  )
}

export default IconSelect
