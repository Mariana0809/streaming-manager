-- Streaming Manager: íconos de plataforma subidos por el usuario
-- Ejecutar en Supabase (SQL Editor), después de schema.sql

-- 1. Columna nueva en platforms para guardar la URL pública del ícono
alter table platforms add column if not exists icon_url text;

-- 2. Bucket de Storage donde se guardan los archivos de ícono
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'platform-icons',
  'platform-icons',
  true, -- público: cualquiera con el link puede ver la imagen (son solo íconos, no datos sensibles)
  2097152, -- límite de 2 MB por archivo
  array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
)
on conflict (id) do nothing;

-- 3. Política temporal (sin auth todavía, igual que el resto de las tablas):
-- permite subir/leer/reemplazar/borrar archivos en este bucket.
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
      and policyname = 'platform-icons: allow all (temporal, sin auth)'
  ) then
    create policy "platform-icons: allow all (temporal, sin auth)"
    on storage.objects for all
    using (bucket_id = 'platform-icons')
    with check (bucket_id = 'platform-icons');
  end if;
end $$;
