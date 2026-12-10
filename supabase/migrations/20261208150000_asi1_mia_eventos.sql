-- ═══════════════════════════════════════════════════════════════════════════
-- AJILEI · ASI-1 · Mia — El valor de los eventos de Mia, validado en el servidor
-- ═══════════════════════════════════════════════════════════════════════════
-- Ficha AJILEI_ASI-1_Fase1_Ajuste_A2_v1.0.md, J-8 (el ÁMBAR 3 del revisor en el
-- STOP-A). Sale de `20261207190000_asi1_mia.sql` §6, que abrió la lista blanca a los
-- cuatro eventos de Mia del cliente sin mirar lo que traen dentro. Verificación:
-- supabase/pruebas/asi1_mia_verificacion.sql (la de Victor, fila A8; no escribe nada) y
-- supabase/pruebas/asi1_mia_datos_verificacion.sql (D12; solo `npm run guiones`).
--
-- ── QUÉ TRAE ───────────────────────────────────────────────────────────────
--   `registrar_evento`: el mismo cuerpo, y en los cuatro de Mia exige UNA sola clave, la
--   de su tipo, con un identificador corto (`^[a-z0-9._-]{1,40}$`):
--     mia_abrir   { pantalla }  · mia_idea { clave }  · mia_ocultar / mia_mostrar { via }
--   Lo que no cumpla (texto libre, una clave de más o de otro tipo, un número, más de 40
--   caracteres, mayúsculas) devuelve `false` y no escribe nada, como todo rechazo de esta
--   función. El cliente ya lo filtraba (`src/lib/miaMedir.js`); esto cierra la puerta a un
--   cliente manipulado que quisiera guardar texto ahí (normativo §7.1).
--
-- ── LO QUE NO CAMBIA ───────────────────────────────────────────────────────
--   La firma, los permisos, la lista blanca (letra por letra: la mira la fila A7), el
--   tope de 2 KB, el freno de 30 por minuto y `pvp_reconexion`, que sigue como en med1a.
--   `mia_mensaje` y `mia_tope` siguen fuera: los escribe `mia_contar`.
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
  if p_tipo is null or p_tipo not in ('pvp_reconexion', 'mia_abrir', 'mia_idea', 'mia_ocultar', 'mia_mostrar') then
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
-- El guion de Victor es `supabase/pruebas/asi1_mia_verificacion.sql`, ahora de 10 filas:
-- se pega ENTERO, se corre una vez y se guarda como «ASI-1 · verificación», en lugar del
-- de 9. Las filas A1–A7 y B1–B2 son las de antes; la nueva, A8, lee la definición de
-- `registrar_evento` (el patrón, la clave de cada tipo y la regla de una sola clave).
-- Cada fila debe decir PASA. No escribe nada.
--
-- Las llamadas con valores buenos y malos las hace el guion de datos
-- (`supabase/pruebas/asi1_mia_datos_verificacion.sql`, fila D12), que NO se pega en el
-- Editor: lo corre solo `npm run guiones`.
--
-- CORRIDA REAL · pendiente. Va al informe de la tanda de código de ASI-1; este archivo, una
-- vez aplicado, no se edita.
--
-- Copia comentada del guion de Victor, tal como está en `supabase/pruebas/` al escribir esta
-- migración (si difieren, manda el de `supabase/pruebas/`):
-- -- ═══════════════════════════════════════════════════════════════════════════
-- -- AJILEI · ASI-1 · Mia — Verificación del contador y los candados
-- -- ═══════════════════════════════════════════════════════════════════════════
-- -- CÓMO SE USA: se pega ENTERO en el SQL Editor DESPUÉS del `db push`, se corre
-- -- UNA vez y se guarda como «ASI-1 · verificación». 10 filas, todas PASA.
-- -- NO ESCRIBE NADA: `begin;` … `rollback;` y funciones en `pg_temp`.
-- -- ═══════════════════════════════════════════════════════════════════════════
--
-- begin;
--
-- create function pg_temp.asi1_llamar(p_sql text, p_rol text)
-- returns text
-- language plpgsql
-- as $fn$
-- declare
--   v text;
-- begin
--   perform set_config('request.jwt.claims', '', true);
--   execute format('set local role %I', p_rol);
--   execute p_sql into v;
--   reset role;
--   return coalesce(v, 'null');
-- exception when others then
--   return 'ERROR·' || sqlstate || '·' || sqlerrm;
-- end
-- $fn$;
--
-- create function pg_temp.asi1_verificar()
-- returns table (orden numeric, prueba text, resultado text, detalle text)
-- language plpgsql
-- as $fn$
-- declare
--   v_o numeric[] := '{}';
--   v_p text[]    := '{}';
--   v_r text[]    := '{}';
--   v_d text[]    := '{}';
--   t1 text; t2 text; t3 text;
--   n  bigint; n1 bigint; n2 bigint; n3 bigint;
--   ok1 boolean; ok2 boolean; ok3 boolean; ok4 boolean;
--   l  record;
--   src text;
-- begin
--   begin
--     -- ═══ GRUPO A · definiciones y permisos ═══════════════════════════════
--
--     -- ── A1 · las dos tablas: RLS activo, cero políticas, nada para el cliente ──
--     select count(*) into n
--       from pg_class c join pg_namespace s on s.oid = c.relnamespace
--      where s.nspname = 'public' and c.relname in ('mia_uso', 'mia_intentos') and c.relrowsecurity;
--     select count(*) into n1 from pg_policies where schemaname = 'public' and tablename in ('mia_uso', 'mia_intentos');
--     ok1 := not (has_table_privilege('anon', 'public.mia_uso', 'select,insert,update,delete')
--              or has_table_privilege('authenticated', 'public.mia_uso', 'select,insert,update,delete')
--              or has_table_privilege('anon', 'public.mia_intentos', 'select,insert,update,delete')
--              or has_table_privilege('authenticated', 'public.mia_intentos', 'select,insert,update,delete'));
--     v_o := v_o || 1; v_p := v_p || 'A1 · mia_uso y mia_intentos: RLS activo, cero políticas, ningún privilegio de anon ni authenticated'::text;
--     v_r := v_r || case when n = 2 and n1 = 0 and ok1 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('con RLS=%s de 2 · políticas=%s · cerradas al cliente=%s', n, n1, ok1);
--
--     -- ── A2 · ninguna columna puede guardar texto (§7.1) ──────────────────
--     select count(*), string_agg(table_name || '.' || column_name || ':' || data_type, ', ' order by table_name, ordinal_position)
--       into n, t1
--       from information_schema.columns
--      where table_schema = 'public' and table_name in ('mia_uso', 'mia_intentos');
--     select count(*) into n1
--       from information_schema.columns
--      where table_schema = 'public' and table_name in ('mia_uso', 'mia_intentos')
--        and data_type not in ('uuid', 'date', 'integer', 'bigint', 'timestamp with time zone');
--     v_o := v_o || 2; v_p := v_p || 'A2 · sin texto: las columnas de mia_uso y mia_intentos son solo uuid, fecha, números y horas'::text;
--     v_r := v_r || case when n = 6 and n1 = 0 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('columnas=%s · de otro tipo=%s · %s', n, n1, t1);
--
--     -- ── A3 · borrar la cuenta lo borra todo (INV-71) ─────────────────────
--     select count(*) into n
--       from pg_constraint k
--      where k.contype = 'f' and k.confdeltype = 'c'
--        and k.confrelid = 'public.profiles'::regclass
--        and k.conrelid in ('public.mia_uso'::regclass, 'public.mia_intentos'::regclass);
--     v_o := v_o || 3; v_p := v_p || 'A3 · las dos tablas cuelgan de profiles con on delete cascade'::text;
--     v_r := v_r || case when n = 2 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('claves en cascada=%s de 2', n);
--
--     -- ── A4 · los topes (normativo §7.2) ──────────────────────────────────
--     select * into l from public.mia_limites();
--     select f.provolatile = 'i' into ok1 from pg_proc f where f.oid = 'public.mia_limites()'::regprocedure;
--     v_o := v_o || 4; v_p := v_p || 'A4 · mia_limites(): 40 al día, 6 por minuto, techo 5000 (provisional); immutable'::text;
--     v_r := v_r || case when l.por_dia = 40 and l.por_minuto = 6 and l.techo = 5000 and ok1 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('por_dia=%s · por_minuto=%s · techo=%s · immutable=%s', l.por_dia, l.por_minuto, l.techo, ok1);
--
--     -- ── A5 · mia_contar y mia_devolver: una firma, definer, solo service_role ──
--     select count(*) into n
--       from pg_proc f join pg_namespace s on s.oid = f.pronamespace
--      where s.nspname = 'public' and f.proname in ('mia_contar', 'mia_devolver');
--     select count(*) into n1
--       from pg_proc f
--      where f.oid in ('public.mia_contar(uuid)'::regprocedure, 'public.mia_devolver(uuid)'::regprocedure)
--        and f.prosecdef and f.proconfig @> array['search_path=""'];
--     ok1 := pg_get_function_result('public.mia_contar(uuid)'::regprocedure) = 'text'
--        and pg_get_function_result('public.mia_devolver(uuid)'::regprocedure) = 'boolean';
--     ok2 := has_function_privilege('service_role', 'public.mia_contar(uuid)', 'execute')
--        and has_function_privilege('service_role', 'public.mia_devolver(uuid)', 'execute')
--        and has_function_privilege('service_role', 'public.mia_limites()', 'execute');
--     ok3 := not (has_function_privilege('authenticated', 'public.mia_contar(uuid)', 'execute')
--              or has_function_privilege('anon', 'public.mia_contar(uuid)', 'execute')
--              or has_function_privilege('authenticated', 'public.mia_devolver(uuid)', 'execute')
--              or has_function_privilege('anon', 'public.mia_devolver(uuid)', 'execute')
--              or has_function_privilege('authenticated', 'public.mia_limites()', 'execute'));
--     ok4 := not exists (select 1 from pg_proc f, aclexplode(f.proacl) a
--                         where f.oid in ('public.mia_contar(uuid)'::regprocedure, 'public.mia_devolver(uuid)'::regprocedure)
--                           and a.grantee = 0 and a.privilege_type = 'EXECUTE');
--     v_o := v_o || 5; v_p := v_p || 'A5 · mia_contar(uuid) → text y mia_devolver(uuid) → boolean: una firma cada una, definer, search_path vacío; las ejecuta service_role, no authenticated, anon ni public'::text;
--     v_r := v_r || case when n = 2 and n1 = 2 and ok1 and ok2 and ok3 and ok4 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('firmas=%s de 2 · definer y search_path=%s de 2 · tipos=%s · service_role=%s · cerradas al cliente=%s · sin public=%s', n, n1, ok1, ok2, ok3, ok4);
--
--     -- ── A6 · el cliente no puede llamarlas ───────────────────────────────
--     t1 := pg_temp.asi1_llamar('select public.mia_contar(null)', 'authenticated');
--     t2 := pg_temp.asi1_llamar('select public.mia_devolver(null)::text', 'anon');
--     v_o := v_o || 6; v_p := v_p || 'A6 · authenticated llama a mia_contar y anon a mia_devolver: permiso denegado (42501), sin llegar a ejecutarse'::text;
--     v_r := v_r || case when t1 like 'ERROR·42501%' and t2 like 'ERROR·42501%' then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('authenticated → %s · anon → %s', left(t1, 11), left(t2, 11));
--
--     -- ── A7 · registrar_evento: la lista blanca con los cuatro de Mia ─────
--     select count(*) into n from pg_proc f join pg_namespace s on s.oid = f.pronamespace
--      where s.nspname = 'public' and f.proname = 'registrar_evento';
--     select f.prosrc into src from pg_proc f where f.oid = 'public.registrar_evento(text, jsonb)'::regprocedure;
--     ok1 := src like '%''pvp_reconexion'', ''mia_abrir'', ''mia_idea'', ''mia_ocultar'', ''mia_mostrar''%';
--     ok2 := src not like '%''mia_mensaje''%' and src not like '%''mia_tope''%';
--     ok3 := has_function_privilege('authenticated', 'public.registrar_evento(text, jsonb)', 'execute')
--        and not has_function_privilege('anon', 'public.registrar_evento(text, jsonb)', 'execute');
--     v_o := v_o || 7; v_p := v_p || 'A7 · registrar_evento: una firma; admite pvp_reconexion y los cuatro de Mia del cliente (abrir, idea, ocultar, mostrar), no mia_mensaje ni mia_tope; authenticated sí, anon no'::text;
--     v_r := v_r || case when n = 1 and ok1 and ok2 and ok3 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('firmas=%s · lista=%s · sin los del servidor=%s · permisos=%s', n, ok1, ok2, ok3);
--
--     -- ── A8 · registrar_evento valida el VALOR de los de Mia (Ajuste A-2, J-8) ──
--     ok1 := src like '%^[a-z0-9._-]{1,40}$%';
--     ok2 := src like '%''mia_abrir''%then ''pantalla''%' and src like '%''mia_idea''%then ''clave''%'
--        and src like '%''mia_ocultar''%then ''via''%' and src like '%''mia_mostrar''%then ''via''%';
--     ok3 := src like '%jsonb_object_keys(v_datos)) = 1%';
--     v_o := v_o || 8; v_p := v_p || 'A8 · registrar_evento: en mia_abrir, mia_idea, mia_ocultar y mia_mostrar exige una sola clave (pantalla, clave o via) con un identificador corto ^[a-z0-9._-]{1,40}$'::text;
--     v_r := v_r || case when ok1 and ok2 and ok3 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('patrón=%s · clave de cada tipo=%s · una sola clave=%s', ok1, ok2, ok3);
--
--     -- ═══ GRUPO B · el estado vivo ════════════════════════════════════════
--
--     -- ── B1 · ningún día negativo ni por encima del tope ──────────────────
--     select count(*), count(*) filter (where u.n < 0 or u.n > l.por_dia), coalesce(max(u.n), 0)
--       into n, n1, n2 from public.mia_uso u;
--     select coalesce(sum(u.n), 0) into n3 from public.mia_uso u where u.dia = public.dia_chicago(now());
--     v_o := v_o || 9; v_p := v_p || 'B1 · mia_uso: ningún día por debajo de 0 ni por encima de 40'::text;
--     v_r := v_r || case when n1 = 0 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('filas=%s · fuera de rango=%s · máximo=%s · mensajes de hoy (toda Mia)=%s', n, n1, n2, n3);
--
--     -- ── B2 · los eventos de Mia no llevan texto ──────────────────────────
--     select count(*), count(*) filter (where exists (
--              select 1 from jsonb_object_keys(e.datos) k where k not in ('n', 'motivo', 'pantalla', 'clave', 'via')))
--       into n, n1
--       from public.eventos e where e.tipo like 'mia\_%';
--     v_o := v_o || 10; v_p := v_p || 'B2 · eventos mia_*: solo las claves n, motivo, pantalla, clave y via (ninguna con el texto de la conversación)'::text;
--     v_r := v_r || case when n1 = 0 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('eventos mia_*=%s · con otras claves=%s', n, n1);
--
--     raise exception 'asi1_deshacer';
--   exception when others then
--     if sqlerrm <> 'asi1_deshacer' then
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
--   from pg_temp.asi1_verificar()
--  order by orden;
--
-- rollback;
-- ── FIN DEL GUION ──────────────────────────────────────────────────────────
