-- ═══════════════════════════════════════════════════════════════════════════
-- AJILEI · TIE-1b · Sub-tanda 1b-iii — `tie1b_premium_de` con datos fabricados
-- ═══════════════════════════════════════════════════════════════════════════
-- Ficha AJILEI_TIE-1b_Fase1b-iii_Premium_v1.0.md §1. Migración que verifica:
-- supabase/migrations/20261204184153_tie1b_premium_de.sql.
--
-- NO SE PEGA EN EL SQL EDITOR. El guion de Victor es
-- `tie1b_premium_de_verificacion.sql`, que no escribe nada. Éste lo corre SÓLO
-- `npm run guiones`, en un banco en memoria (Grupo B): un Premium vigente, uno
-- vencido y uno sin fila; lo que `premium_de` dice de cada uno (por nombre y
-- sin mayúsculas), que coincide con `es_premium` y con `mi_premium()`, el paso
-- de vigente a vencido y al revés, y el tope.
--
-- NO DEJA RASTRO, como los demás: `begin;` … `rollback;`, y una función en
-- `pg_temp` que lo deshace lanzando `tie1biiid_deshacer`.
--
-- LAS CUENTAS (todas se deshacen): `TieBiii_P_verif` (con mayúsculas, a
-- propósito; Premium 7 días), `tiebiii_v_verif` (Premium vencido hace un día)
-- y `tiebiii_n_verif` (nunca fue Premium).
-- ═══════════════════════════════════════════════════════════════════════════

begin;

-- Llama `p_sql` (un `select` de UN valor) como el cliente: rol `p_rol` y la
-- sesión de `p_uid` (o ninguna). El valor, o `ERROR·<sqlstate>·<mensaje>`.
create function pg_temp.tie1biiid_llamar(p_uid uuid, p_sql text, p_rol text default 'authenticated')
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

