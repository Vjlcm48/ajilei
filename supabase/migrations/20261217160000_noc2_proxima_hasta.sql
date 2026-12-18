-- ═══════════════════════════════════════════════════════════════════════════
-- AJILEI · NOC-2 · Tramo A — `noche_estado` devuelve también `proxima_hasta`
-- ═══════════════════════════════════════════════════════════════════════════
-- Ficha AJILEI_NOC-2_Tanda_v1.0.md §1 (tramo A); origen: D-6 del informe de la
-- lámina (`docs/reportes/AJILEI_NOC-2_Lamina_Informe_v1.0.md` §4). Verificación:
-- supabase/pruebas/noc2_verificacion.sql (la de Victor, 9 filas; no deja rastro).
--
-- ── POR QUÉ ────────────────────────────────────────────────────────────────
-- La hoja de la Noche dice «Los sábados de 4 a 8 pm» y «Próxima: …» en la hora del
-- aparato. Con la Noche sin encender, `noche_estado` daba el inicio de la próxima
-- (`proxima_desde`) pero no su fin, y la lámina lo suplía con «inicio + 4 h». El fin
-- ya lo calcula `noche_ventana` (NOC-1, INV-92: la única fuente de la ventana) con
-- los mismos `ajustes_noche` que el inicio; aquí solo se deja de callarlo.
--
-- ── QUÉ CAMBIA ─────────────────────────────────────────────────────────────
--   · `noche_estado()` gana `proxima_hasta` AL FINAL. Lo demás, intacto: sin
--     argumentos, `activa`, `desde`, `hasta`, `proxima_desde` y `ahora` en su orden,
--     el mismo cuerpo, stable, definer, `search_path` vacío, sólo `authenticated`
--     (y `service_role`). Con la Noche encendida, `proxima_*` apuntan a la
--     siguiente, como hoy; apagada, nulas, como hoy; el forzado de un probador
--     copia las próximas de la ventana, como hacía con `proxima_desde`.
--   · Nada más: ni `noche_ventana`, ni `ajustes_noche`, ni los mandos, ni
--     `leer_partida`, ni el libro.
--
-- ── EL CLIENTE QUE YA ESTÁ PUBLICADO ───────────────────────────────────────
-- Lee la fila por nombre (`nocheApi.traducirNoche`): una columna más no le cambia
-- nada. El push puede ir antes que el cliente nuevo.
--
-- ── `drop` + `create` ──────────────────────────────────────────────────────
-- Cambia lo que devuelve: `create or replace` no puede. El `drop` se lleva los
-- permisos y los privilegios por defecto de Supabase abrirían la nueva a `anon`:
-- se reponen como en NOC-1 §9. Va todo en la transacción del push.
--
-- ── EL METRO DE NOC-1 ──────────────────────────────────────────────────────
-- `noc1_verificacion.sql` A5 compara la forma exacta de `noche_estado`: se traduce a
-- la forma nueva en la misma tanda (la referencia se traduce, no se resella).
-- ═══════════════════════════════════════════════════════════════════════════


-- ── 1 · `noche_estado` con `proxima_hasta` ─────────────────────────────────
-- Cuerpo de NOC-1 §3 (`20261129160000_noc1_noche.sql`) con una columna más.
drop function public.noche_estado();

