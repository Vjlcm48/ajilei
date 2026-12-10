-- ═══════════════════════════════════════════════════════════════════════════
-- AJILEI · ASI-1 · Mia — Verificación del contador y los candados
-- ═══════════════════════════════════════════════════════════════════════════
-- Ficha AJILEI_ASI-1_Fase1_Codigo_v1.0.md §3.1 y Ajuste A-2 (J-8). Migraciones
-- que verifica: supabase/migrations/20261207190000_asi1_mia.sql y
-- supabase/migrations/20261208150000_asi1_mia_eventos.sql (la fila A8).
--
-- CÓMO SE USA: se pega ENTERO en el SQL Editor DESPUÉS del `db push`, se corre
-- UNA vez y se guarda como «ASI-1 · verificación» (sustituye a la de 9 filas).
-- Devuelve UNA tabla `prueba | resultado | detalle` (10 filas): el Grupo A
-- (definiciones, permisos, tablas sin texto, topes, la lista blanca y la
-- validación de los valores de Mia) y el Grupo B (el estado vivo).
-- Cada fila debe decir PASA. No enseña correos, nombres ni uuids.
--
-- NO ESCRIBE NADA: todo va entre `begin;` … `rollback;`, y lo único que crea
-- son funciones en `pg_temp`. Los candados con datos (6 por minuto, 40 al día,
-- el techo, la devolución, los eventos, la cascada) los prueba
-- `asi1_mia_datos_verificacion.sql`, que corre sólo en `npm run guiones`.
-- ═══════════════════════════════════════════════════════════════════════════

begin;

-- Llama `p_sql` (un `select` de UN valor) con el rol `p_rol` y sin sesión.
-- Devuelve el valor, o `ERROR·<sqlstate>·<mensaje>`.
create function pg_temp.asi1_llamar(p_sql text, p_rol text)
returns text
language plpgsql
as $fn$
declare
  v text;
begin
  perform set_config('request.jwt.claims', '', true);
  execute format('set local role %I', p_rol);
  execute p_sql into v;
  reset role;
  return coalesce(v, 'null');
exception when others then
  return 'ERROR·' || sqlstate || '·' || sqlerrm;
end
$fn$;

create function pg_temp.asi1_verificar()
returns table (orden numeric, prueba text, resultado text, detalle text)
language plpgsql
as $fn$
declare
  v_o numeric[] := '{}';
  v_p text[]    := '{}';
  v_r text[]    := '{}';
  v_d text[]    := '{}';

  t1 text; t2 text; t3 text;
  n  bigint; n1 bigint; n2 bigint; n3 bigint;
  ok1 boolean; ok2 boolean; ok3 boolean; ok4 boolean;
  l  record;
  src text;
