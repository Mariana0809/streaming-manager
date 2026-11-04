-- Streaming Manager: ajusta el cupo de las cuentas que ya existen.
-- Ejecutar en Supabase (SQL Editor), DESPUÉS de perfiles-de-1-a-5.sql.
-- Se puede ejecutar más de una vez.
--
-- perfiles-por-cuenta.sql dejó todas las cuentas en 5 perfiles. Este script pone en
-- cada cuenta tantos perfiles como clientes activos tiene, con un mínimo de 1 (una
-- cuenta sin clientes es un perfil comprado que todavía no se entregó) y un máximo de 5.
--
-- Solo cambia `max_profiles`. NO toca el costo de ninguna cuenta: si una cuenta ahora
-- tiene varios perfiles, su costo debe ser la suma de lo que pagó por todos, y eso se
-- revisa a mano en el panel.
--
-- Es reversible: el cupo de cualquier cuenta se puede volver a cambiar en su formulario.

update public.accounts a
set max_profiles = least(5, greatest(1, (
  select count(*)
  from public.subscriptions s
  where s.account_id = a.id and s.is_active
)));

-- Resultado (solo lee): cada cuenta con su cupo nuevo y su costo, para revisar el costo.
select
  a.id,
  p.name as plataforma,
  a.email,
  a.max_profiles as cupo,
  a.cost_price as costo_guardado,
  round(a.cost_price / a.max_profiles) as costo_por_perfil
from public.accounts a
join public.platforms p on p.id = a.platform_id
order by p.name, a.id;
