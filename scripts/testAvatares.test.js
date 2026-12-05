/**
 * TIE-1b 1b-ii · Avatares — catálogo del cliente y espejo con el servidor.
 * Rector: AJILEI_TIE-1b_Fase1b-ii_Avatares_v1.1.md §0 y §1.3. Molde de
 * `testReversos.test.js`. §1–§2 del tramo X; §3–§8 del tramo A1: el banco imitado
 * (la mejora 6½ y la piel 8½), el canal, el núcleo (pendiente, cuadrícula del perfil),
 * el estante y la vitrina, los nueve huecos (INV-95) y las rutas de las imágenes.
 * Ejecutar: npm test
 */
import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

import {
  AVATARES, IDS_AVATAR, AVATAR_POR_DEFECTO, TONOS_AVATAR, TONO_AVATAR_POR_DEFECTO,
  PRECIO_ESTATICO, PRECIO_ANIMADO, PRECIO_MEJORA, PIEL, ANIMADOS_HECHOS_ARRANQUE, ANIMADOS_512,
  AVATAR_KEY, AVATAR_TONO_KEY,
  articuloAnimado, leerArticuloAvatar, normalizarTonoAvatar, normalizarArticuloAvatar, articuloDe, pielDe,
} from '../src/config/avatares.js'
import {
  desdeInventarioAvatares, pielCompartida, esHecho, paraPintar, avatarDeFoto, pideHechos,
  mapaAvatares, estadoBase, celdasPerfil, CELDAS_PERFIL,
} from '../src/hooks/avataresCore.js'
import { crearAlmacenAvatares, enchufarAvatares, cargarHechos, canalAvatares } from '../src/hooks/useAvatares.js'
import { crearControlAvatares } from '../src/lib/controlAvatares.js'
import { crearTiendaApi } from '../src/lib/tiendaApi.js'
import { urlAvatar, srcsetAvatar, fijarFuenteAnimados, TAMANOS_ARCHIVO } from '../src/lib/avatarUrl.js'
import { ESTANTES, normalizarEstante, vistaAvatar, filasAvatares, reciboAvatar, clavesRecibo, hechosDeBase } from '../src/hooks/tiendaCore.js'
import { TEXTOS_TIE_ES } from '../src/config/textos.tie.es.js'
import TEXTOS_ES from '../src/config/textos.es.js'
import { crearBanco, PRECIOS_ARTICULO_SQL, CON_TONOS_SQL, GRATIS_SQL, TIPOS_INVENTARIO_SQL } from '../src/dev/bancoImitado.js'
import { archivos, codigo, RAIZ } from './arnes/fuente.mjs'

// ── 1. El catálogo sellado ───────────────────────────────────────────────────
// Ids, montos y colores escritos A MANO (lección de testTapetes §1).
describe('1. TIE-1b 1b-ii · el catálogo de avatares', () => {
  it('doce bases, las seis femeninas y las seis masculinas, en el orden del catálogo', () => {
    expect(IDS_AVATAR).toEqual(['f01', 'f02', 'f03', 'f04', 'f05', 'f06', 'm01', 'm02', 'm03', 'm04', 'm05', 'm06'])
    expect(IDS_AVATAR.map((id) => AVATARES[id].sexo).join('')).toBe('ffffffmmmmmm')
    for (const id of IDS_AVATAR) expect(AVATARES[id].nombre).toBe(`tie.ava.nombre.${id}`)
  })
  it('estático 12.000 · animado 30.000 · mejora 18.000 (1b-ii S2, 4-dic)', () => {
    expect([PRECIO_ESTATICO, PRECIO_ANIMADO, PRECIO_MEJORA]).toEqual([12000, 30000, 18000])
  })
  it('el gratis, los tonos y el de por defecto', () => {
    expect(AVATAR_POR_DEFECTO).toBe('inicial')
    expect(TONOS_AVATAR).toEqual(['t1', 't2', 't3', 't4'])
    expect(TONO_AVATAR_POR_DEFECTO).toBe('t1')
    expect(normalizarTonoAvatar('t3')).toBe('t3')
    expect(normalizarTonoAvatar('medio')).toBe('t1')
  })
  it('las pieles: escala normal, y desplazada solo en f06 y m06', () => {
    expect(PIEL.normal).toEqual(['#F7B883', '#D59663', '#BE7B4E', '#A0623D'])
    expect(PIEL.desplazada).toEqual(['#D59663', '#BE7B4E', '#A0623D', '#6E4228'])
    expect(IDS_AVATAR.filter((id) => AVATARES[id].escala === 'desplazada')).toEqual(['f06', 'm06'])
    expect(pielDe('m06')).toBe(PIEL.desplazada)
    expect(pielDe('f01')).toBe(PIEL.normal)
  })
  it('los dos artículos por personaje', () => {
    expect(articuloAnimado('f03')).toBe('f03.animado')
    expect(leerArticuloAvatar('f03.animado')).toEqual({ base: 'f03', animado: true })
    expect(leerArticuloAvatar('m06')).toEqual({ base: 'm06', animado: false })
    expect(leerArticuloAvatar('inicial')).toBeNull()
    expect(leerArticuloAvatar('leon.animado')).toBeNull()
  })
})

