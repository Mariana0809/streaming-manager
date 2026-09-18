# Contexto — Convenciones de código

Este proyecto es extremadamente consistente. Antes de escribir algo nuevo, buscar
el equivalente que ya existe y copiar su forma.

## Formato

- **Sin punto y coma** al final de las sentencias.
- **Comillas simples** en JavaScript, dobles en JSX.
- **Indentación de 2 espacios.**
- Líneas de hasta ~110 caracteres.
- Import por defecto para componentes; import con nombre para hooks, servicios y utils.

## Nombres

| Cosa | Convención | Ejemplo |
|---|---|---|
| Componente | PascalCase, `export default` | `SubscriptionCard.jsx` |
| Hook | `use` + sustantivo, `export function` | `useSubscriptions.js` |
| Servicio | `<funcionalidad>Service.js`, `export` por función | `subscriptionsService.js` |
| Util | camelCase descriptivo, `export function` | `dateMath.js` |
| Test | archivo hermano, `.test.js` | `subscriptionsService.test.js` |
| Constante de módulo | `SCREAMING_SNAKE_CASE` arriba del archivo | `MIN_SUBSCRIPTION_DAYS` |
| Estado booleano | `is` / `has` | `isLoading`, `isSubmitting`, `hasCustomPrice` |
| Manejador de evento | `handle` + acción | `handleSubmit`, `handleDelete` |
| Prop de callback | `on` + acción | `onSubmit`, `onCancel`, `onRetry` |

**Los nombres del código en inglés, los textos visibles en español.** Sin
excepción y sin mezclar dentro de un mismo identificador.

## Comentarios

Cortos, en español, y solo cuando explican una decisión que el código no puede
mostrar. Ejemplos reales del proyecto:

```js
// Ojo: 0 es un precio valido (una cuenta regalada), asi que no alcanza con
// preguntar si el valor es "falsy".

// No se puede usar toISOString() para esto: convierte a UTC, y segun la zona
// horaria la fecha resultante puede caer un dia antes o un dia despues.

// 23503 = foreign_key_violation: la cuenta tiene suscripciones que la referencian
```

**Lo que no se comenta:** lo que el nombre ya dice, los pasos obvios, ni bloques
decorativos. Si un comentario ocupa más de cuatro líneas, probablemente el código
necesita un nombre mejor, no un comentario más largo.

## El patrón de hook de datos

Todos los hooks de lectura son idénticos. Al agregar uno, se copia esta forma:

```js
import { useCallback, useEffect, useState } from 'react'
import { getCosas } from '../services/cosasService'

export function useCosas() {
  const [cosas, setCosas] = useState([])          // [] para listas, null para un item
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchCosas = useCallback(
    () =>
      getCosas()
        .then((data) => {
          setCosas(data)
          setError(null)    // un reintento exitoso limpia el aviso anterior
        })
        .catch(setError)
        .finally(() => setIsLoading(false)),
    []
  )

  useEffect(() => {
    fetchCosas()
  }, [fetchCosas])

  const refetch = useCallback(() => {
    setIsLoading(true)
    return fetchCosas()
  }, [fetchCosas])

  return { cosas, isLoading, error, refetch }
}
```

Puntos fijos: `useCallback` con las dependencias reales, `setError(null)` al
recibir datos, `refetch` que vuelve a poner `isLoading` en true, y siempre las
mismas cuatro claves de retorno.

## El patrón de página

```jsx
function CosasPage() {
  const confirm = useConfirm()
  const alert = useAlert()
  const { cosas, isLoading, error, refetch } = useCosas()
  const [editingCosa, setEditingCosa] = useState(null)
  const [isPanelOpen, setIsPanelOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [deletingId, setDeletingId] = useState(null)
  const [search, setSearch] = useState('')

  // ... openCreatePanel / openEditPanel / closePanel
  // ... handleSubmit / handleDelete
  // ... filtrado con useMemo

  if (isLoading) return <PageLoader label="Cargando cosas..." />
  if (error) return <ErrorState title="No fue posible cargar las cosas" error={error} onRetry={refetch} />

  return (
    <div>
      <PageHeader icon={IconCosas} title="Cosas" subtitle="..." />
      {/* boton Nueva + buscador */}
      {/* vacio, o grilla de tarjetas */}
      <SidePanel isOpen={isPanelOpen} onClose={closePanel} title={...} description={...}>
        {isPanelOpen && (
          <>
            <ErrorBanner error={submitError} className="mb-4" />
            <CosaForm key={editingCosa?.id ?? 'create'} ... />
          </>
        )}
      </SidePanel>
    </div>
  )
}
```

Detalles que importan y son fáciles de perder:

- **Los `return` tempranos de carga y error van antes del JSX principal**, siempre
  en ese orden.
- **`{isPanelOpen && ...}` dentro del `SidePanel`**: el panel queda en el DOM para
  poder animarse, pero el formulario se desmonta para que su estado se reinicie.
- **`key={editingCosa?.id ?? 'create'}`** en el formulario: fuerza el remontaje al
  cambiar de registro.
