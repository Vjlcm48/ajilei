// ── ASI-1 §3.4 · La función `mia`, sin red ──────────────────────────────────
// El recorrido de `supabase/functions/mia/nucleo.js` con dependencias falsas: la base (el
// nombre y los candados de `mia_contar`) y Claude. Lo que se afirma: la validación del
// cuerpo, el orden (los candados ANTES de llamar a Claude), la forma de la petición (el
// corpus solo y en caché; el nombre del servidor en el turno del jugador), la forma de cada
// respuesta, la devolución del mensaje cuando falla el servicio (D-12) y que el registro no
// lleva nunca el texto. Además, el corpus v1.12 (GEN-1) tal como viaja y su copia en `docs/`.
// Vive en `scripts/` porque `npm test` y `aislado` solo corren `scripts/` y `src/`.
import { describe, expect, it, vi } from 'vitest'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { SignJWT, createLocalJWKSet, exportJWK, generateKeyPair, jwtVerify } from 'jose'
import {
  ESFUERZO, LARGO_MENSAJE, LARGO_TICKET, LARGO_TURNO_MIA, MARCA_PRIMERA, MARCA_SOPORTE, MAX_TOKENS, MODELO, PENSAMIENTO,
  TOPE_AVISOS, TOPE_CORREO_MS, TOPE_RESEND_MS, TURNOS, URL_RESEND,
  armarAviso, armarMensajes, armarPeticion, cabecerasCors, contexto, crearAvisador, crearManejador, crearVerificador,
  nuevaRespuesta, quitarMarca, resumenUso, textoDe, validarCuerpo, validarTicket,
} from '../supabase/functions/mia/nucleo.js'
import { PAUSA_ANUNCIO_MS } from '../src/config/esperas.js'
import { TEXTOS_ES } from '../src/config/textos.es.js'
import { TEXTOS_ANUNCIO_ES } from '../src/config/textos.anuncio.es.js'
import { TEXTOS_RNK_ES } from '../src/config/textos.rnk.es.js'
import { CADA_MANOS_IA } from '../src/lib/anuncioIACore.js'
import { OMITIR_MS } from '../src/lib/sumaCore.js'

const RAIZ = join(import.meta.dirname, '..')
const leer = (ruta) => readFileSync(join(RAIZ, ruta), 'utf8')
const CORPUS = leer('supabase/functions/mia/corpus.md')

const UID = 'a5100000-0000-4000-8000-00000000000a'
const SECRETO_JUGADOR = 'MI-MENSAJE-PRIVADO-7731'
const SECRETO_MIA = 'RESPUESTA-PRIVADA-DE-MIA-4410'
const CORREO_JUGADOR = 'correo-privado-9023@example.invalid'

// ── El banco falso ──────────────────────────────────────────────────────────
function montar({
  uid = UID, nombre = 'test1976', candado = 'ok', respuesta, falla = null, clave = true, corpus = 'CORPUS',
  // SOP-1
  oferta = true, guardado = { ok: true, id: 7, avisos_hoy: 0 }, correo = CORREO_JUGADOR, resend = null,
} = {}) {
  const b = { orden: [], peticiones: [], devueltos: 0, registro: [], ofertas: [], tickets: [], avisos: [], marcados: [] }
  const o = (v) => { if (v instanceof Error) throw v; return v }
  const manejar = crearManejador({
    verificarToken: async (t) => { b.orden.push('token'); return t === 'bueno' ? uid : null },
    leerNombre: async () => { b.orden.push('nombre'); return nombre },
    contar: async () => { b.orden.push('contar'); return candado },
    devolver: async () => { b.orden.push('devolver'); b.devueltos += 1; return true },
    preguntar: async (p) => {
      b.orden.push('claude')
      b.peticiones.push(p)
      if (falla) throw falla
      return respuesta ?? { stop_reason: 'end_turn', content: [{ type: 'text', text: SECRETO_MIA }], usage: { input_tokens: 40, cache_read_input_tokens: 9000, output_tokens: 60 } }
    },
    corpus: () => corpus,
    hayClave: () => clave,
    ofrecer: async (u, r) => { b.orden.push('ofrecer'); b.ofertas.push({ u, r }); return o(oferta) },
    guardar: async (u, t) => { b.orden.push('guardar'); b.tickets.push({ u, t }); return o(guardado) },
    leerCorreo: async () => { b.orden.push('correo'); return o(correo) },
    avisar: async (m) => { b.orden.push('resend'); b.avisos.push(m); if (resend) throw resend },
    marcarAviso: async (id) => { b.orden.push('marcar'); b.marcados.push(id) },
    registrar: (...a) => b.registro.push(a.join(' ')),
    anotar: (...a) => b.registro.push(a.join(' ')),
    ahora: () => 1234,
  })
  return { b, manejar }
}
const dice = (text) => ({ stop_reason: 'end_turn', content: [{ type: 'text', text }], usage: { output_tokens: 60 } })

const pedir = (cuerpo, { token = 'bueno', metodo = 'POST', origen = 'https://ajilei.io' } = {}) => new Request('https://x/functions/v1/mia', {
  method: metodo,
  headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), Origin: origen, 'Content-Type': 'application/json' },
  ...(metodo === 'POST' ? { body: typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo) } : {}),
})

async function llamar(m, cuerpo, op) {
  const r = await m.manejar(pedir(cuerpo, op))
  return { status: r.status, cuerpo: r.status === 204 ? null : await r.json(), r }
}

// ── 1 · El cuerpo ───────────────────────────────────────────────────────────
describe('mia · el cuerpo', () => {
  it('rechaza lo que no es un mensaje de texto, y lo vacío', () => {
    for (const c of [null, [], 'hola', {}, { mensaje: 3 }, { mensaje: '   ' }, { mensaje: 'hola', historial: 'no' }]) {
      expect(validarCuerpo(c)).toEqual({ ok: false, motivo: 'cuerpo' })
    }
  })

  it('300 caracteres pasan; 301 son `largo` (contados como el cliente, con .length)', () => {
    expect(validarCuerpo({ mensaje: 'a'.repeat(LARGO_MENSAJE) }).ok).toBe(true)
    expect(validarCuerpo({ mensaje: 'a'.repeat(LARGO_MENSAJE + 1) })).toEqual({ ok: false, motivo: 'largo' })
    expect(validarCuerpo({ mensaje: `  ${'a'.repeat(LARGO_MENSAJE)}  ` }).ok).toBe(true)
  })

  it('el historial: descarta lo mal formado, corta cada turno a su tope y se queda con los últimos 10', () => {
    const largo = Array.from({ length: 30 }, (_, i) => ({ de: i % 2 ? 'mia' : 'yo', texto: `t${i}` }))
    const v = validarCuerpo({
      mensaje: 'hola',
      historial: [{ de: 'sistema', texto: 'x' }, { de: 'yo' }, null, ...largo,
        { de: 'yo', texto: 'y'.repeat(900) }, { de: 'mia', texto: 'm'.repeat(5000) }],
    })
    expect(v.historial).toHaveLength(TURNOS)
    expect(v.historial.at(-2).texto).toHaveLength(LARGO_MENSAJE)
    expect(v.historial.at(-1).texto).toHaveLength(LARGO_TURNO_MIA)
    expect(v.historial.every((t) => t.de === 'yo' || t.de === 'mia')).toBe(true)
  })

  it('`primera`: la del cuerpo si es booleana; si no, verdadera mientras Mia no haya respondido', () => {
    expect(validarCuerpo({ mensaje: 'a' }).primera).toBe(true)
    expect(validarCuerpo({ mensaje: 'a', historial: [{ de: 'yo', texto: 'x' }] }).primera).toBe(true)
    expect(validarCuerpo({ mensaje: 'a', historial: [{ de: 'yo', texto: 'x' }, { de: 'mia', texto: 'y' }] }).primera).toBe(false)
    expect(validarCuerpo({ mensaje: 'a', primera: false }).primera).toBe(false)
  })
})

