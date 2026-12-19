-- ═══════════════════════════════════════════════════════════════════════════
-- AJILEI · GEN-1 · Tanda 1b + 1c · Tramo A — El enlace personal, la invitación y el bono
-- ═══════════════════════════════════════════════════════════════════════════
-- Ficha AJILEI_GEN-1_Tanda1bc_v1.0.md §2 (A.1). Diagnóstico: docs/reportes/
-- AJILEI_GEN-1_Fase0_Informe_v1.0.md §B3.4, §B4. Verificación: supabase/pruebas/
-- gen1_verificacion.sql (la de Victor) y gen1_datos_verificacion.sql (sólo `npm run guiones`).
--
-- Se aplica con `npx supabase db push --remote`, en la transacción implícita de la CLI. Sin
-- deploy: ninguna Edge Function cambia (`partida` tampoco: la primera mano se engancha con
-- disparadores sobre las dos tablas que ya escribe el SQL, §8).
--
--   1 · Los tipos `premio_invitacion` (invitado) y `premio_invitador` en `movimientos_tipo_chk`.
--   2 · Las tablas: `enlaces_invitacion`, `invitaciones` y `premios_invitacion`.
--   3 · Las cifras: `premio_invitacion_hc()`, `tope_invitaciones()` y `limite_dinero`.
--   4 · `generar_codigo_invitacion()`.
--   5 · El premio del invitado: `cobrar_invitacion_alta`, desde `al_crear_perfil`.
--   6 · El premio del invitador: `cobrar_invitador_si_toca`.
--   7 · `guiada_premio_invitacion`, por la huella.
--   8 · «Cerró su primera mano»: los dos disparadores.
--   9 · «Esta semana»: los dos tipos entran como sueltos.
--  10 · Las cuatro RPC del cliente.
--  11 · `registrar_evento` con `invitacion_enviada`.
--  12 · Cerraduras, permisos y Realtime.
--
-- ── LA REGLA (ficha §1, D-1 y D-2) ─────────────────────────────────────────
--   · Paga sólo `?inv=`: el código del enlace viaja en `profiles.origen_datos.inv` (lo escribe
--     el Bautizo; el cliente nunca dice QUIÉN lo invitó: lo resuelve el servidor por el código).
--   · El invitado cobra 1.000 HC al registrarse, una vez por persona (huella del correo
--     canónico, como el bono y la guiada). Lo paga el disparador del alta: el cliente no llama
--     a nada que pague.
--   · El invitador cobra 1.000 HC cuando el amigo CIERRA su primera mano (la señal de MED 02),
--     hasta 20 amigos. El amigo 21 cobra su bienvenida igual; al invitador no le llega nada.
--   · Ni la misma persona (misma huella) ni un código que no existe pagan; queda anotado en
--     `invitaciones.estado` y el alta sigue (regla de MED-1a: la medición nunca tumba el alta).
--
-- ── LA DOCTRINA DE ECO-1, QUE AQUÍ SE REPITE ──────────────────────────────
-- 1. El dinero sólo pasa por `aplicar_movimiento`, con clave idempotente.
-- 2. Ninguna RPC del cliente recibe un uuid: todo cuelga de `auth.uid()`.
-- 3. Sin `raise` en los caminos de negocio; las internas del alta y de la mano NUNCA lanzan.
-- 4. Las RPC devuelven `jsonb` con todos los campos rellenos.
-- 5. Ninguna tabla nueva entra en Realtime.
--
-- ── IDEMPOTENCIA DEL ARCHIVO ──────────────────────────────────────────────
-- `if not exists`, `create or replace` y `drop … if exists`: se puede volver a pasar entero.
-- ═══════════════════════════════════════════════════════════════════════════


-- ── 1 · Los dos tipos nuevos del libro ─────────────────────────────────────
-- La lista vive en UN sitio (eco1a_libro §3) y se amplía quitando y poniendo la restricción en la
-- misma migración que la estrena. La de `20261203150000_tie1b_tienda.sql:705-714`, más los dos.
alter table public.movimientos drop constraint if exists movimientos_tipo_chk;
alter table public.movimientos add constraint movimientos_tipo_chk check (tipo in (
  'bono_bienvenida', 'constancia', 'video',
  'entrada_ia', 'recarga_ia', 'salida_ia', 'abandono_ia',
  'compra', 'ajuste_admin',
  'garantia_pvp', 'liberacion_pvp', 'resultado_pvp', 'recarga_pvp',
  'consulta',
  'premio_guiada',
  'pack',
  'premio_invitacion',
  'premio_invitador'
));


-- ── 2 · Las tablas ─────────────────────────────────────────────────────────
-- ── 2.1 · El enlace de cada cuenta ─────────────────────────────────────────
-- Un código corto y estable por cuenta: seis letras del alfabeto de las salas (sin I, O, 0 ni 1).
-- Nunca el correo ni el `username`. Se borra con la cuenta: el enlace de una cuenta borrada deja
-- de pagar (el código pasa a `codigo_invalido`).
create table if not exists public.enlaces_invitacion (
  jugador_id uuid        primary key references public.profiles(id) on delete cascade,
  codigo     text        not null unique,
  creado_en  timestamptz not null default now(),

  constraint enlaces_invitacion_codigo_chk check (codigo ~ '^[A-HJ-NP-Z2-9]{6}$')
);

comment on table public.enlaces_invitacion is
  'GEN-1 1b · El código del enlace personal ?inv= de cada cuenta. Lo crea mi_enlace_invitacion() la primera vez; el cliente sólo lee el suyo.';

-- ── 2.2 · Cada alta que llegó con un código ────────────────────────────────
-- Una fila por invitado (la clave), escrita por `cobrar_invitacion_alta` en el alta.
--   estado  registrado      el invitado cobró; el invitador cobra cuando el amigo cierre su
--                           primera mano
--           pagada          el invitador cobró (`pagada_en`); `visto` dice si ya vio el aviso
--           tope            el invitador ya tenía 20: el amigo cobró, él no
--           misma_huella    el invitado es la misma persona que el invitador: nadie cobra
--           codigo_invalido el código no es de ninguna cuenta: nadie cobra
--           ya_cobrada      esta persona ya cobró una invitación (otra cuenta, mismo correo)
-- `invitador_id` es nulo con `codigo_invalido`, y pasa a nulo si el invitador borra su cuenta.
create table if not exists public.invitaciones (
  invitado_id  uuid        primary key references public.profiles(id) on delete cascade,
  invitador_id uuid        null references public.profiles(id) on delete set null,
  codigo       text        not null,
  creado_en    timestamptz not null default now(),
  estado       text        not null,
  pagada_en    timestamptz null,
  visto        boolean     not null default false,

  constraint invitaciones_codigo_chk check (codigo ~ '^[A-HJ-NP-Z2-9]{6}$'),
  constraint invitaciones_estado_chk check (estado in
    ('registrado', 'pagada', 'tope', 'misma_huella', 'codigo_invalido', 'ya_cobrada'))
);

create index if not exists invitaciones_invitador_idx on public.invitaciones (invitador_id, estado);

comment on table public.invitaciones is
  'GEN-1 1c · Cada alta que llegó con ?inv=: quién invitó, qué pasó y si el invitador ya cobró y vio el aviso. Escriben sólo cobrar_invitacion_alta, cobrar_invitador_si_toca y marcar_invitaciones_vistas.';

-- ── 2.3 · Quién ya cobró como invitado ─────────────────────────────────────
-- Una fila por persona: la huella del correo canónico. SIN FK, a propósito y como
-- `bonos_bienvenida` y `premios_guiada`: borrar la cuenta y volver con el mismo correo no
-- vuelve a cobrar. Es también lo que mira la guiada para el tramo `invitado` (§7).
create table if not exists public.premios_invitacion (
  huella       text        primary key,
  jugador_id   uuid        not null,
  invitador_id uuid        not null,
  cobrado_en   timestamptz not null default now()
);

comment on table public.premios_invitacion is
  'GEN-1 1c · Huella sha256 del correo canónico de quien cobró el premio de invitado. Sin FK a propósito: sobrevive al borrado de la cuenta. RLS sin políticas.';


-- ── 3 · Las cifras ─────────────────────────────────────────────────────────
-- Las dos viven AQUÍ y en ningún otro sitio del SQL (molde `bono_bienvenida_hc`). El banco
-- imitado las copia (`src/dev/bancoImitado.js`).
create or replace function public.premio_invitacion_hc()
returns bigint language sql immutable set search_path = ''
as $fn$ select 1000::bigint $fn$;

comment on function public.premio_invitacion_hc() is
  'GEN-1 · El premio de invitación en HC: 1.000 al invitado al registrarse y 1.000 al invitador cuando el amigo cierra su primera mano (D-2).';

create or replace function public.tope_invitaciones()
returns integer language sql immutable set search_path = ''
as $fn$ select 20 $fn$;

comment on function public.tope_invitaciones() is
  'GEN-1 · Cuántos amigos le pagan al invitador como mucho (D-2).';

-- El cuerpo de `20261121150000_tut1_guiada.sql` (la última que la definió) con las dos RPC del
-- cliente que escriben: crear el enlace la primera vez y marcar el aviso como visto.
create or replace function public.limite_dinero(p_funcion text)
returns integer language sql immutable set search_path = ''
as $fn$
  select case p_funcion
           when 'sentarse_ia'                then 10
           when 'recargar_ia'                then 20
           when 'salir_ia'                   then 30
           when 'recoger_mesa_ia'            then 10
           when 'marcar_ingreso'             then 6
           when 'pedir_boleto'               then 10
           when 'cobrar_boleto'              then 20
           when 'crear_sala'                 then 10
           when 'unirse_sala'                then 10
           when 'consultar_mano'             then 30
           when 'comprar_articulo'           then 30
           when 'cobrar_guiada'              then 5
           when 'mi_enlace_invitacion'       then 10
           when 'marcar_invitaciones_vistas' then 10
         end
$fn$;


-- ── 4 · El código ──────────────────────────────────────────────────────────
-- Seis letras del alfabeto de las salas (`src/config/salas.js`): 32 signos, unos 10⁹ códigos.
-- Reintenta mientras choque con uno que ya existe; la carrera entre dos altas simultáneas la
-- cierra el `unique` de la tabla y el `on conflict` de quien inserta (§10).
create or replace function public.generar_codigo_invitacion()
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $fn$
declare
  ALFABETO constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_codigo text;
begin
  for i in 1..20 loop
    select string_agg(substr(ALFABETO, 1 + floor(random() * 32)::integer, 1), '')
      into v_codigo
      from generate_series(1, 6);
    if not exists (select 1 from public.enlaces_invitacion e where e.codigo = v_codigo) then
      return v_codigo;
    end if;
  end loop;
  return null;
end
$fn$;


