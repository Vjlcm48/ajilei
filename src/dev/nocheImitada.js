// ── NOC-2 · Los momentos de la franja, imitados ─────────────────────────────
// Rector: AJILEI_NOC-2_Tanda_v1.0.md §3 (tramo C); nace en NOC-1 (T1 §C.1). La fila de
// `noche_estado()` para cada momento de la frase, con la HORA DEL SERVIDOR FIJA en el
// instante del estado (adelantar el reloj del aparato no cambia el texto: el componente
// cuenta con el desfase). La usan el banco imitado del bypass (el mando `?noc2=<escena>`,
// `dev/billeteraFalsa.js`) y el arnés (`scripts/noc/noc.mjs`, sobre el banco por contexto).
//
// UN SOLO MANDO EN EL LOBBY: `?noc2=`. El `?noc=<tramo>` del lobby de NOC-1 se retiró con sus
// tramos (lejos, horas, minutos, ya, dentro, cierra); `?noc=mano` de la MESA es otro mando
// (`dev/partidaImitada.js`) y sigue.
//
// Solo desarrollo y arnés: nadie de producción lo importa (guardia: `testDistSinMoldes`, por
// `MARCA_NOCHE_IMITADA`). Los instantes van en ms; el banco los devuelve en ISO, con la forma
// de la RPC (NOC-2: con `proxima_hasta`, migración `20261217160000_noc2_proxima_hasta.sql`).

const MIN = 60 * 1000
const HORA = 60 * MIN
const DIA = 24 * HORA

/** La huella del mando en `dist/` (`scripts/testDistSinMoldes.test.js`): no puede llegar. */
export const MARCA_NOCHE_IMITADA = 'ajilei:noche-imitada'

// La semana de la lámina: martes 15-dic-2026 a sábado 19-dic, 16:00–20:00 de Chicago
// (22:00Z–02:00Z).
export const DESDE_NOC = Date.UTC(2026, 11, 19, 22, 0)
export const HASTA_NOC = DESDE_NOC + 4 * HORA
const MARTES = Date.UTC(2026, 11, 15, 20, 0)          // martes 2 pm de Chicago

// Sin Noche en curso, la próxima es la misma que desde/hasta; en curso, la de dentro de 7 días.
const antes = (ahora) => ({ activa: false, desde: DESDE_NOC, hasta: HASTA_NOC, proxima_desde: DESDE_NOC, ahora, proxima_hasta: HASTA_NOC })
const durante = (ahora) => ({
  activa: true, desde: DESDE_NOC, hasta: HASTA_NOC, proxima_desde: DESDE_NOC + 7 * DIA, ahora, proxima_hasta: HASTA_NOC + 7 * DIA,
})

/** `estado` → la fila en ms (`apagada` es la del interruptor apagado: todo nulo menos `ahora`). */
export const ESTADOS_NOC = /* @__PURE__ */ Object.freeze({
  apagada:   () => ({ activa: false, desde: null, hasta: null, proxima_desde: null, ahora: MARTES, proxima_hasta: null }),
  semana:    () => antes(MARTES),                                   // «en 4 días»
  viernes:   () => antes(Date.UTC(2026, 11, 18, 20, 0)),           // «mañana»
  sabado:    () => antes(DESDE_NOC - (2 * HORA + 10 * MIN)),       // «faltan 2 h 10 min»
  encendida: () => durante(DESDE_NOC + HORA + 30 * MIN),           // «hasta las 8 pm», «Quedan 2 h 30 min»
  // El forzado de un probador: `desde` = ahora, `hasta` = el tope; apagada, sin próximas.
  forzada:   () => ({ activa: true, desde: MARTES, hasta: MARTES + 3 * HORA, proxima_desde: null, ahora: MARTES, proxima_hasta: null }),
  // El sábado a las 9 pm, ya cerrada: «en 7 días».
  despues:   () => ({
    activa: false, desde: DESDE_NOC + 7 * DIA, hasta: HASTA_NOC + 7 * DIA, proxima_desde: DESDE_NOC + 7 * DIA,
    ahora: HASTA_NOC + HORA, proxima_hasta: HASTA_NOC + 7 * DIA,
  }),
})

// ── El mando `?noc2=<escena>` ────────────────────────────────────────────────
// Cada escena es una fábrica → `{ fila: () => fila en ms, hoja, marca }`. La hora del servidor
// queda FIJA salvo en `encender`, donde corre con el reloj desde que se crea la escena (3 s
// hasta el inicio). `hoja`: la hoja nace abierta.
const fija = (fila, hoja = false) => () => ({ fila: () => fila, hoja, marca: MARCA_NOCHE_IMITADA })

export const ESCENAS_NOC2 = /* @__PURE__ */ Object.freeze({
  semana:    fija(ESTADOS_NOC.semana()),
  viernes:   fija(ESTADOS_NOC.viernes()),
  sabado:    fija(ESTADOS_NOC.sabado()),
  encendida: fija(ESTADOS_NOC.encendida()),
  despues:   fija(ESTADOS_NOC.despues()),
  hoja:      fija(ESTADOS_NOC.semana(), true),                    // como `semana`, con la hoja abierta
  apagada:   fija(ESTADOS_NOC.apagada()),
  encender:  () => {                                                // sábado 3:59:57 pm, y corre
    const t0 = Date.now()
    const base = DESDE_NOC - 3000
    return {
      fila: () => { const a = base + (Date.now() - t0); return a < DESDE_NOC ? antes(a) : durante(a) },
      hoja: false,
      marca: MARCA_NOCHE_IMITADA,
    }
  },
})

const iso = (ms) => (ms === null || ms === undefined ? null : new Date(ms).toISOString())

/** La fila en ms → la respuesta de PostgREST (una lista con una fila, instantes en ISO). */
export const respuestaNoche = (f) => [{
  activa: f.activa, desde: iso(f.desde), hasta: iso(f.hasta), proxima_desde: iso(f.proxima_desde), ahora: iso(f.ahora),
  proxima_hasta: iso(f.proxima_hasta),
}]
