-- ═══════════════════════════════════════════════════════════════════════════
-- AJILEI · TIE-1b · Sub-tanda 1b-0 — Verificación del servidor de la tienda
-- ═══════════════════════════════════════════════════════════════════════════
-- Ficha AJILEI_TIE-1b_Fase1b-0_Servidor_v1.0.md §1.F.
-- Migración que verifica: supabase/migrations/20261203150000_tie1b_tienda.sql;
-- la fila A3, desde la 1b-ii (tramo S2, 4-dic), los precios de
-- supabase/migrations/20261204180000_tie1b_precios.sql.
--
-- CÓMO SE USA: se pega ENTERO en el SQL Editor DESPUÉS del `db push`, se corre
-- UNA vez y se guarda como «TIE-1b · verificación». Devuelve UNA tabla
-- `prueba | resultado | detalle` (23 filas): el Grupo A (definición, catálogo
-- y permisos) y el Grupo B (lo que ve el cliente). Cada fila debe decir PASA.
-- No enseña correos, nombres ni uuids de cuentas reales.
--
-- NO ESCRIBE NADA. No fabrica cuentas ni compra: lo que escribe (comprar, la
-- mejora del animado, el pack, Premium verdadero, el `insert` con columna de
-- más) lo prueba `tie1b_datos_verificacion.sql`, que corre sólo en
-- `npm run guiones`. El CHECK de tono se prueba EVALUANDO su expresión (la de
-- `pg_constraint`) sobre valores sueltos, sin tocar la tabla. Lo único que crea
-- son funciones en `pg_temp`, y aun así va entre `begin;` … `rollback;`.
--
-- LA CUENTA DE PRUEBA del Grupo B es la cuenta más antigua de `profiles`, sea
-- cual sea: con la tabla `premium` recién creada y vacía, ninguna es Premium.
-- ═══════════════════════════════════════════════════════════════════════════

begin;

-- Llama `p_sql` (un `select` de UN valor) como el cliente: con `p_uid`, rol
-- `authenticated` y su sesión; con `p_uid` nulo, rol `p_rol` sin sesión.
-- Devuelve el valor, o `ERROR·<sqlstate>`.
create function pg_temp.tie1b_llamar(p_uid uuid, p_sql text, p_rol text default 'authenticated')
returns text
language plpgsql
as $fn$
declare
  v text;
begin
  perform set_config('request.jwt.claims',
                     case when p_uid is null then '' else json_build_object('sub', p_uid)::text end, true);
  execute format('set local role %I', p_rol);
  execute p_sql into v;
  reset role;
  perform set_config('request.jwt.claims', '', true);
  return coalesce(v, 'null');
exception when others then
  return 'ERROR·' || sqlstate;
end
$fn$;

-- ¿El CHECK `inventario_tono_chk` admite (tipo, tono)? Evalúa su expresión
-- sobre una fila de `values`, sin tocar la tabla.
create function pg_temp.tie1b_tono_admite(p_tipo text, p_tono text)
returns boolean
language plpgsql
as $fn$
declare
  e  text;
  ok boolean;
begin
  select regexp_replace(pg_get_constraintdef(c.oid), '^CHECK ', '') into e
    from pg_constraint c
   where c.conrelid = 'public.inventario'::regclass and c.conname = 'inventario_tono_chk';
  if e is null then
    return null;
  end if;
  execute format('select coalesce(%s, true) from (values ($1, $2)) as v(tipo, tono)', e) into ok using p_tipo, p_tono;
  return ok;
end
$fn$;

