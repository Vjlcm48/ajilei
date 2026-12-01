-- ═══════════════════════════════════════════════════════════════════════════
-- AJILEI · NOC-1 · Tanda única (T1) · Tramo A — La Noche de AJILEI
-- ═══════════════════════════════════════════════════════════════════════════
-- Rector: AJILEI_NOC-1_T1_v1.0.md §0 (D-1 a D-8) y Tramo A. Hechos:
-- docs/reportes/AJILEI_NOC-1_Fase0_Informe_v1.0.md (G-α: la mano se decide al
-- barajar; H-7 las dos sumas; H-8 sin relleno; H-11 la hora de pared).
--
-- Los sábados de 16:00 a 20:00 de Chicago, las manos entre personas valen el
-- doble: tabla + extra del AJILEI otra vez, en una columna aparte del libro
-- (`noche`). No toca los Heptacoins (D-7).
--
-- ── LO QUE ESTE ARCHIVO PONE EN LA BASE ───────────────────────────────────
--   · `ajustes_noche`         UNA fila: interruptor maestro, día, horas, mínimo
--                             de sentados, forzado de ensayo y probadores.
--   · `noche_cambios`         el rastro de cada mando.
--   · cinco mandos del SQL Editor: `noche_interruptor`, `noche_horario`,
--     `noche_min_sentados`, `noche_forzar` (tope 4 h) y `noche_probadores`.
--   · `noche_ventana`         la ÚNICA fuente de la ventana (INV-92). Interna.
--   · `noche_estado`          lo que lee la franja del lobby, con la hora del
--                             servidor. Para `authenticated`.
--   · `leer_partida`          gana `noche_min`: lo que el árbitro compara con
--                             los sentados al barajar (D-6, G-α).
--   · `libro_puntos.noche`    lo que se suma de más (D-3) y su `check`.
--   · las dos sumas vivas (`libro_puntos_suma_total`, `semana_maestros`),
--     `anotar_puntos_humanos` con `p_noche` y `aplicar_efectos` que lo pasa.
--
-- ── LA DOCTRINA ────────────────────────────────────────────────────────────
-- 1. La Noche la calcula el SERVIDOR (INV-92): el cliente pinta lo que recibe
--    de `noche_estado` con la hora que la misma fila trae (`ahora`) y nunca
--    decide con su reloj. El árbitro no sabe de horarios: congela `manoNoche`
--    al barajar con el `noche_min` que le da `leer_partida`.
-- 2. NACE APAGADA (`encendida = false`). La enciende Victor en el Editor, con
--    rastro, cuando el ensayo forzado esté bien. Esta migración no la enciende.
-- 3. Forzar NO pone `activa`: sólo cuenta en las salas en que TODOS los
--    asientos son probadores (`leer_partida`) y para los probadores en la
--    franja (`noche_estado`). Nunca cobra doble a una cuenta de verdad.
-- 4. Una mano en vuelo durante el deploy del árbitro: la función vieja manda
--    `mano_cerrada` sin `noche` → `false` en la mesa y en el libro a la vez.
--
-- ── IDEMPOTENCIA ───────────────────────────────────────────────────────────
-- No es idempotente entera (el `alter table … add column` y los `drop` de
-- firma), como las de MOT-1: se aplica una vez con `db push`.
-- ═══════════════════════════════════════════════════════════════════════════


-- ── 1 · Los parámetros ─────────────────────────────────────────────────────
-- Una sola fila (`id = true`), molde `ajustes_economia` (ECO-1d). El horario es
-- hora de PARED de Chicago y no cruza la medianoche ni la franja del cambio de
-- hora (el domingo a las 2:00): `desde >= 04:00` y `desde < hasta`.
-- `dia` es ISO (1 = lunes … 7 = domingo; 6 = sábado).
create table public.ajustes_noche (
  id             boolean     primary key default true check (id),
  encendida      boolean     not null default false,
  dia            smallint    not null default 6 check (dia between 1 and 7),
  desde          time        not null default '16:00',
  hasta          time        not null default '20:00',
  min_sentados   smallint    not null default 2 check (min_sentados between 2 and 5),
  forzada_hasta  timestamptz,
  probadores     uuid[]      not null default '{}',
  actualizada_en timestamptz not null default now(),

  constraint ajustes_noche_horario_chk check (desde < hasta and desde >= '04:00')
);

insert into public.ajustes_noche (id) values (true) on conflict (id) do nothing;

comment on table public.ajustes_noche is
  'NOC-1 · Una fila: interruptor de la Noche (nace apagado), día ISO y horas de pared de Chicago, mínimo de sentados, forzado de ensayo (solo probadores) y probadores. Solo la escriben los mandos noche_*.';

create table public.noche_cambios (
  id      bigserial   primary key,
  campo   text        not null,
  antes   jsonb,
  despues jsonb,
  quien   text        not null default current_user,
  en      timestamptz not null default now()
);

comment on table public.noche_cambios is
  'NOC-1 · El rastro de cada mando de la Noche: qué campo, antes, después, quién y cuándo.';


-- ── 2 · La ventana (INV-92) ────────────────────────────────────────────────
-- La ÚNICA fuente de la ventana. Sobre la hora de PARED de Chicago (H-11), como
-- `semana_chicago` (RNK-2): `p_ahora at time zone 'America/Chicago'` da la hora
-- de pared; `date_trunc('week', …)` la lleva al lunes 00:00 de esa semana ISO;
-- el día de la Noche es lunes + (dia − 1) días, y `desde`/`hasta` vuelven a
-- `timestamptz` con `at time zone 'America/Chicago'`. Así el sábado de marzo y
-- el de noviembre del cambio de hora caen a las 16:00 de pared aunque la
-- semana dure 167 o 169 h.
--
--   desde, hasta              la Noche EN CURSO o, si no hay, la SIGUIENTE (la
--                             primera cuyo `hasta` es posterior a `p_ahora`);
--   proxima_desde, _hasta     la siguiente que AÚN NO EMPEZÓ: con la Noche en
--                             curso, la de la semana que viene; si no, la misma
--                             que `desde`/`hasta`;
--   activa                    `encendida` y `desde <= p_ahora < hasta`;
--   forzada                   `forzada_hasta` en el futuro de `p_ahora`. NO pone
--                             `activa` (doctrina 3);
--   min_sentados              el parámetro, para `leer_partida`.
--
-- Apagada: `activa = false` y las cuatro horas NULAS. Siempre UNA fila.
create function public.noche_ventana(p_ahora timestamptz default now())
returns table (
  activa        boolean,
  desde         timestamptz,
  hasta         timestamptz,
  proxima_desde timestamptz,
  proxima_hasta timestamptz,
  forzada       boolean,
  min_sentados  smallint
)
language plpgsql
stable
set search_path = ''
as $fn$
#variable_conflict use_column
declare
  a     public.ajustes_noche;
  v_dia date;
begin
  select * into a from public.ajustes_noche x where x.id;
  activa  := false;
  forzada := found and a.forzada_hasta is not null and p_ahora < a.forzada_hasta;
  min_sentados := a.min_sentados;
  if found and a.encendida then
    v_dia := (date_trunc('week', p_ahora at time zone 'America/Chicago'))::date + (a.dia - 1);
    if p_ahora >= ((v_dia + a.hasta) at time zone 'America/Chicago') then
      v_dia := v_dia + 7;
    end if;
    desde  := (v_dia + a.desde) at time zone 'America/Chicago';
    hasta  := (v_dia + a.hasta) at time zone 'America/Chicago';
    activa := p_ahora >= desde;
    if activa then
      proxima_desde := (v_dia + 7 + a.desde) at time zone 'America/Chicago';
      proxima_hasta := (v_dia + 7 + a.hasta) at time zone 'America/Chicago';
    else
      proxima_desde := desde;
      proxima_hasta := hasta;
    end if;
  end if;
  return next;
