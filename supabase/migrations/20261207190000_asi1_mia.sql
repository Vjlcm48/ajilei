-- ═══════════════════════════════════════════════════════════════════════════
-- AJILEI · ASI-1 · Mia — El contador de mensajes (sin texto) y sus candados
-- ═══════════════════════════════════════════════════════════════════════════
-- Ficha AJILEI_ASI-1_Fase1_Codigo_v1.0.md §3 (tramo S), K-3, K-6 y K-7. Diseño: el
-- informe de la Fase 0 (`docs/reportes/AJILEI_ASI-1_Fase0_Informe_v1.0.md`, §6 B5 y D-9,
-- D-12). Verificación: supabase/pruebas/asi1_mia_verificacion.sql (la de Victor, no
-- escribe nada) y supabase/pruebas/asi1_mia_datos_verificacion.sql (solo `npm run guiones`).
--
-- ── QUÉ TRAE ───────────────────────────────────────────────────────────────
--   1 · `mia_uso`: los mensajes de cada jugador por día de Chicago. Un número, sin texto.
--   2 · `mia_intentos`: la hora de cada intento, para el ritmo por minuto. Sin texto.
--   3 · `mia_limites()`: los topes, en un solo sitio (40 al día, 6 por minuto, techo).
--   4 · `mia_contar(p_uid)`: los candados en una llamada atómica, ANTES de llamar a Claude.
--   5 · `mia_devolver(p_uid)`: devuelve el mensaje si el fallo fue del servicio (D-12).
--   6 · `registrar_evento`: la lista blanca suma los cuatro eventos de Mia del cliente.
--
-- ── PRIVACIDAD (normativo §7.1) ────────────────────────────────────────────
-- Ninguna tabla guarda texto: `mia_uso` guarda un número por día y `mia_intentos` horas.
-- Los eventos `mia_*` llevan claves y números, nunca lo que el jugador escribió ni lo que
-- Mia respondió. Borrar la cuenta lo borra todo en cascada (INV-71).
--
-- ── QUIÉN LLAMA ────────────────────────────────────────────────────────────
-- `mia_contar` y `mia_devolver` solo las llama la función `mia` con la llave de servicio:
-- reciben el uid del JWT ya verificado, porque con esa llave `auth.uid()` vale `null`
-- (D-9: por eso no se reutiliza `contar_intento_dinero`). Nadie del cliente las ejecuta.
-- ═══════════════════════════════════════════════════════════════════════════


-- ── 1 · `mia_uso` ──────────────────────────────────────────────────────────
create table public.mia_uso (
  jugador_id uuid    not null references public.profiles(id) on delete cascade,
  dia        date    not null,
  n          integer not null default 0,
  primary key (jugador_id, dia),
  constraint mia_uso_n_chk check (n >= 0)
);

comment on table public.mia_uso is
  'ASI-1 · Mensajes a Mia por jugador y día de Chicago (dia_chicago). Solo un número, sin texto. La mueven mia_contar y mia_devolver. RLS sin políticas.';

-- El techo general suma el día de todos: por día, sin recorrer la tabla entera.
create index mia_uso_dia_idx on public.mia_uso (dia);

alter table public.mia_uso enable row level security;
revoke all on table public.mia_uso from public, anon, authenticated;


-- ── 2 · `mia_intentos` ─────────────────────────────────────────────────────
create table public.mia_intentos (
  id         bigint      generated always as identity primary key,
  jugador_id uuid        not null references public.profiles(id) on delete cascade,
  en         timestamptz not null default now()
);

comment on table public.mia_intentos is
  'ASI-1 · La hora de cada intento de mensaje a Mia, para el ritmo por minuto. Sin texto. mia_contar purga lo de más de 1 h. RLS sin políticas.';

create index mia_intentos_jugador_en_idx on public.mia_intentos (jugador_id, en);

alter table public.mia_intentos enable row level security;
revoke all on table public.mia_intentos from public, anon, authenticated;
revoke all on sequence public.mia_intentos_id_seq from public, anon, authenticated;


