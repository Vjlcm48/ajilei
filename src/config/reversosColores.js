import { REVERSOS, TONO_REVERSO_POR_DEFECTO, normalizarReverso } from './reversos.js'

// ── TIE-1b · Los colores de los reversos ─────────────────────────────────────
// Rector: AJILEI_TIE-1b_Fase1b-i_Reversos_v1.0.md §1; lámina 1b-L sellada por Victor
// el 2026-12-03. Separados de `reversos.js` para que no pesen en la entrada (`1.8b`):
// los importa solo `ReversoSvg` (trozo diferido de la mesa y la tienda).
//
// Tres colores del campo por reverso y tono, que `ReversoSvg` pinta sobre el mismo
// dibujo del oficial (`reverso_carta_mesa.svg`): `campo` (la tela y el fondo de la
// raya), `raya` (la raya diplomática) y `halo` (el halo tras la marca). El marco, la
// marca y las estrellas no cambian nunca (regla del oro único).
//
// De dónde salen (Fase 0 §2.2 y la lámina):
//   verde    ← tapete verde, deep / base (#153922 / #1b482c): la receta del azul
//              («verde-b» de la lámina, ajuste L-1). No es «el tono más oscuro de
//              la mesa»: el abyss / darkest no se distinguía del negro.
//   negro    ← grafito medio, abyss / darkest (#0d0d0f / #0f1012)
//   azul     ← azul medio, deep / base (#152539 / #1b2f48)
//   tricolor ← sus tres bandas (tapetes.css:216-226) con la viñeta de la mesa (0,26)
// `halo` = `campo` con L ×1,32 (la razón #531826 / #41101c del oficial). Los tonos
// claro y oscuro: L ×1,24 y ×0,80 sobre los tres, la fórmula de los tapetes.
//
// Los tonos son los del servidor: `claro · actual · oscuro` (`actual` se rotula
// «Medio», `tie.tono.actual`). Solo el verde y el azul los tienen; cambiar de tono es
// gratis siempre.

const c = (campo, raya, halo) => ({ campo, raya, halo })

export const COLORES_REVERSO = {
  oficial: { actual: c('#41101c', '#4a1422', '#531826') },
  verde: {
    claro: c('#1a472a', '#215937', '#235d38'),
    actual: c('#153922', '#1b482c', '#1c4b2d'),
    oscuro: c('#112e1b', '#163a23', '#163c24'),
  },
  negro: { actual: c('#0d0d0f', '#0f1012', '#111114') },
  azul: {
    claro: c('#1a2e47', '#213a59', '#233d5d'),
    actual: c('#152539', '#1b2f48', '#1c314b'),
    oscuro: c('#111e2e', '#16263a', '#16273c'),
  },
  // Sin tonos (sellado). Las bandas, como las del tapete; la raya, sombra sobre ellas.
  tricolor: { actual: c('#0f1722', 'rgba(0,0,0,0.16)', '#1e2f46') },
}

/** Los colores del campo de un reverso en un tono (el de por defecto si no lo tiene). */
export function coloresReverso(id, tono) {
  const r = COLORES_REVERSO[normalizarReverso(id)]
  return r[tono] ?? r[TONO_REVERSO_POR_DEFECTO]
}

/** ¿Pinta las bandas (el tricolor)? */
export const conBandas = (id) => REVERSOS[normalizarReverso(id)].bandas === true