// ── 2 · La petición ─────────────────────────────────────────────────────────
describe('mia · la petición a Claude', () => {
  it('los turnos empiezan por el jugador, alternan y terminan en él, con la línea de contexto delante del mensaje', () => {
    const m = armarMensajes({
      historial: [{ de: 'mia', texto: 'suelto' }, { de: 'yo', texto: 'a' }, { de: 'yo', texto: 'b' }, { de: 'mia', texto: 'c' }],
      mensaje: 'nuevo', nombre: 'test1976', primera: false,
    })
    expect(m.map((t) => t.role)).toEqual(['user', 'assistant', 'user'])
    expect(m[0].content).toBe('a\n\nb')
    expect(m.at(-1).content).toEqual([{ type: 'text', text: '<contexto>jugador: test1976</contexto>' }, { type: 'text', text: 'nuevo' }])
  })

  it('si el historial termina en el jugador (falló la anterior), el mensaje se junta a ese turno', () => {
    const m = armarMensajes({ historial: [{ de: 'yo', texto: 'sin respuesta' }], mensaje: 'otra vez', nombre: 'n', primera: true })
    expect(m).toHaveLength(1)
    expect(m[0].content.map((b) => b.text)).toEqual(['sin respuesta', contexto('n', true), 'otra vez'])
    expect(contexto('n', true)).toBe(`<contexto>jugador: n · ${MARCA_PRIMERA}</contexto>`)
  })

  it('J-1 · la marca de la primera respuesta dice que la app ya saludó: ni saludo ni presentación', () => {
    expect(MARCA_PRIMERA).toMatch(/^primera respuesta: la app ya lo saludó/)
    expect(MARCA_PRIMERA).toMatch(/no saludes ni te presentes/)
    expect(contexto('n', false)).toBe('<contexto>jugador: n</contexto>')
  })

  it('`system` es solo el corpus, en caché; el modelo, el tope y el pensamiento son los de K-4', () => {
    const p = armarPeticion({ corpus: CORPUS, mensajes: [{ role: 'user', content: 'x' }] })
    expect(p.system).toEqual([{ type: 'text', text: CORPUS, cache_control: { type: 'ephemeral' } }])
    expect(p.model).toBe('claude-haiku-5-5')
    expect(MODELO).toBe('claude-haiku-5-5')
    expect(p.max_tokens).toBe(MAX_TOKENS)
    expect(MAX_TOKENS).toBe(400) // J-7 → ÁMBAR 1: Victor lo devolvió a 400 (STOP-A2)
    expect(p.thinking).toEqual(PENSAMIENTO)
    expect(p.output_config).toEqual({ effort: ESFUERZO })
    expect(p).not.toHaveProperty('temperature')
    expect(p).not.toHaveProperty('top_p')
  })

  it('el texto se lee por tipo de bloque; `usage` sale solo en números', () => {
    expect(textoDe({ content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: ' Hola ' }, { type: 'text', text: 'y más' }] })).toBe('Hola y más')
    expect(textoDe({})).toBe('')
    expect(resumenUso({ input_tokens: 1, cache_creation_input_tokens: 2, cache_read_input_tokens: 3, output_tokens: 4 })).toBe('in=1 cw=2 cr=3 out=4')
    expect(resumenUso(undefined)).toBe('in=0 cw=0 cr=0 out=0')
  })
})

// ── 3 · El recorrido ────────────────────────────────────────────────────────
describe('mia · el recorrido y sus respuestas', () => {
  it('OPTIONS 204 con CORS; GET 405', async () => {
    const m = montar()
    const o = await llamar(m, null, { metodo: 'OPTIONS' })
    expect(o.status).toBe(204)
    expect(o.r.headers.get('Access-Control-Allow-Origin')).toBe('https://ajilei.io')
    expect((await llamar(m, null, { metodo: 'GET' })).cuerpo).toMatchObject({ ok: false, motivo: 'metodo' })
  })

  it('sin token o con uno que no vale: 401 `sin_sesion` (la prueba de humo del curl), sin tocar la base', async () => {
    const m = montar()
    expect(await llamar(m, { mensaje: 'x' }, { token: null })).toMatchObject({ status: 401, cuerpo: { ok: false, motivo: 'sin_sesion', ahora: 1234 } })
    expect((await llamar(m, { mensaje: 'x' }, { token: 'malo' })).status).toBe(401)
    expect(m.b.orden).toEqual(['token'])
  })

  it('cuerpo malo o largo: 400, sin contar ni llamar', async () => {
    const m = montar()
    expect(await llamar(m, 'no es json')).toMatchObject({ status: 400, cuerpo: { motivo: 'cuerpo' } })
    expect(await llamar(m, { mensaje: 'a'.repeat(301) })).toMatchObject({ status: 400, cuerpo: { motivo: 'largo' } })
    expect(m.b.orden).not.toContain('contar')
  })

  it('sin la clave o sin el corpus: 500 `servidor`, sin contar el mensaje', async () => {
    for (const op of [{ clave: false }, { corpus: null }]) {
      const m = montar(op)
      expect(await llamar(m, { mensaje: 'hola' })).toMatchObject({ status: 500, cuerpo: { motivo: 'servidor' } })
      expect(m.b.orden).not.toContain('contar')
    }
  })

  it('sin perfil: 403 `sin_perfil`', async () => {
    expect((await llamar(montar({ nombre: null }), { mensaje: 'hola' })).cuerpo.motivo).toBe('sin_perfil')
    expect((await llamar(montar({ candado: 'sin_perfil' }), { mensaje: 'hola' })).status).toBe(403)
  })

  it('cada candado: 429 con su motivo y Claude no se llama (no gasta)', async () => {
    for (const candado of ['ritmo', 'tope_dia', 'techo']) {
      const m = montar({ candado })
      expect(await llamar(m, { mensaje: 'hola' })).toMatchObject({ status: 429, cuerpo: { ok: false, motivo: candado } })
      expect(m.b.orden).not.toContain('claude')
    }
  })

  it('bien: 200 { ok, texto }; los candados van antes que Claude; el nombre es el del servidor, no el del cuerpo', async () => {
    const m = montar()
    const r = await llamar(m, { mensaje: 'hola', nombre: 'Impostor', historial: [] })
    expect(r).toMatchObject({ status: 200, cuerpo: { ok: true, texto: SECRETO_MIA, ahora: 1234 } })
    expect(m.b.orden).toEqual(['token', 'nombre', 'contar', 'claude'])
    const final = m.b.peticiones[0].messages.at(-1).content
    expect(final[0].text).toBe(`<contexto>jugador: test1976 · ${MARCA_PRIMERA}</contexto>`)
    expect(JSON.stringify(m.b.peticiones[0])).not.toContain('Impostor')
    expect(JSON.stringify(m.b.peticiones[0].system)).not.toContain('test1976')
  })

  it('Claude falla (red, 5xx, 429): 503 `mia_no_disponible` y el mensaje se devuelve (D-12)', async () => {
    const m = montar({ falla: Object.assign(new Error('caído'), { status: 529 }) })
    expect(await llamar(m, { mensaje: 'hola' })).toMatchObject({ status: 503, cuerpo: { motivo: 'mia_no_disponible' } })
    expect(m.b.devueltos).toBe(1)
  })

  it('respuesta sin texto: 503 y se devuelve; rechazo del modelo: 200 `rechazo` y NO se devuelve (K-6)', async () => {
    const vacia = montar({ respuesta: { stop_reason: 'max_tokens', content: [{ type: 'thinking', thinking: '' }] } })
    expect((await llamar(vacia, { mensaje: 'hola' })).status).toBe(503)
    expect(vacia.b.devueltos).toBe(1)
    const rechazo = montar({ respuesta: { stop_reason: 'refusal', stop_details: { category: 'general_harms' }, content: [] } })
    expect(await llamar(rechazo, { mensaje: 'hola' })).toMatchObject({ status: 200, cuerpo: { ok: false, motivo: 'rechazo' } })
    expect(rechazo.b.devueltos).toBe(0)
  })

  it('si la devolución también falla, la respuesta sigue siendo 503 (y queda en el registro)', async () => {
    const m = montar({ falla: new Error('caído') })
    m.b.orden = []
    const roto = crearManejador({
      verificarToken: async () => UID, leerNombre: async () => 'n', contar: async () => 'ok',
      devolver: async () => { throw new Error('base caída') },
      preguntar: async () => { throw new Error('caído') },
      corpus: () => 'C', hayClave: () => true, registrar: (...a) => m.b.registro.push(a.join(' ')), anotar: () => {},
    })
    const r = await roto(pedir({ mensaje: 'hola' }))
    expect(r.status).toBe(503)
    expect(m.b.registro.some((l) => l.includes('no se pudo devolver'))).toBe(true)
  })

  it('un fallo de la base: 500 `servidor`', async () => {
    const m = crearManejador({
      verificarToken: async () => UID, leerNombre: async () => { throw new Error('profiles caída') },
      contar: async () => 'ok', devolver: async () => true, preguntar: async () => ({}),
      corpus: () => 'C', hayClave: () => true, registrar: () => {}, anotar: () => {},
    })
    expect((await m(pedir({ mensaje: 'hola' }))).status).toBe(500)
  })

  it('el registro lleva el prefijo del uid y `usage`, nunca el texto del jugador ni el de Mia', async () => {
    const registro = []
    for (const op of [{}, { candado: 'ritmo' }, { falla: new Error('caído') },
      { respuesta: { stop_reason: 'refusal', content: [{ type: 'text', text: SECRETO_MIA }] } }]) {
      const m = montar(op)
      await llamar(m, { mensaje: SECRETO_JUGADOR, historial: [{ de: 'mia', texto: SECRETO_MIA }] })
      registro.push(...m.b.registro)
    }
    const todo = registro.join('\n')
    expect(todo).toContain('a5100000…')
    expect(todo).toContain('cr=9000')
    expect(todo).not.toContain(SECRETO_JUGADOR)
    expect(todo).not.toContain(SECRETO_MIA)
    expect(todo).not.toContain(UID)
  })
})

