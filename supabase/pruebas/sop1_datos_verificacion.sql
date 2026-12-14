-- ═══════════════════════════════════════════════════════════════════════════
-- AJILEI · SOP-1 · El ticket de soporte con datos fabricados (banco en memoria)
-- ═══════════════════════════════════════════════════════════════════════════
-- Ficha AJILEI_SOP-1_Tanda_v1.0.md §2.2. Migración que verifica:
-- supabase/migrations/20261214153000_sop1_tickets.sql. 11 filas.
--
-- NO SE PEGA EN EL SQL EDITOR. El guion de Victor es `sop1_verificacion.sql`, que
-- no escribe nada. Éste lo corre SÓLO `npm run guiones`, para probar con datos lo
-- que el de Victor no puede fabricar: la oferta, el ticket, el repetido, el tope
-- de 5, cada rechazo con su evento, el aviso y la cascada al borrar la cuenta.
--
-- EL RELOJ. Todo es UNA transacción: `now()` no se mueve. «Fue ayer» se fabrica
-- retrasando `creado_en` un día.
--
-- NO DEJA RASTRO: `begin;` … `rollback;`, y una función en `pg_temp` que lo
-- deshace lanzando `sop1d_deshacer`.
--
-- LAS CUENTAS (todas se deshacen): A (sop1_a_verif), la que envía; B
-- (sop1_b_verif), la que intenta usar la oferta de A.
-- ═══════════════════════════════════════════════════════════════════════════

begin;

create function pg_temp.sop1d_fila(p_o integer, p_c text, p_ok boolean, p_d text)
returns jsonb language sql immutable as $fn$
  select jsonb_build_object('o', p_o, 'c', p_c, 'r', case when coalesce(p_ok, false) then 'PASA' else 'FALLA' end,
                            'd', coalesce(p_d, '(sin detalle)'))
$fn$;

-- Llama `p_sql` (un `select` de UN valor) como `p_rol`; con `p_uid`, con su sesión.
create function pg_temp.sop1d_como(p_uid uuid, p_sql text, p_rol text default 'authenticated')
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

-- Las dos llamadas de la función `mia`, con la llave de servicio.
create function pg_temp.sop1d_ofrecer(p_uid uuid, p_id text)
returns text language sql as $fn$
  select pg_temp.sop1d_como(null, format('select public.soporte_ofrecer(%L, %L)::text', p_uid, p_id), 'service_role')
$fn$;
create function pg_temp.sop1d_guardar(p_uid uuid, p_id text, p_pantalla text, p_mensaje text)
returns text language sql as $fn$
  select pg_temp.sop1d_como(null, format('select public.soporte_guardar(%L, %L, %L, %L)::text', p_uid, p_id, p_pantalla, p_mensaje), 'service_role')
$fn$;

create function pg_temp.sop1d_verificar()
returns table (orden integer, prueba text, resultado text, detalle text)
language plpgsql
as $fn$
declare
  A constant uuid := '50010000-0000-4000-8000-00000000000a';
  B constant uuid := '50010000-0000-4000-8000-00000000000b';
  M constant text := E'  No me llegaron las monedas,\n¿qué hago?  ';   -- se guarda tal cual
  f   jsonb := '[]';
  r   text[];
  j   jsonb;
  x   record;
  t1  text; t2 text; t3 text; t4 text;
  n1  bigint; n2 bigint; n3 bigint; n4 bigint;
