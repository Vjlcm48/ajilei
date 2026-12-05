-- ═══════════════════════════════════════════════════════════════════════════
-- AJILEI · TIE-1b · Sub-tanda 1b-iii — Quién es Premium en la sala de espera
-- ═══════════════════════════════════════════════════════════════════════════
-- Ficha AJILEI_TIE-1b_Fase1b-iii_Premium_v1.0.md §1 (tramo S). Verificación:
-- supabase/pruebas/tie1b_premium_de_verificacion.sql (la de Victor, no escribe
-- nada) y supabase/pruebas/tie1b_premium_de_datos_verificacion.sql (sólo
-- `npm run guiones`).
--
-- ── POR QUÉ ────────────────────────────────────────────────────────────────
-- El T-0 de la lámina 1b-iiiL (4-dic) lo confirmó: la corona de terceros llega
-- por las RPC de ranking (`premium` al final, tie1b B.4) y por la vista del
-- árbitro (`players[i].premium`), pero la sala de espera no tiene ningún
-- camino: `sala_jugadores` / `salasApi` piden `asiento, jugador_id,
-- profiles(username)` y `es_premium` está cerrada al cliente. Decisión del
-- STOP-L: una RPC hermana, como `avatares_de` en la 1b-ii.
--
-- ── QUÉ TRAE (SÓLO ADITIVA) ────────────────────────────────────────────────
--   `premium_de(text[])`: de solo lectura; por cada NOMBRE pedido, una fila
--   (username, premium). Ni la tabla `premium`, ni `es_premium`, ni
--   `mi_premium`, ni las RPC de ranking, ni `sala_jugadores`, ni el árbitro
--   cambian: sin deploy.
-- ═══════════════════════════════════════════════════════════════════════════


-- ═══ premium_de ═══════════════════════════════════════════════════════════════
-- Una fila por nombre distinto de la lista, en el orden en que se pidió (la
-- primera grafía manda si se repite con otras mayúsculas). El nombre se compara
-- SIN MAYÚSCULAS, con la misma regla que hace único a `profiles.username`
-- (`profiles_username_lower_uniq`, sup2a:46: la búsqueda va por ese índice), y se
-- devuelve tal como está en `profiles`; si no hay cuenta con ese nombre, tal
-- como se pidió y con `premium = false`. Los `null` de la lista se ignoran.
--
-- `premium` es `es_premium(id)` (tie1b B.2): el MISMO predicado que usan las
-- RPC de ranking y el árbitro, y el que el cliente reproduce con `mi_premium()`
-- (`hasta > now()`). No hay un segundo criterio de vigencia. `es_premium(null)`
-- — nombre sin cuenta — es `false`, nunca `null`.
--
-- Tope de 200 nombres, como `avatares_de`: más, `limite`. `security definer`
-- porque `es_premium` no tiene `execute` para el cliente y `premium` sólo deja
-- leer la fila propia; de la función no sale más que el nombre pedido y un
-- booleano (ni `hasta`, ni el plan, ni el id).
create or replace function public.premium_de(p_nombres text[])
returns table (username text, premium boolean)
language plpgsql
stable
security definer
set search_path = ''
as $fn$
begin
  if coalesce(cardinality(p_nombres), 0) > 200 then
    raise exception 'limite';
  end if;

  return query
    select coalesce(p.username, x.n), public.es_premium(p.id)
      from (select distinct on (lower(u.n)) u.n, u.i
              from unnest(p_nombres) with ordinality as u(n, i)
             where u.n is not null
             order by lower(u.n), u.i) as x
      left join public.profiles p on lower(p.username) = lower(x.n)
     order by x.i;
end
$fn$;

comment on function public.premium_de(text[]) is
  'TIE-1b 1b-iii · Si cada nombre pedido es Premium ahora: una fila por nombre distinto (sin mayúsculas, como profiles_username_lower_uniq), en el orden pedido, (username tal como está en profiles o como se pidió si no existe, premium = es_premium). Tope 200 nombres (más: limite). Solo lectura.';

revoke all     on function public.premium_de(text[]) from public, anon, authenticated;
grant  execute on function public.premium_de(text[]) to authenticated, service_role;
