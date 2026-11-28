import { useState } from 'react'
import Modal from '../../../components/Modal'
import AdImageEditor from '../../adImages/components/AdImageEditor'
import { buildDefaultTagline } from '../../adImages/utils/adLayout'
import { DEFAULT_CTA, drawComboImage } from '../../adImages/utils/drawAds'

const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER

// Lo que se puede cambiar en la imagen de un combo; todo parte del valor automático.
function buildInitialStyle(offer) {
  return {
    title: offer.name,
    tagline: buildDefaultTagline(offer.platforms.length),
    cta: DEFAULT_CTA,
    showSavings: true,
    palette: 'violet',
  }
}

// Ventana con la imagen publicitaria de un combo: vista previa y opciones lado a lado.
// `offer`: { id, name, price, sumSale, platforms } o null (cerrado).
function ComboImagePanel({ offer, onClose }) {
  // Al cerrarse se sigue mostrando el último combo mientras la ventana se desvanece.
  const [shown, setShown] = useState(offer)
  if (offer && offer !== shown) setShown(offer)

  return (
    <Modal
      isOpen={Boolean(offer)}
      onClose={onClose}
      title="Imagen promocional del combo"
      description="Lista para publicar o enviar por WhatsApp. Se arma con los precios de hoy y puede cambiarla."
    >
      {shown && (
        <AdImageEditor
          key={shown.id}
          storageKey={`combo-${shown.id}`}
          initialStyle={buildInitialStyle(shown)}
          dataKey={`${shown.price}|${shown.sumSale}|${shown.platforms.map((p) => `${p.id}:${p.icon_url}`).join(',')}`}
          draw={({ canvas, formatKey, style }) =>
            drawComboImage(canvas, {
              formatKey,
              name: shown.name,
              price: Number(shown.price),
              sumSale: shown.sumSale,
              platforms: shown.platforms,
              phone: WHATSAPP_NUMBER,
              style,
            })
          }
          fileKind="combo"
          fallbackName={shown.name}
          previewLabel={`Vista previa de la imagen de ${shown.name}`}
          savingsLabel="Mostrar cuánto ahorra el cliente"
        />
      )}
    </Modal>
  )
}

export default ComboImagePanel
