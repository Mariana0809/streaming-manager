# Contexto — Modelo de dominio

Fuente de verdad: `supabase/schema.sql`. Este documento explica **por qué** el
esquema es así, que es lo que el SQL no dice.

## Entidades y relaciones

```
providers 1 --- N accounts N --- 1 platforms
                      accounts 1 --- N subscriptions N --- 1 clients
                                       |
                                       +-- N subscription_date_changes
                                       +-- N subscription_payments
```

| Tabla | Qué representa |
|---|---|
| `platforms` | El servicio: Netflix, Disney+. Define el **precio de lista**. |
| `accounts` | Una cuenta concreta comprada a un proveedor. Define el **costo** y el **cupo**. |
| `providers` | A quién se le compra cada cuenta. `accounts.provider_id` es opcional; el costo sigue en la cuenta. No se elimina si tiene cuentas. |
| `clients` | La persona a la que se le revende. |
| `subscriptions` | Un cliente ocupando un perfil de una cuenta, por un período. |
| `subscription_date_changes` | Bitácora: toda modificación del vencimiento, con su motivo. |
| `subscription_payments` | Cada cobro registrado. Es la fuente de los ingresos del reporte. |

Todas las claves primarias son `bigint generated always as identity`. Todos los
importes son `numeric(10,2)`. Todas las fechas de negocio son `date`; las de
sistema, `timestamptz`.

## Las tres decisiones que hay que entender

### 1. El precio de venta vive en la plataforma, el costo en la cuenta

El precio que se le cobra al cliente es **el mismo para todos** los que usan ese
servicio, así que vive en `platforms.sale_price`. Lo que varía de cuenta en cuenta
es lo que cobra el proveedor por perfil, así que `accounts.cost_price` vive en la cuenta.

Migró desde `accounts` en `precio-por-plataforma.sql`.

### 2. `subscriptions.price` en `null` no es lo mismo que en `0`

`subscriptions.price` es la **excepción**: el precio acordado con un cliente
puntual.

- `null` → ese cliente paga el precio de lista de la plataforma.
- `0` → cuenta regalada. Es un precio válido y deliberado.

Por eso **nunca** se puede resolver el precio con una comprobación de valor falsy
(`price || listPrice`), porque `0` es falsy y se convertiría en el precio de lista.
La resolución correcta está en `subscriptionPrice.js`:

```js
resolvePrice(price, listPrice)      // null/undefined/'' -> lista; 0 -> 0
getSubscriptionPrice(subscription)  // sobre el objeto con la plataforma anidada
hasCustomPrice(subscription)        // para senalarlo en pantalla
```

### 3. El PIN es del perfil, no de la cuenta

Cada cliente tiene su propio perfil dentro de la cuenta compartida, con su propio
PIN. Por eso `subscriptions.pin`, no `accounts.pin`. Migró en `pin-por-perfil.sql`.

El largo válido depende de la plataforma: **Amazon Prime Video usa 5 dígitos, el
resto 4** (`utils/pinRules.js`). El PIN es opcional; vacío siempre es válido.

## Reglas de negocio vigentes

Todas se validan en `subscriptionsService.js`. El formulario las repite para dar
respuesta inmediata, pero el servicio es la única barrera confiable.

| Regla | Detalle | Dónde |
|---|---|---|
| **Cupo de perfiles** | Cada cuenta tiene **de 1 a 5 perfiles** (`PROFILE_OPTIONS`, y la restricción `accounts_max_profiles_check` en la base). El proveedor entrega los perfiles de a uno: si el siguiente cae en la misma cuenta, se sube su `max_profiles`; si cae en otra, se crea una cuenta nueva con 1 perfil. **`cost_price` es el costo de UN perfil** (el proveedor cobra por perfil): no se divide ni se suma al subir el cupo, y la cuenta entera cuesta `cost_price × max_profiles`. `/ofertas` usa `cost_price` como costo de un perfil. Una cuenta no puede tener más suscripciones *activas* que su `max_profiles`. Al editar, la propia suscripción no se cuenta. | `assertAccountHasCapacity` |
| **Duración mínima** | Una suscripción dura **al menos 30 días** desde su inicio. Puede extenderse, nunca acortarse por debajo de 30. | `assertMinimumDuration` |
| **PIN válido** | Numérico, del largo que exige la plataforma de la cuenta. Vacío es válido. | `assertValidPin` |
| **Motivo obligatorio** | Si cambia `end_date`, hay que indicar por qué. Queda en `subscription_date_changes`. | `updateSubscription` |
| **Renovación rápida** | Suma 30 días **al vencimiento anterior**, no a hoy. Marca como pagada y registra el pago con el precio que corresponda. | `renewSubscription` |
| **Pago al crear** | Si se crea ya marcada como pagada, ese primer pago también se registra. | `createSubscription` |
| **Cuenta sin uso se desactiva sola** | Al eliminar una suscripción, si esa era la única que usaba la cuenta, la cuenta pasa a `is_active: false`. No revisa suscripciones inactivas ni vencidas, solo cuenta si quedan filas. Se reactiva a mano. | `deactivateAccountIfUnused` |

