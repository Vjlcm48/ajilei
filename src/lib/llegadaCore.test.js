// LLE-1 · El regalo de La llegada (ficha de la lámina, D-9). Qué dice el recordatorio se prueba
// en `hooks/constanciaCore.test.js`.
import { describe, it, expect } from 'vitest'
import { MONEDAS_LLEGADA, TIEMPOS_LLEGADA } from './llegadaCore.js'

describe('LLE-1 · el regalo', () => {
  it('de 8 a 10 monedas, y todas posadas antes de volar', () => {
    const n = MONEDAS_LLEGADA.length
    expect(n).toBeGreaterThanOrEqual(8)
    expect(n).toBeLessThanOrEqual(10)
    const t = TIEMPOS_LLEGADA
    expect(t.caida + t.escalonCaida * (n - 1)).toBeLessThanOrEqual(t.vuelan)
    // Los botones, con la cuenta de la píldora acabada y la última moneda dentro.
    expect(t.botones).toBeGreaterThanOrEqual(t.vuelan + t.vuelo + 250 + 900)
    expect(t.botones).toBeGreaterThanOrEqual(t.vuelan + t.escalonVuelo * (n - 1) + t.vuelo)
  })
})
