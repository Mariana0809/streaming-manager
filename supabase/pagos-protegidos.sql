-- Streaming Manager: una suscripción con pagos registrados no se puede eliminar.
--
-- Los pagos son la fuente de los ingresos del reporte mensual: borrarlos junto
-- con la suscripción haría desaparecer dinero ya cobrado de los meses pasados.
-- Con "restrict", Postgres rechaza el borrado (23503) y la app lo explica.
--
-- Ejecutar en Supabase (SQL Editor).

alter table subscription_payments
  drop constraint subscription_payments_subscription_id_fkey,
  add constraint subscription_payments_subscription_id_fkey
    foreign key (subscription_id) references subscriptions(id) on delete restrict;
