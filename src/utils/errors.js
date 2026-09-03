// Error de regla de negocio nuestra (cupo lleno, PIN inválido, etc.).
// Su mensaje ya está escrito para el usuario, así que se muestra tal cual.
export class AppError extends Error {
  constructor(message) {
    super(message)
    this.name = 'AppError'
    this.isFriendly = true
  }
}

const GENERIC = 'Ocurrió un error. Intente nuevamente en unos momentos.'

const OFFLINE = 'No hay conexión a internet. Verifique su conexión e intente nuevamente.'

const NO_SERVER =
  'No fue posible conectar con el servidor. Puede tratarse de un problema momentáneo de conexión: espere unos segundos e intente nuevamente.'

// Códigos de PostgREST y de Postgres que sí sabemos explicar.
const BY_CODE = {
  PGRST301: 'La sesión expiró. Cierre sesión e ingrese nuevamente.',
  PGRST116: 'No se encontró el registro. Es posible que haya sido eliminado.',
  PGRST204: 'Los datos enviados no coinciden con lo que espera el servidor.',
  '42501': 'No cuenta con permisos para realizar esta acción.',
  '23502': 'Faltan datos obligatorios.',
  '23503': 'El registro está vinculado a otros datos, por lo que no puede eliminarse.',
  '23505': 'Ya existe un registro con esos datos.',
  '23514': 'Alguno de los datos no cumple las reglas del sistema.',
  '22P02': 'Alguno de los valores tiene un formato inválido.',
  '57014': 'La consulta demoró demasiado. Intente nuevamente.',
}

const BY_STATUS = {
  401: 'La sesión expiró. Cierre sesión e ingrese nuevamente.',
  403: 'No cuenta con permisos para realizar esta acción.',
  404: 'No se encontró la información solicitada.',
  409: 'Ya existe un registro con esos datos.',
  413: 'El archivo es demasiado grande.',
  429: 'Se realizaron demasiadas solicitudes seguidas. Espere un momento e intente nuevamente.',
  500: 'El servidor presentó un problema. Intente nuevamente en unos momentos.',
  502: 'El servidor no está respondiendo. Intente nuevamente en unos momentos.',
  503: 'El servicio no está disponible en este momento. Intente nuevamente más tarde.',
  504: 'El servidor demoró demasiado en responder. Intente nuevamente.',
}

// supabase-js no distingue "no hay red" de otros fallos: llega como un
// TypeError de fetch, con el texto variando según el navegador.
function isNetworkError(error) {
  const message = String(error?.message ?? '')
  return /failed to fetch|networkerror|load failed|fetch failed|network request failed/i.test(message)
}

// Traduce cualquier error (Supabase, red o nuestro) a una frase entendible.
export function getFriendlyError(error) {
  if (!error) return GENERIC
  if (error.isFriendly) return error.message

  if (isNetworkError(error)) {
    return typeof navigator !== 'undefined' && navigator.onLine === false ? OFFLINE : NO_SERVER
  }

  if (error.code && BY_CODE[error.code]) return BY_CODE[error.code]

  const status = error.status ?? error.statusCode
  if (status && BY_STATUS[status]) return BY_STATUS[status]

  return GENERIC
}

// El texto crudo de la librería, para el bloque "Detalle técnico".
// Devuelve null cuando no aportaría nada más que el mensaje amigable.
export function getErrorDetail(error) {
  if (!error || error.isFriendly) return null

  const parts = [error.code, error.message, error.details, error.hint].filter(Boolean)
  return parts.length > 0 ? parts.join(' — ') : null
}
