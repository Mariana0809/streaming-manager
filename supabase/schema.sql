-- Streaming Manager: esquema completo de la base de datos.
--
-- Este archivo refleja el estado ACTUAL, con todas las migraciones ya
-- aplicadas. Sirve para levantar una base desde cero de una sola vez.
--
-- Si ya tenés una base andando, NO corras este archivo: borraría todo.
-- Los cambios sobre una base existente van en los scripts de migración,
-- que se ejecutaron en este orden:
--
--   1. platform-icons.sql          ícono de plataforma + bucket de Storage
--   2. pin-por-perfil.sql          el PIN pasó de la cuenta a la suscripción
--   3. require-auth.sql            las políticas pasaron a exigir sesión
--   4. subscription-payments.sql   historial de pagos
--   5. precio-por-plataforma.sql   el precio de venta pasó de la cuenta a la plataforma
--   6. precio-por-suscripcion.sql  precio acordado con un cliente puntual
--   7. historial-fechas-cascade.sql  el historial de fechas se borra con su suscripción
--   8. pagos-protegidos.sql          una suscripción con pagos no se puede eliminar
--   9. restringir-a-propietaria.sql  las políticas RLS pasan a "solo la propietaria" (necesita su id de usuario)
--  10. perfiles-por-cuenta.sql       toda cuenta tiene 5 perfiles
--  11. catalogo-publico.sql          función de lectura pública para la landing (get_public_catalog)
--  12. descripcion-de-plataforma.sql descripción opcional de la plataforma, también en el catálogo público
--  13. perfiles-de-1-a-5.sql         cada cuenta tiene de 1 a 5 perfiles (reemplaza el 5 fijo del script 10)
--  14. ajustar-cupo-de-cuentas.sql   pone en cada cuenta existente tantos perfiles como clientes activos tiene
--  15. ofertas-publicas.sql          tablas offers y offer_platforms + función pública get_public_offers (combos en la landing)
--  16. proveedores.sql               tabla providers y accounts.provider_id (a quién se le compró cada cuenta; necesita su id de usuario)
--
-- Ejecutar en Supabase (SQL Editor).

-- ---------------------------------------------------------------------------
-- Tablas
-- ---------------------------------------------------------------------------

create table platforms (
  id bigint generated always as identity primary key,
  name text not null unique,
  -- URL pública del ícono en el bucket platform-icons.
  icon_url text,
  -- Precio de lista: lo que se le cobra al cliente por este servicio. Es el
  -- mismo para todos, por eso vive en la plataforma y no en cada cuenta.
  sale_price numeric(10,2) not null default 0,
  -- Si se muestra en el catálogo público de la landing.
  is_public boolean not null default true,
  -- Texto opcional para el catálogo público (calidad, pantallas...). Es público.
  description text,
  created_at timestamptz not null default now()
);

-- A quién se le compran las cuentas.
create table providers (
  id bigint generated always as identity primary key,
  name text not null unique,
  contact text,
  created_at timestamptz not null default now()
);

