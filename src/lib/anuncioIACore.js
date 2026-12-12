// ── ANU-1 · La pausa de anuncio contra las IAS: la decisión, sin React ni DOM ──
// Rector: AJILEI_ANU-1_Tanda_v1.1.md §1 (D-1, D-2, D-4 y D-7). Módulo PURO.
//
// LA REGLA (sellada por Victor, 10-dic-2026): contra las IAS, la pausa sale después de las
// manos 7, 14, 21… de la misma mesa, al pulsar «Siguiente mano» y antes del reparto. Nunca
// si la mesa termina tras esa mano, ni para el Premium, ni en la partida guiada, ni entre
// personas (esas tienen la suya en el árbitro: `arbitro/reloj.js`, que no se toca).
//
// NO CONSUME AZAR (INV-82): «¿termina la mesa?» se contesta con `vivosTrasAnte`, nunca
// llamando a `startHand`, que baraja.

// Propia de las IAS: la de personas (7, 15, 22, 30…) vive en `arbitro/reloj.js`.
export const CADA_MANOS_IA = 7

/**
 * Cuántos asientos seguirán vivos al empezar la mano siguiente. La regla de `startHand`
 * (`gameEngine.js`, pasos 1 y 2): sale quien ya estaba fuera o no puede pagar el ante.
 * La ata al motor `anuncioIACore.test.js`.
 */
export function vivosTrasAnte(game) {
  return game.players.filter((p) => !p.eliminated && p.chips >= game.unit).length
}

/**
 * ¿Lleva pausa el paso a la mano siguiente?
 * `mano`: la que acaba de terminar (`game.handCount`). `premium` solo cuenta si es `true`
 * (INV-97: un error, o una lectura que no llegó, es «no Premium»).
 * `cada` es la cadencia; solo la cambia el mando de desarrollo `?anu=cada:N`.
 */
export function llevaPausaIA({ mano, premium, guiada, contraPersonas, sigueLaMesa }, cada = CADA_MANOS_IA) {
  if (guiada || contraPersonas || !sigueLaMesa || premium === true) return false
  return Number.isInteger(mano) && mano > 0 && mano % cada === 0
}

/**
 * D-7 · Un reloj que solo cuenta mientras la página se ve. `hitos`: pares [ms, fn]; cada
 * `fn` corre una vez, al cumplirse sus ms VISTOS. `arranca` y `para` son idempotentes.
 * `ahora`, `programar` y `cancelar` se inyectan en las pruebas.
 */
export function relojALaVista(hitos, {
  ahora = () => performance.now(),
  programar = (fn, ms) => setTimeout(fn, ms),
  cancelar = (id) => clearTimeout(id),
} = {}) {
  let pendientes = hitos.map(([ms, fn]) => ({ ms, fn, id: null }))
  let contado = 0
  let desde = null
  const ms = () => contado + (desde === null ? 0 : ahora() - desde)
  return {
    ms,
    arranca() {
      if (desde !== null) return
      desde = ahora()
      for (const hito of pendientes) {
        hito.id = programar(() => {
          pendientes = pendientes.filter((h) => h !== hito)
          hito.fn()
        }, Math.max(0, hito.ms - contado))
      }
    },
    para() {
      if (desde === null) return
      contado = ms()
      desde = null
      for (const hito of pendientes) cancelar(hito.id)
    },
  }
}
