// LLE-1 · La marca de La llegada (ficha de la tanda, D-3).
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { borrarLlegada, confirmaRegalo, decideLlegada, hayLlegada, leerLlegadaDelLibro, marcarLlegada } from './llegada.js'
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

describe('GEN-1 (D-6) · La llegada la decide el libro', () => {
  const conBono = { bono: true, invitacion: 0, invitador: null }
  const invitado = { bono: true, invitacion: 1000, invitador: 'Carmen' }
  it('sin bono en el libro no sale, diga lo que diga el saldo', () => {
    for (const s of [0, BONO_BIENVENIDA, BONO_BIENVENIDA + 1000, 5000, null]) {
      expect(decideLlegada({ bono: false, invitacion: 0, invitador: null }, s), String(s)).toBe(false)
    }
  })
  it('con bono sale si la píldora va a terminar en el saldo: 2.500, o 3.500 con la invitación', () => {
    expect(decideLlegada(conBono, BONO_BIENVENIDA)).toBe(true)
    expect(decideLlegada(invitado, BONO_BIENVENIDA + 1000)).toBe(true)
    // la guarda secundaria: con bono y otro saldo, no
    expect(decideLlegada(conBono, 5000)).toBe(false)
    expect(decideLlegada(invitado, BONO_BIENVENIDA)).toBe(false)
  })
  it('sin respuesta del libro, o sin saldo todavía, no se sabe', () => {
    expect(decideLlegada(null, BONO_BIENVENIDA)).toBeNull()
    expect(decideLlegada(conBono, null)).toBeNull()
  })
  it('`mi_llegada`: la respuesta del libro, y `null` ante un error, una forma rara o un cliente que lanza', async () => {
    const rpc = (data, error = null) => ({ rpc: vi.fn(async () => ({ data, error })) })
    expect(await leerLlegadaDelLibro(rpc(invitado))).toEqual(invitado)
    expect(await leerLlegadaDelLibro(rpc({ bono: true, invitacion: '1000', invitador: '' }))).toEqual({ bono: true, invitacion: 1000, invitador: null })
    expect(await leerLlegadaDelLibro(rpc(null, { message: 'x' }))).toBeNull()
    expect(await leerLlegadaDelLibro(rpc({ bono: 'si' }))).toBeNull()
    expect(await leerLlegadaDelLibro({ rpc: () => { throw new Error('sin red') } })).toBeNull()
  })
  it('App la decide con `decideLlegada` y el libro, no con la cifra del saldo sola', () => {
    const app = codigo('src/App.jsx')
    expect(app).toMatch(/leerLlegadaDelLibro\(clienteLibro\)/)
    expect(app).toMatch(/fase === 'espera' && decision === false/)
    expect(app).not.toMatch(/confirmaRegalo\(/)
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
