-- ═══════════════════════════════════════════════════════════════════════════
-- AJILEI · POST-1 · Tramo A — La regla unificada de «Esta semana» (Las grandes fortunas)
-- ═══════════════════════════════════════════════════════════════════════════
-- Ficha AJILEI_POST-1_Tanda_v1.0.md §2, con la decisión D-2 de Victor (10-dic).
-- Diagnóstico: docs/reportes/AJILEI_POST-1_Fase0_Informe_v1.0.md §B2.
-- Verificación: supabase/pruebas/post1_verificacion.sql (la de Victor, 5 filas; no
-- escribe nada). Copia comentada al final.
--
-- ── LA REGLA (D-2) ─────────────────────────────────────────────────────────
--   «Esta semana» cuenta todo lo que le sume monedas al jugador, el bono de
--   bienvenida incluido. Excepciones escritas:
--     · `ajuste_admin` no cuenta: lo da Victor, no el juego;
--     · la devolución de la garantía de sala («…:devolucion:n») no cuenta: es
--       dinero propio;
--     · las mesas cuentan por su NETO POSITIVO (la ganancia de la mesa), nunca
--       por lo cobrado; una mesa perdida no resta.
--   Los tipos futuros (los referidos de GEN-1) entran en la migración que los
--   estrene, en los dos sitios de abajo.
--
-- ── QUÉ TRAE ───────────────────────────────────────────────────────────────
--   1 · `movimientos_semana_idx` rehecho con `bono_bienvenida` en el predicado
--       (8 tipos: los 3 cierres de mesa y los 5 abonos sueltos).
--   2 · `semana_fortunas`, el cuerpo de `20261203150000_tie1b_tienda.sql` D.3 con
--       `bono_bienvenida` en los sueltos. La parte de mesa no cambia.
--
-- ── LO QUE NO CAMBIA ───────────────────────────────────────────────────────
--   Ninguna firma: `semana_fortunas(timestamptz, timestamptz)` sigue devolviendo
--   (jugador_id, cifra, llego); `semana_puestos`, `ranking_semana_top` y
--   `ranking_semana_mio` no se tocan. Los permisos tampoco (interna: sin execute
--   para el cliente). La hora del servidor en `ranking_semana_mio` queda fuera
--   (D-3: sigue pendiente en el normativo de Rankings).
--
-- ── LA LISTA DE TIPOS VIVE EN DOS SITIOS DE ESTE ARCHIVO ─────────────────────
--   el predicado del índice (§1) y el cuerpo de la función (§2: los cierres y
--   los sueltos). La fila A1 de la verificación exige que nombren los mismos.
--   Espejo del cliente: `SUELTOS` de src/dev/bancoImitado.js (tramo B).
-- ═══════════════════════════════════════════════════════════════════════════


-- ── 1 · El índice de la semana, con el bono ────────────────────────────────
-- `rnk2_semana.sql:91-98`: el tipo que abre una línea de la semana entra en el
-- predicado. TIE-1b lo rehízo con `pack` (`tie1b_tienda.sql:718-721`).
drop index if exists public.movimientos_semana_idx;
create index movimientos_semana_idx
  on public.movimientos (creado_en)
  where tipo in ('salida_ia', 'abandono_ia', 'liberacion_pvp',
                 'constancia', 'video', 'premio_guiada', 'pack', 'bono_bienvenida');


-- ── 2 · «Esta semana» de Las grandes fortunas, con el bono ─────────────────
-- Lo único nuevo es `'bono_bienvenida'` al final de los sueltos. `ajuste_admin`,
-- `compra` y `consulta` siguen fuera; la devolución de sala no cierra mesa y
-- su neto es 0.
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
       and m.tipo in ('constancia', 'video', 'premio_guiada', 'pack', 'bono_bienvenida')
       and m.monto > 0
  )
  select l.jugador_id, sum(l.monto)::bigint, max(l.en)
    from lineas l
   group by l.jugador_id
$fn$;

revoke execute on function public.semana_fortunas(timestamptz, timestamptz) from public, anon, authenticated;


