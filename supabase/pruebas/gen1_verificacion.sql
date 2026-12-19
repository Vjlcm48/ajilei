-- ═══════════════════════════════════════════════════════════════════════════
-- AJILEI · GEN-1 · Tanda 1b + 1c — Verificación: el enlace, la invitación y el bono
-- ═══════════════════════════════════════════════════════════════════════════
-- Ficha AJILEI_GEN-1_Tanda1bc_v1.0.md §2 (A.2). Migración que verifica:
-- supabase/migrations/20261218220000_gen1_invitacion.sql. Molde: tut1_verificacion.sql.
--
-- CÓMO SE USA: `npm run guiones` lo corre entero contra un Postgres en memoria antes del push.
-- Después del push, Victor lo pega ENTERO en el SQL Editor, lo corre una vez y lo guarda como
-- «GEN-1 · verificación». Devuelve UNA tabla `prueba | resultado | detalle` de 24 filas: 9 del
-- Grupo A (forma y permisos) y 15 del Grupo B (comportamiento). Cada fila debe decir PASA.
--
-- NO DEJA RASTRO. El Grupo A solo lee el catálogo. El Grupo B lo hace todo dentro de un bloque
-- con `exception` y lo deshace lanzando `gen1_deshacer`; aquí, además, `begin;` … `rollback;`.
--
-- LAS CUENTAS DEL GRUPO B (fabricadas y borradas con el bloque):
--   I   la invitadora, con correo de Gmail.
--   A   invitada por I: cobra al alta; cierra su primera mano contra las IAS.
--   B   invitada por I: cierra su primera mano contra Q, entre personas.
--   Q   la rival de B; sin invitación.
--   G   invitada por I con un Gmail; cobra, se borra y vuelve como G2 con otro alias.
--   M   la misma persona que I (otro alias del mismo Gmail): no cobra nadie.
--   X   llega con un código que no es de nadie: no cobra nadie y el alta sigue.
--   F01…F18  las invitadas que llevan a I hasta 20 (se pagan llamando a la interna).
--   T   la amiga 21: cobra su invitación; a I ya no le llega nada.
-- ═══════════════════════════════════════════════════════════════════════════

begin;

-- ── GRUPO A · forma y permisos ─────────────────────────────────────────────
create or replace function pg_temp.gen1_fila(p_o integer, p_c text, p_ok boolean, p_d text)
returns jsonb language sql immutable as $fn$
  select jsonb_build_object('o', p_o, 'c', p_c, 'r', case when coalesce(p_ok, false) then 'PASA' else 'FALLA' end, 'd', coalesce(p_d, '(sin detalle)'))
$fn$;

create or replace function pg_temp.gen1_verificar_a()
returns table (orden integer, prueba text, resultado text, detalle text)
language plpgsql
as $fn$
declare
  TIPOS constant text[] := array['bono_bienvenida', 'constancia', 'video', 'entrada_ia', 'recarga_ia',
                                 'salida_ia', 'abandono_ia', 'compra', 'ajuste_admin', 'garantia_pvp',
                                 'liberacion_pvp', 'resultado_pvp', 'recarga_pvp', 'consulta', 'premio_guiada',
                                 'pack', 'premio_invitacion', 'premio_invitador'];
  CLIENTE constant text[] := array['public.mi_enlace_invitacion()', 'public.mis_invitaciones()',
                                   'public.marcar_invitaciones_vistas()', 'public.mi_llegada()'];
  VOLATIL constant text[] := array['v', 's', 'v', 's'];
  INTERNAS constant text[] := array['public.premio_invitacion_hc()', 'public.tope_invitaciones()',
                                    'public.generar_codigo_invitacion()', 'public.cobrar_invitacion_alta(uuid, text)',
                                    'public.cobrar_invitador_si_toca(uuid)', 'public.guiada_premio_invitacion(uuid)',
                                    'public.al_cerrar_primera_mano_ia()', 'public.al_cerrar_primera_mano_pvp()'];
  CIERRES constant text[] := array['abandono_ia', 'liberacion_pvp', 'salida_ia'];
  SUELTOS constant text[] := array['bono_bienvenida', 'constancia', 'pack', 'premio_guiada', 'premio_invitacion', 'premio_invitador', 'video'];
  f  jsonb := '[]';
  x  text;
  x2 text;
  x3 text;
  n  integer;
  n1 integer;
  n2 integer;
  ok boolean;
  src text;
  idx text;
  listas text[];
  l_cierres text[]; l_sueltos text[]; l_indice text[];
