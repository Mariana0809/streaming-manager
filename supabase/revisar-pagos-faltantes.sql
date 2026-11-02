-- Streaming Manager: revisión de suscripciones "pagadas" sin ningún pago registrado.
--
-- Solo LEE datos (no modifica nada). Antes, marcar "Ya pagó" al editar una
-- suscripción no registraba el pago, y las suscripciones pagadas antes de que
-- existiera el historial de pagos tampoco lo tienen. En ambos casos el reporte
-- de ingresos queda corto.
--
-- Ejecutar en Supabase (SQL Editor). Cada fila de la lista es una suscripción
-- que figura como pagada pero no tiene ningún pago anotado.

select
  s.id,
  c.name        as cliente,
  p.name        as plataforma,
  a.email       as cuenta,
  s.is_active   as activa,
  s.start_date  as inicio,
  s.end_date    as vencimiento,
  -- Lo que correspondería cobrar: el precio acordado, o el de lista si no hay.
  coalesce(s.price, p.sale_price) as monto_que_corresponde
from subscriptions s
join clients   c on c.id = s.client_id
join accounts  a on a.id = s.account_id
join platforms p on p.id = a.platform_id
where s.is_paid = true
  and not exists (
    select 1 from subscription_payments sp where sp.subscription_id = s.id
  )
order by s.id;

-- Para corregir UNA suscripción de la lista, decida la fecha real del cobro y
-- ejecute (cambiando los tres valores). Está comentado a propósito: no corrija
-- en bloque, porque una suscripción antigua puede haberse cobrado en un mes que
-- no quiere sumar a sus reportes.
--
-- insert into subscription_payments (subscription_id, amount, paid_at)
-- values (123, 15000, '2026-10-14');
