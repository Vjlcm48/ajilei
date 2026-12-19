import { describe, it, expect, vi } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { RAIZ } from '../../scripts/arnes/fuente.mjs'
import { NIVELES } from '../config/niveles.js'
import { PAUSA_ANUNCIO_MS } from '../config/esperas.js'
import { crearBanco, EVENTOS_CLIENTE_SQL, RETOS_EVENTO_SQL } from '../dev/bancoImitado.js'

// `supabase.js` lanza al importarse sin las variables de entorno (molde de `miaApi.test.js`).
vi.mock('./supabase', () => ({ supabase: { rpc: () => Promise.resolve({}) } }))
const { TIPOS_ANUNCIO_IA, datosAnuncioIA, medirAnuncioIA } = await import('./anuncioIAMedir.js')

// ── ANU-1 · D-11 · los tres eventos de la pausa contra las IAS ──────────────

describe('ANU-1 · datosAnuncioIA: las claves justas, sin texto', () => {
  it('cada tipo con las suyas', () => {
    expect(datosAnuncioIA('anuncio_ia_inicio', { mano: 7, reto: 'basico', ms: 12 })).toEqual({ mano: 7, reto: 'basico' })
    expect(datosAnuncioIA('anuncio_ia_omitido', { mano: 14, reto: 'avanzado', ms: 5231.4 })).toEqual({ mano: 14, reto: 'avanzado', ms: 5231 })
    expect(datosAnuncioIA('anuncio_ia_vuelto', { mano: 21, reto: 'pro', ms: 30004.6 })).toEqual({ mano: 21, reto: 'pro', ms: PAUSA_ANUNCIO_MS })
  })
  it('nada que no cumpla sale: otro tipo, otra mano, otro reto u otros ms', () => {
    const bien = { mano: 7, reto: 'basico', ms: 5000 }
    for (const tipo of ['anuncio_inicio', 'anuncio_omitido', 'mia_abrir', 'toString', undefined]) expect(datosAnuncioIA(tipo, bien), String(tipo)).toBeNull()
    for (const mano of [0, 1000, 7.5, '7', null, undefined, NaN]) expect(datosAnuncioIA('anuncio_ia_inicio', { ...bien, mano }), String(mano)).toBeNull()
    for (const reto of ['facil', 'Básico', '', null, undefined, 1]) expect(datosAnuncioIA('anuncio_ia_inicio', { ...bien, reto }), String(reto)).toBeNull()
    for (const ms of [-1, '5000', null, undefined, NaN]) expect(datosAnuncioIA('anuncio_ia_omitido', { ...bien, ms }), String(ms)).toBeNull()
    expect(datosAnuncioIA('anuncio_ia_inicio')).toBeNull()
  })
  it('un dato de más (un texto) no viaja', () => {
    expect(datosAnuncioIA('anuncio_ia_inicio', { mano: 7, reto: 'pro', nombre: 'Ana' })).toEqual({ mano: 7, reto: 'pro' })
  })
})

describe('ANU-1 · medirAnuncioIA', () => {
  it('manda por `registrar_evento`, y nada si no pasa el filtro', () => {
    const rpc = vi.fn(() => Promise.resolve({ data: true }))
    medirAnuncioIA('anuncio_ia_omitido', { mano: 7, reto: 'basico', ms: 6000 }, { rpc })
    medirAnuncioIA('anuncio_ia_omitido', { mano: 7, reto: 'basico' }, { rpc })
    expect(rpc.mock.calls).toEqual([['registrar_evento', { p_tipo: 'anuncio_ia_omitido', p_datos: { mano: 7, reto: 'basico', ms: 6000 } }]])
  })
  it('un fallo de red no lanza', () => {
    expect(() => medirAnuncioIA('anuncio_ia_inicio', { mano: 7, reto: 'basico' }, { rpc: () => { throw new Error('red') } })).not.toThrow()
  })
})

