// Cifras de la franja de la portada: cuántas plataformas hay y cuántas tienen cupo.
export function getCatalogStats(catalog) {
  return {
    total: catalog.length,
    available: catalog.filter((platform) => platform.isAvailable).length,
  }
}