// ── 2. Cliente = migración `tie1b` ───────────────────────────────────────────
describe('2. TIE-1b 1b-ii · cliente = migración `tie1b`', () => {
  const dir = join(RAIZ, 'supabase/migrations')
  const sql = readFileSync(join(dir, readdirSync(dir).find((f) => f.includes('tie1b_tienda'))), 'utf8')
  // El precio vigente es la ÚLTIMA migración que define `precio_articulo` (desde la 1b-ii S2,
  // `tie1b_precios`); la de `tie1b` queda como estaba.
  const DEF = 'create or replace function public.precio_articulo'
  const cuerpo = (texto) => texto.slice(texto.indexOf(DEF), texto.indexOf('$fn$;', texto.indexOf(DEF)))
  const conPrecio = readdirSync(dir).filter((f) => f.endsWith('.sql')).sort()
    .filter((f) => readFileSync(join(dir, f), 'utf8').includes(DEF))
  const vigente = conPrecio.at(-1)
  const precio = cuerpo(readFileSync(join(dir, vigente), 'utf8'))
  const bloque = precio.slice(precio.indexOf("when 'avatar' then"))
  const lista = (re) => [...bloque.match(re)[1].matchAll(/'([\w.]+)'/g)].map((m) => m[1])

  it('el precio de exhibición es el que cobra el servidor: estático y animado', () => {
    expect(vigente).toMatch(/_tie1b_precios\.sql$/)
    const estaticos = bloque.match(/when p_articulo in \(([^)]*)\) then (\d+)/g)
    expect(estaticos).toHaveLength(2)
    const [e, a] = estaticos.map((s) => s.match(/then (\d+)/)[1]).map(Number)
    expect([e, a]).toEqual([PRECIO_ESTATICO, PRECIO_ANIMADO])
    expect(lista(new RegExp(String.raw`when p_articulo in \(([^)]*)\) then ${PRECIO_ESTATICO}\b`))).toEqual(IDS_AVATAR)
    expect(lista(new RegExp(String.raw`when p_articulo in \(([^)]*)\) then ${PRECIO_ANIMADO}\b`))).toEqual(IDS_AVATAR.map(articuloAnimado))
  })
  it('`tie1b_precios` sólo cambia las dos cifras del avatar: el resto de la función, igual que en `tie1b`', () => {
    const antes = cuerpo(sql)
    const sinAvatar = (c) => c.replace(/(when p_articulo in \([^)]*\) then )\d+/g, '$1N')
    expect(antes).not.toBe(precio)
    expect(sinAvatar(precio)).toBe(sinAvatar(antes))
    expect(antes.match(/then (7500|20000)\s/g)?.length).toBeGreaterThan(0)
  })
  it('la mejora: con el estático, el servidor cobra animado − estático', () => {
    expect(sql).toMatch(/v_precio := v_precio - public\.precio_articulo\('avatar', v_base\);/)
    expect(PRECIO_MEJORA).toBe(PRECIO_ANIMADO - PRECIO_ESTATICO)
  })
  it('el gratis y los tonos de piel', () => {
    expect(sql).toMatch(/p_tipo = 'avatar' and p_articulo = 'inicial'/)
    expect(sql).toMatch(/p_tipo = 'avatar'\s+then p_tono in \('t1', 't2', 't3', 't4'\)/)
    expect(sql).toMatch(/when p_tipo = 'avatar' then 't1'/)
  })
  it('el respaldo de arranque son los 6 animados que siembra la migración', () => {
    const siembra = sql.match(/insert into public\.avatares_hechos \(base, tono, nivel\)\s+values ([^;]*);/)[1]
    const hechos = [...siembra.matchAll(/\('(\w+)', '(t\d)', 'a'\)/g)].map((m) => `${m[1]}_${m[2]}`)
    expect(hechos).toEqual([...ANIMADOS_HECHOS_ARRANQUE])
  })
})

