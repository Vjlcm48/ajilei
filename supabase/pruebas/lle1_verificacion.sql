-- ═══════════════════════════════════════════════════════════════════════════
-- AJILEI · LLE-1 · Verificación de los eventos de La llegada
-- ═══════════════════════════════════════════════════════════════════════════
-- Ficha AJILEI_LLE-1_Tanda_v1.0.md §2, decisión D-6 (Victor, 12-dic).
-- Migración que verifica: supabase/migrations/20261212200000_lle1_eventos.sql.
--
-- CÓMO SE USA: se pega ENTERO en el SQL Editor DESPUÉS del `db push`, se corre
-- UNA vez y se guarda como «LLE-1 · verificación». Devuelve UNA tabla
-- `prueba | resultado | detalle` (7 filas): el Grupo A (la definición) y el
-- Grupo B (lo que acepta y lo que no). Cada fila debe decir PASA.
-- Antes del push lo corre `npm run guiones` contra un Postgres en memoria.
--
-- NO ESCRIBE NADA EN LA BASE y no enseña correos, nombres ni uuids. Las
-- llamadas de B1 a B4 no van a `registrar_evento`: el guion toma su cuerpo
-- DESPLEGADO (su `prosrc`), lo copia a una función de `pg_temp` que lee y
-- escribe dos tablas temporales en vez de `public.profiles` y `public.eventos`
-- (y un jugador fabricado en vez de `auth.uid()`), y llama a esa copia. La copia
-- y las tablas se crean dentro de la función y se deshacen con ella
-- (`lle1_deshacer`); además, todo va entre `begin;` … `rollback;`.
--
-- SI LA FUNCIÓN CAMBIA DE FORMA, el guion no adivina: la fila A1, la A2 o la X
-- dicen FALLA.
-- ═══════════════════════════════════════════════════════════════════════════

begin;

create function pg_temp.lle1_verificar()
returns table (orden numeric, prueba text, resultado text, detalle text)
language plpgsql
as $fn$
declare
  J constant uuid := 'a1010000-0000-4000-8000-000000000001';  -- no es una cuenta

  v_o numeric[] := '{}';
  v_p text[]    := '{}';
  v_r text[]    := '{}';
  v_d text[]    := '{}';

  src text; t1 text; t2 text;
  n  bigint; n1 bigint; n2 bigint;
  ok1 boolean; ok2 boolean; ok3 boolean;