begin
  -- ── A1 · los dos tipos nuevos, sin perder ninguno ──────────────────────
  select pg_get_constraintdef(oid) into x from pg_constraint
   where conrelid = 'public.movimientos'::regclass and conname = 'movimientos_tipo_chk';
  select count(*) into n1 from unnest(TIPOS) as t(tipo) where x like '%''' || t.tipo || '''%';
  select count(*) into n2 from regexp_matches(coalesce(x, ''), '''[a-z_]+''', 'g');
  f := f || pg_temp.gen1_fila(1, 'A1 · movimientos_tipo_chk: los 16 tipos de antes, premio_invitacion y premio_invitador, ninguno más',
            n1 = 18 and n2 = 18, format('de la lista=%s de 18 · literales en la restricción=%s', n1, n2));

  -- ── A2 · las tres tablas ───────────────────────────────────────────────
  x := (select string_agg(attname || ':' || format_type(atttypid, atttypmod) || ':' || attnotnull, ', ' order by attnum)
          from pg_attribute where attrelid = 'public.enlaces_invitacion'::regclass and attnum > 0 and not attisdropped);
  x2 := (select string_agg(attname || ':' || format_type(atttypid, atttypmod) || ':' || attnotnull, ', ' order by attnum)
           from pg_attribute where attrelid = 'public.invitaciones'::regclass and attnum > 0 and not attisdropped);
  x3 := (select string_agg(attname || ':' || format_type(atttypid, atttypmod) || ':' || attnotnull, ', ' order by attnum)
           from pg_attribute where attrelid = 'public.premios_invitacion'::regclass and attnum > 0 and not attisdropped);
  ok := x = 'jugador_id:uuid:true, codigo:text:true, creado_en:timestamp with time zone:true'
        and x2 = 'invitado_id:uuid:true, invitador_id:uuid:false, codigo:text:true, creado_en:timestamp with time zone:true, estado:text:true, pagada_en:timestamp with time zone:false, visto:boolean:true'
        and x3 = 'huella:text:true, jugador_id:uuid:true, invitador_id:uuid:true, cobrado_en:timestamp with time zone:true'
        and (select pg_get_constraintdef(oid) from pg_constraint where conrelid = 'public.enlaces_invitacion'::regclass and contype = 'f')
              like '%REFERENCES profiles(id) ON DELETE CASCADE'
        and (select count(*) from pg_constraint where conrelid = 'public.enlaces_invitacion'::regclass and contype = 'u') = 1
        and (select count(*) from pg_constraint where conrelid = 'public.enlaces_invitacion'::regclass and contype = 'c'
               and pg_get_constraintdef(oid) like '%A-HJ-NP-Z2-9%') = 1
        and (select string_agg(pg_get_constraintdef(oid), ' | ' order by pg_get_constraintdef(oid))
               from pg_constraint where conrelid = 'public.invitaciones'::regclass and contype = 'f')
              = 'FOREIGN KEY (invitado_id) REFERENCES profiles(id) ON DELETE CASCADE | FOREIGN KEY (invitador_id) REFERENCES profiles(id) ON DELETE SET NULL'
        and (select count(*) from pg_constraint where conrelid = 'public.invitaciones'::regclass and contype = 'c'
               and conname in ('invitaciones_codigo_chk', 'invitaciones_estado_chk')) = 2
        and exists (select 1 from pg_constraint where conrelid = 'public.premios_invitacion'::regclass and contype = 'p'
                      and pg_get_constraintdef(oid) = 'PRIMARY KEY (huella)')
        and not exists (select 1 from pg_constraint where conrelid = 'public.premios_invitacion'::regclass and contype = 'f');
  f := f || pg_temp.gen1_fila(2, 'A2 · enlaces_invitacion (jugador_id → profiles en cascada, codigo único y con forma), invitaciones (dos FK, cascada y set null; codigo y estado con su check) y premios_invitacion (huella clave, SIN FK)',
            ok, format('enlaces: %s · invitaciones: %s · premios: %s', x, x2, x3));

  -- ── A3 · las puertas ───────────────────────────────────────────────────
  ok := (select relrowsecurity from pg_class where oid = 'public.enlaces_invitacion'::regclass)
        and (select relrowsecurity from pg_class where oid = 'public.invitaciones'::regclass)
        and (select relrowsecurity from pg_class where oid = 'public.premios_invitacion'::regclass)
        and (select count(*) from pg_policy where polrelid = 'public.enlaces_invitacion'::regclass and polcmd = 'r') = 1
        and (select count(*) from pg_policy where polrelid = 'public.enlaces_invitacion'::regclass) = 1
        and (select count(*) from pg_policy where polrelid = 'public.invitaciones'::regclass and polcmd = 'r') = 1
        and (select count(*) from pg_policy where polrelid = 'public.invitaciones'::regclass) = 1
        and (select count(*) from pg_policy where polrelid = 'public.premios_invitacion'::regclass) = 0
        and has_table_privilege('authenticated', 'public.enlaces_invitacion', 'select')
        and has_table_privilege('authenticated', 'public.invitaciones', 'select')
        and not has_table_privilege('authenticated', 'public.enlaces_invitacion', 'insert, update, delete, truncate, references, trigger')
        and not has_table_privilege('authenticated', 'public.invitaciones', 'insert, update, delete, truncate, references, trigger')
        and not has_table_privilege('authenticated', 'public.premios_invitacion', 'select, insert, update, delete, truncate, references, trigger')
        and not has_table_privilege('anon', 'public.enlaces_invitacion', 'select, insert, update, delete, truncate, references, trigger')
        and not has_table_privilege('anon', 'public.invitaciones', 'select, insert, update, delete, truncate, references, trigger')
        and not has_table_privilege('anon', 'public.premios_invitacion', 'select, insert, update, delete, truncate, references, trigger');
  f := f || pg_temp.gen1_fila(3, 'A3 · RLS en las tres; enlaces e invitaciones: una política de lectura de lo propio y sólo select para authenticated; premios_invitacion: cero políticas y sin privilegios; anon, nada',
            ok, format('políticas: enlaces=%s · invitaciones=%s · premios=%s',
                       (select count(*) from pg_policy where polrelid = 'public.enlaces_invitacion'::regclass),
                       (select count(*) from pg_policy where polrelid = 'public.invitaciones'::regclass),
                       (select count(*) from pg_policy where polrelid = 'public.premios_invitacion'::regclass)));

  -- ── A4 · las cuatro del cliente ────────────────────────────────────────
  select count(*) into n from generate_subscripts(CLIENTE, 1) i
    join pg_proc p on p.oid = to_regprocedure(CLIENTE[i])
   where p.pronargs = 0 and p.provolatile = VOLATIL[i]::"char" and p.prosecdef
     and 'search_path=""' = any (p.proconfig) and p.prorettype = 'jsonb'::regtype
     and has_function_privilege('authenticated', p.oid, 'execute')
     and not has_function_privilege('anon', p.oid, 'execute')
     and (select count(*) from pg_proc q where q.proname = p.proname and q.pronamespace = 'public'::regnamespace) = 1;
  f := f || pg_temp.gen1_fila(4, 'A4 · mi_enlace_invitacion (volatile), mis_invitaciones (stable), marcar_invitaciones_vistas (volatile) y mi_llegada (stable): una firma sin argumentos, jsonb, definer, search_path vacío; authenticated sí, anon no',
            n = 4, format('con su forma=%s de 4', n));

  -- ── A5 · las internas, a nadie; las cifras ─────────────────────────────
  select count(*) into n from unnest(INTERNAS) as i(firma)
   where to_regprocedure(i.firma) is null
      or has_function_privilege('authenticated', i.firma, 'execute') or has_function_privilege('anon', i.firma, 'execute');
  f := f || pg_temp.gen1_fila(5, 'A5 · las ocho internas existen y ni authenticated ni anon las llaman; premio 1.000 · tope 20 · límites 10 por minuto para crear el enlace y marcar visto',
            n = 0 and public.premio_invitacion_hc() = 1000 and public.tope_invitaciones() = 20
            and public.limite_dinero('mi_enlace_invitacion') = 10 and public.limite_dinero('marcar_invitaciones_vistas') = 10
            and public.limite_dinero('cobrar_guiada') = 5 and public.limite_dinero('mis_invitaciones') is null,
            format('abiertas o ausentes=%s de 8 · premio=%s · tope=%s · límites=%s/%s', n, public.premio_invitacion_hc(),
                   public.tope_invitaciones(), public.limite_dinero('mi_enlace_invitacion'), public.limite_dinero('marcar_invitaciones_vistas')));

  -- ── A6 · dónde se engancha ─────────────────────────────────────────────
  select pg_get_triggerdef(t.oid) into x from pg_trigger t
   where t.tgrelid = 'public.mesas_ia'::regclass and t.tgname = 'mesas_ia_primera_mano_trg';
  select pg_get_triggerdef(t.oid) into x2 from pg_trigger t
   where t.tgrelid = 'public.partida_asientos'::regclass and t.tgname = 'partida_asientos_primera_mano_trg';
  ok := x like '%AFTER UPDATE OF mano_informada ON public.mesas_ia FOR EACH ROW WHEN %old.mano_informada = 0%new.mano_informada >= 1%al_cerrar_primera_mano_ia()'
        and x2 like '%AFTER UPDATE OF manos ON public.partida_asientos FOR EACH ROW WHEN %old.manos = 0%new.manos >= 1%new.uid IS NOT NULL%al_cerrar_primera_mano_pvp()'
        and exists (select 1 from pg_trigger t where t.tgrelid = 'public.profiles'::regclass and t.tgname = 'profiles_abrir_billetera_trg')
        and (select prosrc from pg_proc where oid = 'public.al_crear_perfil()'::regprocedure)
              like '%abrir_billetera(new.id)%cobrar_invitacion_alta(new.id, new.origen_datos ->> ''inv'')%';
  f := f || pg_temp.gen1_fila(6, 'A6 · el alta paga desde al_crear_perfil, después de la billetera; la primera mano, con un disparador after update en mesas_ia y otro en partida_asientos, sólo de 0 a ≥ 1',
            ok, format('mesas_ia=%s · partida_asientos=%s', coalesce(x, 'no existe'), coalesce(x2, 'no existe')));

  -- ── A7 · «Esta semana»: el índice y el cuerpo con los dos ──────────────
  select p.prosrc into src from pg_proc p where p.oid = to_regprocedure('public.semana_fortunas(timestamptz, timestamptz)');
  select pg_get_indexdef(i.indexrelid) into idx from pg_index i
    join pg_class k on k.oid = i.indexrelid
   where i.indrelid = 'public.movimientos'::regclass and k.relname = 'movimientos_semana_idx';
  select array_agg(r.m[1] order by r.i) into listas
    from regexp_matches(coalesce(src, ''), 'm\.tipo in \(([^)]*)\)', 'g') with ordinality as r(m, i);
  select array_agg(y[1] order by y[1]) into l_cierres from regexp_matches(coalesce(listas[1], ''), '''([a-z_]+)''', 'g') y;
  select array_agg(y[1] order by y[1]) into l_sueltos from regexp_matches(coalesce(listas[3], ''), '''([a-z_]+)''', 'g') y;
  select array_agg(y[1] order by y[1]) into l_indice  from regexp_matches(coalesce(idx, ''), '''([a-z_]+)''', 'g') y;
  f := f || pg_temp.gen1_fila(7, 'A7 · semana_fortunas y movimientos_semana_idx nombran los mismos 10 tipos (3 cierres + 7 sueltos, con premio_invitacion y premio_invitador)',
            cardinality(listas) = 3 and l_cierres = CIERRES and l_sueltos = SUELTOS
            and l_indice = array(select unnest(CIERRES || SUELTOS) order by 1),
            format('cierres=%s · sueltos=%s · índice=%s', l_cierres, l_sueltos, l_indice));

  -- ── A8 · la lista blanca de registrar_evento ───────────────────────────
  select p.prosrc into src from pg_proc p where p.oid = to_regprocedure('public.registrar_evento(text, jsonb)');
  ok := src like '%not in (''invitacion\_enviada'', ''llegada\_mostrada'', ''llegada\_regalo'', ''llegada\_aprende'', ''llegada\_lobby'', ''pvp\_reconexion'', %'
        and src like '%''pvp\_reconexion'', ''mia\_abrir'', ''mia\_idea'', ''mia\_ocultar'', ''mia\_mostrar'', ''anuncio\_ia\_inicio'', ''anuncio\_ia\_omitido'', ''anuncio\_ia\_vuelto'')%'
        and src not like '%''invitado\_registrado''%' and src not like '%''invitador\_pagado''%';
  f := f || pg_temp.gen1_fila(8, 'A8 · registrar_evento: invitacion_enviada abre la lista blanca, la de LLE-1 sigue detrás letra por letra; invitado_registrado e invitador_pagado (los del servidor) no entran',
            ok, format('lista como debe=%s', ok));

  -- ── A9 · fuera de Realtime ─────────────────────────────────────────────
  select count(*) into n from pg_publication_tables
   where pubname = 'supabase_realtime' and schemaname = 'public'
     and tablename in ('enlaces_invitacion', 'invitaciones', 'premios_invitacion');
  f := f || pg_temp.gen1_fila(9, 'A9 · las tres tablas fuera de supabase_realtime', n = 0, format('en la publicación=%s', n));

  return query
    select (y ->> 'o')::integer, y ->> 'c', y ->> 'r', y ->> 'd'
      from jsonb_array_elements(f) y;
end
$fn$;
-- ── FIN DEL GRUPO A ────────────────────────────────────────────────────────

-- ── GRUPO B · comportamiento ───────────────────────────────────────────────
-- Una sentencia como el cliente (`authenticated` o `anon`, con la sesión de `p_uid` o sin
-- ninguna): su primera columna como texto, o `ERROR·<sqlstate>`.
create or replace function pg_temp.gen1_como(p_rol text, p_uid uuid, p_sql text)
returns text
language plpgsql
as $fn$
declare
  v text;
begin
  perform set_config('request.jwt.claims', case when p_uid is null then '' else json_build_object('sub', p_uid)::text end, true);
  if p_rol = 'anon' then set local role anon; else set local role authenticated; end if;
  execute p_sql into v;
  reset role;
  perform set_config('request.jwt.claims', '', true);
  return coalesce(v, '(nulo)');
exception when others then
  return 'ERROR·' || sqlstate;
end
$fn$;

-- La sesión de una cuenta para las llamadas que el guion hace como dueño (`postgres`).
create or replace function pg_temp.gen1_sesion(p_uid uuid)
returns void language sql as $fn$
  select set_config('request.jwt.claims', case when p_uid is null then '' else json_build_object('sub', p_uid)::text end, true);
$fn$;

-- Una cuenta: su usuario de auth y su perfil (el Bautizo), con o sin código de invitación.
create or replace function pg_temp.gen1_alta(p_uid uuid, p_correo text, p_usuario text, p_inv text)
returns void language plpgsql as $fn$
begin
  insert into auth.users (id, instance_id, aud, role, email, encrypted_password,
                          created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
  values (p_uid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
          p_correo, '', now(), now(), '{}', '{}');
  if p_inv is null then
    insert into public.profiles (id, username) values (p_uid, p_usuario);
  else
    insert into public.profiles (id, username, origen, origen_datos)
    values (p_uid, p_usuario, 'invitacion', jsonb_build_object('inv', p_inv, 'idioma', 'es-VE'));
  end if;
end
$fn$;

create or replace function pg_temp.gen1_verificar_b()
returns table (orden integer, prueba text, resultado text, detalle text)
language plpgsql
as $fn$
declare
  I  constant uuid := '6e100000-0000-4000-8000-0000000000a1';
  A  constant uuid := '6e100000-0000-4000-8000-0000000000a2';
  B  constant uuid := '6e100000-0000-4000-8000-0000000000a3';
  Q  constant uuid := '6e100000-0000-4000-8000-0000000000a4';
  G  constant uuid := '6e100000-0000-4000-8000-0000000000a5';
  G2 constant uuid := '6e100000-0000-4000-8000-0000000000a6';
  M  constant uuid := '6e100000-0000-4000-8000-0000000000a7';
  X  constant uuid := '6e100000-0000-4000-8000-0000000000a8';
  T  constant uuid := '6e100000-0000-4000-8000-0000000000a9';
  CORREO_I  constant text := 'ajilei.gen1.verif.i@gmail.com';
  ALIAS_M   constant text := 'ajileigen1verifi+m@googlemail.com';
  CORREO_G  constant text := 'ajilei.gen1.verif.g+uno@gmail.com';
  ALIAS_G   constant text := 'ajileigen1verifg+dos@gmail.com';
  CIEN      constant bigint := 100000;
  VISTAS    constant jsonb := '[{"asiento":0,"vista":{}},{"asiento":1,"vista":{}}]';
  f    jsonb := '[]';
  j    jsonb;
  jp   jsonb;
  jg   jsonb;
  cod  text;
  malo text;
  v_mesa public.mesa_ia_resultado;
  v_sala public.salas;
  t1 text; t2 text; t3 text; t4 text;
  n  integer; n1 integer; n2 integer; n3 integer;
  s0 bigint; s1 bigint;
  d  timestamptz; h timestamptz;
  ok boolean;
begin
  begin
    -- ── la invitadora y su enlace ─────────────────────────────────────────
    perform pg_temp.gen1_alta(I, CORREO_I, 'gen1_i_verif', null);
    delete from public.intentos_dinero where jugador_id = I;
    cod := pg_temp.gen1_como('authenticated', I, 'select public.mi_enlace_invitacion()::text')::jsonb ->> 'codigo';
    -- un código con forma que no es de nadie
    malo := 'ZZZZZZ';
    if exists (select 1 from public.enlaces_invitacion e where e.codigo = malo) then malo := 'YYYYYY'; end if;

    -- ── B1 · el alta con un código válido ────────────────────────────────
    perform pg_temp.gen1_alta(A, 'gen1.verif.a@example.invalid', 'gen1_a_verif', cod);
    select count(*) into n from public.movimientos
     where jugador_id = A and tipo = 'premio_invitacion' and monto = 1000
       and clave_idem = 'invitacion:' || public.huella_correo('gen1.verif.a@example.invalid');
    select count(*) into n1 from public.invitaciones
     where invitado_id = A and invitador_id = I and codigo = cod and estado = 'registrado' and pagada_en is null;
    select count(*) into n2 from public.premios_invitacion
     where huella = public.huella_correo('gen1.verif.a@example.invalid') and jugador_id = A and invitador_id = I;
    select count(*) into n3 from public.eventos
     where jugador_id = A and tipo = 'invitado_registrado' and datos = '{"estado":"registrado"}'::jsonb;
    f := f || pg_temp.gen1_fila(101, 'B1 · alta con el código de I: el invitado cobra 2.500 + 1.000 (saldo 3.500); una línea premio_invitacion con clave invitacion:<huella>; invitación registrado; la marca por huella; el evento invitado_registrado',
              cod ~ '^[A-HJ-NP-Z2-9]{6}$' and n = 1 and n1 = 1 and n2 = 1 and n3 = 1 and public.saldo_de(A) = 3500,
              format('código=%s · línea=%s · invitación=%s · marca=%s · evento=%s · saldo=%s', cod, n, n1, n2, n3, public.saldo_de(A)));

    -- ── B2 · mismo código, otra persona que no existe (X) y la misma persona (M) ──
    perform pg_temp.gen1_alta(X, 'gen1.verif.x@example.invalid', 'gen1_x_verif', malo);
    perform pg_temp.gen1_alta(M, ALIAS_M, 'gen1_m_verif', cod);
    select count(*) into n from public.invitaciones where invitado_id = X and estado = 'codigo_invalido' and invitador_id is null;
    select count(*) into n1 from public.movimientos where jugador_id = X and tipo = 'premio_invitacion';
    f := f || pg_temp.gen1_fila(102, 'B2 · un código con forma que no es de nadie: el alta sigue (perfil y bono de 2.500), invitación codigo_invalido sin invitador, ningún premio',
              exists (select 1 from public.profiles where id = X) and public.saldo_de(X) = 2500 and n = 1 and n1 = 0
              and exists (select 1 from public.eventos where jugador_id = X and tipo = 'invitado_registrado' and datos ->> 'estado' = 'codigo_invalido'),
              format('perfil=%s · saldo=%s · invitación=%s · premio=%s', exists (select 1 from public.profiles where id = X), public.saldo_de(X), n, n1));

    select count(*) into n from public.invitaciones where invitado_id = M and estado = 'misma_huella' and invitador_id = I;
    select count(*) into n1 from public.movimientos where jugador_id = M and tipo = 'premio_invitacion';
    f := f || pg_temp.gen1_fila(103, 'B3 · la misma persona que la invitadora (otro alias de su Gmail): misma_huella, ningún premio, ni bono (ya_otorgado): saldo 0',
              public.huella_correo(ALIAS_M) = public.huella_correo(CORREO_I) and n = 1 and n1 = 0 and public.saldo_de(M) = 0,
              format('misma huella=%s · invitación=%s · premio=%s · saldo=%s', public.huella_correo(ALIAS_M) = public.huella_correo(CORREO_I), n, n1, public.saldo_de(M)));

    -- ── B4 · una vez por persona: cobra, se borra y vuelve con otro alias ─
    perform pg_temp.gen1_alta(G, CORREO_G, 'gen1_g_verif', cod);
    t1 := (select estado from public.invitaciones where invitado_id = G);
    s0 := public.saldo_de(G);
    delete from auth.users where id = G;
    select count(*) into n from public.premios_invitacion where huella = public.huella_correo(CORREO_G);
    perform pg_temp.gen1_alta(G2, ALIAS_G, 'gen1_g2_verif', cod);
    select count(*) into n1 from public.movimientos where jugador_id = G2 and tipo = 'premio_invitacion';
    t2 := (select estado from public.invitaciones where invitado_id = G2);
    t3 := pg_temp.gen1_como('authenticated', G2, 'select public.premio_guiada_estado()::text');
    f := f || pg_temp.gen1_fila(104, 'B4 · cobra 3.500, borra la cuenta (la marca se queda) y vuelve con otro alias del mismo Gmail con el mismo enlace: ya_cobrada, 0 HC; la guiada la sigue viendo invitada (1.000)',
              t1 = 'registrado' and s0 = 3500 and n = 1 and n1 = 0 and t2 = 'ya_cobrada' and public.saldo_de(G2) = 0
              and t3::jsonb = '{"estado":"disponible","monto":1000,"tramo":"invitado"}'::jsonb,
              format('primera=%s (%s) · marca tras borrar=%s · vuelta=%s · premio=%s · saldo=%s · guiada %s', t1, s0, n, t2, n1, public.saldo_de(G2), t3));

    -- ── B5 · La llegada, por el libro ────────────────────────────────────
    t1 := pg_temp.gen1_como('authenticated', A, 'select public.mi_llegada()::text');
    t2 := pg_temp.gen1_como('authenticated', X, 'select public.mi_llegada()::text');
    t3 := pg_temp.gen1_como('authenticated', M, 'select public.mi_llegada()::text');
    t4 := pg_temp.gen1_como('authenticated', null, 'select public.mi_llegada()::text');
    f := f || pg_temp.gen1_fila(105, 'B5 · mi_llegada: el invitado, bono + 1.000 de gen1_i_verif (3.500 en total); el del código malo, bono sin invitación; la misma persona, sin bono; sin sesión, nada',
              t1::jsonb = '{"bono":true,"invitacion":1000,"invitador":"gen1_i_verif"}'::jsonb
              and t2::jsonb = '{"bono":true,"invitacion":0,"invitador":null}'::jsonb
              and t3::jsonb = '{"bono":false,"invitacion":0,"invitador":null}'::jsonb
              and t4::jsonb = '{"bono":false,"invitacion":0,"invitador":null}'::jsonb,
              format('A %s · X %s · M %s · sin sesión %s', t1, t2, t3, t4));

    -- ── B6 · la guiada del invitado: tramo invitado ──────────────────────
    t1 := pg_temp.gen1_como('authenticated', A, 'select public.premio_guiada_estado()::text');
    t2 := pg_temp.gen1_como('authenticated', X, 'select public.premio_guiada_estado()::text');
    f := f || pg_temp.gen1_fila(106, 'B6 · guiada_premio_invitacion por la huella: el invitado ve 1.000 (tramo invitado, tope de 2.000); el del código malo sigue limpio (2.000)',
              t1::jsonb = '{"estado":"disponible","monto":1000,"tramo":"invitado"}'::jsonb
              and t2::jsonb = '{"estado":"disponible","monto":2000,"tramo":"limpio"}'::jsonb,
              format('A %s · X %s', t1, t2));

    -- ── B7 · la primera mano contra las IAS paga a la invitadora ─────────
    perform public.ajuste_admin(A, CIEN - public.saldo_de(A), 'GEN-1 · verificación');
    delete from public.intentos_dinero where jugador_id = A;
    s0 := public.saldo_de(I);
    perform pg_temp.gen1_sesion(A);
    v_mesa := public.sentarse_ia('basico', 2, 50, public.ia_entrada_piso(50), gen_random_uuid());
    perform pg_temp.gen1_sesion(null);
    select count(*) into n from public.movimientos where jugador_id = I and tipo = 'premio_invitador';
    perform pg_temp.gen1_sesion(A);
    v_mesa := public.informar_pila(v_mesa.mesa_id, 1, public.ia_entrada_piso(50)::bigint, 2, true, 1, 0::smallint);
    perform pg_temp.gen1_sesion(null);
    select count(*) into n1 from public.movimientos
     where jugador_id = I and tipo = 'premio_invitador' and monto = 1000 and clave_idem = 'invitador:' || A::text;
    select count(*) into n2 from public.invitaciones
     where invitado_id = A and estado = 'pagada' and pagada_en is not null and not visto;
    select count(*) into n3 from public.eventos where jugador_id = I and tipo = 'invitador_pagado' and datos = '{"n":1}'::jsonb;
    f := f || pg_temp.gen1_fila(107, 'B7 · sentarse no paga; la primera mano cerrada contra las IAS (mano_informada 0 → 1) paga 1.000 a la invitadora: una línea premio_invitador con clave invitador:<invitado>, invitación pagada y sin ver, el evento invitador_pagado {n: 1}',
              v_mesa.codigo = 'ok' and n = 0 and n1 = 1 and n2 = 1 and n3 = 1 and public.saldo_de(I) = s0 + 1000,
              format('informar=%s · al sentarse=%s · línea=%s · invitación=%s · evento=%s · saldo I %s → %s', v_mesa.codigo, n, n1, n2, n3, s0, public.saldo_de(I)));

    -- ── B8 · la segunda mano no paga otra vez ────────────────────────────
    update public.mesas_ia set mano_informada = 2 where id = v_mesa.mesa_id;
    t1 := coalesce(public.cobrar_invitador_si_toca(A), '(nada)');
    select count(*) into n from public.movimientos where jugador_id = I and tipo = 'premio_invitador';
    f := f || pg_temp.gen1_fila(108, 'B8 · la segunda mano (1 → 2) no paga, y llamar a la interna otra vez tampoco: una sola línea',
              n = 1 and t1 = '(nada)' and public.saldo_de(I) = s0 + 1000,
              format('líneas=%s · interna=%s · saldo I=%s', n, t1, public.saldo_de(I)));

    -- ── B9 · la primera mano entre personas paga a la invitadora ─────────
    perform pg_temp.gen1_alta(B, 'gen1.verif.b@example.invalid', 'gen1_b_verif', cod);
    perform pg_temp.gen1_alta(Q, 'gen1.verif.q@example.invalid', 'gen1_q_verif', null);
    perform public.ajuste_admin(u, CIEN - public.saldo_de(u), 'GEN-1 · verificación') from unnest(array[B, Q]) u;
    delete from public.intentos_dinero where jugador_id in (B, Q);
    perform pg_temp.gen1_sesion(B);
    v_sala := public.crear_sala('privada', 2::smallint, 100);
    perform pg_temp.gen1_sesion(Q);
    perform public.unirse_sala(null, v_sala.id);
    perform pg_temp.gen1_sesion(B);
    perform public.jugar_ya(v_sala.id);
    perform pg_temp.gen1_sesion(null);
    jp := public.crear_partida(v_sala.id, '{"version":0,"motor":{"handCount":1}}'::jsonb, null,
                              jsonb_build_object(B::text, 0, Q::text, 1), VISTAS);
    jg := public.guardar_jugada(v_sala.id, 0, '{"version":1,"motor":{"handCount":1}}'::jsonb, null, VISTAS, false,
           '[{"tipo":"mano_cerrada","mano":1,"ganador":0,"sentados":2,"ajilei":0,"pilas":[2000,1000]}]'::jsonb);
    select count(*) into n from public.movimientos
     where jugador_id = I and tipo = 'premio_invitador' and clave_idem = 'invitador:' || B::text;
    select count(*) into n1 from public.movimientos where jugador_id = Q and tipo in ('premio_invitador', 'premio_invitacion');
    f := f || pg_temp.gen1_fila(109, 'B9 · la primera mano cerrada entre personas (partida_asientos.manos 0 → 1) paga 1.000 a la invitadora por B; la rival sin invitación no mueve nada',
              jg ->> 'ok' = 'true' and (select min(manos) from public.partida_asientos where sala_id = v_sala.id) = 1
              and n = 1 and n1 = 0 and (select estado from public.invitaciones where invitado_id = B) = 'pagada'
              and public.saldo_de(I) = s0 + 2000,
              format('partida=%s · jugada=%s · línea por B=%s · Q=%s · estado B=%s · saldo I=%s', jp ->> 'ok', jg ->> 'ok', n, n1,
                     (select estado from public.invitaciones where invitado_id = B), public.saldo_de(I)));

    -- ── B10 · el aviso agrupado y la hoja ────────────────────────────────
    t1 := pg_temp.gen1_como('authenticated', I, 'select public.mis_invitaciones()::text');
    j := t1::jsonb;
    ok := (j ->> 'n_pagadas')::integer = 2 and (j ->> 'tope')::integer = 20
          and (select array_agg(y order by y) from jsonb_array_elements_text(j -> 'ya_juegan') y) = array['gen1_a_verif', 'gen1_b_verif']
          and (j -> 'pendientes' ->> 'cuenta')::integer = 2 and (j -> 'pendientes' ->> 'total_hc')::integer = 2000
          and (select array_agg(y order by y) from jsonb_array_elements_text(j -> 'pendientes' -> 'nombres') y) = array['gen1_a_verif', 'gen1_b_verif'];
    delete from public.intentos_dinero where jugador_id = I;
    t2 := pg_temp.gen1_como('authenticated', I, 'select public.marcar_invitaciones_vistas()::text');
    t3 := pg_temp.gen1_como('authenticated', I, 'select public.mis_invitaciones()::text');
    t4 := pg_temp.gen1_como('authenticated', I, 'select public.marcar_invitaciones_vistas()::text');
    f := f || pg_temp.gen1_fila(110, 'B10 · mis_invitaciones agrupa: 2 pagadas, «Ya juegan» con los dos, pendientes 2 / 2.000 con sus nombres; marcar_invitaciones_vistas marca 2 y deja 0 pendientes; otra vez, 0',
              ok and t2::jsonb = '{"estado":"ok","marcadas":2}'::jsonb
              and t3::jsonb -> 'pendientes' = '{"cuenta":0,"total_hc":0,"nombres":[]}'::jsonb and (t3::jsonb ->> 'n_pagadas')::integer = 2
              and t4::jsonb = '{"estado":"ok","marcadas":0}'::jsonb,
              format('antes %s · marcar %s · después %s · otra vez %s', t1, t2, t3, t4));

    -- ── B11 · el tope de 20 ──────────────────────────────────────────────
    -- Dieciocho amigas más, invitadas por I, que cobran al alta; se pagan con la interna (la que
    -- llaman los disparadores de B7 y B9). La 21 (T) cobra lo suyo y a I ya no le llega nada.
    insert into auth.users (id, instance_id, aud, role, email, encrypted_password,
                            created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
    select ('6e100000-0000-4000-8000-0000000001' || lpad(k::text, 2, '0'))::uuid, '00000000-0000-0000-0000-000000000000',
           'authenticated', 'authenticated', 'gen1.verif.f' || k || '@example.invalid', '', now(), now(), '{}', '{}'
      from generate_series(1, 18) k;
    insert into public.profiles (id, username, origen, origen_datos)
    select ('6e100000-0000-4000-8000-0000000001' || lpad(k::text, 2, '0'))::uuid, 'gen1_f' || lpad(k::text, 2, '0') || '_verif',
           'invitacion', jsonb_build_object('inv', cod)
      from generate_series(1, 18) k;
    select count(*) filter (where public.cobrar_invitador_si_toca(('6e100000-0000-4000-8000-0000000001' || lpad(k::text, 2, '0'))::uuid) = 'pagada')
      into n from generate_series(1, 18) k;
    perform pg_temp.gen1_alta(T, 'gen1.verif.t@example.invalid', 'gen1_t_verif', cod);
    t1 := (select estado from public.invitaciones where invitado_id = T);
    s1 := public.saldo_de(T);
    t2 := public.cobrar_invitador_si_toca(T);
    select count(*) into n1 from public.movimientos where jugador_id = I and tipo = 'premio_invitador';
    t3 := (select estado from public.invitaciones where invitado_id = T);
    f := f || pg_temp.gen1_fila(111, 'B11 · con 20 pagadas, la amiga 21 cobra su bienvenida y su invitación (3.500) y su primera mano no le paga a I: estado tope; 20 líneas premio_invitador',
              n = 18 and t1 = 'registrado' and s1 = 3500 and t2 = 'tope' and t3 = 'tope' and n1 = 20
              and (select (pg_temp.gen1_como('authenticated', I, 'select public.mis_invitaciones()::text')::jsonb ->> 'n_pagadas')::integer) = 20,
              format('pagadas de las 18=%s · 21 al alta=%s (%s) · su primera mano=%s → %s · líneas de I=%s', n, t1, s1, t2, t3, n1));

    -- ── B12 · «Esta semana»: los dos premios suman ───────────────────────
    select x.desde, x.hasta into d, h from public.semana_chicago(now()) x;
    select f2.cifra into s0 from public.semana_fortunas(d, h) f2 where f2.jugador_id = A;
    select f2.cifra into s1 from public.semana_fortunas(d, h) f2 where f2.jugador_id = I;
    f := f || pg_temp.gen1_fila(112, 'B12 · «Esta semana» suma los dos: el invitado 2.500 + 1.000 = 3.500 (su mesa sigue abierta: no cuenta); la invitadora 2.500 + 20 × 1.000 = 22.500 (el ajuste no cuenta)',
              s0 = 3500 and s1 = 22500, format('invitado=%s · invitadora=%s', s0, s1));

    -- ── B13 · el enlace ──────────────────────────────────────────────────
    t1 := pg_temp.gen1_como('authenticated', I, 'select public.mi_enlace_invitacion()::text');
    delete from public.intentos_dinero where jugador_id = X;
    t2 := pg_temp.gen1_como('authenticated', X, 'select public.mi_enlace_invitacion()::text');
    t3 := pg_temp.gen1_como('authenticated', X, 'select public.mi_enlace_invitacion()::text');
    t4 := pg_temp.gen1_como('authenticated', null, 'select public.mi_enlace_invitacion()::text');
    f := f || pg_temp.gen1_fila(113, 'B13 · mi_enlace_invitacion: el de I es el mismo de siempre; X lo estrena con su forma y otra vez da el mismo; sin sesión, sin_sesion; anon no puede',
              t1::jsonb = jsonb_build_object('estado', 'ok', 'codigo', cod)
              and t2::jsonb ->> 'estado' = 'ok' and t2::jsonb ->> 'codigo' ~ '^[A-HJ-NP-Z2-9]{6}$' and t2::jsonb ->> 'codigo' <> cod
              and t3 = t2 and t4::jsonb = '{"estado":"sin_sesion","codigo":null}'::jsonb
              and pg_temp.gen1_como('anon', null, 'select public.mi_enlace_invitacion()::text') = 'ERROR·42501',
              format('I %s · X %s y %s · sin sesión %s', t1, t2, t3, t4));

    -- ── B14 · el cliente sólo ve lo suyo y no escribe ────────────────────
    t1 := pg_temp.gen1_como('authenticated', A, 'select count(*)::text from public.invitaciones');
    t2 := pg_temp.gen1_como('authenticated', I, 'select count(*)::text from public.invitaciones');
    t3 := pg_temp.gen1_como('authenticated', A, 'select count(*)::text from public.enlaces_invitacion');
    t4 := pg_temp.gen1_como('authenticated', A, 'select count(*)::text from public.premios_invitacion');
    ok := t1 = '1' and t2 = (select count(*)::text from public.invitaciones where invitador_id = I) and t3 = '0' and t4 = 'ERROR·42501'
          and pg_temp.gen1_como('authenticated', A, format('insert into public.enlaces_invitacion (jugador_id, codigo) values (%L, ''ABCDEF'') returning ''ok''', A)) = 'ERROR·42501'
          and pg_temp.gen1_como('authenticated', I, format('update public.invitaciones set visto = false where invitador_id = %L returning ''ok''', I)) = 'ERROR·42501'
          and pg_temp.gen1_como('authenticated', A, format('select public.cobrar_invitacion_alta(%L, %L)', A, cod)) = 'ERROR·42501'
          and pg_temp.gen1_como('authenticated', A, format('select public.cobrar_invitador_si_toca(%L)', A)) = 'ERROR·42501'
          and pg_temp.gen1_como('anon', null, 'select public.mis_invitaciones()::text') = 'ERROR·42501'
          and pg_temp.gen1_como('anon', null, 'select public.mi_llegada()::text') = 'ERROR·42501';
    f := f || pg_temp.gen1_fila(114, 'B14 · el invitado ve sólo su invitación y la invitadora sólo las suyas; nadie lee premios_invitacion, escribe en las tablas ni llama a las internas; anon no llama a ninguna',
              ok, format('A ve %s · I ve %s · A ve enlaces %s · premios → %s', t1, t2, t3, t4));

    -- ── B15 · el evento del cliente ──────────────────────────────────────
    select count(*) into n from public.eventos where jugador_id = I and tipo = 'invitacion_enviada';
    t1 := pg_temp.gen1_como('authenticated', I, 'select public.registrar_evento(''invitacion_enviada'', ''{"via":"wa"}'')::text')
          || ',' || pg_temp.gen1_como('authenticated', I, 'select public.registrar_evento(''invitacion_enviada'', ''{"via":"share"}'')::text')
          || ',' || pg_temp.gen1_como('authenticated', I, 'select public.registrar_evento(''invitacion_enviada'', ''{"via":"copiar"}'')::text');
    t2 := pg_temp.gen1_como('authenticated', I, 'select public.registrar_evento(''invitacion_enviada'', ''{"via":"correo"}'')::text')
          || ',' || pg_temp.gen1_como('authenticated', I, 'select public.registrar_evento(''invitacion_enviada'', ''{"via":"wa","codigo":"K7Q2M9"}'')::text')
          || ',' || pg_temp.gen1_como('authenticated', I, 'select public.registrar_evento(''invitado_registrado'', ''{"estado":"registrado"}'')::text')
          || ',' || pg_temp.gen1_como('authenticated', I, 'select public.registrar_evento(''invitador_pagado'', ''{"n":1}'')::text');
    select count(*) into n1 from public.eventos where jugador_id = I and tipo = 'invitacion_enviada';
    f := f || pg_temp.gen1_fila(115, 'B15 · registrar_evento(invitacion_enviada) con via wa, share o copiar → true y una fila cada uno; otra via, una clave de más o los dos del servidor → false',
              t1 = 'true,true,true' and t2 = 'false,false,false,false' and n1 = n + 3,
              format('buenos %s · malos %s · filas %s → %s', t1, t2, n, n1));

    raise exception 'gen1_deshacer';
  exception when others then
    if sqlerrm <> 'gen1_deshacer' then
      f := f || pg_temp.gen1_fila(9999, 'X · el guion se detuvo', false, sqlstate || ' · ' || sqlerrm);
    end if;
  end;

  perform set_config('request.jwt.claims', '', true);
  return query
    select (y ->> 'o')::integer, y ->> 'c', y ->> 'r', y ->> 'd'
      from jsonb_array_elements(f) y;
end
$fn$;
-- ── FIN DEL GRUPO B ────────────────────────────────────────────────────────

select prueba, resultado, detalle
  from (select * from pg_temp.gen1_verificar_a()
        union all
        select * from pg_temp.gen1_verificar_b()) x
 order by orden;

rollback;
