-- ═══════════════════════════════════════════════════════════════════════════
-- AJILEI · ANU-1 — Los eventos de la pausa de anuncio contra las IAS
-- ═══════════════════════════════════════════════════════════════════════════
-- Ficha AJILEI_ANU-1_Tanda_v1.1.md §1 (D-11) y §2.2. Verificación:
-- supabase/pruebas/anu1_verificacion.sql (la de Victor, 7 filas; no escribe nada).
--
-- ── QUÉ TRAE ───────────────────────────────────────────────────────────────
--   `registrar_evento`: el mismo cuerpo de `20261208150000_asi1_mia_eventos.sql`, con tres
--   tipos más en la lista blanca, detrás de `mia_mostrar`, y la validación de su valor:
--     anuncio_ia_inicio  { mano, reto }      · la pausa apareció
--     anuncio_ia_omitido { mano, reto, ms }  · la cerró «Omitir»
--     anuncio_ia_vuelto  { mano, reto, ms }  · la cerró el tope de 30 s
--   Las claves, EXACTAS; `mano`, un entero de 1 a 999; `reto`, un id de
--   `src/config/niveles.js` (basico, avanzado, pro); `ms`, un entero de 0 a 30000. Lo que no
--   cumpla devuelve `false` y no escribe nada, como todo rechazo de esta función. Sin texto
--   del jugador: no hay clave donde ponerlo.
--
-- ── LO QUE NO CAMBIA ───────────────────────────────────────────────────────
--   La firma, los permisos, los cinco tipos de antes (letra por letra: los mira la fila A7 de
--   «ASI-1 · verificación»), la validación de los de Mia, el tope de 2 KB y el freno de 30 por
--   minuto. Los de la pausa entre personas (`anuncio_inicio`, `anuncio_omitido`,
--   `anuncio_vuelto`) siguen fuera: los escribe el árbitro por `aplicar_efectos`.
-- ═══════════════════════════════════════════════════════════════════════════


create or replace function public.registrar_evento(p_tipo text, p_datos jsonb default '{}'::jsonb)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $fn$
declare
  v_uid   uuid  := auth.uid();
  v_datos jsonb := coalesce(p_datos, '{}'::jsonb);
  v_clave text;
begin
  if v_uid is null then
    return false;
  end if;
  if not exists (select 1 from public.profiles p where p.id = v_uid) then
    return false;
  end if;
  if p_tipo is null or p_tipo not in ('pvp_reconexion', 'mia_abrir', 'mia_idea', 'mia_ocultar', 'mia_mostrar', 'anuncio_ia_inicio', 'anuncio_ia_omitido', 'anuncio_ia_vuelto') then
    return false;
  end if;
  if jsonb_typeof(v_datos) <> 'object' or pg_catalog.pg_column_size(v_datos) > 2048 then
    return false;
  end if;

  -- J-8 · los de Mia: una sola clave, la de su tipo, con un identificador corto.
  v_clave := case p_tipo
               when 'mia_abrir'   then 'pantalla'
               when 'mia_idea'    then 'clave'
               when 'mia_ocultar' then 'via'
               when 'mia_mostrar' then 'via'
             end;
  if v_clave is not null and not coalesce(
       (select count(*) from jsonb_object_keys(v_datos)) = 1
       and jsonb_typeof(v_datos -> v_clave) = 'string'
       and (v_datos ->> v_clave) ~ '^[a-z0-9._-]{1,40}$',
       false) then
    return false;
  end if;

  -- ANU-1 · D-11 · los de la pausa contra las IAS: las claves exactas de su tipo y cada
  -- valor en su rango (mano 1–999, un reto que existe, ms 0–30000).
  if p_tipo in ('anuncio_ia_inicio', 'anuncio_ia_omitido', 'anuncio_ia_vuelto') and not coalesce(
       (select string_agg(k, ',' order by k) from jsonb_object_keys(v_datos) as k)
         = case p_tipo when 'anuncio_ia_inicio' then 'mano,reto' else 'mano,ms,reto' end
       and jsonb_typeof(v_datos -> 'mano') = 'number'
       and (v_datos ->> 'mano') ~ '^[1-9][0-9]{0,2}$'
       and jsonb_typeof(v_datos -> 'reto') = 'string'
       and (v_datos ->> 'reto') in ('basico', 'avanzado', 'pro')
       and (p_tipo = 'anuncio_ia_inicio'
            or (jsonb_typeof(v_datos -> 'ms') = 'number'
                and (v_datos ->> 'ms') ~ '^(0|[1-9][0-9]{0,3}|[12][0-9]{4}|30000)$')),
       false) then
    return false;
  end if;

  if (select count(*) from public.eventos e
       where e.jugador_id = v_uid and e.creado_en > now() - interval '1 minute') >= 30 then
    return false;
  end if;

  insert into public.eventos (jugador_id, tipo, datos) values (v_uid, p_tipo, v_datos);
  return true;
