-- ═══════════════════════════════════════════════════════════════════════════
-- AJILEI · RNK-2 · Tanda 1 — «Esta semana» en los dos rankings
-- ═══════════════════════════════════════════════════════════════════════════
-- Rector: AJILEI_RNK-2_T1_v1.0.md §0 y §1. Normativo: docs/AJILEI_Rankings_v1.3.md
-- (§4 el período, §5 quién entra, §8.1 las RPC). Hechos:
-- docs/reportes/AJILEI_RNK-2_Fase0_Informe_v1.0.md §B (cómo se asienta una
-- mesa), §C.3 (la semana en SQL) y §G (las consultas que estas RPC repiten).
--
-- Va SOBRE el libro de puntos de RNK-1a (`libro_puntos`), el libro de dinero
-- de ECO-1a (`movimientos`) y el lugar de CFG-1b (`profiles.pais/estado`). Es
-- ADITIVA: no toca `ranking_top`, `ranking_mio`, `mini_perfil` ni
-- `puntos_totales`, y el cliente publicado no llama a nada de aquí, así que
-- entre el `db push` y el push del código no hay ventana.
--
-- ── LO QUE ESTE ARCHIVO PONE EN LA BASE ───────────────────────────────────
--   · `semana_chicago`      [desde, hasta) de la semana de Chicago de un
--                           instante, con `p_atras` semanas hacia atrás. Interna.
--   · `semana_maestros`     Σ puntos de cada jugador en una ventana. Interna.
--   · `semana_fortunas`     «entró en bruto» de cada jugador en una ventana: la
--                           ÚNICA lista de tipos de movimiento que cuentan.
--                           Interna.
--   · `semana_puestos`      el orden de la semana (cifra → quién llegó antes →
--                           nombre), UNO para el top y para «Tu posición».
--                           Interna.
--   · `ranking_semana_top`  las 100 primeras filas de la semana, con EXACTAMENTE
--                           las columnas de `ranking_top`.
--   · `ranking_semana_mio`  SIEMPRE una fila con la ventana (`desde`, `hasta`)
--                           y, si el jugador tiene fila, su puesto.
--   · dos índices: `libro_puntos (creado_en)` y `movimientos (creado_en)` de
--     los tipos que abren una línea de la semana.
--
-- ── LA DOCTRINA, QUE AQUÍ SIGUE ───────────────────────────────────────────
-- 1. El cliente no lee tablas: sólo las dos RPC, sólo `authenticated`.
-- 2. Todo cuelga de `auth.uid()`; ninguna RPC recibe ni devuelve un uuid.
-- 3. La semana la calcula el SERVIDOR: el cliente pinta el `hasta` que recibe
--    («Cierra en…») y nunca resta fechas para decidir qué entra (INV nueva).
-- 4. «No hay» = CERO FILAS (SAL-B1 A2), con UNA excepción escrita:
--    `ranking_semana_mio` devuelve una fila con el puesto nulo para que la
--    ventana llegue aunque el jugador no tenga fila esta semana. El cliente
--    decide «hay fila» por el CONTENIDO (`puesto` entero), no por el número de
--    filas. Sin sesión, con un ranking desconocido o con `p_atras` inválido:
--    cero filas, como las de hoy.
-- 5. Nada entra en Realtime: no hay tablas nuevas.
--
-- ── IDEMPOTENCIA DEL ARCHIVO ──────────────────────────────────────────────
-- `create or replace` y `if not exists` en todo: se puede volver a pasar.
-- ═══════════════════════════════════════════════════════════════════════════


-- ── 1 · La semana de Chicago ───────────────────────────────────────────────
-- Lunes 00:00 a lunes 00:00 de Chicago, `[desde, hasta)`, en `timestamptz`.
--
-- POR QUÉ SOBRE LA HORA DE PARED. `p_ts at time zone 'America/Chicago'` da la
-- hora de pared de Chicago (`timestamp` sin zona); `date_trunc('week', …)` la
-- lleva al lunes 00:00 (ISO: la semana empieza en lunes), y las semanas hacia
-- atrás y el `+ 7 days` se restan y suman SOBRE ESA HORA DE PARED, antes de
-- volver a `timestamptz`. Sumar `interval '7 days'` a un `timestamptz` cuenta
-- 168 h en la zona de la sesión (UTC en Supabase) y fallaría las dos semanas del
-- año con cambio de hora:
--   · la del lunes 8 de marzo de 2027 dura 167 h (el domingo 14, 2:00 → 3:00);
--   · la del lunes 1 de noviembre de 2027 dura 169 h (el domingo 7).
-- Así `desde` y `hasta` caen siempre en la medianoche de Chicago y la base de
-- zonas pone el desfase (como `video_reinicio`, ECO-1g).
--
-- OJO, `date`: `date_trunc('week', una_fecha)` no existe con `date`; la fecha
-- se convertiría a `timestamptz` y se truncaría en la zona de la SESIÓN. Por
-- eso el argumento es `timestamptz` y la conversión va escrita.
--
-- `immutable`, como `dia_chicago` (ECO-1a, con su porqué): la zona va fija en
-- el cuerpo y `timezone(text, timestamptz)` es `immutable` en el catálogo.
create or replace function public.semana_chicago(p_ts timestamptz, p_atras smallint default 0)
returns table (desde timestamptz, hasta timestamptz)
language sql
immutable
set search_path = ''
as $fn$
  select (w.lunes)                       at time zone 'America/Chicago',
         (w.lunes + interval '7 days')   at time zone 'America/Chicago'
    from (select date_trunc('week', p_ts at time zone 'America/Chicago')
                 - make_interval(weeks => coalesce(p_atras, 0)::integer) as lunes) w
$fn$;


-- ── 2 · Los índices de la semana ───────────────────────────────────────────
-- Hasta hoy los dos libros sólo tenían índice por (jugador, fecha): servían
-- para «las líneas de un jugador», no para «todas las líneas de la semana»
-- (Fase 0, B.5 y G-4). Con decenas de jugadores no se nota; con miles, sí.
create index if not exists libro_puntos_creado_idx
  on public.libro_puntos (creado_en);