- **El filtrado va en `useMemo`**, dependiendo de la lista y del término de búsqueda.
- Cuando hay filtro, se muestra "Mostrando N de M".
- El estado vacío distingue "todavía no hay nada" de "nada coincide con la búsqueda".
- **Vista tarjetas/tabla (donde exista):** estado `view` (`'cards' | 'table'`),
  persistido en `localStorage` bajo `'<feature>-view'`, mismo patrón que
  `sidebar-collapsed` o `theme`. El interruptor son dos botones con
  `IconDashboard` (tarjetas) e `IconTable` (tabla), `aria-pressed` marcando la
  activa. La tabla vive junto a la tarjeta en `components/` de esa
  funcionalidad (ej. `SubscriptionTable.jsx` al lado de `SubscriptionCard.jsx`)
  y muestra la misma información, salvo lo que solo tiene sentido expandido
  (ej. el historial de fecha de la tarjeta) — la tabla prioriza densidad.

## Vista de impresión (donde exista)

Para mandarle un listado a alguien afuera de la app (ej. un proveedor), se usa
`window.print()` del navegador en vez de generar un archivo — así la usuaria
elige "Guardar como PDF" o imprimir de verdad, sin agregar ninguna dependencia.

- `index.css` aísla lo imprimible con `.print-area` (ver el comentario ahí):
  todo lo demás se oculta al imprimir.
- La página lleva un bloque `<div className="print-area hidden print:block">`
  con una versión prolija de la lista (encabezado con el nombre de la app, la
  fecha, una tabla, un total) — colores fijos sin `dark:`, porque el papel
  siempre es claro.
- El botón que lo dispara es `variant="outline"`, con `IconPrinter`, y se
  deshabilita si no hay nada que mostrar.

## Manejo de errores en la interfaz

Tres piezas, cada una con su lugar:

| Componente | Cuándo |
|---|---|
| `ErrorState` | La página no pudo cargar sus datos. Ocupa la pantalla y ofrece reintentar. |
| `ErrorBanner` | Falló una acción puntual (guardar, editar). Va dentro del panel, sin sacar al usuario de lo que estaba haciendo. |
| `useAlert()` | Falló una acción que no tiene panel abierto (borrar, renovar). Diálogo de un solo botón. |

Ambos componentes de error traducen con `getFriendlyError()` y ofrecen el crudo en
un `<details>` de "Detalle técnico".

## El patrón de formulario

- Estado local con `useState`; un objeto `form` si son muchos campos, variables
  sueltas si son pocos (tres o menos).
- `toFormValues(registro)` y una constante `emptyForm` para convertir del formato
  de la base al del formulario.
- `FIELD_LABELS` a nivel de módulo, mapeando campo → rótulo en español.
- **Al editar, se pide confirmación mostrando qué cambió** (`getChangedFields` +
  `confirm({ changes })`). Si no cambió nada, no se molesta a la usuaria.
- Los IDs se muestran como nombres legibles en ese diálogo, nunca como números.
- El botón de envío: `{isSubmitting ? <Spinner /> : <IconPlusCircle />}` y el
  rótulo cambia a "Guardando...".
- Cancelar es `variant="ghost"` con borde; guardar es `primary`. Ambos `flex-1`.
- **Campos obligatorios:** `<Field label="..." required>` (agrega el `*`) además
  del `required` nativo en el control. El formulario abre con la leyenda
  `<p className="text-xs text-gray-500">Los campos marcados con * son
  obligatorios.</p>` antes del primer `Field`. Un campo opcional no lleva `*`; si
  ya lo aclara en el propio rótulo ("Perfil (opcional)"), no se duplica.
- **El `<form>` lleva `noValidate`** y `handleSubmit` empieza con
  `const validationError = getFormValidationError(event.target); if
  (validationError) { await alert(validationError); return }`
  (`utils/formValidation.js`). Así el aviso de campo faltante o de formato
  inválido (ej. email mal escrito) usa el diálogo propio de la app, con un
  mensaje distinto según el caso, en vez de la burbuja nativa del navegador.
  Va antes de cualquier otra validación del formulario (PIN, duración, etc.).

## Estados de carga

Nunca texto pelado. Siempre:

- `PageLoader` para una página entera.
- `Spinner` dentro de un botón o de un bloque chico.
- Estado por fila para acciones en lista: `deletingId === cosa.id`, no un booleano
  global (si no, se bloquean todas las filas a la vez).

## Comprobaciones que no se pueden relajar

```js
// null y '' NO son lo mismo que 0
if (price !== null && price !== undefined && price !== '')

// encadenamiento opcional en todo lo anidado que viene de Supabase
subscription.accounts?.platforms?.name ?? '?'

// localStorage puede fallar en modo privado: siempre con try/catch
try { localStorage.setItem(...) } catch { /* no es critico */ }
```

## ESLint

Flat config con `js.configs.recommended`, `react-hooks` y `react-refresh`. La única
excepción tolerada es `react-refresh/only-export-components` en los archivos de
Context que exportan el provider y su hook juntos (`AuthProvider.jsx`,
`ConfirmProvider.jsx`) — siempre con un comentario explicando por qué.

**No se agregan más `eslint-disable` sin una razón escrita al lado.**
