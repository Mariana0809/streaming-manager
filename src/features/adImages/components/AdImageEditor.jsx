import { useEffect, useRef, useState } from 'react'
import Button from '../../../components/Button'
import Checkbox from '../../../components/Checkbox'
import Field from '../../../components/Field'
import FilterChips from '../../../components/FilterChips'
import { useAlert } from '../../../components/ConfirmProvider'
import { useToast } from '../../../components/ToastProvider'
import { IconCheck, IconDownload, IconMessage } from '../../../components/icons'
import { inputClass } from '../../../utils/formStyles'
import { IMAGE_FORMATS, buildImageFileName } from '../utils/adLayout'
import { PALETTES, canvasToBlob } from '../utils/drawAds'
import { readSavedAd, writeSavedAd } from '../utils/savedAds'

const FORMAT_OPTIONS = Object.entries(IMAGE_FORMATS).map(([value, format]) => ({
  value,
  label: format.label,
}))

// Solo se puede compartir archivos en algunos navegadores (casi siempre el celular).
function detectCanShare() {
  try {
    return (
      typeof navigator !== 'undefined' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [new File([], 'a.png', { type: 'image/png' })] })
    )
  } catch {
    return false
  }
}

/**
 * Editor y vista previa de una imagen publicitaria (combo, plataforma o catálogo): formato,
 * textos, colores, descarga y compartir. Va dentro de un Modal. Se vuelve a crear (con `key`)
 * para cada imagen, así los cambios no pasan de una a otra.
 *
 *  - storageKey: identifica la imagen para recordar los cambios guardados (sin él no hay botón de guardar).
 *  - initialStyle: { title, tagline, cta, showSavings, palette } con lo automático de esa imagen.
 *  - dataKey: texto que cambia cuando cambian los datos que se dibujan (precio, plataformas...).
 *  - draw({ canvas, formatKey, style }): dibuja la imagen y devuelve una promesa.
 *  - fileKind: 'combo' | 'plataforma' | 'promocion' (va en el nombre del archivo).
 *  - fallbackName: nombre para el archivo si el título queda vacío.
 *  - savingsLabel: texto de la casilla de ahorro; sin él no se muestra (solo los combos ahorran).
 */
