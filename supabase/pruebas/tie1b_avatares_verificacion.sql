-- ═══════════════════════════════════════════════════════════════════════════
-- AJILEI · TIE-1b · Sub-tanda 1b-ii — Verificación de `tie1b_avatares`
-- ═══════════════════════════════════════════════════════════════════════════
-- Ficha AJILEI_TIE-1b_Fase1b-ii_Avatares_v1.1.md §1.0. Migración que verifica:
-- supabase/migrations/20261204160000_tie1b_avatares.sql.
--
-- CÓMO SE USA: se pega ENTERO en el SQL Editor DESPUÉS del `db push`, se corre
-- UNA vez y se guarda como «TIE-1b 1b-ii · verificación». Devuelve UNA tabla
-- `prueba | resultado | detalle` (7 filas): el Grupo A (`avatares_de` por nombre) y el
-- Grupo B (la lectura de `avatares_hechos`). Cada fila debe decir PASA.
-- No enseña correos, nombres ni uuids de cuentas reales.
--
-- NO ESCRIBE NADA. El `insert` de B3 lo intenta el rol `authenticated` y tiene
-- que fallar; aun así todo va entre `begin;` … `rollback;`, y lo único que crea
-- son funciones en `pg_temp`. Lo que escribe (comprar un avatar, el animado, la
-- vuelta a la inicial) lo prueba `tie1b_avatares_datos_verificacion.sql`, que
-- corre sólo en `npm run guiones`.
--
-- LA CUENTA DE SESIÓN es la más antigua de `profiles`; el «jugador sin avatar»
-- de A2, la más antigua sin avatar en uso; `test1976` de A3, si existe. Los
-- nombres no salen en el detalle: sólo cuentas y sí/no.
-- ═══════════════════════════════════════════════════════════════════════════

begin;

-- Llama `p_sql` (un `select` de UN valor) como el cliente: con `p_uid`, rol
-- `authenticated` y su sesión; con `p_uid` nulo, rol `p_rol` sin sesión.
-- Devuelve el valor, o `ERROR·<sqlstate>·<mensaje>`.
create function pg_temp.tie1bii_llamar(p_uid uuid, p_sql text, p_rol text default 'authenticated')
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

create function pg_temp.tie1bii_verificar()
returns table (orden numeric, prueba text, resultado text, detalle text)
language plpgsql
as $fn$
declare
  v_o numeric[] := '{}';
  v_p text[]    := '{}';
  v_r text[]    := '{}';
  v_d text[]    := '{}';

  U  uuid;  -- la sesión
  S  text;  -- el nombre de un jugador sin avatar en uso
  T  text;  -- test1976, tal como está en profiles
  t1 text; t2 text; t3 text; t4 text;
  n  bigint; n1 bigint;
  ok1 boolean; ok2 boolean; ok3 boolean;