// ── 3. El banco imitado = `comprar_articulo` 6½ y 8½ y `elegir_tono` ─────────
describe('3. TIE-1b 1b-ii · el banco imitado cobra y pinta como el servidor', () => {
  const inv = (b) => b.llamar('mi_inventario', { p_tipo: 'avatar' }).map((f) => `${f.articulo}:${f.tono}:${f.en_uso ? 1 : 0}`)
  it('los precios, los tonos y el gratis del banco son los del catálogo', () => {
    expect(TIPOS_INVENTARIO_SQL).toContain('avatar')
    expect(GRATIS_SQL.avatar).toBe('inicial')
    expect([...CON_TONOS_SQL.avatar].sort()).toEqual([...IDS_AVATAR, ...IDS_AVATAR.map(articuloAnimado)].sort())
    for (const id of IDS_AVATAR) {
      expect(PRECIOS_ARTICULO_SQL.avatar[id]).toBe(PRECIO_ESTATICO)
      expect(PRECIOS_ARTICULO_SQL.avatar[articuloAnimado(id)]).toBe(PRECIO_ANIMADO)
    }
  })
  it('estático t3 y luego la mejora: cobra 18.000 (la diferencia); sin tono pedido, el del estático (6½)', () => {
    const b = crearBanco({ saldo: 31400, limites: false })
    expect(b.llamar('comprar_articulo', { p_tipo: 'avatar', p_articulo: 'f01', p_tono: 't3' })).toBe('ok')
    expect(b.saldo).toBe(19400)
    expect(b.llamar('comprar_articulo', { p_tipo: 'avatar', p_articulo: 'f01.animado' })).toBe('ok')
    expect(b.saldo).toBe(1400)
    expect(inv(b)).toEqual(['f01:t3:0', 'f01.animado:t3:1'])
    expect(b.libro.filter((l) => l.tipo === 'compra').map((l) => l.monto)).toEqual([-12000, -18000])
  })
  it('la mejora con tono pedido: el estático pasa a ese tono (paso 8, una sola piel)', () => {
    const b = crearBanco({ saldo: 31400, limites: false })
    b.llamar('comprar_articulo', { p_tipo: 'avatar', p_articulo: 'f01', p_tono: 't3' })
    expect(b.llamar('comprar_articulo', { p_tipo: 'avatar', p_articulo: 'f01.animado', p_tono: 't1' })).toBe('ok')
    expect(inv(b)).toEqual(['f01:t1:0', 'f01.animado:t1:1'])
  })
  it('el animado sin el estático: cobra 30.000 y crea el estático, fuera de uso, con la misma piel', () => {
    const b = crearBanco({ saldo: 31400, limites: false })
    expect(b.llamar('comprar_articulo', { p_tipo: 'avatar', p_articulo: 'm02.animado', p_tono: 't2' })).toBe('ok')
    expect(b.saldo).toBe(1400)
    expect(inv(b).sort()).toEqual(['m02.animado:t2:1', 'm02:t2:0'])
    expect(b.llamar('comprar_articulo', { p_tipo: 'avatar', p_articulo: 'm02', p_tono: 't4' })).toBe('ya_comprado')
  })
  it('elegir la piel cambia las dos filas de la base; el gratis no tiene fila', () => {
    const b = crearBanco({ saldo: 31400, limites: false })
    b.llamar('comprar_articulo', { p_tipo: 'avatar', p_articulo: 'f01', p_tono: 't1' })
    b.llamar('comprar_articulo', { p_tipo: 'avatar', p_articulo: 'f01.animado', p_tono: 't1' })
    expect(b.llamar('elegir_tono', { p_tipo: 'avatar', p_articulo: 'f01', p_tono: 't4' })).toBe('ok')
    expect(inv(b)).toEqual(['f01:t4:0', 'f01.animado:t4:1'])
    expect(b.llamar('comprar_articulo', { p_tipo: 'avatar', p_articulo: 'inicial' })).toBe('no_existe')
    expect(b.llamar('usar_articulo', { p_tipo: 'avatar', p_articulo: 'inicial' })).toBe('ok')
    expect(inv(b).some((f) => f.endsWith(':1'))).toBe(false)
  })
})

