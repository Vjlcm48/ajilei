/**
 * TIE-1b 1b-i · Reversos — catálogo, canal, mesa y tienda.
 * Rector: AJILEI_TIE-1b_Fase1b-i_Reversos_v1.0.md §0–§4. Espejo de `testTapetes.test.js`
 * (que no cambia su canal: los tapetes son la otra instancia de la misma fábrica), con el
 * oficial gratis y los tonos de verde y azul.
 * Ejecutar: npm test
 */
import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

import {
  REVERSOS, IDS_REVERSO, REVERSO_POR_DEFECTO, TONOS_REVERSO, REVERSO_KEY, REVERSO_TONO_KEY,
  normalizarReverso, normalizarTonoReverso, reversoConTonos,
} from '../src/config/reversos.js'
import { COLORES_REVERSO, coloresReverso, conBandas } from '../src/config/reversosColores.js'
import {
  desdeInventarioReversos, dorso, dorsoEnUso, dorsoDeAsiento, DORSO_OFICIAL,
} from '../src/hooks/reversosCore.js'
import { crearAlmacenReversos } from '../src/hooks/useReversos.js'
import { crearControlReversos } from '../src/lib/controlReversos.js'
import { crearTiendaApi } from '../src/lib/tiendaApi.js'
import { ESTANTES, normalizarEstante, vistaReverso, filasReversos } from '../src/hooks/tiendaCore.js'
import { TEXTOS_TIE_ES } from '../src/config/textos.tie.es.js'
import TEXTOS_ES from '../src/config/textos.es.js'
import { crearBanco, PRECIOS_ARTICULO_SQL, CON_TONOS_SQL, GRATIS_SQL, TIPOS_INVENTARIO_SQL } from '../src/dev/bancoImitado.js'
import { REVERSOS_SEMBRADOS } from '../src/dev/partidaImitada.js'
import { archivos, codigo, RAIZ } from './arnes/fuente.mjs'

// ── 1. El catálogo sellado ───────────────────────────────────────────────────
// Ids y montos escritos A MANO (lección de testTapetes §1: un test que calcula lo mismo
// que el código no sella nada).
describe('1. TIE-1b · el catálogo de reversos', () => {
  it('cinco ids, en el orden del estante; el oficial gratis y por defecto', () => {
    expect(IDS_REVERSO).toEqual(['oficial', 'verde', 'negro', 'azul', 'tricolor'])
    expect(Object.fromEntries(IDS_REVERSO.map((id) => [id, REVERSOS[id].precio])))
      .toEqual({ oficial: 0, verde: 3000, negro: 5000, azul: 7500, tricolor: 25000 })
    expect(REVERSO_POR_DEFECTO).toBe('oficial')
  })
  it('tonos solo en verde y azul, y son los del servidor (claro · actual · oscuro)', () => {
    expect(IDS_REVERSO.filter(reversoConTonos)).toEqual(['verde', 'azul'])
    expect(TONOS_REVERSO).toEqual(['claro', 'actual', 'oscuro'])
    for (const id of ['verde', 'azul']) expect(Object.keys(COLORES_REVERSO[id])).toEqual(TONOS_REVERSO)
    for (const id of ['oficial', 'negro', 'tricolor']) expect(Object.keys(COLORES_REVERSO[id])).toEqual(['actual'])
    expect(Object.keys(COLORES_REVERSO)).toEqual(IDS_REVERSO)
    expect(IDS_REVERSO.filter(conBandas)).toEqual(['tricolor'])
  })
  it('el verde es el «verde-b» sellado (deep / base); el viejo y «verde-b» no existen', () => {
    expect(COLORES_REVERSO.verde.actual).toEqual({ campo: '#153922', raya: '#1b482c', halo: '#1c4b2d' })
    expect(COLORES_REVERSO.verde.claro).toEqual({ campo: '#1a472a', raya: '#215937', halo: '#235d38' })
    expect(COLORES_REVERSO.verde.oscuro).toEqual({ campo: '#112e1b', raya: '#163a23', halo: '#163c24' })
    expect(Object.hasOwn(REVERSOS, 'verde-b')).toBe(false)
    const fuentes = archivos('src', (n) => /\.(js|jsx|css)$/.test(n))
      .map((f) => codigo(f)).join('\n')
    expect(fuentes).not.toMatch(/verde-b|oficial-b/)
  })
  it('el oficial pinta los colores del <img> de siempre (#41101c / #4a1422 / #531826)', () => {
    expect(coloresReverso('oficial')).toEqual({ campo: '#41101c', raya: '#4a1422', halo: '#531826' })
  })
  it('lo desconocido cae al oficial y el tono, al de por defecto o a null', () => {
    expect(normalizarReverso('morado')).toBe('oficial')
    expect(normalizarReverso(null)).toBe('oficial')
    expect(normalizarReverso('__proto__')).toBe('oficial')
    expect(normalizarTonoReverso('azul', 'rosa')).toBe('actual')
    expect(normalizarTonoReverso('azul', 'claro')).toBe('claro')
    expect(normalizarTonoReverso('negro', 'claro')).toBeNull()
    expect(coloresReverso('azul', 'medio')).toEqual(COLORES_REVERSO.azul.actual)
    expect(coloresReverso('morado', 'claro')).toEqual(COLORES_REVERSO.oficial.actual)
  })
  it('las claves del almacén siguen la convención `ajilei.<cosa>`', () => {
    expect([REVERSO_KEY, REVERSO_TONO_KEY]).toEqual(['ajilei.reverso', 'ajilei.reverso.tono'])
  })
})

