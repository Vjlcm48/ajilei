// ── NOC-1 · Los estados de la franja, imitados ──────────────────────────────
// Rector: AJILEI_NOC-1_T1_v1.0.md §C.1. Lo que queda del mando `?noc=` de la lámina 1-L:
// la fila de `noche_estado()` para cada tramo de la franja, con la HORA DEL SERVIDOR FIJA
// en el instante del estado (adelantar el reloj del aparato no cambia el texto: el
// componente cuenta con el desfase). La usan el banco imitado del bypass (`?noc=<estado>`,
// `dev/billeteraFalsa.js`) y el arnés (`scripts/noc/noc.mjs`, sobre el banco por contexto).
//
// Solo desarrollo y arnés: nadie de producción lo importa (guardia: `testDistSinMoldes`).
// Los instantes van en ms; el banco los devuelve en ISO, con la forma de la RPC.

const MIN = 60 * 1000
const HORA = 60 * MIN
const DIA = 24 * HORA
// La primera Noche: sábado 12-dic-2026, 16:00–20:00 de Chicago (22:00Z–02:00Z).
export const DESDE_NOC = Date.UTC(2026, 11, 12, 22, 0)
export const HASTA_NOC = DESDE_NOC + 4 * HORA
const SIGUIENTE = DESDE_NOC + 7 * DIA

const antes = (ahora) => ({ activa: false, desde: DESDE_NOC, hasta: HASTA_NOC, proxima_desde: DESDE_NOC, ahora })
const durante = (ahora) => ({ activa: true, desde: DESDE_NOC, hasta: HASTA_NOC, proxima_desde: SIGUIENTE, ahora })

/** `estado` → la fila en ms (`apagada` es la fila del interruptor apagado: todo nulo menos `ahora`). */
export const ESTADOS_NOC = /* @__PURE__ */ Object.freeze({
  apagada: () => ({ activa: false, desde: null, hasta: null, proxima_desde: null, ahora: DESDE_NOC - 4 * DIA }),
  lejos:   () => antes(DESDE_NOC - 4 * DIA),
  manana:  () => antes(DESDE_NOC - 20 * HORA),
  horas:   () => antes(DESDE_NOC - 3 * HORA),
  minutos: () => antes(DESDE_NOC - 25 * MIN),
  ya:      () => antes(DESDE_NOC - 40 * 1000),
  dentro:  () => durante(HASTA_NOC - (2 * HORA + 10 * MIN)),
  cierra:  () => durante(HASTA_NOC - 20 * MIN),
  // El forzado de un probador (T1): `desde` = ahora, `hasta` = el tope, sin próxima.
  forzada: () => ({ activa: true, desde: DESDE_NOC - DIA, hasta: DESDE_NOC - DIA + 3 * HORA, proxima_desde: null, ahora: DESDE_NOC - DIA }),
  despues: () => ({ activa: false, desde: SIGUIENTE, hasta: SIGUIENTE + 4 * HORA, proxima_desde: SIGUIENTE, ahora: HASTA_NOC + HORA }),
})

const iso = (ms) => (ms === null ? null : new Date(ms).toISOString())

/** La fila en ms → la respuesta de PostgREST (una lista con una fila, instantes en ISO). */
export const respuestaNoche = (f) => [{
  activa: f.activa, desde: iso(f.desde), hasta: iso(f.hasta), proxima_desde: iso(f.proxima_desde), ahora: iso(f.ahora),
}]
