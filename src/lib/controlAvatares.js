import { CATALOGO_AVATARES } from '../hooks/avataresCore'
import { crearControlCosmetico } from './controlCosmetico'

// ── TIE-1b 1b-ii · El canal de los avatares ──────────────────────────────────
// Rector: AJILEI_TIE-1b_Fase1b-ii_Avatares_v1.1.md §3.1. Instancia de la fábrica
// `lib/controlCosmetico` (`tipo: 'avatar'`, `inicial` por defecto), como los de tapetes
// y reversos: UNO por carga en `App`. Lo leen la tienda y los nueve huecos del avatar
// propio (INV-95), por `hooks/useAvatares`. La piel compartida del estático y el animado
// la aplica la fábrica con `CATALOGO_AVATARES.piel`.
// `almacen` es la copia del aparato (`ajilei.avatar`, `ajilei.avatar.tono`).

export function crearControlAvatares({ api, almacen }) {
  return crearControlCosmetico({ tipo: 'avatar', catalogo: CATALOGO_AVATARES, api, almacen })
}
