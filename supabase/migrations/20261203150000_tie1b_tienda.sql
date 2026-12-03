-- ═══════════════════════════════════════════════════════════════════════════
-- AJILEI · TIE-1b · Sub-tanda 1b-0 — El servidor de la tienda completa, una vez
-- ═══════════════════════════════════════════════════════════════════════════
-- Ficha AJILEI_TIE-1b_Fase1b-0_Servidor_v1.0.md §1. Verificación:
-- supabase/pruebas/tie1b_verificacion.sql (la de Victor, no escribe nada) y
-- supabase/pruebas/tie1b_datos_verificacion.sql (sólo `npm run guiones`).
-- Informe: docs/reportes/AJILEI_TIE-1b_Fase1b-0_Informe_v1.0.md.
--
-- ── QUÉ TRAE, EN ESTE ORDEN ────────────────────────────────────────────────
--   A · el catálogo: reversos y avatares (tipos, precios, tonos, el gratis,
--       el CHECK de tono por tipo), `comprar_articulo` con la mejora del
--       avatar animado (D-5) y `elegir_tono` con una sola piel por persona;
--   B · Premium: la tabla `premium`, `es_premium` (interna), `mi_premium` y la
--       columna final `premium` en las cinco RPC que devuelven filas de jugador;
--   C · los avatares hechos (`avatares_hechos`, 48 + 6 filas): el «pendiente»
--       se deriva (D-4) con la consulta TIE · 01;
--   D · el tipo `pack` del libro, y su lugar en «Esta semana» de Fortunas;
--   E · los privilegios de `profiles` (R-2): `insert` por columnas y fuera
--       `delete`, `truncate`, `trigger` y `references`.
--
-- ── ADITIVA ────────────────────────────────────────────────────────────────
-- Nada de lo que crea tiene efecto hasta que una pantalla lo use. El cliente
-- publicado no llama a nada nuevo; las RPC de ranking ganan UNA columna al
-- final, que el cliente de hoy ignora (lee por nombre). Lo que cambia para el
-- cliente de hoy es sólo E, y está medido contra lo que el cliente escribe:
-- el Bautizo (`perfilApi.crear`, src/lib/perfilApi.js:49) inserta
-- `id, username` y, con medición, `origen, origen_datos` (src/lib/origen.js:55-62).
-- Nada más del cliente inserta ni borra en `profiles`.
--
-- ── NADA EN `profiles` ─────────────────────────────────────────────────────
-- D-1 (b) y D-6: el reverso de cada jugador viaja en la vista del árbitro y
-- Premium vive en su tabla. Ningún cosmético ni Premium es columna de
-- `profiles`, que cualquier cuenta lee entera (por columnas, INV-83).
--
-- ── NUNCA LANZAN en el camino normal (lección de SAL-B1 A1) ────────────────
-- Como en TIE-1a: cada salida de las que escriben es un motivo cerrado, en `text`.
-- ═══════════════════════════════════════════════════════════════════════════


-- ═══ A · CATÁLOGO: REVERSOS Y AVATARES ═══════════════════════════════════════

-- ── A.1 · Los tipos ────────────────────────────────────────────────────────
create or replace function public.inventario_tipo_valido(p_tipo text)
returns boolean
language sql
immutable
set search_path = ''
as $fn$ select coalesce(p_tipo in ('tapete', 'reverso', 'avatar'), false) $fn$;

comment on function public.inventario_tipo_valido(text) is
  'TIE-1b · Los tipos de artículo que la tienda vende: tapete, reverso, avatar. GEN-1 abre más.';


