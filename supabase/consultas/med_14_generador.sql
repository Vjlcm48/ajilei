-- MED · 14 · Generador: la invitación por semana
-- Contesta: cuántos invitan, cuántos llegan por un enlace, cuántos le pagan al que invitó y cuántos se
--   rechazan, por semana (GEN-1 1b+1c).
-- Definiciones: semana de Chicago, de lunes a domingo. Invitadores activos = cuentas distintas con
--   `invitacion_enviada` en la semana; invitaciones enviadas = esos eventos. Registrados por invitación =
--   altas con `?inv=` cuyo invitado cobró (`invitaciones.estado` registrado, pagada o tope) por
--   `creado_en`. Pagadas = invitaciones que le pagaron al invitador, por `pagada_en`. Rechazadas, por
--   estado y por `creado_en`: tope (el invitado cobró; el invitador ya tenía 20), misma_huella,
--   codigo_invalido y ya_cobrada. k = registrados por invitación / invitadores activos (nulo sin
--   invitadores). Una invitación se va con la cuenta del invitado si éste la borra.
-- Lee: public.eventos, public.invitaciones
-- Ventana: últimas 12 semanas de Chicago, con las semanas en cero.
-- Columnas: semana, invitadores_activos, invitaciones_enviadas, registrados_por_invitacion, pagadas, rechazadas_tope, rechazadas_misma_huella, rechazadas_codigo_invalido, rechazadas_ya_cobrada, k
with semanas as (
  select (date_trunc('week', public.dia_chicago(now())::timestamp)
          - make_interval(weeks => n))::date as semana
    from generate_series(0, 11) as n
),
enviadas as (
  select date_trunc('week', public.dia_chicago(e.creado_en)::timestamp)::date as semana,
         count(distinct e.jugador_id) as invitadores,
         count(*) as enviadas
    from public.eventos e
   where e.tipo = 'invitacion_enviada'
   group by 1
),
altas as (
  select date_trunc('week', public.dia_chicago(i.creado_en)::timestamp)::date as semana,
         count(*) filter (where i.estado in ('registrado', 'pagada', 'tope')) as registrados,
         count(*) filter (where i.estado = 'tope') as tope,
         count(*) filter (where i.estado = 'misma_huella') as misma_huella,
         count(*) filter (where i.estado = 'codigo_invalido') as codigo_invalido,
         count(*) filter (where i.estado = 'ya_cobrada') as ya_cobrada
    from public.invitaciones i
   group by 1
),
pagos as (
  select date_trunc('week', public.dia_chicago(i.pagada_en)::timestamp)::date as semana,
         count(*) as pagadas
    from public.invitaciones i
   where i.estado = 'pagada' and i.pagada_en is not null
   group by 1
)
select s.semana,
       coalesce(e.invitadores, 0) as invitadores_activos,
       coalesce(e.enviadas, 0) as invitaciones_enviadas,
       coalesce(a.registrados, 0) as registrados_por_invitacion,
       coalesce(p.pagadas, 0) as pagadas,
       coalesce(a.tope, 0) as rechazadas_tope,
       coalesce(a.misma_huella, 0) as rechazadas_misma_huella,
       coalesce(a.codigo_invalido, 0) as rechazadas_codigo_invalido,
       coalesce(a.ya_cobrada, 0) as rechazadas_ya_cobrada,
       round(1.0 * coalesce(a.registrados, 0) / nullif(e.invitadores, 0), 2) as k
  from semanas s
  left join enviadas e on e.semana = s.semana
  left join altas a on a.semana = s.semana
  left join pagos p on p.semana = s.semana
 order by s.semana desc;
