// ── TIE-1b · Los reversos de carta ───────────────────────────────────────────
// Rector: AJILEI_TIE-1b_Fase1b-i_Reversos_v1.0.md §0–§1; lámina 1b-L sellada por
// Victor el 2026-12-03 (vía B, «verde-b», negro y azul como en las hojas).
// FUENTE ÚNICA del cliente: los ids son el CONTRATO con el servidor
// (`precio_articulo('reverso', …)`, `articulo_con_tonos`, `articulo_gratis` de la
// migración `tie1b`) y no se renombran nunca; los rótulos viven en
// `textos.tie.es.js` (`tie.rev.nombre.<id>`).
//
// Los COLORES de cada reverso y tono viven en `reversosColores.js`: los pinta solo
// `ReversoSvg`, que va en un trozo diferido (la mesa y la tienda). Aquí queda lo que
// necesita la entrada (el canal de `App`): ids, precio de exhibición y quién tiene tonos.
//
export const REVERSO_POR_DEFECTO = 'oficial'
export const TONOS_REVERSO = ['claro', 'actual', 'oscuro']
export const TONO_REVERSO_POR_DEFECTO = 'actual'

// Claves de la copia del aparato (INV-12), molde de `ajilei.tapete` / `ajilei.tapete.tono`.
export const REVERSO_KEY = 'ajilei.reverso'
export const REVERSO_TONO_KEY = 'ajilei.reverso.tono'

// En el orden del catálogo (el del estante). `tonos`: si tiene los tres (verde y azul,
// espejo de `articulo_con_tonos`); `bandas`: el tricolor, que pinta sus bandas.
export const REVERSOS = {
  oficial: { precio: 0, tonos: false },
  verde: { precio: 3000, tonos: true },
  negro: { precio: 5000, tonos: false },
  azul: { precio: 7500, tonos: true },
  tricolor: { precio: 25000, tonos: false, bandas: true },
}

export const IDS_REVERSO = Object.keys(REVERSOS)

/** ¿Es un id del catálogo? */
export const esReversoValido = (id) => typeof id === 'string' && Object.hasOwn(REVERSOS, id)

/** El id normalizado: lo que no se conozca es el oficial (nunca una carta vacía). */
export function normalizarReverso(id) {
  return esReversoValido(id) ? id : REVERSO_POR_DEFECTO
}

/** ¿El reverso tiene los tres tonos? (verde y azul; espejo de `articulo_con_tonos`). */
export const reversoConTonos = (id) => esReversoValido(id) && REVERSOS[id].tonos === true

/** El tono de un reverso: uno de los tres si los tiene ('actual' si no llega uno válido); `null` si no. */
export function normalizarTonoReverso(id, tono) {
  if (!reversoConTonos(id)) return null
  return TONOS_REVERSO.includes(tono) ? tono : TONO_REVERSO_POR_DEFECTO
}