-- ── A.2 · Los precios (Tienda v1.5, sin cambio de cifra) ───────────────────
-- Reversos: verde 3.000 · negro 5.000 · azul 7.500 · tricolor 25.000. El
-- oficial (el vinotinto de siempre) es gratis: no tiene precio.
-- Avatares: 12 personajes por su id de base (f01…f06, m01…m06), estático
-- `<base>` 7.500 y animado `<base>.animado` 20.000. La MEJORA (12.500) no es
-- un precio del catálogo: la calcula `comprar_articulo` (A.6), y así éste
-- sigue puro e `immutable`.
--   f01 carmen · f02 jennifer · f03 marisela · f04 gabriela · f05 elena · f06 maria
--   m01 omar · m02 claudio · m03 sergio · m04 adrian · m05 alejandro · m06 wilmer
create or replace function public.precio_articulo(p_tipo text, p_articulo text)
returns integer
language sql
immutable
set search_path = ''
as $fn$
  select case p_tipo
    when 'tapete' then
      case p_articulo
        when 'grafito'   then 10000
        when 'azul'      then 15000
        when 'vinotinto' then 25000
        when 'tricolor'  then 50000
      end
    when 'reverso' then
      case p_articulo
        when 'verde'     then 3000
        when 'negro'     then 5000
        when 'azul'      then 7500
        when 'tricolor'  then 25000
      end
    when 'avatar' then
      case
        when p_articulo in ('f01', 'f02', 'f03', 'f04', 'f05', 'f06',
                            'm01', 'm02', 'm03', 'm04', 'm05', 'm06') then 7500
        when p_articulo in ('f01.animado', 'f02.animado', 'f03.animado', 'f04.animado',
                            'f05.animado', 'f06.animado', 'm01.animado', 'm02.animado',
                            'm03.animado', 'm04.animado', 'm05.animado', 'm06.animado') then 20000
      end
  end
$fn$;

comment on function public.precio_articulo(text, text) is
  'TIE-1b · HC de un artículo. Tapete grafito 10000 · azul 15000 · vinotinto 25000 · tricolor 50000. Reverso verde 3000 · negro 5000 · azul 7500 · tricolor 25000. Avatar <base> 7500 · <base>.animado 20000 (12 bases f01…f06, m01…m06). Otro, null (no se vende). La mejora estático → animado la cobra comprar_articulo.';


-- ── A.3 · Qué artículos tienen tonos ───────────────────────────────────────
-- Lo sellado en la lámina 1b-L (§0.3 de la ficha): el reverso verde y el azul
-- con tres tonos; el negro, el tricolor y el oficial, sin. El avatar SIEMPRE
-- (el tono de piel), salvo el gratis «inicial» (D-10), que no tiene piel.
create or replace function public.articulo_con_tonos(p_tipo text, p_articulo text)
returns boolean
language sql
immutable
set search_path = ''
as $fn$
  select coalesce(
       (p_tipo = 'tapete'  and p_articulo in ('grafito', 'azul', 'vinotinto'))
    or (p_tipo = 'reverso' and p_articulo in ('verde', 'azul'))
    or (p_tipo = 'avatar' and p_articulo is distinct from 'inicial'), false)
$fn$;

comment on function public.articulo_con_tonos(text, text) is
  'TIE-1b · Si el artículo tiene tonos: tapete grafito, azul y vinotinto y reverso verde y azul (claro, actual, oscuro); todo avatar de pago (piel t1…t4). El resto (y el avatar «inicial»), no.';


-- ── A.4 · Los tonos de cada tipo ───────────────────────────────────────────
-- Una lista por tipo, y el tono con el que se guarda un artículo comprado sin
-- decirlo. Las usan `comprar_articulo` y `elegir_tono`; el CHECK de A.5
-- repite la misma lista escrita, para que se lea en `pg_constraint`.
create or replace function public.tono_valido(p_tipo text, p_tono text)
returns boolean
language sql
immutable
set search_path = ''
as $fn$
  select coalesce(case
    when p_tipo in ('tapete', 'reverso') then p_tono in ('claro', 'actual', 'oscuro')
    when p_tipo = 'avatar'               then p_tono in ('t1', 't2', 't3', 't4')
  end, false)
$fn$;

comment on function public.tono_valido(text, text) is
  'TIE-1b · Los tonos de cada tipo: tapete y reverso claro · actual · oscuro; avatar t1…t4 (piel). Interna.';

create or replace function public.tono_por_defecto(p_tipo text)
returns text
language sql
immutable
set search_path = ''
as $fn$ select case when p_tipo = 'avatar' then 't1' else 'actual' end $fn$;

comment on function public.tono_por_defecto(text) is
  'TIE-1b · El tono de un artículo con tonos comprado sin decirlo: t1 para el avatar, actual para el resto. Interna.';


