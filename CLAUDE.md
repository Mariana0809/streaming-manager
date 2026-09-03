# MStream — arranque obligatorio

**Antes de responder cualquier pedido sobre este repositorio, lea
[`AGENTS.md`](AGENTS.md).** Es el Orquestador: contiene el contexto del proyecto,
las reglas globales innegociables, el plantel de agentes y el protocolo de
delegación. Este archivo no repite ninguna de esas reglas a propósito — solo dice
cómo se usa el entorno desde Claude Code.

## Qué hay que hacer, en orden

1. Leer `AGENTS.md` entero.
2. Ubicar el pedido en su tabla de ruteo (§5).
3. Leer solo el contexto de `.ai/context/` que ese pedido exige (§7).
4. Delegar en el especialista que corresponda.
5. Cerrar con **Revisión Final**: `npm run lint`, `npm test`, y mirar la pantalla
   si el cambio se ve.

Si el pedido es ambiguo, grande, o es un bug sin causa conocida, el primer
delegado es el **Arquitecto**.

## Los agentes, desde Claude Code

Los once especialistas existen como subagentes en `.claude/agents/`. Se invocan
con la herramienta Agent usando su nombre corto:

```
arquitecto · reglas-de-negocio · base-de-datos · datos-supabase · frontend-react
ui-design-system · copy-es · testing · seguridad · automatizaciones · revision-final
```

Cada subagente es un adaptador delgado: su primer paso es leer su propia ficha en
`.ai/agents/<nombre>.md`, que es donde vive el conocimiento real.

**Cuándo lanzar un subagente y cuándo no.** Delegar de verdad tiene costo: el
subagente arranca sin el contexto de esta conversación. Para un cambio de una o dos
capas, conviene que usted mismo **adopte la especialidad**: lea la ficha del agente
en `.ai/agents/` y trabaje con esas reglas, sin lanzar nada. Lance subagentes
cuando el trabajo es largo, ramificado, o cuando la usuaria lo pide.

## Recordatorios rápidos

- **Español formal (de usted) en todo lo visible.** Nunca voseo ni tuteo.
- **Ninguna dependencia nueva sin permiso explícito de la usuaria.**
- **Antes de tocar Supabase o Postgres**, cargar las skills `supabase` y
  `supabase-postgres-best-practices`.
- **No se reporta como hecho lo que no se corrió.**
- El servidor de desarrollo se levanta con la configuración `streaming-manager-dev`
  de `.claude/launch.json` (puerto 5173), no con Bash.
