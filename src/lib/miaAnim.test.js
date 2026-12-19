import { describe, it, expect, vi, afterEach } from 'vitest'
import {
  RUTAS_MIA, REPOSO_MS, SALUDO_MS, MARGEN_MS, SALUDO_TOTAL_MS, imagenMia, quePedirMia, relojPausable,
  SALUDO_INICIAL, cortarSaludo, saludoListo, saludoAcabado,
} from './miaAnim.js'

// ANI-1 §3.2 · el punto de verdad de las animaciones de Mia.

const CARGADO = { reposo: true, saludo: true }

describe('ANI-1 · las rutas y los tiempos', () => {
  it('D-7 · en `public/mia/`, con los nombres de los materiales (que estén, lo mira `testMia`)', () => {
    expect(RUTAS_MIA).toEqual({ reposo: '/mia/mia_reposo.webp', saludo: '/mia/mia_saludo.webp', quieta: '/mia/mia_quieta_256.png' })
  })
  it('2,5 s de reposo, 4,1 s de saludo y 0,2 de margen (D-6)', () => {
    expect([REPOSO_MS, SALUDO_MS, MARGEN_MS, SALUDO_TOTAL_MS]).toEqual([2500, 4100, 200, 4300])
  })
})

describe('ANI-1 · imagenMia: qué imagen toca', () => {
  it('D-4 · con movimiento reducido, siempre la quieta', () => {
    for (const saludando of [false, true]) {
      for (const nacida of [false, true]) {
        for (const cargado of [{}, { reposo: true }, CARGADO]) {
          expect(imagenMia({ movimientoReducido: true, saludando, nacida, cargado })).toBe('quieta')
        }
      }
    }
  })
  it('D-5 · sin el reposo decodificado, el póster', () => {
    expect(imagenMia({ cargado: {} })).toBe('poster')
    expect(imagenMia({ cargado: { saludo: true } })).toBe('poster')
    expect(imagenMia({ nacida: false, cargado: {} })).toBe('poster')
    expect(imagenMia()).toBe('poster')
  })
  it('D-2 · saludando, nacida y con el saludo listo, el saludo', () => {
    expect(imagenMia({ saludando: true, cargado: CARGADO })).toBe('saludo')
    expect(imagenMia({ saludando: true, cargado: { saludo: true } })).toBe('saludo')
  })
  it('D-2 · al terminar el saludo, el reposo', () => {
    expect(imagenMia({ saludando: false, cargado: CARGADO })).toBe('reposo')
  })
  it('D-5 · si el saludo no llegó, no se espera: reposo (o póster)', () => {
    expect(imagenMia({ saludando: true, cargado: { reposo: true } })).toBe('reposo')
    expect(imagenMia({ saludando: true, cargado: {} })).toBe('poster')
  })
  it('D-2 · mientras nace, nunca saluda', () => {
    expect(imagenMia({ nacida: false, saludando: true, cargado: CARGADO })).toBe('reposo')
  })
})

describe('ANI-1 · quePedirMia: qué se pide a la red', () => {
  it('A-5 · con «Mia · No», nada que pedir', () => {
    expect(quePedirMia({ visible: false })).toEqual([])
    expect(quePedirMia({ visible: false, movimientoReducido: true })).toEqual([])
  })
  it('D-4 · con movimiento reducido, solo la quieta', () => {
    expect(quePedirMia({ visible: true, movimientoReducido: true })).toEqual(['quieta'])
  })
  it('D-5 · si no, el reposo y detrás el saludo', () => {
    expect(quePedirMia({ visible: true })).toEqual(['reposo', 'saludo'])
  })
})

