import { CATALOGO_REVERSOS } from '../hooks/reversosCore'
import { crearControlCosmetico } from './controlCosmetico'

// ── TIE-1b · El canal de los reversos ────────────────────────────────────────
// Rector: AJILEI_TIE-1b_Fase1b-i_Reversos_v1.0.md §2 (D-2). Instancia de la fábrica
// `lib/controlCosmetico` (`tipo: 'reverso'`, el oficial por defecto), como el de los
// tapetes: UNO por carga en `App`; lo leen la tienda y la mesa contra las IAS. Entre
// personas la mesa no lo lee: pinta lo que publica la vista del árbitro.
// `almacen` es la copia del aparato (`ajilei.reverso`, `ajilei.reverso.tono`).

export function crearControlReversos({ api, almacen }) {
  return crearControlCosmetico({ tipo: 'reverso', catalogo: CATALOGO_REVERSOS, api, almacen })
}