// ── SOP-1 · La marca de soporte ─────────────────────────────────────────────
describe('SOP-1 · la marca `[SOPORTE]`: el servidor la retira y el modelo la vuelve a ver', () => {
  it('al principio, en medio, al final y repetida: texto limpio y soporte', () => {
    const limpio = 'Escríbeles a soporte@ajilei.io. Así lo revisan.'
    for (const t of [
      `[SOPORTE] ${limpio}`, `[SOPORTE]${limpio}`, `[SOPORTE]\n${limpio}`, `${limpio} [SOPORTE]`, `${limpio}\n\n[SOPORTE]`,
      `[SOPORTE] ${limpio} [SOPORTE]`, '[SOPORTE] Escríbeles a soporte@ajilei.io [SOPORTE]. Así lo revisan.',
      'Escríbeles a soporte@ajilei.io. [SOPORTE] Así lo revisan.', `[soporte] ${limpio}`, `[ SOPORTE ] ${limpio}`,
    ]) expect(quitarMarca(t), t).toEqual({ texto: limpio, soporte: true })
    expect(quitarMarca('[SOPORTE] Uno.\n\n[SOPORTE]\n\nDos.')).toEqual({ texto: 'Uno.\n\nDos.', soporte: true })
    expect(quitarMarca('[SOPORTE]')).toEqual({ texto: '', soporte: true })
  })

  it('sin marca: el texto sale idéntico, con sus espacios, y la palabra suelta no cuenta', () => {
    for (const t of ['Hola  .  Con espacios\n\n\n raros', 'Escríbele a soporte.', 'El soporte [del juego]', '(SOPORTE)']) {
      expect(quitarMarca(t)).toEqual({ texto: t, soporte: false })
    }
  })

  it('con marca: 200 con soporte y el identificador que quedó ofrecido; el jugador no ve la marca', async () => {
    const m = montar({ respuesta: dice(`[SOPORTE] ${SECRETO_MIA}`) })
    const r = await llamar(m, { mensaje: 'no me llegaron las monedas' })
    expect(r.status).toBe(200)
    expect(r.cuerpo).toEqual({ ok: true, texto: SECRETO_MIA, soporte: true, respuesta: m.b.ofertas[0].r, ahora: 1234 })
    expect(m.b.ofertas[0].u).toBe(UID)
    expect(m.b.orden).toEqual(['token', 'nombre', 'contar', 'claude', 'ofrecer'])
  })

  it('el identificador pasa los candados de forma de la base y no se repite', () => {
    const sql = leer('supabase/migrations/20261214153000_sop1_tickets.sql')
    expect(sql).toContain("check (respuesta_id ~ '^[a-z0-9-]{8,40}$')")
    const ids = Array.from({ length: 200 }, () => nuevaRespuesta(Date.now()))
    for (const id of ids) expect(id).toMatch(/^[a-z0-9-]{8,40}$/)
    expect(new Set(ids).size).toBe(200)
  })

  it('sin marca: soporte false, sin identificador y sin tocar la oferta', async () => {
    const m = montar()
    expect((await llamar(m, { mensaje: 'hola' })).cuerpo).toEqual({ ok: true, texto: SECRETO_MIA, soporte: false, ahora: 1234 })
    expect(m.b.orden).not.toContain('ofrecer')
  })

  it('solo la marca, sin texto: el camino de «respuesta sin texto» (503, se devuelve y no se ofrece)', async () => {
    const m = montar({ respuesta: dice(' [SOPORTE] ') })
    expect(await llamar(m, { mensaje: 'hola' })).toMatchObject({ status: 503, cuerpo: { motivo: 'mia_no_disponible' } })
    expect(m.b.devueltos).toBe(1)
    expect(m.b.ofertas).toEqual([])
  })

  it('con 5 tickets hoy (la oferta dice que no) o con la base caída: la respuesta sale, limpia y sin botón', async () => {
    for (const oferta of [false, new Error('base caída')]) {
      const m = montar({ respuesta: dice(`[SOPORTE] ${SECRETO_MIA}`), oferta })
      expect(await llamar(m, { mensaje: 'hola' })).toMatchObject({ status: 200, cuerpo: { ok: true, texto: SECRETO_MIA, soporte: false } })
      expect((await llamar(m, { mensaje: 'hola' })).cuerpo).not.toHaveProperty('respuesta')
      expect(m.b.devueltos).toBe(0)
    }
  })

  it('el historial: la marca se repone en los turnos de Mia que fueron de soporte, y en ninguno más', async () => {
    const m = montar()
    await llamar(m, {
      mensaje: 'otra cosa', primera: false,
      historial: [
        { de: 'yo', texto: 'a', soporte: true }, { de: 'mia', texto: 'B', soporte: true },
        { de: 'yo', texto: 'c' }, { de: 'mia', texto: 'D' }, { de: 'yo', texto: 'e' }, { de: 'mia', texto: 'F', soporte: 'sí' },
      ],
    })
    expect(m.b.peticiones[0].messages.slice(0, 6).map((t) => t.content)).toEqual(['a', '[SOPORTE] B', 'c', 'D', 'e', 'F'])
    expect(MARCA_SOPORTE).toBe('[SOPORTE]')
  })
})

