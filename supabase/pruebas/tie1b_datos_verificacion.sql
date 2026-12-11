-- ═══════════════════════════════════════════════════════════════════════════
-- AJILEI · TIE-1b · Sub-tanda 1b-0 — La tienda completa con datos fabricados
-- ═══════════════════════════════════════════════════════════════════════════
-- Ficha AJILEI_TIE-1b_Fase1b-0_Servidor_v1.0.md §1.F. Migración que verifica:
-- supabase/migrations/20261203150000_tie1b_tienda.sql; los precios del avatar,
-- desde la 1b-ii (tramo S2, 4-dic), de 20261204180000_tie1b_precios.sql.
--
-- NO SE PEGA EN EL SQL EDITOR. El guion de Victor es `tie1b_verificacion.sql`,
-- que no escribe nada. Éste lo corre SÓLO `npm run guiones`, en un banco en
-- memoria, para probar lo que escribe: comprar y usar reversos, el avatar con
-- su piel, la mejora estático → animado (18.000) y el animado sin estático
-- (30.000 y dos filas), el `pack` en «Esta semana», Premium verdadero y falso,
-- y el `insert` de `profiles` por columnas.
--
-- NO DEJA RASTRO, como los demás: `begin;` … `rollback;`, y una función en
-- `pg_temp` que lo deshace lanzando `tie1bd_deshacer`.
--
-- LAS CUENTAS (todas se deshacen): `tieb_a_verif` (la que compra, con 80.000
-- HC; eran 60.000 hasta los precios de la 1b-ii S2), `tieb_n_verif` (la del alta, que se inserta como el cliente).
-- ═══════════════════════════════════════════════════════════════════════════

begin;

-- Llama `p_sql` (un `select` de UN valor) como el cliente: rol `p_rol` y la
-- sesión de `p_uid` (o ninguna). El valor, o `ERROR·<sqlstate>`.
create function pg_temp.tie1bd_llamar(p_uid uuid, p_sql text, p_rol text default 'authenticated')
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

-- Corre `p_sql` (sin resultado) como el cliente. `PASA` o `<sqlstate>`.
create function pg_temp.tie1bd_como(p_uid uuid, p_sql text, p_rol text default 'authenticated')
returns text
language plpgsql
as $fn$
begin
  perform set_config('request.jwt.claims',
                     case when p_uid is null then '' else json_build_object('sub', p_uid)::text end, true);
  execute format('set local role %I', p_rol);
  execute p_sql;
  reset role;
  perform set_config('request.jwt.claims', '', true);
  return 'PASA';
exception when others then
  return sqlstate;
end
$fn$;

-- El inventario de `p_uid` de un tipo, `articulo:tono:uso` por fila (`-` sin tono).
create function pg_temp.tie1bd_inv(p_uid uuid, p_tipo text)
returns text
language sql
as $fn$
  select coalesce(string_agg(format('%s:%s:%s', i.articulo, coalesce(i.tono, '-'), case when i.en_uso then 1 else 0 end),
                             ',' order by i.articulo), '')
    from public.inventario i
   where i.jugador_id = p_uid and i.tipo = p_tipo
$fn$;

create function pg_temp.tie1bd_verificar()
returns table (orden integer, prueba text, resultado text, detalle text)
language plpgsql
as $fn$
declare
  A constant uuid := 'f1e1b000-0000-4000-8000-00000000000a';
  NU constant uuid := 'f1e1b000-0000-4000-8000-00000000000e';

  v_o integer[] := '{}';
  v_p text[]    := '{}';
  v_r text[]    := '{}';
  v_d text[]    := '{}';

  s0 bigint; s1 bigint;
  n  bigint; n1 bigint;
  t1 text; t2 text; t3 text; t4 text; t5 text;
  d  timestamptz; h timestamptz;
  m  public.movimiento_resultado;
  compra text;
