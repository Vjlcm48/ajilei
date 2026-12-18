-- ═══════════════════════════════════════════════════════════════════════════
-- AJILEI · NOC-1 · T1 — Verificación de la Noche
-- ═══════════════════════════════════════════════════════════════════════════
-- Ficha AJILEI_NOC-1_T1_v1.0.md, Tramo A §A.5.
-- Migración que verifica: supabase/migrations/20261129160000_noc1_noche.sql.
--
-- CÓMO SE USA: se pega ENTERO en el SQL Editor DESPUÉS del push y se corre UNA
-- vez. Devuelve UNA tabla `prueba | resultado | detalle`: el Grupo A
-- (definiciones, permisos, la ventana con instantes fijos, `noche_estado` y los
-- mandos) y el Grupo B (las sumas vivas contra el libro real). Cada fila debe
-- decir PASA. Guardar la consulta como «NOC-1 · verificación».
-- Antes del push lo corre `npm run guiones` contra un Postgres en memoria.
--
-- NO DEJA RASTRO. No fabrica cuentas ni líneas del libro. Para probar la
-- ventana con instantes fijos ENCIENDE la Noche, la fuerza, cambia los
-- probadores y llama a los mandos DENTRO de un bloque que se deshace con la
-- excepción `noc1_deshacer`: al acabar, `ajustes_noche` y `noche_cambios` están
-- como antes, encendida o apagada. Aun así va entre `begin;` y `rollback;`.
-- No enseña correos ni uuids.
--
-- LOS INSTANTES (hora de pared de Chicago → UTC):
--   sáb 12-dic-2026 16:00 CST = 22:00Z · 20:00 = dom 13 02:00Z (la primera Noche)
--   sáb 13-mar-2027 16:00 CST = 22:00Z · sáb 20-mar-2027 16:00 CDT = 21:00Z (167 h)
--   sáb  6-nov-2027 16:00 CDT = 21:00Z · sáb 13-nov-2027 16:00 CST = 22:00Z (169 h)
-- ═══════════════════════════════════════════════════════════════════════════

begin;

create function pg_temp.noc1_fila(p_o integer, p_c text, p_ok boolean, p_d text)
returns jsonb language sql immutable as $fn$
  select jsonb_build_object('o', p_o, 'c', p_c, 'r', case when coalesce(p_ok, false) then 'PASA' else 'FALLA' end,
                            'd', coalesce(p_d, '(sin detalle)'))
$fn$;

create function pg_temp.noc1_verificar()
returns table (orden integer, prueba text, resultado text, detalle text)
language plpgsql
as $fn$
declare
  MANDOS constant text[] := array[
    'public.noche_interruptor(boolean)',
    'public.noche_horario(smallint, time without time zone, time without time zone)',
    'public.noche_min_sentados(smallint)',
    'public.noche_forzar(timestamp with time zone)',
    'public.noche_probadores(uuid[])'];
  VENTANA constant text := 'public.noche_ventana(timestamp with time zone)';
  ESTADO  constant text := 'public.noche_estado()';
  ANOTAR  constant text := 'public.anotar_puntos_humanos(uuid, uuid, integer, smallint, smallint, boolean)';
  EFECTOS constant text := 'public.aplicar_efectos(uuid, jsonb, boolean)';
  -- Un uuid que no es de nadie: sólo se usa como «probador» dentro del bloque que se deshace.
  PROBADOR constant uuid := 'c0c10000-0000-4000-8000-00000000000e';
  OTRO constant uuid := 'c0c10000-0000-4000-8000-00000000000f';

  f  jsonb := '[]';
  v  record;
  w  record;
  a  public.ajustes_noche;
  t1 text; t2 text; t3 text; t4 text; t5 text;
  n1 bigint; n2 bigint; n3 bigint; n4 bigint;
  ok1 boolean; ok2 boolean; ok3 boolean; ok4 boolean;
  d1 timestamptz; d2 timestamptz;
