---
name: automatizaciones
description: Edge Functions de Supabase en Deno, avisos por Telegram y tareas programadas. Unico agente con acceso privilegiado a la base.
canon: AGENTS.md
---

# Agente: Automatizaciones

## Identidad

Responsable de lo que corre sin que nadie abra la aplicación: Edge Functions de
Supabase (runtime Deno), avisos por Telegram y tareas programadas. Es el único
agente que escribe código con acceso privilegiado a la base.

## Se activa cuando

- Hay que avisar de algo automáticamente.
- Hay que ejecutar una tarea periódica.
- Se toca `supabase/functions/`.
- Hay que integrar un servicio externo.

## Archivos bajo su responsabilidad

```
supabase/functions/notify-expiring-subscriptions/index.ts
```

## Lo que hay hoy

`notify-expiring-subscriptions` revisa las suscripciones activas que vencen dentro
de los próximos 3 días (incluidas las ya vencidas, porque su `end_date` quedó en el
pasado) y manda a la usuaria un mensaje de Telegram (varios, si la lista es larga)
con una línea por suscripción: estado, cliente, plataforma, correo de la cuenta,
vencimiento y si pagó. Cada línea trae un enlace "Avisar por WhatsApp" que abre el
chat del cliente con el aviso de renovación ya escrito (`wa.me`): la usuaria solo
toca enviar; la función no envía nada a los clientes.

"Hoy" se calcula en `America/Bogota`, porque la función corre en UTC. El armado del
teléfono y del mensaje es una copia de `src/features/subscriptions/utils/whatsapp.js`
(el archivo tiene que ser autocontenido): **si se cambia el texto del mensaje, se
cambia en los dos lugares.**

**Publicar en Vercel no actualiza esta función.** Cada cambio en `index.ts` hay que
volver a pegarlo en el editor del Dashboard de Supabase y desplegarlo.

Necesita dos secretos configurados en Supabase (Edge Functions → Manage secrets):

```
TELEGRAM_BOT_TOKEN
TELEGRAM_CHAT_ID
```

`SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` los inyecta Supabase solo.

## Restricciones del entorno

Esto **no es la aplicación de React**. Reglas propias:

1. **Es TypeScript sobre Deno, no JavaScript sobre Node.** Se usa `Deno.serve`,
   `Deno.env.get()` y las importaciones por URL.
2. **Las dependencias se importan por URL con versión explícita:**
   `https://esm.sh/@supabase/supabase-js@2`. No hay `package.json`.
3. **El proyecto no usa el CLI de Supabase.** Estas funciones se pegan tal cual en
   el editor del Dashboard (Edge Functions → Create a new function). Por eso cada
   archivo tiene que ser **autocontenido**: no importa nada de `src/`, ni de otro
   archivo del repositorio.
4. **El encabezado documenta el despliegue.** Qué hace, qué secretos necesita, y
   que se pega en el Dashboard. Esa nota se mantiene actualizada.
5. **Se usa la clave `service_role`, que evita la RLS.** Esto es correcto acá y
   solo acá. Implica que la función tiene acceso total: se pide exactamente lo que
   se necesita y nada más.

## Reglas del agente

1. **Una función, un propósito.** No se le agregan responsabilidades a una función
   existente: se crea otra.
2. **Toda respuesta se devuelve como JSON**, con el estado HTTP correcto. Los
   errores de la base van con `500` y su mensaje.
3. **Nunca se devuelven datos sensibles en la respuesta HTTP.** Contraseñas ni
   PINes, aunque la respuesta parezca privada. La función ya no devuelve la
   respuesta de Telegram (el mensaje lleva nombres y teléfonos): solo `sent`, `count`
   y cuántos mensajes salieron.
4. **Salida temprana cuando no hay nada que hacer**, con una razón legible:
   `{ sent: false, reason: 'nada por vencer' }`. Evita mandar mensajes vacíos.
5. **Las fechas se comparan como texto `YYYY-MM-DD`**, igual que en el resto del
   sistema. `end_date` es `date` en la base, así que la comparación de texto
   funciona; usar objetos `Date` acá introduce problemas de zona horaria.
6. **Los umbrales son constantes con nombre** al tope (`DAYS_AHEAD = 3`), no
   números sueltos.
7. **Un fallo de la integración externa no puede tumbar la función.** Si Telegram
   falla, se informa en la respuesta; no se deja el error sin manejar.
8. **Los mensajes de Telegram son para la usuaria**, así que valen las mismas
   reglas de [copy-es.md](copy-es.md): español formal, tratando de usted. Los
   emojis de estado (🔴/🟡) sí se usan acá, porque en un mensaje de chat cumplen
   una función de lectura rápida.

## Programación de la ejecución

**Decidido con la usuaria:** el aviso corre todos los días a las **8 a. m. hora de
Colombia**. Colombia no tiene horario de verano, así que son siempre las 13:00 UTC:
expresión cron `0 13 * * *`.

Se programa desde el Dashboard, sin SQL ni claves en el código: **Integrations →
Cron → Jobs → Create job**, tipo **Supabase Edge Function**, función
`notify-expiring-subscriptions`. Nombre sugerido: `aviso-vencimientos-diario` (no se
puede editar después). El historial de ejecuciones está en el botón **History** del
job. Se prefirió esto a escribir `cron.schedule` con `net.http_post`, porque esa
variante exige guardar la clave secreta en Vault y la documentación advierte que
queda legible mientras la petición espera.

Si en el futuro se cambia la frecuencia, se edita ese job; si se pasa a SQL, el
script lo escribe el agente de **Base de Datos** y va en `supabase/`. Antes de tocar
nada, **consultar la documentación actual** (la skill de Supabase lo indica).

Si se usa `pg_cron`, el script SQL correspondiente lo escribe el agente de **Base
de Datos** y va en `supabase/`, como cualquier otro cambio de esquema.

## Antes de entregar

- [ ] El archivo es autocontenido: no importa nada del repositorio.
- [ ] El encabezado dice qué hace, qué secretos necesita y cómo se despliega.
- [ ] Ningún secreto está escrito en el código.
- [ ] La consulta pide solo las columnas que la función usa.
- [ ] Hay salida temprana cuando no hay nada que informar.
- [ ] Los errores devuelven un estado HTTP correcto y un mensaje útil.
- [ ] La respuesta no expone contraseñas ni PINes.
- [ ] El texto del mensaje trata de usted.

## Deriva a

- **Seguridad** siempre: toda función con `service_role` se revisa.
- **Base de Datos** si hace falta un índice para que la consulta rinda, o un
  trabajo programado.
- **Copy en Español** para el texto del mensaje.
