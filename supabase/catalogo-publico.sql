-- Streaming Manager: catálogo público para la landing (sin iniciar sesión).
-- Ejecutar en Supabase (SQL Editor), después de perfiles-por-cuenta.sql.
-- Se puede ejecutar más de una vez: si ya lo corrió antes, vuelva a correrlo
-- para que el catálogo respete la casilla "Mostrar en el catálogo".
--
-- Las tablas siguen cerradas para quien no tiene sesión. Lo único que se abre es
-- esta función de lectura, que devuelve por cada plataforma SOLO: nombre, ícono,
-- precio de lista y cuántos perfiles libres quedan. Nunca cuentas, correos,
-- contraseñas, PIN, clientes ni suscripciones.
--
-- Es un `security definer` a propósito: la visitante no puede leer `accounts` ni
-- `subscriptions`, pero la disponibilidad se calcula con ellas. La función solo
-- devuelve agregados y fija `search_path` vacío para que nadie pueda desviarla.

-- Qué plataformas se muestran en la landing. Por defecto todas (las que ya existen
-- quedan visibles); la propietaria puede ocultar una desde el formulario.
alter table public.platforms add column if not exists is_public boolean not null default true;

create or replace function public.get_public_catalog()
returns table (
  id bigint,
  name text,
  icon_url text,
  sale_price numeric,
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
    -- Perfiles libres de las cuentas activas: el cupo de cada una menos las
    -- suscripciones activas que la usan (la misma regla que aplica el servicio).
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

-- Postgres le da EXECUTE a todos por defecto: se quita y se concede a mano, solo
-- a quien entra sin sesión (anon) y a quien la tiene (authenticated).
revoke execute on function public.get_public_catalog() from public;
grant execute on function public.get_public_catalog() to anon, authenticated;

-- Avisa a la API que la tabla cambió. Supabase suele hacerlo solo; esto evita el
-- error "Could not find the 'is_public' column ... in the schema cache".
notify pgrst, 'reload schema';

-- Comprobación: debe devolver una fila por plataforma, sin ninguna otra columna.
select * from public.get_public_catalog();