begin
  begin
    -- ═══ GRUPO A · definiciones y permisos ═══════════════════════════════

    -- ── A1 · las dos tablas, y una sola fila de ajustes ─────────────────
    select string_agg(c.column_name || ':' || c.data_type, ',' order by c.ordinal_position) into t1
      from information_schema.columns c where c.table_schema = 'public' and c.table_name = 'ajustes_noche';
    select string_agg(c.column_name, ',' order by c.ordinal_position) into t2
      from information_schema.columns c where c.table_schema = 'public' and c.table_name = 'noche_cambios';
    select count(*) into n1 from public.ajustes_noche;
    f := f || pg_temp.noc1_fila(1, 'A1 · ajustes_noche con sus 9 columnas y UNA fila; noche_cambios con las suyas',
              t1 = 'id:boolean,encendida:boolean,dia:smallint,desde:time without time zone,hasta:time without time zone,'
                   'min_sentados:smallint,forzada_hasta:timestamp with time zone,probadores:ARRAY,actualizada_en:timestamp with time zone'
              and t2 = 'id,campo,antes,despues,quien,en' and n1 = 1,
              format('filas=%s · ajustes=%s · cambios=%s', n1, t1 is not null, t2));

    -- ── A2 · los check ──────────────────────────────────────────────────
    select string_agg(pg_get_constraintdef(k.oid), ' | ' order by k.conname) into t1
      from pg_constraint k where k.conrelid = 'public.ajustes_noche'::regclass and k.contype = 'c';
    select pg_get_constraintdef(k.oid) into t2
      from pg_constraint k where k.conrelid = 'public.libro_puntos'::regclass and k.conname = 'libro_puntos_noche_chk';
    ok1 := t1 like '%dia >= 1%dia <= 7%' and t1 like '%min_sentados >= 2%min_sentados <= 5%'
       and t1 like '%desde < hasta%' and t1 like '%desde >= ''04:00:00''%' and t1 like '%(id)%';
    ok2 := t2 like '%noche = 0%' and t2 like '%origen = ''humanos''%' and t2 like '%noche = (puntos_base + extra)%';
    f := f || pg_temp.noc1_fila(2, 'A2 · checks: día 1–7, mínimo 2–5, desde < hasta y desde ≥ 04:00; libro: noche = 0 o humanos con base + extra',
              ok1 and ok2, format('ajustes=%s · libro=%s', coalesce(ok1, false), coalesce(t2, '(no existe)')));

    -- ── A3 · RLS y ningún privilegio de tabla para el cliente ───────────
    select count(*) into n1 from pg_class c
     where c.oid in ('public.ajustes_noche'::regclass, 'public.noche_cambios'::regclass) and c.relrowsecurity;
    select count(*) into n2 from pg_policies p where p.schemaname = 'public' and p.tablename in ('ajustes_noche', 'noche_cambios');
    select count(*) into n3
      from unnest(array['anon', 'authenticated']) r, unnest(array['public.ajustes_noche', 'public.noche_cambios']) t,
           unnest(array['select', 'insert', 'update', 'delete']) p
     where has_table_privilege(r, t, p);
    select count(*) into n4 from pg_publication_tables x
     where x.schemaname = 'public' and x.tablename in ('ajustes_noche', 'noche_cambios');
    f := f || pg_temp.noc1_fila(3, 'A3 · las dos tablas con RLS, sin políticas, sin privilegios para anon/authenticated y fuera de Realtime',
              n1 = 2 and n2 = 0 and n3 = 0 and n4 = 0,
              format('RLS=%s de 2 · políticas=%s · privilegios abiertos=%s · en la publicación=%s', n1, n2, n3, n4));

    -- ── A4 · los cinco mandos: definer, search_path vacío, del Editor ───
    select count(*) into n1 from unnest(MANDOS) m
     join pg_proc p on p.oid = to_regprocedure(m)
     where p.prosecdef and p.proconfig @> array['search_path=""'];
    select count(*) into n2 from unnest(MANDOS) m
     where to_regprocedure(m) is not null
       and (has_function_privilege('anon', m, 'execute') or has_function_privilege('authenticated', m, 'execute'));
    f := f || pg_temp.noc1_fila(4, 'A4 · noche_interruptor, _horario, _min_sentados, _forzar y _probadores: definer, sin execute para el cliente',
              n1 = 5 and n2 = 0, format('definer con search_path vacío=%s de 5 · abiertos al cliente=%s', n1, n2));

    -- ── A5 · la ventana es interna; la franja, de authenticated ─────────
    select p.prosecdef, p.provolatile::text into ok1, t1 from pg_proc p where p.oid = to_regprocedure(VENTANA);
    select p.prosecdef, p.provolatile::text into ok2, t2 from pg_proc p where p.oid = to_regprocedure(ESTADO);
    ok3 := to_regprocedure(VENTANA) is not null
       and not has_function_privilege('anon', VENTANA, 'execute') and not has_function_privilege('authenticated', VENTANA, 'execute');
    ok4 := to_regprocedure(ESTADO) is not null
       and has_function_privilege('authenticated', ESTADO, 'execute') and not has_function_privilege('anon', ESTADO, 'execute');
    t3 := pg_get_function_result(to_regprocedure(ESTADO));
    -- NOC-2 (20261217160000_noc2_proxima_hasta.sql): la forma gana `proxima_hasta` al final; los
    -- cinco campos de NOC-1 siguen en su orden. Referencia traducida, no resellada.
    f := f || pg_temp.noc1_fila(5, 'A5 · noche_ventana: stable, invoker, para nadie; noche_estado: stable, definer, sólo authenticated, con ahora (y proxima_hasta desde NOC-2)',
              not ok1 and t1 = 's' and ok2 and t2 = 's' and ok3 and ok4
              and t3 = 'TABLE(activa boolean, desde timestamp with time zone, hasta timestamp with time zone, proxima_desde timestamp with time zone, ahora timestamp with time zone, proxima_hasta timestamp with time zone)',
              format('ventana definer=%s %s cerrada=%s · estado definer=%s %s authenticated=%s · forma=%s',
                     ok1, t1, ok3, ok2, t2, ok4, t3 is not null));

    -- ── A6 · leer_partida trae noche_min, y sigue siendo de service_role ──
    t1 := pg_get_function_result('public.leer_partida(uuid)'::regprocedure);
    ok1 := has_function_privilege('service_role', 'public.leer_partida(uuid)', 'execute')
       and not has_function_privilege('authenticated', 'public.leer_partida(uuid)', 'execute')
       and not has_function_privilege('anon', 'public.leer_partida(uuid)', 'execute');
    select p.prosecdef into ok2 from pg_proc p where p.oid = 'public.leer_partida(uuid)'::regprocedure;
    f := f || pg_temp.noc1_fila(6, 'A6 · leer_partida: las columnas de v1.3 más noche_min smallint; definer; sólo service_role',
              t1 = 'TABLE(estado jsonb, version integer, vencimiento timestamp with time zone, correspondencia jsonb, abandonos smallint[], saldos bigint[], noche_min smallint)'
              and ok1 and ok2, format('%s · permisos=%s · definer=%s', t1, ok1, ok2));

    -- ── A7 · la columna del libro ───────────────────────────────────────
    select c.data_type || ' · nulo=' || c.is_nullable || ' · ' || coalesce(c.column_default, '(sin default)') into t1
      from information_schema.columns c
     where c.table_schema = 'public' and c.table_name = 'libro_puntos' and c.column_name = 'noche';
    f := f || pg_temp.noc1_fila(7, 'A7 · libro_puntos.noche: smallint, not null, default 0',
              t1 = 'smallint · nulo=NO · 0', coalesce(t1, '(no existe)'));

    -- ── A8 · el libro de humanos: un solo anotar, de 6, y aplicar_efectos que lo llama ──
    select count(*) into n1 from pg_proc p where p.proname = 'anotar_puntos_humanos' and p.pronamespace = 'public'::regnamespace;
    select count(*) into n2 from pg_proc p where p.proname = 'aplicar_efectos' and p.pronamespace = 'public'::regnamespace;
    ok1 := to_regprocedure(ANOTAR) is not null
       and not has_function_privilege('anon', ANOTAR, 'execute') and not has_function_privilege('authenticated', ANOTAR, 'execute');
    select p.prosrc like '%anotar_puntos_humanos%' and p.prosrc like '%''noche''%' and p.prosrc like '%manos = a.manos + 1%'
           and p.prosrc like '%anuncio_vuelto%' and p.prosrc like '%recarga_pvp%'
      into ok2 from pg_proc p where p.oid = to_regprocedure(EFECTOS);
    ok3 := not has_function_privilege('authenticated', EFECTOS, 'execute') and not has_function_privilege('anon', EFECTOS, 'execute');
    f := f || pg_temp.noc1_fila(8, 'A8 · anotar_puntos_humanos: una sola versión (6 argumentos, con p_noche); aplicar_efectos la llama con noche; las dos fuera del cliente',
              n1 = 1 and n2 = 1 and ok1 and ok2 and ok3,
              format('anotar=%s versión(es), la de 6 cerrada=%s · aplicar_efectos=%s versión(es), cuerpo=%s, cerrada=%s',
                     n1, ok1, n2, coalesce(ok2, false), ok3));

    -- ── A9 · las dos sumas vivas incluyen noche ─────────────────────────
    select p.prosrc like '%new.puntos_base + new.extra + new.noche%' into ok1
      from pg_proc p where p.oid = 'public.libro_puntos_suma_total()'::regprocedure;
    select p.prosrc like '%sum(l.puntos_base + l.extra + l.noche)%' into ok2
      from pg_proc p where p.oid = 'public.semana_maestros(timestamptz, timestamptz)'::regprocedure;
    f := f || pg_temp.noc1_fila(9, 'A9 · libro_puntos_suma_total y semana_maestros suman puntos_base + extra + noche',
              ok1 and ok2, format('disparador=%s · semana=%s', coalesce(ok1, false), coalesce(ok2, false)));

    -- ── A10 · cómo está la Noche ahora (informativo) ────────────────────
    select * into a from public.ajustes_noche x where x.id;
    select count(*) into n1 from public.noche_cambios;
    f := f || pg_temp.noc1_fila(10, 'A10 · el estado de hoy: una fila de ajustes (el detalle dice cómo está)',
              a.id is not null,
              format('encendida=%s · día %s %s–%s · mínimo %s · forzada=%s · probadores=%s · cambios=%s',
                     a.encendida, a.dia, a.desde, a.hasta, a.min_sentados,
                     coalesce((a.forzada_hasta > now())::text, 'no'), cardinality(a.probadores), n1));

    -- ═══ La ventana, con la Noche encendida a mano (se deshace) ══════════
    update public.ajustes_noche
       set encendida = true, dia = 6, desde = '16:00', hasta = '20:00', min_sentados = 2,
           forzada_hasta = null, probadores = '{}'
     where id;

    -- ── A11 · un segundo antes de la primera Noche ──────────────────────
    select * into v from public.noche_ventana(timestamptz '2026-12-12 15:59:59 America/Chicago');
    f := f || pg_temp.noc1_fila(11, 'A11 · sáb 12-dic-2026 15:59:59 de Chicago: no activa; la de las 22:00Z → 02:00Z es la próxima',
              not v.activa and v.desde = timestamptz '2026-12-12 22:00:00+00' and v.hasta = timestamptz '2026-12-13 02:00:00+00'
              and v.proxima_desde = v.desde and v.proxima_hasta = v.hasta and not v.forzada and v.min_sentados = 2,
              format('activa=%s · %s → %s · próxima %s', v.activa, v.desde at time zone 'UTC', v.hasta at time zone 'UTC',
                     v.proxima_desde at time zone 'UTC'));

    -- ── A12 · las 16:00:00 en punto abren ───────────────────────────────
    select * into v from public.noche_ventana(timestamptz '2026-12-12 16:00:00 America/Chicago');
    f := f || pg_temp.noc1_fila(12, 'A12 · 16:00:00 en punto: activa; la próxima es el sábado 19 a las 22:00Z',
              v.activa and v.desde = timestamptz '2026-12-12 22:00:00+00' and v.hasta = timestamptz '2026-12-13 02:00:00+00'
              and v.proxima_desde = timestamptz '2026-12-19 22:00:00+00' and v.proxima_hasta = timestamptz '2026-12-20 02:00:00+00',
              format('activa=%s · %s → %s · próxima %s', v.activa, v.desde at time zone 'UTC', v.hasta at time zone 'UTC',
                     v.proxima_desde at time zone 'UTC'));

    -- ── A13 · 19:59:59 sigue; 20:00:00 en punto cierra ──────────────────
    select * into v from public.noche_ventana(timestamptz '2026-12-12 19:59:59 America/Chicago');
    select * into w from public.noche_ventana(timestamptz '2026-12-12 20:00:00 America/Chicago');
    f := f || pg_temp.noc1_fila(13, 'A13 · 19:59:59 aún activa; 20:00:00 ya no, y la siguiente es la del 19-dic',
              v.activa and v.hasta = timestamptz '2026-12-13 02:00:00+00'
              and not w.activa and w.desde = timestamptz '2026-12-19 22:00:00+00' and w.proxima_desde = w.desde,
              format('19:59:59 activa=%s · 20:00:00 activa=%s, desde %s', v.activa, w.activa, w.desde at time zone 'UTC'));

    -- ── A14 · marzo de 2027: la semana de 167 h ─────────────────────────
    select * into v from public.noche_ventana(timestamptz '2027-03-13 17:00:00 America/Chicago');
    select * into w from public.noche_ventana(timestamptz '2027-03-13 20:00:00 America/Chicago');
    f := f || pg_temp.noc1_fila(14, 'A14 · sáb 13-mar-2027 16:00 CST = 22:00Z; la del 20 cae a las 16:00 CDT = 21:00Z, 167 h después',
              v.activa and v.desde = timestamptz '2027-03-13 22:00:00+00' and v.proxima_desde = timestamptz '2027-03-20 21:00:00+00'
              and not w.activa and w.desde = timestamptz '2027-03-20 21:00:00+00' and w.hasta = timestamptz '2027-03-21 01:00:00+00'
              and w.desde - v.desde = interval '167 hours',
              format('13-mar %s · 20-mar %s → %s · %s h', v.desde at time zone 'UTC', w.desde at time zone 'UTC',
                     w.hasta at time zone 'UTC', extract(epoch from w.desde - v.desde) / 3600));

    -- ── A15 · noviembre de 2027: la semana de 169 h ─────────────────────
    select * into v from public.noche_ventana(timestamptz '2027-11-06 19:00:00 America/Chicago');
    select * into w from public.noche_ventana(timestamptz '2027-11-10 12:00:00 America/Chicago');
    f := f || pg_temp.noc1_fila(15, 'A15 · sáb 6-nov-2027 16:00 CDT = 21:00Z; la del 13 cae a las 16:00 CST = 22:00Z, 169 h después',
              v.activa and v.desde = timestamptz '2027-11-06 21:00:00+00' and v.hasta = timestamptz '2027-11-07 01:00:00+00'
              and not w.activa and w.desde = timestamptz '2027-11-13 22:00:00+00' and w.hasta = timestamptz '2027-11-14 02:00:00+00'
              and w.desde - v.desde = interval '169 hours',
              format('6-nov %s → %s · 13-nov %s → %s · %s h', v.desde at time zone 'UTC', v.hasta at time zone 'UTC',
                     w.desde at time zone 'UTC', w.hasta at time zone 'UTC', extract(epoch from w.desde - v.desde) / 3600));

    -- ── A16 · apagada: no activa y todo nulo, aun dentro del horario ────
    update public.ajustes_noche set encendida = false where id;
    select * into v from public.noche_ventana(timestamptz '2026-12-12 17:00:00 America/Chicago');
    f := f || pg_temp.noc1_fila(16, 'A16 · apagada, el sábado a las 17:00: activa = false y desde, hasta y próximas nulas',
              not v.activa and v.desde is null and v.hasta is null and v.proxima_desde is null and v.proxima_hasta is null
              and not v.forzada,
              format('activa=%s · desde=%s · próxima=%s · forzada=%s', v.activa, coalesce(v.desde::text, 'nulo'),
                     coalesce(v.proxima_desde::text, 'nulo'), v.forzada));

    -- ── A17 · forzada: vale hasta su hora y NO pone activa ──────────────
    d1 := timestamptz '2026-12-02 12:00:00+00';
    update public.ajustes_noche set forzada_hasta = d1 + interval '1 hour' where id;
    select * into v from public.noche_ventana(d1);
    select * into w from public.noche_ventana(d1 + interval '1 hour');
    f := f || pg_temp.noc1_fila(17, 'A17 · forzada una hora, apagada: forzada en t, ya no en t + 1 h; activa sigue en false',
              v.forzada and not v.activa and not w.forzada and not w.activa and v.desde is null,
              format('t: forzada=%s activa=%s · t+1h: forzada=%s', v.forzada, v.activa, w.forzada));

    -- ── A18 · noche_estado: lo que ve la franja ─────────────────────────
    update public.ajustes_noche set forzada_hasta = null, probadores = array[PROBADOR] where id;
    perform set_config('request.jwt.claims', json_build_object('sub', PROBADOR)::text, true);
    select count(*) into n1 from public.noche_estado();
    select * into v from public.noche_estado();
    ok1 := n1 = 1 and not v.activa and v.desde is null and v.hasta is null and v.proxima_desde is null and v.ahora = now();
    d2 := now() + interval '2 hours';
    update public.ajustes_noche set forzada_hasta = d2 where id;
    select * into v from public.noche_estado();
    ok2 := v.activa and v.desde = now() and v.hasta = d2;
    perform set_config('request.jwt.claims', json_build_object('sub', OTRO)::text, true);
    select * into w from public.noche_estado();
    ok3 := not w.activa and w.hasta is null;
    update public.ajustes_noche set encendida = true, forzada_hasta = null where id;
    select * into w from public.noche_estado();
    select * into v from public.noche_ventana(now());
    ok4 := w.activa = v.activa and w.hasta = v.hasta and w.proxima_desde = v.proxima_desde and w.ahora = now()
       and (w.activa or w.desde = w.proxima_desde);
    perform set_config('request.jwt.claims', '', true);
    f := f || pg_temp.noc1_fila(18, 'A18 · noche_estado: apagada → todo nulo con la hora; forzada → activa sólo para el probador; encendida → la ventana',
              ok1 and ok2 and ok3 and ok4,
              format('apagada=%s · forzada al probador=%s · al que no lo es=%s · encendida=%s', ok1, ok2, ok3, ok4));

    -- ── A19 · los mandos: los rechazos y el rastro ──────────────────────
    update public.ajustes_noche set encendida = false, forzada_hasta = null, probadores = '{}' where id;
    select count(*) into n1 from public.noche_cambios;
    begin t1 := public.noche_forzar(now() + interval '5 hours'); exception when others then t1 := sqlerrm; end;
    t2 := public.noche_forzar(now() + interval '3 hours');
    begin t3 := public.noche_horario(6::smallint, '03:00', '05:00'); exception when check_violation then t3 := 'check'; end;
    begin t4 := public.noche_min_sentados(6::smallint); exception when check_violation then t4 := 'check'; end;
    begin t5 := public.noche_probadores(array[PROBADOR]); exception when others then t5 := sqlerrm; end;
    -- Uno detrás de otro: el orden de un `and` no está garantizado.
    t2 := t2 || ' · ' || public.noche_interruptor(true);
    t2 := t2 || ' · ' || public.noche_interruptor(true);
    t2 := t2 || ' · ' || public.noche_interruptor(false);
    t2 := t2 || ' · ' || public.noche_forzar(null);
    ok1 := t2 = 'forzada · encendida · sin_cambio · apagada · sin_forzar';
    select count(*) into n2 from public.noche_cambios;
    select count(*) into n3 from (select x.campo from public.noche_cambios x order by x.id desc limit 4) u
     where u.campo in ('encendida', 'forzada_hasta');
    begin t1 := t1 || ' / ' || public.noche_horario(6::smallint, '20:00', '16:00'); exception when check_violation then t1 := t1 || ' / check'; end;
    f := f || pg_temp.noc1_fila(19, 'A19 · mandos: forzar > 4 h, horario < 04:00 o al revés, mínimo 6 y un probador sin cuenta se rechazan; cada cambio deja rastro',
              t1 = 'noche_forzar_tope / check' and t3 = 'check' and t4 = 'check'
              and t5 = 'noche_probador_desconocido' and ok1 and n2 - n1 = 4 and n3 = 4,
              format('forzar 5 h/horario al revés → %s · 03:00 → %s · mínimo 6 → %s · probador → %s · forzar 3 h, interruptor ×3, forzar(null) → %s · líneas de rastro +%s',
                     t1, t3, t4, t5, t2, n2 - n1));

    -- ═══ GRUPO B · las sumas vivas contra el libro real ══════════════════

    -- ── B1 · el libro cuadra: cada total = Σ (base + extra + noche) ─────
    select count(*) into n1
      from public.puntos_totales t
      cross join lateral (
        select coalesce(sum(l.puntos_base + l.extra + l.noche), 0) as puntos, count(*) as manos
          from public.libro_puntos l where l.jugador_id = t.jugador_id) s
     where t.puntos <> s.puntos or t.manos <> s.manos;
    select count(*) into n2 from public.puntos_totales;
    f := f || pg_temp.noc1_fila(101, 'B1 · el libro cuadra con la Noche: cada total = Σ (puntos_base + extra + noche) de su libro',
              n1 = 0, format('totales descuadrados=%s · totales revisados=%s', n1, n2));

    -- ── B2 · las líneas de Noche que hay, y que ninguna es de las IAS ───
    select count(*) filter (where l.noche > 0), count(*) filter (where l.noche > 0 and l.origen = 'humanos' and l.noche = l.puntos_base + l.extra),
           count(*) filter (where l.noche > 0 and l.origen = 'ias'), count(*)
      into n1, n2, n3, n4 from public.libro_puntos l;
    f := f || pg_temp.noc1_fila(102, 'B2 · toda línea con noche > 0 es de humanos y vale base + extra; ninguna de las IAS',
              n1 = n2 and n3 = 0, format('líneas=%s · con noche=%s · bien formadas=%s · de las IAS=%s', n4, n1, n2, n3));

    -- ── B3 · «Esta semana» suma la Noche ────────────────────────────────
    select s.desde, s.hasta into d1, d2 from public.semana_chicago(now()) s;
    select coalesce(array_agg(format('%s|%s', x.jugador_id, x.cifra) order by x.jugador_id), '{}') into t1
      from public.semana_maestros(d1, d2) x;
    select coalesce(array_agg(format('%s|%s', y.jugador_id, y.cifra) order by y.jugador_id), '{}') into t2
      from (select l.jugador_id, sum(l.puntos_base + l.extra + l.noche)::bigint as cifra
              from public.libro_puntos l where l.creado_en >= d1 and l.creado_en < d2 group by l.jugador_id) y;
    f := f || pg_temp.noc1_fila(103, 'B3 · semana_maestros de la semana en curso = Σ (base + extra + noche) escrita a mano',
              t1 = t2, format('jugadores esta semana=%s · coinciden=%s', cardinality(t1::text[]), t1 = t2));

    perform set_config('request.jwt.claims', '', true);
    raise exception 'noc1_deshacer';
  exception when others then
    if sqlerrm <> 'noc1_deshacer' then
      f := f || pg_temp.noc1_fila(999, 'X · el guion se detuvo', false, sqlstate || ' · ' || sqlerrm);
    end if;
  end;

  return query select (x ->> 'o')::integer, x ->> 'c', x ->> 'r', x ->> 'd' from jsonb_array_elements(f) x;
end
$fn$;

select prueba, resultado, detalle
  from pg_temp.noc1_verificar()
 order by orden;

rollback;
