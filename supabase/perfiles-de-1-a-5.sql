-- Streaming Manager: cada cuenta tiene de 1 a 5 perfiles, a elección de la propietaria.
-- Ejecutar en Supabase (SQL Editor), después de descripcion-de-plataforma.sql.
-- Se puede ejecutar más de una vez.
--
-- El proveedor entrega los perfiles de a uno: a veces el siguiente cae en la misma
-- cuenta (se sube su cupo y se suma su costo) y a veces en otra (se crea una cuenta
-- nueva con 1 perfil). perfiles-por-cuenta.sql había fijado todas en 5; acá se
-- permite cualquier valor de 1 a 5, con 1 por defecto.
--
-- Este script NO cambia el cupo de las cuentas que ya existen: todas siguen en 5.
-- La consulta del final lista cada cuenta con cuántos clientes activos tiene, para
-- decidir cuáles bajar desde el formulario de cuentas del panel.

alter table public.accounts drop constraint if exists accounts_max_profiles_check;
alter table public.accounts
  add constraint accounts_max_profiles_check check (max_profiles between 1 and 5);
alter table public.accounts alter column max_profiles set default 1;

notify pgrst, 'reload schema';

-- Comprobación (solo lee): una fila por cuenta, con su cupo y sus clientes activos.
select
  a.id,
  p.name as plataforma,
  a.email,
  a.max_profiles as cupo,
  count(s.id) filter (where s.is_active) as clientes_activos
from public.accounts a
join public.platforms p on p.id = a.platform_id
left join public.subscriptions s on s.account_id = a.id
group by a.id, p.name, a.email, a.max_profiles
order by p.name, a.id;