end
$fn$;

comment on function public.noche_ventana(timestamptz) is
  'NOC-1 · INV-92 · La única fuente de la ventana de la Noche, sobre la hora de pared de Chicago. Interna: solo la leen noche_estado y leer_partida.';


-- ── 3 · Lo que lee la franja ───────────────────────────────────────────────
-- UNA fila, siempre. `ahora` es la hora del servidor: la franja no llama a otra
-- RPC para saberla. Con el forzado, sólo para un probador: `activa`, `desde` =
-- ahora y `hasta` = `forzada_hasta`. Apagada y sin forzado: `activa = false` y
-- todo nulo → la franja no se pinta.
create function public.noche_estado()
returns table (
  activa        boolean,
  desde         timestamptz,
  hasta         timestamptz,
  proxima_desde timestamptz,
  ahora         timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $fn$
#variable_conflict use_column
declare
  v   record;
  a   public.ajustes_noche;
  uid uuid := auth.uid();
begin
  select * into v from public.noche_ventana(now());
  select * into a from public.ajustes_noche x where x.id;
  ahora := now();
  if v.activa then
    activa := true;
    desde := v.desde; hasta := v.hasta; proxima_desde := v.proxima_desde;
  elsif v.forzada and uid is not null and uid = any (a.probadores) then
    activa := true;
    desde := now(); hasta := a.forzada_hasta; proxima_desde := v.proxima_desde;
  else
    activa := false;
    desde := v.desde; hasta := v.hasta; proxima_desde := v.proxima_desde;
  end if;
  return next;
end
$fn$;

comment on function public.noche_estado() is
  'NOC-1 · La fila de la franja del lobby: activa, desde, hasta, proxima_desde y la hora del servidor (ahora). Apagada: todo nulo.';


-- ── 4 · Los mandos del SQL Editor ──────────────────────────────────────────
-- `security definer`, sin `execute` para el cliente (como
-- `interruptor_puntos_humanos`). Cada uno deja su línea en `noche_cambios` y
-- devuelve qué hizo. Los `smallint` se escriben con `::smallint` en el Editor
-- (`select public.noche_horario(6::smallint, '16:00', '20:00');`).
create function public.noche_interruptor(p_encendida boolean)
returns text
language plpgsql
security definer
set search_path = ''
as $fn$
declare
  v_antes boolean;
begin
  if p_encendida is null then
    raise exception 'noche_valor_nulo' using errcode = 'P0001', hint = 'true enciende la Noche; false la apaga.';
  end if;
  select a.encendida into v_antes from public.ajustes_noche a where a.id for update;
  if v_antes = p_encendida then
    return 'sin_cambio';
  end if;
  update public.ajustes_noche set encendida = p_encendida, actualizada_en = now() where id;
  insert into public.noche_cambios (campo, antes, despues) values ('encendida', to_jsonb(v_antes), to_jsonb(p_encendida));
  return case when p_encendida then 'encendida' else 'apagada' end;
end
$fn$;

create function public.noche_horario(p_dia smallint, p_desde time, p_hasta time)
returns text
language plpgsql
security definer
set search_path = ''
as $fn$
declare
  v_antes jsonb;
  v_despues jsonb := jsonb_build_object('dia', p_dia, 'desde', p_desde, 'hasta', p_hasta);
begin
  if p_dia is null or p_desde is null or p_hasta is null then
    raise exception 'noche_valor_nulo' using errcode = 'P0001', hint = 'Día ISO (6 = sábado), desde y hasta de pared de Chicago.';
  end if;
  select jsonb_build_object('dia', a.dia, 'desde', a.desde, 'hasta', a.hasta) into v_antes
    from public.ajustes_noche a where a.id for update;
  if v_antes = v_despues then
    return 'sin_cambio';
  end if;
  -- Los `check` de la tabla rechazan un día fuera de 1–7, desde >= hasta o desde < 04:00.
  update public.ajustes_noche set dia = p_dia, desde = p_desde, hasta = p_hasta, actualizada_en = now() where id;
  insert into public.noche_cambios (campo, antes, despues) values ('horario', v_antes, v_despues);
  return 'cambiado';
end
$fn$;

create function public.noche_min_sentados(p_n smallint)
returns text
language plpgsql
security definer
set search_path = ''
as $fn$
declare
  v_antes smallint;
begin
  if p_n is null then
    raise exception 'noche_valor_nulo' using errcode = 'P0001', hint = 'De 2 a 5 sentados.';
  end if;
  select a.min_sentados into v_antes from public.ajustes_noche a where a.id for update;
  if v_antes = p_n then
    return 'sin_cambio';
  end if;
  update public.ajustes_noche set min_sentados = p_n, actualizada_en = now() where id;
  insert into public.noche_cambios (campo, antes, despues) values ('min_sentados', to_jsonb(v_antes), to_jsonb(p_n));
  return 'cambiado';
end
$fn$;

-- El ensayo: hasta `p_hasta`, como mucho 4 h desde ahora. `null` lo apaga. Sólo vale
-- en las salas de probadores y para los probadores en la franja (doctrina 3).
create function public.noche_forzar(p_hasta timestamptz)
returns text
language plpgsql
security definer
set search_path = ''
as $fn$
declare
  v_antes timestamptz;
begin
  if p_hasta is not null and p_hasta > now() + interval '4 hours' then
    raise exception 'noche_forzar_tope' using errcode = 'P0001',
      hint = 'El forzado dura como mucho 4 h desde ahora: now() + interval ''3 hours''.';
  end if;
  select a.forzada_hasta into v_antes from public.ajustes_noche a where a.id for update;
  if v_antes is not distinct from p_hasta then
    return 'sin_cambio';
  end if;
  update public.ajustes_noche set forzada_hasta = p_hasta, actualizada_en = now() where id;
  insert into public.noche_cambios (campo, antes, despues) values ('forzada_hasta', to_jsonb(v_antes), to_jsonb(p_hasta));
  return case when p_hasta is null then 'sin_forzar' else 'forzada' end;
end
$fn$;

-- Las cuentas de prueba (`test1976`, `ticotest2022`). Cada uuid tiene que ser una cuenta.
create function public.noche_probadores(p_uids uuid[])
returns text
language plpgsql
security definer
set search_path = ''
as $fn$
declare
  v_antes uuid[];
  v_nuevos uuid[];
begin
  if p_uids is null or array_position(p_uids, null) is not null then
    raise exception 'noche_valor_nulo' using errcode = 'P0001', hint = 'Una lista de uuid de profiles, sin nulos.';
  end if;
  if exists (select 1 from unnest(p_uids) u where not exists (select 1 from public.profiles p where p.id = u)) then
    raise exception 'noche_probador_desconocido' using errcode = 'P0001', hint = 'Cada uuid tiene que ser una cuenta de profiles.';
  end if;
  v_nuevos := array(select distinct u from unnest(p_uids) u order by u);
  select a.probadores into v_antes from public.ajustes_noche a where a.id for update;
  if v_antes = v_nuevos then
    return 'sin_cambio';
  end if;
  update public.ajustes_noche set probadores = v_nuevos, actualizada_en = now() where id;
  insert into public.noche_cambios (campo, antes, despues) values ('probadores', to_jsonb(v_antes), to_jsonb(v_nuevos));
  return format('probadores: %s', cardinality(v_nuevos));
end
$fn$;


-- ── 5 · `leer_partida` gana `noche_min` ────────────────────────────────────
-- Cuerpo de MES-PvP v1.3 (`mespvp_v13_recarga` §4) más una columna. `noche_min` es el
-- mínimo de sentados si la Noche está activa, o si está forzada y TODOS los asientos de
-- la sala son probadores; si no, nulo. El árbitro la compara con los sentados al barajar
-- (`empezarMano`) y la mano lo conserva aunque la ventana cierre a mitad (D-6).
-- `drop` + `create`: cambia lo que devuelve. El `drop` se lleva los permisos.
drop function public.leer_partida(uuid);

create function public.leer_partida(p_sala uuid)
returns table (estado jsonb, version integer, vencimiento timestamptz, correspondencia jsonb, abandonos smallint[], saldos bigint[], noche_min smallint)
language sql
stable
security definer
set search_path = ''
as $fn$
  select p.estado, p.version, p.vencimiento, p.correspondencia,
         array(select a.asiento
                 from public.partida_asientos a
                where a.sala_id = p.sala_id and a.abandono_pedido and not a.cobrado
                order by a.asiento),
         array(select public.saldo_de(a.uid)::bigint
                 from public.partida_asientos a
                where a.sala_id = p.sala_id
                order by a.asiento),
         (select case
                   when v.activa then v.min_sentados
                   when v.forzada
                        and exists (select 1 from public.partida_asientos a where a.sala_id = p.sala_id)
                        and not exists (select 1 from public.partida_asientos a
                                         where a.sala_id = p.sala_id
                                           and (a.uid is null or not (a.uid = any (n.probadores))))
                     then v.min_sentados
                 end
            from public.noche_ventana(now()) v
           cross join public.ajustes_noche n
           where n.id)
    from public.partidas p
   where p.sala_id = p_sala
$fn$;

comment on function public.leer_partida(uuid) is
  'NOC-1 · Estado, versión, vencimiento, correspondencia, asientos con abandono pedido, saldo de cada asiento y noche_min (mínimo de sentados si la mano que se baraje es de Noche; nulo si no), o ninguna fila. Sólo service_role.';

revoke execute on function public.leer_partida(uuid) from public, anon, authenticated;
grant  execute on function public.leer_partida(uuid) to service_role;


-- ── 6 · El libro: la columna `noche` ───────────────────────────────────────
-- D-3: lo que se suma de MÁS. Total de la mano = puntos_base + extra + noche. Sólo
-- entre personas y sólo el doble exacto: el `check` lo escribe en la base. Las líneas de
-- antes (H-8: la ola 0) quedan con 0. `libro_puntos_base_chk` no se toca.
alter table public.libro_puntos add column noche smallint not null default 0;

alter table public.libro_puntos
  add constraint libro_puntos_noche_chk
    check (noche = 0 or (origen = 'humanos' and noche = puntos_base + extra));

comment on column public.libro_puntos.noche is
  'NOC-1 · Lo que la Noche suma de más: 0, o puntos_base + extra en una mano entre personas barajada en la Noche.';

-- Cuerpo de RNK-1a §3 con `+ new.noche`.
create or replace function public.libro_puntos_suma_total()
returns trigger
language plpgsql
security definer
set search_path = ''
as $fn$
begin
  perform pg_catalog.set_config('ajilei.puntos', 'si', true);
  insert into public.puntos_totales as t (jugador_id, puntos, manos, ajileis, actualizado_en)
  values (new.jugador_id, new.puntos_base + new.extra + new.noche, 1, (new.ajilei > 0)::integer,
          pg_catalog.clock_timestamp())
  on conflict (jugador_id) do update
    set puntos         = t.puntos + excluded.puntos,
        manos          = t.manos + 1,
        ajileis        = t.ajileis + excluded.ajileis,
        actualizado_en = excluded.actualizado_en;
  perform pg_catalog.set_config('ajilei.puntos', '', true);
  return null;
end
$fn$;

comment on table public.puntos_totales is
  'RNK-1a · Total de puntos por jugador. Sólo lo escribe el disparador libro_puntos_suma_total; puntos = Σ (puntos_base + extra + noche) del libro (NOC-1).';

-- Cuerpo de RNK-2 §3 con `+ l.noche`.
create or replace function public.semana_maestros(p_desde timestamptz, p_hasta timestamptz)
returns table (jugador_id uuid, cifra bigint, llego timestamptz)
language sql
stable
set search_path = ''
as $fn$
  select l.jugador_id, sum(l.puntos_base + l.extra + l.noche)::bigint, max(l.creado_en)
    from public.libro_puntos l
   where l.creado_en >= p_desde and l.creado_en < p_hasta
   group by l.jugador_id
$fn$;


-- ── 7 · `anotar_puntos_humanos` con `p_noche` ──────────────────────────────
-- Cuerpo de MOT-1 1d-ii §6 con un argumento más. EL NOMBRE SE CONSERVA: las pruebas de
-- `med1a` y `mespvp8` lo buscan en el cuerpo de `aplicar_efectos`. La firma de 5 se borra
-- DESPUÉS de rehacer `aplicar_efectos` (§8), que ya llama a la de 6.
create function public.anotar_puntos_humanos(
  p_sala     uuid,
  p_uid      uuid,
  p_mano     integer,
  p_sentados smallint,
  p_ajilei   smallint,
  p_noche    boolean
)
returns void
language plpgsql
security definer
set search_path = ''
as $fn$
begin
  insert into public.libro_puntos
    (jugador_id, origen, nivel, sentados, puntos_base, ajilei, extra, noche, mesa_id, mano)
  values
    (p_uid, 'humanos', null, p_sentados, p_sentados + 3, p_ajilei,
     public.extra_ajilei(p_ajilei),
     case when p_noche then p_sentados + 3 + public.extra_ajilei(p_ajilei) else 0 end,
     p_sala, p_mano)
  on conflict (origen, mesa_id, mano) do nothing;
exception when check_violation or not_null_violation then
  raise warning 'MOT-1: los puntos de la mesa %, mano %, no entraron (%)', p_sala, p_mano, sqlerrm;
end
$fn$;


-- ── 8 · `aplicar_efectos` pasa `noche` ─────────────────────────────────────
-- Cuerpo de MED-1a §6 (`med1a_eventos`), igual salvo la llamada al libro. `noche` se lee
-- como booleano JSON (`= 'true'::jsonb`): un `::boolean` sobre algo que no lo es lanzaría
-- `invalid_text_representation` y el manejador de abajo tumbaría la jugada entera con
-- `estado_incoherente`. Sin la clave (la función de antes del deploy), `false`.
create or replace function public.aplicar_efectos(p_sala uuid, p_efectos jsonb, p_terminada boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $fn$
declare
  v_e       jsonb;
  v_asiento public.partida_asientos;
  v_monto   bigint;
  v_uid     uuid;
  v_fin     boolean := false;
  v_res     public.movimiento_resultado;
  v_datos   jsonb;
  v_n_asiento numeric;
  v_n_mano    numeric;
  v_n_ms      numeric;
  v_valido    boolean;
  v_crudo     text;
begin
  if jsonb_typeof(p_efectos) is distinct from 'array' then
    raise exception 'estado_incoherente' using errcode = 'P0001';
  end if;

  for v_e in select e.valor from jsonb_array_elements(p_efectos) with ordinality as e(valor, n) order by e.n loop
    case v_e ->> 'tipo'
      when 'mano_cerrada' then
        if jsonb_array_length(v_e -> 'pilas') <> (select count(*) from public.partida_asientos where sala_id = p_sala) then
          raise exception 'estado_incoherente' using errcode = 'P0001';
        end if;
        update public.partida_asientos a
           set pila = case when a.cobrado then 0 else (v_e -> 'pilas' ->> a.asiento::integer)::bigint end
         where a.sala_id = p_sala;

        -- MES-PvP 8 · la mano cuenta para quien seguía en la mesa (AMI-1).
        update public.partida_asientos a
           set manos = a.manos + 1
         where a.sala_id = p_sala and not a.cobrado;

        if public.puntos_humanos_encendidos() then
          select a.uid into v_uid
            from public.partida_asientos a
           where a.sala_id = p_sala and a.asiento = (v_e ->> 'ganador')::smallint;
          if v_uid is not null then
            -- NOC-1 · la Noche la congeló el árbitro al barajar (D-6).
            perform public.anotar_puntos_humanos(
              p_sala, v_uid, (v_e ->> 'mano')::integer,
              (v_e ->> 'sentados')::smallint, coalesce((v_e ->> 'ajilei')::smallint, 0::smallint),
              coalesce((v_e -> 'noche') = 'true'::jsonb, false));
          end if;
        end if;

      when 'salida' then
        select a.* into v_asiento
          from public.partida_asientos a
         where a.sala_id = p_sala and a.asiento = (v_e ->> 'asiento')::smallint
           for update;
        v_monto := (v_e ->> 'monto')::bigint;
        if not found or v_monto is null or v_monto < 0 then
          raise exception 'estado_incoherente' using errcode = 'P0001';
        end if;

        -- Una segunda salida igual no paga.
        if not v_asiento.cobrado then
          if v_monto > 0 then
            v_res := public.aplicar_movimiento(
              v_asiento.uid, 'liberacion_pvp', v_monto,
              'liberacion_pvp:' || p_sala::text || ':' || v_asiento.uid::text || ':salida',
              'sala', p_sala::text, null);
            if v_res.motivo <> 'aplicado' then
              raise exception 'estado_incoherente' using errcode = 'P0001';
            end if;
          end if;
          update public.partida_asientos
             set cobrado = true, pila = 0, liberado = v_monto
           where sala_id = p_sala and asiento = v_asiento.asiento;
        end if;

      when 'recarga' then
        select a.* into v_asiento
          from public.partida_asientos a
         where a.sala_id = p_sala and a.asiento = (v_e ->> 'asiento')::smallint
           for update;
        v_monto := (v_e ->> 'monto')::bigint;
        if not found or v_monto is null or v_monto <= 0 or v_asiento.cobrado or (v_e ->> 'mano') is null then
          raise exception 'estado_incoherente' using errcode = 'P0001';
        end if;

        v_res := public.aplicar_movimiento(
          v_asiento.uid, 'recarga_pvp', -v_monto,
          'recarga_pvp:' || p_sala::text || ':' || v_asiento.uid::text || ':' || ((v_e ->> 'mano')::integer)::text,
          'sala', p_sala::text, null);
        if v_res.motivo = 'saldo_insuficiente' then
          raise exception 'saldo_insuficiente' using errcode = 'P0001';
        elsif v_res.motivo <> 'aplicado' then
          raise exception 'estado_incoherente' using errcode = 'P0001';
        end if;

        update public.partida_asientos
           set entrada = entrada + v_monto, pila = pila + v_monto
         where sala_id = p_sala and asiento = v_asiento.asiento;

      -- MED-1a · la pausa de anuncio, medida. Sin dinero, y LA MEDICIÓN NUNCA TUMBA LA MESA: lo
      -- que no se entiende se anota como `medicion_invalida` y la jugada sigue. Los números se
      -- leen solo si son números JSON: un `::smallint` sobre "x" lanzaría, y el manejador de
      -- abajo lo convertiría en `estado_incoherente`.
      when 'anuncio_inicio', 'anuncio_omitido', 'anuncio_vuelto' then
        v_n_asiento := case when jsonb_typeof(v_e -> 'asiento') = 'number' then (v_e ->> 'asiento')::numeric end;
        v_n_mano    := case when jsonb_typeof(v_e -> 'mano')    = 'number' then (v_e ->> 'mano')::numeric end;
        v_n_ms      := case when jsonb_typeof(v_e -> 'ms')      = 'number' then (v_e ->> 'ms')::numeric end;
        v_valido := v_n_asiento is not null and v_n_asiento = trunc(v_n_asiento) and v_n_asiento between 0 and 4
                and v_n_mano is not null and v_n_mano = trunc(v_n_mano) and v_n_mano between 0 and 2147483647
                and (v_e ->> 'tipo' = 'anuncio_inicio'
                     or (v_n_ms is not null and v_n_ms = trunc(v_n_ms) and v_n_ms between 0 and 2147483647))
                and (v_e ->> 'tipo' <> 'anuncio_vuelto' or coalesce(v_e ->> 'como', '') in ('tope', 'mesa'));
        if v_valido then
          select a.* into v_asiento
            from public.partida_asientos a
           where a.sala_id = p_sala and a.asiento = v_n_asiento::smallint;
          v_valido := found;
        end if;

        if v_valido then
          v_datos := jsonb_build_object('sala', p_sala, 'mano', v_n_mano::integer, 'asiento', v_asiento.asiento);
          if v_e ->> 'tipo' <> 'anuncio_inicio' then
            v_datos := v_datos || jsonb_build_object('ms', v_n_ms::integer);
          end if;
          if v_e ->> 'tipo' = 'anuncio_vuelto' then
            v_datos := v_datos || jsonb_build_object('como', v_e ->> 'como');
          end if;
          insert into public.eventos (jugador_id, tipo, datos)
          values (v_asiento.uid, v_e ->> 'tipo', v_datos);
        else
          -- 1.500 caracteres, o 400 si son multibyte: `datos` no pasa de 2 KB (el check lanzaría).
          v_crudo := left(v_e::text, 1500);
          if octet_length(v_crudo) > 1800 then
            v_crudo := left(v_crudo, 400);
          end if;
          insert into public.eventos (jugador_id, tipo, datos)
          values (null, 'medicion_invalida', jsonb_build_object('sala', p_sala, 'efecto', v_crudo));
        end if;

      when 'partida_terminada' then
        v_fin := true;

      else
        raise exception 'estado_incoherente' using errcode = 'P0001';
    end case;
  end loop;

  if v_fin is distinct from p_terminada then
    raise exception 'estado_incoherente' using errcode = 'P0001';
  end if;

  if jsonb_array_length(p_efectos) > 0 and not public.mesa_cuadra(p_sala) then
    raise exception 'estado_incoherente' using errcode = 'P0001';
  end if;

  if p_terminada and (
       exists (select 1 from public.partida_asientos a where a.sala_id = p_sala and not a.cobrado)
       or public.neto_mesa(p_sala) <> 0
     ) then
    raise exception 'estado_incoherente' using errcode = 'P0001';
  end if;
exception
  -- Una pila negativa, nula o que no es un número: lo mismo que una cuenta que no cuadra.
  when check_violation or not_null_violation or invalid_text_representation then
    raise exception 'estado_incoherente' using errcode = 'P0001';
end
$fn$;

-- Ya nadie llama a la de 5.
drop function public.anotar_puntos_humanos(uuid, uuid, integer, smallint, smallint);


-- ── 9 · Cerraduras y permisos ──────────────────────────────────────────────
-- Como `ajustes_economia` (ECO-1d §10): RLS sin políticas y sin privilegios de tabla para
-- el cliente. Nada entra en Realtime.
alter table public.ajustes_noche enable row level security;
alter table public.noche_cambios enable row level security;

revoke all on table public.ajustes_noche from public, anon, authenticated;
revoke all on table public.noche_cambios from public, anon, authenticated;
revoke all on sequence public.noche_cambios_id_seq from public, anon, authenticated;

-- Internas y del Editor: a nadie.
revoke execute on function public.noche_ventana(timestamptz)                                  from public, anon, authenticated;
revoke execute on function public.noche_interruptor(boolean)                                  from public, anon, authenticated;
revoke execute on function public.noche_horario(smallint, time, time)                         from public, anon, authenticated;
revoke execute on function public.noche_min_sentados(smallint)                                from public, anon, authenticated;
revoke execute on function public.noche_forzar(timestamptz)                                   from public, anon, authenticated;
revoke execute on function public.noche_probadores(uuid[])                                    from public, anon, authenticated;
revoke execute on function public.anotar_puntos_humanos(uuid, uuid, integer, smallint, smallint, boolean)
                                                                                              from public, anon, authenticated;

-- La de la franja.
revoke execute on function public.noche_estado() from public, anon;
grant  execute on function public.noche_estado() to authenticated, service_role;


-- ═══════════════════════════════════════════════════════════════════════════
-- VERIFICACIÓN — correr DESPUÉS del push en el SQL Editor
-- ═══════════════════════════════════════════════════════════════════════════
-- El guion de Victor es `supabase/pruebas/noc1_verificacion.sql`: se pega ENTERO, se corre
-- una vez y se guarda como «NOC-1 · verificación». Devuelve `prueba | resultado | detalle`
-- con el Grupo A (definiciones, permisos, la ventana con instantes fijos y los mandos) y el
-- Grupo B (las sumas vivas contra el libro real). Cada fila debe decir PASA. No deja rastro:
-- lo que toca de `ajustes_noche` y `noche_cambios` lo deshace la excepción `noc1_deshacer`.
--
-- El de datos fabricados (`supabase/pruebas/noc1_datos_verificacion.sql`) NO se pega en el
-- Editor: lo corre sólo `npm run guiones`.
--
-- Copia comentada del guion de Victor, tal como está en `supabase/pruebas/` al escribir esta
-- migración (si difieren, manda el de `supabase/pruebas/`):
-- -- ═══════════════════════════════════════════════════════════════════════════
-- -- AJILEI · NOC-1 · T1 — Verificación de la Noche
-- -- ═══════════════════════════════════════════════════════════════════════════
-- -- Ficha AJILEI_NOC-1_T1_v1.0.md, Tramo A §A.5.
-- -- Migración que verifica: supabase/migrations/20261129160000_noc1_noche.sql.
-- --
-- -- CÓMO SE USA: se pega ENTERO en el SQL Editor DESPUÉS del push y se corre UNA
-- -- vez. Devuelve UNA tabla `prueba | resultado | detalle`: el Grupo A
-- -- (definiciones, permisos, la ventana con instantes fijos, `noche_estado` y los
-- -- mandos) y el Grupo B (las sumas vivas contra el libro real). Cada fila debe
-- -- decir PASA. Guardar la consulta como «NOC-1 · verificación».
-- -- Antes del push lo corre `npm run guiones` contra un Postgres en memoria.
-- --
-- -- NO DEJA RASTRO. No fabrica cuentas ni líneas del libro. Para probar la
-- -- ventana con instantes fijos ENCIENDE la Noche, la fuerza, cambia los
-- -- probadores y llama a los mandos DENTRO de un bloque que se deshace con la
-- -- excepción `noc1_deshacer`: al acabar, `ajustes_noche` y `noche_cambios` están
-- -- como antes, encendida o apagada. Aun así va entre `begin;` y `rollback;`.
-- -- No enseña correos ni uuids.
-- --
-- -- LOS INSTANTES (hora de pared de Chicago → UTC):
-- --   sáb 12-dic-2026 16:00 CST = 22:00Z · 20:00 = dom 13 02:00Z (la primera Noche)
-- --   sáb 13-mar-2027 16:00 CST = 22:00Z · sáb 20-mar-2027 16:00 CDT = 21:00Z (167 h)
-- --   sáb  6-nov-2027 16:00 CDT = 21:00Z · sáb 13-nov-2027 16:00 CST = 22:00Z (169 h)
-- -- ═══════════════════════════════════════════════════════════════════════════
--
-- begin;
--
-- create function pg_temp.noc1_fila(p_o integer, p_c text, p_ok boolean, p_d text)
-- returns jsonb language sql immutable as $fn$
--   select jsonb_build_object('o', p_o, 'c', p_c, 'r', case when coalesce(p_ok, false) then 'PASA' else 'FALLA' end,
--                             'd', coalesce(p_d, '(sin detalle)'))
-- $fn$;
--
-- create function pg_temp.noc1_verificar()
-- returns table (orden integer, prueba text, resultado text, detalle text)
-- language plpgsql
-- as $fn$
-- declare
--   MANDOS constant text[] := array[
--     'public.noche_interruptor(boolean)',
--     'public.noche_horario(smallint, time without time zone, time without time zone)',
--     'public.noche_min_sentados(smallint)',
--     'public.noche_forzar(timestamp with time zone)',
--     'public.noche_probadores(uuid[])'];
--   VENTANA constant text := 'public.noche_ventana(timestamp with time zone)';
--   ESTADO  constant text := 'public.noche_estado()';
--   ANOTAR  constant text := 'public.anotar_puntos_humanos(uuid, uuid, integer, smallint, smallint, boolean)';
--   EFECTOS constant text := 'public.aplicar_efectos(uuid, jsonb, boolean)';
--   -- Un uuid que no es de nadie: sólo se usa como «probador» dentro del bloque que se deshace.
--   PROBADOR constant uuid := 'c0c10000-0000-4000-8000-00000000000e';
--   OTRO constant uuid := 'c0c10000-0000-4000-8000-00000000000f';
--
--   f  jsonb := '[]';
--   v  record;
--   w  record;
--   a  public.ajustes_noche;
--   t1 text; t2 text; t3 text; t4 text; t5 text;
--   n1 bigint; n2 bigint; n3 bigint; n4 bigint;
--   ok1 boolean; ok2 boolean; ok3 boolean; ok4 boolean;
--   d1 timestamptz; d2 timestamptz;
-- begin
--   begin
--     -- ═══ GRUPO A · definiciones y permisos ═══════════════════════════════
--
--     -- ── A1 · las dos tablas, y una sola fila de ajustes ─────────────────
--     select string_agg(c.column_name || ':' || c.data_type, ',' order by c.ordinal_position) into t1
--       from information_schema.columns c where c.table_schema = 'public' and c.table_name = 'ajustes_noche';
--     select string_agg(c.column_name, ',' order by c.ordinal_position) into t2
--       from information_schema.columns c where c.table_schema = 'public' and c.table_name = 'noche_cambios';
--     select count(*) into n1 from public.ajustes_noche;
--     f := f || pg_temp.noc1_fila(1, 'A1 · ajustes_noche con sus 9 columnas y UNA fila; noche_cambios con las suyas',
--               t1 = 'id:boolean,encendida:boolean,dia:smallint,desde:time without time zone,hasta:time without time zone,'
--                    'min_sentados:smallint,forzada_hasta:timestamp with time zone,probadores:ARRAY,actualizada_en:timestamp with time zone'
--               and t2 = 'id,campo,antes,despues,quien,en' and n1 = 1,
--               format('filas=%s · ajustes=%s · cambios=%s', n1, t1 is not null, t2));
--
--     -- ── A2 · los check ──────────────────────────────────────────────────
--     select string_agg(pg_get_constraintdef(k.oid), ' | ' order by k.conname) into t1
--       from pg_constraint k where k.conrelid = 'public.ajustes_noche'::regclass and k.contype = 'c';
--     select pg_get_constraintdef(k.oid) into t2
--       from pg_constraint k where k.conrelid = 'public.libro_puntos'::regclass and k.conname = 'libro_puntos_noche_chk';
--     ok1 := t1 like '%dia >= 1%dia <= 7%' and t1 like '%min_sentados >= 2%min_sentados <= 5%'
--        and t1 like '%desde < hasta%' and t1 like '%desde >= ''04:00:00''%' and t1 like '%(id)%';
--     ok2 := t2 like '%noche = 0%' and t2 like '%origen = ''humanos''%' and t2 like '%noche = (puntos_base + extra)%';
--     f := f || pg_temp.noc1_fila(2, 'A2 · checks: día 1–7, mínimo 2–5, desde < hasta y desde ≥ 04:00; libro: noche = 0 o humanos con base + extra',
--               ok1 and ok2, format('ajustes=%s · libro=%s', coalesce(ok1, false), coalesce(t2, '(no existe)')));
--
--     -- ── A3 · RLS y ningún privilegio de tabla para el cliente ───────────
--     select count(*) into n1 from pg_class c
--      where c.oid in ('public.ajustes_noche'::regclass, 'public.noche_cambios'::regclass) and c.relrowsecurity;
--     select count(*) into n2 from pg_policies p where p.schemaname = 'public' and p.tablename in ('ajustes_noche', 'noche_cambios');
--     select count(*) into n3
--       from unnest(array['anon', 'authenticated']) r, unnest(array['public.ajustes_noche', 'public.noche_cambios']) t,
--            unnest(array['select', 'insert', 'update', 'delete']) p
--      where has_table_privilege(r, t, p);
--     select count(*) into n4 from pg_publication_tables x
--      where x.schemaname = 'public' and x.tablename in ('ajustes_noche', 'noche_cambios');
--     f := f || pg_temp.noc1_fila(3, 'A3 · las dos tablas con RLS, sin políticas, sin privilegios para anon/authenticated y fuera de Realtime',
--               n1 = 2 and n2 = 0 and n3 = 0 and n4 = 0,
--               format('RLS=%s de 2 · políticas=%s · privilegios abiertos=%s · en la publicación=%s', n1, n2, n3, n4));
--
--     -- ── A4 · los cinco mandos: definer, search_path vacío, del Editor ───
--     select count(*) into n1 from unnest(MANDOS) m
--      join pg_proc p on p.oid = to_regprocedure(m)
--      where p.prosecdef and p.proconfig @> array['search_path=""'];
--     select count(*) into n2 from unnest(MANDOS) m
--      where to_regprocedure(m) is not null
--        and (has_function_privilege('anon', m, 'execute') or has_function_privilege('authenticated', m, 'execute'));
--     f := f || pg_temp.noc1_fila(4, 'A4 · noche_interruptor, _horario, _min_sentados, _forzar y _probadores: definer, sin execute para el cliente',
--               n1 = 5 and n2 = 0, format('definer con search_path vacío=%s de 5 · abiertos al cliente=%s', n1, n2));
--
--     -- ── A5 · la ventana es interna; la franja, de authenticated ─────────
--     select p.prosecdef, p.provolatile::text into ok1, t1 from pg_proc p where p.oid = to_regprocedure(VENTANA);
--     select p.prosecdef, p.provolatile::text into ok2, t2 from pg_proc p where p.oid = to_regprocedure(ESTADO);
--     ok3 := to_regprocedure(VENTANA) is not null
--        and not has_function_privilege('anon', VENTANA, 'execute') and not has_function_privilege('authenticated', VENTANA, 'execute');
--     ok4 := to_regprocedure(ESTADO) is not null
--        and has_function_privilege('authenticated', ESTADO, 'execute') and not has_function_privilege('anon', ESTADO, 'execute');
--     t3 := pg_get_function_result(to_regprocedure(ESTADO));
--     f := f || pg_temp.noc1_fila(5, 'A5 · noche_ventana: stable, invoker, para nadie; noche_estado: stable, definer, sólo authenticated, con ahora',
--               not ok1 and t1 = 's' and ok2 and t2 = 's' and ok3 and ok4
--               and t3 = 'TABLE(activa boolean, desde timestamp with time zone, hasta timestamp with time zone, proxima_desde timestamp with time zone, ahora timestamp with time zone)',
--               format('ventana definer=%s %s cerrada=%s · estado definer=%s %s authenticated=%s · forma=%s',
--                      ok1, t1, ok3, ok2, t2, ok4, t3 is not null));
--
--     -- ── A6 · leer_partida trae noche_min, y sigue siendo de service_role ──
--     t1 := pg_get_function_result('public.leer_partida(uuid)'::regprocedure);
--     ok1 := has_function_privilege('service_role', 'public.leer_partida(uuid)', 'execute')
--        and not has_function_privilege('authenticated', 'public.leer_partida(uuid)', 'execute')
--        and not has_function_privilege('anon', 'public.leer_partida(uuid)', 'execute');
--     select p.prosecdef into ok2 from pg_proc p where p.oid = 'public.leer_partida(uuid)'::regprocedure;
--     f := f || pg_temp.noc1_fila(6, 'A6 · leer_partida: las columnas de v1.3 más noche_min smallint; definer; sólo service_role',
--               t1 = 'TABLE(estado jsonb, version integer, vencimiento timestamp with time zone, correspondencia jsonb, abandonos smallint[], saldos bigint[], noche_min smallint)'
--               and ok1 and ok2, format('%s · permisos=%s · definer=%s', t1, ok1, ok2));
--
--     -- ── A7 · la columna del libro ───────────────────────────────────────
--     select c.data_type || ' · nulo=' || c.is_nullable || ' · ' || coalesce(c.column_default, '(sin default)') into t1
--       from information_schema.columns c
--      where c.table_schema = 'public' and c.table_name = 'libro_puntos' and c.column_name = 'noche';
--     f := f || pg_temp.noc1_fila(7, 'A7 · libro_puntos.noche: smallint, not null, default 0',
--               t1 = 'smallint · nulo=NO · 0', coalesce(t1, '(no existe)'));
--
--     -- ── A8 · el libro de humanos: un solo anotar, de 6, y aplicar_efectos que lo llama ──
--     select count(*) into n1 from pg_proc p where p.proname = 'anotar_puntos_humanos' and p.pronamespace = 'public'::regnamespace;
--     select count(*) into n2 from pg_proc p where p.proname = 'aplicar_efectos' and p.pronamespace = 'public'::regnamespace;
--     ok1 := to_regprocedure(ANOTAR) is not null
--        and not has_function_privilege('anon', ANOTAR, 'execute') and not has_function_privilege('authenticated', ANOTAR, 'execute');
--     select p.prosrc like '%anotar_puntos_humanos%' and p.prosrc like '%''noche''%' and p.prosrc like '%manos = a.manos + 1%'
--            and p.prosrc like '%anuncio_vuelto%' and p.prosrc like '%recarga_pvp%'
--       into ok2 from pg_proc p where p.oid = to_regprocedure(EFECTOS);
--     ok3 := not has_function_privilege('authenticated', EFECTOS, 'execute') and not has_function_privilege('anon', EFECTOS, 'execute');
--     f := f || pg_temp.noc1_fila(8, 'A8 · anotar_puntos_humanos: una sola versión (6 argumentos, con p_noche); aplicar_efectos la llama con noche; las dos fuera del cliente',
--               n1 = 1 and n2 = 1 and ok1 and ok2 and ok3,
--               format('anotar=%s versión(es), la de 6 cerrada=%s · aplicar_efectos=%s versión(es), cuerpo=%s, cerrada=%s',
--                      n1, ok1, n2, coalesce(ok2, false), ok3));
--
--     -- ── A9 · las dos sumas vivas incluyen noche ─────────────────────────
--     select p.prosrc like '%new.puntos_base + new.extra + new.noche%' into ok1
--       from pg_proc p where p.oid = 'public.libro_puntos_suma_total()'::regprocedure;
--     select p.prosrc like '%sum(l.puntos_base + l.extra + l.noche)%' into ok2
--       from pg_proc p where p.oid = 'public.semana_maestros(timestamptz, timestamptz)'::regprocedure;
--     f := f || pg_temp.noc1_fila(9, 'A9 · libro_puntos_suma_total y semana_maestros suman puntos_base + extra + noche',
--               ok1 and ok2, format('disparador=%s · semana=%s', coalesce(ok1, false), coalesce(ok2, false)));
--
--     -- ── A10 · cómo está la Noche ahora (informativo) ────────────────────
--     select * into a from public.ajustes_noche x where x.id;
--     select count(*) into n1 from public.noche_cambios;
--     f := f || pg_temp.noc1_fila(10, 'A10 · el estado de hoy: una fila de ajustes (el detalle dice cómo está)',
--               a.id is not null,
--               format('encendida=%s · día %s %s–%s · mínimo %s · forzada=%s · probadores=%s · cambios=%s',
--                      a.encendida, a.dia, a.desde, a.hasta, a.min_sentados,
--                      coalesce((a.forzada_hasta > now())::text, 'no'), cardinality(a.probadores), n1));
--
--     -- ═══ La ventana, con la Noche encendida a mano (se deshace) ══════════
--     update public.ajustes_noche
--        set encendida = true, dia = 6, desde = '16:00', hasta = '20:00', min_sentados = 2,
--            forzada_hasta = null, probadores = '{}'
--      where id;
--
--     -- ── A11 · un segundo antes de la primera Noche ──────────────────────
--     select * into v from public.noche_ventana(timestamptz '2026-12-12 15:59:59 America/Chicago');
--     f := f || pg_temp.noc1_fila(11, 'A11 · sáb 12-dic-2026 15:59:59 de Chicago: no activa; la de las 22:00Z → 02:00Z es la próxima',
--               not v.activa and v.desde = timestamptz '2026-12-12 22:00:00+00' and v.hasta = timestamptz '2026-12-13 02:00:00+00'
--               and v.proxima_desde = v.desde and v.proxima_hasta = v.hasta and not v.forzada and v.min_sentados = 2,
--               format('activa=%s · %s → %s · próxima %s', v.activa, v.desde at time zone 'UTC', v.hasta at time zone 'UTC',
--                      v.proxima_desde at time zone 'UTC'));
--
--     -- ── A12 · las 16:00:00 en punto abren ───────────────────────────────
--     select * into v from public.noche_ventana(timestamptz '2026-12-12 16:00:00 America/Chicago');
--     f := f || pg_temp.noc1_fila(12, 'A12 · 16:00:00 en punto: activa; la próxima es el sábado 19 a las 22:00Z',
--               v.activa and v.desde = timestamptz '2026-12-12 22:00:00+00' and v.hasta = timestamptz '2026-12-13 02:00:00+00'
--               and v.proxima_desde = timestamptz '2026-12-19 22:00:00+00' and v.proxima_hasta = timestamptz '2026-12-20 02:00:00+00',
--               format('activa=%s · %s → %s · próxima %s', v.activa, v.desde at time zone 'UTC', v.hasta at time zone 'UTC',
--                      v.proxima_desde at time zone 'UTC'));
--
--     -- ── A13 · 19:59:59 sigue; 20:00:00 en punto cierra ──────────────────
--     select * into v from public.noche_ventana(timestamptz '2026-12-12 19:59:59 America/Chicago');
--     select * into w from public.noche_ventana(timestamptz '2026-12-12 20:00:00 America/Chicago');
--     f := f || pg_temp.noc1_fila(13, 'A13 · 19:59:59 aún activa; 20:00:00 ya no, y la siguiente es la del 19-dic',
--               v.activa and v.hasta = timestamptz '2026-12-13 02:00:00+00'
--               and not w.activa and w.desde = timestamptz '2026-12-19 22:00:00+00' and w.proxima_desde = w.desde,
--               format('19:59:59 activa=%s · 20:00:00 activa=%s, desde %s', v.activa, w.activa, w.desde at time zone 'UTC'));
--
--     -- ── A14 · marzo de 2027: la semana de 167 h ─────────────────────────
--     select * into v from public.noche_ventana(timestamptz '2027-03-13 17:00:00 America/Chicago');
--     select * into w from public.noche_ventana(timestamptz '2027-03-13 20:00:00 America/Chicago');
--     f := f || pg_temp.noc1_fila(14, 'A14 · sáb 13-mar-2027 16:00 CST = 22:00Z; la del 20 cae a las 16:00 CDT = 21:00Z, 167 h después',
--               v.activa and v.desde = timestamptz '2027-03-13 22:00:00+00' and v.proxima_desde = timestamptz '2027-03-20 21:00:00+00'
--               and not w.activa and w.desde = timestamptz '2027-03-20 21:00:00+00' and w.hasta = timestamptz '2027-03-21 01:00:00+00'
--               and w.desde - v.desde = interval '167 hours',
--               format('13-mar %s · 20-mar %s → %s · %s h', v.desde at time zone 'UTC', w.desde at time zone 'UTC',
--                      w.hasta at time zone 'UTC', extract(epoch from w.desde - v.desde) / 3600));
--
--     -- ── A15 · noviembre de 2027: la semana de 169 h ─────────────────────
--     select * into v from public.noche_ventana(timestamptz '2027-11-06 19:00:00 America/Chicago');
--     select * into w from public.noche_ventana(timestamptz '2027-11-10 12:00:00 America/Chicago');
--     f := f || pg_temp.noc1_fila(15, 'A15 · sáb 6-nov-2027 16:00 CDT = 21:00Z; la del 13 cae a las 16:00 CST = 22:00Z, 169 h después',
--               v.activa and v.desde = timestamptz '2027-11-06 21:00:00+00' and v.hasta = timestamptz '2027-11-07 01:00:00+00'
--               and not w.activa and w.desde = timestamptz '2027-11-13 22:00:00+00' and w.hasta = timestamptz '2027-11-14 02:00:00+00'
--               and w.desde - v.desde = interval '169 hours',
--               format('6-nov %s → %s · 13-nov %s → %s · %s h', v.desde at time zone 'UTC', v.hasta at time zone 'UTC',
--                      w.desde at time zone 'UTC', w.hasta at time zone 'UTC', extract(epoch from w.desde - v.desde) / 3600));
--
--     -- ── A16 · apagada: no activa y todo nulo, aun dentro del horario ────
--     update public.ajustes_noche set encendida = false where id;
--     select * into v from public.noche_ventana(timestamptz '2026-12-12 17:00:00 America/Chicago');
--     f := f || pg_temp.noc1_fila(16, 'A16 · apagada, el sábado a las 17:00: activa = false y desde, hasta y próximas nulas',
--               not v.activa and v.desde is null and v.hasta is null and v.proxima_desde is null and v.proxima_hasta is null
--               and not v.forzada,
--               format('activa=%s · desde=%s · próxima=%s · forzada=%s', v.activa, coalesce(v.desde::text, 'nulo'),
--                      coalesce(v.proxima_desde::text, 'nulo'), v.forzada));
--
--     -- ── A17 · forzada: vale hasta su hora y NO pone activa ──────────────
--     d1 := timestamptz '2026-12-02 12:00:00+00';
--     update public.ajustes_noche set forzada_hasta = d1 + interval '1 hour' where id;
--     select * into v from public.noche_ventana(d1);
--     select * into w from public.noche_ventana(d1 + interval '1 hour');
--     f := f || pg_temp.noc1_fila(17, 'A17 · forzada una hora, apagada: forzada en t, ya no en t + 1 h; activa sigue en false',
--               v.forzada and not v.activa and not w.forzada and not w.activa and v.desde is null,
--               format('t: forzada=%s activa=%s · t+1h: forzada=%s', v.forzada, v.activa, w.forzada));
--
--     -- ── A18 · noche_estado: lo que ve la franja ─────────────────────────
--     update public.ajustes_noche set forzada_hasta = null, probadores = array[PROBADOR] where id;
--     perform set_config('request.jwt.claims', json_build_object('sub', PROBADOR)::text, true);
--     select count(*) into n1 from public.noche_estado();
--     select * into v from public.noche_estado();
--     ok1 := n1 = 1 and not v.activa and v.desde is null and v.hasta is null and v.proxima_desde is null and v.ahora = now();
--     d2 := now() + interval '2 hours';
--     update public.ajustes_noche set forzada_hasta = d2 where id;
--     select * into v from public.noche_estado();
--     ok2 := v.activa and v.desde = now() and v.hasta = d2;
--     perform set_config('request.jwt.claims', json_build_object('sub', OTRO)::text, true);
--     select * into w from public.noche_estado();
--     ok3 := not w.activa and w.hasta is null;
--     update public.ajustes_noche set encendida = true, forzada_hasta = null where id;
--     select * into w from public.noche_estado();
--     select * into v from public.noche_ventana(now());
--     ok4 := w.activa = v.activa and w.hasta = v.hasta and w.proxima_desde = v.proxima_desde and w.ahora = now()
--        and (w.activa or w.desde = w.proxima_desde);
--     perform set_config('request.jwt.claims', '', true);
--     f := f || pg_temp.noc1_fila(18, 'A18 · noche_estado: apagada → todo nulo con la hora; forzada → activa sólo para el probador; encendida → la ventana',
--               ok1 and ok2 and ok3 and ok4,
--               format('apagada=%s · forzada al probador=%s · al que no lo es=%s · encendida=%s', ok1, ok2, ok3, ok4));
--
--     -- ── A19 · los mandos: los rechazos y el rastro ──────────────────────
--     update public.ajustes_noche set encendida = false, forzada_hasta = null, probadores = '{}' where id;
--     select count(*) into n1 from public.noche_cambios;
--     begin t1 := public.noche_forzar(now() + interval '5 hours'); exception when others then t1 := sqlerrm; end;
--     t2 := public.noche_forzar(now() + interval '3 hours');
--     begin t3 := public.noche_horario(6::smallint, '03:00', '05:00'); exception when check_violation then t3 := 'check'; end;
--     begin t4 := public.noche_min_sentados(6::smallint); exception when check_violation then t4 := 'check'; end;
--     begin t5 := public.noche_probadores(array[PROBADOR]); exception when others then t5 := sqlerrm; end;
--     -- Uno detrás de otro: el orden de un `and` no está garantizado.
--     t2 := t2 || ' · ' || public.noche_interruptor(true);
--     t2 := t2 || ' · ' || public.noche_interruptor(true);
--     t2 := t2 || ' · ' || public.noche_interruptor(false);
--     t2 := t2 || ' · ' || public.noche_forzar(null);
--     ok1 := t2 = 'forzada · encendida · sin_cambio · apagada · sin_forzar';
--     select count(*) into n2 from public.noche_cambios;
--     select count(*) into n3 from (select x.campo from public.noche_cambios x order by x.id desc limit 4) u
--      where u.campo in ('encendida', 'forzada_hasta');
--     begin t1 := t1 || ' / ' || public.noche_horario(6::smallint, '20:00', '16:00'); exception when check_violation then t1 := t1 || ' / check'; end;
--     f := f || pg_temp.noc1_fila(19, 'A19 · mandos: forzar > 4 h, horario < 04:00 o al revés, mínimo 6 y un probador sin cuenta se rechazan; cada cambio deja rastro',
--               t1 = 'noche_forzar_tope / check' and t3 = 'check' and t4 = 'check'
--               and t5 = 'noche_probador_desconocido' and ok1 and n2 - n1 = 4 and n3 = 4,
--               format('forzar 5 h/horario al revés → %s · 03:00 → %s · mínimo 6 → %s · probador → %s · forzar 3 h, interruptor ×3, forzar(null) → %s · líneas de rastro +%s',
--                      t1, t3, t4, t5, t2, n2 - n1));
--
--     -- ═══ GRUPO B · las sumas vivas contra el libro real ══════════════════
--
--     -- ── B1 · el libro cuadra: cada total = Σ (base + extra + noche) ─────
--     select count(*) into n1
--       from public.puntos_totales t
--       cross join lateral (
--         select coalesce(sum(l.puntos_base + l.extra + l.noche), 0) as puntos, count(*) as manos
--           from public.libro_puntos l where l.jugador_id = t.jugador_id) s
--      where t.puntos <> s.puntos or t.manos <> s.manos;
--     select count(*) into n2 from public.puntos_totales;
--     f := f || pg_temp.noc1_fila(101, 'B1 · el libro cuadra con la Noche: cada total = Σ (puntos_base + extra + noche) de su libro',
--               n1 = 0, format('totales descuadrados=%s · totales revisados=%s', n1, n2));
--
--     -- ── B2 · las líneas de Noche que hay, y que ninguna es de las IAS ───
--     select count(*) filter (where l.noche > 0), count(*) filter (where l.noche > 0 and l.origen = 'humanos' and l.noche = l.puntos_base + l.extra),
--            count(*) filter (where l.noche > 0 and l.origen = 'ias'), count(*)
--       into n1, n2, n3, n4 from public.libro_puntos l;
--     f := f || pg_temp.noc1_fila(102, 'B2 · toda línea con noche > 0 es de humanos y vale base + extra; ninguna de las IAS',
--               n1 = n2 and n3 = 0, format('líneas=%s · con noche=%s · bien formadas=%s · de las IAS=%s', n4, n1, n2, n3));
--
--     -- ── B3 · «Esta semana» suma la Noche ────────────────────────────────
--     select s.desde, s.hasta into d1, d2 from public.semana_chicago(now()) s;
--     select coalesce(array_agg(format('%s|%s', x.jugador_id, x.cifra) order by x.jugador_id), '{}') into t1
--       from public.semana_maestros(d1, d2) x;
--     select coalesce(array_agg(format('%s|%s', y.jugador_id, y.cifra) order by y.jugador_id), '{}') into t2
--       from (select l.jugador_id, sum(l.puntos_base + l.extra + l.noche)::bigint as cifra
--               from public.libro_puntos l where l.creado_en >= d1 and l.creado_en < d2 group by l.jugador_id) y;
--     f := f || pg_temp.noc1_fila(103, 'B3 · semana_maestros de la semana en curso = Σ (base + extra + noche) escrita a mano',
--               t1 = t2, format('jugadores esta semana=%s · coinciden=%s', cardinality(t1::text[]), t1 = t2));
--
--     perform set_config('request.jwt.claims', '', true);
--     raise exception 'noc1_deshacer';
--   exception when others then
--     if sqlerrm <> 'noc1_deshacer' then
--       f := f || pg_temp.noc1_fila(999, 'X · el guion se detuvo', false, sqlstate || ' · ' || sqlerrm);
--     end if;
--   end;
--
--   return query select (x ->> 'o')::integer, x ->> 'c', x ->> 'r', x ->> 'd' from jsonb_array_elements(f) x;
-- end
-- $fn$;
--
-- select prueba, resultado, detalle
--   from pg_temp.noc1_verificar()
--  order by orden;
--
-- rollback;
-- ── FIN DEL GUION ──────────────────────────────────────────────────────────
