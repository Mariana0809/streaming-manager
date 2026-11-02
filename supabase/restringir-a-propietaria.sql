-- Streaming Manager: las políticas pasan de "cualquier usuario con sesión" a
-- "solo la propietaria".
--
-- Hoy cada política dice `using (true)` para el rol authenticated: si alguien
-- lograra crear una cuenta en el proyecto, podría leer y escribir todo. Con este
-- script solo el usuario cuyo identificador se indica abajo ve y modifica los
-- datos; cualquier otra cuenta ve las tablas vacías.
--
-- Antes de ejecutar:
--   1. Supabase > Authentication > Users: copie el "User UID" de SU usuario.
--   2. Reemplace PEGUE-AQUI-SU-ID-DE-USUARIO (un solo lugar, abajo) por ese valor.
--   3. Ejecute todo en el SQL Editor.
--
-- Si el identificador no es válido o no existe, el bloque falla antes de cambiar
-- nada (es una sola transacción) y las políticas actuales quedan como están.
--
-- Las Edge Functions con service_role no se ven afectadas: esa clave ignora la RLS.
-- Después de ejecutar, la última consulta lista las políticas para comprobarlo:
-- cada tabla debe mostrar solo "solo la propietaria".

do $$
declare
  owner_id uuid := 'PEGUE-AQUI-SU-ID-DE-USUARIO';
  tbl text;
begin
  if not exists (select 1 from auth.users where id = owner_id) then
    raise exception 'El identificador % no existe en Authentication > Users. No se cambió nada.', owner_id;
  end if;

  foreach tbl in array array[
    'platforms',
    'accounts',
    'clients',
    'subscriptions',
    'subscription_date_changes',
    'subscription_payments'
  ] loop
    execute format('drop policy if exists "solo usuarios logueados" on public.%I', tbl);
    execute format('drop policy if exists "solo la propietaria" on public.%I', tbl);
    -- `for all` cubre select, insert, update y delete; update necesita using y with check.
    execute format(
      'create policy "solo la propietaria" on public.%I for all to authenticated '
      || 'using ((select auth.uid()) = %L::uuid) with check ((select auth.uid()) = %L::uuid)',
      tbl, owner_id, owner_id
    );
  end loop;

  -- Íconos de plataforma: la lectura sigue siendo pública (el bucket es público);
  -- solo la propietaria puede subir, reemplazar o borrar. Reemplazar un archivo
  -- necesita insert, select y update, que `for all` ya incluye.
  drop policy if exists "platform-icons: solo usuarios logueados escriben" on storage.objects;
  drop policy if exists "platform-icons: solo la propietaria escribe" on storage.objects;
  execute format(
    'create policy "platform-icons: solo la propietaria escribe" on storage.objects for all to authenticated '
    || 'using (bucket_id = %L and (select auth.uid()) = %L::uuid) '
    || 'with check (bucket_id = %L and (select auth.uid()) = %L::uuid)',
    'platform-icons', owner_id, 'platform-icons', owner_id
  );
end $$;

-- Comprobación: debe haber una sola política por tabla, "solo la propietaria",
-- y ninguna que diga "permitir todo". (Solo lee.)
select tablename, policyname, roles, cmd
from pg_policies
where schemaname = 'public'
   or (schemaname = 'storage' and tablename = 'objects')
order by schemaname, tablename, policyname;