-- ── 5 · El premio del invitado, en el alta ─────────────────────────────────
-- La llama `al_crear_perfil` después de `abrir_billetera`, con `origen_datos ->> 'inv'`. Devuelve
-- el estado que anotó (o nulo si no había código con forma), y NUNCA LANZA: todo va en un bloque
-- con `exception`, que deshace sólo lo suyo (el pago incluido) y deja seguir el alta.
--
-- El orden:
--   1. sin código con forma → nada (ni fila ni evento: no es una invitación);
--   2. la huella del invitado; sin correo → nada (no hay persona que marcar);
--   3. el código → el invitador. No existe → `codigo_invalido`;
--   4. la huella del invitador = la del invitado → `misma_huella`;
--   5. la huella ya cobró → `ya_cobrada`;
--   6. la marca (`on conflict do nothing`: dos altas del mismo correo en el mismo instante no
--      cobran dos veces) y el dinero, con `clave_idem = 'invitacion:' || huella`;
--   7. si el libro no lo anota, la marca se retira y no queda fila: sin pago del invitado no hay
--      premio del invitador. Si la clave ya estaba, esa persona ya cobró: `ya_cobrada`.
-- Cada estado deja su fila en `invitaciones` y el evento `invitado_registrado { estado }`.
create or replace function public.cobrar_invitacion_alta(p_uid uuid, p_inv text)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $fn$
declare
  v_correo    text;
  v_huella    text;
  v_invitador uuid;
  v_correo_i  text;
  v_estado    text;
  v_res       public.movimiento_resultado;
begin
  if p_uid is null or p_inv is null or p_inv !~ '^[A-HJ-NP-Z2-9]{6}$' then
    return null;
  end if;

  begin
    if exists (select 1 from public.invitaciones i where i.invitado_id = p_uid) then
      return (select i.estado from public.invitaciones i where i.invitado_id = p_uid);
    end if;

    select u.email into v_correo from auth.users u where u.id = p_uid;
    if v_correo is null or btrim(v_correo) = '' then
      raise warning 'GEN-1: % llegó con invitación y no tiene correo; sin premio', p_uid;
      return null;
    end if;
    v_huella := public.huella_correo(v_correo);

    select e.jugador_id into v_invitador from public.enlaces_invitacion e where e.codigo = p_inv;
    if not found then
      v_estado := 'codigo_invalido';
      v_invitador := null;
    else
      select u.email into v_correo_i from auth.users u where u.id = v_invitador;
      if v_invitador = p_uid
         or (v_correo_i is not null and public.huella_correo(v_correo_i) = v_huella) then
        v_estado := 'misma_huella';
      elsif exists (select 1 from public.premios_invitacion p where p.huella = v_huella) then
        v_estado := 'ya_cobrada';
      else
        insert into public.premios_invitacion (huella, jugador_id, invitador_id)
        values (v_huella, p_uid, v_invitador)
        on conflict (huella) do nothing;
        if not found then
          v_estado := 'ya_cobrada';
        else
          v_res := public.aplicar_movimiento(
            p_uid, 'premio_invitacion', public.premio_invitacion_hc(),
            'invitacion:' || v_huella, 'invitaciones', p_uid::text, null);
          if v_res.motivo in ('repetido', 'clave_en_uso') then
            v_estado := 'ya_cobrada';
          elsif not v_res.aplicado then
            delete from public.premios_invitacion where huella = v_huella;
            raise warning 'GEN-1: el premio de invitado de % no se aplicó (%)', p_uid, v_res.motivo;
            return null;
          else
            v_estado := 'registrado';
          end if;
        end if;
      end if;
    end if;

    insert into public.invitaciones (invitado_id, invitador_id, codigo, estado)
    values (p_uid, v_invitador, p_inv, v_estado)
    on conflict (invitado_id) do nothing;

    insert into public.eventos (jugador_id, tipo, datos)
    values (p_uid, 'invitado_registrado', jsonb_build_object('estado', v_estado));

    return v_estado;
  exception when others then
    raise warning 'GEN-1: cobrar_invitacion_alta falló para % (% · %); el alta sigue sin premio', p_uid, sqlstate, sqlerrm;
    return null;
  end;
end
$fn$;

comment on function public.cobrar_invitacion_alta(uuid, text) is
  'GEN-1 1c · Interna. Paga 1.000 HC al invitado en el alta (una vez por huella) y anota la invitación. La llama al_crear_perfil. Nunca lanza.';

-- `al_crear_perfil` (eco1a_libro §9) con el premio del invitado DESPUÉS de la billetera y su
-- bono. Las dos internas capturan todo; esta red de la red sigue igual.
create or replace function public.al_crear_perfil()
returns trigger
language plpgsql
security definer
set search_path = ''
as $fn$
begin
  perform public.abrir_billetera(new.id);
  perform public.cobrar_invitacion_alta(new.id, new.origen_datos ->> 'inv');
  return null;
exception when others then
  -- `abrir_billetera` y `cobrar_invitacion_alta` ya capturan todo; esto es la red de la red.
  raise warning 'ECO-1a: al_crear_perfil falló para % (% · %)', new.id, sqlstate, sqlerrm;
  return null;
end
$fn$;


-- ── 6 · El premio del invitador ────────────────────────────────────────────
-- Lo llaman los dos disparadores de la primera mano (§8) con la cuenta que la cerró. Sólo hace
-- algo si esa cuenta tiene su invitación en `registrado`; si no, vuelve sin tocar nada (es el
-- caso de casi todas las manos: una búsqueda por clave primaria).
--
-- El tope se cuenta en el LIBRO, no en `invitaciones`: las líneas `premio_invitador` del
-- invitador. Una fila de `invitaciones` se va con la cuenta del amigo si éste la borra; la línea
-- del libro se queda mientras exista el invitador, y así el tope no se reabre borrando amigos.
-- La billetera del invitador se bloquea antes de contar: dos amigos cerrando su primera mano a
-- la vez van en fila y no pueden pasar los dos de 19 a 20.
--
-- NUNCA LANZA: corre dentro de la transacción que cierra una mano, y una mano no se pierde por
-- un premio. Si algo falla, se deshace sólo lo suyo, queda `registrado` y lo reintenta la
-- próxima primera mano de otra mesa.
create or replace function public.cobrar_invitador_si_toca(p_invitado uuid)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $fn$
declare
  v_inv public.invitaciones;
  v_n   integer;
  v_res public.movimiento_resultado;
begin
  if p_invitado is null then
    return null;
  end if;
  begin
    select i.* into v_inv from public.invitaciones i
     where i.invitado_id = p_invitado and i.estado = 'registrado'
       for update;
    if not found or v_inv.invitador_id is null then
      return null;
    end if;

    perform 1 from public.billeteras b where b.jugador_id = v_inv.invitador_id for update;
    if not found then
      return null;
    end if;

    select count(*) into v_n from public.movimientos m
     where m.jugador_id = v_inv.invitador_id and m.tipo = 'premio_invitador';
    if v_n >= public.tope_invitaciones() then
      update public.invitaciones set estado = 'tope' where invitado_id = p_invitado;
      return 'tope';
    end if;

    v_res := public.aplicar_movimiento(
      v_inv.invitador_id, 'premio_invitador', public.premio_invitacion_hc(),
      'invitador:' || p_invitado::text, 'invitaciones', p_invitado::text, null);
    if not (v_res.aplicado or v_res.motivo = 'repetido') then
      raise warning 'GEN-1: el premio del invitador por % no se aplicó (%)', p_invitado, v_res.motivo;
      return v_res.motivo;
    end if;

    update public.invitaciones
       set estado = 'pagada', pagada_en = now(), visto = false
     where invitado_id = p_invitado;

    insert into public.eventos (jugador_id, tipo, datos)
    values (v_inv.invitador_id, 'invitador_pagado', jsonb_build_object('n', v_n + 1));

    return 'pagada';
  exception when others then
    raise warning 'GEN-1: cobrar_invitador_si_toca falló para % (% · %); la mano sigue', p_invitado, sqlstate, sqlerrm;
    return null;
  end;
end
$fn$;

comment on function public.cobrar_invitador_si_toca(uuid) is
  'GEN-1 1c · Interna. Si la cuenta llegó invitada y su invitación está en registrado, paga 1.000 HC al invitador (tope 20, contado en el libro). La llaman los disparadores de la primera mano. Nunca lanza.';


-- ── 7 · La guiada: el tramo `invitado`, por la huella ──────────────────────
-- La redefinición que `20261121150000_tut1_guiada.sql:157-163` dejó prevista: el premio de
-- invitado se mira en `premios_invitacion` por la huella del correo de la cuenta, no en el libro
-- de la cuenta. Así borrar la cuenta y volver con el mismo correo sigue siendo «invitado» (tope de
-- 2.000 del Tutorial §1.5), igual que el bono.
create or replace function public.guiada_premio_invitacion(p_uid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $fn$
  select exists (
    select 1
      from auth.users u
      join public.premios_invitacion p on p.huella = public.huella_correo(u.email)
     where u.id = p_uid and u.email is not null and btrim(u.email) <> '')
$fn$;


-- ── 8 · «Cerró su primera mano» ────────────────────────────────────────────
-- La señal es la de MED 02 y la de la guiada (`guiada_mano_jugada`): CERRÓ al menos una mano.
--   · contra las IAS: `mesas_ia.mano_informada` pasa de 0 a ≥ 1. La escribe `informar_pila`
--     (`20261024191731_rnk1a_libro_puntos.sql:455`), al anotar el fin de una mano;
--   · contra personas: `partida_asientos.manos` pasa de 0 a ≥ 1. La escribe `aplicar_efectos`
--     con cada `mano_cerrada` (`20261129160000_noc1_noche.sql:495`), que llama `guardar_jugada`.
-- En vez de tocar esas dos funciones (y repetir sus cuerpos largos), un disparador `after update`
-- en cada tabla, con la guarda «sólo cuando pasa de 0 a ≥ 1» en su `when`: el resto de las manos
-- ni siquiera entra en la función. Ningún protegido, ninguna Edge Function.
create or replace function public.al_cerrar_primera_mano_ia()
returns trigger
language plpgsql
security definer
set search_path = ''
as $fn$
begin
  perform public.cobrar_invitador_si_toca(new.jugador_id);
  return null;
exception when others then
  raise warning 'GEN-1: al_cerrar_primera_mano_ia falló para % (% · %)', new.jugador_id, sqlstate, sqlerrm;
  return null;
end
$fn$;

create or replace function public.al_cerrar_primera_mano_pvp()
returns trigger
language plpgsql
security definer
set search_path = ''
as $fn$
begin
  perform public.cobrar_invitador_si_toca(new.uid);
  return null;
exception when others then
  raise warning 'GEN-1: al_cerrar_primera_mano_pvp falló para % (% · %)', new.uid, sqlstate, sqlerrm;
  return null;
end
$fn$;

drop trigger if exists mesas_ia_primera_mano_trg on public.mesas_ia;
create trigger mesas_ia_primera_mano_trg
  after update of mano_informada on public.mesas_ia
  for each row
  when (old.mano_informada = 0 and new.mano_informada >= 1)
  execute function public.al_cerrar_primera_mano_ia();

drop trigger if exists partida_asientos_primera_mano_trg on public.partida_asientos;
create trigger partida_asientos_primera_mano_trg
  after update of manos on public.partida_asientos
  for each row
  when (old.manos = 0 and new.manos >= 1 and new.uid is not null)
  execute function public.al_cerrar_primera_mano_pvp();


-- ── 9 · «Esta semana», con los dos premios ─────────────────────────────────
-- La regla unificada de POST-1 (D-2): todo lo que le suma monedas al jugador cuenta. Los dos
-- premios entran como sueltos, en los dos sitios donde vive la lista
-- (`20261210230000_post1_semana.sql:33-36`): el predicado del índice y el cuerpo.
drop index if exists public.movimientos_semana_idx;
create index movimientos_semana_idx
  on public.movimientos (creado_en)
  where tipo in ('salida_ia', 'abandono_ia', 'liberacion_pvp',
                 'constancia', 'video', 'premio_guiada', 'pack', 'bono_bienvenida',
                 'premio_invitacion', 'premio_invitador');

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
       and m.tipo in ('constancia', 'video', 'premio_guiada', 'pack', 'bono_bienvenida', 'premio_invitacion', 'premio_invitador')
       and m.monto > 0
  )
  select l.jugador_id, sum(l.monto)::bigint, max(l.en)
    from lineas l
   group by l.jugador_id
