import { useEffect, useState } from 'react'

const DURATION = 900

// Separa un valor como "$1.250.000" o "12 vencidas" en prefijo, número y sufijo.
// Si no hay un entero con punto de miles que animar (por ejemplo "—"), devuelve null.
function splitValue(value) {
  if (typeof value === 'number') return { prefix: '', target: value, suffix: '' }
  const match = /^([^\d]*)(\d{1,3}(?:\.\d{3})*|\d+)([^\d.,]*)$/.exec(String(value))
  if (!match) return null
  return { prefix: match[1], target: Number(match[2].replaceAll('.', '')), suffix: match[3] }
}

function format(number) {
  return String(Math.round(number)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

// Muestra una cifra que "cuenta" desde 0 hasta su valor al aparecer y cada vez que cambia
// (con el valor anterior como punto de partida). Sin animación si la persona pidió menos movimiento.
function CountUp({ value }) {
  const parts = splitValue(value)
  const target = parts?.target ?? null
  const [shown, setShown] = useState(0)

  useEffect(() => {
    if (target === null) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const id = requestAnimationFrame(() => setShown(target))
      return () => cancelAnimationFrame(id)
    }

    let frame
    let start = null
    const from = 0
    const tick = (now) => {
      start ??= now
      const progress = Math.min(1, (now - start) / DURATION)
      // Desacelera al final (ease-out cúbico).
      setShown(from + (target - from) * (1 - (1 - progress) ** 3))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target])

  if (!parts) return value
  return (
    <span aria-label={String(value)}>
      <span aria-hidden="true" className="tabular-nums">
        {parts.prefix}
        {format(shown)}
        {parts.suffix}
      </span>
    </span>
  )
}

export default CountUp
