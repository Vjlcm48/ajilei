-- ═══════════════════════════════════════════════════════════════════════════
-- AJILEI · ASI-1 · Mia — Los candados con datos fabricados (banco en memoria)
-- ═══════════════════════════════════════════════════════════════════════════
-- Ficha AJILEI_ASI-1_Fase1_Codigo_v1.0.md §3.1 y Ajuste A-2 (J-8). Migraciones
-- que verifica: supabase/migrations/20261207190000_asi1_mia.sql y
-- supabase/migrations/20261208150000_asi1_mia_eventos.sql (D12, el valor de los
-- eventos de Mia). 12 filas.
--
-- NO SE PEGA EN EL SQL EDITOR. El guion de Victor es `asi1_mia_verificacion.sql`,
-- que no escribe nada. Éste lo corre SÓLO `npm run guiones`, para probar con
-- cifras exactas lo que el de Victor no puede fabricar: los cuatro candados de
-- `mia_contar`, la devolución, los eventos sin texto, la lista blanca del
-- cliente, la purga de la hora y la cascada al borrar la cuenta.
--
-- EL RELOJ. Todo es UNA transacción: `now()` no se mueve. «Pasó un minuto» se
-- fabrica envejeciendo las horas de `mia_intentos`.
--
-- NO DEJA RASTRO: `begin;` … `rollback;`, y una función en `pg_temp` que lo
-- deshace lanzando `asi1d_deshacer`.
--
-- LAS CUENTAS (todas se deshacen): A (asi1_a_verif), la que habla con Mia;
-- T (asi1_t_verif), la que llena el techo de hoy.
-- ═══════════════════════════════════════════════════════════════════════════

begin;

create function pg_temp.asi1d_fila(p_o integer, p_c text, p_ok boolean, p_d text)
returns jsonb language sql immutable as $fn$
  select jsonb_build_object('o', p_o, 'c', p_c, 'r', case when coalesce(p_ok, false) then 'PASA' else 'FALLA' end,
                            'd', coalesce(p_d, '(sin detalle)'))
$fn$;

-- Llama `p_sql` (un `select` de UN valor) como `p_rol`; con `p_uid`, con su sesión.
create function pg_temp.asi1d_como(p_uid uuid, p_sql text, p_rol text default 'authenticated')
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

create function pg_temp.asi1d_verificar()
returns table (orden integer, prueba text, resultado text, detalle text)
language plpgsql
as $fn$
declare
  A constant uuid := 'a5100000-0000-4000-8000-00000000000a';
  T constant uuid := 'a5100000-0000-4000-8000-00000000000b';
  f   jsonb := '[]';
  hoy date  := public.dia_chicago(now());
  r   text[];
  t1  text; t2 text; t3 text; t4 text;
  n1  bigint; n2 bigint; n3 bigint;
  b1  boolean; b2 boolean; b3 boolean;
