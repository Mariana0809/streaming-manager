import { useMemo, useState } from 'react'
import { sortRows } from './sortRows'

// Orden por columna de una tabla. `getters` es un objeto { claveDeColumna: (fila) => valor }
// que debe definirse fuera del componente (para no recalcular en cada pintado). Pulsar una
// columna la ordena de menor a mayor, otra vez de mayor a menor, y una tercera vuelve al orden
// original.
export function useSort(rows, getters) {
  const [sort, setSort] = useState(null)

  const sortedRows = useMemo(
    () => (sort ? sortRows(rows, getters[sort.key], sort.direction) : rows),
    [rows, getters, sort]
  )

  function toggleSort(key) {
    setSort((current) => {
      if (current?.key !== key) return { key, direction: 'asc' }
      if (current.direction === 'asc') return { key, direction: 'desc' }
      return null
    })
  }

  return { sortedRows, sort, toggleSort }
}