-- ── 3 · `mia_limites` ──────────────────────────────────────────────────────
-- Normativo §7.2. `techo` es el techo general diario de toda Mia (todos los jugadores),
-- PROVISIONAL hasta el STOP-A (ficha K-3; normativo §12): 5.000 mensajes al día. A unos
-- USD 0,0005 por mensaje (§7.3) son unos USD 2,50 al día, dentro de los USD 100 al mes de
-- la cuenta (§7.4). Cambiarlo es otra migración con `create or replace`.
create or replace function public.mia_limites(out por_dia integer, out por_minuto integer, out techo integer)
language sql
immutable
set search_path = ''
as $fn$ select 40, 6, 5000 $fn$;

comment on function public.mia_limites() is
  'ASI-1 · Los topes de Mia (normativo §7.2): por_dia 40 por jugador, por_minuto 6 por jugador, techo 5000 al día para toda Mia (provisional hasta el STOP-A).';


-- ── 4 · `mia_contar` ───────────────────────────────────────────────────────
-- Purga, anota y cuenta, como `contar_intento_dinero` (eco1a §7), y en este orden:
--   ritmo    · más de 6 intentos en el último minuto (este incluido);
--   tope_dia · el jugador ya llevaba 40 mensajes hoy;
--   techo    · toda Mia ya llevaba el techo de hoy;
--   ok       · el mensaje cuenta: el día sube en 1.
-- El intento se anota SIEMPRE, también el rechazado: quien insiste sigue frenado.
--
-- SIN `raise` (la lección de S10, eco1a §7): un rechazo devuelve su motivo y termina
-- normalmente, así la anotación del intento se confirma con la transacción.
--
-- La subida es condicional (`where n < por_dia`): dos llamadas a la vez con 39 no dejan el
-- día en 41; la que pierde recibe `tope_dia`. El techo se lee antes de subir, así que bajo
-- carrera puede pasarse por unas pocas llamadas: es un freno de gasto, no un libro.
--
-- MED (K-7): cada llamada deja un evento sin texto, escrito aquí y no por el cliente:
-- `mia_mensaje` con el número del día al pasar, o `mia_tope` con el motivo al frenar.
--
-- Sin uid, o sin perfil (antes del Bautizo), no anota (la FK lo impediría) y responde
-- `sin_perfil`: la función ya lo filtra antes con `profiles`; esto es la red.
create or replace function public.mia_contar(p_uid uuid)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $fn$
declare
  v_lim   record;
  v_dia   date   := public.dia_chicago(now());
  v_min   integer;
  v_hoy   integer;
  v_todos bigint;
  v_n     integer;
  v_r     text;
begin
  if p_uid is null or not exists (select 1 from public.profiles p where p.id = p_uid) then
    return 'sin_perfil';
  end if;
  select l.por_dia, l.por_minuto, l.techo into v_lim from public.mia_limites() l;

  delete from public.mia_intentos
   where jugador_id = p_uid and en < now() - interval '1 hour';

  insert into public.mia_intentos (jugador_id) values (p_uid);

  select count(*) into v_min
    from public.mia_intentos
   where jugador_id = p_uid and en > now() - interval '1 minute';

  select coalesce((select u.n from public.mia_uso u where u.jugador_id = p_uid and u.dia = v_dia), 0)
    into v_hoy;
  select coalesce(sum(u.n), 0) into v_todos from public.mia_uso u where u.dia = v_dia;

  if v_min > v_lim.por_minuto then
    v_r := 'ritmo';
  elsif v_hoy >= v_lim.por_dia then
    v_r := 'tope_dia';
  elsif v_todos >= v_lim.techo then
    v_r := 'techo';
  else
    insert into public.mia_uso as u (jugador_id, dia, n) values (p_uid, v_dia, 1)
    on conflict (jugador_id, dia) do update set n = u.n + 1
      where u.n < v_lim.por_dia
    returning u.n into v_n;
    v_r := case when v_n is null then 'tope_dia' else 'ok' end;
  end if;

  if v_r = 'ok' then
    insert into public.eventos (jugador_id, tipo, datos)
    values (p_uid, 'mia_mensaje', jsonb_build_object('n', v_n));
  else
    insert into public.eventos (jugador_id, tipo, datos)
    values (p_uid, 'mia_tope', jsonb_build_object('motivo', v_r));
  end if;

  return v_r;
