-- Streaming Manager: proveedores.
--
-- Cada cuenta se le compra a un proveedor. Esta tabla guarda quién es y cómo
-- contactarlo; accounts.provider_id dice a quién se le compró cada cuenta.
-- El costo sigue en accounts.cost_price: varía de una compra a otra.
--
-- La columna es opcional: las cuentas que ya existen quedan sin proveedor hasta
-- que se les asigne uno. Un proveedor con cuentas no se puede eliminar.
--
-- Antes de ejecutar:
--   1. Supabase > Authentication > Users: copie el "User UID" de SU usuario
--      (el mismo que usó en restringir-a-propietaria.sql).
--   2. Reemplace PEGUE-AQUI-SU-ID-DE-USUARIO (un solo lugar, abajo) por ese valor.
--   3. Ejecute todo en el SQL Editor.

create table if not exists providers (
  id bigint generated always as identity primary key,
  name text not null unique,
  -- WhatsApp, enlace o nota para contactarlo. Opcional.
  contact text,
  created_at timestamptz not null default now()
);

alter table accounts
  add column if not exists provider_id bigint references providers(id);
create index if not exists accounts_provider_id_idx on accounts (provider_id);

alter table providers enable row level security;

do $$
declare
  owner_id uuid := 'PEGUE-AQUI-SU-ID-DE-USUARIO';
begin
  if not exists (select 1 from auth.users where id = owner_id) then
    raise exception 'El identificador % no existe en Authentication > Users. No se cambió nada.', owner_id;
  end if;

  drop policy if exists "solo la propietaria" on public.providers;
  execute format(
    'create policy "solo la propietaria" on public.providers for all to authenticated '
    || 'using ((select auth.uid()) = %L::uuid) with check ((select auth.uid()) = %L::uuid)',
    owner_id, owner_id
  );
end $$;

-- Comprobación (solo lee): providers debe tener una sola política, "solo la propietaria".
select tablename, policyname, roles, cmd
from pg_policies
where schemaname = 'public' and tablename = 'providers';
