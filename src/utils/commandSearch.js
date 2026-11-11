// Búsqueda del buscador rápido (Ctrl + K).

// Minúsculas y sin tildes, para que "andres" encuentre "Andrés".
export function normalizeText(text) {
  return String(text ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
}

// Filtra elementos { label, hint } por lo que escribió la persona. Todas las palabras deben
// aparecer en el nombre o en la pista, en cualquier orden. Los que empiezan por lo escrito van
// primero. Con la búsqueda vacía devuelve los primeros `limit`.
export function filterPaletteItems(items, query, limit = 6) {
  const words = normalizeText(query).split(/\s+/).filter(Boolean)
  if (words.length === 0) return items.slice(0, limit)

  return items
    .map((item) => {
      const label = normalizeText(item.label)
      const haystack = `${label} ${normalizeText(item.hint)}`
      const matches = words.every((word) => haystack.includes(word))
      return { item, matches, startsWith: label.startsWith(words[0]) }
    })
    .filter((entry) => entry.matches)
    .sort((a, b) => Number(b.startsWith) - Number(a.startsWith))
    .slice(0, limit)
    .map((entry) => entry.item)
}
