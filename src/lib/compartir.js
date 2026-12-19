// ── GEN-1 · Compartir un texto con su enlace ────────────────────────────────
// Rector: AJILEI_GEN-1_Lamina_v1.0.md §3.1; Fase 0 B3.5. Puro y sin React.
//
// UNA salida con tres puertas, en este orden:
//   1. `navigator.share` (la hoja del sistema: WhatsApp, Telegram, SMS… lo que tenga el
//      teléfono). Si el jugador la cierra sin elegir (`AbortError`) eso es una respuesta,
//      no un fallo: no se abre nada más, y se devuelve 'cancelado' (no se envió nada: GEN-1
//      no lo mide como `invitacion_enviada`).
//   2. Sin `share` (o si falla por otra cosa): `https://wa.me/?text=` con el texto y el enlace
//      codificados, en una pestaña nueva. Es la salida del escritorio.
//   3. Si el navegador no deja abrir la pestaña: copiar texto y enlace (`copiarTexto`).
//
// Devuelve por dónde salió —'share' | 'wa' | 'copiar'—, 'cancelado' si el jugador cerró la hoja
// del sistema, o `null` si no pudo ninguna. Quien
// llama decide qué decir («Enlace copiado»). Nunca lanza. Lo reutilizan la hoja «Tu enlace»
// (1b), «Te reto» (1d) y «Presume tu victoria» (1d).
import { copiarTexto } from './copiarTexto'

/** El mensaje completo: el texto y, si no lo lleva ya dentro, el enlace al final. */
export function mensajeConEnlace(texto, url) {
  const t = String(texto ?? '').trim()
  const u = String(url ?? '').trim()
  if (!u || t.includes(u)) return t
  return t ? `${t} ${u}` : u
}

/** La dirección de `wa.me` con el mensaje codificado. */
export function enlaceWhatsApp(texto, url) {
  return `https://wa.me/?text=${encodeURIComponent(mensajeConEnlace(texto, url))}`
}

/**
 * @param {{ texto: string, url: string }} contenido
 * @param {{ nav?: object, abrir?: Function, copiar?: Function }} [entorno] para las pruebas
 * @returns {Promise<'share'|'wa'|'copiar'|'cancelado'|null>}
 */
export async function compartir({ texto, url }, entorno = {}) {
  const nav = entorno.nav !== undefined ? entorno.nav : globalThis.navigator
  const abrir = entorno.abrir ?? ((u) => globalThis.open?.(u, '_blank', 'noopener,noreferrer'))
  const copiar = entorno.copiar ?? copiarTexto
  if (typeof nav?.share === 'function') {
    try {
      // `text` lleva ya el enlace: WhatsApp en Android ignora `url` si viene aparte.
      await nav.share({ text: mensajeConEnlace(texto, url) })
      return 'share'
    } catch (e) {
      if (e?.name === 'AbortError') return 'cancelado'
      // Otro fallo (sin gesto del usuario, sin permiso): a la siguiente puerta.
    }
  }
  try {
    // `noopener` hace que `open` devuelva `null` aunque abra: lo que cuenta es que no lance.
    // Un bloqueador que lo impide lanza o no hace nada; por eso la copia va como respaldo
    // solo cuando `open` no existe o lanza.
    if (typeof abrir === 'function') {
      abrir(enlaceWhatsApp(texto, url))
      return 'wa'
    }
  } catch { /* bloqueado: a copiar */ }
  try {
    return (await copiar(mensajeConEnlace(texto, url))) ? 'copiar' : null
  } catch { return null }
}