$fn$;


-- ── 10 · Lo que el cliente pide ────────────────────────────────────────────
-- ── 10.1 · Mi enlace ───────────────────────────────────────────────────────
-- Lo crea la primera vez y después lo devuelve igual. La URL la arma el cliente
-- (`https://ajilei.io/?inv=` + código): aquí sólo el código.
--   { "estado": "ok", "codigo": "K7Q2M9" }
--   { "estado": "sin_sesion" | "sin_perfil" | "limite" | "error", "codigo": null }
-- El límite por minuto cuenta sólo cuando hay que crearlo: leer el que ya existe no escribe.
create or replace function public.mi_enlace_invitacion()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $fn$
declare
  v_uid    uuid := auth.uid();
  v_codigo text;
begin
  if v_uid is null then
    return jsonb_build_object('estado', 'sin_sesion', 'codigo', null);
  end if;
  select e.codigo into v_codigo from public.enlaces_invitacion e where e.jugador_id = v_uid;
  if found then
    return jsonb_build_object('estado', 'ok', 'codigo', v_codigo);
  end if;
  if not exists (select 1 from public.profiles p where p.id = v_uid) then
    return jsonb_build_object('estado', 'sin_perfil', 'codigo', null);
  end if;
  if not public.contar_intento_dinero('mi_enlace_invitacion', public.limite_dinero('mi_enlace_invitacion')) then
    return jsonb_build_object('estado', 'limite', 'codigo', null);
  end if;

  for i in 1..5 loop
    v_codigo := public.generar_codigo_invitacion();
    exit when v_codigo is null;
    insert into public.enlaces_invitacion (jugador_id, codigo) values (v_uid, v_codigo)
    on conflict do nothing;
    if found then
      return jsonb_build_object('estado', 'ok', 'codigo', v_codigo);
    end if;
    -- Otra pestaña de la misma cuenta lo creó en este instante: se devuelve el suyo.
    select e.codigo into v_codigo from public.enlaces_invitacion e where e.jugador_id = v_uid;
    if found then
      return jsonb_build_object('estado', 'ok', 'codigo', v_codigo);
    end if;
  end loop;
  return jsonb_build_object('estado', 'error', 'codigo', null);
end
$fn$;

comment on function public.mi_enlace_invitacion() is
  'GEN-1 1b · El código del enlace personal de la cuenta; lo crea la primera vez.';

-- ── 10.2 · Mis invitaciones ────────────────────────────────────────────────
-- De solo lectura. La hoja «Tu enlace» y el aviso agrupado del lobby.
--   { "n_pagadas": 3, "tope": 20,
--     "ya_juegan": ["Carmen", "Luis", "Ana"],                 últimos 5 pagados, el más reciente primero
--     "pendientes": { "cuenta": 2, "total_hc": 2000, "nombres": ["Carmen", "Luis"] } }
-- `n_pagadas` son las líneas `premio_invitador` del libro (la misma cuenta que el tope, §6).
-- `ya_juegan` y `pendientes` salen de `invitaciones`: sólo `username`, nunca un correo ni un uuid.
create or replace function public.mis_invitaciones()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $fn$
declare
  v_uid uuid := auth.uid();
  v_n   integer;
  v_ya  jsonb;
  v_pc  integer;
  v_pn  jsonb;
begin
  if v_uid is null then
    return jsonb_build_object('n_pagadas', 0, 'tope', public.tope_invitaciones(), 'ya_juegan', '[]'::jsonb,
                              'pendientes', jsonb_build_object('cuenta', 0, 'total_hc', 0, 'nombres', '[]'::jsonb));
  end if;

  select count(*) into v_n from public.movimientos m
   where m.jugador_id = v_uid and m.tipo = 'premio_invitador';

  select coalesce(jsonb_agg(x.username order by x.pagada_en desc), '[]'::jsonb) into v_ya
    from (select p.username, i.pagada_en
            from public.invitaciones i
            join public.profiles p on p.id = i.invitado_id
           where i.invitador_id = v_uid and i.estado = 'pagada'
           order by i.pagada_en desc
           limit 5) x;

  select count(*) into v_pc from public.invitaciones i
   where i.invitador_id = v_uid and i.estado = 'pagada' and not i.visto;

  select coalesce(jsonb_agg(x.username order by x.pagada_en desc), '[]'::jsonb) into v_pn
    from (select p.username, i.pagada_en
            from public.invitaciones i
            join public.profiles p on p.id = i.invitado_id
           where i.invitador_id = v_uid and i.estado = 'pagada' and not i.visto
           order by i.pagada_en desc
           limit 5) x;

  return jsonb_build_object(
    'n_pagadas', v_n,
    'tope', public.tope_invitaciones(),
    'ya_juegan', v_ya,
    'pendientes', jsonb_build_object('cuenta', v_pc, 'total_hc', v_pc * public.premio_invitacion_hc(), 'nombres', v_pn));
end
$fn$;

comment on function public.mis_invitaciones() is
  'GEN-1 1b/1c · De solo lectura: cuántos amigos ya le pagaron, los últimos 5 y el aviso pendiente (agrupado).';

-- ── 10.3 · El aviso ya se vio ──────────────────────────────────────────────
-- Lo pide el lobby al cerrarse el aviso agrupado. Marca vistas TODAS las pendientes de una vez.
--   { "estado": "ok", "marcadas": 2 } · { "estado": "sin_sesion" | "limite", "marcadas": 0 }
create or replace function public.marcar_invitaciones_vistas()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $fn$
declare
  v_uid uuid := auth.uid();
  v_n   integer;
begin
  if v_uid is null then
    return jsonb_build_object('estado', 'sin_sesion', 'marcadas', 0);
  end if;
  if not public.contar_intento_dinero('marcar_invitaciones_vistas', public.limite_dinero('marcar_invitaciones_vistas')) then
    return jsonb_build_object('estado', 'limite', 'marcadas', 0);
  end if;
  update public.invitaciones set visto = true
   where invitador_id = v_uid and estado = 'pagada' and not visto;
  get diagnostics v_n = row_count;
  return jsonb_build_object('estado', 'ok', 'marcadas', v_n);
end
$fn$;

comment on function public.marcar_invitaciones_vistas() is
  'GEN-1 1c · Marca vistas las invitaciones pagadas pendientes de aviso de la cuenta. Devuelve cuántas.';

-- ── 10.4 · La llegada, por el libro ────────────────────────────────────────
-- De solo lectura. La llegada sale si `bono` (hay bono de bienvenida en el libro de esta cuenta),
-- no por una cifra de saldo (INV-99 v GEN-1).
--   { "bono": true, "invitacion": 1000, "invitador": "test1976" }
--   { "bono": false, "invitacion": 0, "invitador": null }            (sin sesión, o ya otorgado)
-- `invitador` es el `username` de quien invitó si el invitado cobró; nulo si no, o si el
-- invitador borró su cuenta.
create or replace function public.mi_llegada()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $fn$
  select jsonb_build_object(
    'bono', coalesce((select exists (select 1 from public.movimientos m
                                      where m.jugador_id = auth.uid() and m.tipo = 'bono_bienvenida')), false),
    'invitacion', coalesce((select sum(m.monto) from public.movimientos m
                             where m.jugador_id = auth.uid() and m.tipo = 'premio_invitacion'), 0),
    'invitador', (select p.username
                    from public.invitaciones i
                    join public.profiles p on p.id = i.invitador_id
                   where i.invitado_id = auth.uid() and i.estado in ('registrado', 'pagada', 'tope')))
$fn$;

comment on function public.mi_llegada() is
  'GEN-1 1c · De solo lectura: si esta cuenta tiene bono de bienvenida en el libro, cuánto cobró por invitación y de quién.';


-- ── 11 · `registrar_evento` con `invitacion_enviada` ───────────────────────
-- El cuerpo de `20261212200000_lle1_eventos.sql`, con el tipo del cliente de GEN-1 DELANTE (el
-- molde de LLE-1) y la validación de su valor:
--   invitacion_enviada { via }  · `via` es `share` (hoja del teléfono), `wa` (wa.me) o `copiar`.
-- Delante, «ASI-1 · verificación» (A7) y «ANU-1 · verificación» (A2) siguen en PASA; la A2 de
-- «LLE-1 · verificación», que exigía que la lista ABRIERA con `llegada_mostrada`, se traduce en
-- esta tanda. Los dos del servidor (`invitado_registrado`, `invitador_pagado`) NO entran: los
-- escriben las internas de §5 y §6.
create or replace function public.registrar_evento(p_tipo text, p_datos jsonb default '{}'::jsonb)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $fn$
declare
  v_uid   uuid  := auth.uid();
  v_datos jsonb := coalesce(p_datos, '{}'::jsonb);
  v_clave text;