-- `premium_de(p_nombres)` pedida por `p_uid`, como `username:premium` por fila,
-- en el orden en que la función las devuelve.
create function pg_temp.tie1biiid_de(p_uid uuid, p_nombres text)
returns text
language sql
as $fn$
  select pg_temp.tie1biiid_llamar(p_uid, format(
    'select coalesce(string_agg(d.username || '':'' || d.premium, '','' order by d.o), '''')'
    || ' from public.premium_de(%s) with ordinality as d(username, premium, o)', p_nombres))
$fn$;

create function pg_temp.tie1biiid_verificar()
returns table (orden integer, prueba text, resultado text, detalle text)
language plpgsql
as $fn$
declare
  P constant uuid := 'f1e1b300-0000-4000-8000-00000000000a';  -- vigente
  V constant uuid := 'f1e1b300-0000-4000-8000-00000000000b';  -- vencido
  N constant uuid := 'f1e1b300-0000-4000-8000-00000000000c';  -- nunca
  PVN constant text := 'array[''tiebiii_p_verif'', ''tiebiii_v_verif'', ''tiebiii_n_verif'', ''tiebiii_z_nadie'']';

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
           'tie1biii.verif.' || u.n || '@example.invalid', '', now(), now(), '{}', '{}'
      from (values (P, 'p'), (V, 'v'), (N, 'n')) as u(id, n);
    insert into public.profiles (id, username)
    values (P, 'TieBiii_P_verif'), (V, 'tiebiii_v_verif'), (N, 'tiebiii_n_verif');

    -- ── D1 · antes de ninguna fila en premium: nadie ─────────────────────
    t1 := pg_temp.tie1biiid_de(N, PVN);
    v_o := v_o || 1; v_p := v_p || 'D1 · sin filas en premium: los tres y un nombre que no existe → false, una fila cada uno, en el orden pedido, P con su nombre tal cual'::text;
    v_r := v_r || case when t1 = 'TieBiii_P_verif:false,tiebiii_v_verif:false,tiebiii_n_verif:false,tiebiii_z_nadie:false' then 'PASA' else 'FALLA' end;
    v_d := v_d || format('[p, v, n, nadie] → %s', t1);

    -- ── D2 · vigente, vencido, nunca y quien no existe ───────────────────
    insert into public.premium (jugador_id, hasta, plan)
    values (P, now() + interval '7 days', 'mes'), (V, now() - interval '1 day', 'semestre');
    t1 := pg_temp.tie1biiid_de(N, PVN);
    t2 := pg_temp.tie1biiid_de(P, PVN);
    v_o := v_o || 2; v_p := v_p || 'D2 · P vigente (7 días) → true; V vencido (hace un día) → false; N sin fila → false; un nombre sin cuenta → false; lo mismo lo pida quien lo pida'::text;
    v_r := v_r || case when t1 = 'TieBiii_P_verif:true,tiebiii_v_verif:false,tiebiii_n_verif:false,tiebiii_z_nadie:false'
                        and t2 = t1 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('pedido por N → %s · pedido por P → %s', t1, case when t2 = t1 then 'igual' else t2 end);

    -- ── D3 · sin mayúsculas, y el repetido no da filas de más ────────────
    t1 := pg_temp.tie1biiid_de(N, 'array[''TIEBIII_P_VERIF'']');
    t2 := pg_temp.tie1biiid_de(N, 'array[''tiebiii_p_verif'', ''TIEBIII_P_VERIF'', ''TieBiii_P_Verif'']');
    t3 := pg_temp.tie1biiid_de(N, 'array[''TIEBIII_V_VERIF'', null, ''tiebiii_p_verif'']');
    v_o := v_o || 3; v_p := v_p || 'D3 · pedido con otras mayúsculas: encuentra y devuelve el nombre de profiles; tres grafías del mismo, una fila; el null se ignora'::text;
    v_r := v_r || case when t1 = 'TieBiii_P_verif:true' and t2 = 'TieBiii_P_verif:true'
                        and t3 = 'tiebiii_v_verif:false,TieBiii_P_verif:true' then 'PASA' else 'FALLA' end;
    v_d := v_d || format('[P mayúsc.] → %s · [3 grafías] → %s · [V, null, p] → %s', t1, t2, t3);

    -- ── D4 · el mismo predicado que es_premium y mi_premium ──────────────
    t1 := public.es_premium(P)::text || '/' || public.es_premium(V)::text || '/' || public.es_premium(N)::text;
    t2 := pg_temp.tie1biiid_llamar(P, 'select (hasta > ahora)::text from public.mi_premium()')
       || '/' || pg_temp.tie1biiid_llamar(V, 'select (hasta > ahora)::text from public.mi_premium()')
       || '/' || pg_temp.tie1biiid_llamar(N, 'select coalesce(string_agg((hasta > ahora)::text, '',''), ''sin fila'') from public.mi_premium()');
    t3 := pg_temp.tie1biiid_llamar(N, 'select count(*)::text from public.premium');
    v_o := v_o || 4; v_p := v_p || 'D4 · premium_de dice lo mismo que es_premium (true/false/false) y que mi_premium de cada uno (hasta > ahora); el cliente sigue sin leer la tabla premium de otros'::text;
    v_r := v_r || case when t1 = 'true/false/false' and t2 = 'true/false/sin fila' and t3 = '0' then 'PASA' else 'FALLA' end;
    v_d := v_d || format('es_premium P/V/N=%s · mi_premium P/V/N=%s · N lee de premium=%s filas', t1, t2, t3);

    -- ── D5 · vence uno y renueva el otro ─────────────────────────────────
    update public.premium set hasta = now() - interval '1 second' where jugador_id = P;
    update public.premium set hasta = now() + interval '30 days', plan = 'anio' where jugador_id = V;
    t1 := pg_temp.tie1biiid_de(N, PVN);
    t2 := public.es_premium(P)::text || '/' || public.es_premium(V)::text;
    v_o := v_o || 5; v_p := v_p || 'D5 · P vence (hasta en el pasado) → false; V renueva 30 días → true; sigue coincidiendo con es_premium'::text;
    v_r := v_r || case when t1 = 'TieBiii_P_verif:false,tiebiii_v_verif:true,tiebiii_n_verif:false,tiebiii_z_nadie:false'
                        and t2 = 'false/true' then 'PASA' else 'FALLA' end;
    v_d := v_d || format('[p, v, n, nadie] → %s · es_premium P/V=%s', t1, t2);

    -- ── D6 · el tope, con datos de verdad dentro, y anon ─────────────────
    t1 := pg_temp.tie1biiid_llamar(N,
      'select count(*)::text || ''/'' || count(*) filter (where premium)::text from public.premium_de(array[''tiebiii_v_verif''] || array(select ''zz_nadie_'' || g from generate_series(1, 199) g))');
    t2 := pg_temp.tie1biiid_llamar(N,
      'select count(*)::text from public.premium_de(array[''tiebiii_v_verif''] || array(select ''zz_nadie_'' || g from generate_series(1, 200) g))');
    t3 := pg_temp.tie1biiid_llamar(null, 'select count(*)::text from public.premium_de(array[''tiebiii_v_verif''])', 'anon');
    v_o := v_o || 6; v_p := v_p || 'D6 · 200 nombres con V dentro: 200 filas y una Premium; 201: limite; anon no la llama'::text;
    v_r := v_r || case when t1 = '200/1' and t2 = 'ERROR·P0001·limite' and t3 like 'ERROR·42501%' then 'PASA' else 'FALLA' end;
    v_d := v_d || format('200 → %s · 201 → %s · anon → %s', t1, t2, left(t3, 11));

    perform set_config('request.jwt.claims', '', true);
    raise exception 'tie1biiid_deshacer';
  exception when others then
    if sqlerrm <> 'tie1biiid_deshacer' then
      v_o := v_o || 999; v_p := v_p || 'X · el guion se detuvo'::text;
      v_r := v_r || 'FALLA'::text;
      v_d := v_d || (sqlstate || ' · ' || sqlerrm);
    end if;
  end;

  return query select * from unnest(v_o, v_p, v_r, v_d);
end
$fn$;

select prueba, resultado, detalle
  from pg_temp.tie1biiid_verificar()
 order by orden;

rollback;
