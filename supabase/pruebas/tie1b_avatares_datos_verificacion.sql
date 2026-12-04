-- ═══════════════════════════════════════════════════════════════════════════
-- AJILEI · TIE-1b · Sub-tanda 1b-ii — `tie1b_avatares` con datos fabricados
-- ═══════════════════════════════════════════════════════════════════════════
-- Ficha AJILEI_TIE-1b_Fase1b-ii_Avatares_v1.1.md §1.0 (con la decisión del
-- rector en el STOP-S: `avatares_de` por nombre). Migración que verifica:
-- supabase/migrations/20261204160000_tie1b_avatares.sql.
--
-- NO SE PEGA EN EL SQL EDITOR. El guion de Victor es
-- `tie1b_avatares_verificacion.sql`, que no escribe nada. Éste lo corre SÓLO
-- `npm run guiones`, en un banco en memoria, con un jugador con avatar en uso y
-- otro sin él: lo que `avatares_de` devuelve de cada uno (por nombre y sin
-- mayúsculas), el animado, la vuelta a la inicial, el tope, y el «pendiente»
-- derivado de `avatares_hechos`.
--
-- NO DEJA RASTRO, como los demás: `begin;` … `rollback;`, y una función en
-- `pg_temp` que lo deshace lanzando `tie1biid_deshacer`.
--
-- LAS CUENTAS (todas se deshacen): `TieBii_A_verif` (con mayúsculas, a
-- propósito; compra Jennifer t3 y un reverso, con 60.000 HC), `tiebii_b_verif`
-- (sin avatar) y `tiebii_c_verif` (Carmen animada, con 30.000 HC).
-- ═══════════════════════════════════════════════════════════════════════════

begin;

-- Llama `p_sql` (un `select` de UN valor) como el cliente: rol `p_rol` y la
-- sesión de `p_uid` (o ninguna). El valor, o `ERROR·<sqlstate>·<mensaje>`.
create function pg_temp.tie1biid_llamar(p_uid uuid, p_sql text, p_rol text default 'authenticated')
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
  return 'ERROR·' || sqlstate || '·' || sqlerrm;
end
$fn$;

