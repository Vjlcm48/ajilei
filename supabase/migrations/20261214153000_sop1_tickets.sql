-- ═══════════════════════════════════════════════════════════════════════════
-- AJILEI · SOP-1 — El ticket de soporte desde Mia
-- ═══════════════════════════════════════════════════════════════════════════
-- Ficha AJILEI_SOP-1_Tanda_v1.0.md §1 y §2.1; diseño: el informe de la Fase 0
-- (`docs/reportes/AJILEI_SOP-1_Fase0_Informe_v1.0.md`, §3.4 y §4). Verificación:
-- supabase/pruebas/sop1_verificacion.sql (la de Victor, 10 filas; no escribe nada) y
-- supabase/pruebas/sop1_datos_verificacion.sql (solo `npm run guiones`).
--
-- ── QUÉ TRAE ───────────────────────────────────────────────────────────────
--   1 · `tickets_soporte`: lo que el jugador envió con el botón «Enviar a soporte».
--   2 · `soporte_ofrecer(p_jugador, p_respuesta)`: anota la oferta, o dice que no si el
--       jugador ya mandó sus 5 de hoy.
--   3 · `soporte_guardar(p_jugador, p_respuesta, p_pantalla, p_mensaje)`: los candados y la
--       escritura, en una sola transacción.
--   4 · `soporte_aviso(p_id)`: el correo de ese ticket salió.
--
-- ── PRIVACIDAD (INV-102) ───────────────────────────────────────────────────
-- El ticket guarda SOLO lo que el jugador envía al tocar el botón: su usuario, la pantalla,
-- la fecha y su mensaje. Ni el aparato, ni el historial, ni el texto de Mia, ni el correo (la
-- función `mia` lo lee de Auth para el `Reply-To` y no lo escribe). Los eventos llevan un
-- identificador o un motivo, nunca texto. Borrar la cuenta lo borra todo en cascada (INV-71).
--
-- ── QUIÉN LLAMA ────────────────────────────────────────────────────────────
-- Las tres funciones solo las llama la función `mia` con la llave de servicio: reciben el uid
-- del token ya verificado. `usuario` sale de `profiles`, nunca del cuerpo de la petición.
--
-- ── LO QUE NO CAMBIA ───────────────────────────────────────────────────────
-- `registrar_evento` NO se toca: los tres eventos (`soporte_ofrecido`, `soporte_enviado`,
-- `soporte_fallo`) los escriben estas funciones, como `mia_contar` escribe `mia_mensaje`. Un
-- cliente no los puede fingir (INV-87). `eventos_tipo_chk` ya admite los tres nombres.
-- ═══════════════════════════════════════════════════════════════════════════


-- ── 1 · `tickets_soporte` ──────────────────────────────────────────────────
-- `respuesta_id` es único: una respuesta de Mia da un solo ticket. `usuario` es el nombre de
-- ese momento (se puede cambiar). `pantalla` sigue la regla de forma de los eventos de Mia.
create table public.tickets_soporte (
  id            bigint      generated always as identity primary key,
  jugador_id    uuid        not null references public.profiles(id) on delete cascade,
  respuesta_id  text        not null,
  usuario       text        not null,
  pantalla      text        not null,
  mensaje       text        not null,
  creado_en     timestamptz not null default now(),
  estado        text        not null default 'nuevo',
  aviso_enviado boolean     not null default false,

  constraint tickets_soporte_respuesta_uniq unique (respuesta_id),
  constraint tickets_soporte_respuesta_chk  check (respuesta_id ~ '^[a-z0-9-]{8,40}$'),
  constraint tickets_soporte_pantalla_chk   check (pantalla ~ '^[a-z0-9._-]{1,40}$'),
  constraint tickets_soporte_mensaje_chk    check (char_length(mensaje) between 1 and 500),
  constraint tickets_soporte_estado_chk     check (estado in ('nuevo', 'atendido'))
);