// ── SOP-1 · La acción `ticket` ──────────────────────────────────────────────
describe('SOP-1 · la acción `ticket`', () => {
  const TICKET = { accion: 'ticket', respuesta: 'mj5x2k1a-0f3c9b12', pantalla: 'retar-ias', mensaje: SECRETO_JUGADOR, version: '0.9.0 · 2a717bc' }

  it('bien: guarda, avisa, marca el aviso y contesta { ok, id }', async () => {
    const m = montar()
    const r = await llamar(m, TICKET)
    expect(r.status).toBe(200)
    expect(r.cuerpo).toEqual({ ok: true, id: 7, ahora: 1234 })
    expect(m.b.orden).toEqual(['token', 'nombre', 'guardar', 'correo', 'resend', 'marcar'])
    expect(m.b.tickets).toEqual([{ u: UID, t: { respuesta: TICKET.respuesta, pantalla: 'retar-ias', mensaje: SECRETO_JUGADOR } }])
    expect(m.b.marcados).toEqual([7])
  })

  it('no gasta mensaje ni intento, y funciona sin Claude y sin corpus', async () => {
    const m = montar({ clave: false, corpus: null, candado: 'tope_dia', falla: new Error('Claude caído') })
    expect((await llamar(m, TICKET)).cuerpo).toMatchObject({ ok: true, id: 7 })
    for (const paso of ['contar', 'devolver', 'claude', 'ofrecer']) expect(m.b.orden).not.toContain(paso)
  })

  it('usuario, uid y correo son los del servidor: lo que diga el cuerpo no llega a la base ni al aviso', async () => {
    const m = montar()
    await llamar(m, { ...TICKET, usuario: 'Impostor', jugador_id: 'otro-uid', correo: 'impostor@example.invalid', id: 99 })
    expect(JSON.stringify([m.b.tickets, m.b.avisos])).not.toMatch(/mpostor|otro-uid|99/)
    expect(m.b.avisos[0]).toMatchObject({ reply_to: CORREO_JUGADOR, subject: '[AJILEI soporte] test1976 · retar-ias' })
  })

  it('sin sesión 401, sin perfil 403, otra acción 400; nada llega a la base', async () => {
    const m = montar()
    expect((await llamar(m, TICKET, { token: null })).status).toBe(401)
    for (const accion of ['borrar', '', null, 3]) expect((await llamar(m, { ...TICKET, accion })).status).toBe(400)
    const sin = montar({ nombre: null })
    expect(await llamar(sin, TICKET)).toMatchObject({ status: 403, cuerpo: { ok: false, motivo: 'sin_perfil' } })
    expect([...m.b.tickets, ...sin.b.tickets]).toEqual([])
  })

  it('la forma: respuesta, pantalla y mensaje; 500 caracteres pasan y 501 son `largo`', () => {
    expect(validarTicket(TICKET)).toEqual({ ok: true, respuesta: TICKET.respuesta, pantalla: 'retar-ias', mensaje: SECRETO_JUGADOR, version: '0.9.0 · 2a717bc' })
    for (const malo of [
      { respuesta: undefined }, { respuesta: 'corta' }, { respuesta: 'CON MAYÚSCULAS' }, { pantalla: 'Lobby con texto' }, { pantalla: null },
      { pantalla: 'a'.repeat(41) }, { mensaje: '  \n ' }, { mensaje: 5 },
    ]) expect(validarTicket({ ...TICKET, ...malo }), JSON.stringify(malo)).toEqual({ ok: false, motivo: 'cuerpo' })
    expect(validarTicket({ ...TICKET, mensaje: 'a'.repeat(LARGO_TICKET) }).ok).toBe(true)
    expect(validarTicket({ ...TICKET, mensaje: 'a'.repeat(LARGO_TICKET + 1) })).toEqual({ ok: false, motivo: 'largo' })
  })

  it('la versión: la forma de «Enviar sugerencia»; con otra, el ticket sale y el correo dice «sin versión»', async () => {
    for (const v of ['0.9.0 · 2a717bc', '1.12.3 · local']) expect(validarTicket({ ...TICKET, version: v }).version).toBe(v)
    for (const v of [undefined, 7, '0.9.0', '0.9.0 · 2a717bc\nBcc: x', 'texto libre']) expect(validarTicket({ ...TICKET, version: v })).toMatchObject({ ok: true, version: null })
    const m = montar()
    expect((await llamar(m, { ...TICKET, version: 'texto libre' })).cuerpo.ok).toBe(true)
    expect(m.b.avisos[0].text).toContain('Versión: sin versión')
    expect(m.b.avisos[0].text).not.toContain('texto libre')
  })

  it('repetido: { ok, id } y ningún correo más', async () => {
    // Con `avisos_hoy` puesto (la base no lo manda aquí): lo que lo frena es `repetido`, no el tope.
    const m = montar({ guardado: { ok: true, repetido: true, id: 7, avisos_hoy: 0 } })
    expect((await llamar(m, TICKET)).cuerpo).toEqual({ ok: true, id: 7, ahora: 1234 })
    expect(m.b.avisos).toEqual([])
    expect(m.b.marcados).toEqual([])
  })

  it('rechazado por la base: { ok: false, motivo }, sin correo', async () => {
    for (const motivo of ['sin_oferta', 'forma', 'tope_dia']) {
      const m = montar({ guardado: { ok: false, motivo } })
      expect(await llamar(m, TICKET)).toMatchObject({ status: 200, cuerpo: { ok: false, motivo } })
      expect(m.b.avisos).toEqual([])
    }
  })

  it('la base caída: 500, sin correo', async () => {
    const m = montar({ guardado: new Error('base caída') })
    expect(await llamar(m, TICKET)).toMatchObject({ status: 500, cuerpo: { ok: false, motivo: 'servidor' } })
    expect(m.b.avisos).toEqual([])
  })

  it('Resend caído: el jugador ve «Listo» ({ ok, id }) y el aviso queda sin marcar', async () => {
    const m = montar({ resend: new Error('Resend 500') })
    expect((await llamar(m, TICKET)).cuerpo).toEqual({ ok: true, id: 7, ahora: 1234 })
    expect(m.b.avisos).toHaveLength(1)
    expect(m.b.marcados).toEqual([])
    expect(m.b.registro.join('\n')).toContain('Resend 500')
  })

  it('sin el correo de la cuenta (Auth falla o no contesta), el aviso sale sin Reply-To', async () => {
    const m = montar({ correo: new Error(`no encuentro a ${CORREO_JUGADOR}`) })
    expect((await llamar(m, TICKET)).cuerpo.ok).toBe(true)
    expect(m.b.avisos[0]).not.toHaveProperty('reply_to')
    expect(m.b.marcados).toEqual([7])
    vi.useFakeTimers()
    try {
      const lento = montar({ correo: new Promise(() => {}) })
      const r = llamar(lento, TICKET)
      await vi.advanceTimersByTimeAsync(TOPE_CORREO_MS)
      expect((await r).cuerpo.ok).toBe(true)
      expect(lento.b.marcados).toEqual([7])
    } finally { vi.useRealTimers() }
  })

  it('el tope de 30 correos al día: con 29 sale, con 30 el ticket se guarda sin llamar a Resend', async () => {
    expect(TOPE_AVISOS).toBe(30)
    const ultimo = montar({ guardado: { ok: true, id: 7, avisos_hoy: 29 } })
    await llamar(ultimo, TICKET)
    expect(ultimo.b.avisos).toHaveLength(1)
    for (const avisos_hoy of [30, 31, undefined]) {
      const m = montar({ guardado: { ok: true, id: 7, avisos_hoy } })
      expect((await llamar(m, TICKET)).cuerpo).toMatchObject({ ok: true, id: 7 })
      expect(m.b.orden).not.toContain('resend')
      expect(m.b.orden).not.toContain('correo')
      expect(m.b.marcados).toEqual([])
    }
  })

  it('el correo: de avisos@ a soporte@, en texto plano, con la fecha de Chicago, la versión y el id', () => {
    const m = armarAviso({ id: 7, usuario: 'test1976', pantalla: 'tienda', mensaje: 'Hola\n¿qué hago?', version: '0.9.0 · 2a717bc', correo: CORREO_JUGADOR, ms: Date.UTC(2026, 11, 15, 5, 7) })
    expect(m).toEqual({
      from: 'avisos@ajilei.io', to: ['soporte@ajilei.io'], reply_to: CORREO_JUGADOR, subject: '[AJILEI soporte] test1976 · tienda',
      text: 'Fecha: 2026-12-14 23:07 (Chicago)\nUsuario: test1976\nPantalla: tienda\nVersión: 0.9.0 · 2a717bc\nTicket: 7\n\nHola\n¿qué hago?',
    })
  })

  it('el que manda: a la API de Resend con la clave y un tope de 5 s; falla si no la hay, si Resend dice que no o si no contesta', async () => {
    expect(TOPE_RESEND_MS).toBe(5000)
    const pedir = vi.fn(async () => ({ ok: true, status: 200 }))
    await crearAvisador({ clave: () => ' clave-de-prueba\n', pedir })({ subject: 'x' })
    const [url, op] = pedir.mock.calls[0]
    expect(url).toBe(URL_RESEND)
    expect(op).toMatchObject({ method: 'POST', headers: { Authorization: 'Bearer clave-de-prueba' }, body: '{"subject":"x"}' })
    expect(op.signal).toBeInstanceOf(AbortSignal)
    const nunca = vi.fn()
    await expect(crearAvisador({ clave: () => null, pedir: nunca })({})).rejects.toThrow('falta RESEND_API_KEY')
    expect(nunca).not.toHaveBeenCalled()
    await expect(crearAvisador({ clave: () => 'k', pedir: async () => ({ ok: false, status: 422 }) })({})).rejects.toThrow(/^Resend 422$/)
    // Un servidor que no contesta: corta en el tope.
    const colgado = (_, { signal }) => new Promise((_ok, falla) => signal.addEventListener('abort', () => falla(signal.reason)))
    await expect(crearAvisador({ clave: () => 'k', pedir: colgado, topeMs: 20 })({})).rejects.toThrow('Resend no contestó · TimeoutError')
    // El mensaje del motor puede llevar la cabecera entera: no pasa.
    const roto = async () => { throw new TypeError('"Bearer clave-de-prueba" is an invalid header value') }
    await expect(crearAvisador({ clave: () => 'clave-de-prueba', pedir: roto })({})).rejects.toThrow(/^Resend no contestó · TypeError$/)
  })

  it('el registro del ticket lleva el prefijo del uid, nunca el mensaje, el correo ni el uid entero', async () => {
    const registro = []
    for (const op of [{}, { resend: new Error('Resend 500') }, { correo: new Error(`falló ${CORREO_JUGADOR}`) }, { guardado: { ok: false, motivo: 'tope_dia' } },
      { guardado: { ok: true, repetido: true, id: 7 } }, { guardado: { ok: true, id: 7, avisos_hoy: 30 } }, { guardado: new Error('base caída') }]) {
      const m = montar(op)
      await llamar(m, TICKET)
      expect(m.b.registro.length, JSON.stringify(op)).toBeGreaterThan(0)
      registro.push(...m.b.registro)
    }
    const todo = registro.join('\n')
    expect(todo).toContain('a5100000…')
    expect(todo).toContain('tope_dia')
    for (const privado of [SECRETO_JUGADOR, CORREO_JUGADOR, UID]) expect(todo).not.toContain(privado)
  })
})

