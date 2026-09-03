---
trigger: always_on
description: Regla global de MStream. Obliga a leer el Orquestador (AGENTS.md) antes de cualquier tarea.
---

# Regla global — MStream

**Esta regla se aplica siempre, en toda conversación, antes de cualquier otra cosa.**

## Primer paso, sin excepción

Leer `AGENTS.md` en la raíz del repositorio. Es el **Orquestador**: contiene el
contexto del proyecto, las reglas globales, el plantel de agentes especialistas y
el protocolo de delegación. Ninguna tarea empieza sin haberlo leído.

Desde ahí se accede al resto del entorno:

```
AGENTS.md            Orquestador (siempre, primero)
.ai/agents/          11 fichas de especialistas
.ai/context/         proyecto, arquitectura, dominio, convenciones
.ai/workflows/       nueva funcionalidad, cambio de esquema, bug
```

Este archivo es un **adaptador**: no contiene reglas propias. Lo que sigue es un
resumen para el caso en que `AGENTS.md` todavía no se haya cargado; ante cualquier
diferencia, manda `AGENTS.md`.

## El proyecto en cinco líneas

MStream es un panel de administración para una revendedora de cuentas de streaming:
plataformas, cuentas, clientes, suscripciones, pagos y reportes. Lo usa una sola
persona. Stack: React 19 + React Router 7 + Tailwind v4 + Vite 8 + Vitest, con
Supabase (Postgres + Auth + Storage + Edge Functions) como backend. Sin TypeScript,
sin librería de estado, sin librería de componentes ni de íconos.

## Reglas duras

1. **Español formal en todo lo visible.** Se trata de usted: "Ingrese", "Verifique",
   "Complete". Nunca voseo ("ingresá") ni tuteo ("ingresa").
2. **Comentarios breves, y solo para explicar el porqué.** Nunca bloques largos.
3. **Copiar el patrón existente.** El código es muy consistente: el archivo nuevo se
   escribe igual que sus cinco hermanos.
4. **Ninguna dependencia nueva sin autorización explícita de la usuaria.**
5. **Las reglas de negocio se validan en `services/`**, no solo en el formulario.
6. **Ningún secreto en el repositorio.** La clave `service_role` jamás en `src/`.
7. **Todo cambio de esquema actualiza también `supabase/schema.sql`**, y toda tabla
   nueva nace con RLS, su política y el índice de sus claves foráneas.
8. **Se entrega verificado:** `npm run lint`, `npm test`, y mirar la pantalla si el
   cambio se ve.
9. **No se reporta como hecho lo que no se probó.** Lo que quedó afuera se dice.
10. **No se arregla de paso lo que no se pidió.** Se informa y se sigue.

## Orden de trabajo

Siempre de la capa más profunda a la más superficial:

```
SQL -> services -> hooks -> pages -> components -> copy -> revision final
```

Toda tarea que modifique archivos termina en **Revisión Final**
(`.ai/agents/revision-final.md`).

## Antes de tocar Supabase

Cargar las skills de `.agents/skills/`: `supabase` para Auth, Storage, Edge
Functions y RLS; `supabase-postgres-best-practices` para cualquier cosa que viva en
Postgres, incluida una sola columna.