begin
  begin
    insert into auth.users (id, instance_id, aud, role, email, encrypted_password,
                            created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
    select u.id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
           'asi1.verif.' || u.n || '@example.invalid', '', now(), now(), '{}', '{}'
      from (values (A, 'a'), (T, 't')) as u(id, n);
    insert into public.profiles (id, username) values (A, 'asi1_a_verif'), (T, 'asi1_t_verif');

    -- ── D1 · seis mensajes en el minuto: los seis pasan ─────────────────
    r := array[]::text[];
    for i in 1..6 loop
      r := r || pg_temp.asi1d_como(null, format('select public.mia_contar(%L)', A), 'service_role');
    end loop;
    select u.n into n1 from public.mia_uso u where u.jugador_id = A and u.dia = hoy;
    select count(*), string_agg(e.datos ->> 'n', ',' order by e.id) into n2, t1
      from public.eventos e where e.jugador_id = A and e.tipo = 'mia_mensaje';
    f := f || pg_temp.asi1d_fila(1, 'D1 · seis llamadas de service_role en el mismo minuto: las seis ok, el día en 6 y seis eventos mia_mensaje con n de 1 a 6',
              r = array['ok','ok','ok','ok','ok','ok'] and n1 = 6 and n2 = 6 and t1 = '1,2,3,4,5,6',
              format('respuestas=%s · día=%s · eventos=%s (%s)', r, n1, n2, t1));

    -- ── D2 · la séptima en el minuto: ritmo, y el día no sube ───────────
    t1 := pg_temp.asi1d_como(null, format('select public.mia_contar(%L)', A), 'service_role');
    select u.n into n1 from public.mia_uso u where u.jugador_id = A and u.dia = hoy;
    select count(*) into n2 from public.mia_intentos i where i.jugador_id = A;
    select e.datos ->> 'motivo' into t2 from public.eventos e where e.jugador_id = A and e.tipo = 'mia_tope' order by e.id desc limit 1;
    f := f || pg_temp.asi1d_fila(2, 'D2 · la 7.ª en el minuto → ritmo: el día sigue en 6, el intento sí queda anotado (7) y deja mia_tope {motivo: ritmo}',
              t1 = 'ritmo' and n1 = 6 and n2 = 7 and t2 = 'ritmo',
              format('respuesta=%s · día=%s · intentos=%s · evento=%s', t1, n1, n2, coalesce(t2, 'ninguno')));

    -- ── D3 · pasado el minuto vuelve a pasar; a los 40 del día, tope_dia ─
    update public.mia_intentos set en = en - interval '2 minutes' where jugador_id = A;
    update public.mia_uso set n = 39 where jugador_id = A and dia = hoy;
    t1 := pg_temp.asi1d_como(null, format('select public.mia_contar(%L)', A), 'service_role');
    t2 := pg_temp.asi1d_como(null, format('select public.mia_contar(%L)', A), 'service_role');
    select u.n into n1 from public.mia_uso u where u.jugador_id = A and u.dia = hoy;
    select e.datos ->> 'motivo' into t3 from public.eventos e where e.jugador_id = A and e.tipo = 'mia_tope' order by e.id desc limit 1;
    f := f || pg_temp.asi1d_fila(3, 'D3 · con los intentos de hace 2 min y el día en 39: la siguiente ok (40) y la otra tope_dia, sin pasar de 40',
              t1 = 'ok' and t2 = 'tope_dia' and n1 = 40 and t3 = 'tope_dia',
              format('39 → %s · 40 → %s · día=%s · evento=%s', t1, t2, n1, t3));

    -- ── D4 · la devolución: baja uno, nunca de 0, y sin fila no hace nada ─
    t1 := pg_temp.asi1d_como(null, format('select public.mia_devolver(%L)::text', A), 'service_role');
    select u.n into n1 from public.mia_uso u where u.jugador_id = A and u.dia = hoy;
    update public.mia_uso set n = 0 where jugador_id = A and dia = hoy;
    t2 := pg_temp.asi1d_como(null, format('select public.mia_devolver(%L)::text', A), 'service_role');
    select u.n into n2 from public.mia_uso u where u.jugador_id = A and u.dia = hoy;
    t3 := pg_temp.asi1d_como(null, format('select public.mia_devolver(%L)::text', T), 'service_role');
    f := f || pg_temp.asi1d_fila(4, 'D4 · mia_devolver: 40 → 39 (true); en 0 se queda en 0 (false); sin fila del día, false',
              t1 = 'true' and n1 = 39 and t2 = 'false' and n2 = 0 and t3 = 'false',
              format('40 → %s, día=%s · en 0 → %s, día=%s · sin fila → %s', t1, n1, t2, n2, t3));

    -- ── D5 · el techo general: con toda Mia en 5000 hoy, techo ──────────
    update public.mia_intentos set en = en - interval '2 minutes' where jugador_id = A;
    update public.mia_uso set n = 10 where jugador_id = A and dia = hoy;
    insert into public.mia_uso (jugador_id, dia, n) values (T, hoy, 4990);
    t1 := pg_temp.asi1d_como(null, format('select public.mia_contar(%L)', A), 'service_role');
    select u.n into n1 from public.mia_uso u where u.jugador_id = A and u.dia = hoy;
    update public.mia_uso set n = 4989 where jugador_id = T and dia = hoy;
    t2 := pg_temp.asi1d_como(null, format('select public.mia_contar(%L)', A), 'service_role');
    select u.n into n2 from public.mia_uso u where u.jugador_id = A and u.dia = hoy;
    f := f || pg_temp.asi1d_fila(5, 'D5 · techo: A en 10 y T en 4990 (5000 hoy) → techo y A sigue en 10; con T en 4989 (4999) → ok y A en 11',
              t1 = 'techo' and n1 = 10 and t2 = 'ok' and n2 = 11,
              format('5000 → %s (A=%s) · 4999 → %s (A=%s)', t1, n1, t2, n2));

    -- ── D6 · sin perfil o sin uid: sin_perfil y nada anotado ────────────
    select count(*) into n1 from public.mia_intentos;
    t1 := pg_temp.asi1d_como(null, 'select public.mia_contar(''a5100000-0000-4000-8000-0000000000ff'')', 'service_role');
    t2 := pg_temp.asi1d_como(null, 'select public.mia_contar(null)', 'service_role');
    select count(*) into n2 from public.mia_intentos;
    f := f || pg_temp.asi1d_fila(6, 'D6 · un uid sin perfil y un uid nulo → sin_perfil, sin anotar ningún intento',
              t1 = 'sin_perfil' and t2 = 'sin_perfil' and n1 = n2,
              format('sin perfil → %s · nulo → %s · intentos antes/después=%s/%s', t1, t2, n1, n2));

    -- ── D7 · el cliente no las llama, ni con su propio uid ──────────────
    t1 := pg_temp.asi1d_como(A, format('select public.mia_contar(%L)', A));
    t2 := pg_temp.asi1d_como(A, format('select public.mia_devolver(%L)::text', A));
    t3 := pg_temp.asi1d_como(null, format('select public.mia_contar(%L)', A), 'anon');
    f := f || pg_temp.asi1d_fila(7, 'D7 · authenticated (con la sesión de A) llama a mia_contar y mia_devolver, y anon a mia_contar: permiso denegado',
              t1 like 'ERROR·42501%' and t2 like 'ERROR·42501%' and t3 like 'ERROR·42501%',
              format('contar → %s · devolver → %s · anon → %s', left(t1, 11), left(t2, 11), left(t3, 11)));

    -- ── D8 · registrar_evento: los cuatro de Mia sí; los del servidor no ─
    t1 := pg_temp.asi1d_como(A, 'select public.registrar_evento(''mia_abrir'', ''{"pantalla":"lobby"}'')::text')
       || ',' || pg_temp.asi1d_como(A, 'select public.registrar_evento(''mia_idea'', ''{"clave":"mia.idea.lobby.ias"}'')::text')
       || ',' || pg_temp.asi1d_como(A, 'select public.registrar_evento(''mia_ocultar'', ''{"via":"x"}'')::text')
       || ',' || pg_temp.asi1d_como(A, 'select public.registrar_evento(''mia_mostrar'', ''{"via":"cfg"}'')::text');
    t2 := pg_temp.asi1d_como(A, 'select public.registrar_evento(''mia_mensaje'', ''{"n":1}'')::text')
       || ',' || pg_temp.asi1d_como(A, 'select public.registrar_evento(''mia_tope'', ''{"motivo":"techo"}'')::text')
       || ',' || pg_temp.asi1d_como(A, 'select public.registrar_evento(''mia_otro'')::text');
    t3 := pg_temp.asi1d_como(A, 'select public.registrar_evento(''pvp_reconexion'', ''{"via":"arranque"}'')::text');
    select count(*) into n1 from public.eventos e
     where e.jugador_id = A and e.tipo in ('mia_abrir', 'mia_idea', 'mia_ocultar', 'mia_mostrar');
    f := f || pg_temp.asi1d_fila(8, 'D8 · registrar_evento del cliente: mia_abrir, mia_idea, mia_ocultar y mia_mostrar → true (4 filas); mia_mensaje, mia_tope y uno inventado → false; pvp_reconexion sigue → true',
              t1 = 'true,true,true,true' and t2 = 'false,false,false' and t3 = 'true' and n1 = 4,
              format('los de Mia → %s · los del servidor e inventado → %s · pvp_reconexion → %s · filas=%s', t1, t2, t3, n1));

    -- ── D9 · la purga: los intentos de más de una hora desaparecen ──────
    insert into public.mia_intentos (jugador_id, en) values (A, now() - interval '2 hours'), (A, now() - interval '61 minutes');
    select count(*) into n1 from public.mia_intentos i where i.jugador_id = A and i.en < now() - interval '1 hour';
    t1 := pg_temp.asi1d_como(null, format('select public.mia_contar(%L)', A), 'service_role');
    select count(*) into n2 from public.mia_intentos i where i.jugador_id = A and i.en < now() - interval '1 hour';
    f := f || pg_temp.asi1d_fila(9, 'D9 · la siguiente llamada purga los intentos de A de más de 1 h',
              n1 >= 2 and n2 = 0,
              format('viejos antes=%s · después=%s · respuesta=%s', n1, n2, t1));

    -- ── D10 · sin texto en ningún evento de Mia ─────────────────────────
    select count(*), count(*) filter (where exists (
             select 1 from jsonb_object_keys(e.datos) k where k not in ('n', 'motivo', 'pantalla', 'clave', 'via')))
      into n1, n2
      from public.eventos e where e.jugador_id = A and e.tipo like 'mia\_%';
    f := f || pg_temp.asi1d_fila(10, 'D10 · los eventos mia_* de A solo llevan n, motivo, pantalla, clave o via',
              n1 > 0 and n2 = 0,
              format('eventos=%s · con otras claves=%s', n1, n2));

    -- ── D12 · el valor de los de Mia (Ajuste A-2, J-8), con la cuenta T ─
    -- Malos: texto libre, una clave de más, sin clave, la clave de otro tipo, un número,
    -- 41 caracteres, mayúsculas. Buenos: con punto, guion y guion bajo, y 40 caracteres.
    -- pvp_reconexion no cambia: con una clave de más sigue entrando.
    t1 := pg_temp.asi1d_como(T, 'select public.registrar_evento(''mia_abrir'', ''{"pantalla":"hola, esto es lo que escribí"}'')::text')
       || ',' || pg_temp.asi1d_como(T, 'select public.registrar_evento(''mia_idea'', ''{"clave":"mia.idea.lobby.ias","texto":"x"}'')::text')
       || ',' || pg_temp.asi1d_como(T, 'select public.registrar_evento(''mia_ocultar'', ''{}'')::text')
       || ',' || pg_temp.asi1d_como(T, 'select public.registrar_evento(''mia_mostrar'', ''{"pantalla":"cfg"}'')::text')
       || ',' || pg_temp.asi1d_como(T, 'select public.registrar_evento(''mia_ocultar'', ''{"via":5}'')::text')
       || ',' || pg_temp.asi1d_como(T, format('select public.registrar_evento(''mia_idea'', %L)::text', jsonb_build_object('clave', repeat('a', 41))))
       || ',' || pg_temp.asi1d_como(T, 'select public.registrar_evento(''mia_abrir'', ''{"pantalla":"Lobby"}'')::text');
    t2 := pg_temp.asi1d_como(T, 'select public.registrar_evento(''mia_abrir'', ''{"pantalla":"como-se-juega"}'')::text')
       || ',' || pg_temp.asi1d_como(T, 'select public.registrar_evento(''mia_ocultar'', ''{"via":"lanzar"}'')::text')
       || ',' || pg_temp.asi1d_como(T, format('select public.registrar_evento(''mia_idea'', %L)::text', jsonb_build_object('clave', 'mia.idea_x-' || repeat('a', 29))));
    t3 := pg_temp.asi1d_como(T, 'select public.registrar_evento(''pvp_reconexion'', ''{"via":"arranque","otra":"Libre"}'')::text');
    select count(*) into n1 from public.eventos e where e.jugador_id = T and e.tipo like 'mia\_%';
    f := f || pg_temp.asi1d_fila(12, 'D12 · registrar_evento de Mia con valor malo (texto, clave de más, sin clave, clave ajena, número, 41 caracteres, mayúsculas) → false y sin fila; con identificador corto → true; pvp_reconexion no cambia',
              t1 = 'false,false,false,false,false,false,false' and t2 = 'true,true,true' and t3 = 'true' and n1 = 3,
              format('malos → %s · buenos → %s · pvp_reconexion → %s · filas de Mia de T=%s', t1, t2, t3, n1));

    -- ── D11 · borrar la cuenta lo borra todo, en cascada ────────────────
    delete from auth.users where id in (A, T);
    select count(*) into n1 from public.mia_uso where jugador_id in (A, T);
    select count(*) into n2 from public.mia_intentos where jugador_id in (A, T);
    select count(*) into n3 from public.eventos where jugador_id in (A, T);
    f := f || pg_temp.asi1d_fila(11, 'D11 · borrar las cuentas (auth.users) se lleva su mia_uso, sus mia_intentos y sus eventos',
              n1 = 0 and n2 = 0 and n3 = 0,
              format('mia_uso=%s · mia_intentos=%s · eventos=%s', n1, n2, n3));

    perform set_config('request.jwt.claims', '', true);
    raise exception 'asi1d_deshacer';
  exception when others then
    if sqlerrm <> 'asi1d_deshacer' then
      f := f || pg_temp.asi1d_fila(999, 'X · el guion se detuvo', false, sqlstate || ' · ' || sqlerrm);
    end if;
  end;

  return query select (x ->> 'o')::integer, x ->> 'c', x ->> 'r', x ->> 'd' from jsonb_array_elements(f) x;
end
$fn$;

select prueba, resultado, detalle
  from pg_temp.asi1d_verificar()
 order by orden;

rollback;
