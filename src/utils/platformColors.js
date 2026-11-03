import { colorFromString } from './colorFromString'

// Colores de marca reales para las plataformas más conocidas — solo el
// color característico, no el logo/isotipo (eso sí tiene derechos de autor).
// Cualquier plataforma que no esté en esta lista cae al color automático
// de colorFromString, así que agregar una nueva plataforma nunca rompe nada.
const KNOWN_BRAND_COLORS = {
  netflix: { bg: 'bg-[#E50914]', text: 'text-white' },
  'disney+': { bg: 'bg-[#113CCF]', text: 'text-white' },
  disney: { bg: 'bg-[#113CCF]', text: 'text-white' },
  'hbo max': { bg: 'bg-[#6C2EB9]', text: 'text-white' },
  max: { bg: 'bg-[#00174F]', text: 'text-white' },
  'amazon prime video': { bg: 'bg-[#00A8E1]', text: 'text-white' },
  'prime video': { bg: 'bg-[#00A8E1]', text: 'text-white' },
  'star+': { bg: 'bg-[#0A0A0A]', text: 'text-white' },
  vix: { bg: 'bg-[#FF4D1C]', text: 'text-white' },
  'paramount+': { bg: 'bg-[#0064FF]', text: 'text-white' },
  'apple tv+': { bg: 'bg-black', text: 'text-white' },
  crunchyroll: { bg: 'bg-[#F47521]', text: 'text-white' },
  youtube: { bg: 'bg-[#FF0000]', text: 'text-white' },
  spotify: { bg: 'bg-[#1DB954]', text: 'text-white' },
  // Medios de pago de la landing (mismo criterio: solo el color de la marca).
  nequi: { bg: 'bg-[#DA0081]', text: 'text-white' },
  daviplata: { bg: 'bg-[#ED1C27]', text: 'text-white' },
  nu: { bg: 'bg-[#820AD1]', text: 'text-white' },
}

function normalize(name) {
  return name.trim().toLowerCase()
}

export function getPlatformColors(name) {
  return KNOWN_BRAND_COLORS[normalize(name)] ?? colorFromString(name)
}
