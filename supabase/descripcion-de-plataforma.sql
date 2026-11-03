-- Streaming Manager: descripción opcional de cada plataforma para el catálogo público.
-- Ejecutar en Supabase (SQL Editor), después de catalogo-publico.sql.
-- Se puede ejecutar más de una vez.
--
-- La descripción la escribe la propietaria en el formulario de la plataforma (por
-- ejemplo, la calidad de imagen o las pantallas) y se muestra en la tarjeta del
-- catálogo. Es texto público: no debe llevar datos de cuentas ni de clientes.

alter table public.platforms add column if not exists description text;

-- La función cambia su lista de columnas, y Postgres no permite eso con
-- `create or replace`: hay que borrarla y crearla de nuevo. Se vuelven a conceder
-- los permisos al final, igual que en catalogo-publico.sql.
drop function if exists public.get_public_catalog();

create function public.get_public_catalog()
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

revoke execute on function public.get_public_catalog() from public;
grant execute on function public.get_public_catalog() to anon, authenticated;

notify pgrst, 'reload schema';

-- Comprobación: una fila por plataforma; la descripción sale vacía hasta que la escriba.
select * from public.get_public_catalog();
