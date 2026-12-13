import { supabase } from './supabase'
import { registrarEvento } from './eventos'

// ── LLE-1 · Los eventos de La llegada ───────────────────────────────────────
// Rector: AJILEI_LLE-1_Tanda_v1.0.md §1 (D-6); molde, `anuncioIAMedir.js`; el canal, el de
// MED-1a (`lib/eventos.registrarEvento`, dispara y olvida). La lista blanca del servidor
// (`registrar_evento`, migración lle1_eventos) admite estos cuatro y valida lo mismo:
//   llegada_mostrada  · la capa apareció;
//   llegada_regalo    · tocó la moneda;
//   llegada_aprende   · salió por «Aprende en dos minutos»;
//   llegada_lobby     · salió por «Ir al lobby» o «Ir a tu mesa».
// Cada uno lleva solo `{ via }`: 'lobby', o 'sala' si llegó con el enlace de una mesa. SIN
// TEXTO, y lo que no cumpla no se envía. El recordatorio de la constancia no tiene evento: lo
// contesta `ingreso`, que escribe el servidor.

export const TIPOS_LLEGADA = /* @__PURE__ */ Object.freeze(['llegada_mostrada', 'llegada_regalo', 'llegada_aprende', 'llegada_lobby'])
export const VIAS_LLEGADA = /* @__PURE__ */ Object.freeze(['lobby', 'sala'])

/** Los datos del evento, o `null` si el tipo o la vía no existen. */
export function datosLlegada(tipo, via) {
  return TIPOS_LLEGADA.includes(tipo) && VIAS_LLEGADA.includes(via) ? { via } : null
}

/** Dispara y olvida. `cliente` se inyecta en las pruebas. */
export function medirLlegada(tipo, via, cliente = supabase) {
  const datos = datosLlegada(tipo, via)
  if (datos) registrarEvento(cliente, tipo, datos)
}