begin
  begin
    select p.id into U from public.profiles p order by p.created_at, p.id limit 1;
    select p.username into S from public.profiles p
     where not exists (select 1 from public.inventario i
                        where i.jugador_id = p.id and i.tipo = 'avatar' and i.en_uso)
     order by p.created_at, p.id limit 1;
    select p.username into T from public.profiles p where lower(p.username) = 'test1976';

    -- ═══ GRUPO A · avatares_de ═══════════════════════════════════════════

    -- ── A1 · existe y solo `authenticated` la ejecuta ────────────────────
    select count(*) into n
      from pg_proc f join pg_namespace s on s.oid = f.pronamespace
     where s.nspname = 'public' and f.proname = 'avatares_de'
       and pg_get_function_identity_arguments(f.oid) = 'p_nombres text[]'
       and pg_get_function_result(f.oid) = 'TABLE(username text, avatar text, tono smallint, nivel text)'
       and f.prosecdef and f.provolatile = 's' and f.proconfig @> array['search_path=""'];
    select count(*) into n1
      from pg_proc f join pg_namespace s on s.oid = f.pronamespace
     where s.nspname = 'public' and f.proname = 'avatares_de';
    ok1 := has_function_privilege('authenticated', 'public.avatares_de(text[])', 'execute');
    ok2 := not has_function_privilege('anon', 'public.avatares_de(text[])', 'execute');
    ok3 := not exists (select 1 from pg_proc f, aclexplode(f.proacl) a
                        where f.oid = 'public.avatares_de(text[])'::regprocedure
                          and a.grantee = 0 and a.privilege_type = 'EXECUTE');
    t1 := pg_temp.tie1bii_llamar(null, 'select count(*)::text from public.avatares_de(array[]::text[])', 'anon');
    v_o := v_o || 1; v_p := v_p || 'A1 · avatares_de(text[]) → (username, avatar, tono smallint, nivel), una sola firma: definer, stable, search_path vacío; la ejecuta authenticated, no anon ni public'::text;
    v_r := v_r || case when n = 1 and n1 = 1 and ok1 and ok2 and ok3 and t1 like 'ERROR·42501%' then 'PASA' else 'FALLA' end;
    v_d := v_d || format('firma y forma=%s de 1 · firmas=%s · authenticated=%s · sin anon=%s · sin public=%s · anon la llama → %s', n, n1, ok1, ok2, ok3, left(t1, 11));

    -- ── A2 · un jugador sin avatar: cero filas ───────────────────────────
    t1 := pg_temp.tie1bii_llamar(U, format('select count(*)::text from public.avatares_de(array[%L])', S));
    v_o := v_o || 2; v_p := v_p || 'A2 · un jugador sin avatar en uso (el más antiguo), por su nombre: cero filas (el cliente pinta la inicial)'::text;
    v_r := v_r || case when U is not null and S is not null and t1 = '0' then 'PASA' else 'FALLA' end;
    v_d := v_d || format('hay sesión=%s · hay jugador sin avatar=%s · filas=%s', U is not null, S is not null, t1);

    -- ── A3 · test1976, en mayúsculas: a lo sumo una fila, con su nombre ──
    t1 := pg_temp.tie1bii_llamar(U, format(
      'select count(*)::text || ''/'' || count(*) filter (where username is distinct from %L)::text from public.avatares_de(array[%L])',
      T, 'TEST1976'));
    t2 := pg_temp.tie1bii_llamar(U, format(
      'select coalesce(string_agg(avatar || '' t'' || tono || '' '' || nivel, '',''), ''(sin avatar)'') from public.avatares_de(array[%L])', 'TEST1976'));
    v_o := v_o || 3; v_p := v_p || 'A3 · pedido como TEST1976: a lo sumo una fila, y con el nombre tal como está en profiles (sin mayúsculas al buscar, como profiles_username_lower_uniq)'::text;
    v_r := v_r || case when t1 in ('0/0', '1/0') then 'PASA' else 'FALLA' end;
    v_d := v_d || format('test1976 existe=%s · filas/con otro nombre=%s · avatar=%s', T is not null, t1, t2);

    -- ── A4 · el tope de 200 nombres ──────────────────────────────────────
    t1 := pg_temp.tie1bii_llamar(U, 'select count(*)::text from public.avatares_de(array(select ''zz_nadie_'' || g from generate_series(1, 201) g))');
    t2 := pg_temp.tie1bii_llamar(U, 'select count(*)::text from public.avatares_de(array(select ''zz_nadie_'' || g from generate_series(1, 200) g))');
    t3 := pg_temp.tie1bii_llamar(U, 'select count(*)::text from public.avatares_de(null)');
    v_o := v_o || 4; v_p := v_p || 'A4 · 201 nombres → limite; 200 nombres que no existen → cero filas; null → cero filas'::text;
    v_r := v_r || case when t1 = 'ERROR·P0001·limite' and t2 = '0' and t3 = '0' then 'PASA' else 'FALLA' end;
    v_d := v_d || format('201 → %s · 200 → %s · null → %s', t1, t2, t3);

    -- ═══ GRUPO B · avatares_hechos para el cliente ═══════════════════════

    -- ── B1 · la política de lectura, y nada más ──────────────────────────
    select count(*) into n from pg_policies
     where schemaname = 'public' and tablename = 'avatares_hechos';
    select count(*) into n1 from pg_policies
     where schemaname = 'public' and tablename = 'avatares_hechos' and policyname = 'avatares_hechos_lectura'
       and cmd = 'SELECT' and roles = array['authenticated']::name[] and qual = 'true';
    select c.relrowsecurity into ok1 from pg_class c where c.oid = 'public.avatares_hechos'::regclass;
    ok2 := has_table_privilege('authenticated', 'public.avatares_hechos', 'select')
       and not has_table_privilege('anon', 'public.avatares_hechos', 'select');
    v_o := v_o || 101; v_p := v_p || 'B1 · avatares_hechos: RLS con una sola política, avatares_hechos_lectura (select, authenticated, true); select a authenticated, no a anon'::text;
    v_r := v_r || case when n = 1 and n1 = 1 and ok1 and ok2 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('políticas=%s · la de lectura=%s · RLS=%s · select solo authenticated=%s', n, n1, ok1, ok2);

    -- ── B2 · el cliente ve el catálogo entero ────────────────────────────
    select count(*) into n from public.avatares_hechos;
    t1 := pg_temp.tie1bii_llamar(U, 'select count(*)::text from public.avatares_hechos');
    t2 := pg_temp.tie1bii_llamar(U, 'select count(*)::text from public.avatares_hechos where nivel = ''a''');
    v_o := v_o || 102; v_p := v_p || 'B2 · como authenticated, avatares_hechos da todas sus filas: 54 hoy (48 estáticos + 6 animados; sube cuando Victor marque más)'::text;
    v_r := v_r || case when t1 = n::text and n >= 54 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('authenticated=%s · en la tabla=%s · animados=%s', t1, n, t2);

    -- ── B3 · escribir sigue cerrado ──────────────────────────────────────
    t1 := pg_temp.tie1bii_llamar(U, 'with x as (insert into public.avatares_hechos (base, tono, nivel) values (''f02'', ''t1'', ''a'') returning 1) select count(*)::text from x');
    -- El `delete` lleva un `where` que no casa con nada: el 42501 sale del privilegio,
    -- antes de mirar filas, y el SQL Editor no lo trata como «DELETE sin WHERE».
    t2 := pg_temp.tie1bii_llamar(U, 'with x as (delete from public.avatares_hechos where base = ''zz0'' returning 1) select count(*)::text from x');
    t3 := pg_temp.tie1bii_llamar(null, 'select count(*)::text from public.avatares_hechos', 'anon');
    v_o := v_o || 103; v_p := v_p || 'B3 · como authenticated, insert y delete en avatares_hechos → 42501; anon no la lee'::text;
    v_r := v_r || case when t1 like 'ERROR·42501%' and t2 like 'ERROR·42501%' and t3 like 'ERROR·42501%' then 'PASA' else 'FALLA' end;
    v_d := v_d || format('insert → %s · delete → %s · anon → %s', left(t1, 11), left(t2, 11), left(t3, 11));

    perform set_config('request.jwt.claims', '', true);
    raise exception 'tie1bii_deshacer';
  exception when others then
    if sqlerrm <> 'tie1bii_deshacer' then
      v_o := v_o || 999; v_p := v_p || 'X · el guion se detuvo'::text;
      v_r := v_r || 'FALLA'::text;
      v_d := v_d || (sqlstate || ' · ' || sqlerrm);
    end if;
  end;

  return query select * from unnest(v_o, v_p, v_r, v_d);
end
$fn$;

select prueba, resultado, detalle
  from pg_temp.tie1bii_verificar()
 order by orden;

rollback;
