# Flujo — Cambio de esquema

Agregar o modificar algo en la base. Es el flujo más delicado del proyecto, porque
la base de la usuaria tiene datos reales y **no hay migraciones automáticas**: cada
script se corre a mano en el SQL Editor de Supabase.

## Antes de empezar

**Preguntas obligatorias:**

1. ¿El dato se puede derivar de lo que ya existe? Si sí, **no se agrega la
   columna**. Se calcula.
2. ¿Es un hecho registrado (un pago, un cambio, un evento) o una derivación? Solo
   los hechos merecen persistirse.
3. ¿El cambio pierde datos? Si borra o transforma una columna, hay que migrar los
   datos existentes en el mismo script.

**Skills obligatorias antes de escribir SQL:**
`.agents/skills/supabase-postgres-best-practices/SKILL.md` más la ficha de
`references/` del tema, y `.agents/skills/supabase/SKILL.md` si toca RLS, Storage
o Auth.

## 1 · Escribir el script — Base de Datos

Archivo nuevo en `supabase/`, nombre descriptivo **en español, kebab-case**:
`saldo-por-cliente.sql`.

Estructura:

```sql
-- Streaming Manager: <que cambia y por que, en una o dos lineas>
-- Ejecutar en Supabase (SQL Editor), despues de <el script anterior>.

-- 1. <paso>
alter table <tabla> add column if not exists <columna> <tipo>;

-- 2. Migrar los datos que ya existen
update ...

-- 3. <limpieza, si corresponde>
alter table <tabla> drop column if exists <vieja>;
```

Reglas:

- **Idempotente siempre que se pueda:** `if not exists`, `on conflict do nothing`.
- **Solo el delta.** Nunca se repite el esquema completo.
- **Si transforma datos, la migración va en el mismo script**, entre el `add` y el
  `drop`. Nunca se deja la base a mitad de camino entre dos archivos.
- **Los porqués van comentados**, no solo los qué.

## 2 · Tabla nueva: los cuatro elementos obligatorios

Una tabla no está terminada hasta tener las cuatro cosas:

```sql
-- 1. la tabla, con id de identidad y created_at
create table cosas (
  id bigint generated always as identity primary key,
  otra_id bigint not null references otras(id),
  created_at timestamptz not null default now()
);

-- 2. indice en cada clave foranea
create index cosas_otra_id_idx on cosas (otra_id);

-- 3. RLS habilitada
alter table cosas enable row level security;

-- 4. politica
create policy "solo usuarios logueados" on cosas
for all to authenticated using (true) with check (true);
```

Faltando cualquiera de las cuatro, la aplicación falla de forma confusa: sin
política devuelve `[]` sin error; sin índice, los borrados se arrastran.

## 3 · Actualizar `schema.sql` — Base de Datos

**Este paso no es opcional y es el que más se olvida.**

- Reflejar el estado nuevo en `supabase/schema.sql`.
- Agregar el archivo nuevo a la lista numerada del encabezado, con una línea que
  diga qué hizo.
- Mantener la advertencia de que `schema.sql` no se corre sobre una base con datos.

## 4 · Revisar la seguridad — Seguridad

- RLS habilitada en la tabla nueva.
- La política usa `to authenticated`, no `auth.role()`.
- Si es una política de `update`, tiene `using` y `with check`.
- Nada quedó accesible para `anon`.

## 5 · Reflejarlo en los servicios — Datos/Supabase

- Agregar la columna a los `select` que la necesiten. **A todos los que la
  necesiten**: lista, detalle, y el `select` encadenado del `insert`/`update`. Es
  la fuente más común de "en la lista se ve y al guardar desaparece".
- Si hay un valor por defecto en la base, verificar que el servicio no lo pise
  mandando `null`.

## 6 · Reflejarlo en la interfaz — Frontend React + UI + Copy

Formulario, tarjeta, detalle. Con su rótulo en español formal.

## 7 · Tests — Testing

Si el cambio trae una regla o un cálculo, sus tests. Si además cambió un `select`,
verificar en el test que se piden las columnas correctas: el mock guarda `columns`
justamente para eso.

## 8 · Cierre — Revisión Final

Además del checklist habitual:

- [ ] El `.sql` nuevo existe y es idempotente.
- [ ] `schema.sql` refleja el estado nuevo y lista el archivo en su encabezado.
- [ ] La tabla nueva tiene índice, RLS y política.
- [ ] Los `select` afectados se actualizaron todos.

## 9 · Entrega a la usuaria

El informe **tiene que decir explícitamente** que hay SQL pendiente de correr:

> Antes de usar este cambio, ejecute `supabase/saldo-por-cliente.sql` en el SQL
> Editor de Supabase. Hasta entonces la aplicación va a mostrar un error al abrir
> la pantalla de clientes.

Sin ese aviso, la usuaria ve la aplicación rota y no sabe por qué.