// ── 4. El núcleo: lo que dice el servidor, la piel compartida y el pendiente ──
describe('4. TIE-1b 1b-ii · avataresCore', () => {
  const sabida = (comprados = {}, enUso = 'inicial') => ({ cargado: true, comprados, enUso, tono: comprados[enUso] ?? null })
  it('desdeInventario: cuenta nueva = la inicial; lo desconocido y lo de otro tipo se ignoran', () => {
    expect(desdeInventarioAvatares([])).toEqual({ comprados: {}, enUso: 'inicial', tono: null })
    expect(desdeInventarioAvatares([
      { tipo: 'avatar', articulo: 'f01', tono: 't3', en_uso: false },
      { tipo: 'avatar', articulo: 'f01.animado', tono: 't3', en_uso: true },
      { tipo: 'avatar', articulo: 'leon', tono: 't1', en_uso: false },
      { tipo: 'reverso', articulo: 'azul', tono: 'claro', en_uso: true },
      { tipo: 'avatar', articulo: 'm02', tono: 'medio', en_uso: false },
    ])).toEqual({ comprados: { f01: 't3', 'f01.animado': 't3', m02: 't1' }, enUso: 'f01.animado', tono: 't3' })
  })
  it('la piel compartida (8½): comprar el animado crea el estático; el tono vale para los dos', () => {
    // (la fábrica ya añadió el artículo comprado antes de llamarla)
    expect(pielCompartida({ 'f02.animado': 't2' }, 'f02.animado', 't2', 'comprar')).toEqual({ f02: 't2', 'f02.animado': 't2' })
    expect(pielCompartida({ f02: 't4', 'f02.animado': 't2' }, 'f02.animado', 't2', 'comprar')).toEqual({ f02: 't2', 'f02.animado': 't2' })
    expect(pielCompartida({ f02: 't1', 'f02.animado': 't1', m01: 't3' }, 'f02', 't4', 'tono'))
      .toEqual({ f02: 't4', 'f02.animado': 't4', m01: 't3' })
    expect(pielCompartida({ f02: 't1' }, 'f02', 't3', 'comprar')).toEqual({ f02: 't3' })
    expect(pielCompartida({ x: 1 }, 'inicial', 't3', 'tono')).toEqual({ x: 1 })
  })
  it('INV-95 · pendiente SE DERIVA: animado fuera de `avatares_hechos` = se pinta el estático', () => {
    expect(esHecho(null, 'f01', 't1')).toBe(true)          // respaldo de arranque
    expect(esHecho(null, 'f01', 't3')).toBe(false)
    expect(esHecho(null, 'f01', 't3', 's')).toBe(true)     // el estático, siempre
    expect(esHecho(['f01_t3_a'], 'f01', 't3')).toBe(true)  // manda el servidor
    expect(esHecho(['f01_t3_a'], 'f01', 't1')).toBe(false)
    expect(paraPintar({ base: 'f01', tono: 't3', nivel: 'a' }, null)).toEqual({ base: 'f01', tono: 't3', nivel: 's' })
    expect(paraPintar({ base: 'f01', tono: 't3', nivel: 'a' }, ['f01_t3_a'])).toEqual({ base: 'f01', tono: 't3', nivel: 'a' })
    expect(paraPintar({ base: 'm06', tono: 'zz', nivel: 's' }, null)).toEqual({ base: 'm06', tono: 't1', nivel: 's' })
    expect(paraPintar({ base: 'leon', tono: 't1', nivel: 's' }, null)).toBeNull()
    expect(paraPintar(null, null)).toBeNull()
    expect([pideHechos({ base: 'f01', tono: 't1', nivel: 'a' }), pideHechos({ base: 'f01', tono: 't2', nivel: 'a' }), pideHechos({ base: 'f01', tono: 't2', nivel: 's' })])
      .toEqual([false, true, false])
  })
  it('el propio desde la foto del canal; los ajenos por nombre, sin mayúsculas', () => {
    expect(avatarDeFoto(sabida({ 'f03.animado': 't2' }, 'f03.animado'))).toEqual({ base: 'f03', tono: 't2', nivel: 'a' })
    expect(avatarDeFoto(sabida())).toBeNull()
    expect(avatarDeFoto(null)).toBeNull()
    const m = mapaAvatares([{ username: 'Chamo_Pro', avatar: 'f01', tono: 't1', nivel: 'a' }, { avatar: 'f02' }])
    expect([...m.keys()]).toEqual(['chamo_pro'])
  })
  it('el estado de cada personaje: sin · estático · animado · pendiente', () => {
    const foto = sabida({ f01: 't3', 'f02.animado': 't3', f02: 't3', 'f03.animado': 't2', f03: 't2' }, 'f03.animado')
    expect(['f01', 'f02', 'f03', 'm01'].map((b) => estadoBase(foto, b, null)).map((e) => `${e.base}:${e.estado}:${e.tono}:${e.nivelEnUso}`))
      .toEqual(['f01:estatico:t3:null', 'f02:pendiente:t3:null', 'f03:animado:t2:a', 'm01:sin:null:null'])
  })
  it('la cuadrícula del perfil (decisión 6): inicial, los comprados en el orden del catálogo, y «+»', () => {
    expect(CELDAS_PERFIL).toBe(8)
    const vacia = celdasPerfil(sabida(), null)
    expect([vacia.celdas.map((c) => c.id), vacia.mas]).toEqual([['inicial'], 7])
    expect(vacia.celdas[0].enUso).toBe(true)
    const foto = sabida({ m01: 't1', f01: 't3', 'f02.animado': 't3', f02: 't3' }, 'm01')
    const { celdas, mas } = celdasPerfil(foto, null)
    expect(celdas.map((c) => `${c.articulo}:${c.enUso ? 1 : 0}:${c.avatar ? `${c.avatar.tono}${c.avatar.nivel}` : '-'}`))
      .toEqual(['inicial:0:-', 'f01:0:t3s', 'f02.animado:0:t3s', 'm01:1:t1s'])
    expect(mas).toBe(4)
    const todos = Object.fromEntries(IDS_AVATAR.map((b) => [b, 't1']))
    expect(celdasPerfil(sabida(todos), null)).toMatchObject({ mas: 0 })
    expect(celdasPerfil(sabida(todos), null).celdas).toHaveLength(13)
  })
})