begin
  if v_uid is null then
    return false;
  end if;
  if not exists (select 1 from public.profiles p where p.id = v_uid) then
    return false;
  end if;
  if p_tipo is null or p_tipo not in ('invitacion_enviada', 'llegada_mostrada', 'llegada_regalo', 'llegada_aprende', 'llegada_lobby', 'pvp_reconexion', 'mia_abrir', 'mia_idea', 'mia_ocultar', 'mia_mostrar', 'anuncio_ia_inicio', 'anuncio_ia_omitido', 'anuncio_ia_vuelto') then
    return false;
  end if;
  if jsonb_typeof(v_datos) <> 'object' or pg_catalog.pg_column_size(v_datos) > 2048 then
    return false;
  end if;

  -- GEN-1 · el del enlace: una sola clave, `via`, y es `share`, `wa` o `copiar`.
  if p_tipo = 'invitacion_enviada' and not coalesce(
       (select count(*) from jsonb_object_keys(v_datos)) = 1
       and jsonb_typeof(v_datos -> 'via') = 'string'
       and (v_datos ->> 'via') in ('share', 'wa', 'copiar'),
       false) then
    return false;
  end if;

  -- LLE-1 · D-6 · los de La llegada: una sola clave, `via`, y es `lobby` o `sala`.
  if p_tipo in ('llegada_mostrada', 'llegada_regalo', 'llegada_aprende', 'llegada_lobby') and not coalesce(
       (select count(*) from jsonb_object_keys(v_datos)) = 1
       and jsonb_typeof(v_datos -> 'via') = 'string'
       and (v_datos ->> 'via') in ('lobby', 'sala'),
       false) then
    return false;
  end if;

  -- J-8 · los de Mia: una sola clave, la de su tipo, con un identificador corto.
  v_clave := case p_tipo
               when 'mia_abrir'   then 'pantalla'
               when 'mia_idea'    then 'clave'
               when 'mia_ocultar' then 'via'
               when 'mia_mostrar' then 'via'
             end;
  if v_clave is not null and not coalesce(
       (select count(*) from jsonb_object_keys(v_datos)) = 1
       and jsonb_typeof(v_datos -> v_clave) = 'string'
       and (v_datos ->> v_clave) ~ '^[a-z0-9._-]{1,40}$',
       false) then
    return false;
  end if;

  -- ANU-1 · D-11 · los de la pausa contra las IAS: las claves exactas de su tipo y cada
  -- valor en su rango (mano 1–999, un reto que existe, ms 0–30000).
  if p_tipo in ('anuncio_ia_inicio', 'anuncio_ia_omitido', 'anuncio_ia_vuelto') and not coalesce(
       (select string_agg(k, ',' order by k) from jsonb_object_keys(v_datos) as k)
         = case p_tipo when 'anuncio_ia_inicio' then 'mano,reto' else 'mano,ms,reto' end
       and jsonb_typeof(v_datos -> 'mano') = 'number'
       and (v_datos ->> 'mano') ~ '^[1-9][0-9]{0,2}$'
       and jsonb_typeof(v_datos -> 'reto') = 'string'
       and (v_datos ->> 'reto') in ('basico', 'avanzado', 'pro')
       and (p_tipo = 'anuncio_ia_inicio'
            or (jsonb_typeof(v_datos -> 'ms') = 'number'
                and (v_datos ->> 'ms') ~ '^(0|[1-9][0-9]{0,3}|[12][0-9]{4}|30000)$')),
       false) then
    return false;
  end if;

  if (select count(*) from public.eventos e
       where e.jugador_id = v_uid and e.creado_en > now() - interval '1 minute') >= 30 then
    return false;
  end if;

  insert into public.eventos (jugador_id, tipo, datos) values (v_uid, p_tipo, v_datos);
  return true;
end
$fn$;


-- ── 12 · Cerraduras, permisos y Realtime ───────────────────────────────────
-- `enlaces_invitacion` e `invitaciones`: RLS con UNA política de lectura de lo propio, y sólo
-- `select` para `authenticated`. Nadie escribe desde el cliente: lo hacen las funciones.
alter table public.enlaces_invitacion enable row level security;
revoke all on table public.enlaces_invitacion from public, anon, authenticated;
grant select on table public.enlaces_invitacion to authenticated;
drop policy if exists enlaces_invitacion_propio on public.enlaces_invitacion;
create policy enlaces_invitacion_propio on public.enlaces_invitacion
  for select to authenticated using (jugador_id = auth.uid());

alter table public.invitaciones enable row level security;
revoke all on table public.invitaciones from public, anon, authenticated;
grant select on table public.invitaciones to authenticated;
drop policy if exists invitaciones_propias on public.invitaciones;
create policy invitaciones_propias on public.invitaciones
  for select to authenticated using (auth.uid() in (invitador_id, invitado_id));

-- `premios_invitacion`: como `premios_guiada`, RLS sin políticas y sin privilegios.
alter table public.premios_invitacion enable row level security;
revoke all on table public.premios_invitacion from public, anon, authenticated;

-- Internas: a nadie.
revoke execute on function public.premio_invitacion_hc()                from public, anon, authenticated;
revoke execute on function public.tope_invitaciones()                   from public, anon, authenticated;
revoke execute on function public.limite_dinero(text)                   from public, anon, authenticated;
revoke execute on function public.generar_codigo_invitacion()           from public, anon, authenticated;
revoke execute on function public.cobrar_invitacion_alta(uuid, text)    from public, anon, authenticated;
revoke execute on function public.cobrar_invitador_si_toca(uuid)        from public, anon, authenticated;
revoke execute on function public.guiada_premio_invitacion(uuid)        from public, anon, authenticated;
revoke execute on function public.al_cerrar_primera_mano_ia()           from public, anon, authenticated;
revoke execute on function public.al_cerrar_primera_mano_pvp()          from public, anon, authenticated;
revoke execute on function public.semana_fortunas(timestamptz, timestamptz) from public, anon, authenticated;

-- Las cuatro del cliente: sólo con sesión.
revoke execute on function public.mi_enlace_invitacion()                from public, anon, authenticated;
revoke execute on function public.mis_invitaciones()                    from public, anon, authenticated;
revoke execute on function public.marcar_invitaciones_vistas()          from public, anon, authenticated;
revoke execute on function public.mi_llegada()                          from public, anon, authenticated;
grant  execute on function public.mi_enlace_invitacion()                to authenticated;
grant  execute on function public.mis_invitaciones()                    to authenticated;
grant  execute on function public.marcar_invitaciones_vistas()          to authenticated;
grant  execute on function public.mi_llegada()                          to authenticated;

-- `registrar_evento`: los mismos de med1a (el `create or replace` los conserva; se repiten).
revoke execute on function public.registrar_evento(text, jsonb) from public, anon;
grant  execute on function public.registrar_evento(text, jsonb) to authenticated, service_role;

