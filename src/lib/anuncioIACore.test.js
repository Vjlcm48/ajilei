import { describe, it, expect, vi, afterEach } from 'vitest'
import { CADA_MANOS_IA, llevaPausaIA, relojALaVista, vivosTrasAnte } from './anuncioIACore.js'
import { PHASES, createInitialState, startHand } from '../engine/gameEngine.js'
import { OMITIR_MS } from './sumaCore.js'
import { PAUSA_ANUNCIO_MS } from '../config/esperas.js'

// ── ANU-1 · La pausa de anuncio contra las IAS (AJILEI_ANU-1_Tanda_v1.1.md §2.1) ──

afterEach(() => { vi.restoreAllMocks() })

const NORMAL = { premium: false, guiada: false, contraPersonas: false, sigueLaMesa: true }
const salen = (extra = {}, cada) => Array.from({ length: 30 }, (_, i) => i + 1)
  .filter((mano) => llevaPausaIA({ ...NORMAL, ...extra, mano }, cada))

describe('ANU-1 · D-1 · la cadencia', () => {
  it('tras las manos 7, 14, 21 y 28; ni en la 6 ni en la 8', () => {
    expect(CADA_MANOS_IA).toBe(7)
    expect(salen()).toEqual([7, 14, 21, 28])
    expect(llevaPausaIA({ ...NORMAL, mano: 6 })).toBe(false)
    expect(llevaPausaIA({ ...NORMAL, mano: 8 })).toBe(false)
  })
  it('una mano que no es un entero positivo no lleva pausa', () => {
    for (const mano of [0, -7, 7.5, null, undefined, '7', NaN]) expect(llevaPausaIA({ ...NORMAL, mano }), String(mano)).toBe(false)
  })
  it('el mando de desarrollo solo cambia la cadencia', () => {
    expect(salen({}, 2).slice(0, 4)).toEqual([2, 4, 6, 8])
    expect(salen({ premium: true }, 2)).toEqual([])
  })
})

describe('ANU-1 · D-2 · cuándo no sale nunca', () => {
  it('Premium, guiada, entre personas y mesa que termina', () => {
    for (const extra of [{ premium: true }, { guiada: true }, { contraPersonas: true }, { sigueLaMesa: false }]) {
      expect(salen(extra), JSON.stringify(extra)).toEqual([])
    }
  })
  it('INV-97 · solo `true` es Premium: un error o una lectura que no llegó, no', () => {
    for (const premium of [false, null, undefined, 'true', 1, {}]) expect(salen({ premium }), String(premium)).toEqual([7, 14, 21, 28])
  })
})

describe('ANU-1 · D-4 · «¿termina la mesa?» es la regla de `startHand`, sin barajar', () => {
  const UNIT = 50
  const mesa = (fichas) => ({
    ...createInitialState(UNIT, fichas.map((chips, i) => ({ name: `J${i}`, chips: Math.max(chips, UNIT), isHuman: i === 0 }))),
    handCount: 7,
  })
  const con = (fichas, fuera = []) => {
    const g = mesa(fichas)
    return { ...g, players: g.players.map((p, i) => ({ ...p, chips: fichas[i], eliminated: fuera.includes(i) })) }
  }
  // Justo el ante, una ficha menos, cero, fuera con fichas, la media apuesta de una pila impar.
  const CASOS = [
    [[500, 500]], [[500, 50]], [[500, 49]], [[500, 0]], [[49, 500]], [[49, 49]],
    [[500, 25, 50]], [[500, 25, 49]], [[500, 500, 500], [1]], [[500, 500, 500], [1, 2]],
    [[500, 0, 75, 50, 49]], [[50, 50, 50, 50, 50]], [[500, 0, 0, 0, 0]], [[500, 0, 0, 0, 50]],
  ]

  it('coincide con los vivos y con el fin de mesa de `startHand` en todos los casos', () => {
    for (const [fichas, fuera] of CASOS) {
      const g = con(fichas, fuera)
      const vivos = vivosTrasAnte(g)
      const n = startHand(g)
      const caso = JSON.stringify([fichas, fuera ?? []])
      expect(n.aliveCount, caso).toBe(vivos)
      expect(n.phase === PHASES.GAME_OVER, caso).toBe(vivos <= 1)
    }
  })

  it('INV-82 · ni `vivosTrasAnte` ni `llevaPausaIA` tocan el azar, ni cambian la mesa', () => {
    const azar = vi.spyOn(Math, 'random')
    const cripto = vi.spyOn(globalThis.crypto, 'getRandomValues')
    const g = con([500, 0, 75, 50, 49])
    const antes = JSON.stringify(g)
    for (let mano = 1; mano <= 21; mano++) llevaPausaIA({ ...NORMAL, mano, sigueLaMesa: vivosTrasAnte(g) > 1 })
    expect(azar).not.toHaveBeenCalled()
    expect(cripto).not.toHaveBeenCalled()
    expect(JSON.stringify(g)).toBe(antes)
  })
})

