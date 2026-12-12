// ── RNK-2 · La ventana ──────────────────────────────────────────────────────
// Rector: AJILEI_RNK-2_T1_v1.0.md §0 y §2 B.3.
import { describe, it, expect } from 'vitest'
import { VENTANA_INICIAL, textoCierra, desfaseDe, claveSub, estadoConVentana as estadoDe, textoBandaConVentana as textoBanda } from './rankingsVentanaCore'
import { VENTANAS } from '../lib/rankingVentanaApi'
import { TEXTOS_RNK_ES } from '../config/textos.rnk.es'
import { TEXTOS_ES } from '../config/textos.es'

const ok = (filas) => ({ ok: true, filas })
const mioOk = (mio) => ({ ok: true, mio })
const H = 3_600_000
const D = 24 * H

describe('RNK-2 · ventana', () => {
  it('dos ventanas, y abre en la semana', () => {
    expect(VENTANAS).toEqual(['siempre', 'semana'])
    expect(VENTANA_INICIAL).toBe('semana')
  })

  it('los subtítulos: «De siempre» los de hoy; la semana, los suyos (y existen)', () => {
    expect(claveSub('maestros')).toBe('rnk.sub.maestros')
    expect(claveSub('fortunas', 'siempre')).toBe('rnk.sub.fortunas')
    expect(claveSub('maestros', 'semana')).toBe('rnk.sub.maestros.semana')
    expect(claveSub('fortunas', 'semana')).toBe('rnk.sub.fortunas.semana')
    // ANU-1 · D-16 · los dos de Fortunas, sellados el 2026-12-11. El de la semana es el más
    // largo de los cuatro: es el que reserva la caja (`.rnk-sub`, `rankings.css`).
    expect(TEXTOS_ES['rnk.sub.fortunas']).toBe('Lo que tienes hoy en Heptacoins.')
    const semana = TEXTOS_RNK_ES['rnk.sub.fortunas.semana']
    expect(semana).toBe('Todo lo que sumaste esta semana: videos, bonos, premios, compras y ganancias en la mesa. Lo que pierdes no resta.')
    for (const otro of [TEXTOS_ES['rnk.sub.maestros'], TEXTOS_ES['rnk.sub.fortunas'], TEXTOS_RNK_ES['rnk.sub.maestros.semana']]) {
      expect(otro.length).toBeLessThan(semana.length)
    }
  })

  it('en la semana, también Fortunas puede estar vacía; de siempre no', () => {
    expect(estadoDe({ ranking: 'fortunas', ventana: 'semana', top: ok([]), mio: mioOk(null) })).toBe('vacio')
    expect(estadoDe({ ranking: 'maestros', ventana: 'semana', top: ok([]), mio: mioOk(null) })).toBe('vacio')
    expect(estadoDe({ ranking: 'fortunas', ventana: 'siempre', top: ok([]), mio: mioOk(null) })).toBe('listo')
    expect(estadoDe({ ranking: 'fortunas', top: ok([]), mio: mioOk(null) })).toBe('listo')
  })

  it('la banda sin fila en la semana, cada pestaña con su frase', () => {
    expect(textoBanda({ ranking: 'maestros', mio: null, ventana: 'semana' })).toEqual({ clave: 'rnk.tu.vacio.semana.maestros', vars: {} })
    expect(textoBanda({ ranking: 'fortunas', mio: null, ventana: 'semana' })).toEqual({ clave: 'rnk.tu.vacio.semana.fortunas', vars: {} })
    // Con fila, la de hoy (con el total de la semana).
    expect(textoBanda({ ranking: 'fortunas', mio: { puesto: 3, total: 9, franja: 35, cifra: 4800 }, ventana: 'semana' }))
      .toEqual({ clave: 'rnk.tu.puesto', vars: { n: '3' } })
  })
})

