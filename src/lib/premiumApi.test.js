import { describe, it, expect } from 'vitest'
import { crearPremiumApi, traducirMiPremium, traducirPremiumDe, TOPE_PREMIUM_DE } from './premiumApi'

// TIE-1b 1b-iii · el envoltorio de `mi_premium` y `premium_de` (INV-97).
const cliente = (respuesta) => {
  const llamadas = []
  return {
    llamadas,
    rpc: (nombre, params) => { llamadas.push({ nombre, params }); return typeof respuesta === 'function' ? respuesta() : Promise.resolve(respuesta) },
  }
}

describe('TIE-1b 1b-iii · mi_premium: hasta > ahora, con la hora del servidor', () => {
  it('vigente, vencida, sin fila y basura', () => {
    expect(traducirMiPremium([{ hasta: '2026-12-11T10:00:00Z', ahora: '2026-12-04T10:00:00Z' }])).toBe(true)
    expect(traducirMiPremium([{ hasta: '2026-12-04T09:59:59Z', ahora: '2026-12-04T10:00:00Z' }])).toBe(false)
    expect(traducirMiPremium([{ hasta: '2026-12-04T10:00:00Z', ahora: '2026-12-04T10:00:00Z' }])).toBe(false)
    expect(traducirMiPremium([])).toBe(false)
    expect(traducirMiPremium([{ hasta: 'x', ahora: '2026-12-04T10:00:00Z' }])).toBe(false)
    expect(traducirMiPremium(null)).toBe(null)
  })

  it('el error y la excepción son «no se pudo» (null), nunca un error que sube', async () => {
    expect(await crearPremiumApi(cliente({ data: null, error: { code: '500' } })).miPremium()).toBe(null)
    expect(await crearPremiumApi(cliente(() => { throw new Error('sin SDK') })).miPremium()).toBe(null)
    const c = cliente({ data: [{ hasta: '2027-01-01T00:00:00Z', ahora: '2026-12-04T00:00:00Z' }], error: null })
    expect(await crearPremiumApi(c).miPremium()).toBe(true)
    expect(c.llamadas).toEqual([{ nombre: 'mi_premium', params: undefined }])
  })
})

describe('TIE-1b 1b-iii · premium_de: por nombre, sin mayúsculas', () => {
  it('un Map por lower(username); solo un true de verdad cuenta', () => {
    const m = traducirPremiumDe([{ username: 'Panita7', premium: true }, { username: 'otro_x', premium: 'true' }, null, { premium: true }])
    expect([...m]).toEqual([['panita7', true], ['otro_x', false]])
    expect(traducirPremiumDe({})).toBe(null)
  })

  it('pide nombres válidos y distintos, hasta el tope; sin nombres no sale a la red', async () => {
    const c = cliente({ data: [], error: null })
    const api = crearPremiumApi(c)
    expect(await api.premiumDe([])).toEqual(new Map())
    expect(await api.premiumDe(['corto', null, 'con espacio x'])).toEqual(new Map())
    expect(c.llamadas).toEqual([])
    await api.premiumDe(['Panita7', 'PANITA7', 'otro_xx', ...Array.from({ length: 300 }, (_, i) => `nadie_${i}`)])
    expect(c.llamadas).toHaveLength(1)
    expect(c.llamadas[0].nombre).toBe('premium_de')
    expect(c.llamadas[0].params.p_nombres).toHaveLength(TOPE_PREMIUM_DE)
    expect(c.llamadas[0].params.p_nombres.slice(0, 3)).toEqual(['Panita7', 'otro_xx', 'nadie_0'])
  })

  it('el error es null (la sala se queda sin corona)', async () => {
    expect(await crearPremiumApi(cliente({ data: null, error: { code: 'P0001', message: 'limite' } })).premiumDe(['Panita7'])).toBe(null)
  })
})
