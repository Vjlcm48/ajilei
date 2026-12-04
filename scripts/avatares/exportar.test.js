/**
 * TIE-1b 1b-ii · El guion de exportación de avatares, con PNG sintéticos.
 * Rector: AJILEI_TIE-1b_Fase1b-ii_Avatares_v1.1.md §1.2: la medida de la caja del
 * alfa, la normalización (uno centrado, uno desplazado un 10 %), los tres tamaños,
 * la idempotencia y que la carpeta master solo se lee.
 * Ejecutar: npm test
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { mkdtempSync, writeFileSync, readdirSync, readFileSync, rmSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { Buffer } from 'node:buffer'
import { tmpdir } from 'node:os'
import sharp from 'sharp'
import {
  IDS, ANIMADOS, TAMANOS, archivoEstatico, archivoAnimado, maestroDe,
  cajaAlfa, desvio, planNormalizar, leerRGBA, normalizar, aWebp, exportar,
} from './exportar.mjs'

const LADO = 200

/** Un PNG de LADO×LADO con un disco opaco de radio `r` centrado en (cx, cy) y una mota de alfa 10. */
function discoPng(cx, cy, r) {
  const data = Buffer.alloc(LADO * LADO * 4)
  for (let y = 0; y < LADO; y++) {
    for (let x = 0; x < LADO; x++) {
      const i = (y * LADO + x) * 4
      if ((x - cx + 0.5) ** 2 + (y - cy + 0.5) ** 2 <= r * r) data.set([200, 140, 90, 255], i)
    }
  }
  data[3] = 10 // la mota del recorte: por debajo del umbral, no cuenta
  return sharp(data, { raw: { width: LADO, height: LADO, channels: 4 } }).png().toBuffer()
}

const cajaDe = async (png) => { const { data, lado } = await leerRGBA(png); return cajaAlfa(data, lado, lado) }

describe('1. La medida', () => {
  it('la caja del alfa ignora las motas bajo el umbral', async () => {
    expect(await cajaDe(await discoPng(100, 100, 50))).toEqual({ x0: 50, y0: 50, x1: 149, y1: 149 })
  })
  it('la desviación, por borde y en % del lado', () => {
    const m = { x0: 50, y0: 50, x1: 149, y1: 149 }
    expect(desvio({ x0: 70, y0: 50, x1: 169, y1: 149 }, m, LADO)).toEqual({ izq: 10, arr: 0, der: 10, aba: 0, max: 10 })
  })
  it('el maestro: T4 en f06 y m06, T1 en el resto', () => {
    expect(maestroDe('f01')).toBe('f01_t1')
    expect(maestroDe('m05')).toBe('m05_t1')
    expect(maestroDe('f06')).toBe('f06_t4')
    expect(maestroDe('m06')).toBe('m06_t4')
  })
})

describe('2. La normalización', () => {
  const maestra = { x0: 50, y0: 50, x1: 149, y1: 149 }
  it('centrado: no hay nada que mover', () => {
    expect(planNormalizar(maestra, maestra, LADO)).toEqual({ escala: 1, ladoNuevo: LADO, dx: 0, dy: 0 })
  })
  it('desplazado un 10 %: vuelve al sitio del maestro sin escalar', async () => {
    const img = await leerRGBA(await discoPng(120, 100, 50))
    const caja = cajaAlfa(img.data, LADO, LADO)
    const plan = planNormalizar(caja, maestra, LADO)
    expect(plan).toEqual({ escala: 1, ladoNuevo: LADO, dx: -20, dy: 0 })
    const n = await normalizar(img, plan)
    expect(cajaAlfa(n.data, LADO, LADO)).toEqual(maestra)
  })
  it('más chico: escala única hasta la caja del maestro, centrado donde él', async () => {
    const img = await leerRGBA(await discoPng(80, 120, 40))
    const plan = planNormalizar(cajaAlfa(img.data, LADO, LADO), maestra, LADO)
    expect(plan.escala).toBe(1.25)
    const c = cajaAlfa((await normalizar(img, plan)).data, LADO, LADO)
    for (const k of ['x0', 'y0', 'x1', 'y1']) expect(Math.abs(c[k] - maestra[k])).toBeLessThanOrEqual(1)
  })
  it('nunca saca la caja del alfa del lienzo', () => {
    const plan = planNormalizar({ x0: 0, y0: 0, x1: 99, y1: 99 }, { x0: 150, y0: 150, x1: 199, y1: 199 }, LADO)
    expect(plan.ladoNuevo).toBe(100)
    expect(plan.dx).toBeLessThanOrEqual(LADO - 50)
    const grande = planNormalizar({ x0: 90, y0: 90, x1: 109, y1: 109 }, { x0: 0, y0: 0, x1: 199, y1: 199 }, LADO)
    expect(grande.escala).toBeLessThanOrEqual(10)
    expect(grande.dx).toBeGreaterThanOrEqual(-Math.floor(90 * grande.ladoNuevo / LADO))
  })
})

