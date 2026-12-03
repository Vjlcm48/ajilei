import { REVERSO_POR_DEFECTO, esReversoValido, normalizarReverso, normalizarTonoReverso } from '../config/reversos'

// ── TIE-1b · Núcleo puro de los reversos ─────────────────────────────────────
// Rector: AJILEI_TIE-1b_Fase1b-i_Reversos_v1.0.md §2–§4. Molde de `tapetesCore`:
// sin React, sin DOM, sin localStorage. Qué dice el inventario del servidor, qué
// reverso lleva cada carta boca abajo. Va en la entrada (el canal de `App`): lo que
// solo pinta la tienda (la fila y la vitrina) vive en `tiendaCore`.

// ── Lo que dice el servidor ──────────────────────────────────────────────────
// Las filas de `mi_inventario('reverso')` en el estado del cliente (la foto del
// canal): `comprados` { id: tono } de los de pago; `enUso` el que tiene la fila en
// uso, o el oficial (el oficial no tiene fila: `articulo_gratis`); `tono` el suyo.
// Lo que no se entiende (otro tipo, un id desconocido, el oficial con fila) se ignora.
export function desdeInventarioReversos(filas) {
  const comprados = {}
  let enUso = REVERSO_POR_DEFECTO
  for (const f of Array.isArray(filas) ? filas : []) {
    if (!f || f.tipo !== 'reverso' || !esReversoValido(f.articulo) || f.articulo === REVERSO_POR_DEFECTO) continue
    comprados[f.articulo] = normalizarTonoReverso(f.articulo, f.tono)
    if (f.en_uso === true) enUso = f.articulo
  }
  return { comprados, enUso, tono: enUso === REVERSO_POR_DEFECTO ? null : comprados[enUso] }
}

/** Las semánticas del tipo para la fábrica (`lib/controlCosmetico`). */
export const CATALOGO_REVERSOS = Object.freeze({
  porDefecto: REVERSO_POR_DEFECTO,
  conTonos: (id) => normalizarTonoReverso(id, null) !== null,
  normalizar: normalizarReverso,
  normalizarTono: normalizarTonoReverso,
  desdeInventario: desdeInventarioReversos,
})

// ── El dorso de una carta ────────────────────────────────────────────────────
// Lo que recibe `PlayingCard` (`reverso`, `reversoTono`) para un id y un tono cualquiera:
// lo desconocido es el oficial, y el tono solo se queda en los que lo tienen.
export function dorso(reverso, tono) {
  const id = normalizarReverso(reverso)
  return { reverso: id, reversoTono: normalizarTonoReverso(id, tono) }
}
export const DORSO_OFICIAL = Object.freeze(dorso(REVERSO_POR_DEFECTO, null))

/** El reverso EN USO del jugador según la foto del canal (sin canal o sin foto, el oficial). */
export const dorsoEnUso = (foto) => (foto ? dorso(foto.enUso, foto.tono) : DORSO_OFICIAL)

// La mesa (§3). Contra las IAS el reverso comprado viste SOLO las cartas del jugador
// (asiento 0); los rivales, el oficial siempre. Entre personas, cada silla el que
// publica la vista (`players[i].reverso` / `reversoTono`, Contrato v1.8 §4), también la
// propia; sin el campo (partida de antes), el oficial.
//   { contraPersonas, jugador, seat, propio }: `jugador` es `game.players[seat]` y
//   `propio` el dorso del jugador congelado al montar la mesa.
export function dorsoDeAsiento({ contraPersonas, jugador, seat, propio }) {
  if (contraPersonas) return dorso(jugador?.reverso, jugador?.reversoTono)
  return seat === 0 ? (propio ?? DORSO_OFICIAL) : DORSO_OFICIAL
}
