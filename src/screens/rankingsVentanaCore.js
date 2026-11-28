import { estadoDe, textoBanda } from './rankingsCore'

// ── RNK-2 · Lo puro de la ventana «De siempre» · «Esta semana» ──────────────
// Rector: AJILEI_RNK-2_T1_v1.0.md §0 y §2 B.3 (Rankings v1.3 §6.11). Sin
// React: lo prueba `rankingsVentanaCore.test.js`.
//
// MÓDULO APARTE A PROPÓSITO: `rankingsCore.js` viaja en la ENTRADA (lo importan
// `MiniPerfil` y la victoria), así que todo lo que se le sumara pesaría en `1.8b`
// (medido en la lámina: +0,5 KiB). Esto solo lo importa `screens/Rankings.jsx`,
// que es un trozo diferido.
//
// Abre en la semana; la ventana se conserva al cambiar de pestaña y no se
// recuerda entre entradas (INV-12 intacto). La semana la calcula el servidor: el
// cliente solo pinta el `hasta` que le llega (nunca resta fechas para decidir
// qué entra, INV-91).
export const VENTANA_INICIAL = 'semana'

/**
 * El estado de la lista con la ventana. «De siempre», el de hoy (`estadoDe`). En
 * la semana, también Fortunas puede quedar vacía: el lunes a las 00:05 nadie
 * ganó ni sumó nada todavía.
 */
export function estadoConVentana(respuesta) {
  const estado = estadoDe(respuesta)
  if (estado === 'listo' && respuesta.ventana === 'semana' && respuesta.top.filas.length === 0) return 'vacio'
  return estado
}

/** La frase de la banda con la ventana: sin fila propia en la semana, cada pestaña con la suya. */
export function textoBandaConVentana({ ranking, mio, ventana = 'siempre' }) {
  if (!mio && ventana === 'semana') return { clave: `rnk.tu.vacio.semana.${ranking === 'fortunas' ? 'fortunas' : 'maestros'}`, vars: {} }
  return textoBanda({ ranking, mio })
}

/** La clave del subtítulo: «De siempre» conserva los de hoy. */
export function claveSub(ranking, ventana = 'siempre') {
  const base = ranking === 'fortunas' ? 'rnk.sub.fortunas' : 'rnk.sub.maestros'
  return ventana === 'semana' ? `${base}.semana` : base
}

const HORA_MS = 3_600_000
const DIA_MS = 24 * HORA_MS

/**
 * El desfase del reloj del teléfono con el del servidor, en ms: la hora que
 * dio `ahora()` menos la local al llegar la respuesta. Sin hora del servidor
 * (sin red, o «De siempre», que no la pide), 0: se cuenta con el reloj local.
 */
export function desfaseDe(servidorMs, localMs) {
  return Number.isFinite(servidorMs) && Number.isFinite(localMs) ? servidorMs - localMs : 0
}

/**
 * «Cierra en…» (V1 C, Rankings v1.3 §6.11), con el `hasta` de la respuesta y
 * la hora del servidor al llegar (local + desfase). Sin reloj: el rótulo
 * cambia con cada consulta.
 *   más de 24 h → días hacia arriba («Cierra en 3 días»; el mínimo es 2: con
 *                 «más de 24 h» y «hacia arriba» nunca sale «1 día», y su
 *                 clave se retiró en la Tanda 1);
 *   de 1 a 24 h → horas hacia arriba («Cierra en 5 h»; 24 h justas son «24 h»);
 *   menos de 1 h, 0 o ya pasado → «Cierra en menos de 1 h».
 * @returns {{ clave: string, vars: object } | null} `null` sin `hasta`.
 */
export function textoCierra(hastaMs, ahoraMs) {
  if (!Number.isFinite(hastaMs) || !Number.isFinite(ahoraMs)) return null
  const resta = hastaMs - ahoraMs
  if (resta > DIA_MS) return { clave: 'rnk.cierra.dias', vars: { n: Math.ceil(resta / DIA_MS) } }
  if (resta >= HORA_MS) return { clave: 'rnk.cierra.horas', vars: { n: Math.ceil(resta / HORA_MS) } }
  return { clave: 'rnk.cierra.menos', vars: {} }
}
