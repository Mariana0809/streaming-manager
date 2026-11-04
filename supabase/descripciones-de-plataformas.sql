-- Streaming Manager: descripciones iniciales para el catálogo público.
-- Ejecutar en Supabase (SQL Editor), después de descripcion-de-plataforma.sql.
-- Se puede ejecutar más de una vez.
--
-- Rellena las plataformas sin descripción y reemplaza las de la versión anterior de
-- este script. Si usted ya escribió una distinta en el panel, NO se toca.
-- Hablan de lo que caracteriza a cada servicio y no prometen calidad de imagen ni
-- número de pantallas, porque eso depende del plan de cada cuenta.
-- Cualquiera se puede cambiar después desde el formulario de la plataforma.

update public.platforms
set description = 'Series originales como Stranger Things, películas, documentales y anime en un solo lugar.'
where name = 'Netflix'
  and (description is null or description = 'Series, películas y documentales originales para ver cuando quiera.');

update public.platforms
set description = 'Originales de Amazon como The Boys y Los Anillos de Poder, además de películas y series.'
where name = 'Prime Video'
  and (description is null or description = 'Películas, series y originales de Amazon para ver cuando quiera.');

update public.platforms
set description = 'Disney, Pixar, Marvel, Star Wars y National Geographic, con series como The Mandalorian.'
where name = 'Disney+'
  and (description is null or description = 'Disney, Pixar, Marvel, Star Wars y National Geographic en un solo lugar.');

update public.platforms
set description = 'Las series de HBO como Game of Thrones y The Last of Us, más estrenos de Warner Bros. y DC.'
where name = 'HBO MAX'
  and (description is null or description = 'Series y películas de HBO, Warner Bros. y DC, además de grandes estrenos.');

-- Resultado (solo lee): cada plataforma con su descripción.
select name as plataforma, description as descripcion from public.platforms order by name;