describe('ANU-1 · el espejo: cliente, banco imitado y SQL admiten lo mismo', () => {
  const dir = join(RAIZ, 'supabase/migrations')
  // GEN-1 · el cuerpo VIGENTE (`gen1_invitacion`; que es el último lo mira `llegadaMedir.test.js`).
  const sql = readFileSync(join(dir, readdirSync(dir).find((f) => f.includes('gen1_invitacion'))), 'utf8')
  const cuerpo = sql.match(/create or replace function public\.registrar_evento[\s\S]*?as \$fn\$[\s\S]*?\$fn\$;/)[0].replace(/^[\s\S]*?(?=as \$fn\$)/, '')

  it('la lista blanca: los cinco de antes, letra por letra, y los tres nuevos detrás', () => {
    const lista = cuerpo.match(/p_tipo not in \(([^)]+)\)/)[1]
    // LLE-1 y GEN-1 · sus migraciones ponen los cuatro `llegada_*` y `invitacion_enviada`
    // delante y no tocan los de esta: los aparta aquí y los mira `llegadaMedir.test.js`.
    const deOtras = (t) => t.startsWith('llegada_') || t === 'invitacion_enviada'
    const tipos = [...lista.matchAll(/'([a-z_]+)'/g)].map((m) => m[1])
    expect(tipos.filter((t) => !deOtras(t))).toEqual(Object.keys(EVENTOS_CLIENTE_SQL).filter((t) => !deOtras(t)))
    expect(tipos.slice(0, 5)).toEqual(Object.keys(EVENTOS_CLIENTE_SQL).filter(deOtras))
    expect(lista).toContain("'llegada_lobby', 'pvp_reconexion', 'mia_abrir', 'mia_idea', 'mia_ocultar', 'mia_mostrar', ")
    expect(Object.keys(EVENTOS_CLIENTE_SQL).slice(-3)).toEqual([...TIPOS_ANUNCIO_IA])
  })
  it('los retos son los ids de `config/niveles.js`', () => {
    expect([...RETOS_EVENTO_SQL]).toEqual(NIVELES.map((n) => n.id))
    expect(cuerpo).toContain(`in (${NIVELES.map((n) => `'${n.id}'`).join(', ')})`)
  })
  it('las claves de cada uno', () => {
    expect(cuerpo).toContain("case p_tipo when 'anuncio_ia_inicio' then 'mano,reto' else 'mano,ms,reto' end")
    for (const tipo of TIPOS_ANUNCIO_IA) {
      const datos = datosAnuncioIA(tipo, { mano: 7, reto: 'basico', ms: 1 })
      expect(Object.keys(datos).sort(), tipo).toEqual(EVENTOS_CLIENTE_SQL[tipo])
    }
  })
  it('el tope de ms del SQL es el de la pausa', () => {
    expect(PAUSA_ANUNCIO_MS).toBe(30000)
    const patron = new RegExp(cuerpo.match(/'ms'\) ~ '([^']+)'/)[1])
    for (const ms of [0, 9, 4999, 12345, 29999, 30000]) expect(patron.test(String(ms)), String(ms)).toBe(true)
    for (const ms of [30001, 39999, 100000, -1, '05', '1.5', '']) expect(patron.test(String(ms)), String(ms)).toBe(false)
  })
  it('el banco imitado acepta los tres y rechaza lo mismo que el guion', () => {
    let t = 1e12
    const b = crearBanco({ ahora: () => t })
    const manda = (p_tipo, p_datos) => b.llamar('registrar_evento', { p_tipo, p_datos })
    expect(manda('anuncio_ia_inicio', { mano: 7, reto: 'basico' })).toBe(true)
    expect(manda('anuncio_ia_omitido', { mano: 7, reto: 'basico', ms: 5230 })).toBe(true)
    expect(manda('anuncio_ia_vuelto', { mano: 14, reto: 'avanzado', ms: 30000 })).toBe(true)
    expect(b.eventos.map((e) => [e.tipo, e.datos])).toEqual([
      ['anuncio_ia_inicio', { mano: 7, reto: 'basico' }],
      ['anuncio_ia_omitido', { mano: 7, reto: 'basico', ms: 5230 }],
      ['anuncio_ia_vuelto', { mano: 14, reto: 'avanzado', ms: 30000 }],
    ])
    for (const [tipo, datos] of [
      ['anuncio_ia_inicio', {}], ['anuncio_ia_inicio', { mano: 7, reto: 'basico', texto: 'hola' }],
      ['anuncio_ia_inicio', { mano: 1000, reto: 'basico' }], ['anuncio_ia_inicio', { mano: 7, reto: 'imposible' }],
      ['anuncio_ia_omitido', { mano: 7, reto: 'basico' }], ['anuncio_ia_vuelto', { mano: 7, reto: 'basico', ms: 30001 }],
      ['anuncio_inicio', { mano: 7, reto: 'basico' }], ['medicion_invalida', {}], ['mia_idea', { clave: 'con espacios' }],
    ]) expect(manda(tipo, datos), `${tipo} ${JSON.stringify(datos)}`).toBe(false)
    expect(b.eventos).toHaveLength(3)
    // El freno de 30 por minuto, y pasado el minuto vuelve a entrar.
    for (let i = 0; i < 40; i++) manda('mia_abrir', { pantalla: 'lobby' })
    expect(b.eventos).toHaveLength(30)
    t += 61_000
    expect(manda('mia_mostrar', { via: 'cfg' })).toBe(true)
  })
})