-- Sólo los tipos que ABREN una línea de la semana: los tres cierres de mesa y
-- los tres abonos sueltos (la lista de `semana_fortunas`, §4). El neto de cada
-- mesa se lee después por jugador, con `movimientos_jugador_creado_idx`.
-- Un tipo nuevo que cuente (PAS-1, GEN-1) entra en §4 Y AQUÍ: la migración que
-- lo estrena rehace este índice (`drop index` + `create index`).
create index if not exists movimientos_semana_idx
  on public.movimientos (creado_en)
  where tipo in ('salida_ia', 'abandono_ia', 'liberacion_pvp', 'constancia', 'video', 'premio_guiada');


-- ── 3 · Maestros de la semana ──────────────────────────────────────────────
-- Σ `puntos_base + extra` de las líneas del libro en la ventana, y la hora de
-- la última que contó (el desempate). Contra las IAS y contra humanos por
-- igual: el libro ya los mezcla en «De siempre». Toda línea vale ≥ 1 punto, así
-- que quien aparece aquí tiene ≥ 1 punto esta semana.
create or replace function public.semana_maestros(p_desde timestamptz, p_hasta timestamptz)
returns table (jugador_id uuid, cifra bigint, llego timestamptz)
language sql
stable
set search_path = ''
as $fn$
  select l.jugador_id, sum(l.puntos_base + l.extra)::bigint, max(l.creado_en)
    from public.libro_puntos l
   where l.creado_en >= p_desde and l.creado_en < p_hasta
   group by l.jugador_id
$fn$;


-- ── 4 · Fortunas de la semana: «entró en bruto» ────────────────────────────
-- Lo que el jugador SUMÓ en la ventana, sin restar lo perdido (normativo v1.3
-- §5). El libro no guarda el dinero mano a mano: cada mesa se asienta en
-- movimientos separados (Fase 0, B.3), así que el grano más fino que existe es
-- la PARTE POSITIVA DEL NETO DE CADA MESA.
--
--   · MESAS: las que tienen su CIERRE en la ventana. El neto suma TODOS los
--     movimientos de esa mesa, también los de antes de la ventana (una mesa que
--     cruza la medianoche del lunes cuenta entera en la semana en que se
--     cierra, como `ganancia_ia_hoy`). Si el neto es ≤ 0, la mesa no cuenta.
--   · SUELTOS: los abonos en la ventana, por su monto.
--
-- ══ LA LISTA DE TIPOS: AQUÍ, Y SÓLO AQUÍ (más el índice de §2) ══════════════
--   cierres  salida_ia · abandono_ia · liberacion_pvp con clave «…:salida»
--            (la devolución de la sala de espera, «…:devolucion:n», no cierra:
--            su neto es 0)
--   neto     entrada_ia · recarga_ia · salida_ia · abandono_ia ·
--            garantia_pvp · recarga_pvp · liberacion_pvp
--   sueltos  constancia · video · premio_guiada
--   NO cuentan: bono_bienvenida (saldo de arranque, decisión de Victor),
--            ajuste_admin (una corrección), consulta y compra (gastos),
--            resultado_pvp (nadie lo escribe).
--   El neto filtra POR TIPO, nunca por referencia: `consulta` lleva
--   `ref_tipo = 'mesa_ia'/'sala'` y no es parte de la mesa.
--   Un tipo futuro que cuente (packs de PAS-1, premio de invitación de GEN-1)
--   se añade a `sueltos` aquí y al predicado de `movimientos_semana_idx`.
-- ═══════════════════════════════════════════════════════════════════════════
create or replace function public.semana_fortunas(p_desde timestamptz, p_hasta timestamptz)
returns table (jugador_id uuid, cifra bigint, llego timestamptz)
language sql
stable
set search_path = ''
as $fn$
  with cierres as (
    select m.jugador_id, m.ref_tipo, m.ref_id, max(m.creado_en) as cerro
      from public.movimientos m
     where m.creado_en >= p_desde and m.creado_en < p_hasta
       and m.tipo in ('salida_ia', 'abandono_ia', 'liberacion_pvp')
       and (m.tipo <> 'liberacion_pvp' or m.clave_idem like '%:salida')
     group by m.jugador_id, m.ref_tipo, m.ref_id
  ),
  mesas as (
    select c.jugador_id, c.cerro, sum(m.monto) as neto
      from cierres c
      join public.movimientos m
        on m.jugador_id = c.jugador_id and m.ref_tipo = c.ref_tipo and m.ref_id = c.ref_id
       and m.tipo in ('entrada_ia', 'recarga_ia', 'salida_ia', 'abandono_ia',
                      'garantia_pvp', 'recarga_pvp', 'liberacion_pvp')
     group by c.jugador_id, c.ref_tipo, c.ref_id, c.cerro
  ),
  lineas as (
    select x.jugador_id, x.neto as monto, x.cerro as en
      from mesas x
     where x.neto > 0
    union all
    select m.jugador_id, m.monto, m.creado_en
      from public.movimientos m
     where m.creado_en >= p_desde and m.creado_en < p_hasta
       and m.tipo in ('constancia', 'video', 'premio_guiada')
       and m.monto > 0
  )
  select l.jugador_id, sum(l.monto)::bigint, max(l.en)
    from lineas l
   group by l.jugador_id
$fn$;