// ── 2. El espejo con el servidor ─────────────────────────────────────────────
describe('2. TIE-1b · cliente = migración `tie1b` = banco imitado', () => {
  const dir = join(RAIZ, 'supabase/migrations')
  const sql = readFileSync(join(dir, readdirSync(dir).find((f) => f.includes('tie1b_tienda'))), 'utf8')
  it('el precio de exhibición es el que cobra el servidor', () => {
    const bloque = sql.slice(sql.indexOf("when 'reverso' then"), sql.indexOf("when 'avatar' then"))
    const deSql = Object.fromEntries([...bloque.matchAll(/when '(\w+)'\s+then (\d+)/g)].map((m) => [m[1], Number(m[2])]))
    const deCliente = Object.fromEntries(IDS_REVERSO.filter((id) => REVERSOS[id].precio > 0).map((id) => [id, REVERSOS[id].precio]))
    expect(deSql).toEqual(deCliente)
    expect(PRECIOS_ARTICULO_SQL.reverso).toEqual(deCliente)
  })
  it('los tonos, el gratis y el tipo', () => {
    expect(sql).toMatch(/p_tipo = 'reverso' and p_articulo in \('verde', 'azul'\)/)
    expect(sql).toMatch(/p_tipo = 'reverso' and p_articulo = 'oficial'/)
    expect(CON_TONOS_SQL.reverso).toEqual(IDS_REVERSO.filter(reversoConTonos))
    expect(GRATIS_SQL.reverso).toBe(REVERSO_POR_DEFECTO)
    expect(TIPOS_INVENTARIO_SQL).toContain('reverso')
  })
  it('el banco contesta como el servidor: ok, ya_comprado, sin_saldo, no_existe, sin_tono, limite', () => {
    const b = crearBanco({ saldo: 12000, limites: false })
    const r = (n, p) => b.llamar(n, p)
    expect(r('comprar_articulo', { p_tipo: 'reverso', p_articulo: 'azul', p_tono: 'claro' })).toBe('ok')
    expect(r('comprar_articulo', { p_tipo: 'reverso', p_articulo: 'azul', p_tono: 'oscuro' })).toBe('ya_comprado')
    expect(r('comprar_articulo', { p_tipo: 'reverso', p_articulo: 'tricolor' })).toBe('sin_saldo')
    expect(r('comprar_articulo', { p_tipo: 'reverso', p_articulo: 'oficial' })).toBe('no_existe')
    expect(r('comprar_articulo', { p_tipo: 'reverso', p_articulo: 'negro', p_tono: 'claro' })).toBe('sin_tono')
    expect(r('elegir_tono', { p_tipo: 'reverso', p_articulo: 'azul', p_tono: 'oscuro' })).toBe('ok')
    expect(r('elegir_tono', { p_tipo: 'reverso', p_articulo: 'negro', p_tono: 'oscuro' })).toBe('sin_tono')
    expect(r('usar_articulo', { p_tipo: 'reverso', p_articulo: 'oficial' })).toBe('ok')
    expect(r('mi_inventario', { p_tipo: 'reverso' }).map((f) => `${f.articulo}:${f.tono}:${f.en_uso ? 1 : 0}`)).toEqual(['azul:oscuro:0'])
    expect(r('mi_inventario', { p_tipo: 'tapete' })).toEqual([])
    expect(b.libro.filter((l) => l.tipo === 'compra').map((l) => l.monto)).toEqual([-7500])
    const lleno = crearBanco({ saldo: 0 })
    for (let i = 0; i < 30; i++) lleno.llamar('comprar_articulo', { p_tipo: 'reverso', p_articulo: 'morado' })
    expect(lleno.llamar('comprar_articulo', { p_tipo: 'reverso', p_articulo: 'verde' })).toBe('limite')
  })
})

