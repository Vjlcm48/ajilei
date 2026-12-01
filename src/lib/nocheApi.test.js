// NOC-1 · T1 §C.2 · la API de la franja: traduce la fila de `noche_estado()` y nunca rechaza.
import { describe, expect, it } from 'vitest'
import { crearNocheApi, traducirNoche } from './nocheApi'
import { crearBanco } from '../dev/bancoImitado'
import { ESTADOS_NOC, respuestaNoche } from '../dev/nocheImitada'

describe('NOC-1 · traducirNoche', () => {
  it('la fila de PostgREST (lista de una, instantes ISO) → ms', () => {
    const f = ESTADOS_NOC.dentro()
    expect(traducirNoche(respuestaNoche(f))).toEqual(f)
  })
  it('apagada: todo nulo menos `ahora`, y `activa` false', () => {
    expect(traducirNoche([{ activa: false, desde: null, hasta: null, proxima_desde: null, ahora: '2026-12-01T00:00:00Z' }]))
      .toEqual({ activa: false, desde: null, hasta: null, proxima_desde: null, ahora: Date.UTC(2026, 11, 1) })
  })
  it('sin fila o sin forma: null', () => {
    expect(traducirNoche([])).toBe(null)
    expect(traducirNoche(null)).toBe(null)
    expect(traducirNoche('x')).toBe(null)
  })
  it('`activa` solo es verdad con `true`; un instante ilegible es null', () => {
    expect(traducirNoche({ activa: 'true', desde: 'mañana', hasta: null, proxima_desde: null, ahora: null }))
      .toEqual({ activa: false, desde: null, hasta: null, proxima_desde: null, ahora: null })
  })
})

describe('NOC-1 · crearNocheApi', () => {
  it('lee `noche_estado` y nada más', async () => {
    const llamadas = []
    const api = crearNocheApi({ rpc: async (n, p) => { llamadas.push([n, p]); return { data: respuestaNoche(ESTADOS_NOC.lejos()), error: null } } })
    expect(await api.estado()).toEqual(ESTADOS_NOC.lejos())
    expect(llamadas).toEqual([['noche_estado', undefined]])
  })
  it('nunca rechaza: error de la base, excepción del SDK → null', async () => {
    expect(await crearNocheApi({ rpc: async () => ({ data: null, error: { message: 'x' } }) }).estado()).toBe(null)
    expect(await crearNocheApi({ rpc: async () => { throw new Error('sin red') } }).estado()).toBe(null)
  })
  it('contra el banco imitado: apagada al nacer, y la fila del mando', async () => {
    const b = crearBanco({ ahora: () => Date.UTC(2026, 11, 1) })
    const api = crearNocheApi(b)
    expect(await api.estado()).toEqual({ activa: false, desde: null, hasta: null, proxima_desde: null, ahora: Date.UTC(2026, 11, 1) })
    b.fijarNoche(ESTADOS_NOC.cierra)
    expect(await api.estado()).toEqual(ESTADOS_NOC.cierra())
  })
})
