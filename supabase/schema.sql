-- Streaming Manager: esquema inicial de base de datos
-- Ejecutar en Supabase (SQL Editor)

create table platforms (
  id bigint generated always as identity primary key,
  name text not null unique,
  created_at timestamptz not null default now()
);

create table accounts (
  id bigint generated always as identity primary key,
  platform_id bigint not null references platforms(id),
  email text not null,
  password text not null,
  pin text,
  max_profiles integer not null default 1,
  sale_price numeric(10,2) not null,
  cost_price numeric(10,2) not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index accounts_platform_id_idx on accounts (platform_id);

create table clients (
  id bigint generated always as identity primary key,
  name text not null,
  phone text,
  email text,
  created_at timestamptz not null default now()
);

create table subscriptions (
  id bigint generated always as identity primary key,
  client_id bigint not null references clients(id),
  account_id bigint not null references accounts(id),
  profile_name text,
  start_date date not null,
  end_date date not null,
  is_paid boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index subscriptions_client_id_idx on subscriptions (client_id);
create index subscriptions_account_id_idx on subscriptions (account_id);

create table subscription_date_changes (
  id bigint generated always as identity primary key,
  subscription_id bigint not null references subscriptions(id),
  previous_end_date date not null,
  new_end_date date not null,
  reason text not null,
  changed_at timestamptz not null default now()
);
create index subscription_date_changes_subscription_id_idx on subscription_date_changes (subscription_id);

-- Row Level Security: se activa desde el inicio (buena práctica),
-- con política temporal "permitir todo" porque todavía no hay autenticación.
-- Cuando se implemente auth, estas políticas se van a reemplazar por reglas
-- reales (ej. solo el dueño autenticado puede leer/escribir).

alter table platforms enable row level security;
alter table accounts enable row level security;
alter table clients enable row level security;
alter table subscriptions enable row level security;
alter table subscription_date_changes enable row level security;

create policy "allow all (temporal, sin auth)" on platforms for all using (true) with check (true);
create policy "allow all (temporal, sin auth)" on accounts for all using (true) with check (true);
create policy "allow all (temporal, sin auth)" on clients for all using (true) with check (true);
create policy "allow all (temporal, sin auth)" on subscriptions for all using (true) with check (true);
create policy "allow all (temporal, sin auth)" on subscription_date_changes for all using (true) with check (true);
