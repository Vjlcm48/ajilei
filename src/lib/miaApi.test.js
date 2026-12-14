import { describe, it, expect, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { RAIZ } from '../../scripts/arnes/fuente.mjs'

// `supabase.js` lanza al importarse si faltan las variables de entorno: el cliente real no
// se usa aquí (molde de `cuentaApi.test.js`).
vi.mock('./supabase', () => ({ supabase: { functions: { invoke: () => {} }, rpc: () => Promise.resolve({}) } }))

const { traducirMia, crearResponderMia, crearEnviarTicket, TOPE_MIA_MS, TOPE_TICKET_MS, MOTIVOS_TOPE } = await import('./miaApi.js')
const { CABECERA_TOPE, TOPE_RED_MS } = await import('./red.js')
const { historialDe, TURNOS } = await import('./miaCore.js')
const { datosMia, medirMia, CLAVE_DE } = await import('./miaMedir.js')
const { MOTIVOS_TOPE: MOTIVOS_SERVIDOR } = await import('../../supabase/functions/mia/nucleo.js')

// La forma de los errores de `@supabase/functions-js` 2.112.4 (molde de cuentaApi.test).
const http = (status, cuerpo) => ({
  name: 'FunctionsHttpError',
  context: { status, json: async () => { if (cuerpo === undefined) throw new SyntaxError('sin json'); return cuerpo } },
})
const red = { name: 'FunctionsFetchError', context: new TypeError('Failed to fetch') }

describe('ASI-1 código §4.1 · traducirMia: tres caminos y nunca lanza', () => {
  it('200 { ok: true, texto } → el texto', async () => {
    expect(await traducirMia({ data: { ok: true, texto: ' Hola. ', ahora: 1 }, error: null })).toEqual({ texto: 'Hola.' })
    expect(await traducirMia({ data: { ok: true, texto: 'Hola.', soporte: false, ahora: 1 }, error: null })).toEqual({ texto: 'Hola.' })
  })
  it('SOP-1 · con `soporte` y su id → los dos; sin id o con otra cosa, solo el texto (sin botón)', async () => {
    const data = { ok: true, texto: ' Escribe a soporte. ', soporte: true, respuesta: 'mj2k-abc123' }
    expect(await traducirMia({ data, error: null })).toEqual({ texto: 'Escribe a soporte.', soporte: true, respuesta: 'mj2k-abc123' })
    for (const raro of [{ respuesta: undefined }, { respuesta: '' }, { respuesta: 7 }, { soporte: 'true' }, { soporte: 1 }, { soporte: false }]) {
      expect(await traducirMia({ data: { ...data, ...raro }, error: null }), JSON.stringify(raro)).toEqual({ texto: 'Escribe a soporte.' })
    }
  })
  it('200 { ok: false, motivo: rechazo } → rechazo', async () => {
    expect(await traducirMia({ data: { ok: false, motivo: 'rechazo' }, error: null })).toEqual({ motivo: 'rechazo' })
  })
  it('un 200 sin texto, o raro → fallo', async () => {
    for (const data of [null, {}, { ok: true }, { ok: true, texto: '  ' }, { ok: true, texto: 3 }, { ok: false, motivo: 'otro' }, 'ok']) {
      expect(await traducirMia({ data, error: null })).toEqual({ motivo: 'fallo' })
    }
  })
  it('429 con tope_dia o techo → tope (el texto fijo del tope)', async () => {
    for (const motivo of ['tope_dia', 'techo']) {
      expect(await traducirMia({ data: null, error: http(429, { ok: false, motivo }) })).toEqual({ motivo: 'tope' })
    }
  })
  it('J-6 · 429 con ritmo → ritmo (su propio texto, «Vamos con calma…»)', async () => {
    expect(await traducirMia({ data: null, error: http(429, { ok: false, motivo: 'ritmo' }) })).toEqual({ motivo: 'ritmo' })
    const { TEXTOS_MIA_ES } = await import('../config/textos.mia.es.js')
    expect(TEXTOS_MIA_ES['mia.fijo.ritmo']).toBe('Vamos con calma: dame un momento y seguimos.')
    expect(TEXTOS_MIA_ES['mia.fijo.tope']).toMatch(/^Por hoy hemos conversado bastante/)
  })
  it('los motivos del tope son los del servidor, los mismos', () => {
    expect([...MOTIVOS_TOPE].sort()).toEqual([...MOTIVOS_SERVIDOR].sort())
  })
  it('503, 500, 401, 400, 403, un 429 sin cuerpo, la red → fallo', async () => {
    const casos = [
      http(503, { motivo: 'mia_no_disponible' }), http(500, { motivo: 'servidor' }), http(401, { motivo: 'sin_sesion' }),
      http(400, { motivo: 'largo' }), http(403, { motivo: 'sin_perfil' }), http(429, undefined), http(429, { motivo: 'x' }), red,
    ]
    for (const error of casos) expect(await traducirMia({ data: null, error })).toEqual({ motivo: 'fallo' })
    expect(await traducirMia()).toEqual({ motivo: 'fallo' })
  })
})

describe('ASI-1 código §4.1 · crearResponderMia', () => {
  it('llama a `mia` por POST con el tope propio de 25 s y el cuerpo, SIN el nombre (K-5)', async () => {
    const invoke = vi.fn(async () => ({ data: { ok: true, texto: 'Claro.' }, error: null }))
    const responder = crearResponderMia({ functions: { invoke } })
    const historial = [{ de: 'yo', texto: '¿Qué son los HC?' }, { de: 'mia', texto: 'Las monedas del juego.' }]
    expect(await responder('¿Y cómo gano más?', { historial, primera: false })).toEqual({ texto: 'Claro.' })
    expect(invoke).toHaveBeenCalledTimes(1)
    const [nombre, op] = invoke.mock.calls[0]
    expect(nombre).toBe('mia')
    expect(op.method).toBe('POST')
    expect(op.headers).toEqual({ [CABECERA_TOPE]: String(TOPE_MIA_MS) })
    expect(op.body).toEqual({ mensaje: '¿Y cómo gano más?', historial, primera: false })
    expect(Object.keys(op.body).sort()).toEqual(['historial', 'mensaje', 'primera'])
  })
  it('el tope de Mia es 25 s y es mayor que el de la red', () => {
    expect(TOPE_MIA_MS).toBe(25_000)
    expect(TOPE_MIA_MS).toBeGreaterThan(TOPE_RED_MS)
  })
  it('si `invoke` lanza, fallo; nunca lanza', async () => {
    const responder = crearResponderMia({ functions: { invoke: async () => { throw new Error('x') } } })
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(await responder('hola')).toEqual({ motivo: 'fallo' })
    aviso.mockRestore()
  })
  it('el aviso de la consola lleva el motivo, nunca el texto', async () => {
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const responder = crearResponderMia({ functions: { invoke: async () => ({ data: null, error: http(429, { motivo: 'ritmo' }) }) } })
    await responder('TEXTO_DE_CONTROL_QUE_NO_SALE')
    expect(JSON.stringify(aviso.mock.calls)).not.toMatch(/TEXTO_DE_CONTROL/)
    expect(JSON.stringify(aviso.mock.calls)).toMatch(/ritmo/)
    aviso.mockRestore()
  })
})

describe('SOP-1 · crearEnviarTicket', () => {
  const TICKET = { respuesta: 'mj2k-abc123', pantalla: 'tienda', mensaje: 'No me llegaron las monedas', version: '1.0.0 · 2a717bc' }
  it('una llamada a `mia` con `accion: ticket`, los cuatro datos y nada más: ni historial, ni nombre, ni correo', async () => {
    const invoke = vi.fn(async () => ({ data: { ok: true, id: 7 }, error: null }))
    const enviar = crearEnviarTicket({ functions: { invoke } })
    expect(await enviar({ ...TICKET, historial: [{ de: 'yo', texto: 'x' }], usuario: 'otro' })).toBe(true)
    expect(invoke).toHaveBeenCalledTimes(1)
    const [nombre, op] = invoke.mock.calls[0]
    expect(nombre).toBe('mia')
    expect(op.method).toBe('POST')
    expect(op.headers).toEqual({ [CABECERA_TOPE]: String(TOPE_TICKET_MS) })
    expect(op.body).toEqual({ accion: 'ticket', ...TICKET })
  })
  it('el cuerpo y la versión pasan la validación del servidor', async () => {
    const { validarTicket } = await import('../../supabase/functions/mia/nucleo.js')
    const { VERSION, COMMIT } = await import('../config/version.js')
    const version = `${VERSION} · ${COMMIT}`
    let cuerpo
    await crearEnviarTicket({ functions: { invoke: async (_, op) => { cuerpo = op.body; return { data: { ok: true }, error: null } } } })({ ...TICKET, version })
    expect(validarTicket(cuerpo)).toEqual({ ok: true, ...TICKET, version })
  })
  it('espera más que el servidor: 3 s del correo de la cuenta y 5 s del aviso', () => {
    expect(TOPE_TICKET_MS).toBeGreaterThan(8000 + 3000)
    expect(TOPE_TICKET_MS).toBeGreaterThan(TOPE_RED_MS)
  })
  it('repetido → cierto; rechazo, estado de error o red → falso; nunca lanza, y el aviso no lleva el mensaje', async () => {
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const con = (r) => crearEnviarTicket({ functions: { invoke: async () => { if (r instanceof Error) throw r; return r } } })(TICKET)
    expect(await con({ data: { ok: true, id: 7, repetido: true }, error: null })).toBe(true)
    expect(aviso).not.toHaveBeenCalled()
    for (const r of [
      { data: { ok: false, motivo: 'tope_dia' }, error: null }, { data: null, error: http(500, { motivo: 'servidor' }) },
      { data: { ok: true }, error: http(500, {}) }, { data: null, error: red }, { data: null, error: null }, undefined, new Error('x'),
    ]) expect(await con(r)).toBe(false)
    expect(JSON.stringify(aviso.mock.calls)).not.toContain(TICKET.mensaje)
    expect(JSON.stringify(aviso.mock.calls)).toContain('tope_dia')
    aviso.mockRestore()
  })
})

describe('SOP-1 · el ticket en el canal', () => {
  const preguntar = async (canal, texto, pantalla) => {
    canal.enviar(texto, pantalla)
    await vi.waitFor(() => expect(canal.leer().escribiendo).toBe(false))
    return canal.leer().mensajes.length - 1
  }
  it('una sola petición con la pregunta que la provocó y su pantalla; repetido el toque, nada; sobrevive a cerrar', async () => {
    const canal = await import('./miaCanal.js')
    const { VERSION, COMMIT } = await import('../config/version.js')
    const vistos = []
    canal.ponerResponder(async (texto, opciones) => { vistos.push(opciones); return /monedas/.test(texto) ? { texto: 'Soporte.', soporte: true, respuesta: 'resp-0001' } : { texto: 'Normal.' } })
    let soltar
    const mandar = vi.fn(() => new Promise((ok) => { soltar = ok }))
    canal.ponerSoporte(mandar)
    const i = await preguntar(canal, 'No me llegaron las monedas', 'tienda')
    expect(canal.leer().mensajes[i]).toMatchObject({ soporte: 'boton', respuesta: 'resp-0001' })
    const j = await preguntar(canal, 'Otra cosa', 'lobby')
    expect(canal.leer().mensajes[j]).not.toHaveProperty('soporte')
    // El historial lleva `soporte: true` en ese turno y nada más: ni la pantalla ni el id.
    expect(vistos[1].historial.slice(-2)).toEqual([{ de: 'yo', texto: 'No me llegaron las monedas' }, { de: 'mia', texto: 'Soporte.', soporte: true }])
    canal.enviarSoporte(j)
    expect(mandar).not.toHaveBeenCalled()
    canal.enviarSoporte(i)
    canal.enviarSoporte(i)
    expect(canal.leer().mensajes[i].soporte).toBe('enviando')
    await vi.waitFor(() => expect(mandar).toHaveBeenCalledTimes(1))
    expect(mandar).toHaveBeenCalledWith({ respuesta: 'resp-0001', pantalla: 'tienda', mensaje: 'No me llegaron las monedas', version: `${VERSION} · ${COMMIT}` })
    canal.abrir('lobby')
    canal.cerrar()
    soltar(true)
    await vi.waitFor(() => expect(canal.leer().mensajes[i].soporte).toBe('listo'))
    canal.enviarSoporte(i)
    expect(mandar).toHaveBeenCalledTimes(1)
    expect(canal.leer().mensajes[i].soporte).toBe('listo')
  })
  it('si no se envía, el error se queda y el botón no vuelve', async () => {
    const canal = await import('./miaCanal.js')
    canal.ponerResponder(async () => ({ texto: 'Soporte.', soporte: true, respuesta: 'resp-0002' }))
    for (const mandar of [vi.fn(async () => false), vi.fn(async () => { throw new Error('x') })]) {
      canal.ponerSoporte(mandar)
      const i = await preguntar(canal, 'Se me cerró el juego', 'lobby')
      canal.enviarSoporte(i)
      await vi.waitFor(() => expect(canal.leer().mensajes[i].soporte).toBe('error'))
      canal.enviarSoporte(i)
      expect(canal.leer().mensajes[i].soporte).toBe('error')
      expect(mandar).toHaveBeenCalledTimes(1)
    }
    canal.ponerSoporte(null)
    canal.ponerResponder(null)
  })
  it('con la conversación empezada, va la pregunta de ESA respuesta; y una idea tocada también lleva su pantalla', async () => {
    const canal = await import('./miaCanal.js')
    canal.ponerResponder(async () => ({ texto: 'Soporte.', soporte: true, respuesta: 'resp-0003' }))
    const mandar = vi.fn(async () => true)
    canal.ponerSoporte(mandar)
    await preguntar(canal, 'La de antes', 'lobby')
    canal.enviarIdea('lobby.hc', 'La de ahora', 'rankings')
    await vi.waitFor(() => expect(canal.leer().escribiendo).toBe(false))
    canal.enviarSoporte(canal.leer().mensajes.length - 1)
    await vi.waitFor(() => expect(mandar).toHaveBeenCalledTimes(1))
    expect(mandar.mock.calls[0][0]).toMatchObject({ mensaje: 'La de ahora', pantalla: 'rankings' })
    canal.ponerSoporte(null)
    canal.ponerResponder(null)
  })
})

describe('Ajuste A-2 · J-6 en el canal: cada motivo pinta su texto fijo', () => {
  it('ritmo → fijo ritmo; tope → fijo tope; rechazo → fijo rechazo; otro → fallo', async () => {
    const canal = await import('./miaCanal.js')
    for (const [motivo, fijo] of [['ritmo', 'ritmo'], ['tope', 'tope'], ['rechazo', 'rechazo'], ['raro', 'fallo']]) {
      canal.ponerResponder(async () => ({ motivo }))
      canal.enviar(`pregunta ${motivo}`)
      await vi.waitFor(() => expect(canal.leer().escribiendo).toBe(false))
      expect(canal.leer().mensajes.at(-1), motivo).toEqual({ de: 'mia', fijo })
    }
    canal.ponerResponder(null)
  })
})

describe('ASI-1 código §4.1 · historialDe: solo lo que se dijo', () => {
  it('sin saludos ni textos fijos; primera mientras Mia no respondió de verdad', () => {
    expect(historialDe([])).toEqual({ historial: [], primera: true })
    const m = [
      { de: 'yo', texto: 'a' }, { de: 'mia', fijo: 'fallo' },
      { de: 'yo', texto: 'b' }, { de: 'mia', texto: 'B', saludo: 'mia.saludo.1' },
    ]
    expect(historialDe(m)).toEqual({ historial: [{ de: 'yo', texto: 'a' }, { de: 'yo', texto: 'b' }, { de: 'mia', texto: 'B' }], primera: false })
    expect(historialDe(m.slice(0, 2)).primera).toBe(true)
  })
  it('SOP-1 · el turno de soporte de Mia lleva `soporte: true` en cualquier estado del bloque; los demás, nada', () => {
    for (const soporte of ['boton', 'enviando', 'listo', 'error']) {
      const m = [{ de: 'yo', texto: 'a', pantalla: 'lobby' }, { de: 'mia', texto: 'A', soporte, respuesta: 'r' }, { de: 'mia', texto: 'B' }]
      expect(historialDe(m).historial, soporte).toEqual([{ de: 'yo', texto: 'a' }, { de: 'mia', texto: 'A', soporte: true }, { de: 'mia', texto: 'B' }])
    }
  })
  it('los últimos 10 turnos (K-3)', () => {
    const m = Array.from({ length: 25 }, (_, i) => ({ de: i % 2 ? 'mia' : 'yo', texto: `t${i}` }))
    const { historial } = historialDe(m)
    expect(TURNOS).toBe(10)
    expect(historial).toHaveLength(10)
    expect(historial.at(-1).texto).toBe('t24')
  })
})

describe('ASI-1 código K-7 · los eventos del cliente, sin texto', () => {
  it('los cuatro del cliente, cada uno con su única clave', () => {
    expect(CLAVE_DE).toEqual({ mia_abrir: 'pantalla', mia_idea: 'clave', mia_ocultar: 'via', mia_mostrar: 'via' })
    expect(datosMia('mia_abrir', 'como-se-juega')).toEqual({ pantalla: 'como-se-juega' })
    expect(datosMia('mia_idea', 'lobby.ias')).toEqual({ clave: 'lobby.ias' })
    expect(datosMia('mia_ocultar', 'lanzar')).toEqual({ via: 'lanzar' })
    expect(datosMia('mia_mostrar', 'cfg')).toEqual({ via: 'cfg' })
  })
  it('un texto libre, un tipo del servidor u otro tipo no salen', () => {
    for (const v of ['¿Cómo se juega contra las IAS?', 'hola mundo', 'A', '', 'x'.repeat(41), null, 3, undefined]) {
      expect(datosMia('mia_idea', v), String(v)).toBeNull()
    }
    expect(datosMia('mia_mensaje', 'n')).toBeNull()
    expect(datosMia('mia_tope', 'ritmo')).toBeNull()
    expect(datosMia('toString', 'x')).toBeNull()
  })
  it('medirMia manda por `registrar_evento` y nada si no pasa el filtro', () => {
    const rpc = vi.fn(() => Promise.resolve({ data: true }))
    medirMia('mia_idea', 'lobby.hc', { rpc })
    medirMia('mia_idea', 'un texto con espacios', { rpc })
    expect(rpc).toHaveBeenCalledTimes(1)
    expect(rpc).toHaveBeenCalledWith('registrar_evento', { p_tipo: 'mia_idea', p_datos: { clave: 'lobby.hc' } })
  })
  it('la lista blanca del servidor admite justo estos cuatro', () => {
    const sql = readFileSync(join(RAIZ, 'supabase/migrations/20261207190000_asi1_mia.sql'), 'utf8')
    for (const tipo of Object.keys(CLAVE_DE)) expect(sql).toContain(`'${tipo}'`)
    expect(sql).toMatch(/not in \('pvp_reconexion', 'mia_abrir', 'mia_idea', 'mia_ocultar', 'mia_mostrar'\)/)
  })
  it('J-8 · el servidor valida el valor con la misma clave por tipo, y todo lo que manda el cliente pasa', async () => {
    const sql = readFileSync(join(RAIZ, 'supabase/migrations/20261208150000_asi1_mia_eventos.sql'), 'utf8')
    for (const [tipo, clave] of Object.entries(CLAVE_DE)) expect(sql).toMatch(new RegExp(`when '${tipo}'\\s+then '${clave}'`))
    expect(sql).toContain("~ '^[a-z0-9._-]{1,40}$'")
    const servidor = /^[a-z0-9._-]{1,40}$/
    // Las ideas del banco y las pantallas con burbuja: si una no pasara, su evento se perdería.
    const { TEXTOS_MIA_ES } = await import('../config/textos.mia.es.js')
    const ideas = Object.keys(TEXTOS_MIA_ES).filter((k) => k.startsWith('mia.idea.')).map((k) => k.slice('mia.idea.'.length))
    expect(ideas.length).toBeGreaterThan(20)
    const pantallas = ['lobby', 'como-se-juega', 'tienda', 'rankings', 'perfil', 'retar-ias', 'armar-mesa', 'sala-opciones']
    for (const [tipo, valores] of [['mia_idea', ideas], ['mia_abrir', pantallas], ['mia_ocultar', ['x', 'lanzar']], ['mia_mostrar', ['cfg', 'como']]]) {
      for (const v of valores) {
        expect(datosMia(tipo, v), `${tipo} ${v}`).not.toBeNull()
        expect(v, `${tipo} ${v}`).toMatch(servidor)
      }
    }
  })
})

describe('Ajuste A-3 · L-2 · el banco de saludos es neutro', () => {
  it('seis saludos, todos con {nombre}, ninguno con verbo de ayuda ni mención a una pregunta', async () => {
    const { TEXTOS_MIA_ES } = await import('../config/textos.mia.es.js')
    const saludos = Object.entries(TEXTOS_MIA_ES).filter(([k]) => k.startsWith('mia.saludo.'))
    expect(saludos.map(([k]) => k)).toEqual([1, 2, 3, 5, 6, 7].map((n) => `mia.saludo.${n}`))
    for (const [k, s] of saludos) {
      expect(s, k).toContain('{nombre}')
      expect(s, k).not.toMatch(/ayud|pregunt|explic|encantad|gusto/i)
      // Una sola frase corta: lo que sigue lo pone Mia («¿Cómo puedo ayudarte?»).
      expect(s.split(/[.!?]\s/).length, k).toBe(1)
    }
  })
})