begin
  begin
    -- ═══ GRUPO A · la definición ═════════════════════════════════════════

    -- ── A1 · la misma firma y los mismos permisos ────────────────────────
    select count(*) into n from pg_proc f join pg_namespace s on s.oid = f.pronamespace
     where s.nspname = 'public' and f.proname = 'registrar_evento';
    select f.prosrc,
           f.prosecdef and f.provolatile = 'v' and f.prorettype = 'boolean'::regtype
           and f.proconfig @> array['search_path=""']
      into src, ok1
      from pg_proc f where f.oid = to_regprocedure('public.registrar_evento(text, jsonb)');
    ok2 := has_function_privilege('authenticated', 'public.registrar_evento(text, jsonb)', 'execute')
       and not has_function_privilege('anon', 'public.registrar_evento(text, jsonb)', 'execute');
    v_o := v_o || 1; v_p := v_p || 'A1 · registrar_evento(text, jsonb): una firma, boolean, definer, search_path vacío; authenticated sí, anon no'::text;
    v_r := v_r || case when n = 1 and coalesce(ok1, false) and ok2 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('firmas=%s · con su forma=%s · permisos=%s', n, coalesce(ok1::text, 'no existe'), ok2);

    -- ── A2 · la lista blanca: los cuatro nuevos, delante ─────────────────
    -- La de ASI-1 sigue letra por letra (fila A7 de «ASI-1 · verificación») y
    -- `anuncio_ia_vuelto` sigue cerrando el paréntesis (fila A2 de «ANU-1 · verificación»).
    -- GEN-1 1b+1c puso `invitacion_enviada` delante de los cuatro, con el mismo molde
    -- (`20261218220000_gen1_invitacion.sql` §11): los cuatro siguen juntos y en su orden, justo
    -- detrás de él; lo que esta fila mide —que nadie los movió ni los partió— no cambia.
    ok1 := src like '%not in (''invitacion\_enviada'', ''llegada\_mostrada'', ''llegada\_regalo'', ''llegada\_aprende'', ''llegada\_lobby'', ''pvp\_reconexion'', %';
    ok2 := src like '%''pvp\_reconexion'', ''mia\_abrir'', ''mia\_idea'', ''mia\_ocultar'', ''mia\_mostrar'', ''anuncio\_ia\_inicio'', ''anuncio\_ia\_omitido'', ''anuncio\_ia\_vuelto'')%';
    ok3 := src not like '%''constancia\_recordatorio''%' and src not like '%''ingreso''%' and src not like '%''medicion\_invalida''%';
    v_o := v_o || 2; v_p := v_p || 'A2 · la lista blanca abre con invitacion_enviada (GEN-1) y los cuatro llegada_*, sigue letra por letra con la de ASI-1 y ANU-1 y la cierra anuncio_ia_vuelto; sin constancia_recordatorio ni los que escribe el servidor'::text;
    v_r := v_r || case when ok1 and ok2 and ok3 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('los cuatro delante=%s · la de antes=%s · sin los de fuera=%s', ok1, ok2, ok3);

    -- ═══ GRUPO B · el cuerpo desplegado, sobre tablas temporales ═════════
    create temp table lle1_profiles (id uuid not null);
    create temp table lle1_eventos (
      id bigint generated always as identity, jugador_id uuid, tipo text not null,
      creado_en timestamptz not null default now(), datos jsonb not null default '{}'::jsonb);
    n  := (length(src) - length(replace(src, 'public.eventos', ''))) / length('public.eventos');
    n1 := (length(src) - length(replace(src, 'public.profiles', ''))) / length('public.profiles');
    n2 := (length(src) - length(replace(src, 'auth.uid()', ''))) / length('auth.uid()');
    if n <> 2 or n1 <> 1 or n2 <> 1 then
      raise exception 'registrar_evento cambió de forma: eventos %, profiles %, auth.uid() % (se esperaban 2, 1 y 1)', n, n1, n2;
    end if;
    execute format('create function pg_temp.lle1_registrar(p_tipo text, p_datos jsonb default ''{}''::jsonb) '
                   'returns boolean language plpgsql volatile set search_path = '''' as %L',
                   replace(replace(replace(src, 'public.eventos', 'pg_temp.lle1_eventos'),
                                   'public.profiles', 'pg_temp.lle1_profiles'),
                           'auth.uid()', quote_literal(J) || '::uuid'));
    insert into pg_temp.lle1_profiles (id) values (J);

    -- ── B1 · los cuatro, con las dos vías ────────────────────────────────
    select string_agg(pg_temp.lle1_registrar(t.tipo, jsonb_build_object('via', v.via))::text, ',') into t1
      from unnest(array['llegada_mostrada', 'llegada_regalo', 'llegada_aprende', 'llegada_lobby']) as t(tipo)
     cross join unnest(array['lobby', 'sala']) as v(via);
    select count(distinct (e.tipo, e.datos)) filter (where e.jugador_id = J and e.datos ->> 'via' in ('lobby', 'sala')) into n
      from pg_temp.lle1_eventos e;
    v_o := v_o || 101; v_p := v_p || 'B1 · llegada_mostrada, llegada_regalo, llegada_aprende y llegada_lobby, con via lobby y con via sala: los ocho aceptados y escritos tal cual, con su jugador'::text;
    v_r := v_r || case when t1 = array_to_string(array_fill('true'::text, array[8]), ',') and n = 8 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('aceptados=%s de 8 · filas distintas=%s de 8', (length(t1) - length(replace(t1, 'true', ''))) / 4, n);

    -- ── B2 · una vía mala o un tipo que no existe: false y sin fila ──────
    delete from pg_temp.lle1_eventos;
    select string_agg(pg_temp.lle1_registrar(c.tipo, c.datos)::text, ',' order by c.i), count(*) into t1, n
      from (values
        (1,  'llegada_mostrada', '{}'::jsonb),                              -- sin vía
        (2,  'llegada_mostrada', '{"via":"cfg"}'::jsonb),                   -- una vía que no existe
        (3,  'llegada_regalo',   '{"via":"Lobby"}'::jsonb),
        (4,  'llegada_regalo',   '{"via":""}'::jsonb),
        (5,  'llegada_aprende',  '{"via":null}'::jsonb),
        (6,  'llegada_aprende',  '{"via":1}'::jsonb),
        (7,  'llegada_lobby',    '{"via":"sala","texto":"hola"}'::jsonb),   -- una clave de más
        (8,  'llegada_lobby',    '{"pantalla":"lobby"}'::jsonb),            -- otra clave
        (9,  'llegada_lobby',    '["sala"]'::jsonb),                        -- no es un objeto
        (10, 'llegada_otra',     '{"via":"lobby"}'::jsonb),                 -- un tipo desconocido
        (11, 'constancia_recordatorio', '{"via":"lobby"}'::jsonb)) as c(i, tipo, datos);
    select count(*) into n1 from pg_temp.lle1_eventos;
    v_o := v_o || 102; v_p := v_p || 'B2 · nueve datos malos (sin via, via que no es lobby ni sala, una clave de más u otra, no objeto) y dos tipos desconocidos → false y sin fila'::text;
    v_r := v_r || case when n = 11 and t1 = array_to_string(array_fill('false'::text, array[11]), ',') and n1 = 0 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('rechazados=%s de 11 · filas escritas=%s', (length(t1) - length(replace(t1, 'false', ''))) / 5, n1);

    -- ── B3 · los ocho de antes siguen igual ──────────────────────────────
    select string_agg(pg_temp.lle1_registrar(c.tipo, c.datos)::text, ',' order by c.i) into t1
      from (values
        (1, 'pvp_reconexion',     '{"via":"canal","otra":"Libre"}'::jsonb),
        (2, 'mia_abrir',          '{"pantalla":"lobby"}'::jsonb),
        (3, 'mia_idea',           '{"clave":"lobby.ias"}'::jsonb),
        (4, 'mia_ocultar',        '{"via":"lanzar"}'::jsonb),
        (5, 'mia_mostrar',        '{"via":"cfg"}'::jsonb),
        (6, 'anuncio_ia_inicio',  '{"mano":7,"reto":"basico"}'::jsonb),
        (7, 'anuncio_ia_omitido', '{"mano":7,"reto":"basico","ms":5230}'::jsonb),
        (8, 'anuncio_ia_vuelto',  '{"mano":14,"reto":"pro","ms":30000}'::jsonb)) as c(i, tipo, datos);
    select string_agg(pg_temp.lle1_registrar(c.tipo, c.datos)::text, ',' order by c.i) into t2
      from (values
        (1, 'mia_idea',          '{"clave":"un texto con espacios"}'::jsonb),
        (2, 'anuncio_ia_inicio', '{"via":"lobby"}'::jsonb),
        (3, 'anuncio_ia_vuelto', '{"mano":7,"reto":"basico","ms":30001}'::jsonb),
        (4, 'ingreso',           '{"racha":1}'::jsonb),
        (5, 'medicion_invalida', '{}'::jsonb)) as c(i, tipo, datos);
    select count(*) into n from pg_temp.lle1_eventos;
    v_o := v_o || 103; v_p := v_p || 'B3 · pvp_reconexion, los cuatro de Mia y los tres de ANU-1 entran como antes; sus valores malos y los que escribe el servidor → false'::text;
    v_r := v_r || case when t1 = array_to_string(array_fill('true'::text, array[8]), ',') and t2 = 'false,false,false,false,false' and n = 8 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('los de antes=%s · rechazados=%s · filas=%s de 8', t1, t2, n);

    -- ── B4 · el freno de 30 por minuto y el tope de 2 KB siguen ──────────
    delete from pg_temp.lle1_eventos;
    select count(*) filter (where pg_temp.lle1_registrar('llegada_mostrada', '{"via":"lobby"}')) into n
      from generate_series(1, 32) g;
    update pg_temp.lle1_eventos set creado_en = creado_en - interval '61 seconds';
    t1 := pg_temp.lle1_registrar('llegada_lobby', '{"via":"sala"}')::text;
    t2 := pg_temp.lle1_registrar('pvp_reconexion', jsonb_build_object('via', repeat('x', 2100)))::text;
    select count(*) into n1 from pg_temp.lle1_eventos;
    v_o := v_o || 104; v_p := v_p || 'B4 · el freno de 30 por minuto y el tope de 2 KB siguen: de 32 seguidos entran 30; pasado el minuto, entra otro; 2.100 letras → false'::text;
    v_r := v_r || case when n = 30 and t1 = 'true' and t2 = 'false' and n1 = 31 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('entraron=%s de 32 · pasado el minuto=%s · de más de 2 KB=%s · filas=%s', n, t1, t2, n1);

    -- ── B5 · el estado vivo: ninguna llegada con otra forma ──────────────
    select count(*), count(*) filter (where e.datos not in ('{"via":"lobby"}'::jsonb, '{"via":"sala"}'::jsonb))
      into n, n1
      from public.eventos e where e.tipo like 'llegada\_%';
    v_o := v_o || 105; v_p := v_p || 'B5 · los llegada_* que ya haya llevan solo via, lobby o sala'::text;
    v_r := v_r || case when n1 = 0 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('eventos llegada_*=%s · con otra forma=%s', n, n1);

    raise exception 'lle1_deshacer';
  exception when others then
    if sqlerrm <> 'lle1_deshacer' then
      v_o := v_o || 999; v_p := v_p || 'X · el guion se detuvo'::text;
      v_r := v_r || 'FALLA'::text;
      v_d := v_d || (sqlstate || ' · ' || sqlerrm);
    end if;
  end;

  return query select * from unnest(v_o, v_p, v_r, v_d);
end
$fn$;

select prueba, resultado, detalle
  from pg_temp.lle1_verificar()
 order by orden;

rollback;
