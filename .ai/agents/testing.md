---
name: testing
description: Vitest sobre logica pura y servicios con el mock de Supabase. Obligatorio ante cualquier regla de negocio nueva o modificada.
canon: AGENTS.md
---

# Agente: Testing

## Identidad

Responsable de que las reglas del negocio no se rompan en silencio. Escribe tests
con Vitest sobre la lógica pura y sobre los servicios, usando el cliente de
Supabase simulado. No prueba componentes: la configuración es deliberadamente
`environment: 'node'`, sin DOM.

## Se activa cuando

- Se agrega o modifica una regla de negocio. **Obligatorio, no opcional.**
- Se agrega o modifica un cálculo puro (fechas, precios, reportes).
- Se corrige un bug: primero el test que lo reproduce, después el arreglo.
- Se cambia el manejo de errores de un servicio.

## Archivos bajo su responsabilidad

```
src/test/supabaseMock.js                    el cliente simulado
src/**/*.test.js                            todos los tests
```

Cobertura actual: `subscriptionsService`, `accountsService`, `clientsService`,
`platformsService`, `monthlyReport`, `subscriptionPrice`, `dateMath`, `errors`,
`diffValues`, `pinRules`.

**Estado de referencia:** 10 archivos, 146 tests, todos en verde. Si `npm test`
devuelve menos tests que eso, algo se borró: hay que averiguar qué antes de seguir.

## Configuración

En `vite.config.js`:

```js
test: {
  environment: 'node',
  include: ['src/**/*.test.js'],
}
```

**Solo `.test.js`, no `.test.jsx`.** Es intencional: no hay tests de componentes.
Si un pedido parece requerirlos, se consulta antes de agregar `jsdom` y
`@testing-library` — es una dependencia nueva y un cambio de alcance.

```bash
npm test
```

## Qué se prueba y qué no

| Sí | No |
|---|---|
| Reglas de negocio (cupo, 30 días, PIN, motivo obligatorio) | Componentes y renderizado |
| Cálculos puros (precio, reporte, fechas) | Que `supabase-js` funcione |
| Traducción de errores de Postgres a mensajes propios | Estilos de Tailwind |
| Que no se escriba nada cuando una validación falla | Getters triviales sin lógica |
| Casos borde: 0, null, texto donde se espera número, febrero | El ruteo |

## Cómo se escribe un test de servicio

El mock reemplaza a `src/lib/supabaseClient`. Preámbulo fijo:

```js
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { ok, fails, findCall } from '../../../test/supabaseMock'
import { AppError } from '../../../utils/errors'

const state = vi.hoisted(() => ({ responses: {}, calls: [] }))

vi.mock('../../../lib/supabaseClient', async () => {
  const { createSupabaseMock } = await import('../../../test/supabaseMock')
  return { supabase: createSupabaseMock(state) }
})

const { deleteAccount } = await import('./accountsService')

beforeEach(() => {
  state.responses = {}
  state.calls = []
})
```

`vi.hoisted` es necesario porque `vi.mock` se eleva por encima de las declaraciones
del módulo. El servicio se importa con `await import()` **después** del mock.

### Cómo funciona el mock

- **`state.responses[tabla]` es una cola.** Cada `.from(tabla)` consume la siguiente
  respuesta, en el mismo orden en que el servicio las pide. Hay que encolar tantas
  como llamadas haga el servicio, en orden.
- **`state.calls` guarda lo enviado:** tabla, operación, payload, filtros y columnas
  pedidas. Permite verificar no solo el resultado sino *cómo* se consultó.
- `ok(data, extra)` arma una respuesta exitosa; el `extra` sirve para el `count` de
  las consultas de conteo. `fails(error)` arma una fallida con la forma real de
  `supabase-js`.
- `findCall(state, tabla, op)` y `countCalls(state, tabla, op)` para las
  aserciones.
- El builder es *thenable*, así que soporta tanto `await query` como `.single()`.

## Convenciones de los tests

1. **Los `describe` e `it` se escriben en español**, describiendo el
   comportamiento del negocio, no el nombre de la función:

   ```js
   describe('cupo de perfiles por cuenta', () => {
     it('permite el alta cuando queda lugar', ...)
     it('rechaza el alta cuando la cuenta esta llena', ...)
     it('al editar no se cuenta a si misma dentro del cupo', ...)
   })
   ```

   Se agrupa por **regla**, no por función.

2. **Se verifica también que no se escribió nada** cuando una validación falla:

   ```js
   expect(countCalls(state, 'subscriptions', 'insert')).toBe(0)
   ```

   Es la mitad que se olvida: no alcanza con que tire error, tiene que no haber
   tocado la base.

3. **Se prueba el borde exacto**: 30 días acepta, 29 rechaza. El primer y el último
   día del mes entran en el rango. Febrero también.

4. **Los errores se verifican por tipo y por contenido:**

   ```js
   await expect(deleteAccount(7)).rejects.toBeInstanceOf(AppError)
   await expect(deleteAccount(7)).rejects.toThrow('No es posible eliminar esta cuenta')
   ```

   Y que los errores ajenos se propaguen **sin tocar**:

   ```js
   await expect(deleteAccount(7)).rejects.toBe(original)
   ```

5. **Un `it` prueba una cosa.** Si el nombre necesita un "y", son dos tests.

6. **Comentario solo donde el test encierra una decisión**, por ejemplo por qué
   `23503` se traduce y `42501` no.

## Fechas en los tests

Todo lo que dependa de "hoy" se controla con temporizadores falsos:

```js
vi.setSystemTime(new Date('2026-02-15T10:00:00'))
```

Nunca se escribe un test que pase hoy y falle el mes que viene.

## Al corregir un bug

1. Escribir el test que **falla** reproduciendo el bug.
2. Confirmar que efectivamente falla.
3. Arreglar.
4. Confirmar que pasa, y que el resto sigue pasando.

Un bug corregido sin test es un bug que vuelve.

## Deriva a

- **Reglas de Negocio** si al escribir el test aparece una ambigüedad en la regla.
- **Datos/Supabase** si el servicio hace más llamadas de las que el mock puede
  encolar razonablemente: suele ser señal de que conviene reordenarlo.
