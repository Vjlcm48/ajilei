-- ═══════════════════════════════════════════════════════════════════════════
-- AJILEI · NOC-1 · T1 — La Noche con datos fabricados (banco en memoria)
-- ═══════════════════════════════════════════════════════════════════════════
-- Ficha AJILEI_NOC-1_T1_v1.0.md, Tramo A §A.5. Migración que verifica:
-- supabase/migrations/20261129160000_noc1_noche.sql.
--
-- NO SE PEGA EN EL SQL EDITOR. El guion de Victor es `noc1_verificacion.sql`,
-- que no fabrica cuentas. Éste lo corre SÓLO `npm run guiones`, para probar con
-- cifras exactas lo que el de Victor no puede fabricar: el `check` que acepta y
-- rechaza, el disparador y la semana con `noche`, una mesa de 2 que cierra
-- manos de Noche (y la misma mano repetida con otro `noche`), el rastro de los
-- mandos y `leer_partida.noche_min` con y sin probadores.
--
-- NO DEJA RASTRO: `begin;` … `rollback;`, y una función en `pg_temp` que lo
-- deshace lanzando `noc1d_deshacer`.
--
-- LAS CUENTAS (todas se deshacen): A y B (noc1_a_verif, noc1_b_verif), la mesa
-- de 2; L, la del libro a mano.
-- ═══════════════════════════════════════════════════════════════════════════

begin;

create function pg_temp.noc1d_fila(p_o integer, p_c text, p_ok boolean, p_d text)
returns jsonb language sql immutable as $fn$
  select jsonb_build_object('o', p_o, 'c', p_c, 'r', case when coalesce(p_ok, false) then 'PASA' else 'FALLA' end,
                            'd', coalesce(p_d, '(sin detalle)'))
$fn$;

create function pg_temp.noc1d_verificar()
returns table (orden integer, prueba text, resultado text, detalle text)
language plpgsql
as $fn$
declare
  A constant uuid := 'c0c1d000-0000-4000-8000-00000000000a';
  B constant uuid := 'c0c1d000-0000-4000-8000-00000000000b';
  L constant uuid := 'c0c1d000-0000-4000-8000-00000000000c';
  CIEN constant bigint := 100000;
  VISTAS constant jsonb := '[{"asiento":0,"vista":{}},{"asiento":1,"vista":{}}]';
  f   jsonb := '[]';
  s   public.salas;
  j   jsonb;
  lp  record;
  c   record;
  t1  text; t2 text; t3 text;
  n1  bigint; n2 bigint; n3 bigint;
  m1  smallint; m2 smallint; m3 smallint; m4 smallint;
  d   timestamptz; h timestamptz;
  ok1 boolean; ok2 boolean;
  pared timestamp;
