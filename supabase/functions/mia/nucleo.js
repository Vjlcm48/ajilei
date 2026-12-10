// ── ASI-1 · La función `mia`: el recorrido ──────────────────────────────────
// Ficha AJILEI_ASI-1_Fase1_Codigo_v1.0.md §3 (K-2 a K-6); diseño: informe de la Fase 0, §6
// B5. `index.ts` lee el entorno y crea los clientes; todo lo demás vive aquí, con sus
// dependencias inyectadas, para probarlo en vitest sin Deno, sin Supabase y sin Claude
// (`scripts/testFuncionMia.test.js`). El patrón es el de `partida/nucleo.js`.
//
// cliente → token (uid del JWT) → cuerpo → nombre (de `profiles`, nunca del cliente) →
// `mia_contar` (los candados, ANTES de llamar) → Claude → { ok, texto }
//
// RESPUESTAS (todas JSON, con `ahora`):
//   200 { ok: true, texto }                 · la respuesta de Mia
//   200 { ok: false, motivo: 'rechazo' }    · el modelo se negó (`stop_reason: 'refusal'`); cuenta
//   400 { motivo: 'cuerpo' | 'largo' }      · cuerpo mal formado, o más de 300 caracteres
//   401 { motivo: 'sin_sesion' }            · sin token o token que no vale
//   403 { motivo: 'sin_perfil' }            · cuenta sin perfil (antes del Bautizo)
//   405 { motivo: 'metodo' }
//   429 { motivo: 'ritmo' | 'tope_dia' | 'techo' } · un candado; el cliente pinta el texto fijo
//   503 { motivo: 'mia_no_disponible' }     · Claude no contestó; el mensaje se devuelve (D-12)
//   500 { motivo: 'servidor' }              · lo demás (falta la clave o el corpus, la base…)
//
// EL REGISTRO lleva el prefijo del uid, los códigos y `usage`. NUNCA el texto del jugador
// ni el de Mia (normativo §7.1), ni la clave.

// ── Lo que se ajusta en el STOP-A (K-4) ─────────────────────────────────────
export const MODELO = 'claude-haiku-5-5'
/** El tope duro de la respuesta, solo como red: la brevedad la gobierna el corpus (A.1.1).
 *  El Ajuste A-2 (J-7) lo bajó a 300, pero las pruebas del STOP-A dieron salidas de hasta 332
 *  y una respuesta cortada se entregaría como completa: Victor lo devolvió a 400 (ÁMBAR 1). */
export const MAX_TOKENS = 400
/** Haiku 5.5 piensa por defecto, y el pensamiento factura como salida y gasta `max_tokens`.
 *  Para 2–3 frases: apagado, con `effort` bajo (lo admite hasta `high`). */
export const PENSAMIENTO = Object.freeze({ type: 'disabled' })
export const ESFUERZO = 'low'
/** Por intento. Con un reintento, unos 21 s en el peor caso: por debajo del tope del cliente. */
export const TOPE_CLAUDE_MS = 10_000
export const REINTENTOS_CLAUDE = 1

// ── Los candados del cuerpo (K-3; el resto, en `mia_contar`) ────────────────
/** El largo del mensaje, en unidades de JS (`.length`): las mismas que cuenta el cliente. */
export const LARGO_MENSAJE = 300
/** Lo más que se acepta de un turno de Mia en el historial (≈ 400 unidades de modelo). */
export const LARGO_TURNO_MIA = 1500
/** Los últimos turnos que se reenvían. */
export const TURNOS = 10
/** Antes de filtrar, no se mira más allá de esto: un historial enorme no cuesta CPU. */
const HISTORIAL_CRUDO = 50

export const MOTIVOS_TOPE = Object.freeze(['ritmo', 'tope_dia', 'techo'])

const err = (e) => String(e?.message ?? e).slice(0, 400)

