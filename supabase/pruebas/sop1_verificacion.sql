-- ═══════════════════════════════════════════════════════════════════════════
-- AJILEI · SOP-1 · Verificación del ticket de soporte
-- ═══════════════════════════════════════════════════════════════════════════
-- Ficha AJILEI_SOP-1_Tanda_v1.0.md §2.2. Migración que verifica:
-- supabase/migrations/20261214153000_sop1_tickets.sql.
--
-- CÓMO SE USA: se pega ENTERO en el SQL Editor DESPUÉS del `db push`, se corre
-- UNA vez y se guarda como «SOP-1 · verificación». Devuelve UNA tabla
-- `prueba | resultado | detalle` (10 filas): el Grupo A (la tabla, los permisos,
-- las tres funciones y los eventos) y el Grupo B (el estado vivo). Cada fila
-- debe decir PASA. No enseña correos, nombres, mensajes ni uuids.
--
-- NO ESCRIBE NADA: todo va entre `begin;` … `rollback;`, y lo único que crea son
-- funciones en `pg_temp`. Los candados con datos (la oferta, el repetido, el tope
-- de 5, los fallos, el aviso y la cascada) los prueba
-- `sop1_datos_verificacion.sql`, que corre sólo en `npm run guiones`.
-- ═══════════════════════════════════════════════════════════════════════════

begin;

-- Llama `p_sql` (un `select` de UN valor) con el rol `p_rol` y sin sesión.
-- Devuelve el valor, o `ERROR·<sqlstate>·<mensaje>`.
create function pg_temp.sop1_llamar(p_sql text, p_rol text)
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

create function pg_temp.sop1_verificar()
returns table (orden numeric, prueba text, resultado text, detalle text)
language plpgsql
as $fn$
declare
  c_funciones constant text[] := array['public.soporte_ofrecer(uuid, text)',
                                       'public.soporte_guardar(uuid, text, text, text)',
                                       'public.soporte_aviso(bigint)'];
  v_o numeric[] := '{}';
  v_p text[]    := '{}';
  v_r text[]    := '{}';
  v_d text[]    := '{}';

  fns regprocedure[];
  t1 text; t2 text; t3 text;
  n  bigint; n1 bigint; n2 bigint;
  ok1 boolean; ok2 boolean; ok3 boolean;
