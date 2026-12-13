// ── LLE-1 · La llegada: los tiempos y las monedas del regalo ────────────────
// Rector: AJILEI_LLE-1_Lamina_v1.0.md §1 (D-9) y §2.1; sellados en la ficha de la tanda
// (D-1). Módulo PURO, sin React ni DOM (molde de `avisoSaldoCore`). Viaja en el trozo
// `llegada` (INV-84). Qué dice el recordatorio lo decide `hooks/constanciaCore`.

/** El regalo, en ms desde que se toca la moneda grande. */
export const TIEMPOS_LLEGADA = Object.freeze({
  caida: 620,          // lo que tarda en caer UNA moneda (con su rebote)
  escalonCaida: 28,    // entre una y la siguiente
  vuelan: 900,         // todas posadas: empieza a volar la primera
  vuelo: 520,          // lo que vuela UNA moneda (el `TRASPASO_MS` del video)
  escalonVuelo: 60,
  botones: 2650,       // la píldora ya contó (llega la primera, 250 + 900 ms del aviso)
  botonesReducido: 700,
})

/**
 * Dónde se posa cada moneda, en anchos de moneda desde el centro de la grande, y desde
 * cuánto más alto cae. Tabla fija, sin `Math.random`: no mueve las semillas del arnés.
 */
export const MONEDAS_LLEGADA = Object.freeze([
  { x: -0.4, y: 1.3, alto: 0 },
  { x: 1.5, y: 1.0, alto: 0.4 },
  { x: -2.1, y: 0.8, alto: 0.2 },
  { x: 0.5, y: 1.6, alto: 0.7 },
  { x: 2.5, y: 0.5, alto: 0.1 },
  { x: -1.3, y: 1.5, alto: 0.6 },
  { x: -2.9, y: 0.2, alto: 0.5 },
  { x: 1.9, y: 1.7, alto: 0.3 },
  { x: 3.1, y: 1.3, alto: 0.8 },
])
