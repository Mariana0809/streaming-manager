-- Streaming Manager: el PIN pertenece al perfil (suscripción), no a la cuenta
-- Ejecutar en Supabase (SQL Editor), después de los scripts anteriores

alter table subscriptions add column if not exists pin text;
alter table accounts drop column if exists pin;