-- ── 5 · El orden de la semana ──────────────────────────────────────────────
-- UNO para el top y para «Tu posición», igual en las dos pestañas: cifra desc
-- → la última línea que contó (antes = más arriba) → `lower(username)`. Como el
-- Ajuste A de RNK-1a, el puesto es único. Entra quien tiene cifra > 0.
--   total = jugadores con fila en la semana (la base de la franja).
-- `p_ranking` desconocido → cero filas.
create or replace function public.semana_puestos(p_ranking text, p_desde timestamptz, p_hasta timestamptz)
returns table (jugador_id uuid, puesto integer, total integer, username text, cifra bigint, pais text, estado text)
language sql
stable
set search_path = ''
as $fn$
  select x.jugador_id,
         (row_number() over (order by x.cifra desc, x.llego, lower(p.username)))::integer,
         (count(*) over ())::integer,
         p.username, x.cifra, p.pais, p.estado
    from (select s.jugador_id, s.cifra, s.llego from public.semana_maestros(p_desde, p_hasta) s
           where p_ranking = 'maestros'
          union all
          select s.jugador_id, s.cifra, s.llego from public.semana_fortunas(p_desde, p_hasta) s
           where p_ranking = 'fortunas') x
    join public.profiles p on p.id = x.jugador_id
   where x.cifra > 0
$fn$;


-- ── 6 · ranking_semana_top ─────────────────────────────────────────────────
-- Las 100 primeras filas de la semana, con EXACTAMENTE las columnas de
-- `ranking_top` (vigente en CFG-1b): el cliente reutiliza `traducirFilaTop`.
-- 100 filas exactas: el puesto es único, así que el corte no parte empates.
-- `p_atras` = 1 es «la semana pasada»: existe en SQL, no en pantalla (§4 de la
-- v1.3). Ojo en el SQL Editor: `p_atras` es `smallint`, y un `1` suelto es
-- `integer` y no resuelve la función: hay que escribir `1::smallint`
-- (PostgREST convierte solo).
create or replace function public.ranking_semana_top(p_ranking text, p_atras smallint default 0)
returns table (puesto integer, username text, cifra bigint, es_tu boolean, pais text, estado text)
language plpgsql
stable
security definer
set search_path = ''
as $fn$
declare
  v_uid   uuid := auth.uid();
  v_desde timestamptz;
  v_hasta timestamptz;
begin
  if v_uid is null or p_atras is null or p_atras < 0 or coalesce(p_ranking, '') not in ('maestros', 'fortunas') then
    return;
  end if;

  select s.desde, s.hasta into v_desde, v_hasta from public.semana_chicago(now(), p_atras) s;

  return query
    select r.puesto, r.username, r.cifra, r.jugador_id = v_uid, r.pais, r.estado
      from public.semana_puestos(p_ranking, v_desde, v_hasta) r
     where r.puesto <= 100
     order by r.puesto;
end
$fn$;


