import { CABECERA_TOPE } from './red'

// ── ASI-1 · La llamada a la función `mia` ───────────────────────────────────
// Rector: AJILEI_ASI-1_Fase1_Codigo_v1.0.md §4.1 (K-5, K-6); el servidor, §3 y
// `supabase/functions/mia/nucleo.js`.
//
// Lo llama `Mia.jsx` (su trozo) con `miaCanal.ponerResponder(crearResponderMia(supabase))`.
// El cuerpo lleva el mensaje, el historial (sin saludos ni textos fijos: esos los pinta
// la app, D-10) y si es la primera respuesta. EL NOMBRE NO VIAJA: lo lee el servidor de
// `profiles` (K-5). El SDK pone el JWT de la sesión en `Authorization`.
//
// LA RESPUESTA SE CIERRA EN ESTOS CAMINOS y nunca lanza:
//   200 { ok: true, texto }                    → { texto }
//   200 { ok: true, texto, soporte, respuesta }→ { texto, soporte: true, respuesta }  (SOP-1)
//   200 { ok: false, motivo: 'rechazo' }       → { motivo: 'rechazo' }  (el modelo se negó)
//   429 { motivo: 'ritmo' }                    → { motivo: 'ritmo' }    (Ajuste A-2, J-6: su texto)
//   429 { motivo: tope_dia | techo }           → { motivo: 'tope' }     (Claude no se llamó)
//   cualquier otra cosa (503, 500, 401, red)   → { motivo: 'fallo' }    (D-12)
//
// EL TOPE ES DE 25 s, no los 8 del resto del SDK (STOP-S, aceptado por Victor): el servidor
// espera a Claude 10 s con un reintento, más un arranque en frío. Se pide con la cabecera
// de `red.js`, que no sale del aparato (molde de `cuentaApi`).
//
// SOP-1 (AJILEI_SOP-1_Tanda_v1.0.md §3.1) · EL TICKET va por la misma función, con `accion:
// 'ticket'`, y `Mia.jsx` lo conecta con `miaCanal.ponerSoporte(crearEnviarTicket(supabase))`.
// Viajan la respuesta de Mia que lo ofreció, la pantalla de cuando el jugador preguntó, su
// mensaje y la versión de la app. Ni el historial, ni el nombre, ni el correo: esos dos los
// pone el servidor.

export const TOPE_MIA_MS = 25_000
// El servidor puede tardar 8 s más la base: lee el correo de la cuenta (3 s) y avisa a soporte
// (5 s) con el ticket ya guardado. Con el tope corto de la red, un ticket guardado se pintaría
// como error.
export const TOPE_TICKET_MS = 15_000
export const MOTIVOS_TOPE = Object.freeze(['ritmo', 'tope_dia', 'techo'])

const fallo = { motivo: 'fallo' }

/** `{ data, error }` de `functions.invoke` → `{ texto }` o `{ motivo: 'ritmo'|'tope'|'rechazo'|'fallo' }`. */
export async function traducirMia({ data, error } = {}) {
  if (!error) {
    if (data?.ok === true && typeof data.texto === 'string' && data.texto.trim()) {
      const texto = data.texto.trim()
      // SOP-1 · sin el id de la respuesta no hay ticket posible: sale sin botón.
      const deSoporte = data.soporte === true && typeof data.respuesta === 'string' && data.respuesta !== ''
      return deSoporte ? { texto, soporte: true, respuesta: data.respuesta } : { texto }
    }
    if (data?.ok === false && data.motivo === 'rechazo') return { motivo: 'rechazo' }
    return fallo
  }
  if (error.name !== 'FunctionsHttpError' || error.context?.status !== 429) return fallo
  const cuerpo = await Promise.resolve().then(() => error.context.json()).catch(() => null)
  if (!MOTIVOS_TOPE.includes(cuerpo?.motivo)) return fallo
  return { motivo: cuerpo.motivo === 'ritmo' ? 'ritmo' : 'tope' }
}

/** El que responde del canal: `(mensaje, { historial, primera }) → Promise<…>`. */
export function crearResponderMia(cliente) {
  return async (mensaje, { historial = [], primera = true } = {}) => {
    let r
    try {
      r = await cliente.functions.invoke('mia', {
        method: 'POST',
        headers: { [CABECERA_TOPE]: String(TOPE_MIA_MS) },
        body: { mensaje, historial, primera },
      })
    } catch {
      return fallo
    }
    const traducida = await traducirMia(r)
    // Sin el texto del jugador ni el de Mia: solo el motivo (§7.1).
    if (traducida.motivo) console.warn('ASI-1: mia →', traducida.motivo)
    return traducida
  }
}

/**
 * SOP-1 · el envío del ticket: `({ respuesta, pantalla, mensaje, version }) → Promise<boolean>`.
 * Cierto solo si el servidor dice que está guardado (también si ya lo estaba). Nunca lanza ni
 * reintenta.
 */
export function crearEnviarTicket(cliente) {
  return async function enviarTicket({ respuesta, pantalla, mensaje, version }) {
    let r
    try {
      r = await cliente.functions.invoke('mia', {
        method: 'POST',
        headers: { [CABECERA_TOPE]: String(TOPE_TICKET_MS) },
        body: { accion: 'ticket', respuesta, pantalla, mensaje, version },
      })
    } catch {
      r = null
    }
    if (!r?.error && r?.data?.ok === true) return true
    // El motivo del servidor o el estado; nunca el mensaje del jugador.
    console.warn('SOP-1: ticket →', r?.data?.motivo ?? r?.error?.context?.status ?? 'red')
    return false
  }
}
