// ── ASI-1 · Ajuste A-5 · N-5/N-6 · Mia colapsa antes de entrar a jugar ─────────────────
// Rector: AJILEI_ASI-1_Fase1_Ajuste_A5_v1.0.md §1 (N-5, N-6) y §2.2.
//
// La burbuja vive en el marco (`conVideo`), que la mesa, la partida PvP y la guiada no
// tienen. `App` pasa por `antesDeJugar(seguir)` antes de cambiar a una de ellas: si `Mia`
// está montada con la burbuja a la vista, colapsa y `seguir` corre al acabar; si no, en el
// acto. Viaja en la ENTRADA (lo usan `App` y `MiaRanura`) y no trae nada de Mia: `Mia.jsx`,
// desde su trozo, se apunta con `registrarJugar` (se lo pasa la ranura).
//
// El reloj es de AQUÍ y lleva tope: la entrada a una mesa nunca espera a Mia más de
// `JUGAR_MAX_MS`, y si su trozo falla, se entra igual.

let alJugar = null

/** `f()` empieza el colapso y devuelve cuánto tarda en ms (0: no hay nada que colapsar). */
export function registrarJugar(f) {
  alJugar = f
  return () => { if (alJugar === f) alJugar = null }
}

export const JUGAR_MAX_MS = 1500

/** `seguir` cambia a una pantalla de juego (sin el marco): antes, Mia colapsa. */
export function antesDeJugar(seguir) {
  let ms
  try { ms = Math.min(Math.max(Number(alJugar?.()) || 0, 0), JUGAR_MAX_MS) } catch { ms = 0 }
  if (ms > 0) setTimeout(seguir, ms)
  else seguir()
}