-- ═══════════════════════════════════════════════════════════════════════════
-- VERIFICACIÓN — correr DESPUÉS del push en el SQL Editor
-- ═══════════════════════════════════════════════════════════════════════════
-- El guion de Victor es `supabase/pruebas/post1_verificacion.sql`: se pega ENTERO,
-- se corre una vez y se guarda como «POST-1 · verificación». Devuelve UNA tabla
-- `prueba | resultado | detalle` de 5 filas; cada una debe decir PASA:
--   Grupo A  A1 · el predicado del índice y el cuerpo de la función nombran los
--                 mismos tipos (3 cierres + 5 sueltos, con el bono y sin
--                 `ajuste_admin`); misma firma y mismos permisos.
--   Grupo B  B1 · el bono de bienvenida dentro de la semana es UNA línea suelta
--            B2 · `ajuste_admin` positivo no cuenta
--            B3 · la devolución de la garantía de sala no cuenta
--            B4 · una mesa perdida no resta; la ganada cuenta su neto, no el cobro
-- NO ESCRIBE NADA en la base: el Grupo B corre el cuerpo DESPLEGADO de
-- `semana_fortunas` (leído de `pg_proc`) sobre una tabla temporal con filas
-- fabricadas, y lo deshace todo.
--
-- Antes del push lo corre `npm run guiones`, con los guiones que la regla
-- nueva traduce: rnk2_verificacion (A7, B0, B2), rnk2_datos_verificacion (D6,
-- D7) y tie1b_datos_verificacion (D8).
--
-- CORRIDA REAL · pendiente. Va al informe de la tanda de POST-1; este archivo, una
-- vez aplicado, no se edita.
--
-- Copia comentada del guion de Victor, tal como está en `supabase/pruebas/` al escribir esta
-- migración (si difieren, manda el de `supabase/pruebas/`):
-- -- ═══════════════════════════════════════════════════════════════════════════
-- -- AJILEI · POST-1 · Verificación de la regla unificada de «Esta semana»
-- -- ═══════════════════════════════════════════════════════════════════════════
-- -- CÓMO SE USA: se pega ENTERO en el SQL Editor DESPUÉS del `db push`, se corre
-- -- UNA vez y se guarda como «POST-1 · verificación». 5 filas, todas PASA.
-- -- NO ESCRIBE NADA: `begin;` … `rollback;`, una tabla temporal y funciones en
-- -- `pg_temp`, y aun así todo se deshace dentro de la función.
-- -- ═══════════════════════════════════════════════════════════════════════════
--
-- begin;
--
-- create function pg_temp.post1_verificar()
-- returns table (orden numeric, prueba text, resultado text, detalle text)
-- language plpgsql
-- as $fn$
-- declare
--   CIERRES constant text[] := array['abandono_ia', 'liberacion_pvp', 'salida_ia'];
--   SUELTOS constant text[] := array['bono_bienvenida', 'constancia', 'pack', 'premio_guiada', 'video'];
--   D  constant timestamptz := timestamptz '2026-12-07 06:00:00+00';
--   H  constant timestamptz := timestamptz '2026-12-14 06:00:00+00';
--   hr constant interval := interval '1 hour';
--   P1 constant uuid := 'f05f1000-0000-4000-8000-000000000001';
--   P2 constant uuid := 'f05f1000-0000-4000-8000-000000000002';
--   P3 constant uuid := 'f05f1000-0000-4000-8000-000000000003';
--   P4 constant uuid := 'f05f1000-0000-4000-8000-000000000004';
--   Q1 constant uuid := 'f05f1000-0000-4000-8000-000000000011';
--   Q2 constant uuid := 'f05f1000-0000-4000-8000-000000000012';
--   Q3 constant uuid := 'f05f1000-0000-4000-8000-000000000013';
--   Q4 constant uuid := 'f05f1000-0000-4000-8000-000000000014';
--   v_o numeric[] := '{}';
--   v_p text[]    := '{}';
--   v_r text[]    := '{}';
--   v_d text[]    := '{}';
--   src text; idx text; res text;
--   listas text[];
--   l_cierres text[]; l_sueltos text[]; l_indice text[];
--   n bigint; c bigint; l timestamptz;
--   ok1 boolean;
-- begin
--   begin
--     -- ═══ GRUPO A · la definición ═════════════════════════════════════════
--     select f.prosrc, pg_get_function_result(f.oid),
--            not f.prosecdef and f.provolatile = 's' and f.proconfig @> array['search_path=""']
--            and not has_function_privilege('anon', f.oid, 'execute')
--            and not has_function_privilege('authenticated', f.oid, 'execute')
--       into src, res, ok1
--       from pg_proc f where f.oid = to_regprocedure('public.semana_fortunas(timestamptz, timestamptz)');
--     select pg_get_indexdef(i.indexrelid) into idx from pg_index i
--       join pg_class k on k.oid = i.indexrelid
--      where i.indrelid = 'public.movimientos'::regclass and k.relname = 'movimientos_semana_idx';
--     select array_agg(r.m[1] order by r.i) into listas
--       from regexp_matches(coalesce(src, ''), 'm\.tipo in \(([^)]*)\)', 'g') with ordinality as r(m, i);
--     select array_agg(x[1] order by x[1]) into l_cierres from regexp_matches(coalesce(listas[1], ''), '''([a-z_]+)''', 'g') x;
--     select array_agg(x[1] order by x[1]) into l_sueltos from regexp_matches(coalesce(listas[3], ''), '''([a-z_]+)''', 'g') x;
--     select array_agg(x[1] order by x[1]) into l_indice  from regexp_matches(coalesce(idx, ''), '''([a-z_]+)''', 'g') x;
--     v_o := v_o || 1; v_p := v_p || 'A1 · el índice y el cuerpo nombran los mismos 8 tipos (3 cierres + 5 sueltos, con bono_bienvenida, sin ajuste_admin); misma firma, interna y sin execute para el cliente'::text;
--     v_r := v_r || case when cardinality(listas) = 3 and l_cierres = CIERRES and l_sueltos = SUELTOS
--                         and l_indice = array(select unnest(CIERRES || SUELTOS) order by 1)
--                         and res = 'TABLE(jugador_id uuid, cifra bigint, llego timestamp with time zone)'
--                         and coalesce(ok1, false) then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('cierres=%s · sueltos=%s · índice=%s · firma=%s · interna y cerrada=%s',
--                          l_cierres, l_sueltos, l_indice, coalesce(res, 'no existe'), coalesce(ok1, false));
--
--     -- ═══ GRUPO B · el cuerpo desplegado, sobre filas fabricadas ══════════
--     create temp table post1_mov (
--       jugador_id uuid not null, tipo text not null, monto bigint not null,
--       ref_tipo text, ref_id text, clave_idem text not null, creado_en timestamptz not null);
--     n := (length(src) - length(replace(src, 'public.movimientos', ''))) / length('public.movimientos');
--     if n <> 3 then
--       raise exception 'semana_fortunas cambió de forma: lee public.movimientos % veces, no 3', n;
--     end if;
--     execute format('create function pg_temp.post1_semana(p_desde timestamptz, p_hasta timestamptz) '
--                    'returns table (jugador_id uuid, cifra bigint, llego timestamptz) language sql stable as %L',
--                    replace(src, 'public.movimientos', 'pg_temp.post1_mov'));
--     insert into pg_temp.post1_mov (jugador_id, tipo, monto, ref_tipo, ref_id, clave_idem, creado_en) values
--       (P1, 'bono_bienvenida',  2500, 'perfil',  P1::text, 'bono:p1',                         D + 1 * hr),
--       (Q1, 'bono_bienvenida',  2500, 'perfil',  Q1::text, 'bono:q1',                         D - interval '1 second'),
--       (P2, 'ajuste_admin',     5000, 'admin',   null,     'post1:p2:1',                      D + 2 * hr),
--       (P2, 'constancia',        100, 'constancia', 'dia', 'post1:p2:2',                      D + 3 * hr),
--       (Q2, 'ajuste_admin',     5000, 'admin',   null,     'post1:q2:1',                      D + 2 * hr),
--       (P3, 'garantia_pvp',    -1500, 'sala',    'p3',     'post1:p3:1',                      D + 1 * hr),
--       (P3, 'liberacion_pvp',   1500, 'sala',    'p3',     'liberacion_pvp:p3:x:devolucion:1', D + 2 * hr),
--       (P3, 'video',             200, 'boleto_video', 'b', 'post1:p3:2',                      D + 4 * hr),
--       (Q3, 'garantia_pvp',    -1500, 'sala',    'q3',     'post1:q3:1',                      D + 1 * hr),
--       (Q3, 'liberacion_pvp',   1500, 'sala',    'q3',     'liberacion_pvp:q3:x:devolucion:1', D + 2 * hr),
--       (P4, 'entrada_ia',      -1500, 'mesa_ia', 'p4a',    'post1:p4:1',                      D + 1 * hr),
--       (P4, 'salida_ia',        1000, 'mesa_ia', 'p4a',    'post1:p4:2',                      D + 2 * hr),
--       (P4, 'entrada_ia',      -1500, 'mesa_ia', 'p4b',    'post1:p4:3',                      D + 3 * hr),
--       (P4, 'recarga_ia',      -1500, 'mesa_ia', 'p4b',    'post1:p4:4',                      D + 4 * hr),
--       (P4, 'salida_ia',        4500, 'mesa_ia', 'p4b',    'post1:p4:5',                      D + 5 * hr),
--       (Q4, 'entrada_ia',      -1500, 'mesa_ia', 'q4',     'post1:q4:1',                      D + 1 * hr),
--       (Q4, 'salida_ia',         400, 'mesa_ia', 'q4',     'post1:q4:2',                      D + 2 * hr);
--
--     -- ── B1 · el bono de bienvenida: una línea suelta ─────────────────────
--     select f.cifra, f.llego into c, l from pg_temp.post1_semana(D, H) f where f.jugador_id = P1;
--     select count(*) into n from pg_temp.post1_semana(D, H) f where f.jugador_id = Q1;
--     v_o := v_o || 101; v_p := v_p || 'B1 · el bono de bienvenida dentro de la semana es UNA línea suelta (2.500, a su hora); el de antes del lunes no entra'::text;
--     v_r := v_r || case when c = 2500 and l = D + 1 * hr and n = 0 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('dentro: cifra=%s · a su hora=%s · el de la semana pasada con fila=%s', coalesce(c::text, 'sin fila'), l = D + 1 * hr, n);
--
--     -- ── B2 · ajuste_admin positivo no cuenta ─────────────────────────────
--     c := null; l := null;
--     select f.cifra, f.llego into c, l from pg_temp.post1_semana(D, H) f where f.jugador_id = P2;
--     select count(*) into n from pg_temp.post1_semana(D, H) f where f.jugador_id = Q2;
--     v_o := v_o || 102; v_p := v_p || 'B2 · ajuste_admin +5.000 no cuenta: con una constancia +100 la cifra es 100; sólo con el ajuste, sin fila'::text;
--     v_r := v_r || case when c = 100 and l = D + 3 * hr and n = 0 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('ajuste + constancia: cifra=%s · sólo ajuste con fila=%s', coalesce(c::text, 'sin fila'), n);
--
--     -- ── B3 · la devolución de la garantía de sala no cuenta ──────────────
--     c := null; l := null;
--     select f.cifra, f.llego into c, l from pg_temp.post1_semana(D, H) f where f.jugador_id = P3;
--     select count(*) into n from pg_temp.post1_semana(D, H) f where f.jugador_id = Q3;
--     v_o := v_o || 103; v_p := v_p || 'B3 · la devolución de la garantía (−1.500 / +1.500 «…:devolucion:1») no cuenta: con un video +200 la cifra es 200; sólo con la sala, sin fila'::text;
--     v_r := v_r || case when c = 200 and l = D + 4 * hr and n = 0 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('sala devuelta + video: cifra=%s · sólo la sala con fila=%s', coalesce(c::text, 'sin fila'), n);
--
--     -- ── B4 · una mesa perdida no resta; la ganada cuenta su neto ─────────
--     c := null; l := null;
--     select f.cifra, f.llego into c, l from pg_temp.post1_semana(D, H) f where f.jugador_id = P4;
--     select count(*) into n from pg_temp.post1_semana(D, H) f where f.jugador_id = Q4;
--     v_o := v_o || 104; v_p := v_p || 'B4 · mesa perdida (−1.500 / +1.000) no resta; mesa ganada con recarga (−1.500 −1.500 / +4.500) cuenta su neto 1.500, no el cobro; sólo perdida, sin fila'::text;
--     v_r := v_r || case when c = 1500 and l = D + 5 * hr and n = 0 then 'PASA' else 'FALLA' end;
--     v_d := v_d || format('perdida + ganada: cifra=%s (1500 = neto; 1000 restaría la perdida; 4500 sería el cobro) · sólo perdida con fila=%s',
--                          coalesce(c::text, 'sin fila'), n);
--
--     raise exception 'post1_deshacer';
--   exception when others then
--     if sqlerrm <> 'post1_deshacer' then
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
--   from pg_temp.post1_verificar()
--  order by orden;
--
-- rollback;
-- ── FIN DEL GUION ──────────────────────────────────────────────────────────
