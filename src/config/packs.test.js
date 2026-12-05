import { describe, it, expect } from 'vitest'
import { PACKS, usdTexto } from './packs'
import { PLANES_PREMIUM, usdAlMes } from './premiumPlanes'

// TIE-1b 1b-iii · las cifras selladas de packs y Premium (Tienda v1.6). Si cambian, cambia
// esta prueba a propósito, con la ficha que lo diga.
describe('TIE-1b 1b-iii · los cuatro packs', () => {
  it('precio y monedas, en este orden; el grande es el «mejor valor»', () => {
    expect(PACKS.map((p) => [p.usd, p.hc, p.mejorValor === true])).toEqual([
      [1.99, 5000, false], [3.99, 12000, false], [5.99, 20000, false], [9.99, 50000, true],
    ])
  })
  it('«el doble por dólar»: el grande da al menos el doble de HC por dólar que el pequeño', () => {
    const porDolar = (p) => p.hc / p.usd
    expect(porDolar(PACKS[3]) / porDolar(PACKS[0])).toBeGreaterThanOrEqual(1.99)
    expect(Math.max(...PACKS.map(porDolar))).toBe(porDolar(PACKS[3]))
  })
  it('el precio se pinta con coma decimal', () => {
    expect(PACKS.map((p) => usdTexto(p.usd))).toEqual(['$1,99', '$3,99', '$5,99', '$9,99'])
  })
})

describe('TIE-1b 1b-iii · los tres planes Premium', () => {
  it('meses, precio, bono mensual y total', () => {
    expect(PLANES_PREMIUM.map((p) => [p.meses, p.usd, p.bonoMes, p.total])).toEqual([
      [1, 2.99, 2000, 2000], [6, 11.99, 2500, 15000], [12, 19.99, 5000, 60000],
    ])
  })
  it('el total es el bono de todo el plan', () => {
    for (const p of PLANES_PREMIUM) expect(p.total).toBe(p.bonoMes * p.meses)
  })
  it('el precio al mes: $2,99 · $2,00 · $1,67', () => {
    expect(PLANES_PREMIUM.map((p) => usdTexto(usdAlMes(p)))).toEqual(['$2,99', '$2,00', '$1,67'])
  })
})