end
$fn$;

comment on function public.mia_contar(uuid) is
  'ASI-1 · Los candados de Mia antes de llamar a Claude: anota el intento y devuelve ok | ritmo | tope_dia | techo (o sin_perfil). Sin raise. Deja un evento mia_mensaje o mia_tope sin texto. Solo service_role.';


-- ── 5 · `mia_devolver` ─────────────────────────────────────────────────────
-- D-12: si Claude no contestó por su lado (timeout, 5xx, 429 de Anthropic), el mensaje no
-- se le cobra al jugador: el día baja en 1, nunca de 0. El intento del minuto se queda (el
-- ritmo sigue protegiendo) y el evento `mia_mensaje` también (`eventos` es de solo
-- inserción). Los rechazos del modelo NO se devuelven (K-6). true = devuelto.
create or replace function public.mia_devolver(p_uid uuid)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $fn$
begin
  update public.mia_uso
     set n = n - 1
   where jugador_id = p_uid and dia = public.dia_chicago(now()) and n > 0;
  return found;
end
$fn$;

comment on function public.mia_devolver(uuid) is
  'ASI-1 · Devuelve el mensaje de hoy (n − 1, nunca bajo 0) cuando el fallo fue del servicio. true = devuelto. Solo service_role.';


-- ── 6 · `registrar_evento`: los eventos de Mia del cliente ─────────────────
-- Cuerpo de `med1a_eventos` §3 sin más cambio que la lista blanca (K-7):
--   mia_abrir   { pantalla }  · la ventana se abrió;
--   mia_idea    { clave }     · tocó una idea (la clave del texto, no el texto);
--   mia_ocultar { via }       · 'x' o 'lanzar';
--   mia_mostrar { via }       · 'cfg' o 'como'.
-- `mia_mensaje` y `mia_tope` no entran por aquí: los escribe `mia_contar`, y un cliente no
-- los finge. Misma firma, mismos permisos (A7 del guion de MED-1a).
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
begin
  if v_uid is null then
    return false;
  end if;
  if not exists (select 1 from public.profiles p where p.id = v_uid) then
    return false;
  end if;
  if p_tipo is null or p_tipo not in ('pvp_reconexion', 'mia_abrir', 'mia_idea', 'mia_ocultar', 'mia_mostrar') then
    return false;
  end if;
  if jsonb_typeof(v_datos) <> 'object' or pg_catalog.pg_column_size(v_datos) > 2048 then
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


-- ── Permisos ───────────────────────────────────────────────────────────────
-- Las de Mia: solo la función `mia`, con la llave de servicio.
revoke all     on function public.mia_limites()       from public, anon, authenticated;
revoke all     on function public.mia_contar(uuid)    from public, anon, authenticated;
revoke all     on function public.mia_devolver(uuid)  from public, anon, authenticated;
grant  execute on function public.mia_limites()       to service_role;
grant  execute on function public.mia_contar(uuid)    to service_role;
grant  execute on function public.mia_devolver(uuid)  to service_role;

-- `registrar_evento`: los mismos de med1a (el `create or replace` los conserva; se repiten
-- para que esta migración se lea sola).
revoke execute on function public.registrar_evento(text, jsonb) from public, anon;
grant  execute on function public.registrar_evento(text, jsonb) to authenticated, service_role;


