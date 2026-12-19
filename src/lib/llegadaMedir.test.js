import { describe, it, expect, vi } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { RAIZ } from '../../scripts/arnes/fuente.mjs'
import { crearBanco, EVENTOS_CLIENTE_SQL } from '../dev/bancoImitado.js'

// `supabase.js` lanza al importarse sin las variables de entorno (molde de `miaApi.test.js`).
vi.mock('./supabase', () => ({ supabase: { rpc: () => Promise.resolve({}) } }))
const { TIPOS_LLEGADA, VIAS_LLEGADA, datosLlegada, medirLlegada } = await import('./llegadaMedir.js')

describe('LLE-1 · los cuatro eventos de La llegada (D-6)', () => {
  it('cada uno, con su vía y nada más; otro tipo u otra vía no salen', () => {
    for (const tipo of TIPOS_LLEGADA) for (const via of VIAS_LLEGADA) expect(datosLlegada(tipo, via)).toEqual({ via })
    for (const tipo of ['constancia_recordatorio', 'llegada', 'mia_abrir', undefined]) expect(datosLlegada(tipo, 'lobby'), String(tipo)).toBeNull()
    for (const via of ['cfg', 'Lobby', '', null, undefined]) expect(datosLlegada('llegada_lobby', via), String(via)).toBeNull()
  })
  it('manda por `registrar_evento`, nada si no pasa el filtro, y un fallo de red no lanza', () => {
    const rpc = vi.fn(() => Promise.resolve({ data: true }))
    medirLlegada('llegada_regalo', 'sala', { rpc })
    medirLlegada('llegada_regalo', 'otra', { rpc })
    expect(rpc.mock.calls).toEqual([['registrar_evento', { p_tipo: 'llegada_regalo', p_datos: { via: 'sala' } }]])
    expect(() => medirLlegada('llegada_lobby', 'lobby', { rpc: () => { throw new Error('red') } })).not.toThrow()
  })
})

// GEN-1 · el cuerpo que se lee es el VIGENTE: el de la última migración que redefine
// `registrar_evento` (hoy `gen1_invitacion`, que pone `invitacion_enviada` delante de los
// cuatro). Con el molde de ANU-1, lo que no es de La llegada se nombra y se aparta.
describe('LLE-1 · el espejo: cliente, banco imitado y SQL admiten lo mismo', () => {
  const dir = join(RAIZ, 'supabase/migrations')
  const leer = (f) => readFileSync(join(dir, f), 'utf8')
  const deMigracion = (trozo) => leer(readdirSync(dir).find((f) => f.includes(trozo)))
    .match(/create or replace function public\.registrar_evento[\s\S]*?as \$fn\$[\s\S]*?\$fn\$;/)[0].replace(/^[\s\S]*?(?=as \$fn\$)/, '')
  const VIGENTE = 'gen1_invitacion'
  const cuerpo = deMigracion(VIGENTE)
  const listaDe = (c) => c.match(/p_tipo not in \(([^)]+)\)/)[1]

  it('el cuerpo leído es el vigente: ninguna migración posterior redefine `registrar_evento`', () => {
    const redefinen = readdirSync(dir).filter((f) => f.endsWith('.sql') && leer(f).includes('create or replace function public.registrar_evento')).sort()
    expect(redefinen.at(-1)).toContain(VIGENTE)
  })
  it('la lista blanca: `invitacion_enviada`, los cuatro, y detrás la de ANU-1 letra por letra', () => {
    const lista = listaDe(cuerpo)
    expect(lista).toBe(`'invitacion_enviada', ${TIPOS_LLEGADA.map((t) => `'${t}'`).join(', ')}, ${listaDe(deMigracion('anu1_eventos'))}`)
    expect([...lista.matchAll(/'([a-z_]+)'/g)].map((m) => m[1])).toEqual(Object.keys(EVENTOS_CLIENTE_SQL))
  })
  it('lo demás del cuerpo es el de ANU-1: solo se le suman la validación de GEN-1 y la de los cuatro', () => {
    const sinLista = (c) => c.replace(listaDe(c), '…')
    const propio = sinLista(cuerpo).replace(/ {2}-- GEN-1 · el del enlace[\s\S]*?end if;\n\n/, '').replace(/ {2}-- LLE-1 · D-6[\s\S]*?end if;\n\n/, '')
    expect(propio).toBe(sinLista(deMigracion('anu1_eventos')))
  })
  it('GEN-1 · `invitacion_enviada`: una sola clave `via`, las tres vías, y el banco rechaza lo mismo', () => {
    expect(cuerpo).toContain("(v_datos ->> 'via') in ('share', 'wa', 'copiar')")
    expect(EVENTOS_CLIENTE_SQL.invitacion_enviada).toEqual(['via'])
    const b = crearBanco({ ahora: () => 1e12 })
    const manda = (p_datos) => b.llamar('registrar_evento', { p_tipo: 'invitacion_enviada', p_datos })
    for (const via of ['share', 'wa', 'copiar']) expect(manda({ via }), via).toBe(true)
    for (const datos of [{}, { via: 'lobby' }, { via: 'WA' }, { via: null }, { via: 'wa', codigo: 'ABC234' }, { canal: 'wa' }])
      expect(manda(datos), JSON.stringify(datos)).toBe(false)
    expect(b.eventos.map((e) => e.datos.via)).toEqual(['share', 'wa', 'copiar'])
  })
  it('las vías son las del cliente', () => {
    expect(cuerpo).toContain(`(v_datos ->> 'via') in (${VIAS_LLEGADA.map((v) => `'${v}'`).join(', ')})`)
    for (const tipo of TIPOS_LLEGADA) expect(EVENTOS_CLIENTE_SQL[tipo], tipo).toEqual(['via'])
  })
  it('el banco imitado acepta los cuatro y rechaza lo mismo que el guion', () => {
    const b = crearBanco({ ahora: () => 1e12 })
    const manda = (p_tipo, p_datos) => b.llamar('registrar_evento', { p_tipo, p_datos })
    for (const tipo of TIPOS_LLEGADA) for (const via of VIAS_LLEGADA) expect(manda(tipo, { via }), `${tipo} ${via}`).toBe(true)
    expect(b.eventos).toHaveLength(8)
    for (const [tipo, datos] of [
      ['llegada_mostrada', {}], ['llegada_mostrada', { via: 'cfg' }], ['llegada_regalo', { via: 'Lobby' }],
      ['llegada_aprende', { via: null }], ['llegada_lobby', { via: 'sala', texto: 'hola' }], ['llegada_lobby', { pantalla: 'lobby' }],
      ['llegada_lobby', ['sala']], ['llegada_otra', { via: 'lobby' }], ['constancia_recordatorio', { via: 'lobby' }],
    ]) expect(manda(tipo, datos), `${tipo} ${JSON.stringify(datos)}`).toBe(false)
    expect(b.eventos).toHaveLength(8)
  })
})