create function pg_temp.tie1b_verificar()
returns table (orden numeric, prueba text, resultado text, detalle text)
language plpgsql
as $fn$
declare
  TIPOS constant text[] := array['bono_bienvenida', 'constancia', 'video', 'entrada_ia', 'recarga_ia',
                                 'salida_ia', 'abandono_ia', 'compra', 'ajuste_admin', 'garantia_pvp',
                                 'liberacion_pvp', 'resultado_pvp', 'recarga_pvp', 'consulta',
                                 'premio_guiada', 'pack',
                                 -- GEN-1 1b+1c · los dos premios de invitación (`20261218220000_gen1_invitacion.sql`).
                                 'premio_invitacion', 'premio_invitador'];
  BASES constant text[] := array['f01', 'f02', 'f03', 'f04', 'f05', 'f06',
                                 'm01', 'm02', 'm03', 'm04', 'm05', 'm06'];
  RANKINGS constant text[] := array['public.ranking_top(text)', 'public.ranking_mio(text)', 'public.mini_perfil(text)',
                                    'public.ranking_semana_top(text, smallint)',
                                    'public.ranking_semana_mio(text, smallint)'];

  v_o numeric[] := '{}';
  v_p text[]    := '{}';
  v_r text[]    := '{}';
  v_d text[]    := '{}';

  U  uuid;
  un text;
  t1 text; t2 text; t3 text; t4 text; t5 text;
  n  bigint; n1 bigint; n2 bigint; n3 bigint;
  ok1 boolean; ok2 boolean; ok3 boolean; ok4 boolean;