// ── 3. Lo que dice el servidor ───────────────────────────────────────────────
describe('3. TIE-1b · desdeInventarioReversos', () => {
  it('cuenta nueva: nada comprado y el oficial en uso', () => {
    expect(desdeInventarioReversos([])).toEqual({ comprados: {}, enUso: 'oficial', tono: null })
  })
  it('lo comprado con su tono; el de tapete no se mezcla; lo desconocido se ignora', () => {
    const filas = [
      { tipo: 'reverso', articulo: 'azul', tono: 'claro', en_uso: true },
      { tipo: 'reverso', articulo: 'negro', tono: null, en_uso: false },
      { tipo: 'tapete', articulo: 'azul', tono: 'oscuro', en_uso: true },
      { tipo: 'reverso', articulo: 'morado', tono: null, en_uso: false },
      { tipo: 'reverso', articulo: 'oficial', tono: null, en_uso: false },
    ]
    expect(desdeInventarioReversos(filas)).toEqual({ comprados: { azul: 'claro', negro: null }, enUso: 'azul', tono: 'claro' })
  })
})

// ── 4. El canal: la otra instancia de la fábrica ─────────────────────────────
function canal({ saldo = 31400, copia = null, filas = null } = {}) {
  const banco = crearBanco({ saldo, limites: false })
  if (filas) banco.sembrarInventario(filas.map((f) => ({ tipo: 'reverso', ...f })))
  const guardado = []
  const almacen = { leer: () => copia ?? { enUso: null, tono: null }, guardar: (e, t) => guardado.push([e, t]) }
  return { banco, guardado, control: crearControlReversos({ api: crearTiendaApi(banco), almacen }) }
}

