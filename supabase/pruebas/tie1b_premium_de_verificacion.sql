-- ═══════════════════════════════════════════════════════════════════════════
-- AJILEI · TIE-1b · Sub-tanda 1b-iii — Verificación de `tie1b_premium_de`
-- ═══════════════════════════════════════════════════════════════════════════
-- Ficha AJILEI_TIE-1b_Fase1b-iii_Premium_v1.0.md §1. Migración que verifica:
-- supabase/migrations/20261204184153_tie1b_premium_de.sql.
--
-- CÓMO SE USA: se pega ENTERO en el SQL Editor DESPUÉS del `db push`, se corre
-- UNA vez y se guarda como «TIE-1b 1b-iii · verificación». Devuelve UNA tabla
-- `prueba | resultado | detalle` (5 filas), el Grupo A. Cada fila debe decir
-- PASA. No enseña correos, nombres ni uuids de cuentas reales.
--
-- NO ESCRIBE NADA: todo va entre `begin;` … `rollback;`, y lo único que crea
-- son funciones en `pg_temp`. Lo que necesita datos fabricados (un Premium
-- vigente, uno vencido, el paso de uno a otro) lo prueba
-- `tie1b_premium_de_datos_verificacion.sql`, que corre sólo en `npm run guiones`.
--
-- LA CUENTA DE SESIÓN es la más antigua de `profiles`; `test1976` de A3, si
-- existe. Los nombres no salen en el detalle: sólo cuentas y sí/no.
-- ═══════════════════════════════════════════════════════════════════════════

begin;

-- Llama `p_sql` (un `select` de UN valor) como el cliente: con `p_uid`, rol
-- `authenticated` y su sesión; con `p_uid` nulo, rol `p_rol` sin sesión.
-- Devuelve el valor, o `ERROR·<sqlstate>·<mensaje>`.
create function pg_temp.tie1biii_llamar(p_uid uuid, p_sql text, p_rol text default 'authenticated')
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

create function pg_temp.tie1biii_verificar()
returns table (orden numeric, prueba text, resultado text, detalle text)
language plpgsql
as $fn$
declare
  v_o numeric[] := '{}';
  v_p text[]    := '{}';
  v_r text[]    := '{}';
  v_d text[]    := '{}';

  U  uuid;  -- la sesión
  T  text;  -- test1976, tal como está en profiles
  TI uuid;  -- su id
  t1 text; t2 text; t3 text; t4 text;
  n  bigint; n1 bigint; n2 bigint; n3 bigint;
  ok1 boolean; ok2 boolean; ok3 boolean;
