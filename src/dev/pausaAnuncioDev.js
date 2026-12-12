// ── ANU-1 · La pausa de anuncio contra las IAS, en desarrollo ───────────────
// Rector: AJILEI_ANU-1_Tanda_v1.1.md §1 (D-12) y §2.4. Dos cosas, las dos con la puerta
// doble de la casa (`import.meta.env.DEV` y el bypass): en un build las dos funciones se
// quedan en su primera línea y el minificador se lleva el resto, así que no hay puerta
// trasera para quitarse el anuncio. La huella la busca `scripts/testDistSinMoldes.test.js`.
//
//   ?anu=cada:N     La pausa sale cada N manos en vez de cada 7. SOLO cambia la cadencia:
//                   el camino, el reloj, las guardas y los eventos son los de producción.
//   window.__arnesSinPausaIA
//                   La pone el arnés en todo contexto (`aislarNavegador`,
//                   `scripts/arnes/comun.mjs`): las varas que juegan manos seguidas no
//                   miden la pausa, y con ella encima perderían 30 s. La vara que SÍ la
//                   mide (`diagDSK anu`) la quita con `pausaReal()`.

/** La cadencia del mando `?anu=cada:N`, o `null`. */
export function cadenciaPausaDev() {
  if (!import.meta.env.DEV) return null
  if (!import.meta.env.VITE_AUTH_BYPASS) return null
  const n = /^cada:(\d{1,3})$/.exec(new URLSearchParams(window.location.search).get('anu') ?? '')?.[1]
  return Number(n) > 0 ? Number(n) : null
}

/** ¿La apagó el arnés en este contexto? */
export function pausaApagadaDev() {
  if (!import.meta.env.DEV) return false
  if (!import.meta.env.VITE_AUTH_BYPASS) return false
  return window.__arnesSinPausaIA === true
}