begin
  begin
    -- ═══ GRUPO A · definiciones y permisos ═══════════════════════════════

    -- ── A1 · las dos tablas: RLS activo, cero políticas, nada para el cliente ──
    select count(*) into n
      from pg_class c join pg_namespace s on s.oid = c.relnamespace
     where s.nspname = 'public' and c.relname in ('mia_uso', 'mia_intentos') and c.relrowsecurity;
    select count(*) into n1 from pg_policies where schemaname = 'public' and tablename in ('mia_uso', 'mia_intentos');
    ok1 := not (has_table_privilege('anon', 'public.mia_uso', 'select,insert,update,delete')
             or has_table_privilege('authenticated', 'public.mia_uso', 'select,insert,update,delete')
             or has_table_privilege('anon', 'public.mia_intentos', 'select,insert,update,delete')
             or has_table_privilege('authenticated', 'public.mia_intentos', 'select,insert,update,delete'));
    v_o := v_o || 1; v_p := v_p || 'A1 · mia_uso y mia_intentos: RLS activo, cero políticas, ningún privilegio de anon ni authenticated'::text;
    v_r := v_r || case when n = 2 and n1 = 0 and ok1 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('con RLS=%s de 2 · políticas=%s · cerradas al cliente=%s', n, n1, ok1);

    -- ── A2 · ninguna columna puede guardar texto (§7.1) ──────────────────
    select count(*), string_agg(table_name || '.' || column_name || ':' || data_type, ', ' order by table_name, ordinal_position)
      into n, t1
      from information_schema.columns
     where table_schema = 'public' and table_name in ('mia_uso', 'mia_intentos');
    select count(*) into n1
      from information_schema.columns
     where table_schema = 'public' and table_name in ('mia_uso', 'mia_intentos')
       and data_type not in ('uuid', 'date', 'integer', 'bigint', 'timestamp with time zone');
    v_o := v_o || 2; v_p := v_p || 'A2 · sin texto: las columnas de mia_uso y mia_intentos son solo uuid, fecha, números y horas'::text;
    v_r := v_r || case when n = 6 and n1 = 0 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('columnas=%s · de otro tipo=%s · %s', n, n1, t1);

    -- ── A3 · borrar la cuenta lo borra todo (INV-71) ─────────────────────
    select count(*) into n
      from pg_constraint k
     where k.contype = 'f' and k.confdeltype = 'c'
       and k.confrelid = 'public.profiles'::regclass
       and k.conrelid in ('public.mia_uso'::regclass, 'public.mia_intentos'::regclass);
    v_o := v_o || 3; v_p := v_p || 'A3 · las dos tablas cuelgan de profiles con on delete cascade'::text;
    v_r := v_r || case when n = 2 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('claves en cascada=%s de 2', n);

    -- ── A4 · los topes (normativo §7.2) ──────────────────────────────────
    select * into l from public.mia_limites();
    select f.provolatile = 'i' into ok1 from pg_proc f where f.oid = 'public.mia_limites()'::regprocedure;
    v_o := v_o || 4; v_p := v_p || 'A4 · mia_limites(): 40 al día, 6 por minuto, techo 5000 (provisional); immutable'::text;
    v_r := v_r || case when l.por_dia = 40 and l.por_minuto = 6 and l.techo = 5000 and ok1 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('por_dia=%s · por_minuto=%s · techo=%s · immutable=%s', l.por_dia, l.por_minuto, l.techo, ok1);

    -- ── A5 · mia_contar y mia_devolver: una firma, definer, solo service_role ──
    select count(*) into n
      from pg_proc f join pg_namespace s on s.oid = f.pronamespace
     where s.nspname = 'public' and f.proname in ('mia_contar', 'mia_devolver');
    select count(*) into n1
      from pg_proc f
     where f.oid in ('public.mia_contar(uuid)'::regprocedure, 'public.mia_devolver(uuid)'::regprocedure)
       and f.prosecdef and f.proconfig @> array['search_path=""'];
    ok1 := pg_get_function_result('public.mia_contar(uuid)'::regprocedure) = 'text'
       and pg_get_function_result('public.mia_devolver(uuid)'::regprocedure) = 'boolean';
    ok2 := has_function_privilege('service_role', 'public.mia_contar(uuid)', 'execute')
       and has_function_privilege('service_role', 'public.mia_devolver(uuid)', 'execute')
       and has_function_privilege('service_role', 'public.mia_limites()', 'execute');
    ok3 := not (has_function_privilege('authenticated', 'public.mia_contar(uuid)', 'execute')
             or has_function_privilege('anon', 'public.mia_contar(uuid)', 'execute')
             or has_function_privilege('authenticated', 'public.mia_devolver(uuid)', 'execute')
             or has_function_privilege('anon', 'public.mia_devolver(uuid)', 'execute')
             or has_function_privilege('authenticated', 'public.mia_limites()', 'execute'));
    ok4 := not exists (select 1 from pg_proc f, aclexplode(f.proacl) a
                        where f.oid in ('public.mia_contar(uuid)'::regprocedure, 'public.mia_devolver(uuid)'::regprocedure)
                          and a.grantee = 0 and a.privilege_type = 'EXECUTE');
    v_o := v_o || 5; v_p := v_p || 'A5 · mia_contar(uuid) → text y mia_devolver(uuid) → boolean: una firma cada una, definer, search_path vacío; las ejecuta service_role, no authenticated, anon ni public'::text;
    v_r := v_r || case when n = 2 and n1 = 2 and ok1 and ok2 and ok3 and ok4 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('firmas=%s de 2 · definer y search_path=%s de 2 · tipos=%s · service_role=%s · cerradas al cliente=%s · sin public=%s', n, n1, ok1, ok2, ok3, ok4);

    -- ── A6 · el cliente no puede llamarlas ───────────────────────────────
    t1 := pg_temp.asi1_llamar('select public.mia_contar(null)', 'authenticated');
    t2 := pg_temp.asi1_llamar('select public.mia_devolver(null)::text', 'anon');
    v_o := v_o || 6; v_p := v_p || 'A6 · authenticated llama a mia_contar y anon a mia_devolver: permiso denegado (42501), sin llegar a ejecutarse'::text;
    v_r := v_r || case when t1 like 'ERROR·42501%' and t2 like 'ERROR·42501%' then 'PASA' else 'FALLA' end;
    v_d := v_d || format('authenticated → %s · anon → %s', left(t1, 11), left(t2, 11));

    -- ── A7 · registrar_evento: la lista blanca con los cuatro de Mia ─────
    select count(*) into n from pg_proc f join pg_namespace s on s.oid = f.pronamespace
     where s.nspname = 'public' and f.proname = 'registrar_evento';
    select f.prosrc into src from pg_proc f where f.oid = 'public.registrar_evento(text, jsonb)'::regprocedure;
    ok1 := src like '%''pvp_reconexion'', ''mia_abrir'', ''mia_idea'', ''mia_ocultar'', ''mia_mostrar''%';
    ok2 := src not like '%''mia_mensaje''%' and src not like '%''mia_tope''%';
    ok3 := has_function_privilege('authenticated', 'public.registrar_evento(text, jsonb)', 'execute')
       and not has_function_privilege('anon', 'public.registrar_evento(text, jsonb)', 'execute');
    v_o := v_o || 7; v_p := v_p || 'A7 · registrar_evento: una firma; admite pvp_reconexion y los cuatro de Mia del cliente (abrir, idea, ocultar, mostrar), no mia_mensaje ni mia_tope; authenticated sí, anon no'::text;
    v_r := v_r || case when n = 1 and ok1 and ok2 and ok3 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('firmas=%s · lista=%s · sin los del servidor=%s · permisos=%s', n, ok1, ok2, ok3);

    -- ── A8 · registrar_evento valida el VALOR de los de Mia (Ajuste A-2, J-8) ──
    -- Sin escribir no se puede llamar con un perfil: se lee la definición. Las llamadas con
    -- valores buenos y malos las hace el guion de datos (D12), en `npm run guiones`.
    ok1 := src like '%^[a-z0-9._-]{1,40}$%';
    ok2 := src like '%''mia_abrir''%then ''pantalla''%' and src like '%''mia_idea''%then ''clave''%'
       and src like '%''mia_ocultar''%then ''via''%' and src like '%''mia_mostrar''%then ''via''%';
    ok3 := src like '%jsonb_object_keys(v_datos)) = 1%';
    v_o := v_o || 8; v_p := v_p || 'A8 · registrar_evento: en mia_abrir, mia_idea, mia_ocultar y mia_mostrar exige una sola clave (pantalla, clave o via) con un identificador corto ^[a-z0-9._-]{1,40}$'::text;
    v_r := v_r || case when ok1 and ok2 and ok3 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('patrón=%s · clave de cada tipo=%s · una sola clave=%s', ok1, ok2, ok3);

    -- ═══ GRUPO B · el estado vivo ════════════════════════════════════════

    -- ── B1 · ningún día negativo ni por encima del tope ──────────────────
    select count(*), count(*) filter (where u.n < 0 or u.n > l.por_dia), coalesce(max(u.n), 0)
      into n, n1, n2 from public.mia_uso u;
    select coalesce(sum(u.n), 0) into n3 from public.mia_uso u where u.dia = public.dia_chicago(now());
    v_o := v_o || 9; v_p := v_p || 'B1 · mia_uso: ningún día por debajo de 0 ni por encima de 40'::text;
    v_r := v_r || case when n1 = 0 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('filas=%s · fuera de rango=%s · máximo=%s · mensajes de hoy (toda Mia)=%s', n, n1, n2, n3);

    -- ── B2 · los eventos de Mia no llevan texto ──────────────────────────
    select count(*), count(*) filter (where exists (
             select 1 from jsonb_object_keys(e.datos) k where k not in ('n', 'motivo', 'pantalla', 'clave', 'via')))
      into n, n1
      from public.eventos e where e.tipo like 'mia\_%';
    v_o := v_o || 10; v_p := v_p || 'B2 · eventos mia_*: solo las claves n, motivo, pantalla, clave y via (ninguna con el texto de la conversación)'::text;
    v_r := v_r || case when n1 = 0 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('eventos mia_*=%s · con otras claves=%s', n, n1);

    raise exception 'asi1_deshacer';
  exception when others then
    if sqlerrm <> 'asi1_deshacer' then
      v_o := v_o || 999; v_p := v_p || 'X · el guion se detuvo'::text;
      v_r := v_r || 'FALLA'::text;
      v_d := v_d || (sqlstate || ' · ' || sqlerrm);
    end if;
  end;

  return query select * from unnest(v_o, v_p, v_r, v_d);
end
$fn$;

select prueba, resultado, detalle
  from pg_temp.asi1_verificar()
 order by orden;

rollback;
