-- Streaming Manager: el historial de cambios de fecha no impide eliminar una suscripción.
--
-- subscription_date_changes referenciaba a subscriptions sin "on delete", así
-- que Postgres rechazaba el borrado (23503). El historial no tiene sentido sin
-- su suscripción: ahora se elimina junto con ella, igual que subscription_payments.
--
-- Ejecutar en Supabase (SQL Editor).

alter table subscription_date_changes
  drop constraint subscription_date_changes_subscription_id_fkey,
  add constraint subscription_date_changes_subscription_id_fkey
    foreign key (subscription_id) references subscriptions(id) on delete cascade;
