# Contexto — Arquitectura y dónde va cada cosa

## Principio ordenador

El código está organizado **por funcionalidad, no por tipo de archivo**. Todo lo
que tiene que ver con suscripciones vive en `src/features/subscriptions/`, y dentro
de esa carpeta se repite siempre la misma sub-estructura.

Lo que se comparte entre funcionalidades sube a la raíz de `src/`.

## Mapa del repositorio

```
AGENTS.md                    Orquestador. Canon unico. Se lee siempre.
CLAUDE.md                    Adaptador de Claude Code (apunta a AGENTS.md).
.ai/                         Conocimiento del entorno: agents, context, workflows.
.claude/agents/              Los 11 subagentes invocables de Claude Code.
.claude/launch.json          Configuracion del servidor de desarrollo.
.antigravity/rules/          Regla global de Antigravity (apunta a AGENTS.md).
.agents/skills/              Skills de Supabase (fuera de git).

index.html                   Punto de entrada. lang="es", favicon, theme-color.
vite.config.js               Plugins de React y Tailwind + configuracion de Vitest.
eslint.config.js             Flat config: js recommended + react-hooks + react-refresh.

public/                      Estaticos servidos tal cual (favicon).
supabase/                    Todo el SQL y las Edge Functions.
src/                         La aplicacion.
```

## Dentro de `src/`

```
main.jsx                     createRoot + StrictMode. No tocar salvo necesidad real.
App.jsx                      Arbol de providers: BrowserRouter > AuthProvider > ConfirmProvider > AppRoutes
index.css                    Una linea: @import "tailwindcss"

assets/                      SVG del logo y del isotipo, importados desde JS.
components/                  Design system compartido. Ver ui-design-system.md.
routes/
  AppRoutes.jsx              Todas las rutas de la aplicacion.
  ProtectedRoute.jsx         Exige sesion; si no hay, redirige a /login.
layouts/
  AdminLayout.jsx            Barra lateral + area de contenido. Envuelve todo lo privado.
lib/
  supabaseClient.js          La unica instancia del cliente de Supabase.
hooks/                       Hooks compartidos (hoy vacio; existe para cuando haga falta).
services/                    Servicios compartidos (hoy vacio).
utils/                       Funciones puras compartidas. Ver mas abajo.
test/
  supabaseMock.js            Cliente de Supabase simulado para los tests.
features/                    Una carpeta por funcionalidad.
```

## Anatomía de una funcionalidad

Toda carpeta bajo `src/features/` respeta esta forma:

```
features/<nombre>/
  pages/        Una pagina por ruta. Orquesta: hooks + estado local + componentes.
  components/   Formularios y tarjetas propios de esta funcionalidad.
  hooks/        Un hook por consulta. Devuelve { dato, isLoading, error, refetch }.
  services/     Las llamadas a Supabase y las reglas de negocio. Sin React.
  utils/        Calculos puros propios de esta funcionalidad (opcional).
```

Las funcionalidades actuales:

| Carpeta | Rutas que sirve |
|---|---|
| `offers/` | `/ofertas`: combos de plataformas con precio sugerido según el precio de venta y el costo del proveedor. Sugiere combos y permite publicarlos (tablas `offers` y `offer_platforms`), editarlos, ocultarlos y eliminarlos. |
| `landing/` | `/` y `/legal` (públicas, sin sesión): portada con celular, catálogo en carrusel, pasos, medios de pago, soporte, preguntas, términos y privacidad. Lee solo `get_public_catalog()` y `get_public_offers()`; no toca las tablas. |
| `auth/` | `/login`. Contiene además `AuthProvider.jsx` en su raíz. |
| `dashboard/` | `/dashboard`, `/reportes`. No tiene servicios propios: consume los de las demás. |
| `clients/` | `/clientes`, `/clientes/:id` |
| `platforms/` | `/plataformas`, `/plataformas/:id` |
| `accounts/` | `/cuentas`, `/cuentas/:id` |
| `subscriptions/` | `/suscripciones`, `/suscripciones/:id` |

### Los hooks que existen hoy

Uno por consulta, todos con la misma forma. Al agregar uno, se copia el más parecido.

| Funcionalidad | Hooks |
|---|---|
| `clients/` | `useClients`, `useClient` |
| `platforms/` | `usePlatforms`, `usePlatform` |
| `accounts/` | `useAccounts`, `useAccount` |
| `subscriptions/` | `useSubscriptions`, `useSubscription`, `useDateChanges`, `usePaymentHistory`, `usePaymentsThisMonth` |
| `dashboard/` | ninguno propio: consume los de las demás |

## Regla de dependencias

```
pages  ->  hooks  ->  services  ->  lib/supabaseClient
   |          |           |
   +----------+-----------+---->  utils  (funciones puras, sin dependencias)
   |
   +-------------------------->  components  (design system)
```

- **`services/` no importa nada de React.** Ni hooks, ni componentes. Es la razón
  por la que se puede testear sin DOM.
- **`utils/` no importa nada del proyecto** salvo otros utils. Son funciones puras.
- **`components/` no importa de `features/`.** Es el sentido inverso: las
  funcionalidades consumen el design system, nunca al revés.
- **Cruzar entre funcionalidades está permitido y es normal.** `SubscriptionForm`
  usa `useClients` y `useAccounts`; el Dashboard usa los hooks de las tres. Se
  cruza a nivel de hooks o servicios, nunca importando páginas ajenas.

## Los utils compartidos

| Archivo | Qué resuelve |
|---|---|
| `dateMath.js` | Aritmética de fechas `YYYY-MM-DD` sin librería. Ver la nota sobre `toISOString`. |
| `errors.js` | `AppError` + traducción de cualquier error a una frase en español. |
| `diffValues.js` | Compara dos objetos y devuelve qué campos cambiaron, para el diálogo de confirmación. |
| `pinRules.js` | Largo válido del PIN según la plataforma. |
| `formStyles.js` | La clase de Tailwind compartida por todos los inputs. |
| `colorFromString.js` | Color estable derivado de un nombre (hash sobre una paleta fija). |
| `platformColors.js` | Colores de marca conocidos; cae en `colorFromString` si no conoce la plataforma. |
| `getInitials.js` | Iniciales de un nombre para los avatares. |

## Dónde poner un archivo nuevo

| Lo que se va a escribir | Va en |
|---|---|
| Una pantalla nueva | `features/<func>/pages/`, y su ruta en `routes/AppRoutes.jsx` |
| Un formulario o tarjeta de una funcionalidad | `features/<func>/components/` |
| Un componente usado por dos o más funcionalidades | `src/components/` |
| Una consulta a Supabase | `features/<func>/services/<func>Service.js` |
| Un hook que envuelve esa consulta | `features/<func>/hooks/use<Cosa>.js` |
| Un cálculo puro de una sola funcionalidad | `features/<func>/utils/` |
| Un cálculo puro que usan varias | `src/utils/` |
| Un ícono nuevo | `src/components/icons.jsx` (no crear archivos sueltos) |
| SQL de un cambio de esquema | `supabase/<nombre-descriptivo>.sql` **y** `supabase/schema.sql` |