-- ── A.5 · El artículo gratis de cada tipo ──────────────────────────────────
-- El reverso oficial, como el tapete verde: no se compra ni tiene fila, y
-- «usarlo» es apagar el que esté en uso. El avatar, igual desde el ajuste S1-1
-- (D-10): su gratis es «inicial», el círculo con la inicial del usuario. Sin
-- precio (comprarlo es 'no_existe'), sin tonos y sin fila: «sin fila en uso».
create or replace function public.articulo_gratis(p_tipo text, p_articulo text)
returns boolean
language sql
immutable
set search_path = ''
as $fn$
  select coalesce((p_tipo = 'tapete' and p_articulo = 'verde')
               or (p_tipo = 'reverso' and p_articulo = 'oficial')
               or (p_tipo = 'avatar' and p_articulo = 'inicial'), false)
$fn$;

comment on function public.articulo_gratis(text, text) is
  'TIE-1b · El artículo gratis del tipo (tapete verde, reverso oficial, avatar inicial): no se compra ni tiene fila; «usarlo» es apagar el que esté en uso.';

-- El CHECK de tono, POR TIPO. Mismo nombre que el de TIE-1a
-- (`tie1a_inventario.sql:59`); la única fila de la base real (un tapete
-- grafito oscuro, T-0 de la Fase 0) lo cumple.
alter table public.inventario drop constraint if exists inventario_tono_chk;
alter table public.inventario add constraint inventario_tono_chk check (
     tono is null
  or (tipo in ('tapete', 'reverso') and tono in ('claro', 'actual', 'oscuro'))
  or (tipo = 'avatar' and tono in ('t1', 't2', 't3', 't4'))
);

comment on column public.inventario.tono is
  'TIE-1b · claro · actual · oscuro (tapete y reverso) o t1…t4 (avatar, la piel); null si el artículo no tiene tonos.';
comment on column public.inventario.tipo is
  'TIE-1b · tapete · reverso · avatar. La lista vive en inventario_tipo_valido().';
comment on column public.inventario.articulo is
  'TIE-1b · El id del catálogo: tapetes (src/config/tapetes.js), reversos (src/config/reversos.js) y avatares <base> / <base>.animado.';


-- ── A.6 · comprar_articulo ─────────────────────────────────────────────────
-- Cuerpo vigente de MOT-1 1d-ii (`mot1_dinero.sql:174-259`), misma firma y
-- nombre. Cambia:
--   · paso 4: el tono se valida contra los del tipo, y sin tono se guarda el
--     de por defecto (`actual`; `t1` en el avatar);
--   · paso 6½ (D-5), sólo para `<base>.animado`:
--       - con la fila del estático de la misma base → MEJORA: se cobra
--         precio(animado) − precio(estático) = 12.500, con la clave de
--         siempre, `compra:<uid>:avatar:<base>.animado`; si no se pidió tono,
--         el del estático;
--       - sin el estático → se cobran los 20.000 y se crean LAS DOS filas en
--         la misma transacción, el estático con el mismo tono y fuera de uso;
--   · paso 8: una sola piel por persona: al comprar el animado con tono
--     explícito, el estático de la base pasa a ese tono.
-- Todo lo demás igual: cerrojo, `limite_dinero('comprar_articulo')`, la clave
-- del libro como segundo cerrojo y la restauración A-1 ('repetido' sin fila
-- devuelve la fila sin cobrar).
create or replace function public.comprar_articulo(p_tipo text, p_articulo text, p_tono text default null)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $fn$
declare
  v_uid      uuid := auth.uid();
  v_precio   integer;
  v_tono     text;
  v_base     text;
  v_estatico public.inventario%rowtype;
  v_res      public.movimiento_resultado;