// ── 5. El canal: la tercera instancia de la fábrica ──────────────────────────
function canal({ saldo = 31400, copia = null } = {}) {
  const banco = crearBanco({ saldo, limites: false })
  const guardado = []
  const almacen = { leer: () => copia ?? { enUso: null, tono: null }, guardar: (e, t) => guardado.push([e, t]) }
  return { banco, guardado, control: crearControlAvatares({ api: crearTiendaApi(banco), almacen }) }
}

describe('5. TIE-1b 1b-ii · el canal de los avatares', () => {
  it('arranca con la copia del aparato, sin dar nada por comprado; basura = la inicial', () => {
    expect(canal({ copia: { enUso: 'f01.animado', tono: 't3' } }).control.leer())
      .toEqual({ cargado: false, comprados: {}, enUso: 'f01.animado', tono: 't3' })
    expect(canal({ copia: { enUso: 'leon', tono: 't9' } }).control.leer())
      .toEqual({ cargado: false, comprados: {}, enUso: 'inicial', tono: null })
  })
  it('estático, mejora, piel y la inicial: el canal dice lo mismo que el banco', async () => {
    const { control, banco, guardado } = canal()
    await control.refrescar()
    expect(await control.comprar('f01', 't3')).toBe('ok')
    expect(control.leer()).toMatchObject({ comprados: { f01: 't3' }, enUso: 'f01', tono: 't3' })
    expect(await control.comprar('f01.animado', 't3')).toBe('ok')
    expect(banco.saldo).toBe(1400)
    expect(control.leer()).toMatchObject({ comprados: { f01: 't3', 'f01.animado': 't3' }, enUso: 'f01.animado', tono: 't3' })
    expect(await control.elegirTono('f01.animado', 't2')).toBe('ok')
    expect(control.leer()).toMatchObject({ comprados: { f01: 't2', 'f01.animado': 't2' }, enUso: 'f01.animado', tono: 't2' })
    expect(await control.usar('inicial')).toBe('ok')
    expect(control.leer()).toMatchObject({ enUso: 'inicial', tono: null })
    expect(guardado.at(-1)).toEqual(['inicial', null])
    await control.refrescar()
    expect(control.leer()).toMatchObject({ comprados: { f01: 't2', 'f01.animado': 't2' }, enUso: 'inicial' })
  })
  it('comprar el animado sin el estático: la foto trae los dos, como el banco', async () => {
    const { control } = canal()
    await control.refrescar()
    expect(await control.comprar('m05.animado', 't3')).toBe('ok')
    expect(control.leer()).toMatchObject({ comprados: { m05: 't3', 'm05.animado': 't3' }, enUso: 'm05.animado' })
  })
  it('la copia del aparato: `ajilei.avatar` y `ajilei.avatar.tono`; sin tono, la clave se va; denegado, no rompe', () => {
    expect([AVATAR_KEY, AVATAR_TONO_KEY]).toEqual(['ajilei.avatar', 'ajilei.avatar.tono'])
    const m = new Map()
    const a = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }
    const al = crearAlmacenAvatares(() => a)
    al.guardar('f01.animado', 't3')
    expect(Object.fromEntries(m)).toEqual({ 'ajilei.avatar': 'f01.animado', 'ajilei.avatar.tono': 't3' })
    al.guardar('leon', null)
    expect(Object.fromEntries(m)).toEqual({ 'ajilei.avatar': 'inicial' })
    const roto = crearAlmacenAvatares(() => { throw new Error('SecurityError') })
    expect(roto.leer()).toEqual({ enUso: null, tono: null })
    expect(() => roto.guardar('f01', 't1')).not.toThrow()
  })
  it('el enchufe: `avatares_hechos` se pide UNA vez por carga', async () => {
    let llamadas = 0
    const api = { avataresHechos: async () => { llamadas++; return ['f01_t3_a'] }, avataresDe: async () => [] }
    const control = { suscribir: () => () => {}, leer: () => null }
    enchufarAvatares({ control, api })
    expect(canalAvatares()).toBe(control)
    await Promise.all([cargarHechos(), cargarHechos()])
    await cargarHechos()
    expect(llamadas).toBe(1)
    enchufarAvatares({})
    expect(canalAvatares()).toBeNull()
  })
})