end
$fn$;


-- ── Permisos ───────────────────────────────────────────────────────────────
-- Los mismos de med1a (el `create or replace` los conserva; se repiten para que esta
-- migración se lea sola).
revoke execute on function public.registrar_evento(text, jsonb) from public, anon;
grant  execute on function public.registrar_evento(text, jsonb) to authenticated, service_role;


-- ═══════════════════════════════════════════════════════════════════════════
-- VERIFICACIÓN — correr DESPUÉS del push en el SQL Editor
-- ═══════════════════════════════════════════════════════════════════════════
-- El guion de Victor es `supabase/pruebas/anu1_verificacion.sql`, de 7 filas: se pega
-- ENTERO, se corre una vez y se guarda como «ANU-1 · verificación». Cada fila debe decir
-- PASA. No escribe nada: el Grupo B llama a una copia del cuerpo DESPLEGADO sobre tablas
-- temporales. «ASI-1 · verificación» (10 filas) tiene que seguir en PASA: su fila A7 busca
-- la lista blanca de antes, que aquí sigue letra por letra.
--
-- CORRIDA REAL · pendiente. Va al informe de la tanda de ANU-1; este archivo, una vez
-- aplicado, no se edita.
--
-- Copia comentada del guion, tal como está en `supabase/pruebas/` al escribir esta
-- migración (si difieren, manda el de `supabase/pruebas/`):
-- begin;
--
-- create function pg_temp.anu1_verificar()
-- returns table (orden numeric, prueba text, resultado text, detalle text)
-- language plpgsql
-- as $fn$
-- declare
--   J constant uuid := 'a1010000-0000-4000-8000-000000000001';  -- no es una cuenta
--
--   v_o numeric[] := '{}';
--   v_p text[]    := '{}';
--   v_r text[]    := '{}';
--   v_d text[]    := '{}';
--
--   src text; t1 text; t2 text; t3 text;
--   n  bigint; n1 bigint; n2 bigint;
--   ok1 boolean; ok2 boolean; ok3 boolean;
-- begin
--   begin
--     -- ═══ GRUPO A · la definición ═════════════════════════════════════════
--
--     -- ── A1 · la misma firma y los mismos permisos ────────────────────────
--     select count(*) into n from pg_proc f join pg_namespace s on s.oid = f.pronamespace
--      where s.nspname = 'public' and f.proname = 'registrar_evento';
--     select f.prosrc,
--            f.prosecdef and f.provolatile = 'v' and f.prorettype = 'boolean'::regtype
--            and f.proconfig @> array['search_path=""']
--       into src, ok1
--       from pg_proc f where f.oid = to_regprocedure('public.registrar_evento(text, jsonb)');
--     ok2 := has_function_privilege('authenticated', 'public.registrar_evento(text, jsonb)', 'execute')
--        and not has_function_privilege('anon', 'public.registrar_evento(text, jsonb)', 'execute');
--     v_o := v_o || 1; v_p := v_p || 'A1 · registrar_evento(text, jsonb): una firma, boolean, definer, search_path vacío; authenticated sí, anon no'::text;
--     v_r := v_r || case when n = 1 and coalesce(ok1, false) and ok2 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('firmas=%s · con su forma=%s · permisos=%s', n, coalesce(ok1::text, 'no existe'), ok2);
--
--     -- ── A2 · la lista blanca: la de antes, y detrás los tres nuevos ──────
--     -- La primera subcadena es la que busca la fila A7 de «ASI-1 · verificación».
--     ok1 := src like '%''pvp_reconexion'', ''mia_abrir'', ''mia_idea'', ''mia_ocultar'', ''mia_mostrar''%';
--     ok2 := src like '%''mia_mostrar'', ''anuncio_ia_inicio'', ''anuncio_ia_omitido'', ''anuncio_ia_vuelto'')%';
--     ok3 := src not like '%''mia_mensaje''%' and src not like '%''mia_tope''%' and src not like '%''anuncio_inicio''%'
--        and src not like '%''anuncio_omitido''%' and src not like '%''anuncio_vuelto''%' and src not like '%''medicion_invalida''%';
--     v_o := v_o || 2; v_p := v_p || 'A2 · la lista blanca conserva letra por letra la de ASI-1 y suma, detrás de mia_mostrar, anuncio_ia_inicio, anuncio_ia_omitido y anuncio_ia_vuelto; sin los que escribe el servidor'::text;
--     v_r := v_r || case when ok1 and ok2 and ok3 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('la de ASI-1=%s · los tres detrás=%s · sin los del servidor=%s', ok1, ok2, ok3);
--
--     -- ═══ GRUPO B · el cuerpo desplegado, sobre tablas temporales ═════════
--     create temp table anu1_profiles (id uuid not null);
--     create temp table anu1_eventos (
--       id bigint generated always as identity, jugador_id uuid, tipo text not null,
--       creado_en timestamptz not null default now(), datos jsonb not null default '{}'::jsonb);
--     n  := (length(src) - length(replace(src, 'public.eventos', ''))) / length('public.eventos');
--     n1 := (length(src) - length(replace(src, 'public.profiles', ''))) / length('public.profiles');
--     n2 := (length(src) - length(replace(src, 'auth.uid()', ''))) / length('auth.uid()');
--     if n <> 2 or n1 <> 1 or n2 <> 1 then
--       raise exception 'registrar_evento cambió de forma: eventos %, profiles %, auth.uid() % (se esperaban 2, 1 y 1)', n, n1, n2;
--     end if;
--     execute format('create function pg_temp.anu1_registrar(p_tipo text, p_datos jsonb default ''{}''::jsonb) '
--                    'returns boolean language plpgsql volatile set search_path = '''' as %L',
--                    replace(replace(replace(src, 'public.eventos', 'pg_temp.anu1_eventos'),
--                                    'public.profiles', 'pg_temp.anu1_profiles'),
--                            'auth.uid()', quote_literal(J) || '::uuid'));
--     insert into pg_temp.anu1_profiles (id) values (J);
--
--     -- ── B1 · los tres, aceptados y escritos ──────────────────────────────
--     -- Los bordes: manos 1 y 999, los tres retos, 0 y 30000 ms.
--     select string_agg(pg_temp.anu1_registrar(c.tipo, c.datos)::text, ',' order by c.i) into t1
--       from (values
--         (1, 'anuncio_ia_inicio',  '{"mano":7,"reto":"basico"}'::jsonb),
--         (2, 'anuncio_ia_omitido', '{"mano":7,"reto":"basico","ms":5230}'::jsonb),
--         (3, 'anuncio_ia_vuelto',  '{"mano":14,"reto":"avanzado","ms":30000}'::jsonb),
--         (4, 'anuncio_ia_inicio',  '{"mano":999,"reto":"pro"}'::jsonb),
--         (5, 'anuncio_ia_omitido', '{"mano":1,"reto":"pro","ms":0}'::jsonb)) as c(i, tipo, datos);
--     select string_agg(e.tipo || e.datos::text, ' ' order by e.tipo, e.datos::text), count(*) filter (where e.jugador_id = J)
--       into t2, n from pg_temp.anu1_eventos e;
--     v_o := v_o || 101; v_p := v_p || 'B1 · anuncio_ia_inicio {mano, reto}, anuncio_ia_omitido y anuncio_ia_vuelto {mano, reto, ms}: aceptados y escritos tal cual, con su jugador (bordes: manos 1 y 999, 0 y 30000 ms, los tres retos)'::text;
--     v_r := v_r || case when t1 = 'true,true,true,true,true' and n = 5
--                         and t2 like '%anuncio\_ia\_omitido{"ms": 5230, "mano": 7, "reto": "basico"}%'
--                         and t2 like '%anuncio\_ia\_vuelto{"ms": 30000, "mano": 14, "reto": "avanzado"}%' then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('respuestas=%s · filas escritas=%s de 5', t1, n);
--
--     -- ── B2 · un valor mal formado: false y sin fila ──────────────────────
--     delete from pg_temp.anu1_eventos;
--     select string_agg(pg_temp.anu1_registrar(c.tipo, c.datos)::text, ',' order by c.i), count(*) into t1, n
--       from (values
--         (1,  'anuncio_ia_inicio',  '{}'::jsonb),                                            -- sin nada
--         (2,  'anuncio_ia_inicio',  '{"mano":7}'::jsonb),                                    -- sin reto
--         (3,  'anuncio_ia_inicio',  '{"mano":7,"reto":"basico","ms":10}'::jsonb),            -- una clave de más
--         (4,  'anuncio_ia_inicio',  '{"mano":7,"reto":"basico","texto":"hola"}'::jsonb),     -- texto libre
--         (5,  'anuncio_ia_inicio',  '{"mano":0,"reto":"basico"}'::jsonb),
--         (6,  'anuncio_ia_inicio',  '{"mano":1000,"reto":"basico"}'::jsonb),
--         (7,  'anuncio_ia_inicio',  '{"mano":7.5,"reto":"basico"}'::jsonb),
--         (8,  'anuncio_ia_inicio',  '{"mano":"7","reto":"basico"}'::jsonb),                  -- el número, como texto
--         (9,  'anuncio_ia_inicio',  '{"mano":7,"reto":"imposible"}'::jsonb),                 -- un reto que no existe
--         (10, 'anuncio_ia_inicio',  '{"mano":7,"reto":null}'::jsonb),
--         (11, 'anuncio_ia_omitido', '{"mano":7,"reto":"basico"}'::jsonb),                    -- sin ms
--         (12, 'anuncio_ia_omitido', '{"mano":7,"reto":"basico","ms":-1}'::jsonb),
--         (13, 'anuncio_ia_vuelto',  '{"mano":7,"reto":"basico","ms":30001}'::jsonb),
--         (14, 'anuncio_ia_vuelto',  '{"mano":7,"reto":"basico","ms":"tope"}'::jsonb),
--         (15, 'anuncio_ia_vuelto',  '[7,"basico",30000]'::jsonb)) as c(i, tipo, datos);      -- no es un objeto
--     select count(*) into n1 from pg_temp.anu1_eventos;
--     v_o := v_o || 102; v_p := v_p || 'B2 · quince valores mal formados (claves de menos o de más, texto, mano fuera de 1–999 o con decimales, reto que no existe, ms fuera de 0–30000) → false y sin fila'::text;
--     v_r := v_r || case when n = 15 and t1 = array_to_string(array_fill('false'::text, array[15]), ',') and n1 = 0 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('rechazados=%s de 15 · filas escritas=%s', (length(t1) - length(replace(t1, 'false', ''))) / 5, n1);
--
--     -- ── B3 · los de antes siguen igual; los del servidor, fuera ──────────
--     select string_agg(pg_temp.anu1_registrar(c.tipo, c.datos)::text, ',' order by c.i) into t1
--       from (values
--         (1, 'pvp_reconexion', '{"via":"canal","otra":"Libre"}'::jsonb),
--         (2, 'mia_abrir',      '{"pantalla":"lobby"}'::jsonb),
--         (3, 'mia_idea',       '{"clave":"lobby.ias"}'::jsonb),
--         (4, 'mia_ocultar',    '{"via":"lanzar"}'::jsonb),
--         (5, 'mia_mostrar',    '{"via":"cfg"}'::jsonb)) as c(i, tipo, datos);
--     select string_agg(pg_temp.anu1_registrar(c.tipo, c.datos)::text, ',' order by c.i) into t2
--       from (values
--         (1, 'mia_idea',          '{"clave":"un texto con espacios"}'::jsonb),
--         (2, 'mia_abrir',         '{"mano":7,"reto":"basico"}'::jsonb),
--         (3, 'anuncio_inicio',    '{"mano":7,"reto":"basico"}'::jsonb),
--         (4, 'anuncio_omitido',   '{"mano":7,"reto":"basico","ms":1}'::jsonb),
--         (5, 'medicion_invalida', '{}'::jsonb),
--         (6, 'ingreso',           '{}'::jsonb)) as c(i, tipo, datos);
--     select count(*) into n from pg_temp.anu1_eventos;
--     v_o := v_o || 103; v_p := v_p || 'B3 · pvp_reconexion y los cuatro de Mia entran como antes; el valor malo de Mia y los que escribe el servidor (anuncio_inicio, anuncio_omitido, medicion_invalida, ingreso) → false'::text;
--     v_r := v_r || case when t1 = 'true,true,true,true,true' and t2 = 'false,false,false,false,false,false' and n = 5 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('los de antes=%s · rechazados=%s · filas=%s de 5', t1, t2, n);
--
--     -- ── B4 · el freno de 30 por minuto y el tope de 2 KB siguen ──────────
--     delete from pg_temp.anu1_eventos;
--     select count(*) filter (where pg_temp.anu1_registrar('anuncio_ia_inicio', jsonb_build_object('mano', g, 'reto', 'basico'))) into n
--       from generate_series(1, 32) g;
--     update pg_temp.anu1_eventos set creado_en = creado_en - interval '61 seconds';
--     t1 := pg_temp.anu1_registrar('anuncio_ia_inicio', '{"mano":33,"reto":"basico"}')::text;
--     t2 := pg_temp.anu1_registrar('pvp_reconexion', jsonb_build_object('via', repeat('x', 2100)))::text;
--     select count(*) into n1 from pg_temp.anu1_eventos;
--     v_o := v_o || 104; v_p := v_p || 'B4 · el freno de 30 por minuto y el tope de 2 KB siguen: de 32 pausas seguidas entran 30; pasado el minuto, entra otra; 2.100 letras → false'::text;
--     v_r := v_r || case when n = 30 and t1 = 'true' and t2 = 'false' and n1 = 31 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('entraron=%s de 32 · pasado el minuto=%s · de más de 2 KB=%s · filas=%s', n, t1, t2, n1);
--
--     -- ── B5 · el estado vivo: ninguna pausa con otra forma ────────────────
--     select count(*), count(*) filter (where
--              (select string_agg(k, ',' order by k) from jsonb_object_keys(e.datos) k)
--              is distinct from case when e.tipo = 'anuncio_ia_inicio' then 'mano,reto' else 'mano,ms,reto' end)
--       into n, n1
--       from public.eventos e where e.tipo like 'anuncio\_ia\_%';
--     v_o := v_o || 105; v_p := v_p || 'B5 · los anuncio_ia_* que ya haya llevan solo mano, reto y (los dos del cierre) ms'::text;
--     v_r := v_r || case when n1 = 0 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('eventos anuncio_ia_*=%s · con otra forma=%s', n, n1);
--
--     raise exception 'anu1_deshacer';
--   exception when others then
--     if sqlerrm <> 'anu1_deshacer' then
--       v_o := v_o || 999; v_p := v_p || 'X · el guion se detuvo'::text;
--       v_r := v_r || 'FALLA'::text;
--       v_d := v_d || (sqlstate || ' · ' || sqlerrm);
--     end if;
--   end;
--
--   return query select * from unnest(v_o, v_p, v_r, v_d);
-- end
-- $fn$;
--
-- select prueba, resultado, detalle
--   from pg_temp.anu1_verificar()
--  order by orden;
--
-- rollback;
-- ── FIN DEL GUION ──────────────────────────────────────────────────────────
