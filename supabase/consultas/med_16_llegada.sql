-- MED · 16 · La llegada
-- Contesta: por semana, cuántas cuentas nuevas vieron La llegada, tocaron la moneda y por dónde salieron.
-- Definiciones: semana de Chicago, la de profiles.created_at: todo se cuenta por cuenta y en la semana de
--   su registro. la_vieron = `llegada_mostrada`; tocaron = `llegada_regalo`; aprende = `llegada_aprende`;
--   al_lobby = `llegada_lobby` («Ir al lobby» o «Ir a tu mesa»); sin_salida = la vio y no pulsó ningún
--   botón de salida. Porcentajes sobre la_vieron. No la ve quien repite correo (sin bono) ni quien cambia
--   de aparato antes del primer lobby. cobraron_guiada = tiene un movimiento `premio_guiada`, la jugara
--   cuando la jugara. volvieron_d1 = tiene `ingreso` el día siguiente al registro; hoy y ayer aún no cuentan.
-- Lee: public.profiles, public.eventos, public.movimientos
-- Ventana: últimas 12 semanas; solo las semanas con cuentas nuevas.
-- Columnas: semana, cuentas_nuevas, la_vieron, tocaron, pct_tocaron, aprende, pct_aprende, al_lobby, sin_salida, cobraron_guiada, volvieron_d1
with cuentas as (
  select p.id,
         public.dia_chicago(p.created_at) as registro,
         date_trunc('week', public.dia_chicago(p.created_at)::timestamp)::date as semana
    from public.profiles p
   where public.dia_chicago(p.created_at)
         >= date_trunc('week', public.dia_chicago(now())::timestamp)::date - 77
),
pasos as (
  select e.jugador_id,
         bool_or(e.tipo = 'llegada_mostrada') as vio,
         bool_or(e.tipo = 'llegada_regalo')   as toco,
         bool_or(e.tipo = 'llegada_aprende')  as aprende,
         bool_or(e.tipo = 'llegada_lobby')    as lobby
    from public.eventos e
   where e.tipo in ('llegada_mostrada', 'llegada_regalo', 'llegada_aprende', 'llegada_lobby')
   group by e.jugador_id
),
filas as (
  select c.semana,
         coalesce(s.vio, false)     as vio,
         coalesce(s.toco, false)    as toco,
         coalesce(s.aprende, false) as aprende,
         coalesce(s.lobby, false)   as lobby,
         exists (select 1 from public.movimientos m
                  where m.jugador_id = c.id and m.tipo = 'premio_guiada') as guiada,
         exists (select 1 from public.eventos e
                  where e.jugador_id = c.id and e.tipo = 'ingreso'
                    and public.dia_chicago(e.creado_en) = c.registro + 1
                    and c.registro + 1 < public.dia_chicago(now())) as d1
    from cuentas c
    left join pasos s on s.jugador_id = c.id
)
select semana,
       count(*)                                          as cuentas_nuevas,
       count(*) filter (where vio)                       as la_vieron,
       count(*) filter (where toco)                      as tocaron,
       round(100.0 * count(*) filter (where toco)    / nullif(count(*) filter (where vio), 0), 1) as pct_tocaron,
       count(*) filter (where aprende)                   as aprende,
       round(100.0 * count(*) filter (where aprende) / nullif(count(*) filter (where vio), 0), 1) as pct_aprende,
       count(*) filter (where lobby)                     as al_lobby,
       count(*) filter (where vio and not aprende and not lobby) as sin_salida,
       count(*) filter (where guiada)                    as cobraron_guiada,
       count(*) filter (where d1)                        as volvieron_d1
  from filas
 group by semana
 order by semana desc;
