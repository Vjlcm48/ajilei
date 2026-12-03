import { TAPETE_POR_DEFECTO, conTonos } from '../config/tapetes'
import { desdeInventario, normalizarTapete, normalizarTono } from '../hooks/tapetesCore'
import { crearControlCosmetico } from './controlCosmetico'

// ── TIE-1 1a · El canal de los tapetes ───────────────────────────────────────
// Rector: AJILEI_TIE-1_Fase1a_v1.0.md §3.2. Se crea UNA vez en `App` y lo leen
// tres sitios que no se conocen —la tienda, la fila «Tapetes» del ⚙ y la mesa—,
// que tienen que decir lo mismo. El servidor manda (INV-76); `almacen` es la copia
// del aparato (`ajilei.tapete`, `ajilei.tapete.tono`).
//
// TIE-1b (D-2) · es una instancia de la fábrica `lib/controlCosmetico` (`tipo:
// 'tapete'`, el verde por defecto): la foto `{ cargado, comprados, enUso, tono }` y
// las claves del almacén no cambian.

const CATALOGO = { porDefecto: TAPETE_POR_DEFECTO, conTonos, normalizar: normalizarTapete, normalizarTono, desdeInventario }

export function crearControlTapetes({ api, almacen }) {
  return crearControlCosmetico({ tipo: 'tapete', catalogo: CATALOGO, api, almacen })
}
