# Entorno multiagéntico — MStream

Un orquestador y once agentes especialistas, construidos a partir del análisis del
código real de este proyecto. Funciona igual en Claude Code, Antigravity, Cursor,
Codex o Copilot, porque el conocimiento vive en archivos neutrales y cada
herramienta entra por su propio adaptador.

## Cómo está armado

```
AGENTS.md                          ORQUESTADOR — canon unico. Se lee siempre, primero.
CLAUDE.md                          adaptador Claude Code
.antigravity/rules/
  00-orquestador-global.md         adaptador Antigravity (regla siempre activa)
.claude/agents/                    los 11 subagentes invocables de Claude Code
.ai/                               ESTE DIRECTORIO — el conocimiento compartido
  agents/                          las 11 fichas de especialistas
    arquitecto.md
    reglas-de-negocio.md
    base-de-datos.md
    datos-supabase.md
    frontend-react.md
    ui-design-system.md
    copy-es.md
    testing.md
    seguridad.md
    automatizaciones.md
    revision-final.md
  context/                         conocimiento compartido
    proyecto.md                    el negocio y a quien sirve
    arquitectura.md                donde va cada archivo
    modelo-de-dominio.md           entidades, reglas y trampas
    convenciones.md                como se escribe el codigo aca
  workflows/                       recetas paso a paso
    nueva-funcionalidad.md
    cambio-de-esquema.md
    correccion-de-bug.md
.agents/skills/                    skills de Supabase (fuera de git)
```

### La regla de las tres capas

1. **`AGENTS.md`** — las reglas. Único lugar donde se decide algo.
2. **`.ai/`** — el conocimiento. Fichas, contexto y flujos, neutrales respecto de
   la herramienta.
3. **`.claude/`, `.antigravity/`** — adaptadores. Dicen a dónde ir, no qué hacer.

Si un adaptador empieza a contener reglas propias, el entorno se bifurcó: hay dos
verdades y los agentes van a seguir la equivocada. Volver a unificar.

## Cómo se usa

1. El Orquestador lee el pedido y consulta su **tabla de ruteo** (`AGENTS.md` §5).
2. Delega en el especialista que corresponde, entregándole el encargo con objetivo,
   archivos, contexto y criterio de aceptación.
3. Avanza de la capa más profunda a la más superficial:
   `SQL → services → hooks → pages → components → copy`.
4. Cierra con **Revisión Final**, que corre lint y tests y arma el informe.

## El plantel

| Agente | Ámbito |
|---|---|
| **Arquitecto** | Descompone el pedido, ubica los archivos, diagnostica bugs |
| **Reglas de Negocio** | Cupos, 30 días, PIN, precios, pagos, reportes |
| **Base de Datos** | Postgres, migraciones, RLS, índices |
| **Datos / Supabase** | Capa de servicios, consultas, traducción de errores |
| **Frontend React** | Páginas, hooks, formularios, ruteo |
| **UI / Design System** | Tailwind, componentes compartidos, íconos, responsive |
| **Copy en Español** | Todo el texto visible, en español formal |
| **Testing** | Vitest, el mock de Supabase, cobertura de reglas |
| **Seguridad** | Secretos, RLS, exposición de datos |
| **Automatizaciones** | Edge Functions, Telegram, tareas programadas |
| **Revisión Final** | Portero de calidad, informe de cierre |

## Instalación

### Claude Code

Nada que configurar. `CLAUDE.md` se carga solo en cada sesión y su primera
instrucción es leer `AGENTS.md`. Los subagentes de `.claude/agents/` aparecen
disponibles por su nombre corto (`arquitecto`, `testing`, …).

### Antigravity

`AGENTS.md` en la raíz se detecta solo al abrir el repositorio. Para que además
esté **siempre** activo como regla global:

1. Abrir la configuración de reglas del agente en Antigravity.
2. Verificar que `.antigravity/rules/00-orquestador-global.md` esté activo — su
   encabezado ya viene con `trigger: always_on`.
3. Si la herramienta usa una caja de reglas globales en vez de archivos, pegar ahí
   el contenido de ese mismo archivo. Está condensado a propósito, porque esas
   cajas suelen tener límite de caracteres.

### Otros clientes

- **Cursor, Codex, Copilot:** leen `AGENTS.md` de la raíz automáticamente. No hace
  falta configurar nada.
- **Cualquier otro:** apuntarlo a `AGENTS.md`.

## Mantenimiento

Este entorno describe el código tal como está hoy. Cuando el proyecto cambie de
forma, hay que actualizarlo:

| Si cambia... | Actualizar |
|---|---|
| El esquema de la base | `context/modelo-de-dominio.md` |
| La estructura de carpetas | `context/arquitectura.md` |
| Un patrón de código | `context/convenciones.md` |
| Una regla de negocio | `agents/reglas-de-negocio.md` y `context/modelo-de-dominio.md` |
| Un componente compartido | `agents/ui-design-system.md` |
| El stack, los comandos o una regla global | `AGENTS.md` (y, si aplica, el resumen del adaptador de Antigravity) |
| Se salda una deuda conocida | la tabla de `AGENTS.md` §9 |

Un entorno desactualizado es peor que no tener ninguno: hace que los agentes
sigan con confianza patrones que ya no existen.