-- ═══════════════════════════════════════════════════════════════════════════
-- VERIFICACIÓN — correr DESPUÉS del push en el SQL Editor
-- ═══════════════════════════════════════════════════════════════════════════
-- El guion de Victor es `supabase/pruebas/asi1_mia_verificacion.sql`: se pega ENTERO, se
-- corre una vez y se guarda como «ASI-1 · verificación». Devuelve `prueba | resultado |
-- detalle`: el Grupo A (definiciones, permisos, tablas sin texto, topes y la lista blanca)
-- y el Grupo B (el estado vivo: ninguna fila negativa y ningún día por encima del tope).
-- Cada fila debe decir PASA. No escribe nada.
--
-- El de datos fabricados (`supabase/pruebas/asi1_mia_datos_verificacion.sql`: los cuatro
-- candados, la devolución, los eventos y la cascada) NO se pega en el Editor: lo corre
-- solo `npm run guiones`.
--
-- CORRIDA REAL · pendiente. Va al informe de la tanda de código de ASI-1; este archivo, una
-- vez aplicado, no se edita.
--
-- Copia comentada del guion de Victor, tal como está en `supabase/pruebas/` al escribir esta
-- migración (si difieren, manda el de `supabase/pruebas/`):
-- -- ═══════════════════════════════════════════════════════════════════════════
-- -- AJILEI · ASI-1 · Mia — Verificación del contador y los candados
-- -- ═══════════════════════════════════════════════════════════════════════════
-- -- CÓMO SE USA: se pega ENTERO en el SQL Editor DESPUÉS del `db push`, se corre
-- -- UNA vez y se guarda como «ASI-1 · verificación». 9 filas, todas PASA.
-- -- NO ESCRIBE NADA: `begin;` … `rollback;` y funciones en `pg_temp`.
-- -- ═══════════════════════════════════════════════════════════════════════════
--
-- begin;
--
-- create function pg_temp.asi1_llamar(p_sql text, p_rol text)
-- returns text
-- language plpgsql
-- as $fn$
-- declare
--   v text;
-- begin
--   perform set_config('request.jwt.claims', '', true);
--   execute format('set local role %I', p_rol);
--   execute p_sql into v;
--   reset role;
--   return coalesce(v, 'null');
-- exception when others then
--   return 'ERROR·' || sqlstate || '·' || sqlerrm;
-- end
-- $fn$;
--
-- create function pg_temp.asi1_verificar()
-- returns table (orden numeric, prueba text, resultado text, detalle text)
-- language plpgsql
-- as $fn$
-- declare
--   v_o numeric[] := '{}';
--   v_p text[]    := '{}';
--   v_r text[]    := '{}';
--   v_d text[]    := '{}';
--   t1 text; t2 text; t3 text;
--   n  bigint; n1 bigint; n2 bigint; n3 bigint;
--   ok1 boolean; ok2 boolean; ok3 boolean; ok4 boolean;
--   l  record;
--   src text;
-- begin
--   begin
--     -- ═══ GRUPO A · definiciones y permisos ═══════════════════════════════
--
--     -- ── A1 · las dos tablas: RLS activo, cero políticas, nada para el cliente ──
--     select count(*) into n
--       from pg_class c join pg_namespace s on s.oid = c.relnamespace
--      where s.nspname = 'public' and c.relname in ('mia_uso', 'mia_intentos') and c.relrowsecurity;
--     select count(*) into n1 from pg_policies where schemaname = 'public' and tablename in ('mia_uso', 'mia_intentos');
--     ok1 := not (has_table_privilege('anon', 'public.mia_uso', 'select,insert,update,delete')
--              or has_table_privilege('authenticated', 'public.mia_uso', 'select,insert,update,delete')
--              or has_table_privilege('anon', 'public.mia_intentos', 'select,insert,update,delete')
--              or has_table_privilege('authenticated', 'public.mia_intentos', 'select,insert,update,delete'));
--     v_o := v_o || 1; v_p := v_p || 'A1 · mia_uso y mia_intentos: RLS activo, cero políticas, ningún privilegio de anon ni authenticated'::text;
--     v_r := v_r || case when n = 2 and n1 = 0 and ok1 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('con RLS=%s de 2 · políticas=%s · cerradas al cliente=%s', n, n1, ok1);
--
--     -- ── A2 · ninguna columna puede guardar texto (§7.1) ──────────────────
--     select count(*), string_agg(table_name || '.' || column_name || ':' || data_type, ', ' order by table_name, ordinal_position)
--       into n, t1
--       from information_schema.columns
--      where table_schema = 'public' and table_name in ('mia_uso', 'mia_intentos');
--     select count(*) into n1
--       from information_schema.columns
--      where table_schema = 'public' and table_name in ('mia_uso', 'mia_intentos')
--        and data_type not in ('uuid', 'date', 'integer', 'bigint', 'timestamp with time zone');
--     v_o := v_o || 2; v_p := v_p || 'A2 · sin texto: las columnas de mia_uso y mia_intentos son solo uuid, fecha, números y horas'::text;
--     v_r := v_r || case when n = 6 and n1 = 0 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('columnas=%s · de otro tipo=%s · %s', n, n1, t1);
--
--     -- ── A3 · borrar la cuenta lo borra todo (INV-71) ─────────────────────
--     select count(*) into n
--       from pg_constraint k
--      where k.contype = 'f' and k.confdeltype = 'c'
--        and k.confrelid = 'public.profiles'::regclass
--        and k.conrelid in ('public.mia_uso'::regclass, 'public.mia_intentos'::regclass);
--     v_o := v_o || 3; v_p := v_p || 'A3 · las dos tablas cuelgan de profiles con on delete cascade'::text;
--     v_r := v_r || case when n = 2 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('claves en cascada=%s de 2', n);
--
--     -- ── A4 · los topes (normativo §7.2) ──────────────────────────────────
--     select * into l from public.mia_limites();
--     select f.provolatile = 'i' into ok1 from pg_proc f where f.oid = 'public.mia_limites()'::regprocedure;
--     v_o := v_o || 4; v_p := v_p || 'A4 · mia_limites(): 40 al día, 6 por minuto, techo 5000 (provisional); immutable'::text;
--     v_r := v_r || case when l.por_dia = 40 and l.por_minuto = 6 and l.techo = 5000 and ok1 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('por_dia=%s · por_minuto=%s · techo=%s · immutable=%s', l.por_dia, l.por_minuto, l.techo, ok1);
--
--     -- ── A5 · mia_contar y mia_devolver: una firma, definer, solo service_role ──
--     select count(*) into n
--       from pg_proc f join pg_namespace s on s.oid = f.pronamespace
--      where s.nspname = 'public' and f.proname in ('mia_contar', 'mia_devolver');
--     select count(*) into n1
--       from pg_proc f
--      where f.oid in ('public.mia_contar(uuid)'::regprocedure, 'public.mia_devolver(uuid)'::regprocedure)
--        and f.prosecdef and f.proconfig @> array['search_path=""'];
--     ok1 := pg_get_function_result('public.mia_contar(uuid)'::regprocedure) = 'text'
--        and pg_get_function_result('public.mia_devolver(uuid)'::regprocedure) = 'boolean';
--     ok2 := has_function_privilege('service_role', 'public.mia_contar(uuid)', 'execute')
--        and has_function_privilege('service_role', 'public.mia_devolver(uuid)', 'execute')
--        and has_function_privilege('service_role', 'public.mia_limites()', 'execute');
--     ok3 := not (has_function_privilege('authenticated', 'public.mia_contar(uuid)', 'execute')
--              or has_function_privilege('anon', 'public.mia_contar(uuid)', 'execute')
--              or has_function_privilege('authenticated', 'public.mia_devolver(uuid)', 'execute')
--              or has_function_privilege('anon', 'public.mia_devolver(uuid)', 'execute')
--              or has_function_privilege('authenticated', 'public.mia_limites()', 'execute'));
--     ok4 := not exists (select 1 from pg_proc f, aclexplode(f.proacl) a
--                         where f.oid in ('public.mia_contar(uuid)'::regprocedure, 'public.mia_devolver(uuid)'::regprocedure)
--                           and a.grantee = 0 and a.privilege_type = 'EXECUTE');
--     v_o := v_o || 5; v_p := v_p || 'A5 · mia_contar(uuid) → text y mia_devolver(uuid) → boolean: una firma cada una, definer, search_path vacío; las ejecuta service_role, no authenticated, anon ni public'::text;
--     v_r := v_r || case when n = 2 and n1 = 2 and ok1 and ok2 and ok3 and ok4 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('firmas=%s de 2 · definer y search_path=%s de 2 · tipos=%s · service_role=%s · cerradas al cliente=%s · sin public=%s', n, n1, ok1, ok2, ok3, ok4);
--
--     -- ── A6 · el cliente no puede llamarlas ───────────────────────────────
--     t1 := pg_temp.asi1_llamar('select public.mia_contar(null)', 'authenticated');
--     t2 := pg_temp.asi1_llamar('select public.mia_devolver(null)::text', 'anon');
--     v_o := v_o || 6; v_p := v_p || 'A6 · authenticated llama a mia_contar y anon a mia_devolver: permiso denegado (42501), sin llegar a ejecutarse'::text;
--     v_r := v_r || case when t1 like 'ERROR·42501%' and t2 like 'ERROR·42501%' then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('authenticated → %s · anon → %s', left(t1, 11), left(t2, 11));
--
--     -- ── A7 · registrar_evento: la lista blanca con los cuatro de Mia ─────
--     select count(*) into n from pg_proc f join pg_namespace s on s.oid = f.pronamespace
--      where s.nspname = 'public' and f.proname = 'registrar_evento';
--     select f.prosrc into src from pg_proc f where f.oid = 'public.registrar_evento(text, jsonb)'::regprocedure;
--     ok1 := src like '%''pvp_reconexion'', ''mia_abrir'', ''mia_idea'', ''mia_ocultar'', ''mia_mostrar''%';
--     ok2 := src not like '%''mia_mensaje''%' and src not like '%''mia_tope''%';
--     ok3 := has_function_privilege('authenticated', 'public.registrar_evento(text, jsonb)', 'execute')
--        and not has_function_privilege('anon', 'public.registrar_evento(text, jsonb)', 'execute');
--     v_o := v_o || 7; v_p := v_p || 'A7 · registrar_evento: una firma; admite pvp_reconexion y los cuatro de Mia del cliente (abrir, idea, ocultar, mostrar), no mia_mensaje ni mia_tope; authenticated sí, anon no'::text;
--     v_r := v_r || case when n = 1 and ok1 and ok2 and ok3 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('firmas=%s · lista=%s · sin los del servidor=%s · permisos=%s', n, ok1, ok2, ok3);
--
--     -- ═══ GRUPO B · el estado vivo ════════════════════════════════════════
--
--     -- ── B1 · ningún día negativo ni por encima del tope ──────────────────
--     select count(*), count(*) filter (where u.n < 0 or u.n > l.por_dia), coalesce(max(u.n), 0)
--       into n, n1, n2 from public.mia_uso u;
--     select coalesce(sum(u.n), 0) into n3 from public.mia_uso u where u.dia = public.dia_chicago(now());
--     v_o := v_o || 8; v_p := v_p || 'B1 · mia_uso: ningún día por debajo de 0 ni por encima de 40'::text;
--     v_r := v_r || case when n1 = 0 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('filas=%s · fuera de rango=%s · máximo=%s · mensajes de hoy (toda Mia)=%s', n, n1, n2, n3);
--
--     -- ── B2 · los eventos de Mia no llevan texto ──────────────────────────
--     select count(*), count(*) filter (where exists (
--              select 1 from jsonb_object_keys(e.datos) k where k not in ('n', 'motivo', 'pantalla', 'clave', 'via')))
--       into n, n1
--       from public.eventos e where e.tipo like 'mia\_%';
--     v_o := v_o || 9; v_p := v_p || 'B2 · eventos mia_*: solo las claves n, motivo, pantalla, clave y via (ninguna con el texto de la conversación)'::text;
--     v_r := v_r || case when n1 = 0 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('eventos mia_*=%s · con otras claves=%s', n, n1);
--
--     raise exception 'asi1_deshacer';
--   exception when others then
--     if sqlerrm <> 'asi1_deshacer' then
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
--   from pg_temp.asi1_verificar()
--  order by orden;
--
-- rollback;
-- ── FIN DEL GUION ──────────────────────────────────────────────────────────