-- `avatares_de(p_nombres)` pedida por `p_uid`, como `username:avatar:tono:nivel`
-- por fila, en orden de nombre.
create function pg_temp.tie1biid_de(p_uid uuid, p_nombres text)
returns text
language sql
as $fn$
  select pg_temp.tie1biid_llamar(p_uid, format(
    'select coalesce(string_agg(username || '':'' || avatar || '':'' || tono || '':'' || nivel, '','' order by lower(username)), '''')'
    || ' from public.avatares_de(%s)', p_nombres))
$fn$;

create function pg_temp.tie1biid_verificar()
returns table (orden integer, prueba text, resultado text, detalle text)
language plpgsql
as $fn$
declare
  A constant uuid := 'f1e1b200-0000-4000-8000-00000000000a';
  B constant uuid := 'f1e1b200-0000-4000-8000-00000000000b';
  C constant uuid := 'f1e1b200-0000-4000-8000-00000000000c';
  AB constant text := 'array[''tiebii_a_verif'', ''tiebii_b_verif'']';

  v_o integer[] := '{}';
  v_p text[]    := '{}';
  v_r text[]    := '{}';
  v_d text[]    := '{}';

  t1 text; t2 text; t3 text; t4 text; t5 text; t6 text;
begin
  begin
    -- ── las cuentas ──────────────────────────────────────────────────────
    insert into auth.users (id, instance_id, aud, role, email, encrypted_password,
                            created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
    select u.id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
           'tie1bii.verif.' || u.n || '@example.invalid', '', now(), now(), '{}', '{}'
      from (values (A, 'a'), (B, 'b'), (C, 'c')) as u(id, n);
    insert into public.profiles (id, username)
    values (A, 'TieBii_A_verif'), (B, 'tiebii_b_verif'), (C, 'tiebii_c_verif');
    if public.ia_saldo_actual(A) <> 60000 then
      perform public.ajuste_admin(A, 60000 - public.ia_saldo_actual(A), 'TIE-1b 1b-ii · verificación');
    end if;
    if public.ia_saldo_actual(C) <> 30000 then
      perform public.ajuste_admin(C, 30000 - public.ia_saldo_actual(C), 'TIE-1b 1b-ii · verificación');
    end if;

    -- ── D1 · con avatar y sin él, por nombre y sin mayúsculas ────────────
    t1 := pg_temp.tie1biid_de(B, AB);
    t2 := pg_temp.tie1biid_llamar(A, 'select public.comprar_articulo(''avatar'', ''f02'', ''t3'')');
    t3 := pg_temp.tie1biid_llamar(A, 'select public.comprar_articulo(''reverso'', ''verde'')');
    t4 := pg_temp.tie1biid_de(B, AB);
    t5 := pg_temp.tie1biid_de(B, 'array[''TIEBII_B_VERIF'', ''nadie_aqui'', null]');
    t6 := pg_temp.tie1biid_de(B, 'array[''TIEBII_A_VERIF'', ''tiebii_a_verif'']');
    v_o := v_o || 1; v_p := v_p || 'D1 · antes de comprar, nadie; A compra Jennifer t3 (y un reverso): B la ve como f02 t3 estático con su nombre tal cual (TieBii_A_verif); B, un nombre que no existe y null, sin fila; el reverso y el nombre repetido en dos grafías no dan filas de más'::text;
    v_r := v_r || case when t1 = '' and t2 = 'ok' and t3 = 'ok' and t4 = 'TieBii_A_verif:f02:3:s' and t5 = ''
                        and t6 = 'TieBii_A_verif:f02:3:s' then 'PASA' else 'FALLA' end;
    v_d := v_d || format('antes=«%s» · compra=%s, reverso=%s · [a,b]=%s · [B,nadie,null]=«%s» · [A,a]=%s', t1, t2, t3, t4, t5, t6);

    -- ── D2 · el animado, el estático y la vuelta a la inicial ────────────
    t1 := pg_temp.tie1biid_llamar(C, 'select public.comprar_articulo(''avatar'', ''f01.animado'', ''t1'')');
    t2 := pg_temp.tie1biid_de(A, 'array[''tiebii_c_verif'']');
    t3 := pg_temp.tie1biid_llamar(C, 'select public.usar_articulo(''avatar'', ''f01'')');
    t4 := pg_temp.tie1biid_de(A, 'array[''tiebii_c_verif'']');
    t5 := pg_temp.tie1biid_llamar(C, 'select public.usar_articulo(''avatar'', ''inicial'')');
    t6 := pg_temp.tie1biid_de(A, 'array[''tiebii_c_verif'']');
    v_o := v_o || 2; v_p := v_p || 'D2 · C compra Carmen animada (t1): nivel a; usa el estático: nivel s; vuelve a la inicial: sin fila'::text;
    v_r := v_r || case when t1 = 'ok' and t2 = 'tiebii_c_verif:f01:1:a' and t3 = 'ok' and t4 = 'tiebii_c_verif:f01:1:s'
                        and t5 = 'ok' and t6 = '' then 'PASA' else 'FALLA' end;
    v_d := v_d || format('animado=%s → %s · estático=%s → %s · inicial=%s → «%s»', t1, t2, t3, t4, t5, t6);

    -- ── D3 · el pendiente se deriva de avatares_hechos ───────────────────
    t1 := pg_temp.tie1biid_llamar(A, 'select public.comprar_articulo(''avatar'', ''f02.animado'')');
    t2 := pg_temp.tie1biid_de(B, AB);
    t3 := pg_temp.tie1biid_llamar(B,
      'select string_agg(d.avatar || '' t'' || d.tono || '' '' || case when h.base is null then ''pendiente'' else ''hecho'' end, '','')'
      || ' from public.avatares_de(array[''tiebii_a_verif'']) d'
      || ' left join public.avatares_hechos h on h.base = d.avatar and h.tono = ''t'' || d.tono and h.nivel = d.nivel');
    t4 := pg_temp.tie1biid_llamar(C, 'select public.usar_articulo(''avatar'', ''f01.animado'')');
    t5 := pg_temp.tie1biid_llamar(B,
      'select string_agg(d.avatar || '' t'' || d.tono || '' '' || case when h.base is null then ''pendiente'' else ''hecho'' end, '','' order by d.avatar)'
      || ' from public.avatares_de(array[''tiebii_a_verif'', ''tiebii_c_verif'']) d'
      || ' left join public.avatares_hechos h on h.base = d.avatar and h.tono = ''t'' || d.tono and h.nivel = d.nivel');
    v_o := v_o || 3; v_p := v_p || 'D3 · A sube Jennifer a animada (mejora): nivel a y, contra avatares_hechos, pendiente; Carmen t1 animada: hecha'::text;
    v_r := v_r || case when t1 = 'ok' and t2 = 'TieBii_A_verif:f02:3:a' and t3 = 'f02 t3 pendiente' and t4 = 'ok'
                        and t5 = 'f01 t1 hecho,f02 t3 pendiente' then 'PASA' else 'FALLA' end;
    v_d := v_d || format('mejora=%s → %s · A=%s · usar animado C=%s · A y C=%s', t1, t2, t3, t4, t5);

    -- ── D4 · el tope, con datos de verdad dentro ─────────────────────────
    t1 := pg_temp.tie1biid_llamar(B,
      'select count(*)::text from public.avatares_de(array[''tiebii_a_verif''] || array(select ''zz_nadie_'' || g from generate_series(1, 199) g))');
    t2 := pg_temp.tie1biid_llamar(B,
      'select count(*)::text from public.avatares_de(array[''tiebii_a_verif''] || array(select ''zz_nadie_'' || g from generate_series(1, 200) g))');
    v_o := v_o || 4; v_p := v_p || 'D4 · 200 nombres con A dentro: su fila; 201: limite'::text;
    v_r := v_r || case when t1 = '1' and t2 = 'ERROR·P0001·limite' then 'PASA' else 'FALLA' end;
    v_d := v_d || format('200 → %s · 201 → %s', t1, t2);

    -- ── D5 · avatares_hechos: leer sí, escribir no ───────────────────────
    t1 := pg_temp.tie1biid_llamar(B, 'select count(*)::text from public.avatares_hechos');
    t2 := pg_temp.tie1biid_llamar(B, 'with x as (insert into public.avatares_hechos (base, tono, nivel) values (''f02'', ''t3'', ''a'') returning 1) select count(*)::text from x');
    t3 := pg_temp.tie1biid_llamar(B, 'with x as (update public.avatares_hechos set hecho_en = now() returning 1) select count(*)::text from x');
    t4 := pg_temp.tie1biid_llamar(null, 'select count(*)::text from public.avatares_de(array[]::text[])', 'anon');
    v_o := v_o || 5; v_p := v_p || 'D5 · authenticated lee las 54 de avatares_hechos y no puede marcar un animado hecho (insert ni update); anon no llama a avatares_de'::text;
    v_r := v_r || case when t1 = '54' and t2 like 'ERROR·42501%' and t3 like 'ERROR·42501%' and t4 like 'ERROR·42501%'
                       then 'PASA' else 'FALLA' end;
    v_d := v_d || format('lee=%s · insert → %s · update → %s · anon → %s', t1, left(t2, 11), left(t3, 11), left(t4, 11));

    perform set_config('request.jwt.claims', '', true);
    raise exception 'tie1biid_deshacer';
  exception when others then
    if sqlerrm <> 'tie1biid_deshacer' then
      v_o := v_o || 999; v_p := v_p || 'X · el guion se detuvo'::text;
      v_r := v_r || 'FALLA'::text;
      v_d := v_d || (sqlstate || ' · ' || sqlerrm);
    end if;
  end;

  return query select * from unnest(v_o, v_p, v_r, v_d);
end
$fn$;

select prueba, resultado, detalle
  from pg_temp.tie1biid_verificar()
 order by orden;

rollback;
