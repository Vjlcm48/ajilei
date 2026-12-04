/**
 * TIE-1b 1b-ii · avataresApi — el avatar de los demás (por nombre) y los animados hechos.
 * Rector: AJILEI_TIE-1b_Fase1b-ii_Avatares_v1.1.md §1.0, con la decisión del STOP-S
 * (`avatares_de` por nombre). La API contra el banco imitado (el mismo contrato que
 * Supabase) y el espejo banco ↔ migración.
 * Ejecutar: npm test
 */
import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'
import { crearAvataresApi, traducirAvatares, traducirHechos, claveNombre, TOPE_AVATARES_DE } from './avataresApi.js'
import { crearBanco, AVATARES_HECHOS_SQL, TOPE_AVATARES_DE_SQL } from '../dev/bancoImitado.js'

const YO = 'test1976' // el `usuario` por defecto del banco imitado

describe('1. Las traducciones', () => {
  it('avatares: solo filas del contrato, con el tono como t1…t4 y el nombre tal cual', () => {
    expect(traducirAvatares(null)).toBeNull()
    expect(traducirAvatares([
      { username: 'Panita7', avatar: 'f02', tono: 3, nivel: 'a' },
      { username: 'Panita7', avatar: 'leon', tono: 1, nivel: 's' },
      { username: 'Panita7', avatar: 'm01', tono: 5, nivel: 's' },
      { username: 'Panita7', avatar: 'm01', tono: 2, nivel: 'k' },
      { username: null, avatar: 'm01', tono: 2, nivel: 's' },
    ])).toEqual([{ username: 'Panita7', avatar: 'f02', tono: 't3', nivel: 'a' }])
  })
  it('hechos: `<base>_<tono>_<nivel>`', () => {
    expect(traducirHechos({})).toBeNull()
    expect(traducirHechos([{ base: 'f01', tono: 't1', nivel: 'a' }, { base: 'x', tono: 't1', nivel: 's' }])).toEqual(['f01_t1_a'])
  })
  it('la clave de un nombre es la de la unicidad de profiles: sin mayúsculas', () => {
    expect(claveNombre('Panita7')).toBe(claveNombre('PANITA7'))
  })
})

describe('2. Contra el banco imitado', () => {
  const nuevo = () => {
    const b = crearBanco()
    b.sembrarInventario([{ tipo: 'avatar', articulo: 'f02.animado', tono: 't3', en_uso: true }, { tipo: 'avatar', articulo: 'f02', tono: 't3' }])
    b.sembrarAvatares([{ username: 'Panita7', avatar: 'm06', tono: 't4', nivel: 's' }])
    return b
  }
  it('el propio sale de inventario, el ajeno de lo sembrado, con el nombre tal cual; quien no tiene, sin fila', async () => {
    const api = crearAvataresApi(nuevo())
    expect(await api.avataresDe(['TEST1976', 'panita7', 'sin_avatar', 'Panita7'])).toEqual([
      { username: YO, avatar: 'f02', tono: 't3', nivel: 'a' },
      { username: 'Panita7', avatar: 'm06', tono: 't4', nivel: 's' },
    ])
  })
  it('sin nombres no llama; lo que no es un nombre se descarta; repetidos sin mayúsculas, una vez; más de 200 se recorta', async () => {
    const b = nuevo()
    let llamadas = 0, ultimo = null
    const espia = { rpc: (n, p) => { llamadas++; ultimo = p; return b.rpc(n, p) }, from: (t) => b.from(t) }
    const api = crearAvataresApi(espia)
    expect(await api.avataresDe([])).toEqual([])
    expect(await api.avataresDe(['corto', 'con espacio', 'demasiado_largo_ya', null, 7])).toEqual([])
    expect(llamadas).toBe(0)
    await api.avataresDe(['Panita7', 'PANITA7', 'panita7'])
    expect(ultimo.p_nombres).toEqual(['Panita7'])
    const muchos = Array.from({ length: 250 }, (_, i) => `nadie_${String(i).padStart(3, '0')}`)
    expect(await api.avataresDe(muchos)).toEqual([])
    expect(ultimo.p_nombres).toHaveLength(TOPE_AVATARES_DE)
  })
  it('el banco contesta como el SQL: más de 200 nombres → error `limite`, y la API → null', async () => {
    const b = nuevo()
    const r = await b.rpc('avatares_de', { p_nombres: Array.from({ length: 201 }, (_, i) => `nadie_${i}`) })
    expect(r).toEqual({ data: null, error: { code: 'P0001', message: 'limite' } })
    const api = crearAvataresApi({ rpc: () => Promise.resolve(r) })
    expect(await api.avataresDe(['Panita7'])).toBeNull()
  })
  it('avatares_hechos: las 54, y sube cuando se marca uno', async () => {
    const b = nuevo()
    const api = crearAvataresApi(b)
    const hechos = await api.avataresHechos()
    expect(hechos).toHaveLength(54)
    expect(hechos.filter((h) => h.endsWith('_a'))).toEqual(['f01_t1_a', 'f03_t2_a', 'f06_t4_a', 'm02_t2_a', 'm05_t3_a', 'm06_t3_a'])
    b.marcarHecho('f02', 't3')
    expect(await api.avataresHechos()).toContain('f02_t3_a')
    expect(await crearAvataresApi({ from: () => ({ select: () => Promise.reject(new Error('red')) }) }).avataresHechos()).toBeNull()
  })
})

describe('3. Banco = migraciones', () => {
  const dir = join(process.cwd(), 'supabase/migrations')
  const leer = (parte) => readFileSync(join(dir, readdirSync(dir).find((f) => f.includes(parte))), 'utf8')
  it('por nombre, sin mayúsculas, con el tope del SQL', () => {
    const sql = leer('tie1b_avatares')
    expect(sql).toMatch(/create or replace function public\.avatares_de\(p_nombres text\[\]\)/)
    expect(sql).toMatch(/where lower\(p\.username\) in \(select lower\(x\.n\) from unnest\(p_nombres\)/)
    expect(sql).toMatch(/cardinality\(p_nombres\), 0\) > 200 then\s+raise exception 'limite'/)
    expect([TOPE_AVATARES_DE, TOPE_AVATARES_DE_SQL]).toEqual([200, 200])
  })
  it('las 54 de `avatares_hechos` son las que siembra `tie1b` (C.2)', () => {
    const sql = leer('tie1b_tienda')
    const bases = sql.match(/unnest\(array\[('f01'[^\]]*)\]\) b,/)[1].match(/'(\w+)'/g).map((x) => x.slice(1, -1))
    const tonos = sql.match(/unnest\(array\[('t1'[^\]]*)\]\) t/)[1].match(/'(\w+)'/g).map((x) => x.slice(1, -1))
    const animados = [...sql.match(/insert into public\.avatares_hechos \(base, tono, nivel\)\s+values ([^;]*);/)[1]
      .matchAll(/\('(\w+)', '(t\d)', 'a'\)/g)].map((m) => `${m[1]}_${m[2]}_a`)
    expect([...AVATARES_HECHOS_SQL]).toEqual([...bases.flatMap((b) => tonos.map((t) => `${b}_${t}_s`)), ...animados])
  })
})