// ── 4 · El token y CORS ─────────────────────────────────────────────────────
describe('mia · el token y CORS', () => {
  const firmar = (llave, claims = {}, exp = '1h') => new SignJWT({ role: 'authenticated', ...claims })
    .setProtectedHeader({ alg: 'ES256', kid: 'k1' }).setSubject(UID).setAudience('authenticated').setExpirationTime(exp).sign(llave)

  it('el uid sale de `sub` de un token ES256 vivo; vencido, de otra llave o anon → null', async () => {
    const { publicKey, privateKey } = await generateKeyPair('ES256', { extractable: true })
    const jwk = { ...(await exportJWK(publicKey)), kid: 'k1', alg: 'ES256', use: 'sig' }
    const verificar = crearVerificador({ jwks: JSON.stringify({ keys: [jwk] }), createLocalJWKSet, jwtVerify })
    expect(await verificar(await firmar(privateKey))).toBe(UID)
    expect(await verificar(await firmar(privateKey, {}, '-1m'))).toBeNull()
    expect(await verificar(await firmar((await generateKeyPair('ES256')).privateKey))).toBeNull()
    expect(await verificar(await firmar(privateKey, { role: 'anon' }))).toBeNull()
    expect(await verificar('no-es-un-token')).toBeNull()
  })

  it('CORS: la lista de eliminar_cuenta (ajilei.io, localhost, la red de casa, los túneles)', () => {
    for (const o of ['https://ajilei.io', 'https://www.ajilei.io', 'http://localhost:4173', 'http://192.168.1.20:4173', 'https://abc-def.trycloudflare.com']) {
      expect(cabecerasCors(o)['Access-Control-Allow-Origin']).toBe(o)
    }
    for (const o of [null, 'https://ajilei.io.evil.com', 'http://10.0.0.2:4173']) {
      expect(cabecerasCors(o)).toEqual({ Vary: 'Origin' })
    }
  })
})