-- Realtime: fuera, y comprobado (molde eco1a §15).
do $$
declare
  t text;
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime' and puballtables) then
    raise exception 'GEN-1: supabase_realtime es FOR ALL TABLES; las tablas de la invitación no pueden quedar fuera';
  end if;
  foreach t in array array['enlaces_invitacion', 'invitaciones', 'premios_invitacion'] loop
    if exists (select 1 from pg_publication_tables
                where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      execute format('alter publication supabase_realtime drop table public.%I', t);
    end if;
  end loop;
end
$$;


-- ═══════════════════════════════════════════════════════════════════════════
-- VERIFICACIÓN — correr DESPUÉS del push en el SQL Editor
-- ═══════════════════════════════════════════════════════════════════════════
-- El guion de Victor es `supabase/pruebas/gen1_verificacion.sql`: se pega ENTERO, se corre una
-- vez y se guarda como «GEN-1 · verificación». Devuelve UNA tabla `prueba | resultado | detalle`
-- de 24 filas (9 del Grupo A, forma y permisos; 15 del Grupo B, comportamiento con cuentas
-- fabricadas); cada una debe decir PASA. No deja rastro: el Grupo B lo deshace todo lanzando
-- `gen1_deshacer`, y además va entre `begin;` … `rollback;`. Después, sobre cada guardado que
-- esta migración traduce se PEGA LA VERSIÓN NUEVA del archivo de `supabase/pruebas/` y se corre:
-- «TUT-1 · verificación A/B», «POST-1 · verificación», «LLE-1 · verificación»,
-- «RNK-2 · verificación», «CFG-1e · verificación», «TIE-1a · verificación» y
-- «TIE-1b · verificación» (los `tut1_`, `post1_`, `lle1_`, `rnk2_`, `cfg1e_`, `tie1a_` y
-- `tie1b_verificacion.sql`; con la versión guardada hoy, TUT-1, POST-1 y LLE-1 dan FALLA). Y se
-- corren tal cual «ANU-1 · verificación» y «ASI-1 · verificación», que no cambian. Todos en PASA.
--
-- Antes del push lo corre `npm run guiones`, con `gen1_datos_verificacion.sql` (sólo allí) y los
-- guiones que la lista nueva de tipos y de eventos traduce: tut1 (A1, B14), post1 (A1), rnk2 (A7,
-- B0, B2), cfg1e (A2), tie1a (A2), tie1b (A14) y lle1 (A2).
--
-- CORRIDA REAL · pendiente. Va al informe de la tanda de GEN-1 1b+1c; este archivo, una vez
-- aplicado, no se edita.
--
-- Copia comentada del guion de Victor, tal como está en `supabase/pruebas/` al escribir esta
-- migración (si difieren, manda el de `supabase/pruebas/`):
-- begin;
--
-- -- ── GRUPO A · forma y permisos ─────────────────────────────────────────────
-- create or replace function pg_temp.gen1_fila(p_o integer, p_c text, p_ok boolean, p_d text)
-- returns jsonb language sql immutable as $fn$
--   select jsonb_build_object('o', p_o, 'c', p_c, 'r', case when coalesce(p_ok, false) then 'PASA' else 'FALLA' end, 'd', coalesce(p_d, '(sin detalle)'))
-- $fn$;
--
-- create or replace function pg_temp.gen1_verificar_a()
-- returns table (orden integer, prueba text, resultado text, detalle text)
-- language plpgsql
-- as $fn$
-- declare
--   TIPOS constant text[] := array['bono_bienvenida', 'constancia', 'video', 'entrada_ia', 'recarga_ia',
--                                  'salida_ia', 'abandono_ia', 'compra', 'ajuste_admin', 'garantia_pvp',
--                                  'liberacion_pvp', 'resultado_pvp', 'recarga_pvp', 'consulta', 'premio_guiada',
--                                  'pack', 'premio_invitacion', 'premio_invitador'];
--   CLIENTE constant text[] := array['public.mi_enlace_invitacion()', 'public.mis_invitaciones()',
--                                    'public.marcar_invitaciones_vistas()', 'public.mi_llegada()'];
--   VOLATIL constant text[] := array['v', 's', 'v', 's'];
--   INTERNAS constant text[] := array['public.premio_invitacion_hc()', 'public.tope_invitaciones()',
--                                     'public.generar_codigo_invitacion()', 'public.cobrar_invitacion_alta(uuid, text)',
--                                     'public.cobrar_invitador_si_toca(uuid)', 'public.guiada_premio_invitacion(uuid)',
--                                     'public.al_cerrar_primera_mano_ia()', 'public.al_cerrar_primera_mano_pvp()'];
--   CIERRES constant text[] := array['abandono_ia', 'liberacion_pvp', 'salida_ia'];
--   SUELTOS constant text[] := array['bono_bienvenida', 'constancia', 'pack', 'premio_guiada', 'premio_invitacion', 'premio_invitador', 'video'];
--   f  jsonb := '[]';
--   x  text;
--   x2 text;
--   x3 text;
--   n  integer;
--   n1 integer;
--   n2 integer;
--   ok boolean;
--   src text;
--   idx text;
--   listas text[];
--   l_cierres text[]; l_sueltos text[]; l_indice text[];
-- begin
--   -- ── A1 · los dos tipos nuevos, sin perder ninguno ──────────────────────
--   select pg_get_constraintdef(oid) into x from pg_constraint
--    where conrelid = 'public.movimientos'::regclass and conname = 'movimientos_tipo_chk';
--   select count(*) into n1 from unnest(TIPOS) as t(tipo) where x like '%''' || t.tipo || '''%';
--   select count(*) into n2 from regexp_matches(coalesce(x, ''), '''[a-z_]+''', 'g');
--   f := f || pg_temp.gen1_fila(1, 'A1 · movimientos_tipo_chk: los 16 tipos de antes, premio_invitacion y premio_invitador, ninguno más',
--             n1 = 18 and n2 = 18, format('de la lista=%s de 18 · literales en la restricción=%s', n1, n2));
--
--   -- ── A2 · las tres tablas ───────────────────────────────────────────────
--   x := (select string_agg(attname || ':' || format_type(atttypid, atttypmod) || ':' || attnotnull, ', ' order by attnum)
--           from pg_attribute where attrelid = 'public.enlaces_invitacion'::regclass and attnum > 0 and not attisdropped);
--   x2 := (select string_agg(attname || ':' || format_type(atttypid, atttypmod) || ':' || attnotnull, ', ' order by attnum)
--            from pg_attribute where attrelid = 'public.invitaciones'::regclass and attnum > 0 and not attisdropped);
--   x3 := (select string_agg(attname || ':' || format_type(atttypid, atttypmod) || ':' || attnotnull, ', ' order by attnum)
--            from pg_attribute where attrelid = 'public.premios_invitacion'::regclass and attnum > 0 and not attisdropped);
--   ok := x = 'jugador_id:uuid:true, codigo:text:true, creado_en:timestamp with time zone:true'
--         and x2 = 'invitado_id:uuid:true, invitador_id:uuid:false, codigo:text:true, creado_en:timestamp with time zone:true, estado:text:true, pagada_en:timestamp with time zone:false, visto:boolean:true'
--         and x3 = 'huella:text:true, jugador_id:uuid:true, invitador_id:uuid:true, cobrado_en:timestamp with time zone:true'
--         and (select pg_get_constraintdef(oid) from pg_constraint where conrelid = 'public.enlaces_invitacion'::regclass and contype = 'f')
--               like '%REFERENCES profiles(id) ON DELETE CASCADE'
--         and (select count(*) from pg_constraint where conrelid = 'public.enlaces_invitacion'::regclass and contype = 'u') = 1
--         and (select count(*) from pg_constraint where conrelid = 'public.enlaces_invitacion'::regclass and contype = 'c'
--                and pg_get_constraintdef(oid) like '%A-HJ-NP-Z2-9%') = 1
--         and (select string_agg(pg_get_constraintdef(oid), ' | ' order by pg_get_constraintdef(oid))
--                from pg_constraint where conrelid = 'public.invitaciones'::regclass and contype = 'f')
--               = 'FOREIGN KEY (invitado_id) REFERENCES profiles(id) ON DELETE CASCADE | FOREIGN KEY (invitador_id) REFERENCES profiles(id) ON DELETE SET NULL'
--         and (select count(*) from pg_constraint where conrelid = 'public.invitaciones'::regclass and contype = 'c'
--                and conname in ('invitaciones_codigo_chk', 'invitaciones_estado_chk')) = 2
--         and exists (select 1 from pg_constraint where conrelid = 'public.premios_invitacion'::regclass and contype = 'p'
--                       and pg_get_constraintdef(oid) = 'PRIMARY KEY (huella)')
--         and not exists (select 1 from pg_constraint where conrelid = 'public.premios_invitacion'::regclass and contype = 'f');
--   f := f || pg_temp.gen1_fila(2, 'A2 · enlaces_invitacion (jugador_id → profiles en cascada, codigo único y con forma), invitaciones (dos FK, cascada y set null; codigo y estado con su check) y premios_invitacion (huella clave, SIN FK)',
--             ok, format('enlaces: %s · invitaciones: %s · premios: %s', x, x2, x3));
--
--   -- ── A3 · las puertas ───────────────────────────────────────────────────
--   ok := (select relrowsecurity from pg_class where oid = 'public.enlaces_invitacion'::regclass)
--         and (select relrowsecurity from pg_class where oid = 'public.invitaciones'::regclass)
--         and (select relrowsecurity from pg_class where oid = 'public.premios_invitacion'::regclass)
--         and (select count(*) from pg_policy where polrelid = 'public.enlaces_invitacion'::regclass and polcmd = 'r') = 1
--         and (select count(*) from pg_policy where polrelid = 'public.enlaces_invitacion'::regclass) = 1
--         and (select count(*) from pg_policy where polrelid = 'public.invitaciones'::regclass and polcmd = 'r') = 1
--         and (select count(*) from pg_policy where polrelid = 'public.invitaciones'::regclass) = 1
--         and (select count(*) from pg_policy where polrelid = 'public.premios_invitacion'::regclass) = 0
--         and has_table_privilege('authenticated', 'public.enlaces_invitacion', 'select')
--         and has_table_privilege('authenticated', 'public.invitaciones', 'select')
--         and not has_table_privilege('authenticated', 'public.enlaces_invitacion', 'insert, update, delete, truncate, references, trigger')
--         and not has_table_privilege('authenticated', 'public.invitaciones', 'insert, update, delete, truncate, references, trigger')
--         and not has_table_privilege('authenticated', 'public.premios_invitacion', 'select, insert, update, delete, truncate, references, trigger')
--         and not has_table_privilege('anon', 'public.enlaces_invitacion', 'select, insert, update, delete, truncate, references, trigger')
--         and not has_table_privilege('anon', 'public.invitaciones', 'select, insert, update, delete, truncate, references, trigger')
--         and not has_table_privilege('anon', 'public.premios_invitacion', 'select, insert, update, delete, truncate, references, trigger');
--   f := f || pg_temp.gen1_fila(3, 'A3 · RLS en las tres; enlaces e invitaciones: una política de lectura de lo propio y sólo select para authenticated; premios_invitacion: cero políticas y sin privilegios; anon, nada',
--             ok, format('políticas: enlaces=%s · invitaciones=%s · premios=%s',
--                        (select count(*) from pg_policy where polrelid = 'public.enlaces_invitacion'::regclass),
--                        (select count(*) from pg_policy where polrelid = 'public.invitaciones'::regclass),
--                        (select count(*) from pg_policy where polrelid = 'public.premios_invitacion'::regclass)));
--
--   -- ── A4 · las cuatro del cliente ────────────────────────────────────────
--   select count(*) into n from generate_subscripts(CLIENTE, 1) i
--     join pg_proc p on p.oid = to_regprocedure(CLIENTE[i])
--    where p.pronargs = 0 and p.provolatile = VOLATIL[i]::"char" and p.prosecdef
--      and 'search_path=""' = any (p.proconfig) and p.prorettype = 'jsonb'::regtype
--      and has_function_privilege('authenticated', p.oid, 'execute')
--      and not has_function_privilege('anon', p.oid, 'execute')
--      and (select count(*) from pg_proc q where q.proname = p.proname and q.pronamespace = 'public'::regnamespace) = 1;
--   f := f || pg_temp.gen1_fila(4, 'A4 · mi_enlace_invitacion (volatile), mis_invitaciones (stable), marcar_invitaciones_vistas (volatile) y mi_llegada (stable): una firma sin argumentos, jsonb, definer, search_path vacío; authenticated sí, anon no',
--             n = 4, format('con su forma=%s de 4', n));
--
--   -- ── A5 · las internas, a nadie; las cifras ─────────────────────────────
--   select count(*) into n from unnest(INTERNAS) as i(firma)
--    where to_regprocedure(i.firma) is null
--       or has_function_privilege('authenticated', i.firma, 'execute') or has_function_privilege('anon', i.firma, 'execute');
--   f := f || pg_temp.gen1_fila(5, 'A5 · las ocho internas existen y ni authenticated ni anon las llaman; premio 1.000 · tope 20 · límites 10 por minuto para crear el enlace y marcar visto',
--             n = 0 and public.premio_invitacion_hc() = 1000 and public.tope_invitaciones() = 20
--             and public.limite_dinero('mi_enlace_invitacion') = 10 and public.limite_dinero('marcar_invitaciones_vistas') = 10
--             and public.limite_dinero('cobrar_guiada') = 5 and public.limite_dinero('mis_invitaciones') is null,
--             format('abiertas o ausentes=%s de 8 · premio=%s · tope=%s · límites=%s/%s', n, public.premio_invitacion_hc(),
--                    public.tope_invitaciones(), public.limite_dinero('mi_enlace_invitacion'), public.limite_dinero('marcar_invitaciones_vistas')));
--
--   -- ── A6 · dónde se engancha ─────────────────────────────────────────────
--   select pg_get_triggerdef(t.oid) into x from pg_trigger t
--    where t.tgrelid = 'public.mesas_ia'::regclass and t.tgname = 'mesas_ia_primera_mano_trg';
--   select pg_get_triggerdef(t.oid) into x2 from pg_trigger t
--    where t.tgrelid = 'public.partida_asientos'::regclass and t.tgname = 'partida_asientos_primera_mano_trg';
--   ok := x like '%AFTER UPDATE OF mano_informada ON public.mesas_ia FOR EACH ROW WHEN %old.mano_informada = 0%new.mano_informada >= 1%al_cerrar_primera_mano_ia()'
--         and x2 like '%AFTER UPDATE OF manos ON public.partida_asientos FOR EACH ROW WHEN %old.manos = 0%new.manos >= 1%new.uid IS NOT NULL%al_cerrar_primera_mano_pvp()'
--         and exists (select 1 from pg_trigger t where t.tgrelid = 'public.profiles'::regclass and t.tgname = 'profiles_abrir_billetera_trg')
--         and (select prosrc from pg_proc where oid = 'public.al_crear_perfil()'::regprocedure)
--               like '%abrir_billetera(new.id)%cobrar_invitacion_alta(new.id, new.origen_datos ->> ''inv'')%';
--   f := f || pg_temp.gen1_fila(6, 'A6 · el alta paga desde al_crear_perfil, después de la billetera; la primera mano, con un disparador after update en mesas_ia y otro en partida_asientos, sólo de 0 a ≥ 1',
--             ok, format('mesas_ia=%s · partida_asientos=%s', coalesce(x, 'no existe'), coalesce(x2, 'no existe')));
--
--   -- ── A7 · «Esta semana»: el índice y el cuerpo con los dos ──────────────
--   select p.prosrc into src from pg_proc p where p.oid = to_regprocedure('public.semana_fortunas(timestamptz, timestamptz)');
--   select pg_get_indexdef(i.indexrelid) into idx from pg_index i
--     join pg_class k on k.oid = i.indexrelid
--    where i.indrelid = 'public.movimientos'::regclass and k.relname = 'movimientos_semana_idx';
--   select array_agg(r.m[1] order by r.i) into listas
--     from regexp_matches(coalesce(src, ''), 'm\.tipo in \(([^)]*)\)', 'g') with ordinality as r(m, i);
--   select array_agg(y[1] order by y[1]) into l_cierres from regexp_matches(coalesce(listas[1], ''), '''([a-z_]+)''', 'g') y;
--   select array_agg(y[1] order by y[1]) into l_sueltos from regexp_matches(coalesce(listas[3], ''), '''([a-z_]+)''', 'g') y;
--   select array_agg(y[1] order by y[1]) into l_indice  from regexp_matches(coalesce(idx, ''), '''([a-z_]+)''', 'g') y;
--   f := f || pg_temp.gen1_fila(7, 'A7 · semana_fortunas y movimientos_semana_idx nombran los mismos 10 tipos (3 cierres + 7 sueltos, con premio_invitacion y premio_invitador)',
--             cardinality(listas) = 3 and l_cierres = CIERRES and l_sueltos = SUELTOS
--             and l_indice = array(select unnest(CIERRES || SUELTOS) order by 1),
--             format('cierres=%s · sueltos=%s · índice=%s', l_cierres, l_sueltos, l_indice));
--
--   -- ── A8 · la lista blanca de registrar_evento ───────────────────────────
--   select p.prosrc into src from pg_proc p where p.oid = to_regprocedure('public.registrar_evento(text, jsonb)');
--   ok := src like '%not in (''invitacion\_enviada'', ''llegada\_mostrada'', ''llegada\_regalo'', ''llegada\_aprende'', ''llegada\_lobby'', ''pvp\_reconexion'', %'
--         and src like '%''pvp\_reconexion'', ''mia\_abrir'', ''mia\_idea'', ''mia\_ocultar'', ''mia\_mostrar'', ''anuncio\_ia\_inicio'', ''anuncio\_ia\_omitido'', ''anuncio\_ia\_vuelto'')%'
--         and src not like '%''invitado\_registrado''%' and src not like '%''invitador\_pagado''%';
--   f := f || pg_temp.gen1_fila(8, 'A8 · registrar_evento: invitacion_enviada abre la lista blanca, la de LLE-1 sigue detrás letra por letra; invitado_registrado e invitador_pagado (los del servidor) no entran',
--             ok, format('lista como debe=%s', ok));
--
--   -- ── A9 · fuera de Realtime ─────────────────────────────────────────────
--   select count(*) into n from pg_publication_tables
--    where pubname = 'supabase_realtime' and schemaname = 'public'
--      and tablename in ('enlaces_invitacion', 'invitaciones', 'premios_invitacion');
--   f := f || pg_temp.gen1_fila(9, 'A9 · las tres tablas fuera de supabase_realtime', n = 0, format('en la publicación=%s', n));
--
--   return query
--     select (y ->> 'o')::integer, y ->> 'c', y ->> 'r', y ->> 'd'
--       from jsonb_array_elements(f) y;
-- end
-- $fn$;
-- -- ── FIN DEL GRUPO A ────────────────────────────────────────────────────────
--
-- -- ── GRUPO B · comportamiento ───────────────────────────────────────────────
-- -- Una sentencia como el cliente (`authenticated` o `anon`, con la sesión de `p_uid` o sin
-- -- ninguna): su primera columna como texto, o `ERROR·<sqlstate>`.
-- create or replace function pg_temp.gen1_como(p_rol text, p_uid uuid, p_sql text)
-- returns text
-- language plpgsql
-- as $fn$
-- declare
--   v text;
-- begin
--   perform set_config('request.jwt.claims', case when p_uid is null then '' else json_build_object('sub', p_uid)::text end, true);
--   if p_rol = 'anon' then set local role anon; else set local role authenticated; end if;
--   execute p_sql into v;
--   reset role;
--   perform set_config('request.jwt.claims', '', true);
--   return coalesce(v, '(nulo)');
-- exception when others then
--   return 'ERROR·' || sqlstate;
-- end
-- $fn$;
--
-- -- La sesión de una cuenta para las llamadas que el guion hace como dueño (`postgres`).
-- create or replace function pg_temp.gen1_sesion(p_uid uuid)
-- returns void language sql as $fn$
--   select set_config('request.jwt.claims', case when p_uid is null then '' else json_build_object('sub', p_uid)::text end, true);
-- $fn$;
--
-- -- Una cuenta: su usuario de auth y su perfil (el Bautizo), con o sin código de invitación.
-- create or replace function pg_temp.gen1_alta(p_uid uuid, p_correo text, p_usuario text, p_inv text)
-- returns void language plpgsql as $fn$
-- begin
--   insert into auth.users (id, instance_id, aud, role, email, encrypted_password,
--                           created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
--   values (p_uid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
--           p_correo, '', now(), now(), '{}', '{}');
--   if p_inv is null then
--     insert into public.profiles (id, username) values (p_uid, p_usuario);
--   else
--     insert into public.profiles (id, username, origen, origen_datos)
--     values (p_uid, p_usuario, 'invitacion', jsonb_build_object('inv', p_inv, 'idioma', 'es-VE'));
--   end if;
-- end
-- $fn$;
--
-- create or replace function pg_temp.gen1_verificar_b()
-- returns table (orden integer, prueba text, resultado text, detalle text)
-- language plpgsql
-- as $fn$
-- declare
--   I  constant uuid := '6e100000-0000-4000-8000-0000000000a1';
--   A  constant uuid := '6e100000-0000-4000-8000-0000000000a2';
--   B  constant uuid := '6e100000-0000-4000-8000-0000000000a3';
--   Q  constant uuid := '6e100000-0000-4000-8000-0000000000a4';
--   G  constant uuid := '6e100000-0000-4000-8000-0000000000a5';
--   G2 constant uuid := '6e100000-0000-4000-8000-0000000000a6';
--   M  constant uuid := '6e100000-0000-4000-8000-0000000000a7';
--   X  constant uuid := '6e100000-0000-4000-8000-0000000000a8';
--   T  constant uuid := '6e100000-0000-4000-8000-0000000000a9';
--   CORREO_I  constant text := 'ajilei.gen1.verif.i@gmail.com';
--   ALIAS_M   constant text := 'ajileigen1verifi+m@googlemail.com';
--   CORREO_G  constant text := 'ajilei.gen1.verif.g+uno@gmail.com';
--   ALIAS_G   constant text := 'ajileigen1verifg+dos@gmail.com';
--   CIEN      constant bigint := 100000;
--   VISTAS    constant jsonb := '[{"asiento":0,"vista":{}},{"asiento":1,"vista":{}}]';
--   f    jsonb := '[]';
--   j    jsonb;
--   jp   jsonb;
--   jg   jsonb;
--   cod  text;
--   malo text;
--   v_mesa public.mesa_ia_resultado;
--   v_sala public.salas;
--   t1 text; t2 text; t3 text; t4 text;
--   n  integer; n1 integer; n2 integer; n3 integer;
--   s0 bigint; s1 bigint;
--   d  timestamptz; h timestamptz;
--   ok boolean;
-- begin
--   begin
--     -- ── la invitadora y su enlace ─────────────────────────────────────────
--     perform pg_temp.gen1_alta(I, CORREO_I, 'gen1_i_verif', null);
--     delete from public.intentos_dinero where jugador_id = I;
--     cod := pg_temp.gen1_como('authenticated', I, 'select public.mi_enlace_invitacion()::text')::jsonb ->> 'codigo';
--     -- un código con forma que no es de nadie
--     malo := 'ZZZZZZ';
--     if exists (select 1 from public.enlaces_invitacion e where e.codigo = malo) then malo := 'YYYYYY'; end if;
--
--     -- ── B1 · el alta con un código válido ────────────────────────────────
--     perform pg_temp.gen1_alta(A, 'gen1.verif.a@example.invalid', 'gen1_a_verif', cod);
--     select count(*) into n from public.movimientos
--      where jugador_id = A and tipo = 'premio_invitacion' and monto = 1000
--        and clave_idem = 'invitacion:' || public.huella_correo('gen1.verif.a@example.invalid');
--     select count(*) into n1 from public.invitaciones
--      where invitado_id = A and invitador_id = I and codigo = cod and estado = 'registrado' and pagada_en is null;
--     select count(*) into n2 from public.premios_invitacion
--      where huella = public.huella_correo('gen1.verif.a@example.invalid') and jugador_id = A and invitador_id = I;
--     select count(*) into n3 from public.eventos
--      where jugador_id = A and tipo = 'invitado_registrado' and datos = '{"estado":"registrado"}'::jsonb;
--     f := f || pg_temp.gen1_fila(101, 'B1 · alta con el código de I: el invitado cobra 2.500 + 1.000 (saldo 3.500); una línea premio_invitacion con clave invitacion:<huella>; invitación registrado; la marca por huella; el evento invitado_registrado',
--               cod ~ '^[A-HJ-NP-Z2-9]{6}$' and n = 1 and n1 = 1 and n2 = 1 and n3 = 1 and public.saldo_de(A) = 3500,
--               format('código=%s · línea=%s · invitación=%s · marca=%s · evento=%s · saldo=%s', cod, n, n1, n2, n3, public.saldo_de(A)));
--
--     -- ── B2 · mismo código, otra persona que no existe (X) y la misma persona (M) ──
--     perform pg_temp.gen1_alta(X, 'gen1.verif.x@example.invalid', 'gen1_x_verif', malo);
--     perform pg_temp.gen1_alta(M, ALIAS_M, 'gen1_m_verif', cod);
--     select count(*) into n from public.invitaciones where invitado_id = X and estado = 'codigo_invalido' and invitador_id is null;
--     select count(*) into n1 from public.movimientos where jugador_id = X and tipo = 'premio_invitacion';
--     f := f || pg_temp.gen1_fila(102, 'B2 · un código con forma que no es de nadie: el alta sigue (perfil y bono de 2.500), invitación codigo_invalido sin invitador, ningún premio',
--               exists (select 1 from public.profiles where id = X) and public.saldo_de(X) = 2500 and n = 1 and n1 = 0
--               and exists (select 1 from public.eventos where jugador_id = X and tipo = 'invitado_registrado' and datos ->> 'estado' = 'codigo_invalido'),
--               format('perfil=%s · saldo=%s · invitación=%s · premio=%s', exists (select 1 from public.profiles where id = X), public.saldo_de(X), n, n1));
--
--     select count(*) into n from public.invitaciones where invitado_id = M and estado = 'misma_huella' and invitador_id = I;
--     select count(*) into n1 from public.movimientos where jugador_id = M and tipo = 'premio_invitacion';
--     f := f || pg_temp.gen1_fila(103, 'B3 · la misma persona que la invitadora (otro alias de su Gmail): misma_huella, ningún premio, ni bono (ya_otorgado): saldo 0',
--               public.huella_correo(ALIAS_M) = public.huella_correo(CORREO_I) and n = 1 and n1 = 0 and public.saldo_de(M) = 0,
--               format('misma huella=%s · invitación=%s · premio=%s · saldo=%s', public.huella_correo(ALIAS_M) = public.huella_correo(CORREO_I), n, n1, public.saldo_de(M)));
--
--     -- ── B4 · una vez por persona: cobra, se borra y vuelve con otro alias ─
--     perform pg_temp.gen1_alta(G, CORREO_G, 'gen1_g_verif', cod);
--     t1 := (select estado from public.invitaciones where invitado_id = G);
--     s0 := public.saldo_de(G);
--     delete from auth.users where id = G;
--     select count(*) into n from public.premios_invitacion where huella = public.huella_correo(CORREO_G);
--     perform pg_temp.gen1_alta(G2, ALIAS_G, 'gen1_g2_verif', cod);
--     select count(*) into n1 from public.movimientos where jugador_id = G2 and tipo = 'premio_invitacion';
--     t2 := (select estado from public.invitaciones where invitado_id = G2);
--     t3 := pg_temp.gen1_como('authenticated', G2, 'select public.premio_guiada_estado()::text');
--     f := f || pg_temp.gen1_fila(104, 'B4 · cobra 3.500, borra la cuenta (la marca se queda) y vuelve con otro alias del mismo Gmail con el mismo enlace: ya_cobrada, 0 HC; la guiada la sigue viendo invitada (1.000)',
--               t1 = 'registrado' and s0 = 3500 and n = 1 and n1 = 0 and t2 = 'ya_cobrada' and public.saldo_de(G2) = 0
--               and t3::jsonb = '{"estado":"disponible","monto":1000,"tramo":"invitado"}'::jsonb,
--               format('primera=%s (%s) · marca tras borrar=%s · vuelta=%s · premio=%s · saldo=%s · guiada %s', t1, s0, n, t2, n1, public.saldo_de(G2), t3));
--
--     -- ── B5 · La llegada, por el libro ────────────────────────────────────
--     t1 := pg_temp.gen1_como('authenticated', A, 'select public.mi_llegada()::text');
--     t2 := pg_temp.gen1_como('authenticated', X, 'select public.mi_llegada()::text');
--     t3 := pg_temp.gen1_como('authenticated', M, 'select public.mi_llegada()::text');
--     t4 := pg_temp.gen1_como('authenticated', null, 'select public.mi_llegada()::text');
--     f := f || pg_temp.gen1_fila(105, 'B5 · mi_llegada: el invitado, bono + 1.000 de gen1_i_verif (3.500 en total); el del código malo, bono sin invitación; la misma persona, sin bono; sin sesión, nada',
--               t1::jsonb = '{"bono":true,"invitacion":1000,"invitador":"gen1_i_verif"}'::jsonb
--               and t2::jsonb = '{"bono":true,"invitacion":0,"invitador":null}'::jsonb
--               and t3::jsonb = '{"bono":false,"invitacion":0,"invitador":null}'::jsonb
--               and t4::jsonb = '{"bono":false,"invitacion":0,"invitador":null}'::jsonb,
--               format('A %s · X %s · M %s · sin sesión %s', t1, t2, t3, t4));
--
--     -- ── B6 · la guiada del invitado: tramo invitado ──────────────────────
--     t1 := pg_temp.gen1_como('authenticated', A, 'select public.premio_guiada_estado()::text');
--     t2 := pg_temp.gen1_como('authenticated', X, 'select public.premio_guiada_estado()::text');
--     f := f || pg_temp.gen1_fila(106, 'B6 · guiada_premio_invitacion por la huella: el invitado ve 1.000 (tramo invitado, tope de 2.000); el del código malo sigue limpio (2.000)',
--               t1::jsonb = '{"estado":"disponible","monto":1000,"tramo":"invitado"}'::jsonb
--               and t2::jsonb = '{"estado":"disponible","monto":2000,"tramo":"limpio"}'::jsonb,
--               format('A %s · X %s', t1, t2));
--
--     -- ── B7 · la primera mano contra las IAS paga a la invitadora ─────────
--     perform public.ajuste_admin(A, CIEN - public.saldo_de(A), 'GEN-1 · verificación');
--     delete from public.intentos_dinero where jugador_id = A;
--     s0 := public.saldo_de(I);
--     perform pg_temp.gen1_sesion(A);
--     v_mesa := public.sentarse_ia('basico', 2, 50, public.ia_entrada_piso(50), gen_random_uuid());
--     perform pg_temp.gen1_sesion(null);
--     select count(*) into n from public.movimientos where jugador_id = I and tipo = 'premio_invitador';
--     perform pg_temp.gen1_sesion(A);
--     v_mesa := public.informar_pila(v_mesa.mesa_id, 1, public.ia_entrada_piso(50)::bigint, 2, true, 1, 0::smallint);
--     perform pg_temp.gen1_sesion(null);
--     select count(*) into n1 from public.movimientos
--      where jugador_id = I and tipo = 'premio_invitador' and monto = 1000 and clave_idem = 'invitador:' || A::text;
--     select count(*) into n2 from public.invitaciones
--      where invitado_id = A and estado = 'pagada' and pagada_en is not null and not visto;
--     select count(*) into n3 from public.eventos where jugador_id = I and tipo = 'invitador_pagado' and datos = '{"n":1}'::jsonb;
--     f := f || pg_temp.gen1_fila(107, 'B7 · sentarse no paga; la primera mano cerrada contra las IAS (mano_informada 0 → 1) paga 1.000 a la invitadora: una línea premio_invitador con clave invitador:<invitado>, invitación pagada y sin ver, el evento invitador_pagado {n: 1}',
--               v_mesa.codigo = 'ok' and n = 0 and n1 = 1 and n2 = 1 and n3 = 1 and public.saldo_de(I) = s0 + 1000,
--               format('informar=%s · al sentarse=%s · línea=%s · invitación=%s · evento=%s · saldo I %s → %s', v_mesa.codigo, n, n1, n2, n3, s0, public.saldo_de(I)));
--
--     -- ── B8 · la segunda mano no paga otra vez ────────────────────────────
--     update public.mesas_ia set mano_informada = 2 where id = v_mesa.mesa_id;
--     t1 := coalesce(public.cobrar_invitador_si_toca(A), '(nada)');
--     select count(*) into n from public.movimientos where jugador_id = I and tipo = 'premio_invitador';
--     f := f || pg_temp.gen1_fila(108, 'B8 · la segunda mano (1 → 2) no paga, y llamar a la interna otra vez tampoco: una sola línea',
--               n = 1 and t1 = '(nada)' and public.saldo_de(I) = s0 + 1000,
--               format('líneas=%s · interna=%s · saldo I=%s', n, t1, public.saldo_de(I)));
--
--     -- ── B9 · la primera mano entre personas paga a la invitadora ─────────
--     perform pg_temp.gen1_alta(B, 'gen1.verif.b@example.invalid', 'gen1_b_verif', cod);
--     perform pg_temp.gen1_alta(Q, 'gen1.verif.q@example.invalid', 'gen1_q_verif', null);
--     perform public.ajuste_admin(u, CIEN - public.saldo_de(u), 'GEN-1 · verificación') from unnest(array[B, Q]) u;
--     delete from public.intentos_dinero where jugador_id in (B, Q);
--     perform pg_temp.gen1_sesion(B);
--     v_sala := public.crear_sala('privada', 2::smallint, 100);
--     perform pg_temp.gen1_sesion(Q);
--     perform public.unirse_sala(null, v_sala.id);
--     perform pg_temp.gen1_sesion(B);
--     perform public.jugar_ya(v_sala.id);
--     perform pg_temp.gen1_sesion(null);
--     jp := public.crear_partida(v_sala.id, '{"version":0,"motor":{"handCount":1}}'::jsonb, null,
--                               jsonb_build_object(B::text, 0, Q::text, 1), VISTAS);
--     jg := public.guardar_jugada(v_sala.id, 0, '{"version":1,"motor":{"handCount":1}}'::jsonb, null, VISTAS, false,
--            '[{"tipo":"mano_cerrada","mano":1,"ganador":0,"sentados":2,"ajilei":0,"pilas":[2000,1000]}]'::jsonb);
--     select count(*) into n from public.movimientos
--      where jugador_id = I and tipo = 'premio_invitador' and clave_idem = 'invitador:' || B::text;
--     select count(*) into n1 from public.movimientos where jugador_id = Q and tipo in ('premio_invitador', 'premio_invitacion');
--     f := f || pg_temp.gen1_fila(109, 'B9 · la primera mano cerrada entre personas (partida_asientos.manos 0 → 1) paga 1.000 a la invitadora por B; la rival sin invitación no mueve nada',
--               jg ->> 'ok' = 'true' and (select min(manos) from public.partida_asientos where sala_id = v_sala.id) = 1
--               and n = 1 and n1 = 0 and (select estado from public.invitaciones where invitado_id = B) = 'pagada'
--               and public.saldo_de(I) = s0 + 2000,
--               format('partida=%s · jugada=%s · línea por B=%s · Q=%s · estado B=%s · saldo I=%s', jp ->> 'ok', jg ->> 'ok', n, n1,
--                      (select estado from public.invitaciones where invitado_id = B), public.saldo_de(I)));
--
--     -- ── B10 · el aviso agrupado y la hoja ────────────────────────────────
--     t1 := pg_temp.gen1_como('authenticated', I, 'select public.mis_invitaciones()::text');
--     j := t1::jsonb;
--     ok := (j ->> 'n_pagadas')::integer = 2 and (j ->> 'tope')::integer = 20
--           and (select array_agg(y order by y) from jsonb_array_elements_text(j -> 'ya_juegan') y) = array['gen1_a_verif', 'gen1_b_verif']
--           and (j -> 'pendientes' ->> 'cuenta')::integer = 2 and (j -> 'pendientes' ->> 'total_hc')::integer = 2000
--           and (select array_agg(y order by y) from jsonb_array_elements_text(j -> 'pendientes' -> 'nombres') y) = array['gen1_a_verif', 'gen1_b_verif'];
--     delete from public.intentos_dinero where jugador_id = I;
--     t2 := pg_temp.gen1_como('authenticated', I, 'select public.marcar_invitaciones_vistas()::text');
--     t3 := pg_temp.gen1_como('authenticated', I, 'select public.mis_invitaciones()::text');
--     t4 := pg_temp.gen1_como('authenticated', I, 'select public.marcar_invitaciones_vistas()::text');
--     f := f || pg_temp.gen1_fila(110, 'B10 · mis_invitaciones agrupa: 2 pagadas, «Ya juegan» con los dos, pendientes 2 / 2.000 con sus nombres; marcar_invitaciones_vistas marca 2 y deja 0 pendientes; otra vez, 0',
--               ok and t2::jsonb = '{"estado":"ok","marcadas":2}'::jsonb
--               and t3::jsonb -> 'pendientes' = '{"cuenta":0,"total_hc":0,"nombres":[]}'::jsonb and (t3::jsonb ->> 'n_pagadas')::integer = 2
--               and t4::jsonb = '{"estado":"ok","marcadas":0}'::jsonb,
--               format('antes %s · marcar %s · después %s · otra vez %s', t1, t2, t3, t4));
--
--     -- ── B11 · el tope de 20 ──────────────────────────────────────────────
--     -- Dieciocho amigas más, invitadas por I, que cobran al alta; se pagan con la interna (la que
--     -- llaman los disparadores de B7 y B9). La 21 (T) cobra lo suyo y a I ya no le llega nada.
--     insert into auth.users (id, instance_id, aud, role, email, encrypted_password,
--                             created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
--     select ('6e100000-0000-4000-8000-0000000001' || lpad(k::text, 2, '0'))::uuid, '00000000-0000-0000-0000-000000000000',
--            'authenticated', 'authenticated', 'gen1.verif.f' || k || '@example.invalid', '', now(), now(), '{}', '{}'
--       from generate_series(1, 18) k;
--     insert into public.profiles (id, username, origen, origen_datos)
--     select ('6e100000-0000-4000-8000-0000000001' || lpad(k::text, 2, '0'))::uuid, 'gen1_f' || lpad(k::text, 2, '0') || '_verif',
--            'invitacion', jsonb_build_object('inv', cod)
--       from generate_series(1, 18) k;
--     select count(*) filter (where public.cobrar_invitador_si_toca(('6e100000-0000-4000-8000-0000000001' || lpad(k::text, 2, '0'))::uuid) = 'pagada')
--       into n from generate_series(1, 18) k;
--     perform pg_temp.gen1_alta(T, 'gen1.verif.t@example.invalid', 'gen1_t_verif', cod);
--     t1 := (select estado from public.invitaciones where invitado_id = T);
--     s1 := public.saldo_de(T);
--     t2 := public.cobrar_invitador_si_toca(T);
--     select count(*) into n1 from public.movimientos where jugador_id = I and tipo = 'premio_invitador';
--     t3 := (select estado from public.invitaciones where invitado_id = T);
--     f := f || pg_temp.gen1_fila(111, 'B11 · con 20 pagadas, la amiga 21 cobra su bienvenida y su invitación (3.500) y su primera mano no le paga a I: estado tope; 20 líneas premio_invitador',
--               n = 18 and t1 = 'registrado' and s1 = 3500 and t2 = 'tope' and t3 = 'tope' and n1 = 20
--               and (select (pg_temp.gen1_como('authenticated', I, 'select public.mis_invitaciones()::text')::jsonb ->> 'n_pagadas')::integer) = 20,
--               format('pagadas de las 18=%s · 21 al alta=%s (%s) · su primera mano=%s → %s · líneas de I=%s', n, t1, s1, t2, t3, n1));
--
--     -- ── B12 · «Esta semana»: los dos premios suman ───────────────────────
--     select x.desde, x.hasta into d, h from public.semana_chicago(now()) x;
--     select f2.cifra into s0 from public.semana_fortunas(d, h) f2 where f2.jugador_id = A;
--     select f2.cifra into s1 from public.semana_fortunas(d, h) f2 where f2.jugador_id = I;
--     f := f || pg_temp.gen1_fila(112, 'B12 · «Esta semana» suma los dos: el invitado 2.500 + 1.000 = 3.500 (su mesa sigue abierta: no cuenta); la invitadora 2.500 + 20 × 1.000 = 22.500 (el ajuste no cuenta)',
--               s0 = 3500 and s1 = 22500, format('invitado=%s · invitadora=%s', s0, s1));
--
--     -- ── B13 · el enlace ──────────────────────────────────────────────────
--     t1 := pg_temp.gen1_como('authenticated', I, 'select public.mi_enlace_invitacion()::text');
--     delete from public.intentos_dinero where jugador_id = X;
--     t2 := pg_temp.gen1_como('authenticated', X, 'select public.mi_enlace_invitacion()::text');
--     t3 := pg_temp.gen1_como('authenticated', X, 'select public.mi_enlace_invitacion()::text');
--     t4 := pg_temp.gen1_como('authenticated', null, 'select public.mi_enlace_invitacion()::text');
--     f := f || pg_temp.gen1_fila(113, 'B13 · mi_enlace_invitacion: el de I es el mismo de siempre; X lo estrena con su forma y otra vez da el mismo; sin sesión, sin_sesion; anon no puede',
--               t1::jsonb = jsonb_build_object('estado', 'ok', 'codigo', cod)
--               and t2::jsonb ->> 'estado' = 'ok' and t2::jsonb ->> 'codigo' ~ '^[A-HJ-NP-Z2-9]{6}$' and t2::jsonb ->> 'codigo' <> cod
--               and t3 = t2 and t4::jsonb = '{"estado":"sin_sesion","codigo":null}'::jsonb
--               and pg_temp.gen1_como('anon', null, 'select public.mi_enlace_invitacion()::text') = 'ERROR·42501',
--               format('I %s · X %s y %s · sin sesión %s', t1, t2, t3, t4));
--
--     -- ── B14 · el cliente sólo ve lo suyo y no escribe ────────────────────
--     t1 := pg_temp.gen1_como('authenticated', A, 'select count(*)::text from public.invitaciones');
--     t2 := pg_temp.gen1_como('authenticated', I, 'select count(*)::text from public.invitaciones');
--     t3 := pg_temp.gen1_como('authenticated', A, 'select count(*)::text from public.enlaces_invitacion');
--     t4 := pg_temp.gen1_como('authenticated', A, 'select count(*)::text from public.premios_invitacion');
--     ok := t1 = '1' and t2 = (select count(*)::text from public.invitaciones where invitador_id = I) and t3 = '0' and t4 = 'ERROR·42501'
--           and pg_temp.gen1_como('authenticated', A, format('insert into public.enlaces_invitacion (jugador_id, codigo) values (%L, ''ABCDEF'') returning ''ok''', A)) = 'ERROR·42501'
--           and pg_temp.gen1_como('authenticated', I, format('update public.invitaciones set visto = false where invitador_id = %L returning ''ok''', I)) = 'ERROR·42501'
--           and pg_temp.gen1_como('authenticated', A, format('select public.cobrar_invitacion_alta(%L, %L)', A, cod)) = 'ERROR·42501'
--           and pg_temp.gen1_como('authenticated', A, format('select public.cobrar_invitador_si_toca(%L)', A)) = 'ERROR·42501'
--           and pg_temp.gen1_como('anon', null, 'select public.mis_invitaciones()::text') = 'ERROR·42501'
--           and pg_temp.gen1_como('anon', null, 'select public.mi_llegada()::text') = 'ERROR·42501';
--     f := f || pg_temp.gen1_fila(114, 'B14 · el invitado ve sólo su invitación y la invitadora sólo las suyas; nadie lee premios_invitacion, escribe en las tablas ni llama a las internas; anon no llama a ninguna',
--               ok, format('A ve %s · I ve %s · A ve enlaces %s · premios → %s', t1, t2, t3, t4));
--
--     -- ── B15 · el evento del cliente ──────────────────────────────────────
--     select count(*) into n from public.eventos where jugador_id = I and tipo = 'invitacion_enviada';
--     t1 := pg_temp.gen1_como('authenticated', I, 'select public.registrar_evento(''invitacion_enviada'', ''{"via":"wa"}'')::text')
--           || ',' || pg_temp.gen1_como('authenticated', I, 'select public.registrar_evento(''invitacion_enviada'', ''{"via":"share"}'')::text')
--           || ',' || pg_temp.gen1_como('authenticated', I, 'select public.registrar_evento(''invitacion_enviada'', ''{"via":"copiar"}'')::text');
--     t2 := pg_temp.gen1_como('authenticated', I, 'select public.registrar_evento(''invitacion_enviada'', ''{"via":"correo"}'')::text')
--           || ',' || pg_temp.gen1_como('authenticated', I, 'select public.registrar_evento(''invitacion_enviada'', ''{"via":"wa","codigo":"K7Q2M9"}'')::text')
--           || ',' || pg_temp.gen1_como('authenticated', I, 'select public.registrar_evento(''invitado_registrado'', ''{"estado":"registrado"}'')::text')
--           || ',' || pg_temp.gen1_como('authenticated', I, 'select public.registrar_evento(''invitador_pagado'', ''{"n":1}'')::text');
--     select count(*) into n1 from public.eventos where jugador_id = I and tipo = 'invitacion_enviada';
--     f := f || pg_temp.gen1_fila(115, 'B15 · registrar_evento(invitacion_enviada) con via wa, share o copiar → true y una fila cada uno; otra via, una clave de más o los dos del servidor → false',
--               t1 = 'true,true,true' and t2 = 'false,false,false,false' and n1 = n + 3,
--               format('buenos %s · malos %s · filas %s → %s', t1, t2, n, n1));
--
--     raise exception 'gen1_deshacer';
--   exception when others then
--     if sqlerrm <> 'gen1_deshacer' then
--       f := f || pg_temp.gen1_fila(9999, 'X · el guion se detuvo', false, sqlstate || ' · ' || sqlerrm);
--     end if;
--   end;
--
--   perform set_config('request.jwt.claims', '', true);
--   return query
--     select (y ->> 'o')::integer, y ->> 'c', y ->> 'r', y ->> 'd'
--       from jsonb_array_elements(f) y;
-- end
-- $fn$;
-- -- ── FIN DEL GRUPO B ────────────────────────────────────────────────────────
--
-- select prueba, resultado, detalle
--   from (select * from pg_temp.gen1_verificar_a()
--         union all
--         select * from pg_temp.gen1_verificar_b()) x
--  order by orden;
--
-- rollback;
-- ── FIN DEL GUION ──────────────────────────────────────────────────────────