create function public.noche_estado()
returns table (
  activa        boolean,
  desde         timestamptz,
  hasta         timestamptz,
  proxima_desde timestamptz,
  ahora         timestamptz,
  proxima_hasta timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $fn$
#variable_conflict use_column
declare
  v   record;
  a   public.ajustes_noche;
  uid uuid := auth.uid();
begin
  select * into v from public.noche_ventana(now());
  select * into a from public.ajustes_noche x where x.id;
  ahora := now();
  if v.activa then
    activa := true;
    desde := v.desde; hasta := v.hasta;
  elsif v.forzada and uid is not null and uid = any (a.probadores) then
    activa := true;
    desde := now(); hasta := a.forzada_hasta;
  else
    activa := false;
    desde := v.desde; hasta := v.hasta;
  end if;
  proxima_desde := v.proxima_desde;
  proxima_hasta := v.proxima_hasta;
  return next;
end
$fn$;

comment on function public.noche_estado() is
  'NOC-2 · La fila de la franja del lobby: activa, desde, hasta, proxima_desde, la hora del servidor (ahora) y proxima_hasta (el fin de la próxima, de noche_ventana). Apagada: todo nulo menos ahora.';


-- ── 2 · Permisos, como en NOC-1 §9 ─────────────────────────────────────────
revoke execute on function public.noche_estado() from public, anon;
grant  execute on function public.noche_estado() to authenticated, service_role;


-- ═══════════════════════════════════════════════════════════════════════════
-- VERIFICACIÓN — correr DESPUÉS del push en el SQL Editor
-- ═══════════════════════════════════════════════════════════════════════════
-- El guion de Victor es `supabase/pruebas/noc2_verificacion.sql`: se pega ENTERO, se corre
-- una vez y se guarda como «NOC-2 · verificación». Devuelve `prueba | resultado | detalle`
-- con el Grupo A (la forma, apagada, encendida con dos horarios, instantes fijos con los
-- dos cambios de hora, el forzado, la hora del servidor y la Noche en curso) y el Grupo B
-- (la Noche real, leída antes de tocar nada). Cada fila debe decir PASA. No deja rastro: lo que toca de
-- `ajustes_noche` lo deshace la excepción `noc2_deshacer`, y no usa los mandos.
--
-- Copia comentada del guion de Victor, tal como está en `supabase/pruebas/` al escribir esta
-- migración (si difieren, manda el de `supabase/pruebas/`):
-- -- ═══════════════════════════════════════════════════════════════════════════
-- -- AJILEI · NOC-2 · Tramo A — Verificación de `proxima_hasta`
-- -- ═══════════════════════════════════════════════════════════════════════════
-- -- Ficha AJILEI_NOC-2_Tanda_v1.0.md, §1 (tramo A).
-- -- Migración que verifica: supabase/migrations/20261217160000_noc2_proxima_hasta.sql.
-- --
-- -- CÓMO SE USA: se pega ENTERO en el SQL Editor DESPUÉS del push y se corre UNA
-- -- vez. Devuelve UNA tabla `prueba | resultado | detalle`: el Grupo A (la forma
-- -- de `noche_estado`, apagada, encendida con dos horarios, instantes fijos, el
-- -- forzado, la hora del servidor y la Noche en curso) y el Grupo B (la Noche
-- -- real, leída antes de tocar nada). Cada fila debe decir PASA. Guardar la
-- -- consulta como «NOC-2 · verificación».
-- -- Antes del push lo corre `npm run guiones` contra un Postgres en memoria.
-- --
-- -- NO DEJA RASTRO. No fabrica cuentas ni usa los mandos (no escribe en
-- -- `noche_cambios`). Para probar con la Noche encendida cambia `ajustes_noche`
-- -- DENTRO de un bloque que se deshace con la excepción `noc2_deshacer`: al
-- -- acabar, la fila está como antes, encendida o apagada. Aun así va entre
-- -- `begin;` y `rollback;`. No enseña correos ni uuids.
-- --
-- -- LOS INSTANTES (hora de pared de Chicago → UTC), los mismos de NOC-1:
-- --   sáb 12-dic-2026 16:00 CST = 22:00Z · la siguiente, sáb 19 22:00Z → dom 20 02:00Z
-- --   sáb 13-mar-2027 en curso → la del 20-mar cae a las 16:00 CDT = 21:00Z → 01:00Z
-- --   sáb  6-nov-2027 en curso → la del 13-nov cae a las 16:00 CST = 22:00Z → 02:00Z
-- -- ═══════════════════════════════════════════════════════════════════════════
--
-- begin;
--
-- create function pg_temp.noc2_fila(p_o integer, p_c text, p_ok boolean, p_d text)
-- returns jsonb language sql immutable as $fn$
--   select jsonb_build_object('o', p_o, 'c', p_c, 'r', case when coalesce(p_ok, false) then 'PASA' else 'FALLA' end,
--                             'd', coalesce(p_d, '(sin detalle)'))
-- $fn$;
--
-- create function pg_temp.noc2_verificar()
-- returns table (orden integer, prueba text, resultado text, detalle text)
-- language plpgsql
-- as $fn$
-- declare
--   ESTADO constant text := 'public.noche_estado()';
--   -- Dos uuid que no son de nadie: sólo se usan como «probadores» dentro del bloque que se deshace.
--   PROBADOR constant uuid := 'c0c20000-0000-4000-8000-00000000000e';
--   OTRO constant uuid := 'c0c20000-0000-4000-8000-00000000000f';
--
--   f  jsonb := '[]';
--   v  record;
--   w  record;
--   x  record;
--   a  public.ajustes_noche;
--   t1 text; t2 text;
--   n1 bigint;
--   ok1 boolean; ok2 boolean; ok3 boolean; ok4 boolean;
--   d1 timestamptz;
--   s1 numeric;
-- begin
--   begin
--     -- ═══ GRUPO B · la Noche real, leída ANTES de tocar nada ═══════════════
--     -- En el Editor no hay sesión (auth.uid() nulo): la fila es la de un jugador que no es probador.
--
--     -- ── B1 · la próxima Noche de verdad dura lo que dicen los ajustes ──────
--     select * into a from public.ajustes_noche y where y.id;
--     select * into v from public.noche_estado();
--     if a.encendida then
--       ok1 := v.proxima_desde is not null and v.proxima_hasta is not null
--          and v.proxima_hasta - v.proxima_desde = a.hasta - a.desde
--          and v.proxima_desde > v.ahora;
--     else
--       ok1 := v.proxima_desde is null and v.proxima_hasta is null;
--     end if;
--     f := f || pg_temp.noc2_fila(101, 'B1 · la Noche de hoy, sin tocarla: encendida → proxima_hasta − proxima_desde = hasta − desde de ajustes_noche y la próxima aún no empezó; apagada → las dos nulas, como hoy',
--               ok1,
--               format('encendida=%s · día %s %s–%s · activa=%s · próxima %s → %s (UTC)',
--                      a.encendida, a.dia, a.desde, a.hasta, v.activa,
--                      coalesce((v.proxima_desde at time zone 'UTC')::text, 'nula'),
--                      coalesce((v.proxima_hasta at time zone 'UTC')::text, 'nula')));
--
--     -- ═══ GRUPO A · la función ═══════════════════════════════════════════
--
--     -- ── A1 · la forma: los cinco campos de NOC-1 intactos y proxima_hasta al final ──
--     select p.prosecdef, p.provolatile::text, coalesce(p.proconfig @> array['search_path=""'], false)
--       into ok1, t1, ok2
--       from pg_proc p where p.oid = to_regprocedure(ESTADO);
--     t2 := pg_get_function_result(to_regprocedure(ESTADO));
--     select count(*) into n1 from pg_proc p where p.proname = 'noche_estado' and p.pronamespace = 'public'::regnamespace;
--     ok3 := to_regprocedure(ESTADO) is not null
--        and has_function_privilege('authenticated', ESTADO, 'execute')
--        and has_function_privilege('service_role', ESTADO, 'execute')
--        and not has_function_privilege('anon', ESTADO, 'execute');
--     f := f || pg_temp.noc2_fila(1, 'A1 · noche_estado(): una sola, sin argumentos; activa, desde, hasta, proxima_desde y ahora como en NOC-1 y proxima_hasta al final; stable, definer, search_path vacío; authenticated y service_role sí, anon no',
--               n1 = 1 and ok1 and t1 = 's' and ok2 and ok3
--               and t2 = 'TABLE(activa boolean, desde timestamp with time zone, hasta timestamp with time zone, proxima_desde timestamp with time zone, ahora timestamp with time zone, proxima_hasta timestamp with time zone)',
--               format('versiones=%s · definer=%s · %s · search_path vacío=%s · permisos=%s · %s', n1, ok1, t1, ok2, ok3, t2));
--
--     -- ── A2 · apagada: todo nulo menos la hora, como hoy ─────────────────
--     update public.ajustes_noche
--        set encendida = false, dia = 6, desde = '16:00', hasta = '20:00', forzada_hasta = null, probadores = '{}'
--      where id;
--     select count(*) into n1 from public.noche_estado();
--     select * into v from public.noche_estado();
--     f := f || pg_temp.noc2_fila(2, 'A2 · apagada y sin forzar: UNA fila, activa = false, desde, hasta, proxima_desde y proxima_hasta nulas, ahora = now()',
--               n1 = 1 and not v.activa and v.desde is null and v.hasta is null
--               and v.proxima_desde is null and v.proxima_hasta is null and v.ahora = now(),
--               format('filas=%s · activa=%s · proxima_hasta=%s', n1, v.activa, coalesce(v.proxima_hasta::text, 'nula')));
--
--     -- ── A3 · encendida, sábado 16:00–20:00: cuatro horas, la de noche_ventana ──
--     update public.ajustes_noche set encendida = true where id;
--     select * into v from public.noche_estado();
--     select * into w from public.noche_ventana(now());
--     ok1 := v.activa = w.activa and v.desde = w.desde and v.hasta = w.hasta
--        and v.proxima_desde = w.proxima_desde and v.proxima_hasta = w.proxima_hasta;
--     ok2 := v.proxima_hasta - v.proxima_desde = interval '4 hours' and v.proxima_desde > now();
--     -- Sin Noche en curso, la próxima es la misma que desde/hasta; en curso, la de dentro de 7 días de pared.
--     ok3 := case when v.activa
--                 then (v.proxima_desde at time zone 'America/Chicago') = (v.desde at time zone 'America/Chicago') + interval '7 days'
--                 else v.proxima_desde = v.desde and v.proxima_hasta = v.hasta end;
--     f := f || pg_temp.noc2_fila(3, 'A3 · encendida, sábado 16:00–20:00: proxima_hasta − proxima_desde = 4 h; la misma ventana que noche_ventana; la próxima aún no empezó',
--               ok1 and ok2 and ok3,
--               format('igual a la ventana=%s · duración=%s · aún no empezó=%s · próxima=%s · activa=%s',
--                      ok1, v.proxima_hasta - v.proxima_desde, v.proxima_desde > now(), ok3, v.activa));
--
--     -- ── A4 · otro horario: la duración sale de ajustes_noche, no de un 4 fijo ──
--     update public.ajustes_noche set dia = 3, desde = '10:00', hasta = '13:30' where id;
--     select * into v from public.noche_estado();
--     select * into w from public.noche_ventana(now());
--     ok1 := v.proxima_desde = w.proxima_desde and v.proxima_hasta = w.proxima_hasta;
--     ok2 := v.proxima_hasta - v.proxima_desde = interval '3 hours 30 minutes' and v.proxima_desde > now();
--     ok3 := extract(isodow from v.proxima_desde at time zone 'America/Chicago') = 3
--        and (v.proxima_desde at time zone 'America/Chicago')::time = '10:00'
--        and (v.proxima_hasta at time zone 'America/Chicago')::time = '13:30';
--     f := f || pg_temp.noc2_fila(4, 'A4 · miércoles 10:00–13:30: proxima_hasta − proxima_desde = 3 h 30 min, un miércoles de 10:00 a 13:30 de pared de Chicago',
--               ok1 and ok2 and ok3,
--               format('igual a la ventana=%s · duración=%s · aún no empezó=%s · miércoles 10:00–13:30=%s',
--                      ok1, v.proxima_hasta - v.proxima_desde, v.proxima_desde > now(), ok3));
--
--     -- ── A5 · instantes fijos: la próxima, también la semana del cambio de hora ──
--     -- noche_estado no acepta un instante (usa now()); copia la próxima de noche_ventana, que sí:
--     -- A3 y A4 prueban la copia, ésta prueba el cálculo con la hora de pared.
--     update public.ajustes_noche set dia = 6, desde = '16:00', hasta = '20:00' where id;
--     select * into v from public.noche_ventana(timestamptz '2026-12-12 15:00:00 America/Chicago');
--     select * into w from public.noche_ventana(timestamptz '2026-12-12 17:00:00 America/Chicago');
--     ok1 := not v.activa and v.proxima_desde = timestamptz '2026-12-12 22:00:00+00' and v.proxima_hasta = timestamptz '2026-12-13 02:00:00+00';
--     ok2 := w.activa and w.proxima_desde = timestamptz '2026-12-19 22:00:00+00' and w.proxima_hasta = timestamptz '2026-12-20 02:00:00+00';
--     select * into x from public.noche_ventana(timestamptz '2027-03-13 17:00:00 America/Chicago');
--     ok3 := x.activa and x.proxima_desde = timestamptz '2027-03-20 21:00:00+00' and x.proxima_hasta = timestamptz '2027-03-21 01:00:00+00';
--     t1 := format('mar: %s → %s', x.proxima_desde at time zone 'UTC', x.proxima_hasta at time zone 'UTC');
--     select * into x from public.noche_ventana(timestamptz '2027-11-06 19:00:00 America/Chicago');
--     ok4 := x.activa and x.proxima_desde = timestamptz '2027-11-13 22:00:00+00' and x.proxima_hasta = timestamptz '2027-11-14 02:00:00+00';
--     f := f || pg_temp.noc2_fila(5, 'A5 · sáb 12-dic 15:00 → la de hoy (22:00Z–02:00Z); 17:00, en curso → la del 19; 13-mar-2027 → 20-mar 21:00Z–01:00Z (CDT); 6-nov-2027 → 13-nov 22:00Z–02:00Z (CST)',
--               ok1 and ok2 and ok3 and ok4,
--               format('antes=%s · en curso=%s · %s (%s) · nov: %s → %s (%s)', ok1, ok2, t1, ok3,
--                      x.proxima_desde at time zone 'UTC', x.proxima_hasta at time zone 'UTC', ok4));
--
--     -- ── A6 · el forzado de un probador: la próxima sigue siendo la de la ventana ──
--     d1 := now() + interval '2 hours';
--     update public.ajustes_noche set encendida = false, forzada_hasta = d1, probadores = array[PROBADOR] where id;
--     perform set_config('request.jwt.claims', json_build_object('sub', PROBADOR)::text, true);
--     select * into v from public.noche_estado();
--     ok1 := v.activa and v.desde = now() and v.hasta = d1 and v.proxima_desde is null and v.proxima_hasta is null;
--     perform set_config('request.jwt.claims', json_build_object('sub', OTRO)::text, true);
--     select * into w from public.noche_estado();
--     ok2 := not w.activa and w.hasta is null and w.proxima_desde is null and w.proxima_hasta is null;
--     update public.ajustes_noche set encendida = true where id;
--     perform set_config('request.jwt.claims', json_build_object('sub', PROBADOR)::text, true);
--     select * into v from public.noche_estado();
--     select * into x from public.noche_ventana(now());
--     ok3 := v.activa and v.proxima_desde = x.proxima_desde and v.proxima_hasta = x.proxima_hasta
--        and v.proxima_hasta - v.proxima_desde = interval '4 hours';
--     perform set_config('request.jwt.claims', '', true);
--     f := f || pg_temp.noc2_fila(6, 'A6 · forzada: apagada → al probador activa con próximas nulas y al que no lo es todo nulo; encendida → al probador, la próxima de la ventana (4 h)',
--               ok1 and ok2 and ok3,
--               format('apagada, probador=%s · apagada, otro=%s · encendida, probador=%s', ok1, ok2, ok3));
--
--     -- ── A7 · ahora es la hora del servidor ──────────────────────────────
--     select * into v from public.noche_estado();
--     s1 := abs(extract(epoch from (v.ahora - clock_timestamp())));
--     f := f || pg_temp.noc2_fila(7, 'A7 · ahora está a ±5 s del reloj del servidor (clock_timestamp())',
--               s1 <= 5, format('|ahora − reloj| = %s s', round(s1, 3)));
--
--     -- ── A8 · la Noche EN CURSO: noche_estado da la de dentro de 7 días ──
--     -- noche_estado usa now(): para tenerla en curso se pone hoy una ventana de 3 min alrededor
--     -- de ahora, en hora de pared de Chicago. El check de ajustes_noche (desde >= 04:00, sin
--     -- cruzar la medianoche) no lo deja de 23:57 a 4:02 de Chicago: a esa hora la fila lo dice
--     -- en el detalle y no mide (la corrida de Victor, de día, sí mide).
--     t1 := to_char(now() at time zone 'America/Chicago', 'HH24:MI');
--     if (now() at time zone 'America/Chicago')::time >= '04:02' and (now() at time zone 'America/Chicago')::time < '23:57' then
--       update public.ajustes_noche
--          set encendida = true, forzada_hasta = null, probadores = '{}',
--              dia = extract(isodow from now() at time zone 'America/Chicago')::smallint,
--              desde = (date_trunc('minute', now() at time zone 'America/Chicago') - interval '1 minute')::time,
--              hasta = (date_trunc('minute', now() at time zone 'America/Chicago') + interval '2 minutes')::time
--        where id;
--       select * into v from public.noche_estado();
--       ok1 := v.activa and v.desde <= now() and now() < v.hasta
--          and (v.proxima_desde at time zone 'America/Chicago') = (v.desde at time zone 'America/Chicago') + interval '7 days'
--          and (v.proxima_hasta at time zone 'America/Chicago') = (v.hasta at time zone 'America/Chicago') + interval '7 days'
--          and v.proxima_hasta - v.proxima_desde = interval '3 minutes';
--       t2 := format('medido a las %s de Chicago · activa=%s · %s → %s · próxima %s → %s (UTC)', t1, v.activa,
--                    v.desde at time zone 'UTC', v.hasta at time zone 'UTC',
--                    v.proxima_desde at time zone 'UTC', v.proxima_hasta at time zone 'UTC');
--     else
--       ok1 := true;
--       t2 := format('NO MEDIDO a las %s de Chicago: el horario no puede empezar antes de las 4:00 ni cruzar la medianoche; se mide de 4:02 a 23:57', t1);
--     end if;
--     f := f || pg_temp.noc2_fila(8, 'A8 · con la Noche en curso (ventana de 3 min alrededor de ahora; de 4:02 a 23:57 de Chicago): activa, y proxima_desde/proxima_hasta son las de dentro de 7 días de pared',
--               ok1, t2);
--
--     perform set_config('request.jwt.claims', '', true);
--     raise exception 'noc2_deshacer';
--   exception when others then
--     if sqlerrm <> 'noc2_deshacer' then
--       f := f || pg_temp.noc2_fila(999, 'X · el guion se detuvo', false, sqlstate || ' · ' || sqlerrm);
--     end if;
--   end;
--
--   return query select (y ->> 'o')::integer, y ->> 'c', y ->> 'r', y ->> 'd' from jsonb_array_elements(f) y;
-- end
-- $fn$;
--
-- select prueba, resultado, detalle
--   from pg_temp.noc2_verificar()
--  order by orden;
--
-- rollback;
-- ── FIN DE LA COPIA ────────────────────────────────────────────────────────