// ── CORS ────────────────────────────────────────────────────────────────────
// La lista de `eliminar_cuenta` (D-13): ajilei.io, localhost, la red de casa (el S25
// contra `vite preview`) y los túneles. CORS no es la cerradura: sin el JWT no hay Mia.
const ORIGENES = new Set(['https://ajilei.io', 'https://www.ajilei.io'])
const ORIGENES_DESARROLLO = [
  /^http:\/\/localhost(:\d+)?$/,
  /^http:\/\/127\.0\.0\.1(:\d+)?$/,
  /^http:\/\/192\.168\.\d{1,3}\.\d{1,3}(:\d+)?$/,
  /^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/,
]

export function cabecerasCors(origen) {
  const base = { Vary: 'Origin' }
  if (!origen || !(ORIGENES.has(origen) || ORIGENES_DESARROLLO.some((r) => r.test(origen)))) return base
  return {
    ...base,
    'Access-Control-Allow-Origin': origen,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Max-Age': '600',
  }
}

// ── El token ────────────────────────────────────────────────────────────────
// El de `partida/nucleo.js` (`crearVerificador`), copiado y no importado: importarlo
// traería el árbitro entero al paquete de `mia`. En local contra `SUPABASE_JWKS`, solo
// firmas asimétricas, `aud=authenticated`, rol `authenticated`; el uid sale de `sub`.
export const ALGORITMOS_TOKEN = Object.freeze(['ES256', 'RS256', 'EdDSA'])

export function crearVerificador({ jwks, createLocalJWKSet, jwtVerify }) {
  let llaves = null
  const cargar = () => {
    if (llaves) return llaves
    if (!jwks) throw new Error('falta SUPABASE_JWKS')
    const crudo = JSON.parse(jwks)
    const lista = Array.isArray(crudo) ? crudo : crudo?.keys
    if (!Array.isArray(lista) || lista.length === 0) throw new Error('SUPABASE_JWKS no trae llaves')
    llaves = createLocalJWKSet({ keys: lista })
    return llaves
  }
  return async (token) => {
    const conjunto = cargar()
    try {
      const { payload } = await jwtVerify(token, conjunto, {
        algorithms: [...ALGORITMOS_TOKEN],
        audience: 'authenticated',
        requiredClaims: ['sub', 'exp'],
      })
      return payload.role === 'authenticated' ? payload.sub : null
    } catch {
      return null
    }
  }
}

// ── El cuerpo ───────────────────────────────────────────────────────────────
/**
 * `{ mensaje, historial?, primera? }`. `historial` son los turnos ANTERIORES al mensaje,
 * `{ de: 'yo' | 'mia', texto }`, tal como los guarda `miaCanal` (sin los textos fijos). Lo
 * que no tiene esa forma se descarta sin rechazar; cada turno se corta a su tope, para que
 * nadie cuele un corpus entero por el historial. `primera` falta → no hay turno de Mia.
 * @returns {{ ok: true, mensaje: string, historial: {de: string, texto: string}[], primera: boolean }
 *         | { ok: false, motivo: 'cuerpo' | 'largo' }}
 */
export function validarCuerpo(cuerpo) {
  if (!cuerpo || typeof cuerpo !== 'object' || Array.isArray(cuerpo)) return { ok: false, motivo: 'cuerpo' }
  if (typeof cuerpo.mensaje !== 'string') return { ok: false, motivo: 'cuerpo' }
  const mensaje = cuerpo.mensaje.trim()
  if (!mensaje) return { ok: false, motivo: 'cuerpo' }
  if (mensaje.length > LARGO_MENSAJE) return { ok: false, motivo: 'largo' }
  if (cuerpo.historial != null && !Array.isArray(cuerpo.historial)) return { ok: false, motivo: 'cuerpo' }

  const historial = (cuerpo.historial ?? []).slice(-HISTORIAL_CRUDO)
    .filter((t) => t && (t.de === 'yo' || t.de === 'mia') && typeof t.texto === 'string' && t.texto.trim())
    .map((t) => ({ de: t.de, texto: t.texto.trim().slice(0, t.de === 'yo' ? LARGO_MENSAJE : LARGO_TURNO_MIA) }))
    .slice(-TURNOS)
  const primera = typeof cuerpo.primera === 'boolean' ? cuerpo.primera : !historial.some((t) => t.de === 'mia')
  return { ok: true, mensaje, historial, primera }
}

