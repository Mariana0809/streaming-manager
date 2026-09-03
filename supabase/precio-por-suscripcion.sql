-- Streaming Manager: precio especial por suscripción.
--
-- El precio de venta sigue viviendo en platforms: es el precio de lista, igual
-- para todos los clientes. Esta columna es la excepción — el precio acordado
-- con un cliente puntual. En null, la suscripción paga el de lista.
--
-- Ejecutar en Supabase (SQL Editor).

alter table subscriptions add column if not exists price numeric(10,2);

comment on column subscriptions.price is
  'Precio acordado con este cliente. Null = usa el precio de lista de la plataforma (platforms.sale_price).';

-- Las suscripciones que ya existen quedan en null, o sea que siguen pagando
-- el precio de lista: nada cambia para lo que ya está cargado.