describe('ANU-1 · D-7 · el reloj solo corre con la página a la vista', () => {
  // Un reloj de mentira: `avanza` mueve la hora y dispara lo programado que ya venció.
  function banco() {
    let hora = 0, n = 0
    const cola = new Map()
    return {
      ahora: () => hora,
      programar: (fn, ms) => { cola.set(++n, { fn, a: hora + ms }); return n },
      cancelar: (id) => cola.delete(id),
      avanza(ms) {
        const fin = hora + ms
        for (;;) {
          const listos = [...cola].filter(([, t]) => t.a <= fin).sort((x, y) => x[1].a - y[1].a)
          if (listos.length === 0) break
          const [id, t] = listos[0]
          cola.delete(id)
          hora = t.a
          t.fn()
        }
        hora = fin
      },
      enCola: () => cola.size,
    }
  }
  const monta = () => {
    const b = banco(), visto = []
    const reloj = relojALaVista([
      [OMITIR_MS, () => visto.push('omitir')],
      [PAUSA_ANUNCIO_MS, () => visto.push('tope')],
    ], b)
    return { b, visto, reloj }
  }

  it('a la vista: «Omitir» a los 5 s y el tope a los 30 s', () => {
    const { b, visto, reloj } = monta()
    reloj.arranca()
    b.avanza(4999); expect(visto).toEqual([])
    b.avanza(1); expect(visto).toEqual(['omitir'])
    b.avanza(24999); expect(visto).toEqual(['omitir'])
    b.avanza(1); expect(visto).toEqual(['omitir', 'tope'])
    expect(reloj.ms()).toBe(30000)
  })

  it('a oscuras no avanza, y al volver sigue donde iba', () => {
    const { b, visto, reloj } = monta()
    reloj.arranca()
    b.avanza(3000)
    reloj.para()
    expect(b.enCola()).toBe(0)
    b.avanza(60000)
    expect(visto).toEqual([])
    expect(reloj.ms()).toBe(3000)
    reloj.arranca()
    b.avanza(1999); expect(visto).toEqual([])
    b.avanza(1); expect(visto).toEqual(['omitir'])
    reloj.para(); b.avanza(60000); reloj.arranca()
    b.avanza(24999); expect(visto).toEqual(['omitir'])
    b.avanza(1); expect(visto).toEqual(['omitir', 'tope'])
  })

  it('`arranca` y `para` repetidos no duplican ni pierden nada', () => {
    const { b, visto, reloj } = monta()
    reloj.para()
    reloj.arranca(); reloj.arranca()
    expect(b.enCola()).toBe(2)
    b.avanza(6000)
    reloj.para(); reloj.para()
    expect(reloj.ms()).toBe(6000)
    expect(visto).toEqual(['omitir'])
    reloj.arranca(); b.avanza(24000)
    expect(visto).toEqual(['omitir', 'tope'])
  })
})
