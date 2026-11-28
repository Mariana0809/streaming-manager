import { formatPrice } from '../../../utils/formatPrice'
import { getInitials } from '../../../utils/getInitials'
import mstreamLogo from '../../../assets/mstream-logo.svg'
import {
  DEFAULT_CATALOG_TAGLINE,
  DEFAULT_CATALOG_TITLE,
  FONT,
  IMAGE_FORMATS,
  MARGIN,
  buildDefaultTagline,
  buildPlatformTagline,
  formatPhoneDisplay,
  getCatalogGrid,
  getSavings,
  getTileLayout,
  wrapWords,
} from './adLayout'

// Dibujo de las imágenes promocionales (combo, una plataforma y todas las plataformas) en un
// canvas. Las tres comparten una misma estructura: encabezado a la izquierda (logo, etiqueta,
// título y frase), el contenido al centro y, abajo, el precio y el botón de contacto.
// Las medidas están en las pruebas de adLayout.js; el dibujo se revisa exportando la imagen.

// Paletas listas (sin selector libre de colores, para que siempre se vea bien).
export const PALETTES = {
  violet: {
    label: 'Violeta',
    swatch: ['#2a1a5e', '#8b5cf6'],
    bg: ['#2a1a5e', '#150b34', '#0a0620'],
    orbA: 'rgba(139, 92, 246, 0.55)',
    orbB: 'rgba(217, 70, 239, 0.32)',
    dots: 'rgba(255, 255, 255, 0.07)',
    title: '#ffffff',
    sub: '#c4b5fd',
    label2: '#ede9fe',
    price: ['#f0abfc', '#c4b5fd', '#7dd3fc'],
    glass: 'rgba(255, 255, 255, 0.08)',
    glassBorder: 'rgba(255, 255, 255, 0.16)',
    cta: ['#8b5cf6', '#d946ef'],
    ctaText: '#ffffff',
    savingsBg: '#10b981',
    savingsText: '#052e22',
    shadow: 'rgba(0, 0, 0, 0.45)',
  },
  night: {
    label: 'Noche',
    swatch: ['#111827', '#fbbf24'],
    bg: ['#1f2937', '#0b0f1a', '#030712'],
    orbA: 'rgba(251, 191, 36, 0.22)',
    orbB: 'rgba(99, 102, 241, 0.3)',
    dots: 'rgba(255, 255, 255, 0.06)',
    title: '#ffffff',
    sub: '#9ca3af',
    label2: '#e5e7eb',
    price: ['#fde68a', '#fbbf24', '#f59e0b'],
    glass: 'rgba(255, 255, 255, 0.06)',
    glassBorder: 'rgba(255, 255, 255, 0.14)',
    cta: ['#fbbf24', '#f59e0b'],
    ctaText: '#1f1300',
    savingsBg: '#fbbf24',
    savingsText: '#422006',
    shadow: 'rgba(0, 0, 0, 0.5)',
  },
  light: {
    label: 'Claro',
    swatch: ['#f5f3ff', '#7c3aed'],
    bg: ['#ffffff', '#f5f3ff', '#ede9fe'],
    orbA: 'rgba(167, 139, 250, 0.5)',
    orbB: 'rgba(244, 114, 182, 0.32)',
    dots: 'rgba(76, 29, 149, 0.08)',
    title: '#1e1b4b',
    sub: '#6d28d9',
    label2: '#4c1d95',
    price: ['#c026d3', '#7c3aed', '#2563eb'],
    glass: 'rgba(255, 255, 255, 0.7)',
    glassBorder: 'rgba(124, 58, 237, 0.18)',
    cta: ['#7c3aed', '#c026d3'],
    ctaText: '#ffffff',
    savingsBg: '#059669',
    savingsText: '#ecfdf5',
    shadow: 'rgba(76, 29, 149, 0.25)',
  },
  rose: {
    label: 'Rosa',
    swatch: ['#4c0519', '#fb7185'],
    bg: ['#4c0519', '#2a0a1c', '#12040d'],
    orbA: 'rgba(244, 63, 94, 0.5)',
    orbB: 'rgba(251, 146, 60, 0.3)',
    dots: 'rgba(255, 255, 255, 0.07)',
    title: '#ffffff',
    sub: '#fda4af',
    label2: '#ffe4e6',
    price: ['#fecdd3', '#fda4af', '#fdba74'],
    glass: 'rgba(255, 255, 255, 0.08)',
    glassBorder: 'rgba(255, 255, 255, 0.16)',
    cta: ['#f43f5e', '#fb923c'],
    ctaText: '#ffffff',
    savingsBg: '#fde047',
    savingsText: '#422006',
    shadow: 'rgba(0, 0, 0, 0.45)',
  },
}