describe('4. TIE-1b · el canal de los reversos', () => {
  it('arranca con la copia del aparato, sin dar nada por comprado; basura = oficial', () => {
    expect(canal({ copia: { enUso: 'azul', tono: 'oscuro' } }).control.leer())
      .toEqual({ cargado: false, comprados: {}, enUso: 'azul', tono: 'oscuro' })
    expect(canal({ copia: { enUso: 'verde-b', tono: 'medio' } }).control.leer())
      .toEqual({ cargado: false, comprados: {}, enUso: 'oficial', tono: null })
  })
  it('comprar azul claro lo pone en uso; elegir oscuro es gratis; «Usar» el oficial apaga', async () => {
    const { control, banco, guardado } = canal()
    await control.refrescar()
    expect(await control.comprar('azul', 'claro')).toBe('ok')
    expect(control.leer()).toMatchObject({ comprados: { azul: 'claro' }, enUso: 'azul', tono: 'claro' })
    expect(banco.saldo).toBe(23900)
    expect(await control.elegirTono('azul', 'oscuro')).toBe('ok')
    expect(banco.saldo).toBe(23900)
    expect(control.leer()).toMatchObject({ enUso: 'azul', tono: 'oscuro' })
    expect(await control.comprar('negro', 'claro')).toBe('ok')   // sin tonos: el tono no viaja
    expect(control.leer()).toMatchObject({ enUso: 'negro', tono: null })
    expect(await control.usar('oficial')).toBe('ok')
    expect(control.leer()).toMatchObject({ enUso: 'oficial', tono: null })
    expect(guardado.at(-1)).toEqual(['oficial', null])
    expect(banco.inventario.filter((f) => f.tipo === 'reverso').some((f) => f.en_uso)).toBe(false)
  })
  it('sin saldo no deja nada puesto; «ya_comprado» relee', async () => {
    const { control, banco } = canal({ saldo: 2000 })
    await control.refrescar()
    const antes = control.leer()
    expect(await control.comprar('verde')).toBe('sin_saldo')
    expect(control.leer()).toBe(antes)
    banco.sembrarInventario([{ tipo: 'reverso', articulo: 'verde', tono: 'oscuro', en_uso: true }])
    expect(await control.comprar('verde')).toBe('ya_comprado')
    expect(control.leer()).toMatchObject({ comprados: { verde: 'oscuro' }, enUso: 'verde', tono: 'oscuro' })
  })
  it('la copia del aparato: guarda el reverso y el tono; sin tono, la clave se va; denegado, no rompe', () => {
    const m = new Map()
    const a = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }
    const al = crearAlmacenReversos(() => a)
    al.guardar('azul', 'claro')
    expect(Object.fromEntries(m)).toEqual({ 'ajilei.reverso': 'azul', 'ajilei.reverso.tono': 'claro' })
    al.guardar('negro', null)
    expect(Object.fromEntries(m)).toEqual({ 'ajilei.reverso': 'negro' })
    const roto = crearAlmacenReversos(() => { throw new Error('SecurityError') })
    expect(roto.leer()).toEqual({ enUso: null, tono: null })
    expect(() => roto.guardar('azul', 'claro')).not.toThrow()
  })
})

// ── 5. La mesa (§3) ──────────────────────────────────────────────────────────
describe('5. TIE-1b · el dorso de cada asiento', () => {
  const azulClaro = dorsoEnUso({ enUso: 'azul', tono: 'claro' })
  it('contra las IAS: el jugador el suyo; los rivales, el oficial siempre', () => {
    expect(azulClaro).toEqual({ reverso: 'azul', reversoTono: 'claro' })
    expect(dorsoDeAsiento({ contraPersonas: false, seat: 0, propio: azulClaro })).toEqual(azulClaro)
    for (const seat of [1, 2, 3, 4]) {
      expect(dorsoDeAsiento({ contraPersonas: false, seat, propio: azulClaro, jugador: { reverso: 'negro' } })).toEqual(DORSO_OFICIAL)
    }
    expect(dorsoEnUso(null)).toEqual({ reverso: 'oficial', reversoTono: null })
  })
  it('entre personas: cada silla el de la vista, también la propia; sin el campo, el oficial', () => {
    expect(dorsoDeAsiento({ contraPersonas: true, seat: 0, propio: azulClaro, jugador: { reverso: 'verde', reversoTono: 'actual' } }))
      .toEqual({ reverso: 'verde', reversoTono: 'actual' })
    expect(dorsoDeAsiento({ contraPersonas: true, seat: 2, jugador: { name: 'Ana' } })).toEqual(DORSO_OFICIAL)
    expect(dorsoDeAsiento({ contraPersonas: true, seat: 1, jugador: { reverso: 'tricolor', reversoTono: 'claro' } }))
      .toEqual({ reverso: 'tricolor', reversoTono: null })
    expect(dorso('morado', 'claro')).toEqual(DORSO_OFICIAL)
  })
  it('el sembrado de la PvP imitada trae cinco sillas distintas, con ids del catálogo', () => {
    expect(REVERSOS_SEMBRADOS.map((r) => r.reverso)).toEqual(['verde', 'azul', 'oficial', 'negro', 'tricolor'])
  })
  it('la mesa no lee la URL: ningún mando de reverso queda en el código de la app', () => {
    // El mando `?rev=` de la lámina 1b-L (`src/lib/reversoMando.js`) ya no existe.
    const fuentes = archivos('src', (n) => /\.(js|jsx)$/.test(n))
      .filter((x) => !x.includes('/dev/'))
    for (const f of fuentes) {
      const c = codigo(f)
      expect(c, f).not.toMatch(/reversoMando|get\('riv'\)|get\('rev'\)|get\('revtono'\)/)
    }
  })
})