// ── 6. El estante y la vitrina ───────────────────────────────────────────────
describe('6. TIE-1b 1b-ii · el estante y la vitrina', () => {
  const sabida = (comprados = {}, enUso = 'inicial') => ({ cargado: true, comprados, enUso, tono: comprados[enUso] ?? null })
  it('«Avatares» es un estante vivo', () => {
    expect(ESTANTES.find((e) => e.id === 'avatares').pronto).toBeUndefined()
    expect(normalizarEstante('avatares')).toBe('avatares')
  })
  it('las filas, en el orden del catálogo, con su estado y lo que «Usar» pone', () => {
    const f = filasAvatares(sabida({ f01: 't3', 'f02.animado': 't3', f02: 't3' }, 'f01'), null)
    expect(f.map((x) => x.base)).toEqual(IDS_AVATAR)
    expect(f.slice(0, 3).map((x) => `${x.estado}:${x.usar}:${x.nivelEnUso}:${x.pinta.base}_${x.pinta.tono}_${x.pinta.nivel}`))
      .toEqual(['estatico:f01:s:f01_t3_s', 'pendiente:f02.animado:null:f02_t3_s', 'sin:f03:null:f03_t1_s'])
  })
  it('la vitrina: cada nivel es su artículo, con su precio y su `cta`', () => {
    const nada = vistaAvatar({ id: 'f03', foto: sabida(), saldo: 31400 })
    expect([nada.articulo, nada.nivel, nada.precio, nada.cta, nada.tono]).toEqual(['f03', 's', 12000, 'comprar', 't1'])
    const ani = vistaAvatar({ id: 'f03', foto: sabida(), saldo: 31400, nivel: 'a', previa: 't2' })
    expect([ani.articulo, ani.precio, ani.mejora, ani.pendiente, ani.tono, ani.pinta.nivel]).toEqual(['f03.animado', 30000, false, false, 't2', 'a'])
    const mejora = vistaAvatar({ id: 'f01', foto: sabida({ f01: 't3' }, 'f01'), saldo: 31400, nivel: 'a', previa: 't1' })
    expect([mejora.precio, mejora.mejora, mejora.pendiente, mejora.tono, mejora.pinta.nivel, mejora.conPiel]).toEqual([18000, true, true, 't3', 's', 'f01'])
    expect(vistaAvatar({ id: 'f01', foto: sabida({ f01: 't3' }, 'f01'), saldo: 0 }).cta).toBe('en_uso')
    const falta = vistaAvatar({ id: 'f01', foto: sabida({ f01: 't3' }, 'f01'), saldo: 4000, nivel: 'a' })
    expect([falta.cta, falta.falta]).toEqual(['falta', 14000])
    const usar = vistaAvatar({ id: 'f01', foto: sabida({ f01: 't1', 'f01.animado': 't1' }, 'f01.animado'), saldo: 0, nivel: 's' })
    expect([usar.cta, usar.articulo, usar.conPiel]).toEqual(['usar', 'f01', 'f01.animado'])
    expect(vistaAvatar({ id: 'f01', foto: { cargado: false }, saldo: 31400 }).cta).toBe('esperando')
    expect(vistaAvatar({ id: 'inicial', foto: sabida(), saldo: 0 })).toBeNull()
  })
  it('A3-1 · la ficha de la vitrina: la venta mientras no se tiene, la nota de 72 h del tono mirado y la producción', () => {
    const corto = (v) => [v.venta, v.nota72, v.produccion, v.sexo]
    // Estático sin comprar: la venta, sin nota (el estático existe siempre).
    expect(corto(vistaAvatar({ id: 'f02', foto: sabida(), saldo: 31400, previa: 't3' }))).toEqual(['estatico', false, false, 'f'])
    // Animado sin comprar: con el tono mirado hecho (f01 t1), sin nota; sin hacer (f02 t3), con nota.
    expect(corto(vistaAvatar({ id: 'f01', foto: sabida(), saldo: 31400, nivel: 'a' }))).toEqual(['animado', false, false, 'f'])
    expect(corto(vistaAvatar({ id: 'f02', foto: sabida(), saldo: 31400, nivel: 'a', previa: 't3' }))).toEqual(['animado', true, false, 'f'])
    // La mejora (tiene el estático): «Dale vida», con la nota si su tono no está hecho.
    expect(corto(vistaAvatar({ id: 'm01', foto: sabida({ m01: 't1' }, 'm01'), saldo: 31400, nivel: 'a' }))).toEqual(['mejora', true, false, 'm'])
    expect(corto(vistaAvatar({ id: 'm02', foto: sabida({ m02: 't2' }, 'm02'), saldo: 31400, nivel: 'a' }))).toEqual(['mejora', false, false, 'm'])
    // Comprado: sin venta; el animado en un tono sin hacer, en producción.
    expect(corto(vistaAvatar({ id: 'f02', foto: sabida({ f02: 't3', 'f02.animado': 't3' }, 'f02.animado'), saldo: 0, nivel: 'a' }))).toEqual([null, false, true, 'f'])
    expect(corto(vistaAvatar({ id: 'f01', foto: sabida({ f01: 't3' }, 'f01'), saldo: 0, nivel: 's' }))).toEqual([null, false, false, 'f'])
  })
  it('A3 · el recibo sale de la vista de antes de pagar: caso, hechos de la base, piel y lo que pinta', () => {
    const hechos = ['f01_t1_a', 'f01_t2_a', 'm02_t2_a']
    expect(hechosDeBase(hechos, 'f01')).toBe(2)
    expect(hechosDeBase(null, 'f01')).toBe(1) // el respaldo de arranque
    expect(hechosDeBase(['f01_t1_a', 'f01_t2_a', 'f01_t3_a', 'f01_t4_a'], 'f01')).toBe(4)
    const est = reciboAvatar(vistaAvatar({ id: 'f02', foto: sabida(), saldo: 31400, previa: 't3' }), hechos)
    expect(est).toEqual({ base: 'f02', tono: 't3', caso: 'estatico', n: null, sexo: 'f', pinta: { base: 'f02', tono: 't3', nivel: 's' } })
    const ani = reciboAvatar(vistaAvatar({ id: 'f01', foto: sabida(), saldo: 31400, nivel: 'a' }), hechos)
    expect([ani.caso, ani.n, ani.tono, ani.pinta.nivel]).toEqual(['animado', 2, 't1', 'a']) // t1 hecho: se mueve
    const aniT3 = reciboAvatar(vistaAvatar({ id: 'f01', foto: sabida(), saldo: 31400, nivel: 'a', previa: 't3' }), hechos)
    expect([aniT3.tono, aniT3.pinta.nivel]).toEqual(['t3', 's']) // t3 sin hacer: estático
    const mej = reciboAvatar(vistaAvatar({ id: 'm02', foto: sabida({ m02: 't1' }, 'm02'), saldo: 31400, nivel: 'a' }), hechos)
    expect([mej.caso, mej.n, mej.sexo, mej.tono, mej.pinta.nivel]).toEqual(['mejora', 1, 'm', 't1', 's'])
    expect(reciboAvatar(null, hechos)).toBeNull()
  })
  it('A3 · las claves del recibo: el titular por caso y género, y la línea de 0–4 hechos', () => {
    expect(clavesRecibo({ caso: 'estatico', n: null, sexo: 'm' })).toEqual(['tie.ava.recibo.estatico'])
    expect(clavesRecibo({ caso: 'animado', n: 0, sexo: 'f' })).toEqual(['tie.ava.recibo.animado.f', 'tie.ava.recibo.hechos.0'])
    expect(clavesRecibo({ caso: 'mejora', n: 3, sexo: 'm' })).toEqual(['tie.ava.recibo.mejora.m', 'tie.ava.recibo.hechos.3'])
    expect(clavesRecibo({ caso: 'animado', n: 4, sexo: 'm' })).toEqual(['tie.ava.recibo.animado.m', 'tie.ava.recibo.hechos.4'])
    for (const k of ['estatico', 'animado.f', 'animado.m', 'mejora.f', 'mejora.m', 'hechos.0', 'hechos.1', 'hechos.2', 'hechos.3', 'hechos.4']) {
      expect(TEXTOS_TIE_ES[`tie.ava.recibo.${k}`], k).toBeTypeOf('string')
    }
    expect(clavesRecibo(null)).toEqual([])
  })
  it('L-1: ningún animado tiene aún su 512 en Storage, y la lista solo admite hechos del catálogo', () => {
    expect(ANIMADOS_512).toEqual([])
    for (const k of ANIMADOS_512) expect(ANIMADOS_HECHOS_ARRANQUE).toContain(k)
  })
  it('los textos: un nombre por base, en el trozo de la tienda, sin pisar la entrada', () => {
    expect(IDS_AVATAR.map((id) => TEXTOS_TIE_ES[`tie.ava.nombre.${id}`]))
      .toEqual(['Carmen', 'Jennifer', 'Marisela', 'Gabriela', 'Elena', 'María', 'Omar', 'Claudio', 'Sergio', 'Adrián', 'Alejandro', 'Wilmer'])
    expect(TEXTOS_TIE_ES['tie.ava.pendiente']).toBe('Animado en producción · hasta 72 h')
    for (const k of Object.keys(TEXTOS_TIE_ES)) expect(TEXTOS_ES[k], k).toBeUndefined()
  })
  it('lo que normaliza el artículo', () => {
    expect(['f01', 'f01.animado', 'inicial', 'leon', null].map(normalizarArticuloAvatar)).toEqual(['f01', 'f01.animado', 'inicial', 'inicial', 'inicial'])
    expect([articuloDe('m02', 'a'), articuloDe('m02', 's')]).toEqual(['m02.animado', 'm02'])
  })
})

