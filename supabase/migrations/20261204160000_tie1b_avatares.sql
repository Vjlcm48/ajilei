-- ═══════════════════════════════════════════════════════════════════════════
-- AJILEI · TIE-1b · Sub-tanda 1b-ii — El avatar de los demás y los animados hechos
-- ═══════════════════════════════════════════════════════════════════════════
-- Ficha AJILEI_TIE-1b_Fase1b-ii_Avatares_v1.1.md §1.0 (tramo S). Verificación:
-- supabase/pruebas/tie1b_avatares_verificacion.sql (la de Victor, no escribe
-- nada) y supabase/pruebas/tie1b_avatares_datos_verificacion.sql (sólo
-- `npm run guiones`).
--
-- ── POR QUÉ ────────────────────────────────────────────────────────────────
-- El T-0 de la 1b-ii (3-dic) lo confirmó: la migración `tie1b` cerró la lectura
-- de terceros. `inventario` sólo deja leer las filas propias
-- (`inventario_propio_select`, tie1a:359-362), ninguna RPC de ranking ni
-- `sala_jugadores` lleva el avatar, y `avatares_hechos` estaba cerrada al
-- cliente. Rankings, el mini-perfil y la sala de espera no podían pintar el
-- avatar de nadie más, ni el cliente saber si un animado ya está hecho.
--
-- ── QUÉ TRAE (SOLO ADITIVA) ────────────────────────────────────────────────
--   A · `avatares_de(text[])`: RPC hermana, de solo lectura, que devuelve el
--       avatar EN USO de cada NOMBRE pedido. Por nombre y no por id (rector,
--       STOP-S): `ranking_top`, `ranking_semana_top` y `mini_perfil` devuelven
--       `username` y no `jugador_id`; las tres pantallas (Rankings, mini-perfil,
--       sala de espera) tienen el nombre. Una llamada por pantalla. Ni
--       `profiles`, ni las cinco RPC de ranking, ni `sala_jugadores`, ni el
--       árbitro cambian: sin deploy.
--   B · lectura de `avatares_hechos` para `authenticated` (política y
--       privilegio `select`). La escritura sigue cerrada: la hace Victor en el
--       SQL Editor cuando sube un animado (consulta TIE · 01).
--
-- Nada en `profiles` (D-1, D-6, R-2 de la Fase 0): el avatar sigue en
-- `inventario` y sólo sale por la función, que nunca devuelve otra cosa que el
-- avatar en uso de los nombres pedidos.
-- ═══════════════════════════════════════════════════════════════════════════


-- ═══ A · avatares_de ═════════════════════════════════════════════════════════
-- Por cada nombre de la lista, la fila de `inventario` del tipo `avatar` en uso
-- de ese jugador, como (username, avatar = la base f01…m06, tono = 1…4, nivel =
-- 's' estático | 'a' animado). El nombre se compara SIN MAYÚSCULAS, con la misma
-- regla que hace único a `profiles.username` (`profiles_username_lower_uniq`,
-- sup2a:46, sobre `lower(username)`: la búsqueda va por ese índice), y se
-- devuelve tal como está en `profiles` («Panita7» aunque se pida «panita7»).
-- Quien no tiene avatar en uso (el gratis `inicial` no tiene fila,
-- `articulo_gratis` de tie1b) o no existe no devuelve fila: el cliente pinta la
-- inicial. Tope de 200 nombres (el top 100 de un ranking cabe dos veces): más,
-- `limite`. `security definer` porque `inventario` sólo deja leer lo propio; el
-- `where` limita la lectura a los nombres pedidos, al tipo `avatar` y a la fila
-- en uso, y de `profiles` no sale más que el nombre que ya se pidió.
create or replace function public.avatares_de(p_nombres text[])
returns table (username text, avatar text, tono smallint, nivel text)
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
    select p.username,
           split_part(i.articulo, '.', 1),
           substr(i.tono, 2)::smallint,
           case when i.articulo like '%.animado' then 'a' else 's' end
      from public.profiles p
      join public.inventario i
        on i.jugador_id = p.id and i.tipo = 'avatar' and i.en_uso
     where lower(p.username) in (select lower(x.n) from unnest(p_nombres) as x(n));
end
$fn$;

comment on function public.avatares_de(text[]) is
  'TIE-1b 1b-ii · El avatar en uso de cada nombre pedido (sin mayúsculas, como profiles_username_lower_uniq): (username tal como está en profiles, avatar f01…m06, tono 1…4, nivel s|a). Sin avatar en uso (la inicial) o sin cuenta, sin fila. Tope 200 nombres (más: limite). Solo lectura.';

revoke all     on function public.avatares_de(text[]) from public, anon, authenticated;
grant  execute on function public.avatares_de(text[]) to authenticated, service_role;


-- ═══ B · LECTURA DE avatares_hechos ══════════════════════════════════════════
-- El catálogo de producción es de todos (Tienda §6: un animado se produce una
-- vez y queda para todos): el cliente lo lee para derivar «pendiente» (comprado
-- animado ∧ su (base, tono, 'a') no está aquí) y para pintar el estático del
-- animado ajeno mientras se produce. Escritura: ninguna para el cliente.
grant select on table public.avatares_hechos to authenticated;

drop policy if exists avatares_hechos_lectura on public.avatares_hechos;
create policy avatares_hechos_lectura on public.avatares_hechos
  for select to authenticated
  using (true);

comment on table public.avatares_hechos is
  'TIE-1b · Los avatares que ya existen como recurso: (base, tono, nivel s/a). Un animado comprado sin su fila ''a'' está pendiente (consulta TIE · 01). La escribe Victor en el SQL Editor; desde la 1b-ii la lee `authenticated` (política avatares_hechos_lectura) y nadie más la escribe.';
