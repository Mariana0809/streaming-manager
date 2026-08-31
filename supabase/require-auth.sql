-- Reemplaza las políticas "permitir todo" por unas que exigen sesión iniciada.
-- Ejecutar en Supabase (SQL Editor), después de crear tu usuario en Authentication.

drop policy "allow all (temporal, sin auth)" on platforms;
drop policy "allow all (temporal, sin auth)" on accounts;
drop policy "allow all (temporal, sin auth)" on clients;
drop policy "allow all (temporal, sin auth)" on subscriptions;
drop policy "allow all (temporal, sin auth)" on subscription_date_changes;

create policy "solo usuarios logueados" on platforms for all to authenticated using (true) with check (true);
create policy "solo usuarios logueados" on accounts for all to authenticated using (true) with check (true);
create policy "solo usuarios logueados" on clients for all to authenticated using (true) with check (true);
create policy "solo usuarios logueados" on subscriptions for all to authenticated using (true) with check (true);
create policy "solo usuarios logueados" on subscription_date_changes for all to authenticated using (true) with check (true);

-- Bucket de íconos: solo un usuario logueado puede subir/reemplazar/borrar.
-- La lectura sigue siendo pública (el bucket ya es "public"), así que los
-- íconos se siguen viendo igual en la app.
drop policy "platform-icons: allow all (temporal, sin auth)" on storage.objects;

create policy "platform-icons: solo usuarios logueados escriben"
on storage.objects for all
to authenticated
using (bucket_id = 'platform-icons')
with check (bucket_id = 'platform-icons');
