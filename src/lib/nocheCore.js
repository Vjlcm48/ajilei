// ── NOC-1 · La cuenta atrás de la Noche, pura ──────────────────────────────
// Rector: AJILEI_NOC-1_Fase1L_Lamina_v1.0.md §4 (D-9 del informe de la Fase 0).
//
// La VENTANA la decide el servidor (`noche_estado()`, INV-92 futura): aquí no se
// sabe qué día es sábado ni a qué hora empieza nada. Se recibe la fila
// `{ activa, desde, hasta, proxima_desde, ahora }` (instantes en ms) y se pinta.
// El reloj del teléfono solo sirve para que el tiempo PASE entre dos consultas,
// corregido por el desfase con la hora que dio el servidor (`desfaseDe`).
//
// El grano, como «Cierra en…» (Rankings v1.3 §6.11): más de 24 h, días hacia
// arriba (mínimo 2); de 1 a 24 h, horas hacia arriba; menos de 1 h, minutos hacia
// arriba; menos de 1 min, «menos de 1 min». Nunca segundos.
//
// Módulo aparte y sin importar nada de la entrada: viaja con el trozo de la franja.

const MIN = 60 * 1000
const HORA = 60 * MIN
const DIA = 24 * HORA

/** Servidor − aparato, o 0 si alguno no es un número (sin red, sin `ahora`). */
export const desfaseDe = (servidorMs, localMs) => (
  Number.isFinite(servidorMs) && Number.isFinite(localMs) ? servidorMs - localMs : 0
)

/**
 * El tramo de la franja en `ahoraMs` (hora del servidor), o `null` si no hay franja
 * (interruptor apagado o fila vacía). `objetivo` es el instante contra el que se
 * cuenta: el fin si es Noche, el próximo inicio si no.
 */
export function tramoNoche(fila, ahoraMs) {
  if (!fila || !Number.isFinite(ahoraMs)) return null
  const { activa, hasta, proxima_desde: proxima } = fila
  if (activa && Number.isFinite(hasta) && ahoraMs < hasta) {
    const queda = hasta - ahoraMs
    if (queda > HORA) return { tramo: 'dentro', objetivo: hasta, n: null }
    return { tramo: 'cierra', objetivo: hasta, n: Math.max(1, Math.ceil(queda / MIN)) }
  }
  if (!Number.isFinite(proxima) || ahoraMs >= proxima) return null
  const falta = proxima - ahoraMs
  if (falta > DIA) return { tramo: 'lejos', objetivo: proxima, n: Math.max(2, Math.ceil(falta / DIA)) }
  if (falta >= HORA) return { tramo: 'horas', objetivo: proxima, n: Math.ceil(falta / HORA) }
  if (falta >= MIN) return { tramo: 'minutos', objetivo: proxima, n: Math.ceil(falta / MIN) }
  return { tramo: 'ya', objetivo: proxima, n: null }
}

const firma = (x) => (x ? `${x.tramo}:${x.n}:${x.objetivo}` : '')

/**
 * El primer instante (ms del servidor) en que el texto cambia, o `null` si nunca
 * (sin franja). Es lo único que necesita el ÚNICO temporizador de la franja: se
 * duerme hasta ahí, repinta y vuelve a pedir el siguiente. Al llegar al objetivo
 * devuelve el objetivo: ahí la franja vuelve a consultar al servidor.
 */
export function proximoCambio(fila, ahoraMs) {
  const ahora = tramoNoche(fila, ahoraMs)
  if (!ahora) return null
  const { objetivo } = ahora
  const candidatos = [objetivo]
  for (const unidad of [DIA, HORA, MIN]) {
    const k = Math.floor((objetivo - ahoraMs - 1) / unidad)
    if (k >= 0) candidatos.push(objetivo - k * unidad)
    if (k >= 1) candidatos.push(objetivo - (k - 1) * unidad)
  }
  const fa = firma(ahora)
  return candidatos
    .filter((c) => c > ahoraMs && c <= objetivo)
    .sort((a, b) => a - b)
    .find((c) => c === objetivo || firma(tramoNoche(fila, c)) !== fa) ?? objetivo
}

/**
 * La clave y las variables de `t()` para el tramo. `hora(ms)` y `dia(ms)` son del
 * componente (`Intl.DateTimeFormat` del idioma, sobre el instante del servidor):
 * aquí no se sabe qué zona tiene el aparato.
 */
export function textoNoche(fila, ahoraMs, { hora, dia }) {
  const x = tramoNoche(fila, ahoraMs)
  if (!x) return null
  const clave = `noc.franja.${x.tramo}`
  switch (x.tramo) {
    case 'dentro': return { tramo: x.tramo, clave, vars: { hora: hora(x.objetivo) } }
    case 'lejos':
    case 'horas': return { tramo: x.tramo, clave, vars: { n: x.n, hora: hora(x.objetivo), dia: dia(x.objetivo, ahoraMs) } }
    default: return { tramo: x.tramo, clave, vars: x.n === null ? {} : { n: x.n } }
  }
}