// ── 6. La tienda (§4) ────────────────────────────────────────────────────────
describe('6. TIE-1b · el estante y la vitrina', () => {
  const sabida = (comprados = {}, enUso = 'oficial', tono = null) => ({ cargado: true, comprados, enUso, tono })
  it('«Reversos» es un estante vivo', () => {
    expect(ESTANTES.find((e) => e.id === 'reversos').pronto).toBeUndefined()
    expect(normalizarEstante('reversos')).toBe('reversos')
  })
  it('las filas, en orden: «Gratis · En uso», «Usar», «Comprado · En uso», «Comprar»', () => {
    // (la fila no mira el saldo: lo no comprado sale como «falta» y pinta «Comprar»)
    expect(filasReversos(sabida()).map((v) => `${v.id}:${v.cta}`))
      .toEqual(['oficial:en_uso', 'verde:falta', 'negro:falta', 'azul:falta', 'tricolor:falta'])
    const f = filasReversos(sabida({ azul: 'claro', verde: 'actual' }, 'azul', 'claro'))
    expect(f.map((v) => [v.id, v.comprado, v.enUso, v.gratis])).toEqual([
      ['oficial', true, false, true], ['verde', true, false, false], ['negro', false, false, false],
      ['azul', true, true, false], ['tricolor', false, false, false],
    ])
  })
  it('la vitrina: comprar, falta, usar, en uso; el tono es el suyo o la vista previa', () => {
    expect(vistaReverso({ id: 'azul', foto: sabida(), saldo: 31400 }).cta).toBe('comprar')
    const falta = vistaReverso({ id: 'azul', foto: sabida(), saldo: 4000 })
    expect([falta.cta, falta.falta]).toEqual(['falta', 3500])
    expect(vistaReverso({ id: 'azul', foto: sabida(), saldo: 31400, previa: 'claro' }).tono).toBe('claro')
    expect(vistaReverso({ id: 'azul', foto: sabida({ azul: 'oscuro' }), saldo: 0, previa: 'claro' }).tono).toBe('oscuro')
    expect(vistaReverso({ id: 'azul', foto: sabida({ azul: 'oscuro' }), saldo: 0 }).cta).toBe('usar')
    expect(vistaReverso({ id: 'negro', foto: sabida(), saldo: 9000, previa: 'claro' }).tono).toBeNull()
    expect(vistaReverso({ id: 'oficial', foto: sabida({ azul: 'claro' }, 'azul'), saldo: 0 }).cta).toBe('usar')
    expect(vistaReverso({ id: 'verde', foto: { cargado: false }, saldo: 31400 }).cta).toBe('esperando')
    expect(vistaReverso({ id: 'morado', foto: sabida(), saldo: 0 })).toBeNull()
  })
  it('los textos: un nombre por id, en el trozo de la tienda, sin «verde-b» y sin pisar la entrada', () => {
    for (const id of IDS_REVERSO) expect(typeof TEXTOS_TIE_ES[`tie.rev.nombre.${id}`]).toBe('string')
    expect(Object.values(TEXTOS_TIE_ES).join(' ')).not.toMatch(/verde-b/i)
    for (const k of Object.keys(TEXTOS_TIE_ES)) expect(TEXTOS_ES[k], k).toBeUndefined()
  })
})