comment on table public.tickets_soporte is
  'SOP-1 · Los tickets que el jugador envía a soporte desde Mia: usuario, pantalla, fecha y su mensaje, nada más (INV-102). Los escribe soporte_guardar. RLS sin políticas.';

-- El tope del día y los avisos de hoy miran por fecha; el de un jugador, por jugador y fecha.
create index tickets_soporte_creado_idx         on public.tickets_soporte (creado_en);
create index tickets_soporte_jugador_creado_idx on public.tickets_soporte (jugador_id, creado_en);

alter table public.tickets_soporte enable row level security;
revoke all on table public.tickets_soporte from public, anon, authenticated;
revoke all on sequence public.tickets_soporte_id_seq from public, anon, authenticated;


-- ── 2 · `soporte_ofrecer` ──────────────────────────────────────────────────
-- Mia marcó una respuesta como de soporte. `true` = el cliente puede enseñar el botón, y queda
-- `soporte_ofrecido {id}`: sin esa fila, `soporte_guardar` no acepta el ticket. `false` = el
-- jugador ya mandó 5 hoy (día de Chicago): sin botón y sin anotar; le queda el correo que
-- lleva la frase de Mia. También `false` sin perfil o con un identificador mal formado.
create or replace function public.soporte_ofrecer(p_jugador uuid, p_respuesta text)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $fn$
declare
  c_tope constant integer := 5;   -- el mismo de `soporte_guardar` (lo compara el guion, A8)
  v_hoy  timestamptz := public.dia_chicago(now())::timestamp at time zone 'America/Chicago';
begin
  if p_respuesta is null or p_respuesta !~ '^[a-z0-9-]{8,40}$'
     or not exists (select 1 from public.profiles p where p.id = p_jugador) then
    return false;
  end if;
  if (select count(*) from public.tickets_soporte t
       where t.jugador_id = p_jugador and t.creado_en >= v_hoy) >= c_tope then
    return false;
  end if;

  insert into public.eventos (jugador_id, tipo, datos)
  values (p_jugador, 'soporte_ofrecido', jsonb_build_object('id', p_respuesta));
  return true;
end
$fn$;

comment on function public.soporte_ofrecer(uuid, text) is
  'SOP-1 · Anota la oferta del botón (soporte_ofrecido {id}) y devuelve true, o false sin anotar si el jugador ya mandó 5 tickets hoy (día de Chicago). Solo service_role.';