-- ── 7 · ranking_semana_mio ─────────────────────────────────────────────────
-- SIEMPRE una fila (con sesión y argumentos válidos): `(puesto, total, franja,
-- cifra, desde, hasta)`. Sin fila esta semana, los cuatro primeros van nulos y
-- `desde`/`hasta` no: el cliente pinta «Cierra en…» con `hasta` aunque el
-- jugador no haya sumado nada (es la excepción escrita a la doctrina 4).
--   puesto = el de `semana_puestos`, el mismo orden que el top.
--   franja = `ranking_franja(puesto, total)`, como `ranking_mio`.
create or replace function public.ranking_semana_mio(p_ranking text, p_atras smallint default 0)
returns table (puesto integer, total integer, franja smallint, cifra bigint, desde timestamptz, hasta timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $fn$
declare
  v_uid   uuid := auth.uid();
  v_desde timestamptz;
  v_hasta timestamptz;
begin
  if v_uid is null or p_atras is null or p_atras < 0 or coalesce(p_ranking, '') not in ('maestros', 'fortunas') then
    return;
  end if;

  select s.desde, s.hasta into v_desde, v_hasta from public.semana_chicago(now(), p_atras) s;

  return query
    select r.puesto, r.total,
           case when r.puesto is null then null else public.ranking_franja(r.puesto, r.total) end,
           r.cifra, v_desde, v_hasta
      from (select 1) uno
      left join public.semana_puestos(p_ranking, v_desde, v_hasta) r on r.jugador_id = v_uid;
end
$fn$;


-- ── 8 · Permisos ───────────────────────────────────────────────────────────
-- Internas: a nadie (las llaman las dos RPC, que son `security definer`).
revoke execute on function public.semana_chicago(timestamptz, smallint)                   from public, anon, authenticated;
revoke execute on function public.semana_maestros(timestamptz, timestamptz)               from public, anon, authenticated;
revoke execute on function public.semana_fortunas(timestamptz, timestamptz)               from public, anon, authenticated;
revoke execute on function public.semana_puestos(text, timestamptz, timestamptz)          from public, anon, authenticated;

-- Las dos lecturas: sólo `authenticated`. RLS de las tablas, sin cambios.
revoke execute on function public.ranking_semana_top(text, smallint) from public, anon;
revoke execute on function public.ranking_semana_mio(text, smallint) from public, anon;
grant  execute on function public.ranking_semana_top(text, smallint) to authenticated;
grant  execute on function public.ranking_semana_mio(text, smallint) to authenticated;


-- ═══════════════════════════════════════════════════════════════════════════
-- VERIFICACIÓN — Grupo A y Grupo B
-- ═══════════════════════════════════════════════════════════════════════════
-- Abajo, comentado, el guion entero: es copia literal de
-- `supabase/pruebas/rnk2_verificacion.sql`, que es el que se pega en el SQL
-- Editor DESPUÉS del push (guardado como «RNK-2 · verificación») y el que corre
-- `npm run guiones` antes. Devuelve UNA tabla `prueba | resultado | detalle`
-- con el Grupo A (definiciones, permisos y la semana de Chicago con instantes
-- fijos: la normal, la de 167 h, la de 169 h, el borde del lunes y p_atras) y
-- el Grupo B (las dos RPC contra la semana real, comparadas con G-3a y G-3b
-- del informe de la Fase 0). NO ESCRIBE NADA. Cada fila debe decir PASA.
--
-- El neto por mesa, lo que no cuenta, los dos desempates, el corte de 100 y la
-- semana pasada con cifras exactas los prueba
-- `supabase/pruebas/rnk2_datos_verificacion.sql`, que fabrica cuentas y por
-- eso corre SÓLO en el banco en memoria (`npm run guiones`).
--
-- CORRIDA REAL · pendiente. Va al informe de la Tanda 1 de RNK-2; este
-- archivo, una vez aplicado, no se edita.
-- ── GUION ──────────────────────────────────────────────────────────────────
-- -- ═══════════════════════════════════════════════════════════════════════════
-- -- AJILEI · RNK-2 · Tanda 1 — Verificación de «Esta semana»
-- -- ═══════════════════════════════════════════════════════════════════════════
-- -- Ficha AJILEI_RNK-2_T1_v1.0.md §1 A.1.5.
-- -- Migración que verifica: supabase/migrations/20261128150000_rnk2_semana.sql.
-- --
-- -- CÓMO SE USA: se pega ENTERO en el SQL Editor DESPUÉS del push y se corre UNA
-- -- vez. Devuelve UNA tabla `prueba | resultado | detalle`: primero el Grupo A
-- -- (definiciones, permisos y la semana de Chicago con instantes fijos) y después
-- -- el Grupo B (las dos RPC contra los datos reales). Cada fila debe decir PASA.
-- -- Guardar la consulta como «RNK-2 · verificación».
-- -- Antes del push lo corre `npm run guiones` contra un Postgres en memoria.
-- --
-- -- NO ESCRIBE NADA. Ni cuentas `*_verif` ni filas: el Grupo B lee los datos de
-- -- la ola 0 que ya hay. Lo único que cambia es la sesión (`request.jwt.claims`,
-- -- con `set_config(…, true)`: local a la transacción) para mirar «Tu posición»
-- -- con los ojos de dos jugadores. Aun así va entre `begin;` y `rollback;`.
-- -- No enseña correos ni uuids.
-- --
-- -- QUÉ SEMANA MIRA EL GRUPO B. La semana en curso si ya tiene alguna línea que
-- -- cuente; si no (p. ej. el lunes temprano), la semana pasada, con `p_atras` = 1.
-- -- La fila B0 dice cuál usó. Las comparaciones B1 y B2 repiten las consultas
-- -- G-3a y G-3b del informe de la Fase 0 (G-3b sin el bono de bienvenida) con la
-- -- semana escrita a mano, SIN `semana_chicago`: así el guion no se da la razón a
-- -- sí mismo.
-- --
-- -- SI LA SEMANA ESTÁ VACÍA (sólo pasa en el banco en memoria): B3 y B4 no
-- -- tienen a quién mirar y lo dicen en el detalle («sin jugadores con fila»). Esas
-- -- dos pruebas, con datos, las cubre `rnk2_datos_verificacion.sql` en el banco
-- -- en memoria.
-- -- ═══════════════════════════════════════════════════════════════════════════
--
-- begin;
--
-- create function pg_temp.rnk2_verificar()
-- returns table (orden integer, prueba text, resultado text, detalle text)
-- language plpgsql
-- as $fn$
-- declare
--   TOP  constant text := 'public.ranking_semana_top(text, smallint)';
--   MIO  constant text := 'public.ranking_semana_mio(text, smallint)';
--   INTERNAS constant text[] := array[
--     'public.semana_chicago(timestamptz, smallint)',
--     'public.semana_maestros(timestamptz, timestamptz)',
--     'public.semana_fortunas(timestamptz, timestamptz)',
--     'public.semana_puestos(text, timestamptz, timestamptz)'];
--
--   v_o integer[] := '{}';
--   v_p text[]    := '{}';
--   v_r text[]    := '{}';
--   v_d text[]    := '{}';
--
--   d1 timestamptz; h1 timestamptz; d2 timestamptz; h2 timestamptz; d3 timestamptz; h3 timestamptz;
--   esperado timestamptz;
--   tot_m bigint; tot_f bigint;
--   v_atras  smallint;
--   v_desde  timestamptz;
--   v_hasta  timestamptz;
--   v_alguno uuid;
--   v_quien  uuid;
--   v_sin    uuid;
--   a1 text[]; a2 text[];
--   t1 text; t2 text; t3 text;
--   n1 bigint; n2 bigint; n3 bigint; n4 bigint;
--   ok1 boolean; ok2 boolean; ok3 boolean; ok4 boolean; ok5 boolean;
--   rk text;
--   orden_b integer;
--   mi record;
--   i integer;
-- begin
--   begin
--     -- ═══ GRUPO A · definiciones, permisos y la semana ════════════════════
--
--     -- ── A1 · las seis funciones, con su firma ───────────────────────────
--     n1 := 0;
--     foreach t1 in array INTERNAS || array[TOP, MIO] loop
--       if to_regprocedure(t1) is not null then n1 := n1 + 1; end if;
--     end loop;
--     v_o := v_o || 1; v_p := v_p || 'A1 · existen semana_chicago, semana_maestros, semana_fortunas, semana_puestos y las dos RPC'::text;
--     v_r := v_r || case when n1 = 6 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('%s de 6', n1);
--
--     -- ── A2 · el top semanal devuelve EXACTAMENTE las columnas de ranking_top
--     t1 := pg_get_function_result(to_regprocedure(TOP));
--     t2 := pg_get_function_result(to_regprocedure('public.ranking_top(text)'));
--     v_o := v_o || 2; v_p := v_p || 'A2 · ranking_semana_top devuelve las mismas columnas que ranking_top'::text;
--     v_r := v_r || case when t1 is not null and t1 = t2 then 'PASA' else 'FALLA' end;
--     v_d := v_d || coalesce(t1, '(no existe)');
--
--     -- ── A3 · «Tu posición» semanal: la de hoy más desde y hasta ─────────
--     t1 := pg_get_function_result(to_regprocedure(MIO));
--     v_o := v_o || 3; v_p := v_p || 'A3 · ranking_semana_mio devuelve (puesto, total, franja, cifra, desde, hasta)'::text;
--     v_r := v_r || case when t1 = 'TABLE(puesto integer, total integer, franja smallint, cifra bigint, desde timestamp with time zone, hasta timestamp with time zone)'
--                        then 'PASA' else 'FALLA' end;
--     v_d := v_d || coalesce(t1, '(no existe)');
--
--     -- ── A4 · las de hoy, intactas ───────────────────────────────────────
--     t1 := pg_get_function_result(to_regprocedure('public.ranking_top(text)'));
--     t2 := pg_get_function_result(to_regprocedure('public.ranking_mio(text)'));
--     t3 := pg_get_function_result(to_regprocedure('public.mini_perfil(text)'));
--     v_o := v_o || 4; v_p := v_p || 'A4 · ranking_top, ranking_mio y mini_perfil siguen con su forma de CFG-1b'::text;
--     v_r := v_r || case when t1 = 'TABLE(puesto integer, username text, cifra bigint, es_tu boolean, pais text, estado text)'
--                         and t2 = 'TABLE(puesto integer, total integer, franja smallint, cifra bigint)'
--                         and t3 = 'TABLE(username text, puesto_maestros integer, puntos bigint, puesto_fortunas integer, saldo bigint, pais text, estado text)'
--                        then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('top=%s · mio=%s · mini_perfil=%s', t1 is not null, t2 is not null, t3 is not null);
--
--     -- ── A5 · cómo corren: definer + search_path vacío; la semana, immutable
--     select count(*) into n1 from pg_proc f
--      where f.oid in (to_regprocedure(TOP), to_regprocedure(MIO))
--        and f.prosecdef and f.proconfig @> array['search_path=""'];
--     select count(*) into n2 from pg_proc f
--      where f.oid = any (array(select to_regprocedure(x) from unnest(INTERNAS) x))
--        and not f.prosecdef and f.proconfig @> array['search_path=""'];
--     select f.provolatile::text into t1 from pg_proc f where f.oid = to_regprocedure(INTERNAS[1]);
--     v_o := v_o || 5; v_p := v_p || 'A5 · las RPC son security definer; las internas no; todas con search_path vacío; semana_chicago immutable'::text;
--     v_r := v_r || case when n1 = 2 and n2 = 4 and t1 = 'i' then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('RPC definer=%s de 2 · internas invoker=%s de 4 · semana_chicago=%s', n1, n2, coalesce(t1, '?'));
--
--     -- ── A6 · permisos ───────────────────────────────────────────────────
--     ok1 := has_function_privilege('authenticated', TOP, 'execute') and has_function_privilege('authenticated', MIO, 'execute');
--     ok2 := not has_function_privilege('anon', TOP, 'execute') and not has_function_privilege('anon', MIO, 'execute');
--     select count(*) into n1 from unnest(INTERNAS) x
--      where has_function_privilege('authenticated', x, 'execute') or has_function_privilege('anon', x, 'execute');
--     v_o := v_o || 6; v_p := v_p || 'A6 · las dos RPC solo para authenticated; las cuatro internas para nadie'::text;
--     v_r := v_r || case when ok1 and ok2 and n1 = 0 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('authenticated=%s · anon fuera=%s · internas abiertas=%s', ok1, ok2, n1);
--
--     -- ── A7 · los dos índices ────────────────────────────────────────────
--     select i.indexdef into t1 from pg_indexes i
--      where i.schemaname = 'public' and i.tablename = 'libro_puntos' and i.indexname = 'libro_puntos_creado_idx';
--     select i.indexdef into t2 from pg_indexes i
--      where i.schemaname = 'public' and i.tablename = 'movimientos' and i.indexname = 'movimientos_semana_idx';
--     ok1 := t1 like '%(creado_en)';
--     ok2 := t2 like '%(creado_en) WHERE%';
--     n1 := 0;
--     foreach t3 in array array['salida_ia', 'abandono_ia', 'liberacion_pvp', 'constancia', 'video', 'premio_guiada'] loop
--       if t2 like '%''' || t3 || '''%' then n1 := n1 + 1; end if;
--     end loop;
--     ok3 := t2 not like '%bono_bienvenida%' and t2 not like '%entrada_ia%';
--     v_o := v_o || 7; v_p := v_p || 'A7 · índices: libro_puntos (creado_en) y movimientos (creado_en) de los seis tipos que abren línea'::text;
--     v_r := v_r || case when coalesce(ok1, false) and coalesce(ok2, false) and n1 = 6 and coalesce(ok3, false) then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('libro=%s · movimientos=%s · tipos en el predicado=%s de 6 · sin bienvenida ni entrada=%s',
--                          coalesce(ok1, false), coalesce(ok2, false), n1, coalesce(ok3, false));
--
--     -- ── A8 · una semana normal ──────────────────────────────────────────
--     select s.desde, s.hasta into d1, h1 from public.semana_chicago(timestamptz '2026-11-25 12:00:00 America/Chicago') s;
--     v_o := v_o || 8; v_p := v_p || 'A8 · miércoles 25-nov-2026: del lunes 23 al lunes 30 (06:00 UTC), 168 h'::text;
--     v_r := v_r || case when d1 = timestamptz '2026-11-23 06:00:00+00' and h1 = timestamptz '2026-11-30 06:00:00+00'
--                         and h1 - d1 = interval '168 hours' then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('desde=%s · hasta=%s · %s h', d1 at time zone 'UTC', h1 at time zone 'UTC', extract(epoch from h1 - d1) / 3600);
--
--     -- ── A9 · la semana de 167 h (marzo de 2027) ─────────────────────────
--     select s.desde, s.hasta into d1, h1 from public.semana_chicago(timestamptz '2027-03-10 12:00:00 America/Chicago') s;
--     v_o := v_o || 9; v_p := v_p || 'A9 · miércoles 10-mar-2027: lunes 8 06:00 UTC → lunes 15 05:00 UTC, 167 h'::text;
--     v_r := v_r || case when d1 = timestamptz '2027-03-08 06:00:00+00' and h1 = timestamptz '2027-03-15 05:00:00+00'
--                         and h1 - d1 = interval '167 hours' then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('desde=%s · hasta=%s · %s h', d1 at time zone 'UTC', h1 at time zone 'UTC', extract(epoch from h1 - d1) / 3600);
--
--     -- ── A10 · la semana de 169 h (noviembre de 2027) ────────────────────
--     select s.desde, s.hasta into d1, h1 from public.semana_chicago(timestamptz '2027-11-03 12:00:00 America/Chicago') s;
--     v_o := v_o || 10; v_p := v_p || 'A10 · miércoles 3-nov-2027: lunes 1 05:00 UTC → lunes 8 06:00 UTC, 169 h'::text;
--     v_r := v_r || case when d1 = timestamptz '2027-11-01 05:00:00+00' and h1 = timestamptz '2027-11-08 06:00:00+00'
--                         and h1 - d1 = interval '169 hours' then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('desde=%s · hasta=%s · %s h', d1 at time zone 'UTC', h1 at time zone 'UTC', extract(epoch from h1 - d1) / 3600);
--
--     -- ── A11 · el borde: lunes 00:00:00 en la nueva, domingo 23:59:59 en la vieja
--     select s.desde into d1 from public.semana_chicago(timestamptz '2026-11-30 00:00:00 America/Chicago') s;
--     select s.hasta into h2 from public.semana_chicago(timestamptz '2026-11-29 23:59:59 America/Chicago') s;
--     select s.desde into d3 from public.semana_chicago(timestamptz '2027-03-15 00:00:00 America/Chicago') s;
--     v_o := v_o || 11; v_p := v_p || 'A11 · el lunes 00:00:00 de Chicago abre semana; el domingo 23:59:59 es de la anterior'::text;
--     v_r := v_r || case when d1 = timestamptz '2026-11-30 06:00:00+00' and h2 = timestamptz '2026-11-30 06:00:00+00'
--                         and d3 = timestamptz '2027-03-15 05:00:00+00' then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('lunes 30 → desde %s · domingo 29 → hasta %s · lunes 15-mar-2027 → desde %s',
--                          d1 at time zone 'UTC', h2 at time zone 'UTC', d3 at time zone 'UTC');
--
--     -- ── A12 · p_atras = 1: la semana anterior, pegada ───────────────────
--     select s.desde, s.hasta into d1, h1 from public.semana_chicago(now()) s;
--     select s.desde, s.hasta into d2, h2 from public.semana_chicago(now(), 1::smallint) s;
--     select s.desde, s.hasta into d3, h3 from public.semana_chicago(timestamptz '2027-03-17 12:00:00 America/Chicago', 1::smallint) s;
--     v_o := v_o || 12; v_p := v_p || 'A12 · p_atras = 1 da la semana anterior pegada (hoy y a través del cambio de hora)'::text;
--     v_r := v_r || case when h2 = d1 and h2 - d2 between interval '167 hours' and interval '169 hours'
--                         and d3 = timestamptz '2027-03-08 06:00:00+00' and h3 = timestamptz '2027-03-15 05:00:00+00'
--                        then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('pasada %s → %s · en curso desde %s · la de 167 h por atrás: %s → %s',
--                          d2 at time zone 'UTC', h2 at time zone 'UTC', d1 at time zone 'UTC', d3 at time zone 'UTC', h3 at time zone 'UTC');
--
--     -- ── A13 · la semana en curso ────────────────────────────────────────
--     esperado := case
--       when now() < timestamptz '2026-11-30 06:00:00+00' then timestamptz '2026-11-23 06:00:00+00'
--       when now() < timestamptz '2026-12-07 06:00:00+00' then timestamptz '2026-11-30 06:00:00+00'
--     end;
--     ok1 := d1 <= now() and now() < h1
--        and extract(isodow from d1 at time zone 'America/Chicago') = 1
--        and (d1 at time zone 'America/Chicago')::time = time '00:00';
--     v_o := v_o || 13; v_p := v_p || 'A13 · la semana en curso empieza el lunes 00:00 de Chicago y contiene now()'::text;
--     v_r := v_r || case when ok1 and (esperado is null or d1 = esperado) then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('desde=%s · hasta=%s%s', d1 at time zone 'UTC', h1 at time zone 'UTC',
--                          case when esperado is null then ' · (pasado el 7-dic: sin fecha fija)' else ' · esperado ' || (esperado at time zone 'UTC') end);
--
--     -- ═══ GRUPO B · las RPC contra los datos reales (solo lectura) ═════════
--
--     -- ── B0 · qué semana se mira ─────────────────────────────────────────
--     -- La semana escrita a mano (la expresión de G-0), sin `semana_chicago`.
--     v_atras := 0;
--     loop
--       v_desde := (date_trunc('week', now() at time zone 'America/Chicago') - v_atras * interval '7 days') at time zone 'America/Chicago';
--       v_hasta := (date_trunc('week', now() at time zone 'America/Chicago') - v_atras * interval '7 days' + interval '7 days') at time zone 'America/Chicago';
--       exit when v_atras = 1
--         or exists (select 1 from public.libro_puntos l where l.creado_en >= v_desde and l.creado_en < v_hasta)
--         or exists (select 1 from public.movimientos m where m.creado_en >= v_desde and m.creado_en < v_hasta
--                      and m.tipo in ('salida_ia', 'abandono_ia', 'liberacion_pvp', 'constancia', 'video', 'premio_guiada'));
--       v_atras := v_atras + 1;
--     end loop;
--     select p.id into v_alguno from public.profiles p order by p.created_at, p.id limit 1;
--     v_o := v_o || 100; v_p := v_p || 'B0 · la semana que mira el Grupo B'::text;
--     v_r := v_r || case when v_alguno is not null then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('p_atras=%s (%s) · %s → %s', v_atras,
--                          case v_atras when 0 then 'la semana en curso' else 'la semana pasada: la en curso aún no tiene líneas' end,
--                          v_desde at time zone 'UTC', v_hasta at time zone 'UTC');
--
--     perform set_config('request.jwt.claims', json_build_object('sub', v_alguno)::text, true);
--
--     -- ── B1 · Maestros: el top semanal = la consulta G-3a ────────────────
--     select coalesce(array_agg(format('%s|%s|%s', x.puesto, x.username, x.cifra) order by x.puesto), '{}') into a1
--       from public.ranking_semana_top('maestros', v_atras) x;
--     with sumas as (
--       select l.jugador_id, sum(l.puntos_base + l.extra)::bigint as cifra, max(l.creado_en) as llego
--         from public.libro_puntos l
--        where l.creado_en >= v_desde and l.creado_en < v_hasta
--        group by l.jugador_id
--     ), orden as (
--       select row_number() over (order by x.cifra desc, x.llego, lower(p.username)) as puesto, p.username, x.cifra
--         from sumas x join public.profiles p on p.id = x.jugador_id
--     )
--     select coalesce(array_agg(format('%s|%s|%s', o.puesto, o.username, o.cifra) order by o.puesto)
--                     filter (where o.puesto <= 100), '{}'), count(*) into a2, tot_m
--       from orden o;
--     v_o := v_o || 101; v_p := v_p || 'B1 · Maestros: ranking_semana_top coincide fila a fila (puesto, nombre, cifra) con G-3a'::text;
--     v_r := v_r || case when a1 = a2 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('RPC=%s filas · G-3a=%s filas · cifra del 1.º=%s', cardinality(a1), cardinality(a2),
--                          coalesce(split_part(a1[1], '|', 3), '—'));
--
--     -- ── B2 · Fortunas: el top semanal = la consulta G-3b, sin bienvenida ─
--     select coalesce(array_agg(format('%s|%s|%s', x.puesto, x.username, x.cifra) order by x.puesto), '{}') into a1
--       from public.ranking_semana_top('fortunas', v_atras) x;
--     with cierres as (
--       select m.jugador_id, m.ref_tipo, m.ref_id, max(m.creado_en) as cerro
--         from public.movimientos m
--        where m.creado_en >= v_desde and m.creado_en < v_hasta
--          and (m.tipo in ('salida_ia', 'abandono_ia') or (m.tipo = 'liberacion_pvp' and m.clave_idem like '%:salida'))
--        group by m.jugador_id, m.ref_tipo, m.ref_id
--     ), mesas as (
--       select c.jugador_id, c.cerro, greatest(sum(m.monto), 0)::bigint as ganado
--         from cierres c
--         join public.movimientos m
--           on m.jugador_id = c.jugador_id and m.ref_tipo = c.ref_tipo and m.ref_id = c.ref_id
--          and m.tipo in ('entrada_ia', 'recarga_ia', 'salida_ia', 'abandono_ia', 'garantia_pvp', 'recarga_pvp', 'liberacion_pvp')
--        group by c.jugador_id, c.ref_tipo, c.ref_id, c.cerro
--     ), lineas as (
--       select x.jugador_id, x.ganado as monto, x.cerro as en from mesas x where x.ganado > 0
--       union all
--       select m.jugador_id, m.monto, m.creado_en
--         from public.movimientos m
--        where m.creado_en >= v_desde and m.creado_en < v_hasta
--          and m.tipo in ('constancia', 'video', 'premio_guiada') and m.monto > 0
--     ), sumas as (
--       select l.jugador_id, sum(l.monto)::bigint as cifra, max(l.en) as llego from lineas l group by l.jugador_id
--     ), orden as (
--       select row_number() over (order by x.cifra desc, x.llego, lower(p.username)) as puesto, p.username, x.cifra
--         from sumas x join public.profiles p on p.id = x.jugador_id
--     )
--     select coalesce(array_agg(format('%s|%s|%s', o.puesto, o.username, o.cifra) order by o.puesto)
--                     filter (where o.puesto <= 100), '{}'), count(*) into a2, tot_f
--       from orden o;
--     v_o := v_o || 102; v_p := v_p || 'B2 · Fortunas: ranking_semana_top coincide fila a fila con G-3b (sin el bono de bienvenida)'::text;
--     v_r := v_r || case when a1 = a2 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('RPC=%s filas · G-3b=%s filas · cifra del 1.º=%s', cardinality(a1), cardinality(a2),
--                          coalesce(split_part(a1[1], '|', 3), '—'));
--
--     -- ── B3 y B4 · «Tu posición» de un jugador con fila, en cada pestaña ──
--     -- El último del top (el más difícil: el que más cerca está del corte).
--     orden_b := 103;
--     foreach rk in array array['maestros', 'fortunas'] loop
--       perform set_config('request.jwt.claims', json_build_object('sub', v_alguno)::text, true);
--       select count(*), max(x.puesto) into n1, n2 from public.ranking_semana_top(rk, v_atras) x;
--       v_quien := null;
--       if n1 > 0 then
--         select p.id, x.cifra into v_quien, n3
--           from public.ranking_semana_top(rk, v_atras) x
--           join public.profiles p on lower(p.username) = lower(x.username)
--          where x.puesto = n2;
--         -- El total, contado aparte en B1 y B2 (G-3a y G-3b enteras, sin el corte).
--         n4 := case rk when 'maestros' then tot_m else tot_f end;
--         perform set_config('request.jwt.claims', json_build_object('sub', v_quien)::text, true);
--         select count(*) into n1 from public.ranking_semana_mio(rk, v_atras);
--         select * into mi from public.ranking_semana_mio(rk, v_atras);
--         select count(*) filter (where x.es_tu), min(x.puesto) filter (where x.es_tu) into n1, i
--           from public.ranking_semana_top(rk, v_atras) x;
--         ok1 := mi.puesto = n2 and mi.cifra = n3 and mi.total = n4
--            and mi.franja = public.ranking_franja(mi.puesto, mi.total)
--            and mi.desde = v_desde and mi.hasta = v_hasta
--            and n1 = 1 and i = n2;
--         t1 := format('puesto %s/%s · total %s/%s · franja %s · cifra %s/%s · ventana %s · es_tu en el top=%s (fila %s)',
--                      mi.puesto, n2, mi.total, n4, mi.franja, mi.cifra, n3,
--                      mi.desde = v_desde and mi.hasta = v_hasta, n1, i);
--       else
--         ok1 := true;
--         t1 := 'sin jugadores con fila esta semana en ' || rk || ': no hay a quién mirar (lo cubre rnk2_datos_verificacion)';
--       end if;
--       v_o := v_o || orden_b;
--       v_p := v_p || format('B%s · %s: «Tu posición» del último del top = su fila del top, el total y la franja', orden_b - 100,
--                            initcap(rk));
--       v_r := v_r || case when ok1 then 'PASA' else 'FALLA' end;
--       v_d := v_d || t1;
--       orden_b := orden_b + 1;
--     end loop;
--
--     -- ── B5 · un jugador SIN fila esta semana: una fila, puesto nulo, ventana llena
--     select p.id into v_sin from public.profiles p
--      where not exists (select 1 from public.libro_puntos l
--                         where l.jugador_id = p.id and l.creado_en >= v_desde and l.creado_en < v_hasta)
--      order by p.created_at, p.id limit 1;
--     perform set_config('request.jwt.claims', json_build_object('sub', v_sin)::text, true);
--     select count(*) into n1 from public.ranking_semana_mio('maestros', v_atras);
--     select * into mi from public.ranking_semana_mio('maestros', v_atras);
--     select count(*) filter (where x.es_tu) into n2 from public.ranking_semana_top('maestros', v_atras) x;
--     v_o := v_o || 105; v_p := v_p || 'B5 · Maestros sin fila esta semana: UNA fila, puesto/total/franja/cifra nulos, desde/hasta llenos'::text;
--     v_r := v_r || case when v_sin is not null and n1 = 1 and mi.puesto is null and mi.total is null and mi.franja is null
--                         and mi.cifra is null and mi.desde = v_desde and mi.hasta = v_hasta and n2 = 0
--                        then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('hay jugador sin fila=%s · filas=%s · puesto=%s · ventana=%s · es_tu en el top=%s',
--                          v_sin is not null, n1, coalesce(mi.puesto::text, 'nulo'),
--                          mi.desde = v_desde and mi.hasta = v_hasta, n2);
--
--     -- ── B6 · un ranking desconocido → cero filas ────────────────────────
--     select count(*) into n1 from public.ranking_semana_top('otra');
--     select count(*) into n2 from public.ranking_semana_mio('otra');
--     select count(*) into n3 from public.ranking_semana_top(null);
--     select count(*) into n4 from public.ranking_semana_mio(null);
--     v_o := v_o || 106; v_p := v_p || 'B6 · ranking «otra» o nulo: cero filas en las dos RPC'::text;
--     v_r := v_r || case when n1 = 0 and n2 = 0 and n3 = 0 and n4 = 0 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('top otra=%s · mio otra=%s · top nulo=%s · mio nulo=%s', n1, n2, n3, n4);
--
--     -- ── B7 · la semana pasada no falla y queda pegada a la en curso ─────
--     select count(*) into n1 from public.ranking_semana_top('maestros', 1::smallint);
--     select count(*) into n2 from public.ranking_semana_top('fortunas', 1::smallint);
--     select m.hasta into h2 from public.ranking_semana_mio('maestros', 1::smallint) m;
--     select m.desde into d1 from public.ranking_semana_mio('fortunas') m;
--     v_o := v_o || 107; v_p := v_p || 'B7 · p_atras = 1 corre en las dos pestañas y su hasta es el desde de la semana en curso'::text;
--     v_r := v_r || case when h2 is not null and h2 = d1 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('maestros pasada=%s filas · fortunas pasada=%s filas · hasta pasada=%s · desde en curso=%s',
--                          n1, n2, h2 at time zone 'UTC', d1 at time zone 'UTC');
--
--     -- ── B8 · sin sesión o con p_atras negativo → cero filas ─────────────
--     select count(*) into n1 from public.ranking_semana_top('maestros', (-1)::smallint);
--     select count(*) into n2 from public.ranking_semana_mio('maestros', (-1)::smallint);
--     perform set_config('request.jwt.claims', '', true);
--     select count(*) into n3 from public.ranking_semana_top('maestros');
--     select count(*) into n4 from public.ranking_semana_mio('fortunas');
--     v_o := v_o || 108; v_p := v_p || 'B8 · sin sesión, o con p_atras negativo: cero filas'::text;
--     v_r := v_r || case when n1 = 0 and n2 = 0 and n3 = 0 and n4 = 0 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('atras −1: top=%s mio=%s · sin sesión: top=%s mio=%s', n1, n2, n3, n4);
--
--     perform set_config('request.jwt.claims', '', true);
--     raise exception 'rnk2_deshacer';
--   exception when others then
--     if sqlerrm <> 'rnk2_deshacer' then
--       v_o := v_o || 999; v_p := v_p || 'X · el guion se detuvo'::text;
--       v_r := v_r || 'FALLA'::text;
--       v_d := v_d || (sqlstate || ' · ' || sqlerrm);
--     end if;
--   end;
--
--   return query select * from unnest(v_o, v_p, v_r, v_d);
-- end
-- $fn$;
--
-- select prueba, resultado, detalle
--   from pg_temp.rnk2_verificar()
--  order by orden;
--
-- rollback;
-- ── FIN DEL GUION ──────────────────────────────────────────────────────────
