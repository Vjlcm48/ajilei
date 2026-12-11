-- ═══════════════════════════════════════════════════════════════════════════
-- AJILEI · RNK-2 · Tanda 1 — «Esta semana» con datos fabricados (banco en memoria)
-- ═══════════════════════════════════════════════════════════════════════════
-- Ficha AJILEI_RNK-2_T1_v1.0.md §1 A.1.6. Migración que verifica:
-- supabase/migrations/20261128150000_rnk2_semana.sql.
--
-- NO SE PEGA EN EL SQL EDITOR. El guion de Victor es `rnk2_verificacion.sql`,
-- que no escribe nada (ficha §1 A.1.5). Éste lo corre SÓLO `npm run guiones`,
-- en un banco en memoria donde la semana está vacía, para probar con cifras
-- exactas lo que el de Victor no puede fabricar: el neto por mesa, lo que no
-- cuenta, los dos desempates, el corte de 100 y la semana pasada. Las cifras
-- exactas suponen que sólo están las cuentas fabricadas: en la base real no
-- valen (y por eso no se corre allí).
--
-- NO DEJA RASTRO, como los de ECO-1: `begin;` … `rollback;`, y una función en
-- `pg_temp` que lo deshace lanzando `rnk2d_deshacer`.
--
-- EL RELOJ. Todo es una transacción y `now()` no se mueve, así que las líneas
-- se escriben con `creado_en` explícito, contado desde el `desde` de la semana
-- en curso (`d`) y de la pasada (`dp`). El guion corre a cualquier hora salvo
-- en los primeros ~20 minutos de la semana (las líneas irían al futuro, que la
-- ventana igual cuenta: no rompe nada, pero se dice).
--
-- LAS CUENTAS (todas se deshacen):
--   Maestros  M1..M5 (rnk2_mN_verif) y 101 del corte (rnk2c_001 … rnk2c_101)
--   Fortunas  F1..F6 (rnk2_fN_verif)
-- Cada cuenta nace con su bono de bienvenida (el disparador de profiles), en
-- `now()`, dentro de la semana en curso. Hasta POST-1 no contaba; desde POST-1
-- (decisión D-2 del 10-dic, `20261210230000_post1_semana.sql`) SÍ cuenta, así
-- que en Fortunas tienen fila TODAS las cuentas del banco (las 4 de antes de
-- ECO-1, las 11 y las 101 del corte), cada una con al menos 2.500. D6 y D7 se
-- tradujeron a eso: las cifras de las F suben 2.500, F4 deja de estar «sin
-- fila» y el total se cuenta aparte (las bienvenidas de la semana). Como la
-- bienvenida llega en `now()`, después de todas las líneas fabricadas, F1 y F2
-- empatan también en la hora y los separa el nombre; el desempate por llegada
-- lo sigue midiendo D1 en Maestros.
-- ═══════════════════════════════════════════════════════════════════════════

begin;

create function pg_temp.rnk2d_verificar()
returns table (orden integer, prueba text, resultado text, detalle text)
language plpgsql
as $fn$
declare
  M1 constant uuid := 'f2b00000-0000-4000-8000-0000000000a1';
  M2 constant uuid := 'f2b00000-0000-4000-8000-0000000000a2';
  M3 constant uuid := 'f2b00000-0000-4000-8000-0000000000a3';
  M4 constant uuid := 'f2b00000-0000-4000-8000-0000000000a4';
  M5 constant uuid := 'f2b00000-0000-4000-8000-0000000000a5';
  F1 constant uuid := 'f2b00000-0000-4000-8000-0000000000b1';
  F2 constant uuid := 'f2b00000-0000-4000-8000-0000000000b2';
  F3 constant uuid := 'f2b00000-0000-4000-8000-0000000000b3';
  F4 constant uuid := 'f2b00000-0000-4000-8000-0000000000b4';
  F5 constant uuid := 'f2b00000-0000-4000-8000-0000000000b5';
  F6 constant uuid := 'f2b00000-0000-4000-8000-0000000000b6';

  v_o integer[] := '{}';
  v_p text[]    := '{}';
  v_r text[]    := '{}';
  v_d text[]    := '{}';

  d  timestamptz;  -- desde de la semana en curso
  h  timestamptz;  -- hasta
  dp timestamptz;  -- desde de la semana pasada
  s  interval := interval '1 second';
  a1 text[]; a2 text[];
  n1 bigint; n2 bigint; n3 bigint;
  t1 text;
  mi record; mi2 record;