### Por qué la renovación suma sobre el vencimiento anterior

Aunque la suscripción esté vencida hace días, el cliente pudo haber seguido usando
la cuenta en ese tiempo. Renovar desde hoy le regalaría esos días. Se extiende
desde donde terminaba.

## Cómo se calcula el reporte del mes

En `features/dashboard/utils/monthlyReport.js`:

- **Ingresos** = suma de `subscription_payments.amount` con `paid_at` dentro del
  mes calendario actual.
- **Costo** = suma, por cada pago, de `cost_price` de la cuenta de esa suscripción (el
  proveedor cobra por perfil, y cada pago es de un perfil).
- **Ganancia** = ingresos − costo, o sea, por pago: precio cobrado − costo de ese perfil.
  Puede dar negativo (cuenta regalada o vendida bajo el costo). Es lo que muestra el
  reporte como cifra principal; los ingresos y el costo son contexto.
- **Ganancia por plataforma** y **por mes** = la ganancia de cada pago, agrupada y
  ordenada (plataformas de mayor a menor). Los pagos sin plataforma asociada caen en
  `"Sin plataforma"`.

Ya no hay costo "estimado": solo se descuenta el costo de los perfiles que realmente
se cobraron en el período (`getPaymentCost` / `getPaymentProfit`).

## Aritmética de fechas

Todo se maneja como texto `YYYY-MM-DD` (`utils/dateMath.js`), nunca como objeto
`Date` en la base.

**Nunca usar `toISOString()` para derivar una fecha local.** Convierte a UTC, y
según la zona horaria la fecha resultante cae un día antes o un día después. Para
eso está `toDateString()`, que arma el texto con el día local.

| Función | Qué devuelve |
|---|---|
| `daysUntil(fecha)` | Días desde hoy hasta esa fecha; negativo si ya pasó. |
| `daysBetween(inicio, fin)` | Días entre dos fechas. |
| `addDays(fecha, n)` | La fecha corrida n días (n puede ser negativo). |
| `toDateString(date)` | Un `Date` como `YYYY-MM-DD`, en día local. |
| `getMonthRange(ref?)` | Primer y último día del mes de esa fecha. |
| `formatDaysUntil(dias)` | "Vence en 5d" / "Vence hoy" / "Vencida hace 3d". |
| `daysUntilVariant(dias)` | `danger` si venció, `warning` si faltan ≤3, `neutral` si no. |

**Salvedad:** `addDays()` es hoy la única función del módulo que arma el resultado
con `toISOString().slice(0, 10)` en vez de `toDateString()`. Da bien en husos
horarios negativos (Argentina) y se corre un día en husos positivos. Está anotado
como deuda en `AGENTS.md` §9: se corrige si se pide, no de paso. Lo que sí vale
desde ya es **no copiar ese patrón** en código nuevo.

## Borrado y claves foráneas

`subscription_payments` cae en cascada con su suscripción. **Todo lo demás no.**
Intentar borrar algo referenciado devuelve el error `23503` de Postgres, que cada
servicio traduce a una frase que dice qué hacer:

> "No es posible eliminar esta cuenta porque tiene suscripciones asociadas.
> Elimine o reasigne esas suscripciones primero."

Esa traducción es deliberada: el mensaje crudo de Postgres habla de *constraints*
y no le sirve a nadie.

## Vocabulario

| En la interfaz (español) | En el código y la base (inglés) |
|---|---|
| Plataforma | `platform` |
| Cuenta | `account` |
| Cliente | `client` |
| Suscripción | `subscription` |
| Perfil | `profile` |
| Precio de lista / precio de venta | `sale_price` |
| Costo | `cost_price` |
| Precio acordado / especial | `subscriptions.price` |
| Vencimiento | `end_date` |
| Pagó / No pagó | `is_paid` |
| Activa / Inactiva | `is_active` |
| Cupo | `max_profiles` |

**La base y el código en inglés, la interfaz en español.** No mezclar.