// ── La petición a Claude ────────────────────────────────────────────────────
/** La línea que pone la app (corpus A.1.11). El nombre sale de `profiles`, nunca del cuerpo.
 *  Ajuste A-2 (J-1): la app ya pintó el saludo del banco (D-10), así que la marca de la
 *  primera respuesta le dice al modelo que no salude ni se presente. */
export const MARCA_PRIMERA = 'primera respuesta: la app ya lo saludó; no saludes ni te presentes, empieza por la respuesta'
export const contexto = (nombre, primera) =>
  `<contexto>jugador: ${nombre}${primera ? ` · ${MARCA_PRIMERA}` : ''}</contexto>`

/**
 * El historial como turnos de la API: empieza por el jugador (los de Mia de delante se
 * quitan), los seguidos del mismo lado se juntan, y el mensaje va al final con la línea de
 * contexto delante. Nunca termina en Mia: Haiku 5.5 no admite un turno suyo al final.
 */
export function armarMensajes({ historial, mensaje, nombre, primera }) {
  const turnos = []
  for (const t of historial) {
    const role = t.de === 'yo' ? 'user' : 'assistant'
    if (!turnos.length && role === 'assistant') continue
    const ultimo = turnos[turnos.length - 1]
    if (ultimo?.role === role) ultimo.content += `\n\n${t.texto}`
    else turnos.push({ role, content: t.texto })
  }
  const final = [{ type: 'text', text: contexto(nombre, primera) }, { type: 'text', text: mensaje }]
  const ultimo = turnos[turnos.length - 1]
  if (ultimo?.role === 'user') {
    turnos[turnos.length - 1] = { role: 'user', content: [{ type: 'text', text: ultimo.content }, ...final] }
  } else {
    turnos.push({ role: 'user', content: final })
  }
  return turnos
}

/**
 * `system` es SOLO el corpus, byte-estable y marcado para la caché (K-1, B5): nada variable
 * (ni fecha, ni nombre, ni pantalla), o cada jugador rompería la caché de los demás.
 */
export function armarPeticion({ corpus, mensajes }) {
  return {
    model: MODELO,
    max_tokens: MAX_TOKENS,
    system: [{ type: 'text', text: corpus, cache_control: { type: 'ephemeral' } }],
    messages: mensajes,
    thinking: PENSAMIENTO,
    output_config: { effort: ESFUERZO },
  }
}

/** El texto de la respuesta, por tipo de bloque (no por posición). */
export function textoDe(respuesta) {
  const bloques = Array.isArray(respuesta?.content) ? respuesta.content : []
  return bloques.filter((b) => b?.type === 'text' && typeof b.text === 'string').map((b) => b.text).join('').trim()
}

/** `usage` para el registro: solo números. */
export function resumenUso(u) {
  const n = (x) => (Number.isFinite(x) ? x : 0)
  return `in=${n(u?.input_tokens)} cw=${n(u?.cache_creation_input_tokens)} cr=${n(u?.cache_read_input_tokens)} out=${n(u?.output_tokens)}`
}

// ── El manejador ────────────────────────────────────────────────────────────
const tokenDe = (req) => {
  const cab = req.headers.get('Authorization') ?? ''
  return cab.startsWith('Bearer ') ? cab.slice(7).trim() : ''
}

const cuerpoDe = (req) => req.json().catch(() => null)

/**
 * @param {{
 *   verificarToken: (token: string) => Promise<string|null>,
 *   leerNombre: (uid: string) => Promise<string|null>,
 *   contar: (uid: string) => Promise<string>,
 *   devolver: (uid: string) => Promise<unknown>,
 *   preguntar: (peticion: object) => Promise<{ content: object[], stop_reason: string, usage?: object }>,
 *   corpus: () => string|null,
 *   hayClave: () => boolean,
 *   registrar?: Function, anotar?: Function, ahora?: () => number,
 * }} partes
 */