begin
  begin
    select x.desde, x.hasta into d, h from public.semana_chicago(now()) x;
    select x.desde into dp from public.semana_chicago(now(), 1::smallint) x;

    -- ── las cuentas ──────────────────────────────────────────────────────
    insert into auth.users (id, instance_id, aud, role, email, encrypted_password,
                            created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
    select u.id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
           'rnk2.verif.' || u.n || '@example.com', '', now(), now(), '{}', '{}'
      from (values (M1, 'm1'), (M2, 'm2'), (M3, 'm3'), (M4, 'm4'), (M5, 'm5'),
                   (F1, 'f1'), (F2, 'f2'), (F3, 'f3'), (F4, 'f4'), (F5, 'f5'), (F6, 'f6')) as u(id, n);
    insert into public.profiles (id, username)
    values (M1, 'rnk2_m1_verif'), (M2, 'rnk2_m2_verif'), (M3, 'rnk2_m3_verif'), (M4, 'rnk2_m4_verif'),
           (M5, 'rnk2_m5_verif'), (F1, 'rnk2_f1_verif'), (F2, 'rnk2_f2_verif'), (F3, 'rnk2_f3_verif'),
           (F4, 'rnk2_f4_verif'), (F5, 'rnk2_f5_verif'), (F6, 'rnk2_f6_verif');

    insert into auth.users (id, instance_id, aud, role, email, encrypted_password,
                            created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
    select ('f2c00000-0000-4000-8000-' || lpad(i::text, 12, '0'))::uuid, '00000000-0000-0000-0000-000000000000',
           'authenticated', 'authenticated', 'rnk2.corte.' || i || '@example.com', '', now(), now(), '{}', '{}'
      from generate_series(1, 101) i;
    insert into public.profiles (id, username)
    select ('f2c00000-0000-4000-8000-' || lpad(i::text, 12, '0'))::uuid, 'rnk2c_' || lpad(i::text, 3, '0')
      from generate_series(1, 101) i;

    -- ── Maestros: el libro ───────────────────────────────────────────────
    -- M1: una de humanos en mesa de 5 con AJILEI 52 (8 + 2) y una de pro (3) = 13, la última en d+20s.
    -- M2: 13 con la última en d+15s. M3: 13 con la última también en d+15s → decide el nombre.
    -- M4: 1 en d EXACTO (cuenta), 3 en d−1s (semana pasada) y 3 en h EXACTO (la siguiente).
    -- M5: 3 sólo la semana pasada.
    insert into public.libro_puntos (jugador_id, creado_en, origen, nivel, sentados, puntos_base, ajilei, extra, mesa_id, mano)
    values (M1, d + 10 * s, 'humanos', null,      5, 8, 52, 2, md5('rnk2-m1-a')::uuid, 1),
           (M1, d + 20 * s, 'ias',     'pro',     3, 3, 0,  0, md5('rnk2-m1-b')::uuid, 1),
           (M2, d + 5 * s,  'ias',     'avanzado', 2, 2, 0, 0, md5('rnk2-m2-a')::uuid, 1),
           (M2, d + 15 * s, 'humanos', null,      4, 7, 51, 1, md5('rnk2-m2-b')::uuid, 1),
           (M2, d + 12 * s, 'ias',     'pro',     2, 3, 0,  0, md5('rnk2-m2-c')::uuid, 1),
           (M3, d + 15 * s, 'humanos', null,      5, 8, 0,  0, md5('rnk2-m3-a')::uuid, 1),
           (M3, d + 6 * s,  'humanos', null,      2, 5, 0,  0, md5('rnk2-m3-b')::uuid, 1),
           (M4, d,          'ias',     'basico',  2, 1, 0,  0, md5('rnk2-m4-a')::uuid, 1),
           (M4, d - s,      'ias',     'pro',     2, 3, 0,  0, md5('rnk2-m4-b')::uuid, 1),
           (M4, h,          'ias',     'pro',     2, 3, 0,  0, md5('rnk2-m4-c')::uuid, 1),
           (M5, dp + 100 * s, 'ias',   'pro',     2, 3, 0,  0, md5('rnk2-m5-a')::uuid, 1);
    -- El corte: 101 jugadores con 1 punto, en d+1001s … d+1101s (todos después de M4).
    insert into public.libro_puntos (jugador_id, creado_en, origen, nivel, sentados, puntos_base, ajilei, extra, mesa_id, mano)
    select ('f2c00000-0000-4000-8000-' || lpad(i::text, 12, '0'))::uuid, d + (1000 + i) * s,
           'ias', 'basico', 2, 1, 0, 0, md5('rnk2-corte-' || i)::uuid, 1
      from generate_series(1, 101) i;

    -- ── Fortunas: el libro de dinero ─────────────────────────────────────
    -- F1: mesa IA con la entrada la semana PASADA (−1000), recarga (−500), una
    --     «Mano actual» de pago con la misma referencia (−50, no es de la mesa),
    --     cobro +2300 en d+200s → neto 800. Un video +500 en d+300s → 1300.
    --     Un ajuste del administrador +5000 (no cuenta).
    -- F2: sala PvP: garantía −2000, recarga −1000, liberación «…:salida» +4300
    --     en d+400s → 1300: empata con F1 y queda DETRÁS (llegó después).
    -- F3: mesa con pérdida (−1000 / +400 → nada), mesa con lo puesto de vuelta
    --     (−1000 −1000 / +2000 → nada), la sala de espera devuelta (no es
    --     cierre) y una constancia +100 → 100.
    -- F4: sólo gastos (compra, consulta) y la bienvenida → SIN fila.
    -- F5: mesa cerrada la semana pasada (−1000 / +3000 → 2000 allí) y un premio
    --     de la guiada +700 esta semana → 700.
    -- F6: dos mesas en la semana, una con abandono +500 de neto y otra con
    --     pérdida (no resta) → 500.
    insert into public.movimientos (jugador_id, tipo, monto, saldo_tras, ref_tipo, ref_id, clave_idem, motivo, creado_en)
    values (F1, 'entrada_ia',     -1000, 100000, 'mesa_ia', 'rnk2-f1', 'rnk2v:f1:1', null, d - 3600 * s),
           (F1, 'recarga_ia',      -500, 100000, 'mesa_ia', 'rnk2-f1', 'rnk2v:f1:2', null, d + 100 * s),
           (F1, 'consulta',         -50, 100000, 'mesa_ia', 'rnk2-f1', 'rnk2v:f1:3', null, d + 150 * s),
           (F1, 'salida_ia',       2300, 100000, 'mesa_ia', 'rnk2-f1', 'rnk2v:f1:4', null, d + 200 * s),
           (F1, 'video',            500, 100000, 'boleto_video', 'b1', 'rnk2v:f1:5', null, d + 300 * s),
           (F1, 'ajuste_admin',    5000, 100000, 'admin', null, 'rnk2v:f1:6', 'prueba rnk2', d + 50 * s),
           (F2, 'garantia_pvp',   -2000, 100000, 'sala', 'rnk2-f2', 'rnk2v:f2:1', null, d + 10 * s),
           (F2, 'recarga_pvp',    -1000, 100000, 'sala', 'rnk2-f2', 'rnk2v:f2:2', null, d + 20 * s),
           (F2, 'liberacion_pvp',  4300, 100000, 'sala', 'rnk2-f2', 'liberacion_pvp:rnk2-f2:x:salida', null, d + 400 * s),
           (F3, 'entrada_ia',     -1000, 100000, 'mesa_ia', 'rnk2-f3a', 'rnk2v:f3:1', null, d + 30 * s),
           (F3, 'salida_ia',        400, 100000, 'mesa_ia', 'rnk2-f3a', 'rnk2v:f3:2', null, d + 40 * s),
           (F3, 'entrada_ia',     -1000, 100000, 'mesa_ia', 'rnk2-f3b', 'rnk2v:f3:3', null, d + 50 * s),
           (F3, 'recarga_ia',     -1000, 100000, 'mesa_ia', 'rnk2-f3b', 'rnk2v:f3:4', null, d + 60 * s),
           (F3, 'salida_ia',       2000, 100000, 'mesa_ia', 'rnk2-f3b', 'rnk2v:f3:5', null, d + 70 * s),
           (F3, 'garantia_pvp',   -2000, 100000, 'sala', 'rnk2-f3c', 'rnk2v:f3:6', null, d + 80 * s),
           (F3, 'liberacion_pvp',  2000, 100000, 'sala', 'rnk2-f3c', 'liberacion_pvp:rnk2-f3c:x:devolucion:1', null, d + 90 * s),
           (F3, 'constancia',       100, 100000, 'constancia', 'dia', 'rnk2v:f3:7', null, d + 500 * s),
           (F4, 'compra',          -300, 100000, 'inventario', 'tapete', 'rnk2v:f4:1', null, d + 10 * s),
           (F4, 'consulta',         -50, 100000, 'mesa_ia', 'rnk2-f4', 'rnk2v:f4:2', null, d + 20 * s),
           (F5, 'entrada_ia',     -1000, 100000, 'mesa_ia', 'rnk2-f5', 'rnk2v:f5:1', null, dp + 10 * s),
           (F5, 'salida_ia',       3000, 100000, 'mesa_ia', 'rnk2-f5', 'rnk2v:f5:2', null, dp + 20 * s),
           (F5, 'premio_guiada',    700, 100000, 'premios_guiada', 'huella', 'rnk2v:f5:3', null, d + 600 * s),
           (F6, 'entrada_ia',      -500, 100000, 'mesa_ia', 'rnk2-f6a', 'rnk2v:f6:1', null, d + 650 * s),
           (F6, 'abandono_ia',     1000, 100000, 'mesa_ia', 'rnk2-f6a', 'rnk2v:f6:2', null, d + 700 * s),
           (F6, 'entrada_ia',     -1000, 100000, 'mesa_ia', 'rnk2-f6b', 'rnk2v:f6:3', null, d + 710 * s),
           (F6, 'salida_ia',        100, 100000, 'mesa_ia', 'rnk2-f6b', 'rnk2v:f6:4', null, d + 720 * s);

    -- ═══ las pruebas ══════════════════════════════════════════════════════
    perform set_config('request.jwt.claims', json_build_object('sub', M1)::text, true);

    -- ── D1 · Maestros: cifra, luego quién llegó antes, luego el nombre ───
    select array_agg(format('%s|%s|%s|%s', x.puesto, x.username, x.cifra, case when x.es_tu then 'yo' else '-' end) order by x.puesto) into a1
      from public.ranking_semana_top('maestros') x where x.puesto <= 4;
    a2 := array['1|rnk2_m2_verif|13|-', '2|rnk2_m3_verif|13|-', '3|rnk2_m1_verif|13|yo', '4|rnk2_m4_verif|1|-'];
    v_o := v_o || 1; v_p := v_p || 'D1 · Maestros: 13·13·13·1; empate por llegada (M2, M1) y, con la misma hora, por nombre (M2, M3)'::text;
    v_r := v_r || case when a1 = a2 then 'PASA' else 'FALLA' end;
    v_d := v_d || array_to_string(a1, ' · ');

    -- ── D2 · los bordes de la ventana ────────────────────────────────────
    select count(*) filter (where x.username = 'rnk2_m5_verif'), max(x.cifra) filter (where x.username = 'rnk2_m4_verif')
      into n1, n2 from public.ranking_semana_top('maestros') x;
    v_o := v_o || 2; v_p := v_p || 'D2 · Maestros: la línea en desde cuenta; la de desde−1s y la de hasta no; M5 (sólo la pasada) no sale'::text;
    v_r := v_r || case when n1 = 0 and n2 = 1 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('M4=%s (esperado 1) · M5 en el top=%s', n2, n1);

    -- ── D3 · el corte: 100 filas exactas ─────────────────────────────────
    select count(*), max(x.puesto), max(x.username) filter (where x.puesto = 100),
           count(*) filter (where x.username in ('rnk2c_097', 'rnk2c_101'))
      into n1, n2, t1, n3
      from public.ranking_semana_top('maestros') x;
    v_o := v_o || 3; v_p := v_p || 'D3 · el top semanal corta en 100 filas exactas (105 con fila): la 100 es rnk2c_096'::text;
    v_r := v_r || case when n1 = 100 and n2 = 100 and t1 = 'rnk2c_096' and n3 = 0 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('filas=%s · último puesto=%s · el 100=%s · 097 y 101 en el top=%s', n1, n2, t1, n3);

    -- ── D4 · «Tu posición» fuera del top ─────────────────────────────────
    perform set_config('request.jwt.claims', json_build_object('sub', 'f2c00000-0000-4000-8000-000000000101'::uuid)::text, true);
    select * into mi from public.ranking_semana_mio('maestros');
    perform set_config('request.jwt.claims', json_build_object('sub', 'f2c00000-0000-4000-8000-000000000097'::uuid)::text, true);
    select * into mi2 from public.ranking_semana_mio('maestros');
    select count(*) filter (where x.es_tu) into n1 from public.ranking_semana_top('maestros') x;
    v_o := v_o || 4; v_p := v_p || 'D4 · fuera del top: rnk2c_101 puesto 105 de 105 (franja 100), rnk2c_097 puesto 101; ninguno con es_tu en el top'::text;
    v_r := v_r || case when mi.puesto = 105 and mi.total = 105 and mi.franja = 100 and mi.cifra = 1
                        and mi2.puesto = 101 and mi2.total = 105 and mi2.franja = public.ranking_franja(101, 105) and n1 = 0
                       then 'PASA' else 'FALLA' end;
    v_d := v_d || format('101 → %s/%s franja %s cifra %s · 097 → %s/%s franja %s · es_tu=%s',
                         mi.puesto, mi.total, mi.franja, mi.cifra, mi2.puesto, mi2.total, mi2.franja, n1);

    -- ── D5 · «Tu posición» dentro del top, con su ventana ────────────────
    perform set_config('request.jwt.claims', json_build_object('sub', M1)::text, true);
    select count(*) into n1 from public.ranking_semana_mio('maestros');
    select * into mi from public.ranking_semana_mio('maestros');
    v_o := v_o || 5; v_p := v_p || 'D5 · M1: una fila, puesto 3 de 105, franja 5, cifra 13, desde y hasta de la semana'::text;
    v_r := v_r || case when n1 = 1 and mi.puesto = 3 and mi.total = 105 and mi.franja = 5 and mi.cifra = 13
                        and mi.desde = d and mi.hasta = h then 'PASA' else 'FALLA' end;
    v_d := v_d || format('filas=%s · %s/%s · franja %s · cifra %s · ventana=%s', n1, mi.puesto, mi.total, mi.franja, mi.cifra,
                         mi.desde = d and mi.hasta = h);

    -- ── D6 · Fortunas: «entró en bruto» ──────────────────────────────────
    -- Desde POST-1, cada F lleva además su bienvenida (+2.500): F1 1300+2500,
    -- F2 1300+2500, F5 700+2500, F6 500+2500, F3 100+2500. Debajo, a 2.500
    -- justos, sólo las cuentas que no tienen más que la bienvenida (F4 y todas
    -- las demás del banco): ninguna otra cifra.
    select array_agg(format('%s|%s|%s', x.puesto, x.username, x.cifra) order by x.puesto) filter (where x.puesto <= 5),
           count(*) filter (where x.puesto > 5 and x.cifra <> public.bono_bienvenida_hc())
      into a1, n1
      from public.ranking_semana_top('fortunas') x;
    a2 := array['1|rnk2_f1_verif|3800', '2|rnk2_f2_verif|3800', '3|rnk2_f5_verif|3200', '4|rnk2_f6_verif|3000', '5|rnk2_f3_verif|2600'];
    v_o := v_o || 6; v_p := v_p || 'D6 · Fortunas: neto + por mesa, sueltos y la bienvenida (POST-1); sin ajuste, consulta, compra ni devolución; F1 y F2 empatan y los separa el nombre; debajo, sólo la bienvenida'::text;
    v_r := v_r || case when a1 = a2 and n1 = 0 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('%s · por debajo del 5.º con otra cifra que la bienvenida=%s', array_to_string(a1, ' · '), n1);

    -- ── D7 · Fortunas: «Tu posición» de F2 y de F4 ───────────────────────
    -- El total, contado aparte: las cuentas con su bienvenida en la semana (en
    -- el banco, todas las que tienen fila).
    select count(distinct m.jugador_id) into n2 from public.movimientos m
     where m.tipo = 'bono_bienvenida' and m.creado_en >= d and m.creado_en < h;
    perform set_config('request.jwt.claims', json_build_object('sub', F2)::text, true);
    select * into mi from public.ranking_semana_mio('fortunas');
    perform set_config('request.jwt.claims', json_build_object('sub', F4)::text, true);
    select count(*) into n1 from public.ranking_semana_mio('fortunas');
    select * into mi2 from public.ranking_semana_mio('fortunas');
    v_o := v_o || 7; v_p := v_p || 'D7 · Fortunas: F2 puesto 2 de todas las cuentas con bienvenida esta semana; F4 (gastos y la bienvenida) UNA fila con 2.500, detrás de las cinco que ganaron, y la ventana'::text;
    v_r := v_r || case when mi.puesto = 2 and mi.total = n2 and mi.franja = public.ranking_franja(2, n2::integer) and mi.cifra = 3800
                        and n1 = 1 and mi2.puesto > 5 and mi2.total = n2 and mi2.cifra = 2500
                        and mi2.desde = d and mi2.hasta = h then 'PASA' else 'FALLA' end;
    v_d := v_d || format('con bienvenida esta semana=%s · F2 → %s/%s franja %s cifra %s · F4 → filas=%s puesto=%s/%s cifra %s ventana=%s',
                         n2, mi.puesto, mi.total, mi.franja, mi.cifra, n1, coalesce(mi2.puesto::text, 'nulo'),
                         coalesce(mi2.total::text, 'nulo'), coalesce(mi2.cifra::text, 'nulo'),
                         mi2.desde = d and mi2.hasta = h);

    -- ── D8 · la semana pasada (p_atras = 1) ──────────────────────────────
    select array_agg(format('%s|%s|%s', x.puesto, x.username, x.cifra) order by x.puesto) into a1
      from public.ranking_semana_top('maestros', 1::smallint) x;
    select array_agg(format('%s|%s|%s', x.puesto, x.username, x.cifra) order by x.puesto) into a2
      from public.ranking_semana_top('fortunas', 1::smallint) x;
    perform set_config('request.jwt.claims', json_build_object('sub', F5)::text, true);
    select * into mi from public.ranking_semana_mio('fortunas', 1::smallint);
    v_o := v_o || 8; v_p := v_p || 'D8 · p_atras = 1: Maestros M5 3 y M4 3 (M5 llegó antes); Fortunas sólo F5 con 2000, puesto 1 de 1'::text;
    v_r := v_r || case when a1 = array['1|rnk2_m5_verif|3', '2|rnk2_m4_verif|3']
                        and a2 = array['1|rnk2_f5_verif|2000']
                        and mi.puesto = 1 and mi.total = 1 and mi.franja = 100 and mi.hasta = d and mi.desde = dp
                       then 'PASA' else 'FALLA' end;
    v_d := v_d || format('maestros: %s · fortunas: %s · F5 %s/%s franja %s · ventana pegada=%s',
                         array_to_string(a1, ' · '), array_to_string(a2, ' · '), mi.puesto, mi.total, mi.franja,
                         mi.hasta = d and mi.desde = dp);

    -- ── D9 · «De siempre» no se movió ────────────────────────────────────
    -- Las RPC de hoy siguen leyendo sus totales: M4 tiene 7 puntos de siempre
    -- (1 + 3 + 3) aunque esta semana tenga 1.
    perform set_config('request.jwt.claims', json_build_object('sub', M4)::text, true);
    select m.cifra into n1 from public.ranking_mio('maestros') m;
    select m.cifra into n2 from public.ranking_semana_mio('maestros') m;
    v_o := v_o || 9; v_p := v_p || 'D9 · M4: ranking_mio de siempre = 7 y ranking_semana_mio = 1'::text;
    v_r := v_r || case when n1 = 7 and n2 = 1 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('de siempre=%s · semana=%s', n1, n2);

    perform set_config('request.jwt.claims', '', true);
    raise exception 'rnk2d_deshacer';
  exception when others then
    if sqlerrm <> 'rnk2d_deshacer' then
      v_o := v_o || 999; v_p := v_p || 'X · el guion se detuvo'::text;
      v_r := v_r || 'FALLA'::text;
      v_d := v_d || (sqlstate || ' · ' || sqlerrm);
    end if;
  end;

  return query select * from unnest(v_o, v_p, v_r, v_d);
end
$fn$;

select prueba, resultado, detalle
  from pg_temp.rnk2d_verificar()
 order by orden;

rollback;
