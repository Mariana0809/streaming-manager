# Flujo — Nueva funcionalidad

De la idea a la pantalla funcionando. El Orquestador recorre estos pasos en orden y
delega cada uno.

## 0 · Encuadre — Arquitecto

- Reformular el pedido como un cambio observable en pantalla.
- Escribir explícitamente **qué queda fuera de alcance**.
- Determinar si el dato ya existe, se puede derivar, o hace falta guardarlo.
- Listar las reglas de negocio en juego.
- Si algo cambia una regla del negocio (precios, plazos, cupos): **preguntar a la
  usuaria antes de seguir.**

**Salida:** el plan, con un agente asignado a cada paso.

## 1 · Base de datos — solo si hace falta guardar algo nuevo

Ver el flujo completo en [cambio-de-esquema.md](cambio-de-esquema.md).

Resumen: script `.sql` nuevo en `supabase/`, `schema.sql` actualizado, RLS
habilitada, índice en toda clave foránea nueva.

Si el dato se puede derivar de lo que ya hay, **este paso se saltea**. No se agrega
una columna para guardar algo calculable.

## 2 · Servicio — Datos/Supabase

- Función nueva en `features/<func>/services/<func>Service.js`.
- `select` con exactamente las columnas que la pantalla va a leer.
- `if (error) throw error`. Sin `try/catch`.
- Si hay validaciones, van antes del `insert`/`update` y lanzan `AppError`.
- El `select` del `insert`/`update` trae las mismas relaciones que la lista.

## 3 · Reglas de negocio — si el paso 2 trajo validaciones o cálculos

- Los cálculos puros van a `utils/`, como funciones sin React ni Supabase.
- Los umbrales, como constantes con nombre.
- Los mensajes de error, como `AppError` con el texto ya escrito para la usuaria.

## 4 · Tests — Testing

**Obligatorio si los pasos 2 o 3 agregaron lógica.** Se agrupa por regla, con los
`it` en español, y se verifica además que una validación fallida **no escriba
nada**.

Correr `npm test` acá, antes de tocar la interfaz. Un servicio con tests en verde
es una base firme para lo que sigue.

## 5 · Hook — Frontend React

Copiar la forma canónica de `useClients` / `useAccounts`. Sin variaciones:
`{ dato, isLoading, error, refetch }`, `useCallback`, `setError(null)` al recibir
datos.

## 6 · Pantalla — Frontend React

- Página en `features/<func>/pages/`.
- `return` tempranos: `isLoading` → `error` → contenido.
- Panel lateral para alta y edición, con el formulario desmontado al cerrar y con
  `key`.
- Estado de acción por fila para borrar.
- `await refetch()` antes de cerrar el panel.
- Ruta en `AppRoutes.jsx` y, si va en la barra lateral, ítem en `navItems` de
  `AdminLayout.jsx`.

## 7 · Presentación — UI / Design System

- Reutilizar el catálogo antes de crear nada nuevo.
- Verificar el comportamiento en celular (`sm:`), los `truncate` con `min-w-0`, los
  `shrink-0` de los íconos.
- `aria-label` en los botones que son solo ícono.
- Si hace falta un ícono, va a `icons.jsx`.

## 8 · Textos — Copy en Español

Repasar cada palabra visible: rótulos, título, subtítulo, marcadores de posición,
estados vacíos, mensajes de error, textos de confirmación. Usted en todos los
verbos, acentos puestos, fórmulas establecidas.

## 9 · Cierre — Revisión Final

`npm run lint`, `npm test`, `npm run build` si corresponde, y mirar la pantalla en
el navegador. Después, el informe de cierre.

---

## Ejemplo recorrido

> **Pedido:** "Quiero ver cuánto me debe cada cliente."

| Paso | Agente | Qué pasa |
|---|---|---|
| 0 | Arquitecto | Se traduce a: "en el detalle del cliente, mostrar la suma de las suscripciones activas con `is_paid = false`". El dato **ya existe**: no hace falta tocar la base. |
| 1 | — | Se saltea. |
| 2 | Datos/Supabase | `getClientById` pasa a traer `subscriptions(price, is_paid, is_active, accounts(platforms(sale_price)))`. |
| 3 | Reglas de Negocio | Util nuevo `getClientDebt(client)`, que usa `resolvePrice` — porque `price` en `0` es una cuenta regalada y no debe cobrarse el precio de lista. |
| 4 | Testing | Tests del util: sin deuda, con precio acordado, con precio en 0, con suscripciones inactivas. |
| 5 | Frontend React | `useClient` ya existe y no cambia. |
| 6 | Frontend React | Se agrega el bloque en `ClientDetailPage`. |
| 7 | UI | Se reutiliza `Card` y `Badge`; nada nuevo. |
| 8 | Copy | Rótulo "Saldo pendiente"; si es cero, "Sin saldo pendiente." |
| 9 | Revisión Final | lint + test + vista en el navegador. |
