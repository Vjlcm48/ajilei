// ── NOC-2 · La Noche en el lobby, pura ─────────────────────────────────────
// Rector: AJILEI_NOC-2_Tanda_v1.0.md §2 (tramo B), sobre la lámina sellada
// (AJILEI_NOC-2_Lamina_v1.0.md y los ajustes de su STOP-L). Nace en NOC-1.
//
// La VENTANA la decide el servidor (`noche_estado()`, INV-92): aquí no se sabe qué día
// es sábado ni a qué hora empieza nada. Se recibe la fila
// `{ activa, desde, hasta, proxima_desde, ahora, proxima_hasta }` (instantes en ms) y se
// pinta. EL RELOJ: la cuenta va siempre contra `ahora` del servidor; el reloj del aparato
// solo hace que el tiempo PASE entre dos consultas, corregido por el desfase
// (`desfaseDe`). LA ZONA: la del aparato (`zona` = `undefined` en la app; el mando
// `?noc2=…&zona=` la fija). Ni una palabra de ninguna ciudad.
//
// La frase tiene cuatro momentos, que salen de los DÍAS CIVILES en la zona del aparato
// entre hoy y el próximo inicio: `semana` («en {n} días»), `manana`, `sabado` (el mismo
// día civil: «faltan {resto}») y `encendida`.
//
// Módulo aparte y sin importar nada de la entrada: viaja con el trozo de la franja. Los
// textos entran por parámetro (`t`), como en la franja.
//
// NOC-1 tenía aquí `tramoNoche`, `proximoCambio` y `textoNoche` (el grano de «Cierra
// en…»): la NOC-2 los retira; ya nadie los usa.

const MIN = 60 * 1000
const DIA = 24 * 60 * MIN

/** Servidor − aparato, o 0 si alguno no es un número (sin red, sin `ahora`). */
export const desfaseDe = (servidorMs, localMs) => (
  Number.isFinite(servidorMs) && Number.isFinite(localMs) ? servidorMs - localMs : 0
)

const partes = (ms, zona, opciones) => {
  const p = new Intl.DateTimeFormat('en-US', { timeZone: zona, ...opciones }).formatToParts(new Date(ms))
  return (tipo) => Number(p.find((x) => x.type === tipo)?.value)
}

/** El día civil de `ms` en `zona` (o la del aparato), como número de día desde 1970. */
export function diaCivil(ms, zona) {
  const v = partes(ms, zona, { year: 'numeric', month: 'numeric', day: 'numeric' })
  return Math.round(Date.UTC(v('year'), v('month') - 1, v('day')) / DIA)
}

/** El día de la semana de `ms` en `zona` (0 = domingo): el 1-1-1970 fue jueves. */
export const diaSemana = (ms, zona) => (diaCivil(ms, zona) + 4) % 7

/** Minutos que faltan hasta `objetivo`, hacia arriba y nunca menos de 1 («Quedan…»). */
export const minutosHasta = (objetivo, ahoraMs) => Math.max(1, Math.ceil((objetivo - ahoraMs) / MIN))

/** La hora de `ms` en `zona` → `{ num: '4' | '4:30', pm }`, para «4 pm» / «11 pm». */
export function horaCorta(ms, zona) {
  const v = partes(ms, zona, { hour: 'numeric', minute: '2-digit', hourCycle: 'h23' })
  const h = v('hour') % 24
  const m = v('minute')
  const h12 = h % 12 || 12
  return { num: m ? `${h12}:${String(m).padStart(2, '0')}` : String(h12), pm: h >= 12 }
}

/** «4 pm», «11:30 am»: la hora corta por `t()`. */
export function horaTexto(ms, zona, t) {
  const h = horaCorta(ms, zona)
  return t('noc.hora', { num: h.num, p: t(h.pm ? 'noc.hora.pm' : 'noc.hora.am') })
}

/** «hasta la 1» y no «hasta las 1»: la clave con `.1` cuando la hora es la una. */
export const claveUna = (base, ms, zona) => (/^1(:|$)/.test(horaCorta(ms, zona).num) ? `${base}.1` : base)

/**
 * `{inicio}`/`{fin}` de «de 6 a 10 pm», «de 11 pm a 3 am»: el inicio sin periodo si
 * comparte el del fin.
 */
export function rangoTexto(desde, hasta, zona, t) {
  const a = horaCorta(desde, zona)
  const b = horaCorta(hasta, zona)
  return { inicio: a.pm === b.pm ? a.num : horaTexto(desde, zona, t), fin: horaTexto(hasta, zona, t) }
}

/**
 * El momento de la frase en `ahoraMs` (hora del servidor), o `null` (interruptor apagado,
 * fila vacía): `encendida` (hasta `hasta`), `sabado` (hoy, `min` minutos hacia arriba),
 * `manana` o `semana` (`n` días civiles hasta el inicio).
 */
export function momentoNoche(fila, ahoraMs, zona) {
  if (!fila || !Number.isFinite(ahoraMs)) return null
  const { activa, hasta, proxima_desde: proxima } = fila
  if (activa && Number.isFinite(hasta) && ahoraMs < hasta) return { momento: 'encendida', objetivo: hasta }
  if (!Number.isFinite(proxima) || ahoraMs >= proxima) return null
  const dias = diaCivil(proxima, zona) - diaCivil(ahoraMs, zona)
  if (dias <= 0) return { momento: 'sabado', objetivo: proxima, min: Math.max(1, Math.ceil((proxima - ahoraMs) / MIN)) }
  if (dias === 1) return { momento: 'manana', objetivo: proxima }
  return { momento: 'semana', objetivo: proxima, n: dias }
}

/** `{ h, m }` del contador «faltan»: «2 h 10 min», «2 h», «40 min». */
export const restoNoche = (min) => ({ h: Math.floor(min / 60), m: min % 60 })

/** El contador por `t()`: «2 h 10 min», «2 h», «40 min». */
export function restoTexto(min, t) {
  const r = restoNoche(min)
  return t(r.h && r.m ? 'noc.resto.hmin' : r.h ? 'noc.resto.h' : 'noc.resto.min', r)
}

/**
 * La ventana de la que habla la hoja: la encendida (`desde`/`hasta` de la fila) o la
 * próxima (`proxima_desde`/`proxima_hasta`, los dos del servidor desde NOC-2: ya no se
 * supone «inicio + 4 h»). `null` sin momento.
 */
export function ventanaHoja(m, fila) {
  if (!m || !fila) return null
  return m.momento === 'encendida'
    ? { desde: fila.desde, fin: fila.hasta }
    : { desde: fila.proxima_desde, fin: fila.proxima_hasta }
}

/**
 * Cuándo despertar el único temporizador (ms del servidor), o `null`. El sábado, al
 * siguiente cambio de minuto del contador; los demás momentos, al objetivo o, como
 * mucho, dentro de 10 min (el día civil puede cambiar entre medias). Al llegar al
 * objetivo la franja vuelve a consultar.
 */
export function proximoCambioNoche(fila, ahoraMs, zona) {
  const m = momentoNoche(fila, ahoraMs, zona)
  if (!m) return null
  if (m.momento === 'sabado') return m.objetivo - (m.min - 1) * MIN
  return Math.min(m.objetivo, ahoraMs + 10 * MIN)
}

/**
 * El botón «Jugar contra jugadores» de la hoja (D-4 de la lámina): cierra la hoja y llama
 * UNA vez al mismo manejador que el botón del lobby (`onJugarPvP`, por props).
 */
export const jugarDesdeHoja = (cerrar, onJugarPvP) => () => {
  cerrar?.()
  onJugarPvP?.()
}