describe('RNK-2 · textoCierra (V1 C)', () => {
  const t0 = Date.UTC(2026, 10, 28, 12)
  it('más de 24 h: días hacia arriba', () => {
    expect(textoCierra(t0 + 3 * D, t0)).toEqual({ clave: 'rnk.cierra.dias', vars: { n: 3 } })
    expect(textoCierra(t0 + 2 * D + 1, t0)).toEqual({ clave: 'rnk.cierra.dias', vars: { n: 3 } })
    expect(textoCierra(t0 + D + 1, t0)).toEqual({ clave: 'rnk.cierra.dias', vars: { n: 2 } })
  })
  it('24 h justas ya son horas; de 1 a 24 h, horas hacia arriba', () => {
    expect(textoCierra(t0 + D, t0)).toEqual({ clave: 'rnk.cierra.horas', vars: { n: 24 } })
    expect(textoCierra(t0 + 4 * H + 1, t0)).toEqual({ clave: 'rnk.cierra.horas', vars: { n: 5 } })
    expect(textoCierra(t0 + H, t0)).toEqual({ clave: 'rnk.cierra.horas', vars: { n: 1 } })
  })
  it('menos de 1 h, 0 o ya pasado: «menos de 1 h»', () => {
    expect(textoCierra(t0 + H - 1, t0)).toEqual({ clave: 'rnk.cierra.menos', vars: {} })
    expect(textoCierra(t0 + 40 * 60_000, t0)).toEqual({ clave: 'rnk.cierra.menos', vars: {} })
    expect(textoCierra(t0, t0)).toEqual({ clave: 'rnk.cierra.menos', vars: {} })
    expect(textoCierra(t0 - 5, t0)).toEqual({ clave: 'rnk.cierra.menos', vars: {} })
  })
  it('sin `hasta`, nada', () => {
    expect(textoCierra(null, t0)).toBe(null)
    expect(textoCierra(undefined, t0)).toBe(null)
  })
  it('«1 día» no sale nunca: con más de 24 h el mínimo es 2 días', () => {
    for (let ms = D + 1; ms <= 2 * D; ms += H / 4) expect(textoCierra(t0 + ms, t0).vars.n).toBe(2)
  })
  it('las tres claves existen, y las de cifra llevan su hueco', () => {
    for (const k of ['rnk.cierra.dias', 'rnk.cierra.horas', 'rnk.cierra.menos']) expect(typeof TEXTOS_RNK_ES[k]).toBe('string')
    expect(TEXTOS_RNK_ES['rnk.cierra.dias']).toContain('{n}')
    expect(TEXTOS_RNK_ES['rnk.cierra.horas']).toContain('{n}')
  })
})

describe('RNK-2 · el desfase del reloj', () => {
  const t0 = Date.UTC(2026, 10, 28, 12)
  it('servidor − local; sin hora del servidor, 0', () => {
    expect(desfaseDe(t0 + 5000, t0)).toBe(5000)
    expect(desfaseDe(t0 - 2 * D, t0)).toBe(-2 * D)
    expect(desfaseDe(NaN, t0)).toBe(0)
    expect(desfaseDe(null, t0)).toBe(0)
  })
  it('un teléfono con el reloj dos días adelantado sigue diciendo lo del servidor', () => {
    const hasta = t0 + 3 * D - 60_000
    const local = t0 + 2 * D
    expect(textoCierra(hasta, local + desfaseDe(t0, local))).toEqual({ clave: 'rnk.cierra.dias', vars: { n: 3 } })
  })
})

describe('RNK-2 · los textos de la ventana', () => {
  it('son exactamente los que usa la pantalla (ninguno sin uso)', () => {
    expect(Object.keys(TEXTOS_RNK_ES).sort()).toEqual([
      ...VENTANAS.map((v) => `rnk.ventana.${v}`), 'rnk.ventana',
      claveSub('maestros', 'semana'), claveSub('fortunas', 'semana'),
      'rnk.cierra.dias', 'rnk.cierra.horas', 'rnk.cierra.menos',
      textoBanda({ ranking: 'maestros', mio: null, ventana: 'semana' }).clave,
      textoBanda({ ranking: 'fortunas', mio: null, ventana: 'semana' }).clave,
    ].sort())
  })
})