begin
  -- 1 · sesión
  if v_uid is null or not exists (select 1 from public.profiles p where p.id = v_uid) then
    return 'sin_sesion';
  end if;

  -- 2 · límite
  if not public.contar_intento_dinero('comprar_articulo', public.limite_dinero('comprar_articulo')) then
    return 'limite';
  end if;

  -- 3 · tipo y artículo
  if not public.inventario_tipo_valido(p_tipo) then
    return 'tipo_invalido';
  end if;
  v_precio := public.precio_articulo(p_tipo, p_articulo);
  if v_precio is null then
    return 'no_existe';
  end if;

  -- 4 · el tono, contra los del tipo
  if public.articulo_con_tonos(p_tipo, p_articulo) then
    if p_tono is not null and not public.tono_valido(p_tipo, p_tono) then
      return 'tono_invalido';
    end if;
    v_tono := p_tono;
  elsif p_tono is not null then
    return 'sin_tono';
  end if;

  -- 5 · el cerrojo
  perform 1 from public.billeteras b where b.jugador_id = v_uid for update;

  -- 6 · ya comprado: no se cobra
  if exists (select 1 from public.inventario i
              where i.jugador_id = v_uid and i.tipo = p_tipo and i.articulo = p_articulo) then
    return 'ya_comprado';
  end if;

  -- 6½ · D-5: el animado sobre el estático es una mejora
  if p_tipo = 'avatar' and p_articulo like '%.animado' then
    v_base := left(p_articulo, length(p_articulo) - length('.animado'));
    select i.* into v_estatico from public.inventario i
     where i.jugador_id = v_uid and i.tipo = 'avatar' and i.articulo = v_base;
    if found then
      v_precio := v_precio - public.precio_articulo('avatar', v_base);
      v_tono := coalesce(v_tono, v_estatico.tono);
    end if;
  end if;
  v_tono := case when public.articulo_con_tonos(p_tipo, p_articulo)
                 then coalesce(v_tono, public.tono_por_defecto(p_tipo)) end;

  -- 7 · el cobro. La clave es el segundo cerrojo: con el mismo artículo el
  -- libro devuelve 'repetido' y no cobra.
  --
  -- El doble cerrojo se repara solo (rector, STOP-A1 A-1): 'repetido' sin
  -- fila quiere decir que el jugador ya pagó ese artículo y perdió la fila.
  -- No se le cobra otra vez: se le devuelve la fila, en uso, con el tono que
  -- pide ahora, y la respuesta es 'ok'. Con la fila, 'ya_comprado'.
  v_res := public.aplicar_movimiento(
    v_uid, 'compra', -v_precio::bigint,
    'compra:' || v_uid::text || ':' || p_tipo || ':' || p_articulo,
    'inventario', p_tipo || ':' || p_articulo, 'Tienda · ' || p_tipo || ' ' || p_articulo);

  if v_res.motivo = 'saldo_insuficiente' then
    return 'sin_saldo';
  end if;
  if v_res.motivo = 'repetido' then
    if exists (select 1 from public.inventario i
                where i.jugador_id = v_uid and i.tipo = p_tipo and i.articulo = p_articulo) then
      return 'ya_comprado';
    end if;
  elsif v_res.motivo <> 'aplicado' then
    return v_res.motivo;
  end if;

  -- 8 · comprar lo pone en uso. Dos sentencias: el índice parcial se comprueba
  -- fila a fila y no admitiría encender antes de apagar.
  update public.inventario
     set en_uso = false
   where jugador_id = v_uid and tipo = p_tipo and en_uso;
  insert into public.inventario (jugador_id, tipo, articulo, tono, en_uso)
  values (v_uid, p_tipo, p_articulo, v_tono, true);

  -- 8½ · el animado arrastra al estático: una sola piel por persona, y sin
  -- estático se crea (lo incluye el precio entero, Tienda v1.5 §6).
  if v_base is not null then
    if v_estatico.jugador_id is not null then
      update public.inventario
         set tono = v_tono
       where jugador_id = v_uid and tipo = 'avatar' and articulo = v_base and tono is distinct from v_tono;
    else
      insert into public.inventario (jugador_id, tipo, articulo, tono, en_uso)
      values (v_uid, 'avatar', v_base, v_tono, false)
      on conflict (jugador_id, tipo, articulo) do nothing;
    end if;
  end if;

  return 'ok';
end
$fn$;

comment on function public.comprar_articulo(text, text, text) is
  'TIE-1b · Compra un artículo de la tienda con la billetera (movimiento compra, clave compra:<jugador>:<tipo>:<articulo>) y lo pone en uso. Avatar animado: con el estático cobra la diferencia (12.500); sin él cobra 20.000 y crea las dos filas. Motivo cerrado en text; nunca lanza.';


-- ── A.7 · elegir_tono ──────────────────────────────────────────────────────
-- Cuerpo de TIE-1a (`tie1a_inventario.sql:285-322`). Cambia: el tono se valida
-- contra los del tipo, y en el avatar el tono es UNA piel por persona y base:
-- elegirlo sobre el estático o sobre el animado cambia los dos.
-- Motivos: 'ok' · 'sin_sesion' · 'tipo_invalido' · 'no_existe' · 'sin_tono'
-- · 'tono_invalido' · 'no_comprado'.
create or replace function public.elegir_tono(p_tipo text, p_articulo text, p_tono text)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $fn$
declare
  v_uid  uuid := auth.uid();
  v_base text;
