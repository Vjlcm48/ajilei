import { supabase } from './supabase'
import { registrarEvento } from './eventos'
import { NIVELES } from '../config/niveles'
import { PAUSA_ANUNCIO_MS } from '../config/esperas'

// ── ANU-1 · Los eventos de la pausa contra las IAS ──────────────────────────
// Rector: AJILEI_ANU-1_Tanda_v1.1.md §1 (D-11); molde, `miaMedir.js`; el canal, el de
// MED-1a (`lib/eventos.registrarEvento`, dispara y olvida). La lista blanca del servidor
// (`registrar_evento`, migración anu1_eventos) admite estos tres y valida lo mismo:
//   anuncio_ia_inicio  { mano, reto }      · la pausa apareció;
//   anuncio_ia_omitido { mano, reto, ms }  · la cerró «Omitir»;
//   anuncio_ia_vuelto  { mano, reto, ms }  · la cerró el tope de 30 s.
// `mano` es la que acababa de terminar; `reto`, el id de `config/niveles.js`; `ms`, el
// tiempo que la pausa estuvo A LA VISTA (D-7). SIN TEXTO, y lo que no cumpla no se envía.
// La partida guiada no emite: no tiene pausa (D-2).

export const TIPOS_ANUNCIO_IA = /* @__PURE__ */ Object.freeze(['anuncio_ia_inicio', 'anuncio_ia_omitido', 'anuncio_ia_vuelto'])

const entero = (v, min, max) => Number.isInteger(v) && v >= min && v <= max

/**
 * Los datos del evento, o `null` si el tipo no es de la pausa o algún valor no cumple.
 * `ms` se redondea y se topa a la duración de la pausa: un hito de 30.000 ms cae unos
 * milisegundos después.
 */
export function datosAnuncioIA(tipo, { mano, reto, ms } = {}) {
  if (!TIPOS_ANUNCIO_IA.includes(tipo)) return null
  if (!entero(mano, 1, 999) || !NIVELES.some((n) => n.id === reto)) return null
  if (tipo === 'anuncio_ia_inicio') return { mano, reto }
  if (typeof ms !== 'number' || !(ms >= 0)) return null
  return { mano, reto, ms: Math.min(Math.round(ms), PAUSA_ANUNCIO_MS) }
}

/** Dispara y olvida. `cliente` se inyecta en las pruebas. */
export function medirAnuncioIA(tipo, valores, cliente = supabase) {
  const datos = datosAnuncioIA(tipo, valores)
  if (datos) registrarEvento(cliente, tipo, datos)
}
