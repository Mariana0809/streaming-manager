-- Streaming Manager: todas las cuentas tienen 5 perfiles
-- Ejecutar en Supabase (SQL Editor), después de los scripts anteriores

update accounts set max_profiles = 5 where max_profiles <> 5;
alter table accounts alter column max_profiles set default 5;
-- Se borra y se vuelve a crear para que el script se pueda ejecutar más de una vez.
alter table accounts drop constraint if exists accounts_max_profiles_check;
alter table accounts
  add constraint accounts_max_profiles_check check (max_profiles = 5);
