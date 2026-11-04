-- Streaming Manager: ofertas (combos) que se muestran en la landing.
-- Ejecutar en Supabase (SQL Editor), después de restringir-a-propietaria.sql.
-- Se puede ejecutar más de una vez.
--
-- Crea dos tablas (offers y offer_platforms) cerradas con RLS: solo la propietaria las
-- lee y escribe, igual que el resto. La landing no toca las tablas: lee la función
-- get_public_offers(), que devuelve solo nombre, descripción, precio y plataformas de
-- las ofertas visibles. Nunca devuelve costos ni ganancias.
--
-- La propietaria se toma de la política que ya tiene la tabla platforms, así que no
-- hay que pegar ningún identificador.

create table if not exists public.offers (
  id bigint generated always as identity primary key,
  name text not null,
  -- Texto opcional para la landing. Es público.
  description text,
  price numeric(10,2) not null check (price >= 0),
  -- Oculta = sigue guardada, pero no sale en la landing.
  is_visible boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.offer_platforms (
  offer_id bigint not null references public.offers(id) on delete cascade,
  platform_id bigint not null references public.platforms(id) on delete restrict,
  primary key (offer_id, platform_id)
);
create index if not exists offer_platforms_platform_id_idx on public.offer_platforms (platform_id);

alter table public.offers enable row level security;
alter table public.offer_platforms enable row level security;

do $$
declare
  owner_id uuid;
  tbl text;
begin
  select substring(qual from '''([0-9a-fA-F-]{36})''')::uuid
    into owner_id
    from pg_policies
   where schemaname = 'public' and tablename = 'platforms' and policyname = 'solo la propietaria'
   limit 1;

  if owner_id is null then
    raise exception 'No se encontró la política "solo la propietaria" en platforms. Ejecute primero restringir-a-propietaria.sql. No se cambió nada.';
  end if;

  foreach tbl in array array['offers', 'offer_platforms'] loop
    execute format('drop policy if exists "solo la propietaria" on public.%I', tbl);
    execute format(
      'create policy "solo la propietaria" on public.%I for all to authenticated '
      || 'using ((select auth.uid()) = %L::uuid) with check ((select auth.uid()) = %L::uuid)',
      tbl, owner_id, owner_id
    );
  end loop;
end $$;

-- Lectura pública para la landing: solo ofertas visibles cuyas plataformas estén
-- todas en el catálogo público.
create or replace function public.get_public_offers()
returns table (
  id bigint,
  name text,
  description text,
  price numeric,
  platforms jsonb
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    o.id,
    o.name,
    o.description,
    o.price,
    jsonb_agg(
      jsonb_build_object('id', p.id, 'name', p.name, 'icon_url', p.icon_url, 'sale_price', p.sale_price)
      order by p.name
    ) as platforms
  from public.offers o
  join public.offer_platforms op on op.offer_id = o.id
  join public.platforms p on p.id = op.platform_id
  where o.is_visible
  group by o.id
  having bool_and(p.is_public)
  order by o.price, o.id;
$$;

revoke execute on function public.get_public_offers() from public;
grant execute on function public.get_public_offers() to anon, authenticated;

notify pgrst, 'reload schema';

-- Comprobación (solo lee): debe listar las dos tablas con la política "solo la propietaria".
select tablename, policyname
from pg_policies
where schemaname = 'public' and tablename in ('offers', 'offer_platforms')
order by tablename;
