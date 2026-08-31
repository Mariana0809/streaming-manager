// Compara dos objetos "planos" (mismas claves, valores simples) y devuelve
// una lista de los campos que cambiaron, con su valor anterior y nuevo.
// `labels` mapea cada clave a su nombre para mostrar en pantalla.
export function getChangedFields(before, after, labels) {
  const changes = []

  for (const key of Object.keys(labels)) {
    const beforeValue = before?.[key]
    const afterValue = after?.[key]

    if (String(beforeValue ?? '') !== String(afterValue ?? '')) {
      changes.push({ label: labels[key], before: beforeValue, after: afterValue })
    }
  }

  return changes
}