-- ── 3 · `soporte_guardar` ──────────────────────────────────────────────────
-- Los candados, en este orden:
--   sin_perfil · no hay cuenta a la que anotarle nada (tampoco el fallo: la FK lo impediría);
--   sin_oferta · Mia no le ofreció ese botón a ESE jugador;
--   repetido   · esa respuesta ya tiene su ticket: `ok`, con el mismo id y sin escribir nada;
--   forma      · la pantalla no es un identificador corto, o el mensaje no tiene de 1 a 500;
--   tope_dia   · ya mandó 5 hoy (día de Chicago).
-- Rechazado, deja `soporte_fallo {motivo}`; SIN `raise`, para que la anotación se confirme
-- (la lección de S10, eco1a §7). Guardado, deja `soporte_enviado {id}`.
--
-- DOS TOQUES A LA VEZ: la fila del perfil se bloquea al entrar y hace cola por jugador. El
-- segundo toque espera y ve el ticket del primero; dos respuestas distintas no pasan de 5.
--
-- `avisos_hoy`: cuántos tickets de hoy, de TODA la app, tienen ya su correo. Con él decide la
-- función `mia` si manda otro (30 al día, para no gastar el cupo de los códigos de inicio de
-- sesión). Bajo carrera puede pasarse por unos pocos: es un freno, no un libro.
create or replace function public.soporte_guardar(p_jugador uuid, p_respuesta text, p_pantalla text, p_mensaje text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $fn$
declare
  c_tope    constant integer := 5;   -- el mismo de `soporte_ofrecer` (lo compara el guion, A8)
  v_hoy     timestamptz := public.dia_chicago(now())::timestamp at time zone 'America/Chicago';
  v_usuario text;
  v_id      bigint;
  v_avisos  bigint;
  v_motivo  text;
begin
  select p.username into v_usuario from public.profiles p where p.id = p_jugador for no key update;
  if v_usuario is null then
    return jsonb_build_object('ok', false, 'motivo', 'sin_perfil');
  end if;

  if not exists (select 1 from public.eventos e
                  where e.jugador_id = p_jugador and e.tipo = 'soporte_ofrecido'
                    and e.datos ->> 'id' = p_respuesta) then
    v_motivo := 'sin_oferta';
  else
    select t.id into v_id from public.tickets_soporte t
     where t.respuesta_id = p_respuesta and t.jugador_id = p_jugador;
    if v_id is not null then
      return jsonb_build_object('ok', true, 'repetido', true, 'id', v_id);
    end if;

    if p_pantalla is null or p_pantalla !~ '^[a-z0-9._-]{1,40}$'
       or p_mensaje is null or p_mensaje !~ '\S' or char_length(p_mensaje) > 500 then
      v_motivo := 'forma';
    elsif (select count(*) from public.tickets_soporte t
            where t.jugador_id = p_jugador and t.creado_en >= v_hoy) >= c_tope then
      v_motivo := 'tope_dia';
    end if;
  end if;

  if v_motivo is not null then
    insert into public.eventos (jugador_id, tipo, datos)
    values (p_jugador, 'soporte_fallo', jsonb_build_object('motivo', v_motivo));
    return jsonb_build_object('ok', false, 'motivo', v_motivo);
  end if;

  insert into public.tickets_soporte (jugador_id, respuesta_id, usuario, pantalla, mensaje)
  values (p_jugador, p_respuesta, v_usuario, p_pantalla, p_mensaje)
  returning id into v_id;

  insert into public.eventos (jugador_id, tipo, datos)
  values (p_jugador, 'soporte_enviado', jsonb_build_object('id', p_respuesta));

  select count(*) into v_avisos from public.tickets_soporte t
   where t.creado_en >= v_hoy and t.aviso_enviado;

  return jsonb_build_object('ok', true, 'id', v_id, 'avisos_hoy', v_avisos);
end
$fn$;

comment on function public.soporte_guardar(uuid, text, text, text) is
  'SOP-1 · Guarda el ticket de una respuesta ofrecida: {ok, id, avisos_hoy}, {ok, repetido, id} o {ok: false, motivo: sin_perfil | sin_oferta | forma | tope_dia}. Sin raise. Deja soporte_enviado {id} o soporte_fallo {motivo}. Solo service_role.';


-- ── 4 · `soporte_aviso` ────────────────────────────────────────────────────
create or replace function public.soporte_aviso(p_id bigint)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $fn$
begin
  update public.tickets_soporte set aviso_enviado = true where id = p_id;
end
$fn$;

comment on function public.soporte_aviso(bigint) is
  'SOP-1 · El correo de ese ticket salió: aviso_enviado = true. Solo service_role.';


-- ── Permisos ───────────────────────────────────────────────────────────────
revoke all     on function public.soporte_ofrecer(uuid, text)             from public, anon, authenticated;
revoke all     on function public.soporte_guardar(uuid, text, text, text) from public, anon, authenticated;
revoke all     on function public.soporte_aviso(bigint)                   from public, anon, authenticated;
grant  execute on function public.soporte_ofrecer(uuid, text)             to service_role;
grant  execute on function public.soporte_guardar(uuid, text, text, text) to service_role;
grant  execute on function public.soporte_aviso(bigint)                   to service_role;


-- ═══════════════════════════════════════════════════════════════════════════
-- VERIFICACIÓN — correr DESPUÉS del push en el SQL Editor
-- ═══════════════════════════════════════════════════════════════════════════
-- El guion de Victor es `supabase/pruebas/sop1_verificacion.sql`, de 10 filas: se pega
-- ENTERO, se corre una vez y se guarda como «SOP-1 · verificación». Cada fila debe decir
-- PASA. No escribe nada. El de datos fabricados (`sop1_datos_verificacion.sql`: la oferta,
-- el repetido, el tope de 5, cada rechazo, el aviso y la cascada) NO se pega en el Editor:
-- lo corre solo `npm run guiones`.
--
-- CORRIDA REAL · pendiente. Va al informe de la tanda de SOP-1; este archivo, una vez
-- aplicado, no se edita.
--
-- Copia comentada de los Grupos A y B, tal como están en `supabase/pruebas/` al escribir
-- esta migración (si difieren, manda el de `supabase/pruebas/`):
--     -- ═══ GRUPO A · la tabla, los permisos y las funciones ════════════════
--
--     -- ── A1 · las nueve columnas y ninguna más (INV-102) ──────────────────
--     select string_agg(column_name || ':' || data_type, ', ' order by ordinal_position) into t1
--       from information_schema.columns
--      where table_schema = 'public' and table_name = 'tickets_soporte';
--     v_o := v_o || 1; v_p := v_p || 'A1 · tickets_soporte: sus nueve columnas y ninguna más (ni correo, ni aparato, ni historial, ni respuesta de Mia)'::text;
--     v_r := v_r || case when t1 = 'id:bigint, jugador_id:uuid, respuesta_id:text, usuario:text, pantalla:text, mensaje:text, creado_en:timestamp with time zone, estado:text, aviso_enviado:boolean' then 'PASA' else 'FALLA' end;
--     v_d := v_d || coalesce(t1, 'no existe la tabla');
--
--     -- ── A2 · RLS activo, cero políticas, nada para el cliente ────────────
--     select count(*) into n
--       from pg_class c join pg_namespace s on s.oid = c.relnamespace
--      where s.nspname = 'public' and c.relname = 'tickets_soporte' and c.relrowsecurity;
--     select count(*) into n1 from pg_policies where schemaname = 'public' and tablename = 'tickets_soporte';
--     ok1 := not (has_table_privilege('anon', 'public.tickets_soporte', 'select,insert,update,delete,truncate,references,trigger')
--              or has_table_privilege('authenticated', 'public.tickets_soporte', 'select,insert,update,delete,truncate,references,trigger'));
--     ok2 := not (has_sequence_privilege('anon', 'public.tickets_soporte_id_seq', 'usage,select,update')
--              or has_sequence_privilege('authenticated', 'public.tickets_soporte_id_seq', 'usage,select,update'));
--     v_o := v_o || 2; v_p := v_p || 'A2 · tickets_soporte: RLS activo, cero políticas, ningún privilegio de anon ni authenticated (tampoco en su secuencia)'::text;
--     v_r := v_r || case when n = 1 and n1 = 0 and ok1 and ok2 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('con RLS=%s de 1 · políticas=%s · tabla cerrada=%s · secuencia cerrada=%s', n, n1, ok1, ok2);
--
--     -- ── A3 · la cascada, el único por respuesta, los candados y los índices ──
--     select count(*) into n
--       from pg_constraint k
--      where k.contype = 'f' and k.confdeltype = 'c'
--        and k.confrelid = 'public.profiles'::regclass and k.conrelid = 'public.tickets_soporte'::regclass;
--     select count(*) into n1
--       from pg_constraint k
--      where k.contype = 'u' and k.conrelid = 'public.tickets_soporte'::regclass
--        and pg_get_constraintdef(k.oid) = 'UNIQUE (respuesta_id)';
--     select count(*) into n2
--       from pg_constraint k
--      where k.contype = 'c' and k.conrelid = 'public.tickets_soporte'::regclass
--        and k.conname in ('tickets_soporte_respuesta_chk', 'tickets_soporte_pantalla_chk', 'tickets_soporte_mensaje_chk', 'tickets_soporte_estado_chk');
--     ok1 := exists (select 1 from pg_indexes where schemaname = 'public' and tablename = 'tickets_soporte' and indexdef like '%(creado_en)');
--     select string_agg(column_name || '=' || column_default, ', ' order by ordinal_position) into t1
--       from information_schema.columns
--      where table_schema = 'public' and table_name = 'tickets_soporte' and column_name in ('creado_en', 'estado', 'aviso_enviado');
--     ok2 := t1 = 'creado_en=now(), estado=''nuevo''::text, aviso_enviado=false';
--     v_o := v_o || 3; v_p := v_p || 'A3 · borrar la cuenta borra sus tickets (INV-71); un ticket por respuesta; cuatro candados de forma; índice por fecha; nace nuevo y sin aviso'::text;
--     v_r := v_r || case when n = 1 and n1 = 1 and n2 = 4 and ok1 and ok2 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('cascada=%s · único por respuesta=%s · candados=%s de 4 · índice=%s · por defecto: %s', n, n1, n2, ok1, t1);
--
--     -- ── A4 · las tres funciones: una firma, definer, search_path, dueño ──
--     select count(*) into n
--       from pg_proc f join pg_namespace s on s.oid = f.pronamespace
--      where s.nspname = 'public' and f.proname like 'soporte\_%';
--     fns := array(select x::regprocedure from unnest(c_funciones) as x);
--     select count(*) into n1
--       from pg_proc f
--      where f.oid = any (fns::oid[]) and f.prosecdef and f.proconfig @> array['search_path=""'];
--     -- El dueño: el mismo que el de la tabla y el de `mia_contar`; si no, `security definer` no alcanza.
--     select count(*) into n2
--       from pg_proc f
--      where f.oid = any (fns::oid[])
--        and f.proowner = (select c.relowner from pg_class c where c.oid = 'public.tickets_soporte'::regclass)
--        and f.proowner = (select m.proowner from pg_proc m where m.oid = 'public.mia_contar(uuid)'::regprocedure);
--     select string_agg(pg_get_function_result(x::regprocedure), ', ' order by i) into t1
--       from unnest(c_funciones) with ordinality as u(x, i);
--     select string_agg(distinct pg_get_userbyid(f.proowner), ', ') into t2 from pg_proc f where f.oid = any (fns::oid[]);
--     v_o := v_o || 4; v_p := v_p || 'A4 · soporte_ofrecer → boolean, soporte_guardar → jsonb y soporte_aviso → void: una firma cada una, security definer, search_path vacío y el dueño de la tabla'::text;
--     v_r := v_r || case when n = 3 and n1 = 3 and n2 = 3 and t1 = 'boolean, jsonb, void' then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('firmas=%s de 3 · definer y search_path=%s de 3 · dueño correcto=%s de 3 (%s) · tipos=%s', n, n1, n2, t2, t1);
--
--     -- ── A5 · quién las ejecuta ───────────────────────────────────────────
--     select bool_and(has_function_privilege('service_role', f, 'execute')),
--            bool_or(has_function_privilege('authenticated', f, 'execute') or has_function_privilege('anon', f, 'execute'))
--       into ok1, ok2
--       from unnest(fns) as f;
--     ok3 := exists (select 1 from pg_proc f, aclexplode(f.proacl) a
--                     where f.oid = any (fns::oid[]) and a.grantee = 0 and a.privilege_type = 'EXECUTE');
--     v_o := v_o || 5; v_p := v_p || 'A5 · las tres las ejecuta service_role, y no authenticated, anon ni public'::text;
--     v_r := v_r || case when ok1 and not ok2 and not ok3 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('service_role=%s · alguna del cliente=%s · alguna de public=%s', ok1, ok2, ok3);
--
--     -- ── A6 · el cliente no llega ni a la tabla ni a las funciones ────────
--     t1 := pg_temp.sop1_llamar('select public.soporte_ofrecer(null, null)::text', 'authenticated');
--     t2 := pg_temp.sop1_llamar('select public.soporte_guardar(null, null, null, null)::text', 'anon');
--     t3 := pg_temp.sop1_llamar('select count(*)::text from public.tickets_soporte', 'authenticated');
--     v_o := v_o || 6; v_p := v_p || 'A6 · authenticated llama a soporte_ofrecer y lee la tabla, y anon llama a soporte_guardar: permiso denegado (42501)'::text;
--     v_r := v_r || case when t1 like 'ERROR·42501%' and t2 like 'ERROR·42501%' and t3 like 'ERROR·42501%' then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('ofrecer → %s · guardar → %s · leer la tabla → %s', left(t1, 11), left(t2, 11), left(t3, 11));
--
--     -- ── A7 · los tres eventos caben en `eventos` y el cliente no los finge ──
--     -- Se evalúa el candado VIVO de `eventos.tipo` sobre los tres nombres.
--     select pg_get_expr(k.conbin, k.conrelid) into t1
--       from pg_constraint k where k.conrelid = 'public.eventos'::regclass and k.conname = 'eventos_tipo_chk';
--     execute format('select count(*) from (values (''soporte_ofrecido''), (''soporte_enviado''), (''soporte_fallo'')) as t(tipo) where %s', coalesce(t1, 'false')) into n;
--     select f.prosrc into t2 from pg_proc f where f.oid = 'public.registrar_evento(text, jsonb)'::regprocedure;
--     ok1 := position('soporte' in t2) = 0;
--     v_o := v_o || 7; v_p := v_p || 'A7 · eventos admite soporte_ofrecido, soporte_enviado y soporte_fallo, y registrar_evento (la del cliente) no los nombra'::text;
--     v_r := v_r || case when n = 3 and ok1 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('admitidos=%s de 3 · fuera de registrar_evento=%s', n, ok1);
--
--     -- ── A8 · el tope del día, el mismo en las dos funciones ──────────────
--     select count(*) into n
--       from pg_proc f
--      where f.oid = any (fns[1:2]::oid[]) and f.prosrc ~ 'c_tope\s+constant integer := 5;' and f.prosrc like '%>= c_tope%';
--     v_o := v_o || 8; v_p := v_p || 'A8 · cinco tickets por jugador y día de Chicago, el mismo tope al ofrecer y al guardar'::text;
--     v_r := v_r || case when n = 2 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('con el tope en 5=%s de 2', n);
--
--     -- ═══ GRUPO B · el estado vivo ════════════════════════════════════════
--
--     -- ── B1 · nadie pasó de cinco en un día ───────────────────────────────
--     select count(*), count(*) filter (where t.estado = 'nuevo'), count(*) filter (where not t.aviso_enviado)
--       into n, n1, n2 from public.tickets_soporte t;
--     select coalesce(max(x.c), 0)::text into t1
--       from (select count(*) as c from public.tickets_soporte t group by t.jugador_id, public.dia_chicago(t.creado_en)) x;
--     v_o := v_o || 9; v_p := v_p || 'B1 · tickets_soporte: ningún jugador con más de 5 en un día'::text;
--     v_r := v_r || case when t1::bigint <= 5 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('tickets=%s · nuevos=%s · sin correo=%s · máximo en un día=%s', n, n1, n2, t1);
--
--     -- ── B2 · los eventos del ticket no llevan texto ──────────────────────
--     select count(*), count(*) filter (where (select array_agg(k) from jsonb_object_keys(e.datos) k)
--              is distinct from array[case e.tipo when 'soporte_fallo' then 'motivo' else 'id' end])
--       into n, n1
--       from public.eventos e where e.tipo like 'soporte\_%';
--     v_o := v_o || 10; v_p := v_p || 'B2 · eventos soporte_*: una sola clave, id o motivo (ninguna con el mensaje del jugador)'::text;
--     v_r := v_r || case when n1 = 0 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('eventos soporte_*=%s · con otras claves=%s', n, n1);
-- ── FIN DE LA COPIA ────────────────────────────────────────────────────────
