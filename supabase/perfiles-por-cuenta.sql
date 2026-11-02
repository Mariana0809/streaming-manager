-- Streaming Manager: todas las cuentas tienen 5 perfiles
-- Ejecutar en Supabase (SQL Editor), después de los scripts anteriores

update accounts set max_profiles = 5 where max_profiles <> 5;
alter table accounts alter column max_profiles set default 5;
alter table accounts
  add constraint accounts_max_profiles_check check (max_profiles = 5);
