// ── RNK-2 · La API de la ventana, contra la API real y el banco imitado ─────
// Rector: AJILEI_RNK-2_T1_v1.0.md §2 B.1 y B.2 (contrato único, ECO-1c).
import { describe, it, expect } from 'vitest'
import { crearRankingApi, INVALIDO, SIN_RED, RANKINGS, traducirMio } from './rankingApi'
import { conVentana, traducirSemana, traducirMioSemana, VENTANAS } from './rankingVentanaApi'
import { crearBanco } from '../dev/bancoImitado'

const T = Date.parse('2026-11-28T12:00:00Z')

// La API real sobre el banco, contando lo que sale a la red.
function montar({ semana = true, falla = null } = {}) {
  const b = crearBanco({ ahora: () => T, usuario: 'Yo_Mismo', sembrados: [
    { username: 'Uno_Uno', puntos: 30, saldo: 100 }, { username: 'Dos_Dos', puntos: 20, saldo: 900 },
  ] })
  if (semana) b.sembrarSemana('Uno_Uno', { puntos: 5, puntosEn: T - 1000, entro: 4800, entroEn: T - 1000 })
  const llamadas = []
  const cliente = {
    rpc(nombre, params) {
      llamadas.push({ nombre, params })
      if (falla === nombre) return Promise.resolve({ data: null, error: { code: 'PGRST000', message: 'caída' } })
      return b.rpc(nombre, params)
    },
  }
  const api = crearRankingApi(cliente, { tope: 1000 })
  return { b, api, v: conVentana(api), llamadas }
}

describe('RNK-2 · conVentana', () => {
  it('dos ventanas; las copias de RANKINGS e INVALIDO dicen lo mismo que rankingApi', async () => {
    expect(VENTANAS).toEqual(['siempre', 'semana'])
    const { v } = montar()
    for (const r of RANKINGS) expect((await v.top(r, 'semana')).ok).toBe(true)
    expect(await v.top('otra', 'semana')).toEqual({ ok: false, motivo: INVALIDO })
  })

  it('«De siempre» es la API de hoy, sin un byte de diferencia en lo que pide', async () => {
    const { v, api, llamadas } = montar()
    const [a, b] = [await v.top('maestros', 'siempre'), await api.top('maestros')]
    expect(a).toEqual(b)
    const m = await v.mio('maestros')
    expect(m.semana).toBe(null)
    expect(llamadas.map((x) => x.nombre)).toEqual(['ranking_top', 'ranking_top', 'ranking_mio'])
    expect(llamadas[0].params).toEqual({ p_ranking: 'maestros' })
  })

  it('«Esta semana» llama a las hermanas, sin p_atras, con las filas de ranking_top', async () => {
    const { v, llamadas } = montar()
    const top = await v.top('maestros', 'semana')
    expect(top).toMatchObject({ ok: true, filas: [{ puesto: 1, username: 'Uno_Uno', cifra: 5, esTu: false }] })
    await v.mio('fortunas', 'semana')
    expect(llamadas).toEqual([
      { nombre: 'ranking_semana_top', params: { p_ranking: 'maestros' } },
      { nombre: 'ranking_semana_mio', params: { p_ranking: 'fortunas' } },
    ])
  })

  it('sin fila esta semana, la ventana llega igual (mio: null y semana llena)', async () => {
    const { v } = montar()
    const r = await v.mio('maestros', 'semana')
    expect(r).toEqual({ ok: true, mio: null, semana: { desde: Date.parse('2026-11-23T06:00:00Z'), hasta: Date.parse('2026-11-30T06:00:00Z') } })
  })

  it('con fila, el mismo `mio` que hoy (puesto, total, franja, cifra)', async () => {
    const { b, v } = montar()
    b.sembrarSemana('Yo_Mismo', { puntos: 9, puntosEn: T - 50 })
    const r = await v.mio('maestros', 'semana')
    expect(r.mio).toEqual({ puesto: 1, total: 2, franja: 50, cifra: 9, premium: false })
  })

  it('la semana vacía: cero filas, y la ventana', async () => {
    const { v } = montar({ semana: false })
    expect(await v.top('fortunas', 'semana')).toEqual({ ok: true, filas: [] })
    expect((await v.mio('fortunas', 'semana')).semana).not.toBe(null)
  })

  it('una ventana o un ranking que no existen no salen a la red', async () => {
    const { v, llamadas } = montar()
    expect(await v.top('maestros', 'mes')).toEqual({ ok: false, motivo: INVALIDO })
    expect(await v.mio('maestros', 'mes')).toEqual({ ok: false, motivo: INVALIDO })
    expect(await v.top('otra', 'semana')).toEqual({ ok: false, motivo: INVALIDO })
    expect(llamadas).toEqual([])
  })

  it('sin red: el mismo `sinred` de siempre', async () => {
    const { v } = montar({ falla: 'ranking_semana_mio' })
    expect(await v.mio('maestros', 'semana')).toEqual({ ok: false, motivo: SIN_RED })
  })

  it('ahora(): la hora del servidor en ms; sin red, NaN', async () => {
    expect(await montar().v.ahora()).toBe(T)
    expect(await montar({ falla: 'ahora' }).v.ahora()).toBeNaN()
  })
})

describe('RNK-2 · la copia de traducirMio (el trozo no importa de la entrada)', () => {
  it('dice lo mismo que rankingApi.traducirMio', () => {
    const casos = [
      [{ puesto: 3, total: 9, franja: 35, cifra: '4800' }], [{ puesto: null, total: null, franja: null, cifra: null }],
      [{ puesto: '2', total: '5', franja: 40, cifra: 1300 }], [{ puesto: 1.5 }], [], null, undefined, { puesto: 7, total: 7, franja: 100, cifra: 1 },
      [{ puesto: 4, total: null, franja: undefined, cifra: 'x' }],
      [{ puesto: 5, total: 9, franja: 60, cifra: 2, premium: true }], [{ puesto: 5, total: 9, franja: 60, cifra: 2, premium: 'true' }],
    ]
    for (const c of casos) expect(traducirMioSemana(c)).toEqual(traducirMio(c))
  })
})

describe('RNK-2 · traducirSemana', () => {
  it('desde y hasta a ms; sin ventana o al revés, null', () => {
    expect(traducirSemana([{ desde: '2026-11-23T06:00:00+00:00', hasta: '2026-11-30T06:00:00+00:00' }]))
      .toEqual({ desde: Date.parse('2026-11-23T06:00:00Z'), hasta: Date.parse('2026-11-30T06:00:00Z') })
    expect(traducirSemana([])).toBe(null)
    expect(traducirSemana(null)).toBe(null)
    expect(traducirSemana([{ desde: '2026-11-30T06:00:00Z', hasta: '2026-11-23T06:00:00Z' }])).toBe(null)
  })
})
