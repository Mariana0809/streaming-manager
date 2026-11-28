import { normalizePhone } from '../../subscriptions/utils/whatsapp'

// Imágenes publicitarias (combo, plataforma y catálogo), dibujadas con el canvas del navegador (sin librerías).
// Se arma con los datos de hoy: si cambia un precio, la imagen sale actualizada.

// Tamaños pensados para donde se comparte: publicación cuadrada y estado/historia vertical.
export const IMAGE_FORMATS = {
  square: { width: 1080, height: 1080, label: 'Cuadrada', hint: 'Publicación' },
  story: { width: 1080, height: 1920, label: 'Vertical', hint: 'Estado de WhatsApp' },
}

export const FONT = 'Inter, "Segoe UI", system-ui, Arial, sans-serif'
export const MARGIN = 80

// ---------- Partes puras (con pruebas) ----------

// Acomoda las plataformas del combo en filas centradas. Hasta 3 van en una fila; más, en dos.
// Devuelve el tamaño de cada casilla, la altura del bloque y la posición (x, y) de cada una,
// con y relativa al borde superior del bloque.
export function getTileLayout(count, width, { maxSize = 230, gap = 36, labelHeight = 58 } = {}) {
  if (!(count > 0)) return { size: 0, height: 0, tiles: [] }

  const columns = count <= 3 ? count : Math.ceil(count / 2)
  const rows = Math.ceil(count / columns)
  const inner = width - MARGIN * 2
  const size = Math.min(maxSize, Math.floor((inner - gap * (columns - 1)) / columns))
  const rowHeight = size + labelHeight

  const tiles = []
  for (let row = 0; row < rows; row += 1) {
    const inRow = Math.min(columns, count - row * columns)
    const rowWidth = inRow * size + (inRow - 1) * gap
    const startX = (width - rowWidth) / 2
    for (let col = 0; col < inRow; col += 1) {
      tiles.push({ x: startX + col * (size + gap), y: row * (rowHeight + gap / 2) })
    }
  }

  return { size, height: rows * rowHeight + (rows - 1) * (gap / 2), tiles }
}

// "573206063657" -> "+57 320 606 3657". Si no es un celular colombiano de 10 dígitos, se deja con "+".
export function formatPhoneDisplay(phone) {
  const number = normalizePhone(phone)
  if (!number) return null
  if (number.startsWith('57') && number.length === 12) {
    return `+57 ${number.slice(2, 5)} ${number.slice(5, 8)} ${number.slice(8)}`
  }
  return `+${number}`
}

function slugify(text) {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

// Nombre del archivo que se descarga: mstream-combo-netflix-disney-cuadrada.png
// `kind`: 'combo', 'plataforma' o 'promocion' (todas las plataformas).
export function buildImageFileName(name, formatKey, kind = 'combo') {
  const slug = slugify(name) || 'imagen'
  return `mstream-${kind}-${slug}-${slugify(IMAGE_FORMATS[formatKey].label)}.png`
}

// Cuánto ahorra el cliente frente a comprar cada plataforma por separado (nunca negativo).
export function getSavings(sumSale, price) {
  return Math.max(0, Math.round(sumSale - price))
}

// Parte un texto en líneas que quepan en `maxWidth`, según lo que mida cada tramo.
export function wrapWords(text, maxWidth, measure) {
  const lines = []
  let line = ''
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word
    if (line && measure(next) > maxWidth) {
      lines.push(line)
      line = word
    } else {
      line = next
    }
  }
  if (line) lines.push(line)
  return lines
}

// Frase de abajo del título que se propone.
export function buildDefaultTagline(platformCount) {
  return `${platformCount} plataformas en un solo pago, por 30 días`
}

// Textos que se proponen para la imagen de una plataforma y para la del catálogo.
export const DEFAULT_CATALOG_TITLE = 'Nuestro catálogo'
export const DEFAULT_CATALOG_TAGLINE = 'Cada perfil, por 30 días'

export function buildPlatformTagline(platform) {
  return platform?.description?.trim() || 'Perfil de streaming por 30 días'
}

// Acomoda el catálogo en una lista compacta de filas (icono, nombre y precio) dentro de un panel.
// Hasta 8 plataformas (12 en vertical) van en dos columnas; con más, en tres. Si aun así no
// cabe en el alto, el dibujo lo achica todo junto.
// La última fila incompleta queda centrada. `height` incluye el relleno del panel; cada celda trae x absoluta e y relativa al borde
// superior del panel.
export function getCatalogGrid(count, width, formatKey) {
  if (!(count > 0)) return { columns: 0, rows: 0, cellWidth: 0, cellHeight: 0, iconSize: 0, pad: 0, height: 0, cells: [] }

  const columns = count <= (formatKey === 'story' ? 12 : 8) ? 2 : 3
  const gap = 14
  const pad = 28
  const rows = Math.ceil(count / columns)
  const cellWidth = Math.floor((width - MARGIN * 2 - pad * 2 - gap * (columns - 1)) / columns)
  const iconSize = 68
  const cellHeight = 96

  const cells = []
  for (let index = 0; index < count; index += 1) {
    // La última fila, si queda incompleta, se centra en el panel.
    const row = Math.floor(index / columns)
    const inRow = Math.min(columns, count - row * columns)
    const rowWidth = inRow * cellWidth + (inRow - 1) * gap
    const startX = MARGIN + pad + (width - MARGIN * 2 - pad * 2 - rowWidth) / 2
    cells.push({ x: startX + (index % columns) * (cellWidth + gap), y: pad + row * (cellHeight + gap) })
  }

  return {
    columns,
    rows,
    cellWidth,
    cellHeight,
    iconSize,
    pad,
    height: rows * cellHeight + (rows - 1) * gap + pad * 2,
    cells,
  }
}