begin
  if v_uid is null or not exists (select 1 from public.profiles p where p.id = v_uid) then
    return 'sin_sesion';
  end if;
  if not public.inventario_tipo_valido(p_tipo) then
    return 'tipo_invalido';
  end if;
  if not public.articulo_gratis(p_tipo, p_articulo) and public.precio_articulo(p_tipo, p_articulo) is null then
    return 'no_existe';
  end if;
  if not public.articulo_con_tonos(p_tipo, p_articulo) then
    return 'sin_tono';
  end if;
  if p_tono is null or not public.tono_valido(p_tipo, p_tono) then
    return 'tono_invalido';
  end if;

  perform 1 from public.billeteras b where b.jugador_id = v_uid for update;

  update public.inventario
     set tono = p_tono
   where jugador_id = v_uid and tipo = p_tipo and articulo = p_articulo;
  if not found then
    return 'no_comprado';
  end if;

  if p_tipo = 'avatar' then
    v_base := case when p_articulo like '%.animado'
                   then left(p_articulo, length(p_articulo) - length('.animado')) else p_articulo end;
    update public.inventario
       set tono = p_tono
     where jugador_id = v_uid and tipo = 'avatar'
       and articulo in (v_base, v_base || '.animado') and tono is distinct from p_tono;
  end if;

  return 'ok';
end
$fn$;

comment on function public.elegir_tono(text, text, text) is
  'TIE-1b · Cambia el tono de un artículo comprado (claro, actual, oscuro; en el avatar t1…t4, y entonces el del estático y el del animado de la base a la vez). Gratis. Motivo cerrado en text; nunca lanza.';

-- `usar_articulo` y `mi_inventario`: sin cambio. Con `tipo = 'avatar'` el
-- índice «uno en uso por tipo» (`inventario_uno_en_uso_idx`) hace lo correcto:
-- usar el animado apaga el estático, que sigue comprado.

revoke execute on function public.tono_valido(text, text)   from public, anon, authenticated;
revoke execute on function public.tono_por_defecto(text)    from public, anon, authenticated;


-- ═══ B · PREMIUM ═════════════════════════════════════════════════════════════

-- ── B.1 · La tabla ─────────────────────────────────────────────────────────
-- Una fila por jugador que alguna vez fue Premium; lo es mientras `hasta` esté
-- en el futuro. La escribe SÓLO PAS-1 (el webhook de Stripe, con
-- `service_role`): aquí no hay política de escritura ni RPC que la toque.
create table if not exists public.premium (
  jugador_id     uuid        primary key references auth.users(id) on delete cascade,
  hasta          timestamptz not null,
  plan           text        not null check (plan in ('mes', 'semestre', 'anio')),
  actualizado_en timestamptz not null default now()
);

comment on table public.premium is
  'TIE-1b · Premium por jugador: lo es mientras hasta > now(). La escribe PAS-1 con service_role; el cliente lee la suya (mi_premium) y la corona de terceros llega por las RPC de ranking y por la vista del árbitro.';

alter table public.premium enable row level security;
revoke all on table public.premium from public, anon, authenticated;
grant  select on table public.premium to authenticated;

drop policy if exists premium_propio_select on public.premium;
create policy premium_propio_select on public.premium
  for select to authenticated
  using (jugador_id = (select auth.uid()));


