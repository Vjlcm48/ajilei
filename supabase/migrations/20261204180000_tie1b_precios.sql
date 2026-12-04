-- ═══════════════════════════════════════════════════════════════════════════
-- AJILEI · TIE-1b · Sub-tanda 1b-ii — Los precios de los avatares
-- ═══════════════════════════════════════════════════════════════════════════
-- Tramo S2. Decisión de Victor (4-dic), sellada por el rector antes de los
-- commits. Verificación: la fila A3 de supabase/pruebas/tie1b_verificacion.sql
-- (la de Victor, no escribe nada); la mejora y el animado directo con las
-- cifras nuevas, D3–D5 y D8 de supabase/pruebas/tie1b_datos_verificacion.sql
-- (sólo `npm run guiones`).
--
-- ── POR QUÉ ────────────────────────────────────────────────────────────────
-- Coherencia con el catálogo: el avatar no puede valer menos que el tapete
-- básico (grafito, 10.000). Anclaje con los packs: 12.000 = el pack de $3,99.
--
-- ── QUÉ CAMBIA (SÓLO ESTO) ─────────────────────────────────────────────────
--   avatar `<base>`          7.500 → 12.000
--   avatar `<base>.animado` 20.000 → 30.000
--   la MEJORA estático → animado: 12.500 → 18.000. No es un precio del
--   catálogo ni una cifra en ninguna función: `comprar_articulo` (paso 6½,
--   tie1b) cobra `precio_articulo(animado) − precio_articulo(estático)`, así
--   que sale sola de las dos de arriba.
-- Los cuatro tonos siguen incluidos en los dos niveles (`articulo_con_tonos`
-- no cambia). Tapetes y reversos, las 12 bases, `immutable`, `search_path` y
-- los privilegios (el `revoke` de tie1a sigue: `create or replace` los
-- conserva) quedan como estaban. El cuerpo es el de 20261203150000_tie1b_tienda
-- (A.2) con dos cifras distintas; el comentario de la función, con ellas.
-- Y el comentario de `comprar_articulo` (rector, STOP-S2 punto 3), que decía
-- «12.500» y «20.000»: ahora sin cifras, para que no envejezca con el próximo
-- precio. La función no se toca.
-- ═══════════════════════════════════════════════════════════════════════════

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
                            'm01', 'm02', 'm03', 'm04', 'm05', 'm06') then 12000
        when p_articulo in ('f01.animado', 'f02.animado', 'f03.animado', 'f04.animado',
                            'f05.animado', 'f06.animado', 'm01.animado', 'm02.animado',
                            'm03.animado', 'm04.animado', 'm05.animado', 'm06.animado') then 30000
      end
  end
$fn$;

comment on function public.precio_articulo(text, text) is
  'TIE-1b · HC de un artículo. Tapete grafito 10000 · azul 15000 · vinotinto 25000 · tricolor 50000. Reverso verde 3000 · negro 5000 · azul 7500 · tricolor 25000. Avatar <base> 12000 · <base>.animado 30000 (12 bases f01…f06, m01…m06; 1b-ii, 4-dic). Otro, null (no se vende). La mejora estático → animado la cobra comprar_articulo.';

comment on function public.comprar_articulo(text, text, text) is
  'TIE-1b · Compra un artículo de la tienda con la billetera (movimiento compra, clave compra:<jugador>:<tipo>:<articulo>) y lo pone en uso. Avatar animado: con el estático cobra la diferencia entre el animado y el estático según precio_articulo; sin él cobra el animado entero y crea las dos filas. Motivo cerrado en text; nunca lanza.';