function AdImageEditor({ storageKey, initialStyle, dataKey, draw, fileKind, fallbackName, previewLabel, savingsLabel }) {
  const toast = useToast()
  const alert = useAlert()
  const canvasRef = useRef(null)
  const drawRef = useRef(draw)
  const [formatKey, setFormatKey] = useState('square')
  const [saved, setSaved] = useState(() => ({ ...initialStyle, ...readSavedAd(storageKey) }))
  const [style, setStyle] = useState(saved)
  // Qué dibujo se terminó y cómo salió; así, al cambiar algo, vuelve a "cargando" solo.
  const [drawn, setDrawn] = useState({ key: null, status: 'loading' })
  const [canShare] = useState(detectCanShare)

  useEffect(() => {
    drawRef.current = draw
  })

  function update(changes) {
    setStyle((current) => ({ ...current, ...changes }))
  }

  const drawKey = JSON.stringify([formatKey, style, dataKey])
  const state = drawn.key === drawKey ? drawn.status : 'loading'

  // Se vuelve a dibujar al cambiar el formato o cualquier opción; al escribir se espera un
  // instante para no dibujar en cada tecla.
  useEffect(() => {
    let cancelled = false
    const timer = setTimeout(() => {
      drawRef
        .current({ canvas: canvasRef.current, formatKey, style })
        .then(() => {
          if (!cancelled) setDrawn({ key: drawKey, status: 'ready' })
        })
        .catch(() => {
          if (!cancelled) setDrawn({ key: drawKey, status: 'error' })
        })
    }, 180)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
    // El resto (formato, estilo, datos) ya forma parte de `drawKey`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawKey])

  const fileName = () => buildImageFileName(style.title?.trim() || fallbackName, formatKey, fileKind)

  async function getBlob() {
    try {
      return await canvasToBlob(canvasRef.current)
    } catch {
      await alert({ title: 'No se pudo generar la imagen', message: 'Intente de nuevo en unos segundos.' })
      return null
    }
  }

  async function handleDownload() {
    const blob = await getBlob()
    if (!blob) return
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = fileName()
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    toast.success('Imagen descargada.')
  }

  async function handleShare() {
    const blob = await getBlob()
    if (!blob) return
    const file = new File([blob], fileName(), { type: 'image/png' })
    try {
      await navigator.share({ files: [file], title: style.title?.trim() || fallbackName })
    } catch (err) {
      // Si la persona cierra el menú de compartir no es un error.
      if (err?.name !== 'AbortError') {
        await alert({ title: 'No se pudo compartir', message: 'Descargue la imagen y envíela desde su galería.' })
      }
    }
  }

  const format = IMAGE_FORMATS[formatKey]
  const isEdited = JSON.stringify(style) !== JSON.stringify(initialStyle)
  const isSaved = JSON.stringify(style) === JSON.stringify(saved)

  async function handleSave() {
    // Si quedó igual a lo automático, no hay nada que recordar.
    const ok = writeSavedAd(storageKey, isEdited ? style : null)
    if (!ok) {
      await alert({ title: 'No se pudo guardar', message: 'Este navegador no permite guardar los cambios. Descargue la imagen para conservarla.' })
      return
    }
    setSaved(style)
    toast.success(isEdited ? 'Cambios guardados.' : 'Se volvió a lo automático.')
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Dos columnas: la vista previa queda fija a la vista y las opciones hacen scroll al lado. */}
      <div className="grid min-h-0 flex-1 gap-0 overflow-y-auto lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:overflow-hidden">
        <div className="flex flex-col gap-3 bg-gray-50 p-5 lg:min-h-0 dark:bg-gray-950/60 lg:border-r lg:border-gray-100 lg:dark:border-violet-500/15">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <FilterChips value={formatKey} onChange={setFormatKey} options={FORMAT_OPTIONS} />
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {format.hint} · {format.width}×{format.height}
            </span>
          </div>

          <div className="relative flex h-[55vh] shrink-0 items-center justify-center lg:h-auto lg:min-h-0 lg:flex-1 lg:shrink">
            <canvas
              ref={canvasRef}
              role="img"
              aria-label={previewLabel}
              className={`h-auto max-h-full w-auto max-w-full rounded-2xl object-contain shadow-xl ring-1 ring-black/5 transition-opacity ${
                state === 'ready' ? 'opacity-100' : 'opacity-40'
              }`}
            />
            {state === 'error' && (
              <p className="absolute px-6 text-center text-sm font-semibold text-red-600 dark:text-red-400">
                No fue posible armar la imagen. Cierre la ventana y vuelva a intentarlo.
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-5 p-6 lg:min-h-0 lg:overflow-y-auto">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-base font-extrabold text-gray-900 dark:text-gray-50">Personalizar</h3>
            {isEdited && (
              <button
                type="button"
                onClick={() => setStyle(initialStyle)}
                className="text-sm font-semibold text-violet-600 hover:underline focus-visible:outline-2 focus-visible:outline-violet-500 dark:text-violet-300"
              >
                Volver a lo automático
              </button>
            )}
          </div>

          <Field label="Título">
            <input
              aria-label="Título de la imagen"
              className={inputClass}
              value={style.title}
              maxLength={80}
              onChange={(event) => update({ title: event.target.value })}
            />
          </Field>
          <Field label="Frase bajo el título" hint="Déjela vacía si no quiere frase.">
            <input
              aria-label="Frase bajo el título"
              className={inputClass}
              value={style.tagline}
              maxLength={80}
              onChange={(event) => update({ tagline: event.target.value })}
            />
          </Field>
          <Field label="Mensaje del botón de contacto" hint="Se muestra junto a su número de WhatsApp.">
            <input
              aria-label="Mensaje del botón de contacto"
              className={inputClass}
              value={style.cta}
              maxLength={40}
              onChange={(event) => update({ cta: event.target.value })}
            />
          </Field>

          {savingsLabel && (
            <Checkbox
              label={savingsLabel}
              checked={style.showSavings}
              onChange={(event) => update({ showSavings: event.target.checked })}
            />
          )}

          <Field label="Colores">
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Colores de la imagen">
              {Object.entries(PALETTES).map(([key, palette]) => {
                const isSelected = style.palette === key
                return (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => update({ palette: key })}
                    className={`flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-violet-500 ${
                      isSelected
                        ? 'border-violet-400 bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-200'
                        : 'border-gray-200 bg-white text-gray-600 hover:border-violet-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-4 w-4 rounded-full ring-1 ring-black/10"
                      style={{ background: `linear-gradient(135deg, ${palette.swatch[0]} 50%, ${palette.swatch[1]} 50%)` }}
                    />
                    {palette.label}
                  </button>
                )
              })}
            </div>
          </Field>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-gray-100 px-6 py-4 dark:border-violet-500/15">
        {canShare && (
          <Button variant="outline" onClick={handleShare} disabled={state !== 'ready'}>
            <IconMessage />
            Compartir
          </Button>
        )}
        {storageKey && (
          <Button variant="outline" onClick={handleSave} disabled={isSaved}>
            <IconCheck />
            {isSaved ? 'Cambios guardados' : 'Guardar cambios'}
          </Button>
        )}
        <Button onClick={handleDownload} disabled={state !== 'ready'}>
          <IconDownload />
          Descargar imagen
        </Button>
      </div>
    </div>
  )
}

export default AdImageEditor