begin
  begin
    -- ═══ GRUPO A · la tabla, los permisos y las funciones ════════════════

    -- ── A1 · las nueve columnas y ninguna más (INV-102) ──────────────────
    select string_agg(column_name || ':' || data_type, ', ' order by ordinal_position) into t1
      from information_schema.columns
     where table_schema = 'public' and table_name = 'tickets_soporte';
    v_o := v_o || 1; v_p := v_p || 'A1 · tickets_soporte: sus nueve columnas y ninguna más (ni correo, ni aparato, ni historial, ni respuesta de Mia)'::text;
    v_r := v_r || case when t1 = 'id:bigint, jugador_id:uuid, respuesta_id:text, usuario:text, pantalla:text, mensaje:text, creado_en:timestamp with time zone, estado:text, aviso_enviado:boolean' then 'PASA' else 'FALLA' end;
    v_d := v_d || coalesce(t1, 'no existe la tabla');

    -- ── A2 · RLS activo, cero políticas, nada para el cliente ────────────
    select count(*) into n
      from pg_class c join pg_namespace s on s.oid = c.relnamespace
     where s.nspname = 'public' and c.relname = 'tickets_soporte' and c.relrowsecurity;
    select count(*) into n1 from pg_policies where schemaname = 'public' and tablename = 'tickets_soporte';
    ok1 := not (has_table_privilege('anon', 'public.tickets_soporte', 'select,insert,update,delete,truncate,references,trigger')
             or has_table_privilege('authenticated', 'public.tickets_soporte', 'select,insert,update,delete,truncate,references,trigger'));
    ok2 := not (has_sequence_privilege('anon', 'public.tickets_soporte_id_seq', 'usage,select,update')
             or has_sequence_privilege('authenticated', 'public.tickets_soporte_id_seq', 'usage,select,update'));
    v_o := v_o || 2; v_p := v_p || 'A2 · tickets_soporte: RLS activo, cero políticas, ningún privilegio de anon ni authenticated (tampoco en su secuencia)'::text;
    v_r := v_r || case when n = 1 and n1 = 0 and ok1 and ok2 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('con RLS=%s de 1 · políticas=%s · tabla cerrada=%s · secuencia cerrada=%s', n, n1, ok1, ok2);

    -- ── A3 · la cascada, el único por respuesta, los candados y los índices ──
    select count(*) into n
      from pg_constraint k
     where k.contype = 'f' and k.confdeltype = 'c'
       and k.confrelid = 'public.profiles'::regclass and k.conrelid = 'public.tickets_soporte'::regclass;
    select count(*) into n1
      from pg_constraint k
     where k.contype = 'u' and k.conrelid = 'public.tickets_soporte'::regclass
       and pg_get_constraintdef(k.oid) = 'UNIQUE (respuesta_id)';
    select count(*) into n2
      from pg_constraint k
     where k.contype = 'c' and k.conrelid = 'public.tickets_soporte'::regclass
       and k.conname in ('tickets_soporte_respuesta_chk', 'tickets_soporte_pantalla_chk', 'tickets_soporte_mensaje_chk', 'tickets_soporte_estado_chk');
    ok1 := exists (select 1 from pg_indexes where schemaname = 'public' and tablename = 'tickets_soporte' and indexdef like '%(creado_en)');
    select string_agg(column_name || '=' || column_default, ', ' order by ordinal_position) into t1
      from information_schema.columns
     where table_schema = 'public' and table_name = 'tickets_soporte' and column_name in ('creado_en', 'estado', 'aviso_enviado');
    ok2 := t1 = 'creado_en=now(), estado=''nuevo''::text, aviso_enviado=false';
    v_o := v_o || 3; v_p := v_p || 'A3 · borrar la cuenta borra sus tickets (INV-71); un ticket por respuesta; cuatro candados de forma; índice por fecha; nace nuevo y sin aviso'::text;
    v_r := v_r || case when n = 1 and n1 = 1 and n2 = 4 and ok1 and ok2 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('cascada=%s · único por respuesta=%s · candados=%s de 4 · índice=%s · por defecto: %s', n, n1, n2, ok1, t1);

    -- ── A4 · las tres funciones: una firma, definer, search_path, dueño ──
    select count(*) into n
      from pg_proc f join pg_namespace s on s.oid = f.pronamespace
     where s.nspname = 'public' and f.proname like 'soporte\_%';
    fns := array(select x::regprocedure from unnest(c_funciones) as x);
    select count(*) into n1
      from pg_proc f
     where f.oid = any (fns::oid[]) and f.prosecdef and f.proconfig @> array['search_path=""'];
    -- El dueño: el mismo que el de la tabla y el de `mia_contar`; si no, `security definer` no alcanza.
    select count(*) into n2
      from pg_proc f
     where f.oid = any (fns::oid[])
       and f.proowner = (select c.relowner from pg_class c where c.oid = 'public.tickets_soporte'::regclass)
       and f.proowner = (select m.proowner from pg_proc m where m.oid = 'public.mia_contar(uuid)'::regprocedure);
    select string_agg(pg_get_function_result(x::regprocedure), ', ' order by i) into t1
      from unnest(c_funciones) with ordinality as u(x, i);
    select string_agg(distinct pg_get_userbyid(f.proowner), ', ') into t2 from pg_proc f where f.oid = any (fns::oid[]);
    v_o := v_o || 4; v_p := v_p || 'A4 · soporte_ofrecer → boolean, soporte_guardar → jsonb y soporte_aviso → void: una firma cada una, security definer, search_path vacío y el dueño de la tabla'::text;
    v_r := v_r || case when n = 3 and n1 = 3 and n2 = 3 and t1 = 'boolean, jsonb, void' then 'PASA' else 'FALLA' end;
    v_d := v_d || format('firmas=%s de 3 · definer y search_path=%s de 3 · dueño correcto=%s de 3 (%s) · tipos=%s', n, n1, n2, t2, t1);

    -- ── A5 · quién las ejecuta ───────────────────────────────────────────
    select bool_and(has_function_privilege('service_role', f, 'execute')),
           bool_or(has_function_privilege('authenticated', f, 'execute') or has_function_privilege('anon', f, 'execute'))
      into ok1, ok2
      from unnest(fns) as f;
    ok3 := exists (select 1 from pg_proc f, aclexplode(f.proacl) a
                    where f.oid = any (fns::oid[]) and a.grantee = 0 and a.privilege_type = 'EXECUTE');
    v_o := v_o || 5; v_p := v_p || 'A5 · las tres las ejecuta service_role, y no authenticated, anon ni public'::text;
    v_r := v_r || case when ok1 and not ok2 and not ok3 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('service_role=%s · alguna del cliente=%s · alguna de public=%s', ok1, ok2, ok3);

    -- ── A6 · el cliente no llega ni a la tabla ni a las funciones ────────
    t1 := pg_temp.sop1_llamar('select public.soporte_ofrecer(null, null)::text', 'authenticated');
    t2 := pg_temp.sop1_llamar('select public.soporte_guardar(null, null, null, null)::text', 'anon');
    t3 := pg_temp.sop1_llamar('select count(*)::text from public.tickets_soporte', 'authenticated');
    v_o := v_o || 6; v_p := v_p || 'A6 · authenticated llama a soporte_ofrecer y lee la tabla, y anon llama a soporte_guardar: permiso denegado (42501)'::text;
    v_r := v_r || case when t1 like 'ERROR·42501%' and t2 like 'ERROR·42501%' and t3 like 'ERROR·42501%' then 'PASA' else 'FALLA' end;
    v_d := v_d || format('ofrecer → %s · guardar → %s · leer la tabla → %s', left(t1, 11), left(t2, 11), left(t3, 11));

    -- ── A7 · los tres eventos caben en `eventos` y el cliente no los finge ──
    -- Se evalúa el candado VIVO de `eventos.tipo` sobre los tres nombres.
    select pg_get_expr(k.conbin, k.conrelid) into t1
      from pg_constraint k where k.conrelid = 'public.eventos'::regclass and k.conname = 'eventos_tipo_chk';
    execute format('select count(*) from (values (''soporte_ofrecido''), (''soporte_enviado''), (''soporte_fallo'')) as t(tipo) where %s', coalesce(t1, 'false')) into n;
    select f.prosrc into t2 from pg_proc f where f.oid = 'public.registrar_evento(text, jsonb)'::regprocedure;
    ok1 := position('soporte' in t2) = 0;
    v_o := v_o || 7; v_p := v_p || 'A7 · eventos admite soporte_ofrecido, soporte_enviado y soporte_fallo, y registrar_evento (la del cliente) no los nombra'::text;
    v_r := v_r || case when n = 3 and ok1 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('admitidos=%s de 3 · fuera de registrar_evento=%s', n, ok1);

    -- ── A8 · el tope del día, el mismo en las dos funciones ──────────────
    select count(*) into n
      from pg_proc f
     where f.oid = any (fns[1:2]::oid[]) and f.prosrc ~ 'c_tope\s+constant integer := 5;' and f.prosrc like '%>= c_tope%';
    v_o := v_o || 8; v_p := v_p || 'A8 · cinco tickets por jugador y día de Chicago, el mismo tope al ofrecer y al guardar'::text;
    v_r := v_r || case when n = 2 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('con el tope en 5=%s de 2', n);

    -- ═══ GRUPO B · el estado vivo ════════════════════════════════════════

    -- ── B1 · nadie pasó de cinco en un día ───────────────────────────────
    select count(*), count(*) filter (where t.estado = 'nuevo'), count(*) filter (where not t.aviso_enviado)
      into n, n1, n2 from public.tickets_soporte t;
    select coalesce(max(x.c), 0)::text into t1
      from (select count(*) as c from public.tickets_soporte t group by t.jugador_id, public.dia_chicago(t.creado_en)) x;
    v_o := v_o || 9; v_p := v_p || 'B1 · tickets_soporte: ningún jugador con más de 5 en un día'::text;
    v_r := v_r || case when t1::bigint <= 5 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('tickets=%s · nuevos=%s · sin correo=%s · máximo en un día=%s', n, n1, n2, t1);

    -- ── B2 · los eventos del ticket no llevan texto ──────────────────────
    select count(*), count(*) filter (where (select array_agg(k) from jsonb_object_keys(e.datos) k)
             is distinct from array[case e.tipo when 'soporte_fallo' then 'motivo' else 'id' end])
      into n, n1
      from public.eventos e where e.tipo like 'soporte\_%';
    v_o := v_o || 10; v_p := v_p || 'B2 · eventos soporte_*: una sola clave, id o motivo (ninguna con el mensaje del jugador)'::text;
    v_r := v_r || case when n1 = 0 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('eventos soporte_*=%s · con otras claves=%s', n, n1);

    raise exception 'sop1_deshacer';
  exception when others then
    if sqlerrm <> 'sop1_deshacer' then
      v_o := v_o || 999; v_p := v_p || 'X · el guion se detuvo'::text;
      v_r := v_r || 'FALLA'::text;
      v_d := v_d || (sqlstate || ' · ' || sqlerrm);
    end if;
  end;

  return query select * from unnest(v_o, v_p, v_r, v_d);
end
$fn$;

select prueba, resultado, detalle
  from pg_temp.sop1_verificar()
 order by orden;

rollback;