create table accounts (
  id bigint generated always as identity primary key,
  platform_id bigint not null references platforms(id),
  -- Opcional: las cuentas anteriores a los proveedores quedan sin uno.
  provider_id bigint references providers(id),
  email text not null,
  password text not null,
  -- Perfiles de la cuenta: el proveedor los entrega de a uno y la cuenta crece (1 a 5).
  max_profiles integer not null default 1 constraint accounts_max_profiles_check check (max_profiles between 1 and 5),
  -- Lo que cobra el proveedor por CADA perfil de esta cuenta. Varía de cuenta en
  -- cuenta, por eso vive acá y no en la plataforma. La cuenta entera cuesta
  -- cost_price x max_profiles.
  cost_price numeric(10,2) not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index accounts_platform_id_idx on accounts (platform_id);
create index accounts_provider_id_idx on accounts (provider_id);

create table clients (
  id bigint generated always as identity primary key,
  name text not null,
  phone text,
  email text,
  created_at timestamptz not null default now()
);

create table subscriptions (
  id bigint generated always as identity primary key,
  client_id bigint not null references clients(id),
  account_id bigint not null references accounts(id),
  profile_name text,
  -- El PIN es del perfil que usa este cliente, no de la cuenta entera.
  pin text,
  start_date date not null,
  end_date date not null,
  -- Precio acordado con este cliente. Null = paga el precio de lista de la
  -- plataforma. Ojo: 0 es un precio válido (cuenta regalada) y no es lo mismo
  -- que null.
  price numeric(10,2),
  is_paid boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index subscriptions_client_id_idx on subscriptions (client_id);
create index subscriptions_account_id_idx on subscriptions (account_id);

comment on column subscriptions.price is
  'Precio acordado con este cliente. Null = usa el precio de lista de la plataforma (platforms.sale_price).';

-- Toda modificación de la fecha de vencimiento queda registrada con su motivo.
create table subscription_date_changes (
  id bigint generated always as identity primary key,
  subscription_id bigint not null references subscriptions(id) on delete cascade,
  previous_end_date date not null,
  new_end_date date not null,
  reason text not null,
  changed_at timestamptz not null default now()
);
create index subscription_date_changes_subscription_id_idx on subscription_date_changes (subscription_id);

-- Cada cobro registrado. Es la fuente de los ingresos del reporte mensual.
create table subscription_payments (
  id bigint generated always as identity primary key,
  subscription_id bigint not null references subscriptions(id) on delete restrict,
  amount numeric(10,2) not null,
  paid_at date not null default current_date,
  created_at timestamptz not null default now()
);
create index subscription_payments_subscription_id_idx on subscription_payments (subscription_id);
create index subscription_payments_paid_at_idx on subscription_payments (paid_at);

-- ---------------------------------------------------------------------------
-- Storage: íconos de plataforma
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'platform-icons',
  'platform-icons',
  true, -- público: cualquiera con el link ve la imagen (son íconos, no datos sensibles)
  2097152, -- límite de 2 MB por archivo
  array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Row Level Security: todo requiere sesión iniciada
-- (restringir-a-propietaria.sql reemplaza estas políticas por unas que además
-- exigen que el usuario sea la propietaria; no se puede dejar acá porque lleva su id)
-- ---------------------------------------------------------------------------

alter table platforms enable row level security;
alter table providers enable row level security;
alter table accounts enable row level security;
alter table clients enable row level security;
alter table subscriptions enable row level security;
alter table subscription_date_changes enable row level security;
alter table subscription_payments enable row level security;

create policy "solo usuarios logueados" on platforms for all to authenticated using (true) with check (true);
create policy "solo usuarios logueados" on providers for all to authenticated using (true) with check (true);
create policy "solo usuarios logueados" on accounts for all to authenticated using (true) with check (true);
create policy "solo usuarios logueados" on clients for all to authenticated using (true) with check (true);
create policy "solo usuarios logueados" on subscriptions for all to authenticated using (true) with check (true);
create policy "solo usuarios logueados" on subscription_date_changes for all to authenticated using (true) with check (true);
create policy "solo usuarios logueados" on subscription_payments for all to authenticated using (true) with check (true);

-- El bucket es público para lectura, pero solo un usuario logueado puede
-- subir, reemplazar o borrar íconos.
create policy "platform-icons: solo usuarios logueados escriben"
on storage.objects for all
to authenticated
using (bucket_id = 'platform-icons')
with check (bucket_id = 'platform-icons');

-- ---------------------------------------------------------------------------
-- Catálogo público (landing)
-- ---------------------------------------------------------------------------
-- Las tablas siguen cerradas para quien no tiene sesión. La landing lee solo
-- esta función, que devuelve nombre, ícono, precio y perfiles libres por
-- plataforma. Ver catalogo-publico.sql para el detalle.

create or replace function public.get_public_catalog()
returns table (
  id bigint,
  name text,
  icon_url text,
  sale_price numeric,
  description text,
  free_profiles integer
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    p.id,
    p.name,
    p.icon_url,
    p.sale_price,
    p.description,
    coalesce(sum(greatest(a.max_profiles - coalesce(u.used, 0), 0)), 0)::integer as free_profiles
  from public.platforms p
  left join public.accounts a on a.platform_id = p.id and a.is_active
  left join lateral (
    select count(*)::integer as used
    from public.subscriptions s
    where s.account_id = a.id and s.is_active
  ) u on true
  where p.is_public
  group by p.id
  order by p.name;
$$;

revoke execute on function public.get_public_catalog() from public;
grant execute on function public.get_public_catalog() to anon, authenticated;