// ── 5 · El corpus v1.12 y lo que viaja con la función ───────────────────────
describe('mia · el corpus v1.12 (K-1, Ajustes A-2, A-3, A-4 y A-6 de ASI-1; POST-1; ANU-1; LLE-1; SOP-1; NOC-2; GEN-1) y el despliegue', () => {
  it('sin líneas `Fuentes:` ni marcas de duda; empieza por la Parte A', () => {
    expect(CORPUS.startsWith('# PARTE A')).toBe(true)
    expect(CORPUS).not.toMatch(/^Fuentes:/m)
    expect(CORPUS).not.toMatch(/⚠|Duda \d/)
  })

  it('las dudas que cambian texto: gratis (12), respuesta modelo (13), sin tope contra las IAS (11), sin «figura» (13)', () => {
    expect(CORPUS).toContain('Jugar AJILEI es gratis; no hay que pagar para jugar. Las HC se usan para apostar dentro del juego.')
    expect(CORPUS).toContain('No sabría decirte si te conviene apostar, pero recuerda que con dos cartas del mismo palo en el primer reparto')
    expect(CORPUS).not.toMatch(/tope de hoy contra las IAS/)
    // La palabra suelta, no dentro de «Configuración»: solo queda la regla «nunca "figura"».
    expect(CORPUS.match(/(?<![\p{L}])figuras?(?![\p{L}])/giu)).toHaveLength(1)
    expect(CORPUS).toMatch(/\*\*salvo\*\* en una mesa de 4 o 5 jugadores/)
  })

  it('v1.3 (Ajuste A-2): sin saludo, brevedad con opciones, texto plano, soporte solo para lo suyo, insultos', () => {
    const parteA = CORPUS.slice(0, CORPUS.indexOf('\n# PARTE B'))
    expect(parteA).toMatch(/Nunca saludes ni te presentes/)                      // J-1
    expect(parteA).toMatch(/nada de «¡Hola de nuevo!»/)
    expect(parteA).toMatch(/2 o 3 opciones para que el jugador elija/)            // J-2
    expect(parteA).toMatch(/los pasos completos y en orden, con cada elección del recorrido, sin explicación añadida/)
    expect(parteA).toMatch(/Como mucho una pregunta de cierre, y no siempre/) // J-2 · L-1
    expect(parteA).toMatch(/«Dime sobre la tienda»/)
    expect(parteA).toMatch(/\*\*Texto plano:\*\* escribe sin negritas, sin asteriscos/) // J-3
    expect(parteA).not.toMatch(/`soporte@ajilei\.io`/)
    expect(parteA).toMatch(/[Nn]unca mandes a soporte por un tema que no es del juego/) // J-5 (desde la v1.4 abre frase: L-3)
    expect(parteA).toMatch(/Soporte, solo para lo suyo/)
    // J-4 · desde la v1.8 (ANU-1, D-17) el cierre sale del banco (A.3): una sola línea, de una o
    // dos oraciones cortas (Victor, STOP-C).
    expect(parteA).toMatch(/Al segundo, y a cualquiera después, cierra con una sola línea, de una o dos oraciones cortas \(A\.3, «Insulto», si sigue\)\. Sin ofrecer opciones ni temas, y sin pregunta\./)
    // J-2 · el ritmo del reparto está entre las elecciones de «Armar una mesa».
    const armar = CORPUS.slice(CORPUS.indexOf('**«Armar una mesa»**'), CORPUS.indexOf('**La entrada entre personas:**'))
    expect(armar).toMatch(/\*\*«Ritmo»:\*\* «Normal» o «Rápido»/)
  })

  it('v1.4 (Ajuste A-3): la regla espejo va primera; saludo solo → una pregunta; fuera de tema en dos frases', () => {
    const a1 = CORPUS.slice(CORPUS.indexOf('## A.1 · '), CORPUS.indexOf('## A.2 · '))
    // L-1 · la primera regla de A.1, encima de la de brevedad.
    expect(a1.split('\n')[1]).toMatch(/^0\. \*\*Espejo, antes que todo:\*\*/)
    expect(a1).toMatch(/Un saludo o un mensaje de pocas palabras: una línea\. Una pregunta de una frase: una o dos frases\. Solo un «¿cómo hago…\?» recibe pasos\. Nunca más de lo que se preguntó/)
    expect(a1).not.toMatch(/2 o 3 frases/)
    // L-2 · saludo solo: una pregunta corta, sin menú; la app pone el saludo delante.
    expect(a1).toMatch(/\*\*Si el jugador solo saluda\*\*.*responde únicamente con una pregunta corta, sin menú ni lista de temas/)
    expect(a1).toMatch(/«¡Hola, \{nombre\}! ¿Cómo puedo ayudarte\?»/)
    expect(a1).not.toMatch(/ofreciendo 2 o 3 cosas/)
    // L-3 · fuera de tema: dos frases; nada de lista de temas. Desde la v1.8 (ANU-1, D-17) el
    // modelo suelto lo sustituye el banco (A.3) y, si insiste, es una sola línea (Victor, STOP-C).
    const a2 = CORPUS.slice(CORPUS.indexOf('## A.2 · '), CORPUS.indexOf('## A.3 · '))
    expect(a2).toMatch(/\*\*Fuera de tema\*\*.*dos frases y nada más.*Sin lista de temas y sin sugerir qué preguntar\. Usa una frase del banco \(A\.3, «Fuera de tema»\)\. Si insiste, una sola línea, de una o dos oraciones cortas \(A\.3, «Insistencia»\)\./)
  })

  it('v1.5 (Ajuste A-4 · M-3): no repetir lo ya dicho, junto a la espejo; el ejemplo de la tienda con una sola enumeración', () => {
    const a1 = CORPUS.slice(CORPUS.indexOf('## A.1 · '), CORPUS.indexOf('## A.2 · '))
    const lineas = a1.split('\n')
    // La viñeta va justo debajo de la regla espejo (A.1.0), antes de la de brevedad.
    expect(lineas[1]).toMatch(/^0\. \*\*Espejo, antes que todo:\*\*/)
    expect(lineas[2]).toMatch(/^ {3}- \*\*No repitas lo ya dicho:\*\* una sola enumeración por respuesta\./)
    expect(lineas[3]).toMatch(/^1\. \*\*Corto, a la medida de la pregunta:\*\*/)
    expect(a1).toMatch(/la pregunta de cierre no las repite: «…tapetes, reversos, avatares, monedas y Premium\. ¿Cuál te interesa\?»/)
    expect(a1).toMatch(/Tampoco repitas en una respuesta lo que ya dijiste antes en la conversación: remite a ello en una frase/)
    // El ejemplo de la tienda: una enumeración y la pregunta sin repetirla.
    const ejemplo = a1.match(/13\. \*\*Ejemplo de pregunta amplia:\*\*.*«Dime sobre la tienda», responde algo como: «([^»]+)»/)?.[1]
    expect(ejemplo).toBe('En la Tienda consigues cosas para darle tu estilo al juego. Tiene cinco estantes: tapetes, reversos, avatares, monedas y Premium. ¿Cuál te interesa?')
    expect(ejemplo.slice(ejemplo.lastIndexOf('. ') + 2)).not.toMatch(/tapetes|reversos|avatares|monedas|Premium/)
  })

  it('v1.6 (Ajuste A-6 · O-1) y v1.7 (POST-1): los packs suman en las dos ventanas de Las grandes fortunas; «Esta semana», con la regla unificada', () => {
    const fortunas = CORPUS.slice(CORPUS.indexOf('**«Las grandes fortunas»:**\n'), CORPUS.indexOf('**La lista:**'))
    expect(fortunas).toMatch(/\*\*Las monedas que compres en un pack\*\* también suman en las dos: en «De siempre» porque son parte de tu saldo y en «Esta semana» porque entran como lo que sumaste esa semana \(hoy los packs aún dicen «Pronto»\)\./)
    // v1.7 (POST-1, D-2 del 10-dic): la regla unificada. Cuenta todo lo que sume monedas, el
    // bono de bienvenida incluido; la mesa perdida no resta y la devolución de la sala no cuenta.
    expect(fortunas).toMatch(/Cuenta todo lo que te sume monedas esa semana, el bono de bienvenida incluido: lo que ganaste en cada mesa cerrada, si saliste ganando, y lo que entró por constancia, videos y partida guiada\.\n {2}- Una mesa en la que perdiste no resta\. Lo que te devuelve una sala de espera no cuenta, porque ya era tuyo\./)
    expect(fortunas).not.toMatch(/No cuenta el bono de bienvenida/)
    // Una sola mención de los packs en B.18, y ninguna frase que diga que no suman.
    expect(fortunas.match(/pack/g)).toHaveLength(2)
    expect(CORPUS).not.toMatch(/packs? no (cuentan|suman)/)
  })

  it('v1.8 (ANU-1): la pausa contra las IAS, al final de B.13, con las cifras y los rótulos de la app', () => {
    const b13 = CORPUS.slice(CORPUS.indexOf('## B.13 · '), CORPUS.indexOf('## B.14 · '))
    const manos = [1, 2, 3].map((k) => k * CADA_MANOS_IA).join(', ')
    const lineas = b13.trimEnd().split('\n').slice(-3)
    expect(lineas[0]).toBe(`- **La pausa de anuncio:** después de las manos ${manos}… sale un anuncio («${TEXTOS_ANUNCIO_ES['pvp.anuncio.publicidad']}») de ${PAUSA_ANUNCIO_MS / 1000} segundos como máximo; «${TEXTOS_ES['rnk.suma.omitir']}» aparece a los ${OMITIR_MS / 1000} segundos.`)
    expect(lineas[1]).toBe(`- Debajo, «${TEXTOS_ANUNCIO_ES['pvp.anuncio.quitar']}», que hoy muestra «${TEXTOS_ANUNCIO_ES['pvp.anuncio.premium']}».`)
    expect(lineas[2]).toBe('- Con Premium no sale, y en la partida guiada tampoco.')
  })

  it('v1.8 (ANU-1, D-16): los dos subtítulos de Las grandes fortunas son los que pinta la app', () => {
    const fortunas = CORPUS.slice(CORPUS.indexOf('**«Las grandes fortunas»:**\n'), CORPUS.indexOf('**La lista:**'))
    expect(fortunas).toContain(`- **«De siempre»:** tu saldo («${TEXTOS_ES['rnk.sub.fortunas']}»).`)
    expect(fortunas).toContain(`- **«Esta semana»** («${TEXTOS_RNK_ES['rnk.sub.fortunas.semana']}»):`)
    expect(CORPUS).not.toMatch(/Saldo total en Heptacoins|Quién sumó más esta semana/)
  })

  it('v1.8 (ANU-1, D-17): el banco de frases hechas, entero y con sus cinco reglas, en lugar de los ejemplos sueltos', () => {
    const a3 = CORPUS.slice(CORPUS.indexOf('## A.3 · '), CORPUS.indexOf('\n# PARTE B'))
    const frases = [...a3.matchAll(/^ *- ([FINCS])-(\d) · «(.+)»$/gm)].map((m) => ({ grupo: m[1], n: Number(m[2]), texto: m[3] }))
    const de = (g) => frases.filter((f) => f.grupo === g)
    expect(['F', 'I', 'N', 'C', 'S'].map((g) => de(g).map((f) => f.n))).toEqual([[1, 2, 3, 4], [1, 2, 3, 4], [1, 2, 3, 4], [1, 2, 3], [1, 2, 3, 4]])
    expect(new Set(frases.map((f) => f.texto)).size).toBe(frases.length)
    // El nombre: siempre en «fuera de tema» y en «insulto» (regla 4); el correo, en todo soporte.
    for (const f of [...de('F'), ...de('N'), ...de('C')]) expect(f.texto, `${f.grupo}-${f.n}`).toContain('{nombre}')
    for (const f of de('S')) expect(f.texto, `S-${f.n}`).toContain('soporte@ajilei.io')
    for (const r of ['1. **Copiar, no inventar.**', '2. **Alternar y no repetir.**', '3. **Idioma.**', '4. **El nombre**', '5. **Espejo.**']) expect(a3).toContain(`\n${r}`)
    expect(a3).toMatch(/Mia dice la frase en el idioma en que le escribe el jugador.*Nunca traducción literal\./)
    // Los ejemplos sueltos de antes se van: con los dos a la vez, Mia tendría dos modelos.
    expect(CORPUS).not.toMatch(/Encantada de ayudarte|Cuando quieras hablar del juego, aquí estoy/)
  })

  it('v1.9 (LLE-1): la moneda grande de la primera vez, el día de la constancia y cuándo sale la oferta de la guiada', () => {
    const b5 = CORPUS.slice(CORPUS.indexOf('## B.5 · '), CORPUS.indexOf('## B.6 · '))
    expect(b5).toMatch(/\*\*Bono de bienvenida:\*\*.*\n {2}- La primera vez que entras, te espera una moneda grande: tócala y recibe tu regalo de bienvenida\.\n/)
    expect(b5).toContain('La primera vez que entras cada día, la moneda te dice en qué día vas.')
    // Al cobrar vuelve a empezar la ficha, no la racha (ECO-1 §7).
    expect(b5).toContain('Al día siguiente las tres monedas vuelven a empezar en «1/3», pero tu racha sigue.')
    expect(CORPUS).not.toMatch(/cobras y la cuenta vuelve a empezar/)
    const b3 = CORPUS.slice(CORPUS.indexOf('## B.3 · '), CORPUS.indexOf('## B.4 · '))
    expect(b3).toContain('Si ya viste la bienvenida, la oferta sale en tu siguiente visita al lobby.')
  })

  it('v1.10 (SOP-1): la marca, el botón en las cuatro frases, la privacidad con su excepción y qué manda el botón', async () => {
    const { TEXTOS_MIA_ES } = await import('../src/config/textos.mia.es.js')
    const boton = TEXTOS_MIA_ES['mia.sop.boton']
    const a2 = CORPUS.slice(CORPUS.indexOf('## A.2 · '), CORPUS.indexOf('## A.3 · '))
    const a3 = CORPUS.slice(CORPUS.indexOf('## A.3 · '), CORPUS.indexOf('\n# PARTE B'))
    // La marca del corpus es la que el servidor busca.
    expect(a2).toContain(`empieza con ${MARCA_SOPORTE}, una sola vez`)
    expect(a2).toMatch(/sin traducirla en ningún idioma/)
    expect(a2).toMatch(/Esas respuestas van sin la marca y sin nombrar el botón/)
    expect(a2).toMatch(/si toca «Enviar a soporte», se guarda ese ticket \(B\.23\)/)
    const frases = [...a3.matchAll(/^- S-\d · «(.+)»$/gm)].map((m) => m[1])
    expect(frases).toHaveLength(4)
    for (const f of frases) expect(f).toContain(`Toca ${boton} debajo de este mensaje, o escribe a soporte@ajilei.io`)
    // El ejemplo lleva la marca, es una de las cuatro frases, y el servidor la deja limpia.
    const ejemplo = a3.match(/\*\*Cómo queda escrita\*\*[^:]*: (.+)$/m)?.[1]
    expect(quitarMarca(ejemplo)).toEqual({ texto: frases[1], soporte: true })
    const b22 = CORPUS.slice(CORPUS.indexOf('## B.22 · '), CORPUS.indexOf('## B.23 · '))
    const b23 = CORPUS.slice(CORPUS.indexOf('## B.23 · '))
    expect(b22 + a2).not.toMatch(/aparato/)
    for (const t of [boton, TEXTOS_MIA_ES['mia.sop.listo']]) expect(b23).toContain(`«${t}»`)
    expect(b23).toMatch(/hasta 5 veces al día/)
  })

  it('v1.11 (NOC-2): «¿Qué es La Noche de AJILEI?», en la hora del jugador y sin ciudad; la frase se toca', async () => {
    const { TEXTOS_NOC_ES } = await import('../src/config/textos.noc.es.js')
    const b21 = CORPUS.slice(CORPUS.indexOf('## B.21 · '), CORPUS.indexOf('## B.22 · '))
    const b3 = CORPUS.slice(CORPUS.indexOf('## B.3 · '), CORPUS.indexOf('## B.4 · '))
    expect(b21).toContain('«¿Qué es La Noche de AJILEI?»')
    expect(b21).toMatch(/\*\*todos los sábados\*\*/)
    expect(b21).toMatch(/suma el \*\*doble de puntos\*\* en «Los grandes maestros»/)
    expect(b21).toMatch(/\*\*Qué no cambia:\*\* las \*\*monedas \(HC\)\*\*/)
    expect(b21).toMatch(/en la hora del teléfono del jugador/)
    expect(b21).toMatch(/al tocar la frase\*\* se abre una hoja con la próxima Noche/)
    // Ninguna ciudad en La Noche (INV-103), y las frases de NOC-1 fuera.
    expect(b21).not.toMatch(/Chicago|Caracas|Madrid/)
    expect(b21).not.toMatch(/Noche ×2 · hasta las|cierra en \{n\} min|en \{n\} h/)
    // Lo que cita entre comillas es lo que sale en la pantalla (textos.noc.es).
    expect(b21).toContain(`«${TEXTOS_NOC_ES['noc.hoja.enc.titulo']}»`)
    expect(b21).toContain(`«${TEXTOS_NOC_ES['noc.hoja.sub'].replace('{dias}', 'sábados')}»`)
    expect(b21).toContain(`«${TEXTOS_NOC_ES['noc.hoja.proxima']}»`)
    expect(b3).toMatch(/la frase de \*\*La Noche\*\*, con «×2» delante; se toca para ver la próxima \(B\.21\)/)
    expect(b3).not.toMatch(/solo cuando está encendida/)
  })

  it('v1.12 (GEN-1): cómo invitar y qué gana cada uno, el techo de 2.000, la guiada del invitado; sin país ni Google', async () => {
    const { TEXTOS_GEN_ES } = await import('../src/config/textos.gen.es.js')
    const b4 = CORPUS.slice(CORPUS.indexOf('## B.4 · '), CORPUS.indexOf('## B.5 · '))
    const b5 = CORPUS.slice(CORPUS.indexOf('## B.5 · '), CORPUS.indexOf('## B.6 · '))
    const b14 = CORPUS.slice(CORPUS.indexOf('## B.14 · '), CORPUS.indexOf('## B.15 · '))
    const b15 = CORPUS.slice(CORPUS.indexOf('## B.15 · '), CORPUS.indexOf('## B.16 · '))
    const b19 = CORPUS.slice(CORPUS.indexOf('## B.19 · '), CORPUS.indexOf('## B.20 · '))
    const invitar = b14.slice(b14.indexOf('**Invitar a un amigo (tu enlace):**'))
    expect(invitar.length).toBeGreaterThan(40)
    // Lo que cita entre comillas es lo que sale en la pantalla.
    for (const k of ['lob.invitar.fila', 'lob.invitar.corto', 'inv.hoja.titulo', 'inv.boton.wa', 'inv.boton.copiar', 'inv.progreso', 'inv.aviso.amigo', 'inv.aviso.amigos', 'inv.aviso.propio', 'inv.aviso.cobrada']) {
      expect(invitar, k).toContain(`«${TEXTOS_GEN_ES[k].replace('{hc}', k === 'inv.aviso.amigo' ? '1.000' : '{hc}')}»`)
    }
    // Quién cobra y cuándo: el amigo al registrarse; quien invita, a la primera mano; tope 20.
    expect(invitar).toMatch(/tu amigo cobra \*\*1\.000 HC\*\* al registrarse con tu enlace.*\*\*3\.500 HC\*\*/)
    expect(invitar).toMatch(/tú cobras \*\*1\.000 HC\*\* cuando tu amigo juegue su \*\*primera mano\*\*, hasta \*\*20 amigos\*\*/)
    expect(invitar).toMatch(/ni tu correo ni tu nombre/)
    expect(b15).toMatch(/no es tu enlace de amigos \(B\.14\) y no da HC/)
    expect(b5).toMatch(/\*\*El techo de los premios de entrada:\*\* entre la invitación y la partida guiada son \*\*2\.000 HC\*\* como mucho, aparte de los 2\.500 de bienvenida/)
    expect(b4).toMatch(/\*\*1\.000 HC\*\* si ya habías jugado, o si llegaste con el enlace de un amigo \(B\.14\)/)
    // El país sin anunciar la 1e, y nada de Google hasta la 1a.
    expect(b19).not.toMatch(/ranking por país/)
    // («Ver en Google Play» es de SumaMente, en B.22: no es el acceso.)
    expect(CORPUS).not.toMatch(/con Google|Google(?! Play)/)
  })

  it('la copia para revisión en docs/ lleva el corpus idéntico al byte tras su cabecera', () => {
    const copia = leer('docs/AJILEI_ASI-1_Corpus_v1.12.md')
    // El corte es la línea que EMPIEZA por «# PARTE A» (la cabecera la nombra en medio de una).
    const corte = copia.indexOf('\n# PARTE A · ')
    expect(corte).toBeGreaterThan(0)
    expect(copia.slice(corte + 1)).toBe(CORPUS)
  })

  it('config.toml: `mia` sin verify_jwt del gateway y con el corpus como archivo estático', () => {
    const toml = leer('supabase/config.toml')
    expect(toml).toMatch(/\[functions\.mia\]\s*\nverify_jwt = false\s*\nstatic_files = \["\.\/functions\/mia\/corpus\.md"\]/)
  })

  it('ninguna clave de Anthropic ni de Resend escrita en el árbol (src, supabase, scripts, docs)', () => {
    // SOP-1 · las de Resend: `re_`, un trozo, otro `_` y el resto.
    const CLAVES = /sk-ant-[a-z0-9]{2,}-[A-Za-z0-9_-]{20,}|\bre_[A-Za-z0-9]{6,}_[A-Za-z0-9]{16,}/
    expect(CLAVES.test(`re_${'a1B2c3D4'}_${'x9'.repeat(12)}`)).toBe(true)
    expect(CLAVES.test(`sk-ant-${'api03'}-${'x9'.repeat(12)}`)).toBe(true)
    const encontradas = []
    const recorrer = (dir) => {
      for (const nombre of readdirSync(join(RAIZ, dir))) {
        const ruta = join(dir, nombre)
        if (statSync(join(RAIZ, ruta)).isDirectory()) { if (nombre !== 'node_modules') recorrer(ruta); continue }
        if (!/\.(js|jsx|ts|mjs|md|sql|toml|json)$/.test(nombre)) continue
        if (CLAVES.test(readFileSync(join(RAIZ, ruta), 'utf8'))) encontradas.push(ruta)
      }
    }
    for (const d of ['src', 'supabase', 'scripts', 'docs']) recorrer(d)
    expect(encontradas).toEqual([])
  })
})