// ── 7. INV-95 · los nueve huecos y la mesa ───────────────────────────────────
describe('7. TIE-1b 1b-ii · INV-95: el avatar vive en nueve huecos y nunca en la mesa', () => {
  const src = archivos('src', (n) => /\.(jsx?|css)$/.test(n))
  const usan = src.filter((a) => /\.jsx$/.test(a) && /<Avatar\b/.test(codigo(a)) && !a.endsWith('components/Avatar.jsx'))
  it('`<Avatar>` solo en las pantallas de los huecos (y en la vitrina y el estante de la tienda)', () => {
    // TIE-2 · la cara del estante Avatares (antes `MiniAvatar`, en VitrinaAvatar.jsx) vive en el
    // escaparate (`TiendaEscaparate.jsx`): la referencia se traduce, el hueco es el mismo.
    expect(usan.sort()).toEqual([
      'src/components/BarraSuperior.jsx', 'src/components/HojaContenido.jsx', 'src/components/MiniPerfil.jsx',
      'src/components/VitrinaAvatar.jsx', 'src/screens/Perfil.jsx', 'src/screens/Rankings.jsx', 'src/screens/SalaEspera.jsx',
      'src/screens/TiendaEscaparate.jsx',
    ])
  })
  it('los nueve: barra, hoja ⚙, perfil ×3, fila de Rankings, mini-perfil (Rankings, sala y victoria), silla', () => {
    const n = (a) => (codigo(a).match(/<Avatar\b/g) ?? []).length
    expect({
      barra: n('src/components/BarraSuperior.jsx'), hoja: n('src/components/HojaContenido.jsx'),
      perfil: n('src/screens/Perfil.jsx'), rankings: n('src/screens/Rankings.jsx'),
      miniPerfil: n('src/components/MiniPerfil.jsx'), silla: n('src/screens/SalaEspera.jsx'),
    }).toEqual({ barra: 1, hoja: 1, perfil: 3, rankings: 1, miniPerfil: 1, silla: 1 })
  })
  it('la mesa no lo importa: ni GameTable, ni los óvalos, ni sus hojas', () => {
    const mesa = src.filter((a) => /GameTable|PlayerOval|Oval|mesa/i.test(a.split('/').pop()) && !a.includes('/dev/'))
    expect(mesa.length).toBeGreaterThan(0)
    for (const a of mesa) {
      expect(codigo(a), a).not.toMatch(/components\/Avatar['"]|from '\.\/Avatar'|useAvatarPropio|useAvataresDe|av-img/)
    }
  })
  it('lo que la lámina dejó no llega a la app: ni `?ava=`, ni `AvaLamina`, ni `avatarMando`', () => {
    for (const a of src.filter((x) => !x.startsWith('src/dev/avatar'))) {
      expect(codigo(a), a).not.toMatch(/avatarMando|avatarLamina|AvaHueco|AvaLamina|mandoAva/)
    }
  })
})

// ── 8. Dónde vive cada imagen ────────────────────────────────────────────────
describe('8. TIE-1b 1b-ii · las rutas de las imágenes', () => {
  it('el estático: `public/avatares/<base>_<tono>_<px>.webp`, y el srcset con sus tres anchos', () => {
    expect(TAMANOS_ARCHIVO).toEqual([128, 256, 512])
    expect(urlAvatar('f01', 't3')).toBe('/avatares/f01_t3_256.webp')
    expect(srcsetAvatar('m06', 't4')).toBe('/avatares/m06_t4_128.webp 128w, /avatares/m06_t4_256.webp 256w, /avatares/m06_t4_512.webp 512w')
  })
  it('los 144 archivos que el srcset puede pedir existen', () => {
    const hay = new Set(readdirSync(join(RAIZ, 'public/avatares')))
    for (const b of IDS_AVATAR) for (const tn of TONOS_AVATAR) for (const px of TAMANOS_ARCHIVO) expect(hay.has(`${b}_${tn}_${px}.webp`), `${b}_${tn}_${px}`).toBe(true)
  })
  it('el animado: Storage, bucket `avatares`, carpeta `animados/`; el bypass puede servirlo de local', () => {
    expect(urlAvatar('f03', 't2', 'a')).toMatch(/\/storage\/v1\/object\/public\/avatares\/animados\/ava_f03_t2_a\.webp$/)
    fijarFuenteAnimados((b, t) => `/local/${b}_${t}`)
    expect(urlAvatar('f03', 't2', 'a')).toBe('/local/f03_t2')
    fijarFuenteAnimados(null)
    expect(urlAvatar('f03', 't2', 'a')).toMatch(/ava_f03_t2_a\.webp$/)
  })
  it('el banco del bypass siembra la fuente local solo en desarrollo (dist no la lleva)', () => {
    expect(codigo('src/dev/billeteraFalsa.js')).toMatch(/import\('\.\/animadosLocales\.js'\)/)
    expect(readFileSync(join(RAIZ, 'src/dev/animadosLocales.js'), 'utf8')).toMatch(/salida-storage\/animados/)
  })
})