export const DEFAULT_CTA = 'Escríbanos por WhatsApp'

const imageCache = new Map()

// Carga una imagen para dibujarla. Con `crossOrigin` el canvas no queda "contaminado" y se
// puede exportar. Si no carga, devuelve null y se dibuja un reemplazo. Se guarda lo cargado
// para que escribir en el editor no vuelva a pedir los logos en cada letra.
export function loadImage(url) {
  if (!imageCache.has(url)) {
    imageCache.set(
      url,
      new Promise((resolve) => {
        const image = new Image()
        image.crossOrigin = 'anonymous'
        image.onload = () => resolve(image)
        image.onerror = () => resolve(null)
        image.src = url
      })
    )
  }
  return imageCache.get(url)
}

// ---------- Piezas de dibujo ----------

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

function setText(ctx, { weight = 700, size, color, align = 'left', baseline = 'alphabetic', spacing = 0 }) {
  ctx.font = `${weight} ${size}px ${FONT}`
  ctx.fillStyle = color
  ctx.textAlign = align
  ctx.textBaseline = baseline
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${spacing}px`
}

// Recorta con "…" lo que no cabe en `maxWidth` (la fuente ya debe estar puesta).
function fitText(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) return text
  let end = text.length
  while (end > 1 && ctx.measureText(`${text.slice(0, end)}…`).width > maxWidth) end -= 1
  return `${text.slice(0, end).trimEnd()}…`
}

// Fondo: degradado oscuro, dos luces de color en las esquinas y una trama de puntos muy tenue.
function drawBackground(ctx, width, height, palette) {
  const base = ctx.createLinearGradient(0, 0, width, height)
  base.addColorStop(0, palette.bg[0])
  base.addColorStop(0.55, palette.bg[1])
  base.addColorStop(1, palette.bg[2])
  ctx.fillStyle = base
  ctx.fillRect(0, 0, width, height)

  const orb = (x, y, radius, color) => {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius)
    gradient.addColorStop(0, color)
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, width, height)
  }
  orb(width * 0.92, height * 0.06, width * 0.8, palette.orbA)
  orb(width * 0.05, height * 0.96, width * 0.75, palette.orbB)

  ctx.fillStyle = palette.dots
  const step = 54
  for (let y = step / 2; y < height; y += step) {
    for (let x = step / 2; x < width; x += step) {
      ctx.beginPath()
      ctx.arc(x, y, 1.8, 0, Math.PI * 2)
      ctx.fill()
    }
  }
}

// Panel de "vidrio": relleno translúcido y borde fino.
function drawGlass(ctx, x, y, w, h, radius, palette) {
  roundedRect(ctx, x, y, w, h, radius)
  ctx.fillStyle = palette.glass
  ctx.fill()
  ctx.strokeStyle = palette.glassBorder
  ctx.lineWidth = 2
  ctx.stroke()
}

function drawLogo(ctx, logo, x, y, height, color) {
  const logoWidth = height * (980 / 307)
  try {
    if (!logo) throw new Error('sin logo')
    ctx.drawImage(logo, x, y, logoWidth, height)
  } catch {
    // Reemplazo si el navegador no pudo dibujar el SVG: el nombre en texto.
    setText(ctx, { weight: 800, size: Math.round(height * 0.7), color, baseline: 'middle' })
    ctx.fillText('MStream', x, y + height / 2)
  }
  return logoWidth
}

// Etiqueta pequeña arriba a la derecha ("COMBO", "DISPONIBLE"...).
function drawEyebrow(ctx, { right, y, height, text, palette }) {
  // "DISPONIBLE" va en verde; las demás etiquetas, en el tono de la paleta.
  const green = text === 'DISPONIBLE'
  const isLight = palette.title !== '#ffffff'
  const color = green ? (isLight ? '#047857' : '#6ee7b7') : palette.label2
  setText(ctx, { weight: 800, size: 22, color, baseline: 'middle', spacing: 2 })
  const width = ctx.measureText(text).width + 48
  drawGlass(ctx, right - width, y, width, height, height / 2, palette)
  if (green) {
    roundedRect(ctx, right - width, y, width, height, height / 2)
    ctx.fillStyle = isLight ? 'rgba(16, 185, 129, 0.16)' : 'rgba(16, 185, 129, 0.22)'
    ctx.fill()
    ctx.strokeStyle = isLight ? 'rgba(4, 120, 87, 0.45)' : 'rgba(110, 231, 183, 0.5)'
    ctx.lineWidth = 2
    ctx.stroke()
  }
  ctx.fillStyle = color
  ctx.fillText(text, right - width + 24, y + height / 2 + 1)
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'
}

export function drawTile(ctx, { x, y, size, platform, image, palette, withLabel = true }) {
  ctx.save()
  ctx.shadowColor = palette.shadow
  ctx.shadowBlur = size * 0.2
  ctx.shadowOffsetY = size * 0.07
  roundedRect(ctx, x, y, size, size, size * 0.24)
  ctx.fillStyle = '#ffffff'
  ctx.fill()
  ctx.restore()

  ctx.save()
  roundedRect(ctx, x, y, size, size, size * 0.24)
  ctx.clip()
  if (image) {
    // Como "object-fit: cover": llena la casilla sin deformar el logo.
    const scale = Math.max(size / image.width, size / image.height)
    const w = image.width * scale
    const h = image.height * scale
    ctx.drawImage(image, x + (size - w) / 2, y + (size - h) / 2, w, h)
  } else {
    const fill = ctx.createLinearGradient(x, y, x + size, y + size)
    fill.addColorStop(0, '#a78bfa')
    fill.addColorStop(1, '#6d28d9')
    ctx.fillStyle = fill
    ctx.fillRect(x, y, size, size)
    setText(ctx, { weight: 800, size: Math.round(size * 0.38), color: '#ffffff', align: 'center', baseline: 'middle' })
    ctx.fillText(getInitials(platform.name), x + size / 2, y + size / 2 + 2)
  }
  ctx.restore()
  if (!withLabel) return

  setText(ctx, { weight: 700, size: 28, color: palette.label2, align: 'center' })
  ctx.fillText(fitText(ctx, platform.name, size + 40), x + size / 2, y + size + 40)
}

function priceGradient(ctx, x, y, w, palette) {
  const gradient = ctx.createLinearGradient(x, y, x + w, y)
  gradient.addColorStop(0, palette.price[0])
  gradient.addColorStop(0.5, palette.price[1])
  gradient.addColorStop(1, palette.price[2])
  return gradient
}

// ---------- Estructura común ----------

// Prepara el lienzo y lo que usan las tres imágenes: medidas, paleta, textos y logos ya cargados.
async function prepare(canvas, { formatKey, phone, style, platforms }) {
  const { width, height } = IMAGE_FORMATS[formatKey]
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (document.fonts?.ready) await document.fonts.ready
  const [logo, ...icons] = await Promise.all([
    loadImage(mstreamLogo),
    ...platforms.map((platform) => (platform.icon_url ? loadImage(platform.icon_url) : Promise.resolve(null))),
  ])
  return {
    ctx,
    width,
    height,
    logo,
    icons,
    palette: PALETTES[style.palette] ?? PALETTES.violet,
    cta: style.cta?.trim() || DEFAULT_CTA,
    display: formatPhoneDisplay(phone),
    compact: formatKey === 'square',
  }
}

// Título en hasta 2 líneas (3 si es muy largo, con letra más chica).
function layoutTitle(ctx, text, innerWidth, big) {
  const measureAt = (fontSize) => (value) => {
    ctx.font = `800 ${fontSize}px ${FONT}`
    return ctx.measureText(value).width
  }
  let size = big
  let lines = wrapWords(text, innerWidth, measureAt(size))
  if (lines.length > 2) {
    size = Math.round(big * 0.76)
    lines = wrapWords(text, innerWidth, measureAt(size))
  }
  return { size, lines, lineHeight: Math.round(size * 1.1) }
}

// Fila del precio: monto grande a la izquierda y, a la derecha, lo que se ahorra.
function drawPriceRow(ctx, { price, savings, sumSale, y, size, rowHeight, width, palette }) {
  const text = formatPrice(price)
  setText(ctx, { weight: 800, size, color: palette.title })
  const textWidth = ctx.measureText(text).width
  ctx.fillStyle = priceGradient(ctx, MARGIN, y, textWidth, palette)
  ctx.fillText(text, MARGIN, y + rowHeight)

  // "por 30 días" solo si no choca con lo que se ahorra, a la derecha.
  const right = width - MARGIN
  const before = `Antes ${formatPrice(sumSale)}`
  const chip = `Ahorra ${formatPrice(savings)}`
  setText(ctx, { weight: 800, size: 30, color: palette.savingsText })
  const chipWidth = ctx.measureText(chip).width + 48
  setText(ctx, { weight: 600, size: 28, color: palette.sub })
  const unitWidth = ctx.measureText('por 30 días').width
  if (savings <= 0 || MARGIN + textWidth + 22 + unitWidth + 24 < right - chipWidth) {
    ctx.fillText('por 30 días', MARGIN + textWidth + 22, y + rowHeight - 4)
  }

  if (savings > 0) {
    setText(ctx, { weight: 600, size: 28, color: palette.sub, align: 'right' })
    const beforeWidth = ctx.measureText(before).width
    ctx.fillText(before, right, y + 26)
    ctx.strokeStyle = palette.sub
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(right - beforeWidth, y + 17)
    ctx.lineTo(right, y + 17)
    ctx.stroke()

    roundedRect(ctx, right - chipWidth, y + 44, chipWidth, 52, 26)
    ctx.fillStyle = palette.savingsBg
    ctx.fill()
    setText(ctx, { weight: 800, size: 30, color: palette.savingsText, baseline: 'middle' })
    ctx.fillText(chip, right - chipWidth + 24, y + 71)
  }
}

// Botón de contacto: ancho completo, con degradado, mensaje y número.
function drawCta(ctx, { y, height, width, label, display, palette }) {
  const x = MARGIN
  const w = width - MARGIN * 2
  const gradient = ctx.createLinearGradient(x, y, x + w, y)
  gradient.addColorStop(0, palette.cta[0])
  gradient.addColorStop(1, palette.cta[1])
  ctx.save()
  ctx.shadowColor = palette.cta[0]
  ctx.shadowBlur = 34
  ctx.shadowOffsetY = 12
  roundedRect(ctx, x, y, w, height, height / 2)
  ctx.fillStyle = gradient
  ctx.fill()
  ctx.restore()

  const cx = x + w / 2
  const cy = y + height / 2
  const maxText = w - 80
  if (display) {
    setText(ctx, { weight: 600, size: 26, color: palette.ctaText, align: 'center' })
    ctx.globalAlpha = 0.85
    ctx.fillText(fitText(ctx, label, maxText), cx, cy - 10)
    ctx.globalAlpha = 1
    setText(ctx, { weight: 800, size: 40, color: palette.ctaText, align: 'center' })
    ctx.fillText(display, cx, cy + 36)
  } else {
    setText(ctx, { weight: 800, size: 34, color: palette.ctaText, align: 'center', baseline: 'middle' })
    ctx.fillText(fitText(ctx, label, maxText), cx, cy + 1)
  }
}

// Arma la imagen: encabezado arriba, botón (y precio) abajo, y el contenido al centro, que se
// achica si no cabe para que nunca se recorte nada.
//  - middle: { height, draw(ctx, top) } con el contenido; se dibuja con x absolutas.
//  - price: { price, savings, sumSale } o null.
function composeAd(setup, { eyebrow, title, tagline, middle, price }) {
  const { ctx, width, height, logo, palette, cta, display, compact } = setup
  const innerWidth = width - MARGIN * 2
  const pad = compact ? 72 : 100
  const gap = compact ? 30 : 56
  const logoHeight = compact ? 56 : 68
  const titleLayout = layoutTitle(ctx, title, innerWidth, compact ? 72 : 88)
  // La frase se muestra completa: baja a las líneas que necesite; el contenido central se ajusta.
  const tagSize = compact ? 28 : 32
  ctx.font = `600 ${tagSize}px ${FONT}`
  const tagLines = tagline ? wrapWords(tagline, innerWidth, (value) => ctx.measureText(value).width): []
  const tagLineHeight = Math.round(tagSize * 1.35)
  const priceSize = price ? (compact ? 112 : 140) : 0
  const rowHeight = Math.round(priceSize * 0.8)
  const ctaHeight = display ? (compact ? 112 : 124) : compact ? 92 : 104

  const headHeight =
    logoHeight + (compact ? 36 : 56) + titleLayout.lines.length * titleLayout.lineHeight + (tagLines.length ? 16 + tagLines.length * tagLineHeight : 0)
  const bottomHeight = (price ? rowHeight + (compact ? 30 : 44) : 0) + ctaHeight

  drawBackground(ctx, width, height, palette)

  // Encabezado
  let y = pad
  const logoWidth = drawLogo(ctx, logo, MARGIN, y, logoHeight, palette.title)
  if (logoWidth + 200 < innerWidth) {
    drawEyebrow(ctx, { right: width - MARGIN, y: y + (logoHeight - 48) / 2, height: 48, text: eyebrow, palette })
  }
  y += logoHeight + (compact ? 36 : 56)
  setText(ctx, { weight: 800, size: titleLayout.size, color: palette.title })
  titleLayout.lines.forEach((line, index) => {
    ctx.fillText(line, MARGIN, y + titleLayout.size * 0.86 + index * titleLayout.lineHeight)
  })
  y += titleLayout.lines.length * titleLayout.lineHeight
  if (tagLines.length) {
    setText(ctx, { weight: 600, size: tagSize, color: palette.sub })
    tagLines.forEach((line, index) => {
      ctx.fillText(line, MARGIN, y + 16 + tagSize + index * tagLineHeight)
    })
  }

  // Pie
  let bottomY = height - pad - bottomHeight
  if (price) {
    drawPriceRow(ctx, { ...price, y: bottomY, size: priceSize, rowHeight, width, palette })
    bottomY += rowHeight + (compact ? 30 : 44)
  }
  drawCta(ctx, { y: bottomY, height: ctaHeight, width, label: cta, display, palette })

  // Contenido, centrado entre el encabezado y el pie
  const top = pad + headHeight + gap
  const available = height - pad - bottomHeight - gap - top
  const scale = Math.min(1, available / middle.height)
  ctx.save()
  ctx.translate(width / 2, top + available / 2)
  ctx.scale(scale, scale)
  ctx.translate(-width / 2, -middle.height / 2)
  middle.draw(ctx, 0)
  ctx.restore()
}

// ---------- Las tres imágenes ----------

// Combo: las plataformas que incluye, su precio y cuánto se ahorra.
// `platforms`: [{ name, icon_url }]. `style`: { title, tagline, cta, showSavings, palette };
// lo que falte toma su valor automático.
export async function drawComboImage(canvas, { formatKey, name, price, sumSale, platforms, phone, style = {} }) {
  const setup = await prepare(canvas, { formatKey, phone, style, platforms })
  const layout = getTileLayout(
    platforms.length,
    setup.width,
    setup.compact ? { maxSize: 190, gap: 30, labelHeight: 52 } : undefined
  )
  const savings = (style.showSavings ?? true) ? getSavings(sumSale, price) : 0

  composeAd(setup, {
    eyebrow: 'COMBO',
    title: style.title?.trim() || name,
    tagline: style.tagline?.trim() ?? buildDefaultTagline(platforms.length),
    price: { price, savings, sumSale },
    middle: {
      height: layout.height,
      draw: (ctx, top) =>
        platforms.forEach((platform, index) => {
          const tile = layout.tiles[index]
          drawTile(ctx, {
            x: tile.x,
            y: top + tile.y,
            size: layout.size,
            platform,
            image: setup.icons[index],
            palette: setup.palette,
          })
        }),
    },
  })
}

// Una plataforma: su logo grande sobre un halo, el nombre y el precio.
// `platform`: { name, icon_url, sale_price, description }.
export async function drawPlatformImage(canvas, { formatKey, platform, phone, style = {} }) {
  const setup = await prepare(canvas, { formatKey, phone, style, platforms: [platform] })
  const size = setup.compact ? 280 : 440

  composeAd(setup, {
    eyebrow: 'DISPONIBLE',
    title: style.title?.trim() || platform.name,
    tagline: style.tagline?.trim() ?? buildPlatformTagline(platform),
    price: { price: Number(platform.sale_price), savings: 0, sumSale: 0 },
    middle: {
      height: size,
      draw: (ctx, top) => {
        const { width } = setup
        const cx = width / 2
        const cy = top + size / 2
        const halo = ctx.createRadialGradient(cx, cy, size * 0.2, cx, cy, size * 0.95)
        halo.addColorStop(0, setup.palette.orbA)
        halo.addColorStop(1, 'rgba(255, 255, 255, 0)')
        ctx.fillStyle = halo
        ctx.fillRect(cx - size, cy - size, size * 2, size * 2)
        ctx.strokeStyle = setup.palette.glassBorder
        ctx.lineWidth = 2
        for (const factor of [0.66, 0.84]) {
          ctx.beginPath()
          ctx.arc(cx, cy, size * factor, 0, Math.PI * 2)
          ctx.stroke()
        }
        drawTile(ctx, {
          x: cx - size / 2,
          y: top,
          size,
          platform,
          image: setup.icons[0],
          palette: setup.palette,
          withLabel: false,
        })
      },
    },
  })
}

// Todas las plataformas: una lista compacta (icono, nombre y precio) dentro de un panel.
// `platforms`: [{ name, icon_url, sale_price }].
export async function drawCatalogImage(canvas, { formatKey, platforms, phone, style = {} }) {
  const setup = await prepare(canvas, { formatKey, phone, style, platforms })
  const grid = getCatalogGrid(platforms.length, setup.width, formatKey)
  const { palette } = setup

  composeAd(setup, {
    eyebrow: 'DISPONIBLE',
    title: style.title?.trim() || DEFAULT_CATALOG_TITLE,
    tagline: style.tagline?.trim() ?? DEFAULT_CATALOG_TAGLINE,
    price: null,
    middle: {
      height: grid.height,
      draw: (ctx, top) => {
        drawGlass(ctx, MARGIN, top, setup.width - MARGIN * 2, grid.height, 40, palette)
        platforms.forEach((platform, index) => {
          const cell = grid.cells[index]
          const cellTop = top + cell.y
          roundedRect(ctx, cell.x, cellTop, grid.cellWidth, grid.cellHeight, 28)
          ctx.fillStyle = palette.glass
          ctx.fill()

          const iconY = cellTop + (grid.cellHeight - grid.iconSize) / 2
          drawTile(ctx, {
            x: cell.x + 14,
            y: iconY,
            size: grid.iconSize,
            platform,
            image: setup.icons[index],
            palette,
            withLabel: false,
          })

          const textX = cell.x + 14 + grid.iconSize + 18
          const maxText = cell.x + grid.cellWidth - 16 - textX
          setText(ctx, { weight: 700, size: 27, color: palette.label2 })
          ctx.fillText(fitText(ctx, platform.name, maxText), textX, cellTop + grid.cellHeight / 2 - 6)
          setText(ctx, { weight: 800, size: 30, color: palette.price[1] })
          ctx.fillText(formatPrice(Number(platform.sale_price)), textX, cellTop + grid.cellHeight / 2 + 32)
        })
      },
    },
  })
}

// El canvas como archivo PNG.
export function canvasToBlob(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('No se pudo generar la imagen.'))), 'image/png')
  })
}