begin
  begin
    -- ── la cuenta ────────────────────────────────────────────────────────
    insert into auth.users (id, instance_id, aud, role, email, encrypted_password,
                            created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
    select u.id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
           'tie1b.verif.' || u.n || '@example.invalid', '', now(), now(), '{}', '{}'
      from (values (A, 'a'), (NU, 'n')) as u(id, n);
    insert into public.profiles (id, username) values (A, 'tieb_a_verif');
    if public.ia_saldo_actual(A) <> 80000 then
      perform public.ajuste_admin(A, 80000 - public.ia_saldo_actual(A), 'TIE-1b 1b-0 · verificación');
    end if;
    compra := 'compra:' || A::text || ':';

    -- ── D1 · reverso: comprar, usar, volver al oficial ───────────────────
    t1 := pg_temp.tie1bd_llamar(A, 'select public.comprar_articulo(''reverso'', ''azul'')');
    t2 := pg_temp.tie1bd_inv(A, 'reverso');
    t3 := pg_temp.tie1bd_llamar(A, 'select public.usar_articulo(''reverso'', ''oficial'')');
    t4 := pg_temp.tie1bd_inv(A, 'reverso');
    t5 := pg_temp.tie1bd_llamar(A, 'select public.usar_articulo(''reverso'', ''azul'')');
    select count(*) into n from public.movimientos
     where jugador_id = A and tipo = 'compra' and monto = -7500 and clave_idem = compra || 'reverso:azul';
    v_o := v_o || 1; v_p := v_p || 'D1 · reverso azul sin tono: ok en actual y en uso (−7.500); usar oficial: ninguno en uso; usar azul otra vez: en uso'::text;
    v_r := v_r || case when t1 = 'ok' and t2 = 'azul:actual:1' and t3 = 'ok' and t4 = 'azul:actual:0' and t5 = 'ok'
                        and pg_temp.tie1bd_inv(A, 'reverso') = 'azul:actual:1' and n = 1 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('comprar → %s (%s) · oficial → %s (%s) · azul → %s · cobro=%s', t1, t2, t3, t4, t5, n);

    -- ── D2 · reverso: lo que no se vende o no lleva tono ─────────────────
    s0 := public.ia_saldo_actual(A);
    t1 := pg_temp.tie1bd_llamar(A, 'select public.comprar_articulo(''reverso'', ''negro'', ''claro'')');
    t2 := pg_temp.tie1bd_llamar(A, 'select public.comprar_articulo(''reverso'', ''oficial'')');
    t3 := pg_temp.tie1bd_llamar(A, 'select public.comprar_articulo(''reverso'', ''verde'', ''t2'')');
    t4 := pg_temp.tie1bd_llamar(A, 'select public.elegir_tono(''reverso'', ''azul'', ''oscuro'')');
    t5 := pg_temp.tie1bd_llamar(A, 'select public.elegir_tono(''reverso'', ''negro'', ''claro'')');
    v_o := v_o || 2; v_p := v_p || 'D2 · negro con tono → sin_tono; oficial → no_existe; verde con piel t2 → tono_invalido; azul a oscuro → ok; tono del negro → sin_tono; nada cobrado'::text;
    v_r := v_r || case when t1 = 'sin_tono' and t2 = 'no_existe' and t3 = 'tono_invalido' and t4 = 'ok' and t5 = 'sin_tono'
                        and pg_temp.tie1bd_inv(A, 'reverso') = 'azul:oscuro:1' and public.ia_saldo_actual(A) = s0
                       then 'PASA' else 'FALLA' end;
    v_d := v_d || format('negro+tono → %s · oficial → %s · verde t2 → %s · azul oscuro → %s · negro tono → %s · inventario=%s · saldo igual=%s',
                         t1, t2, t3, t4, t5, pg_temp.tie1bd_inv(A, 'reverso'), public.ia_saldo_actual(A) = s0);

    -- ── D3 · avatar sin tono → t1; elegir la piel ────────────────────────
    s0 := public.ia_saldo_actual(A);
    t1 := pg_temp.tie1bd_llamar(A, 'select public.comprar_articulo(''avatar'', ''f02'')');
    t2 := pg_temp.tie1bd_inv(A, 'avatar');
    t3 := pg_temp.tie1bd_llamar(A, 'select public.elegir_tono(''avatar'', ''f02'', ''t3'')');
    t4 := pg_temp.tie1bd_llamar(A, 'select public.elegir_tono(''avatar'', ''f02'', ''claro'')');
    t5 := pg_temp.tie1bd_llamar(A, 'select public.comprar_articulo(''avatar'', ''f04'', ''oscuro'')');
    v_o := v_o || 3; v_p := v_p || 'D3 · avatar f02 sin tono: ok en t1, en uso (−12.000); elegir t3 → ok; claro → tono_invalido; f04 en oscuro → tono_invalido'::text;
    v_r := v_r || case when t1 = 'ok' and t2 = 'f02:t1:1' and t3 = 'ok' and t4 = 'tono_invalido' and t5 = 'tono_invalido'
                        and pg_temp.tie1bd_inv(A, 'avatar') = 'f02:t3:1' and public.ia_saldo_actual(A) = s0 - 12000
                       then 'PASA' else 'FALLA' end;
    v_d := v_d || format('comprar → %s (%s) · t3 → %s · claro → %s · f04 oscuro → %s · ahora=%s · gastó=%s',
                         t1, t2, t3, t4, t5, pg_temp.tie1bd_inv(A, 'avatar'), s0 - public.ia_saldo_actual(A));

    -- ── D4 · la mejora: animado con el estático → 18.000 ─────────────────
    s0 := public.ia_saldo_actual(A);
    t1 := pg_temp.tie1bd_llamar(A, 'select public.comprar_articulo(''avatar'', ''f02.animado'')');
    s1 := public.ia_saldo_actual(A);
    select count(*) into n from public.movimientos
     where jugador_id = A and tipo = 'compra' and monto = -18000 and clave_idem = compra || 'avatar:f02.animado';
    v_o := v_o || 4; v_p := v_p || 'D4 · f02.animado con el estático: ok, −18.000 (30.000 − 12.000) con clave compra:…:avatar:f02.animado; una fila más, en uso, con la piel del estático (t3); el estático fuera de uso'::text;
    v_r := v_r || case when t1 = 'ok' and s0 - s1 = 18000 and n = 1
                        and pg_temp.tie1bd_inv(A, 'avatar') = 'f02:t3:0,f02.animado:t3:1' then 'PASA' else 'FALLA' end;
    v_d := v_d || format('→ %s · gastó=%s · movimiento=%s · inventario=%s', t1, s0 - s1, n, pg_temp.tie1bd_inv(A, 'avatar'));

    -- ── D5 · el animado sin estático → 30.000 y dos filas ────────────────
    s0 := public.ia_saldo_actual(A);
    t1 := pg_temp.tie1bd_llamar(A, 'select public.comprar_articulo(''avatar'', ''m05.animado'', ''t3'')');
    s1 := public.ia_saldo_actual(A);
    select count(*) into n from public.movimientos where jugador_id = A and tipo = 'compra' and clave_idem like compra || 'avatar:m05%';
    select count(*) into n1 from public.movimientos
     where jugador_id = A and tipo = 'compra' and monto = -30000 and clave_idem = compra || 'avatar:m05.animado';
    v_o := v_o || 5; v_p := v_p || 'D5 · m05.animado en t3 sin el estático: ok, −30.000 en UN movimiento; dos filas (m05 t3 fuera de uso, m05.animado t3 en uso); f02.animado se apaga'::text;
    v_r := v_r || case when t1 = 'ok' and s0 - s1 = 30000 and n = 1 and n1 = 1
                        and pg_temp.tie1bd_inv(A, 'avatar') = 'f02:t3:0,f02.animado:t3:0,m05:t3:0,m05.animado:t3:1'
                       then 'PASA' else 'FALLA' end;
    v_d := v_d || format('→ %s · gastó=%s · movimientos de m05=%s · inventario=%s', t1, s0 - s1, n, pg_temp.tie1bd_inv(A, 'avatar'));

    -- ── D6 · usar el estático; una sola piel ─────────────────────────────
    t1 := pg_temp.tie1bd_llamar(A, 'select public.usar_articulo(''avatar'', ''m05'')');
    t2 := pg_temp.tie1bd_inv(A, 'avatar');
    t3 := pg_temp.tie1bd_llamar(A, 'select public.elegir_tono(''avatar'', ''m05'', ''t4'')');
    t4 := pg_temp.tie1bd_llamar(A, 'select public.elegir_tono(''avatar'', ''f02.animado'', ''t1'')');
    v_o := v_o || 6; v_p := v_p || 'D6 · usar m05: el estático en uso y el animado comprado y fuera; t4 sobre el estático y t1 sobre f02.animado cambian las dos filas de la base'::text;
    v_r := v_r || case when t1 = 'ok' and t2 = 'f02:t3:0,f02.animado:t3:0,m05:t3:1,m05.animado:t3:0' and t3 = 'ok' and t4 = 'ok'
                        and pg_temp.tie1bd_inv(A, 'avatar') = 'f02:t1:0,f02.animado:t1:0,m05:t4:1,m05.animado:t4:0'
                       then 'PASA' else 'FALLA' end;
    v_d := v_d || format('usar → %s (%s) · m05 t4 → %s · f02.animado t1 → %s · ahora=%s', t1, t2, t3, t4, pg_temp.tie1bd_inv(A, 'avatar'));

    -- ── D7 · segundo comprar: no cobra ───────────────────────────────────
    s0 := public.ia_saldo_actual(A);
    select count(*) into n from public.movimientos where jugador_id = A;
    t1 := pg_temp.tie1bd_llamar(A, 'select public.comprar_articulo(''avatar'', ''m05.animado'')');
    t2 := pg_temp.tie1bd_llamar(A, 'select public.comprar_articulo(''avatar'', ''m05'')');
    t3 := pg_temp.tie1bd_llamar(A, 'select public.comprar_articulo(''reverso'', ''azul'')');
    t4 := pg_temp.tie1bd_llamar(A, 'select public.comprar_articulo(''avatar'', ''f07'')');
    select count(*) into n1 from public.movimientos where jugador_id = A;
    v_o := v_o || 7; v_p := v_p || 'D7 · otra vez m05.animado, m05 y el reverso azul → ya_comprado; f07 → no_existe; ni un movimiento ni un HC'::text;
    v_r := v_r || case when t1 = 'ya_comprado' and t2 = 'ya_comprado' and t3 = 'ya_comprado' and t4 = 'no_existe'
                        and n1 = n and public.ia_saldo_actual(A) = s0 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('m05.animado → %s · m05 → %s · azul → %s · f07 → %s · movimientos nuevos=%s', t1, t2, t3, t4, n1 - n);

    -- ── D8 · el pack cuenta en «Esta semana»; la compra no ───────────────
    -- Desde POST-1 (D-2, 10-dic) la bienvenida de A, de esta semana, también
    -- cuenta: antes del pack la cifra es esa (2.500), no «sin fila». El ajuste
    -- que la lleva a 80.000 y las compras siguen fuera.
    select x.desde, x.hasta into d, h from public.semana_chicago(now()) x;
    select f.cifra into s0 from public.semana_fortunas(d, h) f where f.jugador_id = A;
    m := public.aplicar_movimiento(A, 'pack', 5000, 'stripe:cs_test_tie1b', 'stripe', 'cs_test_tie1b', 'Pack · verificación');
    select f.cifra into s1 from public.semana_fortunas(d, h) f where f.jugador_id = A;
    v_o := v_o || 8; v_p := v_p || 'D8 · las compras (−67.500) y el ajuste no entran en la semana, la bienvenida sí (2.500, POST-1); un pack +5.000 (clave stripe:…) entra entero'::text;
    v_r := v_r || case when s0 = public.bono_bienvenida_hc() and m.motivo = 'aplicado' and s1 = s0 + 5000 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('antes del pack=%s · pack → %s · después=%s', coalesce(s0::text, 'sin fila'), m.motivo, s1);

    -- ── D9 · Premium: verdadero con hasta futuro, falso con pasado ───────
    insert into public.premium (jugador_id, hasta, plan) values (A, now() + interval '30 days', 'mes');
    t1 := public.es_premium(A)::text;
    t2 := pg_temp.tie1bd_llamar(A, 'select (hasta > ahora)::text || ''/'' || count(*) over () from public.mi_premium()');
    t3 := pg_temp.tie1bd_llamar(A, 'select string_agg(premium::text, '','') from public.ranking_mio(''fortunas'')');
    t4 := pg_temp.tie1bd_llamar(A, 'select string_agg(premium::text, '','') from public.mini_perfil(''tieb_a_verif'')');
    update public.premium set hasta = now() - interval '1 second' where jugador_id = A;
    t5 := public.es_premium(A)::text || '/' || pg_temp.tie1bd_llamar(A, 'select (hasta > ahora)::text from public.mi_premium()');
    v_o := v_o || 9; v_p := v_p || 'D9 · Premium con hasta futuro: es_premium, mi_premium (hasta > ahora), ranking_mio y mini_perfil verdaderos; con hasta pasado, falso'::text;
    v_r := v_r || case when t1 = 'true' and t2 = 'true/1' and t3 = 'true' and t4 = 'true' and t5 = 'false/false'
                       then 'PASA' else 'FALLA' end;
    v_d := v_d || format('futuro: es_premium=%s · mi_premium=%s · ranking_mio=%s · mini_perfil=%s · pasado=%s', t1, t2, t3, t4, t5);

    -- ── D10 · el alta de profiles, por columnas ──────────────────────────
    t1 := pg_temp.tie1bd_como(NU, format('insert into public.profiles (id, username, pais) values (%L, ''tieb_n_verif'', ''VE'')', NU));
    t2 := pg_temp.tie1bd_como(NU, format('insert into public.profiles (id, username, nombre_cambiado_en) values (%L, ''tieb_n_verif'', now())', NU));
    t3 := pg_temp.tie1bd_como(null, format('insert into public.profiles (id, username) values (%L, ''tieb_n_verif'')', NU), 'anon');
    t4 := pg_temp.tie1bd_como(NU, format('insert into public.profiles (id, username, origen, origen_datos) values (%L, ''tieb_n_verif'', ''directo'', ''{}''::jsonb)', NU));
    t5 := pg_temp.tie1bd_como(NU, format('delete from public.profiles where id = %L', NU));
    select count(*) into n from public.profiles where id = NU;
    v_o := v_o || 10; v_p := v_p || 'D10 · alta como el cliente: con pais o nombre_cambiado_en → 42501; anon → 42501; id, username, origen y origen_datos → entra; delete → 42501'::text;
    v_r := v_r || case when t1 = '42501' and t2 = '42501' and t3 = '42501' and t4 = 'PASA' and t5 = '42501' and n = 1
                       then 'PASA' else 'FALLA' end;
    v_d := v_d || format('pais → %s · nombre_cambiado_en → %s · anon → %s · lo del Bautizo → %s · delete → %s · fila=%s', t1, t2, t3, t4, t5, n);

    -- ── D11 · el CHECK de tono, de verdad ────────────────────────────────
    t1 := pg_temp.tie1bd_como(A, 'insert into public.inventario (jugador_id, tipo, articulo, tono) select auth.uid(), ''avatar'', ''f09'', ''claro''', 'postgres');
    t2 := pg_temp.tie1bd_como(A, 'insert into public.inventario (jugador_id, tipo, articulo, tono) select auth.uid(), ''reverso'', ''negro'', ''t2''', 'postgres');
    v_o := v_o || 11; v_p := v_p || 'D11 · como superusuario: (avatar, claro) y (reverso, t2) → 23514 por inventario_tono_chk'::text;
    v_r := v_r || case when t1 = '23514' and t2 = '23514' then 'PASA' else 'FALLA' end;
    v_d := v_d || format('avatar claro → %s · reverso t2 → %s', t1, t2);

    -- ── D12 · volver al avatar «inicial» (D-10) ──────────────────────────
    s0 := public.ia_saldo_actual(A);
    select count(*) into n from public.movimientos where jugador_id = A;
    t1 := pg_temp.tie1bd_llamar(A, 'select public.usar_articulo(''avatar'', ''inicial'')');
    t2 := pg_temp.tie1bd_inv(A, 'avatar');
    t3 := pg_temp.tie1bd_llamar(A, 'select public.comprar_articulo(''avatar'', ''inicial'')');
    t4 := pg_temp.tie1bd_llamar(A, 'select public.elegir_tono(''avatar'', ''inicial'', ''t2'')');
    t5 := pg_temp.tie1bd_llamar(A, 'select public.usar_articulo(''avatar'', ''f02.animado'')');
    select count(*) into n1 from public.movimientos where jugador_id = A;
    v_o := v_o || 12; v_p := v_p || 'D12 · usar «inicial» con m05 en uso: ok, ningún avatar en uso y los cuatro siguen comprados; comprarlo → no_existe; su tono → sin_tono; volver a f02.animado → ok; sin cobrar'::text;
    v_r := v_r || case when t1 = 'ok' and t2 = 'f02:t1:0,f02.animado:t1:0,m05:t4:0,m05.animado:t4:0'
                        and t3 = 'no_existe' and t4 = 'sin_tono' and t5 = 'ok'
                        and pg_temp.tie1bd_inv(A, 'avatar') = 'f02:t1:0,f02.animado:t1:1,m05:t4:0,m05.animado:t4:0'
                        and n1 = n and public.ia_saldo_actual(A) = s0 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('inicial → %s (%s) · comprar → %s · tono → %s · f02.animado → %s · ahora=%s · movimientos nuevos=%s',
                         t1, t2, t3, t4, t5, pg_temp.tie1bd_inv(A, 'avatar'), n1 - n);

    perform set_config('request.jwt.claims', '', true);
    raise exception 'tie1bd_deshacer';
  exception when others then
    if sqlerrm <> 'tie1bd_deshacer' then
      v_o := v_o || 999; v_p := v_p || 'X · el guion se detuvo'::text;
      v_r := v_r || 'FALLA'::text;
      v_d := v_d || (sqlstate || ' · ' || sqlerrm);
    end if;
  end;
  return query select * from unnest(v_o, v_p, v_r, v_d);
end
$fn$;

select prueba, resultado, detalle
  from pg_temp.tie1bd_verificar()
 order by orden;

rollback;