begin
  begin
    select p.id into U from public.profiles p order by p.created_at, p.id limit 1;
    select p.username, p.id into T, TI from public.profiles p where lower(p.username) = 'test1976';

    -- ═══ GRUPO A · premium_de ════════════════════════════════════════════

    -- ── A1 · existe y solo `authenticated` la ejecuta ────────────────────
    select count(*) into n
      from pg_proc f join pg_namespace s on s.oid = f.pronamespace
     where s.nspname = 'public' and f.proname = 'premium_de'
       and pg_get_function_identity_arguments(f.oid) = 'p_nombres text[]'
       and pg_get_function_result(f.oid) = 'TABLE(username text, premium boolean)'
       and f.prosecdef and f.provolatile = 's' and f.proconfig @> array['search_path=""'];
    select count(*) into n1
      from pg_proc f join pg_namespace s on s.oid = f.pronamespace
     where s.nspname = 'public' and f.proname = 'premium_de';
    ok1 := has_function_privilege('authenticated', 'public.premium_de(text[])', 'execute');
    ok2 := not has_function_privilege('anon', 'public.premium_de(text[])', 'execute');
    ok3 := not exists (select 1 from pg_proc f, aclexplode(f.proacl) a
                        where f.oid = 'public.premium_de(text[])'::regprocedure
                          and a.grantee = 0 and a.privilege_type = 'EXECUTE');
    t1 := pg_temp.tie1biii_llamar(null, 'select count(*)::text from public.premium_de(array[]::text[])', 'anon');
    v_o := v_o || 1; v_p := v_p || 'A1 · premium_de(text[]) → (username, premium boolean), una sola firma: definer, stable, search_path vacío; la ejecuta authenticated, no anon ni public'::text;
    v_r := v_r || case when n = 1 and n1 = 1 and ok1 and ok2 and ok3 and t1 like 'ERROR·42501%' then 'PASA' else 'FALLA' end;
    v_d := v_d || format('firma y forma=%s de 1 · firmas=%s · authenticated=%s · sin anon=%s · sin public=%s · anon la llama → %s', n, n1, ok1, ok2, ok3, left(t1, 11));

    -- ── A2 · nombres que no existen: una fila cada uno, false, en orden ──
    t1 := pg_temp.tie1biii_llamar(U,
      'select string_agg(d.username || '':'' || d.premium, '','' order by d.o)'
      || ' from public.premium_de(array[''zz_nadie_b'', ''zz_nadie_a'', ''ZZ_NADIE_B'', null]) with ordinality as d(username, premium, o)');
    v_o := v_o || 2; v_p := v_p || 'A2 · nombres sin cuenta: una fila por nombre distinto, premium false (nunca null), en el orden pedido; el repetido con otras mayúsculas y el null no dan filas'::text;
    v_r := v_r || case when U is not null and t1 = 'zz_nadie_b:false,zz_nadie_a:false' then 'PASA' else 'FALLA' end;
    v_d := v_d || format('hay sesión=%s · [zz_nadie_b, zz_nadie_a, ZZ_NADIE_B, null] → %s', U is not null, t1);

    -- ── A3 · test1976, en mayúsculas: una fila, su nombre, = es_premium ──
    t1 := pg_temp.tie1biii_llamar(U, format(
      'select count(*)::text || ''/'' || count(*) filter (where username is distinct from %L)::text || ''/'' || coalesce(string_agg(premium::text, '',''), ''-'')'
      || ' from public.premium_de(array[%L, %L])', T, 'TEST1976', 'test1976'));
    t2 := coalesce(public.es_premium(TI)::text, '-');
    v_o := v_o || 3; v_p := v_p || 'A3 · pedido como TEST1976 y test1976: una sola fila, con el nombre tal como está en profiles y premium igual a es_premium de su cuenta'::text;
    v_r := v_r || case when T is null or t1 = '1/0/' || t2 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('test1976 existe=%s · filas/con otro nombre/premium=%s · es_premium=%s', T is not null, t1, t2);

    -- ── A4 · el mismo predicado que es_premium, sobre los datos reales ───
    -- Todos los que tienen fila en `premium` (vigente o vencida) y los 50
    -- primeros de `profiles`: premium_de dice lo mismo que es_premium.
    select count(*), count(*) filter (where pr.hasta > now()) into n, n1 from public.premium pr;
    with nombres as (
      select p.username, p.id from public.profiles p where p.id in (select pr.jugador_id from public.premium pr)
      union
      select q.username, q.id from (select p.username, p.id from public.profiles p order by p.created_at, p.id limit 50) q
    ), pedido as (
      select array_agg(username) as a from (select username from nombres limit 200) z
    )
    select count(*), count(*) filter (where d.premium is distinct from public.es_premium(nm.id))
      into n2, n3
      from pedido, public.premium_de(pedido.a) d
      join nombres nm on nm.username = d.username;
    v_o := v_o || 4; v_p := v_p || 'A4 · sobre los datos reales (quien tiene fila en premium, vigente o vencida, y los 50 primeros de profiles): premium_de coincide con es_premium en todas las filas'::text;
    v_r := v_r || case when n2 > 0 and n3 = 0 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('filas en premium=%s (vigentes=%s) · nombres comparados=%s · distintos de es_premium=%s', n, n1, n2, n3);

    -- ── A5 · el tope de 200 nombres ──────────────────────────────────────
    t1 := pg_temp.tie1biii_llamar(U, 'select count(*)::text from public.premium_de(array(select ''zz_nadie_'' || g from generate_series(1, 201) g))');
    t2 := pg_temp.tie1biii_llamar(U, 'select count(*)::text || ''/'' || count(*) filter (where premium)::text from public.premium_de(array(select ''zz_nadie_'' || g from generate_series(1, 200) g))');
    t3 := pg_temp.tie1biii_llamar(U, 'select count(*)::text from public.premium_de(null)');
    t4 := pg_temp.tie1biii_llamar(U, 'select count(*)::text from public.premium_de(array[null]::text[])');
    v_o := v_o || 5; v_p := v_p || 'A5 · 201 nombres → limite; 200 nombres que no existen → 200 filas, ninguna Premium; null y [null] → cero filas'::text;
    v_r := v_r || case when t1 = 'ERROR·P0001·limite' and t2 = '200/0' and t3 = '0' and t4 = '0' then 'PASA' else 'FALLA' end;
    v_d := v_d || format('201 → %s · 200 → %s · null → %s · [null] → %s', t1, t2, t3, t4);

    perform set_config('request.jwt.claims', '', true);
    raise exception 'tie1biii_deshacer';
  exception when others then
    if sqlerrm <> 'tie1biii_deshacer' then
      v_o := v_o || 999; v_p := v_p || 'X · el guion se detuvo'::text;
      v_r := v_r || 'FALLA'::text;
      v_d := v_d || (sqlstate || ' · ' || sqlerrm);
    end if;
  end;

  return query select * from unnest(v_o, v_p, v_r, v_d);
end
$fn$;

select prueba, resultado, detalle
  from pg_temp.tie1biii_verificar()
 order by orden;

rollback;