-- ── B.2 · es_premium (interna) ─────────────────────────────────────────────
-- La usan las RPC de ranking (security definer) y el árbitro (service_role).
-- Sin `execute` para el cliente: recibe un uuid cualquiera.
create or replace function public.es_premium(p_jugador uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $fn$
  select exists (select 1 from public.premium p where p.jugador_id = p_jugador and p.hasta > now())
$fn$;

comment on function public.es_premium(uuid) is
  'TIE-1b · Si el jugador es Premium ahora (hasta > now()). Interna: rankings y árbitro (service_role).';

revoke execute on function public.es_premium(uuid) from public, anon, authenticated;
grant  execute on function public.es_premium(uuid) to service_role;


-- ── B.3 · mi_premium ───────────────────────────────────────────────────────
-- La fila propia (`hasta`, y la hora del servidor `ahora`) o CERO FILAS. El
-- cliente calcula `esPremium = hasta > ahora` con la hora del servidor (INV-91).
create or replace function public.mi_premium()
returns table (hasta timestamptz, ahora timestamptz)
language sql
stable
security invoker
set search_path = ''
as $fn$
  select p.hasta, now()
    from public.premium p
   where p.jugador_id = auth.uid()
$fn$;

comment on function public.mi_premium() is
  'TIE-1b · El Premium del jugador de la sesión: (hasta, ahora del servidor), o cero filas. El cliente decide esPremium = hasta > ahora.';

revoke execute on function public.mi_premium() from public, anon;
grant  execute on function public.mi_premium() to authenticated, service_role;


-- ── B.4 · La corona de terceros: `premium` al final de las RPC de ranking ──
-- Cambia la forma de lo que devuelven, así que `drop` + `create` con el mismo
-- nombre y la misma firma de entrada, y los permisos otra vez (Ruta §9). Los
-- cuerpos son los vigentes (`cfg1b_perfil.sql:225-310` para `ranking_top` y
-- `mini_perfil`; `rnk1a_libro_puntos.sql:611-650` para `ranking_mio`;
-- `rnk2_semana.sql:220-279` para las dos de la semana) con UNA columna más al
-- final. `ranking_semana_top` sigue con EXACTAMENTE las columnas de
-- `ranking_top`.
drop function if exists public.ranking_top(text);
drop function if exists public.ranking_mio(text);
drop function if exists public.mini_perfil(text);
drop function if exists public.ranking_semana_top(text, smallint);
drop function if exists public.ranking_semana_mio(text, smallint);

create function public.ranking_top(p_ranking text)
returns table (puesto integer, username text, cifra bigint, es_tu boolean, pais text, estado text, premium boolean)
language plpgsql
stable
security definer
set search_path = ''
as $fn$
declare
  v_uid   uuid := auth.uid();
  v_corte bigint;
begin
  if v_uid is null then
    return;
  end if;

  if p_ranking = 'maestros' then
    select t.puntos into v_corte
      from public.puntos_totales t
     order by t.puntos desc
    offset 99 limit 1;
    return query
      select (row_number() over (order by t.puntos desc, t.actualizado_en, lower(p.username)))::integer,
             p.username, t.puntos, t.jugador_id = v_uid, p.pais, p.estado, public.es_premium(t.jugador_id)
        from public.puntos_totales t
        join public.profiles p on p.id = t.jugador_id
       where v_corte is null or t.puntos >= v_corte
       order by t.puntos desc, t.actualizado_en, lower(p.username)
       limit 100;

  elsif p_ranking = 'fortunas' then
    select b.saldo into v_corte
      from public.billeteras b
     order by b.saldo desc
    offset 99 limit 1;
    return query
      select (row_number() over (order by b.saldo desc, b.actualizada_en, lower(p.username)))::integer,
             p.username, b.saldo, b.jugador_id = v_uid, p.pais, p.estado, public.es_premium(b.jugador_id)
        from public.billeteras b
        join public.profiles p on p.id = b.jugador_id
       where v_corte is null or b.saldo >= v_corte
       order by b.saldo desc, b.actualizada_en, lower(p.username)
       limit 100;
  end if;
  return;
end
$fn$;

create function public.ranking_mio(p_ranking text)
returns table (puesto integer, total integer, franja smallint, cifra bigint, premium boolean)
language plpgsql
stable
security definer
set search_path = ''
as $fn$
declare
  v_uid    uuid := auth.uid();
  v_cifra  bigint;
  v_puesto integer;
  v_total  integer;
begin
  if v_uid is null then
    return;
  end if;

  if p_ranking = 'maestros' then
    select t.puntos into v_cifra from public.puntos_totales t where t.jugador_id = v_uid;
    if not found then
      return;
    end if;
    v_puesto := public.puesto_maestros(v_uid);
    select count(*) into v_total from public.puntos_totales;

  elsif p_ranking = 'fortunas' then
    select b.saldo into v_cifra from public.billeteras b where b.jugador_id = v_uid;
    if not found then
      return;
    end if;
    v_puesto := public.puesto_fortunas(v_uid);
    select count(*) into v_total from public.billeteras;

  else
    return;
  end if;

  return query
    select v_puesto, v_total, public.ranking_franja(v_puesto, v_total), v_cifra, public.es_premium(v_uid);
end
$fn$;

create function public.mini_perfil(p_username text)
returns table (username text, puesto_maestros integer, puntos bigint, puesto_fortunas integer, saldo bigint,
               pais text, estado text, premium boolean)
language plpgsql
stable
security definer
set search_path = ''
as $fn$
declare
  v_uid    uuid := auth.uid();
  v_id     uuid;
  v_nombre text;
  v_pais   text;
  v_estado text;
  v_puntos bigint;
  v_saldo  bigint;
begin
  if v_uid is null or p_username is null then
    return;
  end if;

  select p.id, p.username, p.pais, p.estado into v_id, v_nombre, v_pais, v_estado
    from public.profiles p
   where lower(p.username) = lower(p_username);
  if not found then
    return;
  end if;

  select t.puntos into v_puntos from public.puntos_totales t where t.jugador_id = v_id;
  select b.saldo  into v_saldo  from public.billeteras b     where b.jugador_id = v_id;

  return query
    select v_nombre, public.puesto_maestros(v_id), v_puntos, public.puesto_fortunas(v_id), v_saldo,
           v_pais, v_estado, public.es_premium(v_id);
end
$fn$;

create function public.ranking_semana_top(p_ranking text, p_atras smallint default 0)
returns table (puesto integer, username text, cifra bigint, es_tu boolean, pais text, estado text, premium boolean)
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
    select r.puesto, r.username, r.cifra, r.jugador_id = v_uid, r.pais, r.estado, public.es_premium(r.jugador_id)
      from public.semana_puestos(p_ranking, v_desde, v_hasta) r
     where r.puesto <= 100
     order by r.puesto;
end
$fn$;

create function public.ranking_semana_mio(p_ranking text, p_atras smallint default 0)
returns table (puesto integer, total integer, franja smallint, cifra bigint, desde timestamptz, hasta timestamptz,
               premium boolean)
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
           r.cifra, v_desde, v_hasta, public.es_premium(v_uid)
      from (select 1) uno
      left join public.semana_puestos(p_ranking, v_desde, v_hasta) r on r.jugador_id = v_uid;
end
$fn$;

revoke execute on function public.ranking_top(text)                  from public, anon;
revoke execute on function public.ranking_mio(text)                  from public, anon;
revoke execute on function public.mini_perfil(text)                  from public, anon;
revoke execute on function public.ranking_semana_top(text, smallint) from public, anon;
revoke execute on function public.ranking_semana_mio(text, smallint) from public, anon;
grant  execute on function public.ranking_top(text)                  to authenticated;
grant  execute on function public.ranking_mio(text)                  to authenticated;
grant  execute on function public.mini_perfil(text)                  to authenticated;
grant  execute on function public.ranking_semana_top(text, smallint) to authenticated;
grant  execute on function public.ranking_semana_mio(text, smallint) to authenticated;


-- ═══ C · AVATARES HECHOS ═════════════════════════════════════════════════════

-- ── C.1 · La tabla del catálogo de producción (D-4) ────────────────────────
-- Una fila por (base, tono, nivel) que ya existe como recurso: nivel 's'
-- (estático) o 'a' (animado). «Pendiente» no se guarda: un animado comprado
-- está en producción si su (base, tono, 'a') no está aquí (consulta TIE · 01).
-- Se produce una vez y queda para todos (Tienda §6). La escribe Victor desde el
-- SQL Editor; el cliente no la lee.
create table if not exists public.avatares_hechos (
  base     text        not null,
  tono     text        not null check (tono in ('t1', 't2', 't3', 't4')),
  nivel    text        not null check (nivel in ('s', 'a')),
  hecho_en timestamptz not null default now(),
  primary key (base, tono, nivel)
);

comment on table public.avatares_hechos is
  'TIE-1b · Los avatares que ya existen como recurso: (base, tono, nivel s/a). Un animado comprado sin su fila ''a'' está pendiente (consulta TIE · 01). La escribe Victor en el SQL Editor; ningún cliente la lee.';

alter table public.avatares_hechos enable row level security;
revoke all on table public.avatares_hechos from public, anon, authenticated;

-- ── C.2 · La siembra: los 48 estáticos y los 6 animados hechos hoy ─────────
insert into public.avatares_hechos (base, tono, nivel)
select b, t, 's'
  from unnest(array['f01', 'f02', 'f03', 'f04', 'f05', 'f06', 'm01', 'm02', 'm03', 'm04', 'm05', 'm06']) b,
       unnest(array['t1', 't2', 't3', 't4']) t
on conflict do nothing;

insert into public.avatares_hechos (base, tono, nivel)
values ('f01', 't1', 'a'), ('f03', 't2', 'a'), ('f06', 't4', 'a'),
       ('m02', 't2', 'a'), ('m05', 't3', 'a'), ('m06', 't3', 'a')
on conflict do nothing;


-- ═══ D · EL TIPO `pack` ══════════════════════════════════════════════════════

-- ── D.1 · El tipo en el libro ──────────────────────────────────────────────
-- La lista vive en UN sitio (eco1a_libro §3) y se amplía quitando y poniendo la
-- restricción. La de `tut1_guiada.sql:48-56`, más `pack`. Ninguna RPC escribe
-- `pack`: lo escribirá PAS-1 (webhook con service_role, clave
-- `stripe:<session_id>`).
alter table public.movimientos drop constraint if exists movimientos_tipo_chk;
alter table public.movimientos add constraint movimientos_tipo_chk check (tipo in (
  'bono_bienvenida', 'constancia', 'video',
  'entrada_ia', 'recarga_ia', 'salida_ia', 'abandono_ia',
  'compra', 'ajuste_admin',
  'garantia_pvp', 'liberacion_pvp', 'resultado_pvp', 'recarga_pvp',
  'consulta',
  'premio_guiada',
  'pack'
));

-- ── D.2 · El índice de la semana, con `pack` ───────────────────────────────
-- `rnk2_semana.sql:94-98`: el tipo que cuenta entra en el predicado.
drop index if exists public.movimientos_semana_idx;
create index movimientos_semana_idx
  on public.movimientos (creado_en)
  where tipo in ('salida_ia', 'abandono_ia', 'liberacion_pvp', 'constancia', 'video', 'premio_guiada', 'pack');

-- ── D.3 · «Esta semana» de Las grandes fortunas, con `pack` ────────────────
-- Cuerpo de `rnk2_semana.sql:146-187`; `pack` entra en los sueltos (Rankings
-- v1.4 §5, confirmado por Victor el 2-dic). `compra` sigue sin contar.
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
       and m.tipo in ('constancia', 'video', 'premio_guiada', 'pack')
       and m.monto > 0
  )
  select l.jugador_id, sum(l.monto)::bigint, max(l.en)
    from lineas l
   group by l.jugador_id
