// LLE-1 · La marca de La llegada (ficha de la tanda, D-3).
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { borrarLlegada, confirmaRegalo, hayLlegada, marcarLlegada } from './llegada.js'
import { BONO_BIENVENIDA } from '../config/salas.js'
import { codigo } from '../../scripts/arnes/fuente.mjs'

const A = 'aaaaaaaa-0000-4000-8000-000000000001'
const B = 'bbbbbbbb-0000-4000-8000-000000000002'

describe('LLE-1 · la marca de La llegada', () => {
  let guardado
  beforeEach(() => {
    guardado = new Map()
    vi.stubGlobal('localStorage', {
      getItem: (k) => guardado.get(k) ?? null,
      setItem: (k, v) => guardado.set(k, String(v)),
      removeItem: (k) => guardado.delete(k),
    })
  })
  afterEach(() => vi.unstubAllGlobals())

  it('es de la cuenta que se bautizó, con su origen, y de ninguna otra', () => {
    marcarLlegada(A, 'invitacion')
    expect(JSON.parse(guardado.get('ajilei.llegada'))).toEqual({ uid: A, origen: 'invitacion' })
    expect(hayLlegada(A)).toBe(true)
    expect(hayLlegada(B)).toBe(false)
    expect(hayLlegada(null)).toBe(false)
  })
  it('sin marca (las cuentas que ya existían) no hay llegada; borrada, tampoco', () => {
    expect(hayLlegada(A)).toBe(false)
    marcarLlegada(A, 'directo')
    borrarLlegada()
    expect(hayLlegada(A)).toBe(false)
    expect(guardado.size).toBe(0)
  })
  it('basura o un almacén que lanza: no sale y nada se rompe', () => {
    for (const basura of ['{', '[]', 'null', '"x"', '7', '{"uid":null}']) {
      guardado.set('ajilei.llegada', basura)
      expect(hayLlegada(A), basura).toBe(false)
    }
    const roto = () => { throw new Error('lleno') }
    vi.stubGlobal('localStorage', { getItem: roto, setItem: roto, removeItem: roto })
    expect(() => { marcarLlegada(A, 'directo'); borrarLlegada() }).not.toThrow()
    expect(hayLlegada(A)).toBe(false)
  })
})

describe('LLE-1 · el saldo confirma el regalo', () => {
  it('solo el bono exacto; sin cifra todavía no se sabe', () => {
    expect(confirmaRegalo(BONO_BIENVENIDA)).toBe(true)
    for (const s of [0, 1, BONO_BIENVENIDA - 100, BONO_BIENVENIDA + 500]) expect(confirmaRegalo(s), String(s)).toBe(false)
    for (const s of [null, undefined]) expect(confirmaRegalo(s)).toBeNull()
  })
})

describe('LLE-1 · quién escribe la marca', () => {
  it('el Bautizo, antes de insertar el perfil', () => {
    const fuente = codigo('src/hooks/useAuth.js')
    const crear = fuente.slice(fuente.indexOf('const crearPerfil = '), fuente.indexOf('const cambiarNombre = '))
    expect(crear.match(/marcarLlegada\(/g)).toHaveLength(1)
    expect(crear.indexOf('marcarLlegada(')).toBeLessThan(crear.indexOf('insertarPerfil('))
    expect(fuente.match(/marcarLlegada\(/g)).toHaveLength(1)
  })
})
