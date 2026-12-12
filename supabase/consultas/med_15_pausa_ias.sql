-- MED · 15 · La pausa de anuncio contra las IAS
-- Contesta: por semana, reto y mano (7, 14, 21…), cuántos omiten, a qué segundo, y cuántos la ven entera.
-- Definiciones: cada `anuncio_ia_inicio` es una pausa de UN jugador y sale por una de tres puertas, que
--   suman 100 %: `anuncio_ia_omitido` (con su segundo: ms con la página a la vista, mediana y p90);
--   completa = `anuncio_ia_vuelto` (vencieron los 30 s); y sin cierre = cerró o recargó la página con
--   la pausa abierta (o la tiene abierta ahora). Semana de Chicago, la de cada evento: una pausa que
--   cruce la medianoche del domingo cuenta su inicio en una semana y su cierre en la otra.
--   Ni el Premium ni la partida guiada tienen pausa.
-- Lee: public.eventos
-- Ventana: últimas 12 semanas; solo las filas con pausas.
-- Columnas: semana, reto, mano, pausas, omitieron, pct_omitieron, segundo_mediana, segundo_p90, completas, pct_completas, sin_cierre, pct_sin_cierre
with filas as (
  select date_trunc('week', public.dia_chicago(e.creado_en)::timestamp)::date as semana,
         e.tipo,
         e.datos ->> 'reto'            as reto,
         (e.datos ->> 'mano')::integer as mano,
         (e.datos ->> 'ms')::integer   as ms
    from public.eventos e
   where e.tipo in ('anuncio_ia_inicio', 'anuncio_ia_omitido', 'anuncio_ia_vuelto')
     and e.creado_en >= now() - interval '13 weeks'
),
cifras as (
  select semana, reto, mano,
         count(*) filter (where tipo = 'anuncio_ia_inicio')  as pausas,
         count(*) filter (where tipo = 'anuncio_ia_omitido') as omitieron,
         count(*) filter (where tipo = 'anuncio_ia_vuelto')  as completas,
         percentile_cont(0.5) within group (order by ms) filter (where tipo = 'anuncio_ia_omitido') / 1000 as mediana,
         percentile_cont(0.9) within group (order by ms) filter (where tipo = 'anuncio_ia_omitido') / 1000 as p90
    from filas
   where semana >= date_trunc('week', public.dia_chicago(now())::timestamp)::date - 77
   group by semana, reto, mano
)
select semana, reto, mano, pausas,
       omitieron, round(100.0 * omitieron / pausas, 1) as pct_omitieron,
       round(mediana::numeric, 1)                      as segundo_mediana,
       round(p90::numeric, 1)                          as segundo_p90,
       completas, round(100.0 * completas / pausas, 1) as pct_completas,
       greatest(pausas - omitieron - completas, 0)     as sin_cierre,
       round(100.0 * greatest(pausas - omitieron - completas, 0) / pausas, 1) as pct_sin_cierre
  from cifras
 where pausas > 0
 order by semana desc, case reto when 'basico' then 1 when 'avanzado' then 2 else 3 end, mano;