$fn$;

revoke execute on function public.semana_fortunas(timestamptz, timestamptz) from public, anon, authenticated;


-- ═══ E · PRIVILEGIOS DE `profiles` (R-2) ═════════════════════════════════════
-- T-1b de la Fase 0: `anon` y `authenticated` tenían `insert` sobre las nueve
-- columnas y, a nivel de tabla, `delete`, `truncate`, `trigger` y
-- `references` (los privilegios por defecto de Supabase). La RLS ya impedía
-- insertar otra fila que la propia y borrar nada, pero el privilegio dejaba
-- escribir al alta columnas que el cliente no escribe (`nombre_cambiado_en`,
-- `pais`, `created_at`…).
--
-- Lo que el cliente escribe de verdad al registrarse (el Bautizo,
-- `perfilApi.crear`, src/lib/perfilApi.js:49): `id`, `username` y, con
-- medición (MED-1a T2), `origen` y `origen_datos`. No hay disparador ni RPC que
-- cree la fila: es ese `insert`, bajo `profiles_insert_propio`
-- (`0001_sup2a_identidad.sql:190-193`, `auth.uid() = id`).
--
-- «Eliminar cuenta» (CFG-1 1c) no borra desde el cliente: llama a la Edge
-- Function `eliminar_cuenta` (src/lib/cuentaApi.js:55), que con la llave de
-- servicio hace `auth.admin.deleteUser(uid)` (supabase/functions/eliminar_cuenta,
-- :133) y `profiles` se va en cascada desde `auth.users`. Ningún camino del
-- cliente hace `delete` sobre `profiles`: se revoca también `delete`.
-- `anon` no recibe nada: la política exige `auth.uid()`.
revoke insert on public.profiles from public, anon, authenticated;
grant  insert (id, username, origen, origen_datos) on public.profiles to authenticated;
revoke delete, truncate, trigger, references on public.profiles from public, anon, authenticated;
