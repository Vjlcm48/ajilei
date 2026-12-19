// ── ANI-1 · Las dos animaciones de Mia: un solo punto de verdad ─────────────────────────
// Rector: AJILEI_ANI-1_Tanda_v1.0.md §1 (D-1 a D-6) y §3.2.
//
// Puro: ni DOM ni red. `components/Mia.jsx` pide, pinta y cronometra con lo que dice aquí.
//
// LOS TRES ARCHIVOS viven en `public/mia/` (D-7): fuera del paquete JS, se piden bajo demanda.
//   · reposo: solo parpadeo, con la cabeza quieta, en bucle (25 fotogramas a 10 fps, 2,5 s; D-1);
//   · saludo: la cabeza se inclina suave y la sonrisa se abre, UNA vez (41 a 10 fps, 4,1 s; D-2);
//   · quieta: el primer fotograma del reposo, para el movimiento reducido (D-4).
// La imagen quieta de antes (`assets/mia/`, en el trozo de Mia) sigue siendo el PÓSTER: lo
// primero que se pinta, y el respaldo mientras el reposo no llega o si no llega (D-5).

export const RUTAS_MIA = Object.freeze({
  reposo: '/mia/mia_reposo.webp',
  saludo: '/mia/mia_saludo.webp',
  quieta: '/mia/mia_quieta_256.png',
})

export const REPOSO_MS = 2500
export const SALUDO_MS = 4100
export const MARGEN_MS = 200
/** D-6 · lo que el saludo está en pantalla antes de volver al reposo. */
export const SALUDO_TOTAL_MS = SALUDO_MS + MARGEN_MS

/**
 * Qué imagen pinta Mia: `'quieta'`, `'poster'`, `'saludo'` o `'reposo'`.
 *   · con movimiento reducido, siempre la quieta (D-4);
 *   · saludando (y solo ya nacida, con el saludo listo), el saludo (D-2);
 *   · si no, el reposo en cuanto está decodificado, y antes el póster (D-5).
 * @param {{ nacida?: boolean, saludando?: boolean, movimientoReducido?: boolean,
 *   cargado?: { reposo?: boolean, saludo?: boolean } }} [estado]
 */
export function imagenMia({ nacida = true, saludando = false, movimientoReducido = false, cargado = {} } = {}) {
  if (movimientoReducido) return 'quieta'
  if (saludando && nacida && cargado.saludo) return 'saludo'
  return cargado.reposo ? 'reposo' : 'poster'
}

/**
 * Qué se pide a la red (D-5): con Mia en No (o fuera de la pantalla), nada; con movimiento
 * reducido, solo la quieta; si no, el reposo y, detrás, el saludo.
 * @param {{ visible: boolean, movimientoReducido?: boolean }} estado
 */
export function quePedirMia({ visible, movimientoReducido = false }) {
  if (!visible) return []
  return movimientoReducido ? ['quieta'] : ['reposo', 'saludo']
}

// ── D-6 · el estado de un saludo: `{ saludo: { url, n } | null, corte }` ────────────────
// Cortar (abrir o cerrar la ventana, que Mia se vaya) quita el saludo y sube `corte`: lo que
// se pidió antes queda FUERA. Un saludo que acaba de decodificarse solo entra si se pidió en el
// corte vigente; así una decodificación tardía no vuelve a pintar el saludo cortado (A-1).
export const SALUDO_INICIAL = Object.freeze({ saludo: null, corte: 0 })

/** Cortar: sin saludo, y lo pedido hasta ahora queda fuera. */
export function cortarSaludo(estado) {
  return { saludo: null, corte: estado.corte + 1 }
}

/** El saludo `saludo`, pedido en el corte `corte`, ya está decodificado: entra si sigue vigente. */
export function saludoListo(estado, corte, saludo) {
  return estado.corte === corte ? { ...estado, saludo } : estado
}

/** El reloj del saludo `n` acabó: vuelve el reposo, salvo que ya suene otro. */
export function saludoAcabado(estado, n) {
  return estado.saludo?.n === n ? { ...estado, saludo: null } : estado
}

/**
 * D-6 · un reloj de una sola vez que NO corre con la pestaña oculta: al ocultarse guarda lo que
 * le falta y, al volver, sigue desde ahí. Devuelve con qué cancelarlo. Sin `setInterval`: un
 * solo `setTimeout` vivo, o ninguno mientras la pestaña está oculta o ya acabó.
 * @param {number} ms
 * @param {() => void} alAcabar
 * @param {{ doc?: { visibilityState?: string, addEventListener?: Function, removeEventListener?: Function } | null,
 *   ahora?: () => number, poner?: (f: () => void, ms: number) => unknown, quitar?: (id: unknown) => void }} [entorno]
 */
export function relojPausable(ms, alAcabar, entorno = {}) {
  const {
    doc = globalThis.document ?? null,
    ahora = () => globalThis.performance.now(),
    poner = (f, t) => globalThis.setTimeout(f, t),
    quitar = (i) => globalThis.clearTimeout(i),
  } = entorno
  let resta = Math.max(0, ms)
  let desde = 0
  let id = null
  let hecho = false
  const oculta = () => doc?.visibilityState === 'hidden'
  const soltar = () => { hecho = true; doc?.removeEventListener?.('visibilitychange', alCambiar) }
  const acabar = () => { id = null; soltar(); alAcabar() }
  const correr = () => { desde = ahora(); id = poner(acabar, resta) }
  function alCambiar() {
    if (hecho) return
    if (oculta()) {
      if (id === null) return
      quitar(id)
      id = null
      resta = Math.max(0, resta - (ahora() - desde))
    } else if (id === null) correr()
  }
  doc?.addEventListener?.('visibilitychange', alCambiar)
  if (!oculta()) correr()
  return () => {
    if (id !== null) quitar(id)
    id = null
    soltar()
  }
}
