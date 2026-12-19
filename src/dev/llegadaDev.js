// ── LLE-1 · El mando `?lle=` ────────────────────────────────────────────────
// Rector: AJILEI_LLE-1_Lamina_v1.0.md §2.2; se queda (ficha de la tanda, D-10). La app real con la cuenta en el punto que cada
// escena necesita; en el bypass no hay Bautizo, así que es la única forma de verla en 5173.
//
//   ?lle=llegada   La llegada en el lobby, con un nombre de 15 letras
//   ?lle=sala      …con una sala pendiente: un solo botón, «Ir a tu mesa»
//   ?lle=dia1      racha 4: «Día 1 de 3 · vuelve mañana»
//   ?lle=nueva     racha rota: «Racha nueva: día 1 de 3 · vuelve mañana»
//   ?lle=dia2      «Día 2 de 3 · mañana cobras»
//   ?lle=dia2hoy   la de madrugada: «Día 2 de 3 · vuelve más tarde y cobras»
//
// Las dos primeras hacen de marca del Bautizo (`lib/llegada`), que aquí no existe. Las del
// recordatorio solo ponen la racha: lo enciende el `ok` de `marcar_ingreso`, como siempre.
//
// LA PUERTA ES DOBLE, como la de `?sal=`: `DEV` y el bypass. En un build la función se
// queda en su primera línea y lo demás desaparece; la huella la busca
// `scripts/testDistSinMoldes.test.js`.

import { escenaGen } from './genDev'

export const LLE_PARAM = 'lle'

/**
 * La escena pedida, o `null`.
 *   llegada, sala   qué variante de La llegada se fuerza
 *   cuenta          con qué nace el banco imitado (`haceDias`: de cuándo es la racha)
 *   fecha           la fecha que «dice el teléfono», fija: la escena no depende de la hora
 *                   a la que se mire
 */
export function escenaLle() {
  if (!import.meta.env.DEV) return null
  if (!import.meta.env.VITE_AUTH_BYPASS) return null
  // GEN-1 · lámina · `?gen=llegada`: La llegada del invitado (3.500 y su segundo tramo).
  const gen = escenaGen()?.llegada
  if (gen) return gen
  let id
  try { id = new URLSearchParams(window.location.search).get(LLE_PARAM) } catch { return null }
  const nombre = 'Maximilianoruiz'
  const antes = '2000-01-01'
  const escenas = {
    llegada: { llegada: true, sala: false, cuenta: { saldo: 2500, usuario: nombre } },
    sala: { llegada: true, sala: true, cuenta: { saldo: 2500, usuario: nombre } },
    dia1: { fecha: antes, cuenta: { racha: 3, haceDias: 1 } },
    nueva: { fecha: antes, cuenta: { racha: 2, haceDias: 2 } },
    dia2: { fecha: antes, cuenta: { racha: 1, haceDias: 1 } },
    dia2hoy: { fecha: '2999-12-31', cuenta: { racha: 1, haceDias: 1 } },
  }
  return Object.hasOwn(escenas, id ?? '') ? escenas[id] : null
}
