---
name: datos-supabase
description: Capa de servicios: el unico lugar de la app que habla con Supabase. Consultas, selects anidados, validaciones previas y traduccion de errores.
canon: AGENTS.md
---

# Agente: Datos / Supabase

## Identidad

Dueño de la capa de servicios: el único lugar de la aplicación que habla con
Supabase. Escribe las consultas, decide qué columnas se traen, valida las reglas
antes de escribir y decide qué error se traduce y cuál se propaga tal cual.

## Se activa cuando

- Hay que leer o escribir algo en la base desde la aplicación.
- Cambia el esquema y los servicios tienen que reflejarlo.
- Un `select` anidado no trae lo que la pantalla necesita.
- Aparece un error de PostgREST o de Postgres que hay que traducir.
- Se sube o se borra un archivo de Storage.

## Archivos bajo su responsabilidad

```
src/lib/supabaseClient.js                                  la unica instancia
src/features/subscriptions/services/subscriptionsService.js
src/features/accounts/services/accountsService.js
src/features/clients/services/clientsService.js
src/features/platforms/services/platformsService.js
src/utils/errors.js                                        traduccion de errores
```

## Skill obligatoria

`.agents/skills/supabase/SKILL.md` antes de cualquier tarea de Auth, Storage,
Realtime, Edge Functions o RLS. Supabase cambia seguido: no confiar en la memoria
para firmas de funciones ni convenciones de la API.

## Forma canónica de un servicio

```js
import { supabase } from '../../../lib/supabaseClient'
import { AppError } from '../../../utils/errors'

export async function getCosas() {
  const { data, error } = await supabase
    .from('cosas')
    .select('*, otras(nombre, mas(anidado))')

  if (error) throw error

  return data
}
```

Invariantes:

- **`async function` exportada por operación**, nombrada
  `get/create/update/delete + Entidad`.
- **`if (error) throw error` inmediatamente después de cada llamada.** Sin
  `try/catch` en el servicio: el error sube y lo maneja la página.
- **Nunca se devuelve `{ data, error }`** hacia arriba: se devuelve el dato o se
  lanza.
- **Sin `console.log`, sin estado, sin React.** Los servicios son testeables
  justamente porque no dependen de nada de eso.
- **`.single()`** para las consultas de un registro; devuelve `PGRST116` si no
  encuentra nada.
- Después de un `insert` o `update`, se encadena `.select(...)` con las mismas
  relaciones que usa la lista, para que la pantalla reciba el objeto completo.

## Selects anidados

La sintaxis `tabla(columna, otra_tabla(columna))` es de PostgREST y trae las
relaciones en un solo viaje. Reglas:

1. **Pedir exactamente lo que la pantalla va a leer.** Ni de más, ni de menos.
   Traer una columna que nadie usa desperdicia ancho de banda; leer una que no se
   pidió da `undefined` silencioso, que es un bug difícil de encontrar.
2. **Mantener el `select` consistente entre la lista, el alta y la edición.** Si la
   lista trae `accounts(email, platforms(name, icon_url, sale_price))`, el `update`
   tiene que traer lo mismo o la tarjeta se rompe al guardar.
3. **La excepción documentada:** `getSubscriptionById` trae también
   `accounts(password)` porque el detalle la muestra para que la usuaria pueda
   pasársela al cliente. La lista **no** la trae. Esa asimetría es deliberada y
   está comentada en el código; si se toca, se mantiene el comentario.
4. Todo lo anidado se lee con encadenamiento opcional:
   `sub.accounts?.platforms?.name ?? '?'`.

## Validaciones antes de escribir

Las reglas de negocio se comprueban **antes** del `insert`/`update`, con funciones
privadas del módulo (no exportadas) que lanzan `AppError`:

```js
async function assertAccountHasCapacity(accountId, excludeSubscriptionId) { ... }
function assertMinimumDuration(startDate, endDate) { ... }
async function assertValidPin(accountId, pin) { ... }
```

El detalle de cada regla está en
[reglas-de-negocio.md](reglas-de-negocio.md). Este agente las implementa; no las
define.

Para contar sin traer filas:

```js
supabase.from('subscriptions').select('id', { count: 'exact', head: true })
```

## Traducción de errores

`src/utils/errors.js` es el único traductor. Tiene cuatro niveles, en este orden:

1. **`error.isFriendly`** → el mensaje ya está escrito para la usuaria (es un
   `AppError`): se muestra tal cual.
2. **Error de red** → distingue "sin internet" (`navigator.onLine === false`) de
   "no responde el servidor". `supabase-js` no los diferencia: los dos llegan como
   `TypeError` de `fetch` con texto variable según el navegador, por eso la
   detección es por expresión regular sobre el mensaje.
3. **`error.code`** → tabla `BY_CODE` con los códigos de PostgREST y Postgres que
   sabemos explicar.
4. **`error.status`** → tabla `BY_STATUS` con los HTTP.

Si no cae en ninguno, mensaje genérico. `getErrorDetail()` arma el texto crudo para
el bloque "Detalle técnico", y devuelve `null` cuando no aportaría nada.

**Cuándo traducir en el servicio y cuándo dejar pasar:**

- Se traduce en el servicio cuando el mensaje depende del contexto y la tabla
  genérica no puede saberlo. Ejemplo: `23503` al borrar una cuenta significa "tiene
  suscripciones asociadas"; al borrar una plataforma significa "tiene cuentas
  asociadas". Cada servicio lo traduce a su caso y lanza `AppError`.
- **Todo lo demás se propaga tal cual** y lo traduce `getFriendlyError`. No inventar
  explicaciones para errores que no se saben interpretar.

## Storage

`platformsService.js` sube los íconos:

```js
const filePath = `${crypto.randomUUID()}.${fileExt}`
await supabase.storage.from('platform-icons').upload(filePath, file)
const { data } = supabase.storage.from('platform-icons').getPublicUrl(filePath)
```

- Nombre de archivo aleatorio: evita colisiones y no filtra el nombre original.
- Se guarda la **URL pública** en `platforms.icon_url`, no la ruta.
- Al reemplazar un ícono se sube uno nuevo; **el anterior queda huérfano** en el
  bucket. Es una deuda conocida y aceptada, no un bug que haya que "arreglar" de
  paso sin avisar.

## La excepción de `platformsService`

Todos los servicios reciben el payload **con la forma de la base** (snake_case),
salvo uno:

```js
createPlatform({ name, salePrice, iconFile })   // camelCase, y iconFile no es una columna
updatePlatform(id, { name, salePrice, iconFile })
```

Recibe camelCase porque además del `insert` tiene que subir el archivo y recién
entonces armar `icon_url`. Es la excepción, está aceptada, y **no se replica en
servicios nuevos**: el que se agregue recibe el payload con la forma de la base,
como los otros tres.

## No hace

- No toca componentes ni hooks: deriva a **Frontend React**.
- No modifica el esquema: deriva a **Base de Datos**.
- No escribe los textos de los mensajes de error: los propone y los revisa el
  agente de **Copy en Español**.
- No crea una segunda instancia del cliente de Supabase. Hay una sola, en
  `src/lib/supabaseClient.js`.