begin
  begin
    -- La Noche de partida: apagada, sin forzar, sin probadores, mínimo 2.
    update public.ajustes_noche
       set encendida = false, dia = 6, desde = '16:00', hasta = '20:00', min_sentados = 2,
           forzada_hasta = null, probadores = '{}'
     where id;

    insert into auth.users (id, instance_id, aud, role, email, encrypted_password,
                            created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
    select u.id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
           'noc1.verif.' || u.n || '@example.invalid', '', now(), now(), '{}', '{}'
      from (values (A, 'a'), (B, 'b'), (L, 'l')) as u(id, n);
    insert into public.profiles (id, username)
    values (A, 'noc1_a_verif'), (B, 'noc1_b_verif'), (L, 'noc1_l_verif');

    -- ── D1 · el check acepta la Noche bien hecha y rechaza el resto ─────
    insert into public.libro_puntos (jugador_id, origen, nivel, sentados, puntos_base, ajilei, extra, noche, mesa_id, mano)
    values (L, 'humanos', null, 5, 8, 52, 2, 10, md5('noc1-l-a')::uuid, 1);
    begin
      insert into public.libro_puntos (jugador_id, origen, nivel, sentados, puntos_base, ajilei, extra, noche, mesa_id, mano)
      values (L, 'humanos', null, 3, 6, 0, 0, 5, md5('noc1-l-b')::uuid, 1);
      t1 := 'entró';
    exception when check_violation then t1 := 'check';
    end;
    begin
      insert into public.libro_puntos (jugador_id, origen, nivel, sentados, puntos_base, ajilei, extra, noche, mesa_id, mano)
      values (L, 'ias', 'pro', 2, 3, 0, 0, 3, md5('noc1-l-c')::uuid, 1);
      t2 := 'entró';
    exception when check_violation then t2 := 'check';
    end;
    begin
      insert into public.libro_puntos (jugador_id, origen, nivel, sentados, puntos_base, ajilei, extra, noche, mesa_id, mano)
      values (L, 'humanos', null, 2, 5, 0, 0, -5, md5('noc1-l-d')::uuid, 1);
      t3 := 'entró';
    exception when check_violation then t3 := 'check';
    end;
    f := f || pg_temp.noc1d_fila(1, 'D1 · check: entra humanos 5 sentados + AJILEI 52 con noche 10; no entran noche 5 sobre 6, noche en las IAS ni noche negativa',
              t1 = 'check' and t2 = 'check' and t3 = 'check'
              and (select count(*) from public.libro_puntos where jugador_id = L) = 1,
              format('noche 5 sobre 6 → %s · IAS con noche → %s · negativa → %s', t1, t2, t3));

    -- ── D2 · el disparador suma la Noche en el total ────────────────────
    insert into public.libro_puntos (jugador_id, origen, nivel, sentados, puntos_base, ajilei, extra, noche, mesa_id, mano)
    values (L, 'ias', 'avanzado', 2, 2, 0, 0, 0, md5('noc1-l-e')::uuid, 1);
    select t.puntos, t.manos, t.ajileis into c from public.puntos_totales t where t.jugador_id = L;
    f := f || pg_temp.noc1d_fila(2, 'D2 · puntos_totales: 8 + 2 + 10 de la Noche y 2 de las IAS = 22, en 2 manos con 1 AJILEI',
              c.puntos = 22 and c.manos = 2 and c.ajileis = 1,
              format('puntos=%s · manos=%s · ajileis=%s', c.puntos, c.manos, c.ajileis));

    -- ── D3 · «Esta semana» suma la Noche ────────────────────────────────
    select x.desde, x.hasta into d, h from public.semana_chicago(now()) x;
    select x.cifra into n1 from public.semana_maestros(d, h) x where x.jugador_id = L;
    f := f || pg_temp.noc1d_fila(3, 'D3 · semana_maestros: L suma 22 esta semana (la Noche dentro)',
              n1 = 22, format('cifra de L=%s', n1));

    -- ── La mesa de 2 ─────────────────────────────────────────────────────
    perform public.ajuste_admin(u, CIEN - public.saldo_de(u), 'NOC-1 · verificación') from unnest(array[A, B]) u;
    delete from public.intentos_dinero where jugador_id in (A, B);
    perform set_config('request.jwt.claims', json_build_object('sub', A)::text, true);
    s := public.crear_sala('privada', 2::smallint, 100);
    perform set_config('request.jwt.claims', json_build_object('sub', B)::text, true);
    perform public.unirse_sala(null, s.id);
    perform set_config('request.jwt.claims', json_build_object('sub', A)::text, true);
    perform public.jugar_ya(s.id);
    perform set_config('request.jwt.claims', '', true);
    j := public.crear_partida(s.id, '{"version":0,"motor":{"handCount":1}}'::jsonb, null,
                              jsonb_build_object(A::text, 0, B::text, 1), VISTAS);
    perform public.interruptor_puntos_humanos(true);

    -- ── D4 · leer_partida.noche_min ─────────────────────────────────────
    select x.noche_min into m1 from public.leer_partida(s.id) x;               -- apagada, sin forzar
    update public.ajustes_noche set forzada_hasta = now() + interval '1 hour' where id;
    select x.noche_min into m2 from public.leer_partida(s.id) x;               -- forzada, sin probadores
    update public.ajustes_noche set probadores = array[A] where id;
    select x.noche_min into m3 from public.leer_partida(s.id) x;               -- forzada, sólo A
    update public.ajustes_noche set probadores = array[A, B], min_sentados = 3 where id;
    select x.noche_min into m4 from public.leer_partida(s.id) x;               -- forzada, los dos, mínimo 3
    update public.ajustes_noche set min_sentados = 2 where id;
    f := f || pg_temp.noc1d_fila(4, 'D4 · noche_min: nulo apagada, nulo forzada sin probadores o con uno solo; el mínimo con los dos probadores',
              m1 is null and m2 is null and m3 is null and m4 = 3,
              format('apagada=%s · forzada sin probadores=%s · sólo A=%s · A y B con mínimo 3=%s',
                     coalesce(m1::text, 'nulo'), coalesce(m2::text, 'nulo'), coalesce(m3::text, 'nulo'), coalesce(m4::text, 'nulo')));

    -- ── D5 · una mano de Noche: base + extra dos veces ──────────────────
    j := public.guardar_jugada(s.id, 0, '{"version":1,"motor":{"handCount":1}}'::jsonb, null, VISTAS, false,
           '[{"tipo":"mano_cerrada","mano":1,"ganador":0,"sentados":2,"ajilei":51,"pilas":[2000,1000],"noche":true}]'::jsonb);
    select l.puntos_base, l.extra, l.noche into lp from public.libro_puntos l where l.origen = 'humanos' and l.mesa_id = s.id and l.mano = 1;
    select t.puntos into n1 from public.puntos_totales t where t.jugador_id = A;
    f := f || pg_temp.noc1d_fila(5, 'D5 · mano 1 de Noche en la mesa de 2 con AJILEI 51: base 5, extra 1, noche 6; el total de A sube 12',
              j ->> 'ok' = 'true' and lp.puntos_base = 5 and lp.extra = 1 and lp.noche = 6 and n1 = 12,
              format('%s · base=%s extra=%s noche=%s · total A=%s', j ->> 'ok', lp.puntos_base, lp.extra, lp.noche, n1));

    -- ── D6 · la misma mano otra vez, ahora sin Noche: una sola línea ────
    j := public.guardar_jugada(s.id, 1, '{"version":2,"motor":{"handCount":1}}'::jsonb, null, VISTAS, false,
           '[{"tipo":"mano_cerrada","mano":1,"ganador":0,"sentados":2,"ajilei":51,"pilas":[2000,1000],"noche":false}]'::jsonb);
    select count(*), max(l.noche) into n1, n2 from public.libro_puntos l where l.origen = 'humanos' and l.mesa_id = s.id and l.mano = 1;
    select t.puntos into n3 from public.puntos_totales t where t.jugador_id = A;
    f := f || pg_temp.noc1d_fila(6, 'D6 · mano 1 repetida con noche = false: sigue UNA línea, con su noche 6, y el total no se mueve',
              j ->> 'ok' = 'true' and n1 = 1 and n2 = 6 and n3 = 12,
              format('%s · líneas=%s · noche=%s · total A=%s', j ->> 'ok', n1, n2, n3));

    -- ── D7 · sin la clave (la función de antes del deploy) o mal formada: 0, y la mano se guarda
    j := public.guardar_jugada(s.id, 2, '{"version":3,"motor":{"handCount":2}}'::jsonb, null, VISTAS, false,
           '[{"tipo":"mano_cerrada","mano":2,"ganador":1,"sentados":2,"ajilei":0,"pilas":[1500,1500]}]'::jsonb);
    t1 := j ->> 'ok';
    j := public.guardar_jugada(s.id, 3, '{"version":4,"motor":{"handCount":3}}'::jsonb, null, VISTAS, false,
           '[{"tipo":"mano_cerrada","mano":3,"ganador":1,"sentados":2,"ajilei":0,"pilas":[1000,2000],"noche":"x"}]'::jsonb);
    t2 := j ->> 'ok';
    select string_agg(l.mano || ':' || l.noche, ' ' order by l.mano) into t3
      from public.libro_puntos l where l.origen = 'humanos' and l.mesa_id = s.id and l.mano in (2, 3);
    f := f || pg_temp.noc1d_fila(7, 'D7 · mano_cerrada sin noche, o con noche = "x": las dos se guardan y anotan noche 0',
              t1 = 'true' and t2 = 'true' and t3 = '2:0 3:0',
              format('sin clave → %s · "x" → %s · líneas %s', t1, t2, coalesce(t3, '(ninguna)')));

    -- ── D8 · el rastro de los mandos ────────────────────────────────────
    update public.ajustes_noche set probadores = '{}' where id;
    select count(*) into n1 from public.noche_cambios;
    t1 := public.noche_probadores(array[B, A, A]);
    t1 := t1 || ' · ' || public.noche_probadores(array[A, B]);
    t2 := public.noche_min_sentados(3::smallint);
    t3 := public.noche_horario(7::smallint, '10:00', '12:30');
    select count(*) into n2 from public.noche_cambios;
    select x.antes, x.despues into c from public.noche_cambios x where x.campo = 'probadores' order by x.id desc limit 1;
    ok1 := c.antes = '[]'::jsonb and c.despues = to_jsonb(array(select u from unnest(array[A, B]) u order by u));
    select x.antes, x.despues into c from public.noche_cambios x where x.campo = 'horario' order by x.id desc limit 1;
    ok2 := c.antes = jsonb_build_object('dia', 6, 'desde', '16:00:00', 'hasta', '20:00:00')
       and c.despues = jsonb_build_object('dia', 7, 'desde', '10:00:00', 'hasta', '12:30:00');
    f := f || pg_temp.noc1d_fila(8, 'D8 · probadores (sin repetidos, en orden), mínimo y horario: cada cambio deja su línea con antes y después',
              t1 = 'probadores: 2 · sin_cambio' and t2 = 'cambiado' and t3 = 'cambiado' and n2 - n1 = 3 and ok1 and ok2
              and (select x.despues from public.noche_cambios x where x.campo = 'min_sentados' order by x.id desc limit 1) = '3'::jsonb,
              format('probadores → %s · mínimo → %s · horario → %s · líneas +%s · probadores antes/después=%s · horario antes/después=%s',
                     t1, t2, t3, n2 - n1, ok1, ok2));

    -- ── D9 · encendida y dentro del horario: noche_min sin probadores y la franja para cualquiera
    update public.ajustes_noche set forzada_hasta = null, probadores = '{}', min_sentados = 2 where id;
    pared := now() at time zone 'America/Chicago';
    if pared::time >= time '04:00' then
      perform public.noche_horario(extract(isodow from pared)::smallint, '04:00', '24:00');
      perform public.noche_interruptor(true);
      select x.noche_min into m1 from public.leer_partida(s.id) x;
      perform set_config('request.jwt.claims', json_build_object('sub', L)::text, true);
      select * into c from public.noche_estado();
      perform set_config('request.jwt.claims', '', true);
      f := f || pg_temp.noc1d_fila(9, 'D9 · encendida con la ventana de hoy: noche_min = 2 sin probadores y noche_estado activa para L hasta la medianoche',
                m1 = 2 and c.activa and c.hasta = (pared::date + 1)::timestamp at time zone 'America/Chicago',
                format('noche_min=%s · activa=%s · hasta=%s', coalesce(m1::text, 'nulo'), c.activa, c.hasta at time zone 'UTC'));
    else
      f := f || pg_temp.noc1d_fila(9, 'D9 · encendida con la ventana de hoy (no fabricable antes de las 04:00 de Chicago)',
                true, 'sin probar: son las ' || pared::time || ' en Chicago y el horario no admite desde < 04:00');
    end if;

    perform set_config('request.jwt.claims', '', true);
    raise exception 'noc1d_deshacer';
  exception when others then
    if sqlerrm <> 'noc1d_deshacer' then
      f := f || pg_temp.noc1d_fila(999, 'X · el guion se detuvo', false, sqlstate || ' · ' || sqlerrm);
    end if;
  end;

  return query select (x ->> 'o')::integer, x ->> 'c', x ->> 'r', x ->> 'd' from jsonb_array_elements(f) x;
end
$fn$;

select prueba, resultado, detalle
  from pg_temp.noc1d_verificar()
 order by orden;

rollback;
