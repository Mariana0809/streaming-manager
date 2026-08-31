-- Streaming Manager: el precio de venta es de la plataforma, no de cada cuenta
-- (el precio de venta es fijo por servicio; lo que varía por cuenta es el
-- costo que cobra el proveedor). Ejecutar en Supabase (SQL Editor).

-- 1. Agregar el precio de venta a platforms
alter table platforms add column if not exists sale_price numeric(10,2) not null default 0;

-- 2. Copiar el precio de venta que ya tenías cargado en accounts, tomando
-- una cuenta existente por plataforma (asumiendo que todas las cuentas de
-- una misma plataforma ya tenían el mismo precio de venta).
update platforms p
set sale_price = sub.sale_price
from (
  select distinct on (platform_id) platform_id, sale_price
  from accounts
  order by platform_id, created_at asc
) sub
where p.id = sub.platform_id;

-- 3. Sacar sale_price de accounts (ya no vive ahí)
alter table accounts drop column if exists sale_price;