begin
  begin
    -- ═══ GRUPO A · definición, catálogo y permisos ═══════════════════════

    -- ── A1 · los tipos ───────────────────────────────────────────────────
    t1 := concat_ws('/', public.inventario_tipo_valido('tapete'), public.inventario_tipo_valido('reverso'),
                         public.inventario_tipo_valido('avatar'), public.inventario_tipo_valido('marco'),
                         public.inventario_tipo_valido(null));
    v_o := v_o || 1; v_p := v_p || 'A1 · inventario_tipo_valido: tapete, reverso y avatar sí; otro y nulo, no'::text;
    v_r := v_r || case when t1 = 't/t/t/f/f' then 'PASA' else 'FALLA' end;
    v_d := v_d || ('tapete/reverso/avatar/marco/nulo=' || t1);

    -- ── A2 · reversos: precios y el oficial ──────────────────────────────
    t1 := concat_ws('/', public.precio_articulo('reverso', 'verde'), public.precio_articulo('reverso', 'negro'),
                         public.precio_articulo('reverso', 'azul'), public.precio_articulo('reverso', 'tricolor'));
    ok1 := public.precio_articulo('reverso', 'oficial') is null and public.precio_articulo('reverso', 'grafito') is null
       and public.precio_articulo('reverso', 'verde-b') is null;
    t2 := concat_ws('/', public.precio_articulo('tapete', 'grafito'), public.precio_articulo('tapete', 'azul'),
                         public.precio_articulo('tapete', 'vinotinto'), public.precio_articulo('tapete', 'tricolor'));
    v_o := v_o || 2; v_p := v_p || 'A2 · reversos verde 3000 · negro 5000 · azul 7500 · tricolor 25000; oficial sin precio; tapetes sin cambio'::text;
    v_r := v_r || case when t1 = '3000/5000/7500/25000' and ok1 and t2 = '10000/15000/25000/50000' then 'PASA' else 'FALLA' end;
    v_d := v_d || format('reversos=%s · oficial, grafito y verde-b sin precio=%s · tapetes=%s', t1, ok1, t2);

    -- ── A3 · avatares: 12 bases × (12000, 30000) (1b-ii S2, 4-dic) ───────
    select count(*) filter (where public.precio_articulo('avatar', b) = 12000),
           count(*) filter (where public.precio_articulo('avatar', b || '.animado') = 30000)
      into n1, n2
      from unnest(BASES) b;
    ok1 := public.precio_articulo('avatar', 'f07') is null and public.precio_articulo('avatar', 'f01.dorado') is null
       and public.precio_articulo('avatar', 'carmen') is null and public.precio_articulo('avatar', null) is null;
    v_o := v_o || 3; v_p := v_p || 'A3 · avatares: las 12 bases a 12000 y sus animados a 30000; otro id, sin precio'::text;
    v_r := v_r || case when n1 = 12 and n2 = 12 and ok1 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('estáticos a 12000=%s de 12 · animados a 30000=%s de 12 · f07, f01.dorado, carmen y nulo sin precio=%s', n1, n2, ok1);

    -- ── A4 · los tonos (T de la lámina, §0.3) ────────────────────────────
    t1 := concat_ws('/', public.articulo_con_tonos('reverso', 'verde'), public.articulo_con_tonos('reverso', 'azul'),
                         public.articulo_con_tonos('reverso', 'negro'), public.articulo_con_tonos('reverso', 'tricolor'),
                         public.articulo_con_tonos('reverso', 'oficial'));
    t2 := concat_ws('/', public.articulo_con_tonos('avatar', 'f01'), public.articulo_con_tonos('avatar', 'm06.animado'));
    t3 := concat_ws('/', public.articulo_con_tonos('tapete', 'grafito'), public.articulo_con_tonos('tapete', 'azul'),
                         public.articulo_con_tonos('tapete', 'vinotinto'), public.articulo_con_tonos('tapete', 'tricolor'),
                         public.articulo_con_tonos('tapete', 'verde'), public.articulo_con_tonos(null, null));
    v_o := v_o || 4; v_p := v_p || 'A4 · articulo_con_tonos: reverso verde y azul sí, negro, tricolor y oficial no; avatar siempre; tapetes sin cambio'::text;
    v_r := v_r || case when t1 = 't/t/f/f/f' and t2 = 't/t' and t3 = 't/t/t/f/f/f' then 'PASA' else 'FALLA' end;
    v_d := v_d || format('reverso verde/azul/negro/tricolor/oficial=%s · avatar f01/m06.animado=%s · tapetes=%s', t1, t2, t3);

    -- ── A5 · el gratis de cada tipo ──────────────────────────────────────
    t1 := concat_ws('/', public.articulo_gratis('tapete', 'verde'), public.articulo_gratis('reverso', 'oficial'),
                         public.articulo_gratis('reverso', 'verde'), public.articulo_gratis('avatar', 'f01'),
                         public.articulo_gratis(null, null));
    v_o := v_o || 5; v_p := v_p || 'A5 · articulo_gratis: tapete verde y reverso oficial; el reverso verde y el avatar f01 no (el gratis del avatar, «inicial», en A19)'::text;
    v_r := v_r || case when t1 = 't/t/f/f/f' then 'PASA' else 'FALLA' end;
    v_d := v_d || ('tapete verde/reverso oficial/reverso verde/avatar f01/nulo=' || t1);

    -- ── A6 · el CHECK de tono, por tipo ──────────────────────────────────
    t1 := concat_ws('/', pg_temp.tie1b_tono_admite('tapete', 'oscuro'), pg_temp.tie1b_tono_admite('reverso', 'claro'),
                         pg_temp.tie1b_tono_admite('avatar', 't2'), pg_temp.tie1b_tono_admite('reverso', null),
                         pg_temp.tie1b_tono_admite('avatar', 'claro'), pg_temp.tie1b_tono_admite('reverso', 't2'),
                         pg_temp.tie1b_tono_admite('tapete', 'medio'), pg_temp.tie1b_tono_admite('avatar', 't5'));
    select count(*) into n from pg_constraint
     where conrelid = 'public.inventario'::regclass and contype = 'c';
    v_o := v_o || 6; v_p := v_p || 'A6 · inventario_tono_chk por tipo: admite tapete oscuro, reverso claro, avatar t2 y sin tono; rechaza avatar claro, reverso t2, tapete medio y avatar t5'::text;
    v_r := v_r || case when t1 = 't/t/t/t/f/f/f/f' and n = 1 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('admite/rechaza=%s · CHECK en inventario=%s', t1, n);

    -- ── A7 · el catálogo: puro, interno ──────────────────────────────────
    select count(*) into n from pg_proc f join pg_namespace s on s.oid = f.pronamespace
     where s.nspname = 'public'
       and f.proname in ('precio_articulo', 'articulo_con_tonos', 'articulo_gratis', 'inventario_tipo_valido',
                         'tono_valido', 'tono_por_defecto')
       and f.provolatile = 'i' and not f.prosecdef and f.proconfig @> array['search_path=""'];
    select count(*) into n1 from pg_proc f join pg_namespace s on s.oid = f.pronamespace
     where s.nspname = 'public'
       and f.proname in ('precio_articulo', 'articulo_con_tonos', 'articulo_gratis', 'inventario_tipo_valido',
                         'tono_valido', 'tono_por_defecto')
       and (has_function_privilege('authenticated', f.oid, 'execute') or has_function_privilege('anon', f.oid, 'execute'));
    v_o := v_o || 7; v_p := v_p || 'A7 · las seis del catálogo (con tono_valido y tono_por_defecto): immutable, invoker, search_path vacío, sin execute para el cliente'::text;
    v_r := v_r || case when n = 6 and n1 = 0 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('con su forma=%s de 6 · con execute del cliente=%s', n, n1);

    -- ── A8 · comprar_articulo y elegir_tono: misma firma ─────────────────
    select count(*) into n from pg_proc f
     where f.oid in (to_regprocedure('public.comprar_articulo(text, text, text)'),
                     to_regprocedure('public.elegir_tono(text, text, text)'))
       and f.prosecdef and f.provolatile = 'v' and f.prorettype = 'text'::regtype
       and f.proconfig @> array['search_path=""']
       and has_function_privilege('authenticated', f.oid, 'execute')
       and not has_function_privilege('anon', f.oid, 'execute');
    select count(*) into n1 from pg_proc f join pg_namespace s on s.oid = f.pronamespace
     where s.nspname = 'public' and f.proname in ('comprar_articulo', 'elegir_tono', 'usar_articulo', 'mi_inventario');
    v_o := v_o || 8; v_p := v_p || 'A8 · comprar_articulo y elegir_tono: definer, text, search_path vacío, authenticated sí y anon no; una firma cada una de las cuatro'::text;
    v_r := v_r || case when n = 2 and n1 = 4 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('con su forma=%s de 2 · firmas de las cuatro=%s', n, n1);

    -- ── A9 · la tabla premium ────────────────────────────────────────────
    select count(*) into n1 from information_schema.columns
     where table_schema = 'public' and table_name = 'premium'
       and (column_name, data_type, is_nullable) in (
             ('jugador_id', 'uuid', 'NO'), ('hasta', 'timestamp with time zone', 'NO'),
             ('plan', 'text', 'NO'), ('actualizado_en', 'timestamp with time zone', 'NO'));
    select count(*) into n2 from information_schema.columns where table_schema = 'public' and table_name = 'premium';
    select count(*) into n from pg_constraint
     where conrelid = 'public.premium'::regclass and contype = 'f' and confdeltype = 'c' and confrelid = 'auth.users'::regclass;
    select string_agg(pg_get_constraintdef(oid), ' ') into t1 from pg_constraint
     where conrelid = 'public.premium'::regclass and contype in ('p', 'c');
    select c.relrowsecurity into ok1 from pg_class c where c.oid = 'public.premium'::regclass;
    select count(*), count(*) filter (where cmd = 'SELECT' and roles = '{authenticated}') into n3, n
      from pg_policies where schemaname = 'public' and tablename = 'premium';
    ok2 := has_table_privilege('authenticated', 'public.premium', 'select')
       and not has_table_privilege('authenticated', 'public.premium', 'insert')
       and not has_table_privilege('authenticated', 'public.premium', 'update')
       and not has_table_privilege('authenticated', 'public.premium', 'delete')
       and not has_table_privilege('anon', 'public.premium', 'select');
    v_o := v_o || 9; v_p := v_p || 'A9 · premium: 4 columnas, PK jugador_id con cascada, plan mes/semestre/anio; RLS con UNA política de lectura propia; el cliente sólo lee'::text;
    v_r := v_r || case when n1 = 4 and n2 = 4 and t1 like '%PRIMARY KEY (jugador_id)%' and t1 like '%mes%semestre%anio%'
                        and ok1 and n3 = 1 and n = 1 and ok2 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('columnas=%s de 4 (hay %s) · cascada=%s · RLS=%s · políticas=%s (lectura de authenticated=%s) · sólo lectura=%s',
                         n1, n2, (select count(*) from pg_constraint where conrelid = 'public.premium'::regclass and contype = 'f'), ok1, n3, n, ok2);

    -- ── A10 · es_premium (interna) y mi_premium ──────────────────────────
    select f.prosecdef and f.provolatile = 's' and f.proconfig @> array['search_path=""']
           and not has_function_privilege('anon', f.oid, 'execute')
           and not has_function_privilege('authenticated', f.oid, 'execute')
           and has_function_privilege('service_role', f.oid, 'execute')
      into ok1 from pg_proc f where f.oid = to_regprocedure('public.es_premium(uuid)');
    select not f.prosecdef and f.proretset and f.proconfig @> array['search_path=""']
           and pg_get_function_result(f.oid) = 'TABLE(hasta timestamp with time zone, ahora timestamp with time zone)'
           and has_function_privilege('authenticated', f.oid, 'execute')
           and not has_function_privilege('anon', f.oid, 'execute')
      into ok2 from pg_proc f where f.oid = to_regprocedure('public.mi_premium()');
    v_o := v_o || 10; v_p := v_p || 'A10 · es_premium: definer, sin execute para anon ni authenticated (sí service_role); mi_premium: invoker, (hasta, ahora), sólo authenticated'::text;
    v_r := v_r || case when coalesce(ok1, false) and coalesce(ok2, false) then 'PASA' else 'FALLA' end;
    v_d := v_d || format('es_premium=%s · mi_premium=%s', coalesce(ok1::text, 'no existe'), coalesce(ok2::text, 'no existe'));

    -- ── A11 · la corona: premium al final de las cinco RPC de ranking ────
    select count(*) into n from unnest(RANKINGS) r
      join pg_proc f on f.oid = to_regprocedure(r)
     where pg_get_function_result(f.oid) like '%, premium boolean)'
       and f.prosecdef and f.proconfig @> array['search_path=""']
       and has_function_privilege('authenticated', f.oid, 'execute')
       and not has_function_privilege('anon', f.oid, 'execute');
    select count(*) into n1 from pg_proc f join pg_namespace s on s.oid = f.pronamespace
     where s.nspname = 'public' and f.proname in ('ranking_top', 'ranking_mio', 'mini_perfil', 'ranking_semana_top', 'ranking_semana_mio');
    t1 := pg_get_function_result(to_regprocedure('public.ranking_top(text)'));
    t2 := pg_get_function_result(to_regprocedure('public.ranking_semana_top(text, smallint)'));
    v_o := v_o || 11; v_p := v_p || 'A11 · ranking_top, ranking_mio, mini_perfil y las dos de la semana terminan en premium boolean; definer, authenticated sí y anon no; una firma cada una; la semanal del top = ranking_top'::text;
    v_r := v_r || case when n = 5 and n1 = 5 and t1 = t2 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('con premium al final=%s de 5 · firmas=%s · top semanal = top=%s', n, n1, t1 = t2);

    -- ── A12 · avatares_hechos ────────────────────────────────────────────
    select count(*) into n1 from information_schema.columns
     where table_schema = 'public' and table_name = 'avatares_hechos'
       and column_name in ('base', 'tono', 'nivel', 'hecho_en');
    select pg_get_constraintdef(oid) into t1 from pg_constraint
     where conrelid = 'public.avatares_hechos'::regclass and contype = 'p';
    select c.relrowsecurity into ok1 from pg_class c where c.oid = 'public.avatares_hechos'::regclass;
    -- TIE-1b 1b-ii (`tie1b_avatares`, bloque B): el cliente la LEE desde entonces,
    -- con una sola política de lectura; escribirla sigue cerrado.
    select count(*) into n2 from pg_policies where schemaname = 'public' and tablename = 'avatares_hechos'
       and not (policyname = 'avatares_hechos_lectura' and cmd = 'SELECT');
    ok2 := not has_table_privilege('anon', 'public.avatares_hechos', 'select')
       and not has_table_privilege('authenticated', 'public.avatares_hechos', 'insert')
       and not has_table_privilege('authenticated', 'public.avatares_hechos', 'update')
       and not has_table_privilege('authenticated', 'public.avatares_hechos', 'delete');
    v_o := v_o || 12; v_p := v_p || 'A12 · avatares_hechos: (base, tono, nivel, hecho_en), PK de tres; RLS sin más política que la de lectura de la 1b-ii; el cliente no la escribe'::text;
    v_r := v_r || case when n1 = 4 and t1 = 'PRIMARY KEY (base, tono, nivel)' and ok1 and n2 = 0 and ok2 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('columnas=%s de 4 · %s · RLS=%s · otras políticas=%s · cerrada a la escritura=%s', n1, coalesce(t1, 'sin PK'), ok1, n2, ok2);

    -- ── A13 · la siembra: 48 estáticos y los 6 animados de hoy ───────────
    select count(*), count(*) filter (where nivel = 's'), count(*) filter (where nivel = 'a')
      into n, n1, n2 from public.avatares_hechos;
    select count(*) into n3 from public.avatares_hechos h
      join unnest(BASES) b on b = h.base
     where h.nivel = 's' and h.tono in ('t1', 't2', 't3', 't4');
    select string_agg(h.base || ' ' || h.tono, ', ' order by h.base, h.tono) into t1
      from public.avatares_hechos h where h.nivel = 'a';
    v_o := v_o || 13; v_p := v_p || 'A13 · avatares_hechos con 54 filas: los 48 estáticos (12 × t1…t4) y los 6 animados f01 t1, f03 t2, f06 t4, m02 t2, m05 t3, m06 t3 (cuando Victor marque más, sube)'::text;
    v_r := v_r || case when n = 54 and n1 = 48 and n3 = 48 and n2 = 6
                        and t1 = 'f01 t1, f03 t2, f06 t4, m02 t2, m05 t3, m06 t3' then 'PASA' else 'FALLA' end;
    v_d := v_d || format('filas=%s · estáticos=%s (de las 12 bases=%s) · animados=%s: %s', n, n1, n3, n2, t1);

    -- ── A14 · el tipo pack en el libro ───────────────────────────────────
    select pg_get_constraintdef(oid) into t1 from pg_constraint
     where conrelid = 'public.movimientos'::regclass and conname = 'movimientos_tipo_chk';
    select count(*) into n1 from unnest(TIPOS) as x(tipo) where t1 like '%''' || x.tipo || '''%';
    select count(*) into n2 from regexp_matches(coalesce(t1, ''), '''[a-z_]+''', 'g');
    v_o := v_o || 14; v_p := v_p || 'A14 · movimientos_tipo_chk: los 15 tipos de antes, pack, premio_invitacion y premio_invitador (GEN-1), ninguno más'::text;
    v_r := v_r || case when n1 = 18 and n2 = 18 and t1 like '%''pack''%' then 'PASA' else 'FALLA' end;
    v_d := v_d || format('de la lista=%s de 18 · literales en la restricción=%s', n1, n2);

    -- ── A15 · la semana cuenta el pack ───────────────────────────────────
    select pg_get_indexdef(i.indexrelid) into t1 from pg_index i
      join pg_class c on c.oid = i.indexrelid
     where i.indrelid = 'public.movimientos'::regclass and c.relname = 'movimientos_semana_idx';
    select f.prosrc into t2 from pg_proc f where f.oid = to_regprocedure('public.semana_fortunas(timestamptz, timestamptz)');
    ok1 := t1 like '%''pack''%' and t1 like '%''premio_guiada''%' and t1 like '%''salida_ia''%';
    ok2 := t2 like '%''constancia'', ''video'', ''premio_guiada'', ''pack''%';
    v_o := v_o || 15; v_p := v_p || 'A15 · movimientos_semana_idx y semana_fortunas nombran pack entre los abonos sueltos'::text;
    v_r := v_r || case when ok1 and ok2 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('índice con pack=%s · semana_fortunas con pack en los sueltos=%s', coalesce(ok1::text, 'sin índice'), coalesce(ok2::text, 'sin función'));

    -- ── A16 · profiles: insert sólo por columnas ─────────────────────────
    select string_agg(column_name, ',' order by column_name) into t1 from information_schema.column_privileges
     where table_schema = 'public' and table_name = 'profiles' and grantee = 'authenticated' and privilege_type = 'INSERT';
    select count(*) into n1 from information_schema.column_privileges
     where table_schema = 'public' and table_name = 'profiles' and grantee in ('anon', 'PUBLIC') and privilege_type = 'INSERT';
    select count(*) into n2 from information_schema.role_table_grants
     where table_schema = 'public' and table_name = 'profiles' and grantee in ('anon', 'authenticated', 'PUBLIC')
       and privilege_type = 'INSERT';
    v_o := v_o || 16; v_p := v_p || 'A16 · profiles: authenticated inserta sólo id, username, origen y origen_datos (lo del Bautizo); anon nada; ningún insert de tabla'::text;
    v_r := v_r || case when t1 = 'id,origen,origen_datos,username' and n1 = 0 and n2 = 0 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('columnas de authenticated=%s · de anon=%s · de tabla=%s', coalesce(t1, 'ninguna'), n1, n2);

    -- ── A17 · profiles: sin delete, truncate, trigger ni references ──────
    select coalesce(string_agg(grantee || ':' || privilege_type, ',' order by grantee, privilege_type), '') into t1
      from information_schema.role_table_grants
     where table_schema = 'public' and table_name = 'profiles' and grantee in ('anon', 'authenticated', 'PUBLIC')
       and privilege_type in ('DELETE', 'TRUNCATE', 'TRIGGER', 'REFERENCES');
    select count(*) into n1 from information_schema.column_privileges
     where table_schema = 'public' and table_name = 'profiles' and grantee in ('anon', 'authenticated', 'PUBLIC')
       and privilege_type = 'REFERENCES';
    v_o := v_o || 17; v_p := v_p || 'A17 · profiles: ni anon ni authenticated tienen delete, truncate, trigger ni references (Eliminar cuenta borra por la Edge Function y la cascada)'::text;
    v_r := v_r || case when t1 = '' and n1 = 0 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('de tabla=%s · references por columna=%s', case when t1 = '' then 'ninguno' else t1 end, n1);

    -- ── A18 · profiles: select y update, como estaban ────────────────────
    select string_agg(column_name, ',' order by column_name) into t1 from information_schema.column_privileges
     where table_schema = 'public' and table_name = 'profiles' and grantee = 'authenticated' and privilege_type = 'SELECT';
    select string_agg(column_name, ',' order by column_name) into t2 from information_schema.column_privileges
     where table_schema = 'public' and table_name = 'profiles' and grantee = 'authenticated' and privilege_type = 'UPDATE';
    select count(*) into n from pg_policies where schemaname = 'public' and tablename = 'profiles' and policyname = 'profiles_insert_propio';
    v_o := v_o || 18; v_p := v_p || 'A18 · profiles: select (id, username, pais, estado) y update (username, pais, estado) intactos; profiles_insert_propio sigue'::text;
    v_r := v_r || case when t1 = 'estado,id,pais,username' and t2 = 'estado,pais,username' and n = 1 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('select=%s · update=%s · política de alta=%s', t1, t2, n);

    -- ── A19 · el avatar gratis «inicial» (D-10, ajuste S1-1) ─────────────
    t1 := concat_ws('/', public.articulo_gratis('avatar', 'inicial'),
                         coalesce(public.precio_articulo('avatar', 'inicial')::text, 'nulo'),
                         public.articulo_con_tonos('avatar', 'inicial'),
                         public.articulo_con_tonos('avatar', 'f01'));
    v_o := v_o || 19; v_p := v_p || 'A19 · avatar «inicial» (D-10): gratis, sin precio y sin tonos; los de pago siguen con piel'::text;
    v_r := v_r || case when t1 = 't/nulo/f/t' then 'PASA' else 'FALLA' end;
    v_d := v_d || ('gratis/precio/tonos de inicial/tonos de f01=' || t1);

    -- ═══ GRUPO B · lo que ve el cliente (sin escribir) ═══════════════════
    select p.id, p.username into U, un from public.profiles p order by p.created_at, p.id limit 1;

    -- ── B1 · mi_premium ──────────────────────────────────────────────────
    t1 := pg_temp.tie1b_llamar(U, 'select count(*)::text from public.mi_premium()');
    t2 := pg_temp.tie1b_llamar(null, 'select count(*)::text from public.mi_premium()');
    t3 := pg_temp.tie1b_llamar(null, 'select count(*)::text from public.mi_premium()', 'anon');
    select count(*) into n from public.premium;
    v_o := v_o || 101; v_p := v_p || 'B1 · mi_premium: la cuenta de prueba, cero filas; sin sesión, cero; anon, sin permiso; premium vacía'::text;
    v_r := v_r || case when U is not null and t1 = '0' and t2 = '0' and t3 = 'ERROR·42501' and n = 0 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('cuenta de prueba=%s · sin sesión=%s · anon=%s · filas en premium=%s', t1, t2, t3, n);

    -- ── B2 · las RPC de ranking devuelven premium = false ────────────────
    t1 := pg_temp.tie1b_llamar(U, 'select count(*)::text || ''/'' || count(*) filter (where premium)::text from public.ranking_top(''fortunas'')');
    t2 := pg_temp.tie1b_llamar(U, 'select string_agg(premium::text, '','') from public.ranking_mio(''fortunas'')');
    t3 := pg_temp.tie1b_llamar(U, format('select string_agg(premium::text, '','') from public.mini_perfil(%L)', un));
    t4 := pg_temp.tie1b_llamar(U, 'select count(*) filter (where premium)::text from public.ranking_semana_top(''fortunas'')');
    t5 := pg_temp.tie1b_llamar(U, 'select string_agg(premium::text, '','') from public.ranking_semana_mio(''fortunas'')');
    v_o := v_o || 102; v_p := v_p || 'B2 · como la cuenta de prueba: ranking_top con filas y ninguna premium; ranking_mio, mini_perfil y ranking_semana_mio premium = false; la semanal sin premium'::text;
    v_r := v_r || case when t1 like '%/0' and t1 not like '0/%' and t2 = 'false' and t3 = 'false' and t4 = '0' and t5 = 'false'
                       then 'PASA' else 'FALLA' end;
    v_d := v_d || format('top filas/premium=%s · mio=%s · mini_perfil=%s · semana top premium=%s · semana mio=%s', t1, t2, t3, t4, t5);

    -- ── B3 · lo interno no se llama desde el cliente ─────────────────────
    t1 := pg_temp.tie1b_llamar(U, format('select public.es_premium(%L::uuid)::text', U));
    t2 := pg_temp.tie1b_llamar(U, 'select public.precio_articulo(''reverso'', ''azul'')::text');
    t3 := pg_temp.tie1b_llamar(U, 'select public.tono_valido(''avatar'', ''t1'')::text');
    t4 := pg_temp.tie1b_llamar(U, 'select count(*)::text from public.avatares_hechos');
    t5 := pg_temp.tie1b_llamar(U, 'select count(*)::text from public.premium');
    -- TIE-1b 1b-ii: avatares_hechos la lee el cliente entera (antes, 42501).
    select count(*) into n from public.avatares_hechos;
    v_o := v_o || 103; v_p := v_p || 'B3 · como el cliente: es_premium, precio_articulo y tono_valido → 42501; avatares_hechos → todas sus filas (1b-ii); premium → sólo lo suyo (0)'::text;
    v_r := v_r || case when t1 = 'ERROR·42501' and t2 = 'ERROR·42501' and t3 = 'ERROR·42501' and t4 = n::text and t5 = '0'
                       then 'PASA' else 'FALLA' end;
    v_d := v_d || format('es_premium=%s · precio=%s · tono_valido=%s · avatares_hechos=%s · premium=%s', t1, t2, t3, t4, t5);

    -- ── B4 · comprar sin sesión: no llega al cobro ───────────────────────
    t1 := pg_temp.tie1b_llamar(null, 'select public.comprar_articulo(''reverso'', ''azul'')');
    t2 := pg_temp.tie1b_llamar(null, 'select public.comprar_articulo(''avatar'', ''f01.animado'', ''t1'')');
    t3 := pg_temp.tie1b_llamar(null, 'select public.elegir_tono(''avatar'', ''f01'', ''t2'')');
    v_o := v_o || 104; v_p := v_p || 'B4 · sin sesión: comprar reverso, comprar avatar animado y elegir tono → sin_sesion (no escribe)'::text;
    v_r := v_r || case when t1 = 'sin_sesion' and t2 = 'sin_sesion' and t3 = 'sin_sesion' then 'PASA' else 'FALLA' end;
    v_d := v_d || format('reverso=%s · animado=%s · tono=%s', t1, t2, t3);

    perform set_config('request.jwt.claims', '', true);
    raise exception 'tie1b_deshacer';
  exception when others then
    if sqlerrm <> 'tie1b_deshacer' then
      v_o := v_o || 999; v_p := v_p || 'X · el guion se detuvo'::text;
      v_r := v_r || 'FALLA'::text;
      v_d := v_d || (sqlstate || ' · ' || sqlerrm);
    end if;
  end;

  return query select * from unnest(v_o, v_p, v_r, v_d);
end
$fn$;

select prueba, resultado, detalle
  from pg_temp.tie1b_verificar()
 order by orden;

rollback;
