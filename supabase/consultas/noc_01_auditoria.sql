-- NOC · 01 · Auditoría de una Noche
-- Contesta: quién sumó en la Noche y si alguna pareja farmeó: una fila por grupo de sentados,
--   con sus partidas, manos y puntos de Noche, el ritmo más rápido y quién ganó cuántas.
-- Definiciones: mano de Noche = línea del libro con `origen = 'humanos'` y `noche > 0`. El ritmo es
--   la mediana de segundos entre dos manos de Noche seguidas de la misma partida (por `mano`), y
--   la fila da la más rápida de las partidas del grupo. Los puntos son `puntos_base + extra + noche`.
--   Una cuenta borrada sale como «(borrada)».
-- Lee: public.libro_puntos, public.partida_asientos, public.profiles
-- Ventana: las DOS FECHAS de `parametros` (hora de pared de Chicago), más 2 h de holgura al final:
--   la mano repartida a las 19:59 es de Noche y cierra después de las 20:00.
-- Columnas: grupo, asientos, partidas, manos_noche, puntos_totales, seg_mediana_mas_rapida, ganadores_por_partida
--
-- USO (Rankings v1.4 §10, Noche v1.0 §9): correr el DOMINGO tras cada Noche, cambiando
-- solo las dos fechas de `parametros`. Es la única consulta de la carpeta con parámetros.
-- Señales de abuso: `asientos = 2`, `seg_mediana_mas_rapida` por debajo de unos 20 s, y el
-- mismo grupo en muchas partidas. El libro no guarda CÓMO se ganó la mano: lo que delata la
-- pareja es el ritmo y que se repita (informe de la Fase 0 de NOC-1, I.1 e I.2).
-- Solo lectura: no crea nada ni deja rastro.
with parametros as (   -- ← CAMBIAR AQUÍ: el inicio y el fin de la Noche, en hora de pared de Chicago
  select timestamp '2026-12-12 16:00' as desde_chicago,
         timestamp '2026-12-12 20:00' as hasta_chicago
),
ventana as (
  select p.desde_chicago at time zone 'America/Chicago'                      as desde,
         p.hasta_chicago at time zone 'America/Chicago' + interval '2 hours' as hasta
    from parametros p
),
n as (         -- las líneas de Noche de la ventana
  select l.*
    from public.libro_puntos l, ventana v
   where l.origen = 'humanos' and l.noche > 0
     and l.creado_en >= v.desde and l.creado_en < v.hasta
),
mesa as (      -- quiénes estaban sentados en cada partida con manos de Noche
  select a.sala_id,
         array_agg(coalesce(p.username, '(borrada)') order by coalesce(p.username, '')) as sentados,
         count(*) as asientos
    from public.partida_asientos a
    left join public.profiles p on p.id = a.uid
   where a.sala_id in (select distinct mesa_id from n)
   group by a.sala_id
),
por_mesa as (  -- una fila por partida: manos, puntos y la mediana de segundos entre manos seguidas
  select r.mesa_id, count(*) as manos, sum(r.pts) as puntos,
         percentile_cont(0.5) within group (order by r.seg) filter (where r.seg is not null) as seg_mediana
    from (select n.mesa_id, n.puntos_base + n.extra + n.noche as pts,
                 extract(epoch from n.creado_en - lag(n.creado_en) over (partition by n.mesa_id order by n.mano)) as seg
            from n) r
   group by r.mesa_id
),
ganadores as ( -- quién ganó cuántas, por partida
  select x.mesa_id, string_agg(coalesce(p.username, '(borrada)') || ':' || x.c, ', ' order by x.c desc) as lista
    from (select mesa_id, jugador_id, count(*) as c from n group by mesa_id, jugador_id) x
    left join public.profiles p on p.id = x.jugador_id
   group by x.mesa_id
)
select m.sentados                             as grupo,
       m.asientos,
       count(*)                               as partidas,
       sum(pm.manos)                          as manos_noche,
       sum(pm.puntos)                         as puntos_totales,
       round(min(pm.seg_mediana)::numeric, 1) as seg_mediana_mas_rapida,
       string_agg(g.lista, ' | ')             as ganadores_por_partida
  from por_mesa pm
  join mesa m           on m.sala_id = pm.mesa_id
  left join ganadores g on g.mesa_id = pm.mesa_id
 group by m.sentados, m.asientos
 order by puntos_totales desc;