begin
  begin
    insert into auth.users (id, instance_id, aud, role, email, encrypted_password,
                            created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
    select u.id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
           'sop1.verif.' || u.n || '@example.invalid', '', now(), now(), '{}', '{}'
      from (values (A, 'a'), (B, 'b')) as u(id, n);
    insert into public.profiles (id, username) values (A, 'sop1_a_verif'), (B, 'sop1_b_verif');

    -- ── D1 · la oferta queda anotada, y mal formada o sin perfil no ─────
    t1 := pg_temp.sop1d_ofrecer(A, 'resp-a-01');
    t2 := pg_temp.sop1d_ofrecer(A, 'Con Espacios') || ',' || pg_temp.sop1d_ofrecer(A, null)
       || ',' || pg_temp.sop1d_ofrecer('50010000-0000-4000-8000-0000000000ff', 'resp-x-01');
    select count(*), string_agg(e.datos::text, ' ') into n1, t3
      from public.eventos e where e.tipo = 'soporte_ofrecido';
    f := f || pg_temp.sop1d_fila(1, 'D1 · soporte_ofrecer → true y un evento soporte_ofrecido {id}; identificador mal formado, nulo o un uid sin perfil → false y sin anotar',
              t1 = 'true' and t2 = 'false,false,false' and n1 = 1 and t3 = '{"id": "resp-a-01"}',
              format('buena → %s · malas → %s · eventos=%s %s', t1, t2, n1, t3));

    -- ── D2 · el ticket: usuario de `profiles`, mensaje tal cual ─────────
    j := pg_temp.sop1d_guardar(A, 'resp-a-01', 'retar-ias', M)::jsonb;
    select * into x from public.tickets_soporte t where t.respuesta_id = 'resp-a-01';
    select count(*), string_agg(e.datos::text, ' ') into n1, t1
      from public.eventos e where e.jugador_id = A and e.tipo = 'soporte_enviado';
    f := f || pg_temp.sop1d_fila(2, 'D2 · soporte_guardar → {ok, id, avisos_hoy: 0}; la fila lleva el usuario de profiles, la pantalla, el mensaje tal cual, nuevo y sin aviso; un evento soporte_enviado {id}',
              j = jsonb_build_object('ok', true, 'id', x.id, 'avisos_hoy', 0)
              and x.jugador_id = A and x.usuario = 'sop1_a_verif' and x.pantalla = 'retar-ias' and x.mensaje = M
              and x.estado = 'nuevo' and not x.aviso_enviado and x.creado_en = now()
              and n1 = 1 and t1 = '{"id": "resp-a-01"}',
              format('respuesta=%s · usuario=%s · pantalla=%s · estado=%s · aviso=%s · eventos=%s %s', j, x.usuario, x.pantalla, x.estado, x.aviso_enviado, n1, t1));

    -- ── D3 · el segundo toque: ok, el mismo id y nada escrito ───────────
    select count(*) into n1 from public.eventos e where e.jugador_id = A;
    j := pg_temp.sop1d_guardar(A, 'resp-a-01', 'retar-ias', 'otro texto')::jsonb;
    select count(*), min(t.mensaje) into n2, t1 from public.tickets_soporte t where t.jugador_id = A;
    select count(*) into n3 from public.eventos e where e.jugador_id = A;
    f := f || pg_temp.sop1d_fila(3, 'D3 · repetir la misma respuesta → {ok, repetido, id} con el id del primero: sigue habiendo un ticket, con su mensaje, y ningún evento más',
              j = jsonb_build_object('ok', true, 'repetido', true, 'id', x.id) and n2 = 1 and t1 = M and n3 = n1,
              format('respuesta=%s · tickets=%s · eventos antes/después=%s/%s', j, n2, n1, n3));

    -- ── D4 · sin oferta: ni inventada, ni la de otro jugador ────────────
    perform pg_temp.sop1d_ofrecer(A, 'resp-a-02');
    t1 := pg_temp.sop1d_guardar(A, 'resp-inventada', 'lobby', 'hola');
    t2 := pg_temp.sop1d_guardar(B, 'resp-a-02', 'lobby', 'hola');
    t3 := pg_temp.sop1d_guardar(B, 'resp-a-01', 'lobby', 'hola');
    t4 := pg_temp.sop1d_guardar(A, null, 'lobby', 'hola');
    select count(*) into n1 from public.tickets_soporte;
    select count(*) filter (where e.jugador_id = A), count(*) filter (where e.jugador_id = B) into n2, n3
      from public.eventos e where e.tipo = 'soporte_fallo' and e.datos = '{"motivo": "sin_oferta"}';
    f := f || pg_temp.sop1d_fila(4, 'D4 · una respuesta que Mia no ofreció, la de otro jugador (ofrecida o ya enviada) y una nula → sin_oferta, sin ticket y con soporte_fallo {motivo}',
              (t1::jsonb) = '{"ok": false, "motivo": "sin_oferta"}' and t2 = t1 and t3 = t1 and t4 = t1 and n1 = 1 and n2 = 2 and n3 = 2,
              format('inventada → %s · de otro → %s · de otro, ya enviada → %s · nula → %s · tickets=%s · fallos A/B=%s/%s', t1, t2, t3, t4, n1, n2, n3));

    -- ── D5 · la forma ───────────────────────────────────────────────────
    r := array[
      pg_temp.sop1d_guardar(A, 'resp-a-02', 'Lobby con texto', 'hola'), pg_temp.sop1d_guardar(A, 'resp-a-02', null, 'hola'),
      pg_temp.sop1d_guardar(A, 'resp-a-02', repeat('a', 41), 'hola'),   pg_temp.sop1d_guardar(A, 'resp-a-02', 'lobby', E' \n\t '),
      pg_temp.sop1d_guardar(A, 'resp-a-02', 'lobby', null),             pg_temp.sop1d_guardar(A, 'resp-a-02', 'lobby', repeat('ñ', 501))];
    select count(*) into n1 from unnest(r) as v where v::jsonb = '{"ok": false, "motivo": "forma"}';
    select count(*) into n2 from public.eventos e where e.jugador_id = A and e.tipo = 'soporte_fallo' and e.datos = '{"motivo": "forma"}';
    j := pg_temp.sop1d_guardar(A, 'resp-a-02', repeat('a', 40), repeat('ñ', 500))::jsonb;
    f := f || pg_temp.sop1d_fila(5, 'D5 · pantalla con texto, nula o de 41, mensaje en blanco, nulo o de 501 → forma y su soporte_fallo; con pantalla de 40 y mensaje de 500 esa misma oferta sí pasa',
              n1 = 6 and n2 = 6 and j ->> 'ok' = 'true' and not j ? 'repetido',
              format('rechazadas=%s de 6 · fallos=%s · en el límite → %s', n1, n2, j));

    -- ── D6 · el tope de 5 al día ────────────────────────────────────────
    -- Una oferta se queda guardada para el intento de más (resp-a-06).
    r := array[]::text[];
    for i in 3..6 loop r := r || pg_temp.sop1d_ofrecer(A, 'resp-a-0' || i); end loop;
    for i in 3..5 loop r := r || (pg_temp.sop1d_guardar(A, 'resp-a-0' || i, 'lobby', 'mensaje ' || i)::jsonb ->> 'ok'); end loop;
    select count(*) into n1 from public.tickets_soporte t where t.jugador_id = A;
    t1 := pg_temp.sop1d_guardar(A, 'resp-a-06', 'lobby', 'el sexto');
    select count(*) into n2 from public.tickets_soporte t where t.jugador_id = A;
    select count(*) into n3 from public.eventos e where e.jugador_id = A and e.tipo = 'soporte_fallo' and e.datos = '{"motivo": "tope_dia"}';
    t2 := pg_temp.sop1d_ofrecer(A, 'resp-a-07');
    select count(*) into n4 from public.eventos e where e.jugador_id = A and e.datos ->> 'id' = 'resp-a-07';
    t3 := pg_temp.sop1d_ofrecer(B, 'resp-b-01');
    f := f || pg_temp.sop1d_fila(6, 'D6 · con 5 tickets hoy, el sexto (con su oferta) → tope_dia y soporte_fallo; la oferta siguiente → false sin anotar; a otro jugador se le sigue ofreciendo',
              r = array['true','true','true','true','true','true','true'] and n1 = 5 and (t1::jsonb) = '{"ok": false, "motivo": "tope_dia"}'
              and n2 = 5 and n3 = 1 and t2 = 'false' and n4 = 0 and t3 = 'true',
              format('tickets=%s · sexto → %s · después=%s · fallos=%s · oferta de A → %s (eventos=%s) · de B → %s', n1, t1, n2, n3, t2, n4, t3));

    -- ── D7 · con el tope lleno, repetir uno enviado sigue siendo ok ─────
    j := pg_temp.sop1d_guardar(A, 'resp-a-05', 'lobby', 'mensaje 5')::jsonb;
    -- Los de ayer no cuentan: se retrasan cuatro de los cinco.
    update public.tickets_soporte set creado_en = creado_en - interval '1 day' where jugador_id = A and respuesta_id <> 'resp-a-05';
    t1 := pg_temp.sop1d_ofrecer(A, 'resp-a-07');
    t2 := pg_temp.sop1d_guardar(A, 'resp-a-06', 'lobby', 'el sexto')::jsonb ->> 'ok';
    f := f || pg_temp.sop1d_fila(7, 'D7 · con el tope lleno, repetir uno ya enviado → ok, repetido; con cuatro de los cinco de ayer, vuelve la oferta y pasa el ticket',
              j @> '{"ok": true, "repetido": true}' and t1 = 'true' and t2 = 'true',
              format('repetido → %s · oferta → %s · ticket → %s', j, t1, t2));

    -- ── D8 · el aviso, y los avisos de hoy de toda la app ───────────────
    -- Uno de ayer y uno de hoy con su correo: `avisos_hoy` cuenta solo el de hoy.
    select t.id into n1 from public.tickets_soporte t where t.respuesta_id = 'resp-a-01';
    select t.id into n2 from public.tickets_soporte t where t.respuesta_id = 'resp-a-06';
    t1 := pg_temp.sop1d_como(null, format('select ''hecho'' from public.soporte_aviso(%s)', n1), 'service_role')
       || ',' || pg_temp.sop1d_como(null, format('select ''hecho'' from public.soporte_aviso(%s)', n2), 'service_role');
    select count(*), count(*) filter (where t.id in (n1, n2)) into n3, n4 from public.tickets_soporte t where t.aviso_enviado;
    j := pg_temp.sop1d_guardar(B, 'resp-b-01', 'tienda', 'no me llegó')::jsonb;
    f := f || pg_temp.sop1d_fila(8, 'D8 · soporte_aviso marca solo su ticket; el siguiente ticket, de otro jugador, recibe avisos_hoy = 1 (el de hoy; el de ayer no cuenta)',
              t1 = 'hecho,hecho' and n3 = 2 and n4 = 2 and j ->> 'ok' = 'true' and j ->> 'avisos_hoy' = '1',
              format('llamadas=%s · con aviso=%s (los suyos=%s) · ticket de B → %s', t1, n3, n4, j));

    -- ── D9 · sin perfil, o sin uid: nada anotado ────────────────────────
    select count(*) into n1 from public.eventos;
    t1 := pg_temp.sop1d_guardar('50010000-0000-4000-8000-0000000000ff', 'resp-a-07', 'lobby', 'hola');
    t2 := pg_temp.sop1d_guardar(null, 'resp-a-07', 'lobby', 'hola');
    select count(*) into n2 from public.eventos;
    f := f || pg_temp.sop1d_fila(9, 'D9 · soporte_guardar con un uid sin perfil y con uno nulo → sin_perfil, sin ningún evento',
              (t1::jsonb) = '{"ok": false, "motivo": "sin_perfil"}' and t2 = t1 and n1 = n2,
              format('sin perfil → %s · nulo → %s · eventos antes/después=%s/%s', t1, t2, n1, n2));

    -- ── D10 · el cliente no entra, ni con su sesión ─────────────────────
    t1 := pg_temp.sop1d_como(A, format('select public.soporte_ofrecer(%L, ''resp-a-08'')::text', A));
    t2 := pg_temp.sop1d_como(A, format('select public.soporte_guardar(%L, ''resp-a-07'', ''lobby'', ''hola'')::text', A));
    t3 := pg_temp.sop1d_como(A, 'select count(*)::text from public.tickets_soporte');
    t4 := pg_temp.sop1d_como(A, 'select public.registrar_evento(''soporte_ofrecido'', ''{"id":"resp-a-08"}'')::text')
       || ',' || pg_temp.sop1d_como(A, 'select public.registrar_evento(''soporte_enviado'', ''{"id":"resp-a-08"}'')::text')
       || ',' || pg_temp.sop1d_como(A, 'select public.registrar_evento(''soporte_fallo'', ''{"motivo":"x"}'')::text');
    f := f || pg_temp.sop1d_fila(10, 'D10 · authenticated, con la sesión de A: ofrecer, guardar y leer la tabla → denegado; registrar_evento no admite los tres soporte_*',
              t1 like 'ERROR·42501%' and t2 like 'ERROR·42501%' and t3 like 'ERROR·42501%' and t4 = 'false,false,false',
              format('ofrecer → %s · guardar → %s · leer → %s · registrar_evento → %s', left(t1, 11), left(t2, 11), left(t3, 11), t4));

    -- ── D11 · sin texto en los eventos, y la cascada ────────────────────
    select count(*), count(*) filter (where (select array_agg(k) from jsonb_object_keys(e.datos) k)
             is distinct from array[case e.tipo when 'soporte_fallo' then 'motivo' else 'id' end])
      into n1, n2 from public.eventos e where e.tipo like 'soporte\_%';
    delete from auth.users where id in (A, B);
    select count(*) into n3 from public.tickets_soporte;
    select count(*) into n4 from public.eventos e where e.tipo like 'soporte\_%';
    f := f || pg_temp.sop1d_fila(11, 'D11 · cada evento soporte_* lleva una sola clave (id o motivo); borrar las cuentas se lleva sus tickets y sus eventos',
              n1 > 0 and n2 = 0 and n3 = 0 and n4 = 0,
              format('eventos=%s · con otras claves=%s · tras borrar: tickets=%s, eventos=%s', n1, n2, n3, n4));

    perform set_config('request.jwt.claims', '', true);
    raise exception 'sop1d_deshacer';
  exception when others then
    if sqlerrm <> 'sop1d_deshacer' then
      f := f || pg_temp.sop1d_fila(999, 'X · el guion se detuvo', false, sqlstate || ' · ' || sqlerrm);
    end if;
  end;

  return query select (x1 ->> 'o')::integer, x1 ->> 'c', x1 ->> 'r', x1 ->> 'd' from jsonb_array_elements(f) x1;
end
$fn$;

select prueba, resultado, detalle
  from pg_temp.sop1d_verificar()
 order by orden;

rollback;
