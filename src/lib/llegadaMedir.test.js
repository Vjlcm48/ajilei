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

describe('LLE-1 · el espejo: cliente, banco imitado y SQL admiten lo mismo', () => {
  const dir = join(RAIZ, 'supabase/migrations')
  const deMigracion = (trozo) => readFileSync(join(dir, readdirSync(dir).find((f) => f.includes(trozo))), 'utf8').match(/as \$fn\$[\s\S]*?\$fn\$;/)[0]
  const cuerpo = deMigracion('lle1_eventos')
  const listaDe = (c) => c.match(/p_tipo not in \(([^)]+)\)/)[1]

  it('la lista blanca: los cuatro DELANTE, y detrás la de ANU-1 letra por letra', () => {
    const lista = listaDe(cuerpo)
    expect(lista).toBe(`${TIPOS_LLEGADA.map((t) => `'${t}'`).join(', ')}, ${listaDe(deMigracion('anu1_eventos'))}`)
    expect([...lista.matchAll(/'([a-z_]+)'/g)].map((m) => m[1])).toEqual(Object.keys(EVENTOS_CLIENTE_SQL))
  })
  it('lo demás del cuerpo es el de ANU-1: solo se le suma la validación de los cuatro', () => {
    const sinLista = (c) => c.replace(listaDe(c), '…')
    const propio = sinLista(cuerpo).replace(/ {2}-- LLE-1 · D-6[\s\S]*?end if;\n\n/, '')
    expect(propio).toBe(sinLista(deMigracion('anu1_eventos')))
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