export function crearManejador(partes) {
  const deps = { registrar: console.error, anotar: console.log, ahora: () => Date.now(), ...partes }

  return async (req) => {
    const cors = cabecerasCors(req.headers.get('Origin'))
    const responder = (status, cuerpo) => new Response(JSON.stringify({ ...cuerpo, ahora: deps.ahora() }), {
      status,
      headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8' },
    })
    const no = (status, motivo) => responder(status, { ok: false, motivo })

    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors })
    if (req.method !== 'POST') return no(405, 'metodo')

    let quien = '········'
    try {
      // ── 1 · el uid, del token ─────────────────────────────────────────────
      const token = tokenDe(req)
      const uid = token ? await deps.verificarToken(token) : null
      if (!uid) return no(401, 'sin_sesion')
      quien = uid.slice(0, 8)

      // ── 2 · el cuerpo ─────────────────────────────────────────────────────
      const v = validarCuerpo(await cuerpoDe(req))
      if (!v.ok) return no(400, v.motivo)

      // ── 3 · lo que la función necesita para hablar ────────────────────────
      const corpus = deps.corpus()
      if (!corpus || !deps.hayClave()) {
        deps.registrar(`ASI-1 mia: ${quien}… sin servicio · corpus=${!!corpus} · clave=${deps.hayClave()}`)
        return no(500, 'servidor')
      }

      // ── 4 · el nombre, del servidor ───────────────────────────────────────
      const nombre = await deps.leerNombre(uid)
      if (!nombre) return no(403, 'sin_perfil')

      // ── 5 · los candados, antes de llamar ─────────────────────────────────
      const candado = await deps.contar(uid)
      if (candado === 'sin_perfil') return no(403, 'sin_perfil')
      if (MOTIVOS_TOPE.includes(candado)) {
        deps.anotar(`ASI-1 mia: ${quien}… ${candado}`)
        return no(429, candado)
      }
      if (candado !== 'ok') throw new Error(`mia_contar devolvió ${String(candado).slice(0, 20)}`)

      // ── 6 · Claude ────────────────────────────────────────────────────────
      const peticion = armarPeticion({ corpus, mensajes: armarMensajes({ ...v, nombre }) })
      let respuesta
      try {
        respuesta = await deps.preguntar(peticion)
      } catch (e) {
        await devolverSinRomper(deps, uid, quien)
        deps.registrar(`ASI-1 mia: ${quien}… Claude no contestó · ${e?.status ?? e?.name ?? '?'} —`, err(e))
        return no(503, 'mia_no_disponible')
      }

      // ── 7 · la respuesta ──────────────────────────────────────────────────
      const uso = resumenUso(respuesta?.usage)
      if (respuesta?.stop_reason === 'refusal') {
        deps.anotar(`ASI-1 mia: ${quien}… rechazo · ${respuesta?.stop_details?.category ?? '-'} · ${uso}`)
        return no(200, 'rechazo')
      }
      const texto = textoDe(respuesta)
      if (!texto) {
        await devolverSinRomper(deps, uid, quien)
        deps.registrar(`ASI-1 mia: ${quien}… respuesta sin texto · stop=${respuesta?.stop_reason ?? '?'} · ${uso}`)
        return no(503, 'mia_no_disponible')
      }
      deps.anotar(`ASI-1 mia: ${quien}… ok · stop=${respuesta.stop_reason} · ${uso}`)
      return responder(200, { ok: true, texto })
    } catch (e) {
      deps.registrar(`ASI-1 mia: ${quien}… error inesperado —`, err(e))
      return no(500, 'servidor')
    }
  }
}

// La devolución no puede tumbar la respuesta del fallo: si también falla, queda en el registro.
async function devolverSinRomper(deps, uid, quien) {
  try {
    await deps.devolver(uid)
  } catch (e) {
    deps.registrar(`ASI-1 mia: ${quien}… no se pudo devolver el mensaje —`, err(e))
  }
}
