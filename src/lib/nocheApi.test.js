// NOC-1 · T1 §C.2 · la API de la franja: traduce la fila de `noche_estado()` y nunca rechaza.
// NOC-2: la fila trae `proxima_hasta`; los estados imitados son los momentos de la NOC-2.
import { describe, expect, it } from 'vitest'
import { crearNocheApi, traducirNoche } from './nocheApi'
import { crearBanco } from '../dev/bancoImitado'
import { ESTADOS_NOC, respuestaNoche } from '../dev/nocheImitada'

describe('NOC-1 · traducirNoche', () => {
  it('la fila de PostgREST (lista de una, instantes ISO) → ms', () => {
    for (const estado of Object.keys(ESTADOS_NOC)) {
      const f = ESTADOS_NOC[estado]()
      expect(traducirNoche(respuestaNoche(f)), estado).toEqual(f)
    }
  })
  it('NOC-2 · lee `proxima_hasta`: en curso, el fin de la de la semana que viene', () => {
    const f = ESTADOS_NOC.encendida()
    expect(f.proxima_hasta - f.proxima_desde).toBe(4 * 60 * 60 * 1000)
    expect(f.proxima_hasta).toBe(f.hasta + 7 * 24 * 60 * 60 * 1000)
    expect(traducirNoche(respuestaNoche(f)).proxima_hasta).toBe(f.proxima_hasta)
    expect(traducirNoche([{ ...respuestaNoche(f)[0], proxima_hasta: '2026-12-20T02:00:00Z' }]).proxima_hasta)
      .toBe(Date.UTC(2026, 11, 20, 2))
  })
  it('NOC-2 · una base de antes del push (sin `proxima_hasta`): llega null, no rompe', () => {
    const vieja = { ...respuestaNoche(ESTADOS_NOC.semana())[0] }
    delete vieja.proxima_hasta
    expect(traducirNoche([vieja])).toEqual({ ...ESTADOS_NOC.semana(), proxima_hasta: null })
  })
  it('apagada: todo nulo menos `ahora`, y `activa` false', () => {
    expect(traducirNoche([{ activa: false, desde: null, hasta: null, proxima_desde: null, ahora: '2026-12-01T00:00:00Z', proxima_hasta: null }]))
      .toEqual({ activa: false, desde: null, hasta: null, proxima_desde: null, ahora: Date.UTC(2026, 11, 1), proxima_hasta: null })
  })
  it('sin fila o sin forma: null', () => {
    expect(traducirNoche([])).toBe(null)
    expect(traducirNoche(null)).toBe(null)
    expect(traducirNoche('x')).toBe(null)
  })
  it('`activa` solo es verdad con `true`; un instante ilegible es null', () => {
    expect(traducirNoche({ activa: 'true', desde: 'mañana', hasta: null, proxima_desde: null, ahora: null, proxima_hasta: 'luego' }))
      .toEqual({ activa: false, desde: null, hasta: null, proxima_desde: null, ahora: null, proxima_hasta: null })
  })
})

describe('NOC-1 · crearNocheApi', () => {
  it('lee `noche_estado` y nada más', async () => {
    const llamadas = []
    const api = crearNocheApi({ rpc: async (n, p) => { llamadas.push([n, p]); return { data: respuestaNoche(ESTADOS_NOC.semana()), error: null } } })
    expect(await api.estado()).toEqual(ESTADOS_NOC.semana())
    expect(llamadas).toEqual([['noche_estado', undefined]])
  })
  it('nunca rechaza: error de la base, excepción del SDK → null', async () => {
    expect(await crearNocheApi({ rpc: async () => ({ data: null, error: { message: 'x' } }) }).estado()).toBe(null)
    expect(await crearNocheApi({ rpc: async () => { throw new Error('sin red') } }).estado()).toBe(null)
  })
  it('contra el banco imitado: apagada al nacer, y la fila del mando', async () => {
    const b = crearBanco({ ahora: () => Date.UTC(2026, 11, 1) })
    const api = crearNocheApi(b)
    expect(await api.estado()).toEqual({ activa: false, desde: null, hasta: null, proxima_desde: null, ahora: Date.UTC(2026, 11, 1), proxima_hasta: null })
    b.fijarNoche(ESTADOS_NOC.sabado)
    expect(await api.estado()).toEqual(ESTADOS_NOC.sabado())
  })
})
