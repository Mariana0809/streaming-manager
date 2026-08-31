-- Streaming Manager: historial de pagos por suscripción
-- Ejecutar en Supabase (SQL Editor), después de require-auth.sql

create table subscription_payments (
  id bigint generated always as identity primary key,
  subscription_id bigint not null references subscriptions(id) on delete cascade,
  amount numeric(10,2) not null,
  paid_at date not null default current_date,
  created_at timestamptz not null default now()
);
create index subscription_payments_subscription_id_idx on subscription_payments (subscription_id);
create index subscription_payments_paid_at_idx on subscription_payments (paid_at);

alter table subscription_payments enable row level security;

create policy "solo usuarios logueados" on subscription_payments for all to authenticated using (true) with check (true);
