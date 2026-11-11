const collator = new Intl.Collator('es', { sensitivity: 'base', numeric: true })

// Ordena una copia de `rows` por el valor que da `getValue(fila)`. Texto sin distinguir
// mayúsculas ni tildes (y "2" antes que "10"); lo que no tiene valor (null, undefined,
// vacío) va siempre al final, sea ascendente o descendente.
export function sortRows(rows, getValue, direction = 'asc') {
  if (!getValue) return rows

  const sign = direction === 'desc' ? -1 : 1
  const isEmpty = (value) => value === null || value === undefined || value === ''

  return [...rows].sort((a, b) => {
    const left = getValue(a)
    const right = getValue(b)
    if (isEmpty(left) && isEmpty(right)) return 0
    if (isEmpty(left)) return 1
    if (isEmpty(right)) return -1

    if (typeof left === 'number' && typeof right === 'number') return (left - right) * sign
    return collator.compare(String(left), String(right)) * sign
  })
}
