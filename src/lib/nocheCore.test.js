import { describe, expect, it } from 'vitest'
import { desfaseDe, proximoCambio, textoNoche, tramoNoche } from './nocheCore'

const MIN = 60 * 1000, HORA = 60 * MIN, DIA = 24 * HORA
const D = Date.UTC(2026, 11, 12, 22, 0)        // 16:00 de Chicago, la primera Noche
const H = D + 4 * HORA
const antes = { activa: false, desde: D, hasta: H, proxima_desde: D }
const durante = { activa: true, desde: D, hasta: H, proxima_desde: D + 7 * DIA }
const fmt = { hora: (ms) => `h${(ms - D) / HORA}`, dia: () => 'sáb' }

describe('NOC-1 · tramoNoche: el grano, como «Cierra en…»', () => {
  it('días hacia arriba con mínimo 2, horas de 1 a 24, minutos, «menos de 1 min»', () => {
    expect(tramoNoche(antes, D - 4 * DIA)).toMatchObject({ tramo: 'lejos', n: 4 })
    expect(tramoNoche(antes, D - 3 * DIA - 1)).toMatchObject({ tramo: 'lejos', n: 4 })
    expect(tramoNoche(antes, D - 24 * HORA - 1)).toMatchObject({ tramo: 'lejos', n: 2 })
    expect(tramoNoche(antes, D - 24 * HORA)).toMatchObject({ tramo: 'horas', n: 24 })
    expect(tramoNoche(antes, D - 3 * HORA)).toMatchObject({ tramo: 'horas', n: 3 })
    expect(tramoNoche(antes, D - HORA)).toMatchObject({ tramo: 'horas', n: 1 })
    expect(tramoNoche(antes, D - HORA + 1)).toMatchObject({ tramo: 'minutos', n: 60 })
    expect(tramoNoche(antes, D - 25 * MIN)).toMatchObject({ tramo: 'minutos', n: 25 })
    expect(tramoNoche(antes, D - MIN)).toMatchObject({ tramo: 'minutos', n: 1 })
    expect(tramoNoche(antes, D - 40 * 1000)).toMatchObject({ tramo: 'ya' })
  })
  it('durante: «hasta las…» con más de 1 h; «cierra en n min» después; fuera tras el fin', () => {
    expect(tramoNoche(durante, H - (2 * HORA + 10 * MIN))).toMatchObject({ tramo: 'dentro', objetivo: H })
    expect(tramoNoche(durante, H - HORA)).toMatchObject({ tramo: 'cierra', n: 60 })
    expect(tramoNoche(durante, H - 20 * MIN)).toMatchObject({ tramo: 'cierra', n: 20 })
    expect(tramoNoche(durante, H - 1)).toMatchObject({ tramo: 'cierra', n: 1 })
    expect(tramoNoche(durante, H)).toMatchObject({ tramo: 'lejos', objetivo: D + 7 * DIA })
  })
  it('sin fila, sin próxima (interruptor apagado) o sin hora: no hay franja', () => {
    expect(tramoNoche(null, D)).toBeNull()
    expect(tramoNoche({ activa: false, proxima_desde: null }, D)).toBeNull()
    expect(tramoNoche(antes, Number.NaN)).toBeNull()
  })
})

describe('NOC-1 · proximoCambio: el instante del único temporizador', () => {
  it('es el primer instante en que el texto cambia, nunca antes', () => {
    expect(proximoCambio(antes, D - 4 * DIA)).toBe(D - 3 * DIA)
    expect(proximoCambio(antes, D - 30 * HORA)).toBe(D - 24 * HORA)
    expect(proximoCambio(antes, D - 3 * HORA)).toBe(D - 2 * HORA)
    expect(proximoCambio(antes, D - 25 * MIN)).toBe(D - 24 * MIN)
    expect(proximoCambio(antes, D - 40 * 1000)).toBe(D)
    expect(proximoCambio(durante, H - (2 * HORA + 10 * MIN))).toBe(H - HORA)
    expect(proximoCambio(durante, H - 20 * MIN)).toBe(H - 19 * MIN)
  })
  it('recorre una tarde entera sin saltarse un cambio ni repetir uno', () => {
    let t = D - 3 * DIA - 5 * HORA
    let cambios = 0
    while (t < D) {
      const p = proximoCambio(antes, t)
      expect(p).toBeGreaterThan(t)
      if (p < D) expect(textoNoche(antes, p, fmt)).not.toEqual(textoNoche(antes, p - 1, fmt))
      t = p
      cambios++
    }
    // 4→3→2 días, 24 h … 1 h, 60 … 1 min, «ya» y el inicio: nunca un tic por segundo.
    expect(cambios).toBeLessThan(3 + 24 + 60 + 3)
  })
})

describe('NOC-1 · textoNoche y el desfase', () => {
  it('las claves y las variables de cada tramo', () => {
    expect(textoNoche(antes, D - 4 * DIA, fmt)).toEqual({ tramo: 'lejos', clave: 'noc.franja.lejos', vars: { n: 4, hora: 'h0', dia: 'sáb' } })
    expect(textoNoche(antes, D - 25 * MIN, fmt)).toEqual({ tramo: 'minutos', clave: 'noc.franja.minutos', vars: { n: 25 } })
    expect(textoNoche(antes, D - 1000, fmt)).toEqual({ tramo: 'ya', clave: 'noc.franja.ya', vars: {} })
    expect(textoNoche(durante, D + HORA, fmt)).toEqual({ tramo: 'dentro', clave: 'noc.franja.dentro', vars: { hora: 'h4' } })
  })
  it('el reloj del aparato no cuenta: el desfase lo lleva a la hora del servidor', () => {
    const servidor = D - 3 * HORA
    const adelantado = servidor + 2 * DIA
    expect(adelantado + desfaseDe(servidor, adelantado)).toBe(servidor)
    expect(desfaseDe(Number.NaN, adelantado)).toBe(0)
  })
})
