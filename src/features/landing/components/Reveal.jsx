import { useEffect, useRef, useState } from 'react'

// Cuánto debe verse del elemento para que aparezca. Solo se oculta de nuevo cuando
// sale por completo de la pantalla: así la animación se repite al volver a pasar por
// ahí, sin parpadear mientras se está viendo.
const SHOW_RATIO = 0.08

// Hace que su contenido aparezca al entrar en pantalla: sube un poco mientras se
// desvanece. Es a propósito una animación ligera (solo opacidad y desplazamiento, sin
// desenfoques ni escalas, que son lo que más pesa). `delay` (en milisegundos) sirve
// para escalonar varios elementos, y `as` para usar otra etiqueta (por ejemplo "li").
// Sin IntersectionObserver o con "reducir movimiento", se ve de una vez.
function Reveal({ children, className = '', delay = 0, as: Tag = 'div' }) {
  const ref = useRef(null)
  const [isVisible, setIsVisible] = useState(false)
  const noObserver = typeof IntersectionObserver === 'undefined'

  useEffect(() => {
    const element = ref.current
    if (!element || noObserver) return undefined

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= SHOW_RATIO) setIsVisible(true)
        else if (!entry.isIntersecting) setIsVisible(false)
      },
      { threshold: [0, SHOW_RATIO], rootMargin: '0px 0px -8% 0px' }
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [noObserver])

  return (
    <Tag
      ref={ref}
      data-visible={isVisible || noObserver ? 'true' : 'false'}
      // El retraso solo cuenta al aparecer; al ocultarse no hay espera.
      style={isVisible ? { transitionDelay: `${delay}ms` } : undefined}
      className={`group/reveal transition duration-500 ease-out motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none ${
        isVisible || noObserver ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
      } ${className}`}
    >
      {children}
    </Tag>
  )
}

export default Reveal
