import { useState } from 'react'
import Modal from '../../../components/Modal'
import AdImageEditor from '../../adImages/components/AdImageEditor'
import {
  DEFAULT_CATALOG_TAGLINE,
  DEFAULT_CATALOG_TITLE,
  buildPlatformTagline,
} from '../../adImages/utils/adLayout'
import { DEFAULT_CTA, drawCatalogImage, drawPlatformImage } from '../../adImages/utils/drawAds'

const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER

// Imagen publicitaria de UNA plataforma. `platform` es null con la ventana cerrada.
export function PlatformImagePanel({ platform, onClose }) {
  // Al cerrarse se sigue mostrando la última mientras la ventana se desvanece.
  const [shown, setShown] = useState(platform)
  if (platform && platform !== shown) setShown(platform)

  return (
    <Modal
      isOpen={Boolean(platform)}
      onClose={onClose}
      title="Imagen promocional de la plataforma"
      description="Para anunciar solo esta plataforma. Se arma con su precio de hoy y puede cambiarla."
    >
      {shown && (
        <AdImageEditor
          key={shown.id}
          storageKey={`plataforma-${shown.id}`}
          initialStyle={{
            title: shown.name,
            tagline: buildPlatformTagline(shown),
            cta: DEFAULT_CTA,
            showSavings: false,
            palette: 'violet',
          }}
          dataKey={`${shown.sale_price}|${shown.icon_url}|${shown.description}`}
          draw={({ canvas, formatKey, style }) =>
            drawPlatformImage(canvas, { formatKey, platform: shown, phone: WHATSAPP_NUMBER, style })
          }
          fileKind="plataforma"
          fallbackName={shown.name}
          previewLabel={`Vista previa de la imagen de ${shown.name}`}
        />
      )}
    </Modal>
  )
}

// Imagen promocional con todas las plataformas que se ofrecen, con su precio.
// `platforms`: las del catálogo (ya sin las que están fuera de él).
export function CatalogImagePanel({ isOpen, platforms, onClose }) {
  // Se arma con las plataformas del momento en que se abre, así no cambia mientras se edita.
  const [snapshot, setSnapshot] = useState(null)
  const [wasOpen, setWasOpen] = useState(false)
  if (isOpen !== wasOpen) {
    setWasOpen(isOpen)
    if (isOpen) setSnapshot(platforms)
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Imagen promocional de todas las plataformas"
      description="Anuncia todas las plataformas disponibles, con su precio, en una sola imagen. Ideal para publicar cada semana."
    >
      {snapshot && snapshot.length > 0 && (
        <AdImageEditor
          storageKey="promocion-catalogo"
          initialStyle={{
            title: DEFAULT_CATALOG_TITLE,
            tagline: DEFAULT_CATALOG_TAGLINE,
            cta: DEFAULT_CTA,
            showSavings: false,
            palette: 'violet',
          }}
          dataKey={snapshot.map((p) => `${p.id}:${p.sale_price}:${p.icon_url}`).join(',')}
          draw={({ canvas, formatKey, style }) =>
            drawCatalogImage(canvas, { formatKey, platforms: snapshot, phone: WHATSAPP_NUMBER, style })
          }
          fileKind="promocion"
          fallbackName="promocion"
          previewLabel="Vista previa de la imagen promocional"
        />
      )}
    </Modal>
  )
}