describe('3. Los tres tamaños', () => {
  it('512, 256 y 128, cuadrados, con alfa, y los mismos bytes dos veces', async () => {
    const img = await leerRGBA(await discoPng(100, 100, 50))
    for (const px of TAMANOS) {
      const a = await aWebp(img, px)
      const m = await sharp(a).metadata()
      expect([m.format, m.width, m.height, m.hasAlpha]).toEqual(['webp', px, px, true])
      expect((await aWebp(img, px)).equals(a)).toBe(true)
    }
  }, 30_000) // seis WebP con `effort` 6: con la suite entera en paralelo pasa de 5 s
})

// Con los tamaños y el `effort` reales el lote tarda minuto y medio: aquí, uno chico y
// `effort` 0. Los tres tamaños de verdad los prueba §3.
const RAPIDO = { tamanos: [32], webp: { quality: 85, effort: 0 }, registro: () => {} }

describe('4. El lote entero: exportar', () => {
  let raiz, master
  beforeAll(async () => {
    raiz = mkdtempSync(join(tmpdir(), 'ava-'))
    master = join(raiz, 'master')
    mkdirSync(master)
    const centrado = await discoPng(100, 100, 50)
    const desplazado = await discoPng(120, 100, 50)
    for (const id of IDS) writeFileSync(join(master, archivoEstatico(id)), id === 'f02_t3' ? desplazado : centrado)
    for (const id of ANIMADOS) writeFileSync(join(master, archivoAnimado(id)), Buffer.from(`animado ${id}`))
    writeFileSync(join(master, 'catalogo_avatares.xlsx'), 'se ignora')
  })
  afterAll(() => rmSync(raiz, { recursive: true, force: true }))

  it('un WebP por id y tamaño, los animados copiados sin tocar, la master intacta, y dos corridas iguales', async () => {
    const antes = readdirSync(master).sort()
    const destino = join(raiz, 'publico'), storage = join(raiz, 'storage')
    const { n, lote } = await exportar(master, {}, { destino, storage, ...RAPIDO })
    expect(n).toBe(48)
    expect(readdirSync(destino).sort()).toEqual(IDS.map((id) => `${id}_32.webp`).sort())
    expect(lote.medidas.f02_t3.normaliza).toBe(true)
    expect(IDS.filter((id) => lote.medidas[id].normaliza)).toEqual(['f02_t3'])
    for (const id of ANIMADOS) expect(readFileSync(join(storage, archivoAnimado(id)), 'utf8')).toBe(`animado ${id}`)
    expect(readdirSync(master).sort()).toEqual(antes)
    const primera = Object.fromEntries(readdirSync(destino).map((f) => [f, readFileSync(join(destino, f))]))
    await exportar(master, {}, { destino, storage, ...RAPIDO })
    for (const [f, b] of Object.entries(primera)) expect(readFileSync(join(destino, f)).equals(b)).toBe(true)
  }, 30_000)

  it('--sin-normalizar deja el archivo como viene y lo anota', async () => {
    const { lote } = await exportar(master, { sinNormalizar: ['f02_t3'] }, { destino: join(raiz, 'p2'), storage: join(raiz, 's2'), ...RAPIDO })
    expect(lote.medidas.f02_t3).toMatchObject({ excede: true, normaliza: false, excluido: true })
  }, 30_000)
})