describe('ANI-1 · A-1 · D-6 · cortar un saludo lo deja fuera', () => {
  const uno = { url: 'blob:1', n: 1 }
  const dos = { url: 'blob:2', n: 2 }
  it('el saludo pedido en el corte vigente entra; al acabar, vuelve el reposo', () => {
    const e = saludoListo(SALUDO_INICIAL, 0, uno)
    expect(e).toEqual({ saludo: uno, corte: 0 })
    expect(saludoAcabado(e, 1)).toEqual({ saludo: null, corte: 0 })
  })
  it('cortado mientras se decodificaba, la decodificación tardía NO lo vuelve a pintar', () => {
    const cortado = cortarSaludo(SALUDO_INICIAL)               // se pidió en el corte 0
    expect(cortado).toEqual({ saludo: null, corte: 1 })
    expect(saludoListo(cortado, 0, uno)).toEqual({ saludo: null, corte: 1 })
  })
  it('cortar quita el que suena; uno pedido después del corte sí entra', () => {
    const cortado = cortarSaludo(saludoListo(SALUDO_INICIAL, 0, uno))
    expect(cortado.saludo).toBeNull()
    expect(saludoListo(cortado, 1, dos)).toEqual({ saludo: dos, corte: 1 })
  })
  it('el reloj de un saludo viejo no apaga al que suena ahora', () => {
    const e = saludoListo(SALUDO_INICIAL, 0, dos)
    expect(saludoAcabado(e, 1)).toBe(e)
  })
  it('no muta el estado que recibe', () => {
    const e = Object.freeze({ saludo: null, corte: 3 })
    expect(() => { cortarSaludo(e); saludoListo(e, 3, uno); saludoAcabado(e, 1) }).not.toThrow()
    expect(e).toEqual({ saludo: null, corte: 3 })
  })
})

// Una pestaña de mentira: su visibilidad y su aviso de cambio.
function pestana() {
  const t = new EventTarget()
  t.visibilityState = 'visible'
  t.poner = (v) => { t.visibilityState = v; t.dispatchEvent(new Event('visibilitychange')) }
  return t
}

describe('ANI-1 · relojPausable (D-6)', () => {
  afterEach(() => { vi.useRealTimers() })
  const entorno = (doc) => ({ doc, ahora: () => Date.now() })

  it('acaba a su hora, una sola vez', () => {
    vi.useFakeTimers()
    const f = vi.fn()
    relojPausable(SALUDO_TOTAL_MS, f, entorno(pestana()))
    vi.advanceTimersByTime(SALUDO_TOTAL_MS - 1)
    expect(f).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(f).toHaveBeenCalledTimes(1)
    vi.advanceTimersByTime(10000)
    expect(f).toHaveBeenCalledTimes(1)
  })
  it('con la pestaña oculta no avanza, y al volver sigue desde donde iba', () => {
    vi.useFakeTimers()
    const doc = pestana()
    const f = vi.fn()
    relojPausable(4300, f, entorno(doc))
    vi.advanceTimersByTime(1000)
    doc.poner('hidden')
    expect(vi.getTimerCount()).toBe(0)
    vi.advanceTimersByTime(60000)
    expect(f).not.toHaveBeenCalled()
    doc.poner('visible')
    vi.advanceTimersByTime(3299)
    expect(f).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(f).toHaveBeenCalledTimes(1)
  })
  it('nacido con la pestaña oculta, empieza a contar al volver', () => {
    vi.useFakeTimers()
    const doc = pestana()
    doc.visibilityState = 'hidden'
    const f = vi.fn()
    relojPausable(500, f, entorno(doc))
    vi.advanceTimersByTime(5000)
    expect(f).not.toHaveBeenCalled()
    doc.poner('visible')
    vi.advanceTimersByTime(500)
    expect(f).toHaveBeenCalledTimes(1)
  })
  it('cancelado, no acaba ni deja relojes ni oyentes vivos', () => {
    vi.useFakeTimers()
    const doc = pestana()
    const quitarOyente = vi.spyOn(doc, 'removeEventListener')
    const f = vi.fn()
    const cancelar = relojPausable(4300, f, entorno(doc))
    vi.advanceTimersByTime(1000)
    cancelar()
    expect(vi.getTimerCount()).toBe(0)
    expect(quitarOyente).toHaveBeenCalledWith('visibilitychange', expect.any(Function))
    doc.poner('hidden')
    doc.poner('visible')
    vi.advanceTimersByTime(10000)
    expect(f).not.toHaveBeenCalled()
    expect(vi.getTimerCount()).toBe(0)
  })
  it('acabado, suelta su oyente: volver a la pestaña no lo despierta', () => {
    vi.useFakeTimers()
    const doc = pestana()
    const f = vi.fn()
    relojPausable(100, f, entorno(doc))
    vi.advanceTimersByTime(100)
    doc.poner('hidden')
    doc.poner('visible')
    vi.advanceTimersByTime(1000)
    expect(f).toHaveBeenCalledTimes(1)
    expect(vi.getTimerCount()).toBe(0)
  })
  it('sin documento (fuera del navegador) corre como un reloj normal', () => {
    vi.useFakeTimers()
    const f = vi.fn()
    relojPausable(300, f, { doc: null, ahora: () => Date.now() })
    vi.advanceTimersByTime(300)
    expect(f).toHaveBeenCalledTimes(1)
  })
})
