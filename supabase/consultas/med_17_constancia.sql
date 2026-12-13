-- MED · 17 · La constancia día a día
-- Contesta: por semana y por día del ciclo (1, 2 o 3 de 3), qué parte volvió al día siguiente.
-- Definiciones: día y semana de Chicago. Cada fila `ingreso` es un día de una cuenta; su racha da el día
--   del ciclo: 1, 2, 3 y otra vez 1 (tras cobrar, la racha 4 es día 1). Volver = la misma cuenta tiene
--   `ingreso` justo el día siguiente. Solo se miden los días cuyo día siguiente ya terminó: faltan los
--   ingresos de hoy y de ayer. El recordatorio no tiene evento propio: se compara con las semanas de
--   antes de LLE-1 (12-dic-2026).
-- Lee: public.eventos
-- Ventana: últimas 12 semanas; solo las filas con ingresos.
-- Columnas: semana, dia_del_ciclo, ingresos, volvieron_al_dia_siguiente, pct_volvieron
with ingresos as (
  select distinct on (e.jugador_id, public.dia_chicago(e.creado_en))
         e.jugador_id,
         public.dia_chicago(e.creado_en)   as dia,
         (e.datos ->> 'racha')::integer    as racha
    from public.eventos e
   where e.tipo = 'ingreso' and e.jugador_id is not null
   order by e.jugador_id, public.dia_chicago(e.creado_en), e.id desc
),
medidos as (
  select date_trunc('week', i.dia::timestamp)::date as semana,
         (i.racha - 1) % 3 + 1                      as dia_del_ciclo,
         exists (select 1 from ingresos s where s.jugador_id = i.jugador_id and s.dia = i.dia + 1) as volvio
    from ingresos i
   where i.racha >= 1
     and i.dia + 1 < public.dia_chicago(now())
     and i.dia >= date_trunc('week', public.dia_chicago(now())::timestamp)::date - 77
)
select semana, dia_del_ciclo,
       count(*)                       as ingresos,
       count(*) filter (where volvio) as volvieron_al_dia_siguiente,
       round(100.0 * count(*) filter (where volvio) / count(*), 1) as pct_volvieron
  from medidos
 group by semana, dia_del_ciclo
 order by semana desc, dia_del_ciclo;
