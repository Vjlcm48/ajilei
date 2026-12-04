// ── TIE-1b 1b-ii · Exportación de los avatares ──────────────────────────────
// Rector: AJILEI_TIE-1b_Fase1b-ii_Avatares_v1.1.md §1. Un guion, dos órdenes:
//
//   npm run avatares:medir    -- "<carpeta master>" [--sin-normalizar id,…]
//   npm run avatares:exportar -- "<carpeta master>" [--sin-normalizar id,…]
// (f01_t3 va siempre sin normalizar: SIN_NORMALIZAR_SELLADO; la bandera suma ids)
//
// `medir` no escribe en `public/`: mide la caja del alfa de los 48 PNG, la compara
// con la del maestro de su base, escribe `scripts/avatares/medidas.json` y las
// hojas de contacto H1–H3 en `laminas/tie1b-ii/` (sin seguimiento de git).
// `exportar` escribe `public/avatares/{base}_{tono}_{512|256|128}.webp` y copia
// los 6 animados SIN TOCARLOS a `scripts/avatares/salida-storage/animados/`.
//
// La carpeta master SOLO SE LEE. Se leen solo los 54 nombres del catálogo (§0):
// 48 `ava_{base}_{tono}_s.png` y 6 `ava_{base}_{tono}_a.webp`; lo demás (el
// `catalogo_avatares.xlsx`) se ignora.
//
// ── LA CAJA DEL ALFA ───────────────────────────────────────────────────────
// El rectángulo de los píxeles con alfa > UMBRAL_ALFA (16 de 255). Con alfa > 0 la
// caja la deciden motas casi invisibles del recorte (f01_t2 daba 24…1223 de ancho
// contra 177…1106); de 16 a 200 la caja no se mueve más de un píxel.
//
// ── LA NORMALIZACIÓN (§1.2) ────────────────────────────────────────────────
// Si algún borde de la caja se separa del de la caja del maestro más del 4 % del
// lado del lienzo, se escala el archivo al tamaño de la caja del maestro y se centra
// donde el maestro. La escala es UNA (la media geométrica de las dos razones de lado):
// escalar ancho y alto por separado deformaría la cara. Nunca recorta la caja del
// alfa: si el sitio del maestro la sacaría del lienzo, el desplazamiento se acota.
// `--sin-normalizar` deja fuera los ids que Victor diga en el STOP-X.
//
// ── IDEMPOTENTE ────────────────────────────────────────────────────────────
// sharp no copia metadatos (ni fecha) salvo que se le pida; libwebp con los mismos
// píxeles y opciones da los mismos bytes. Correrlo dos veces = mismos archivos.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync, readdirSync, statSync } from 'node:fs'
import { join, dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import process from 'node:process'
import sharp from 'sharp'

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..', '..')

export const BASES = ['f01', 'f02', 'f03', 'f04', 'f05', 'f06', 'm01', 'm02', 'm03', 'm04', 'm05', 'm06']
export const TONOS = ['t1', 't2', 't3', 't4']
/** Los 6 animados hechos (migración `tie1b` C.2), como `{base}_{tono}`. */
export const ANIMADOS = ['f01_t1', 'f03_t2', 'f06_t4', 'm02_t2', 'm05_t3', 'm06_t3']
export const TAMANOS = [512, 256, 128]
export const UMBRAL_ALFA = 16
export const LIMITE_DESVIO = 4 // % del lado del lienzo
export const WEBP = Object.freeze({ quality: 85, effort: 6 })
/** Lo que Victor selló en el STOP-X (3-dic): f01_t3 se exporta SIN normalizar (4,47 %, solo
 *  por el borde de abajo; normalizada, la cara salía ×1,026 y 12 px más abajo). La orden sin
 *  `--sin-normalizar` lo respeta, para que `public/avatares/` se reproduzca al byte. */
export const SIN_NORMALIZAR_SELLADO = Object.freeze(['f01_t3'])

/** El maestro de una base: T4 en las de escala desplazada (f06, m06), T1 en el resto. */
export const maestroDe = (base) => `${base}_${base.endsWith('06') ? 't4' : 't1'}`
export const archivoEstatico = (id) => `ava_${id}_s.png`
export const archivoAnimado = (id) => `ava_${id}_a.webp`
/** Los 48 ids `{base}_{tono}`, en el orden del catálogo. */
export const IDS = BASES.flatMap((b) => TONOS.map((t) => `${b}_${t}`))

// ── Medida ───────────────────────────────────────────────────────────────────

/** Caja del alfa de un RGBA crudo: `{ x0, y0, x1, y1 }` inclusiva, o `null` si no hay nada. */
export function cajaAlfa(data, ancho, alto, umbral = UMBRAL_ALFA) {
  let x0 = ancho, y0 = alto, x1 = -1, y1 = -1
  for (let y = 0; y < alto; y++) {
    const fila = y * ancho * 4
    for (let x = 0; x < ancho; x++) {
      if (data[fila + x * 4 + 3] > umbral) {
        if (x < x0) x0 = x
        if (x > x1) x1 = x
        if (y < y0) y0 = y
        if (y > y1) y1 = y
      }
    }
  }
  return x1 < 0 ? null : { x0, y0, x1, y1 }
}

const r2 = (n) => Math.round(n * 100) / 100

/** Desviación de cada borde contra la caja del maestro, en % del lado. */
export function desvio(caja, maestra, lado) {
  const d = (k) => r2(Math.abs(caja[k] - maestra[k]) / lado * 100)
  const r = { izq: d('x0'), arr: d('y0'), der: d('x1'), aba: d('y1') }
  return { ...r, max: Math.max(r.izq, r.arr, r.der, r.aba) }
}

const anchoDe = (c) => c.x1 - c.x0 + 1
const altoDe = (c) => c.y1 - c.y0 + 1

/**
 * Cómo normalizar: escala única y desplazamiento para que la caja quede del tamaño de
 * la del maestro y centrada donde ella, sin sacar la caja del lienzo.
 * Devuelve `{ escala, ladoNuevo, dx, dy }` (dx/dy: dónde cae la esquina de la imagen
 * escalada en el lienzo).
 */
export function planNormalizar(caja, maestra, lado) {
  let escala = Math.sqrt((anchoDe(maestra) * altoDe(maestra)) / (anchoDe(caja) * altoDe(caja)))
  // Que la caja escalada quepa en el lienzo (nunca se recorta el alfa).
  escala = Math.min(escala, lado / anchoDe(caja), lado / altoDe(caja))
  const ladoNuevo = Math.round(lado * escala)
  const s = ladoNuevo / lado
  const centro = (a, b) => (a + b + 1) / 2
  const acotar = (v, min, max) => Math.min(Math.max(v, min), max)
  const dx = acotar(Math.round(centro(maestra.x0, maestra.x1) - centro(caja.x0, caja.x1) * s),
    -Math.floor(caja.x0 * s), lado - Math.ceil((caja.x1 + 1) * s))
  const dy = acotar(Math.round(centro(maestra.y0, maestra.y1) - centro(caja.y0, caja.y1) * s),
    -Math.floor(caja.y0 * s), lado - Math.ceil((caja.y1 + 1) * s))
  return { escala: r2(s * 100) / 100, ladoNuevo, dx, dy }
}

// ── Imagen ───────────────────────────────────────────────────────────────────

/** Lee un archivo (o un buffer) a RGBA crudo en lienzo cuadrado (relleno transparente centrado). */
export async function leerRGBA(entrada) {
  const { data, info } = await sharp(entrada).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const lado = Math.max(info.width, info.height)
  if (info.width === info.height) return { data, lado }
  const lienzo = Buffer.alloc(lado * lado * 4)
  const ox = Math.floor((lado - info.width) / 2), oy = Math.floor((lado - info.height) / 2)
  for (let y = 0; y < info.height; y++) {
    data.copy(lienzo, ((y + oy) * lado + ox) * 4, y * info.width * 4, (y + 1) * info.width * 4)
  }
  return { data: lienzo, lado }
}

const crudo = (data, lado) => sharp(data, { raw: { width: lado, height: lado, channels: 4 } })

/** Aplica un plan: escala la imagen entera y la pega en un lienzo del mismo lado. */
export async function normalizar({ data, lado }, plan) {
  let fuente = data, ladoF = lado
  if (plan.ladoNuevo !== lado) {
    fuente = await crudo(data, lado).resize(plan.ladoNuevo, plan.ladoNuevo, { kernel: 'lanczos3' }).raw().toBuffer()
    ladoF = plan.ladoNuevo
  }
  const lienzo = Buffer.alloc(lado * lado * 4)
  for (let y = 0; y < ladoF; y++) {
    const yd = y + plan.dy
    if (yd < 0 || yd >= lado) continue
    const xa = Math.max(0, -plan.dx), xb = Math.min(ladoF, lado - plan.dx)
    if (xb <= xa) continue
    fuente.copy(lienzo, (yd * lado + xa + plan.dx) * 4, (y * ladoF + xa) * 4, (y * ladoF + xb) * 4)
  }
  return { data: lienzo, lado }
}

/** Un tamaño en WebP (alfa conservado, calidad 85, effort 6, sin metadatos). */
export const aWebp = ({ data, lado }, px, opciones = WEBP) =>
  crudo(data, lado).resize(px, px, { kernel: 'lanczos3' }).webp(opciones).toBuffer()

/** Un tamaño en RGBA crudo (para las hojas). */
const aCrudo = ({ data, lado }, px) =>
  crudo(data, lado).resize(px, px, { kernel: 'lanczos3' }).png().toBuffer()

// ── Lectura del lote ─────────────────────────────────────────────────────────

function comprobarCarpeta(carpeta) {
  if (!carpeta || !existsSync(carpeta) || !statSync(carpeta).isDirectory()) {
    throw new Error(`no existe la carpeta master: ${carpeta ?? '(sin ruta)'}`)
  }
  const hay = new Set(readdirSync(carpeta))
  const faltan = [...IDS.map(archivoEstatico), ...ANIMADOS.map(archivoAnimado)].filter((n) => !hay.has(n))
  if (faltan.length) throw new Error(`faltan ${faltan.length} archivo(s) del catálogo: ${faltan.join(', ')}`)
}

/** Mide los 48: `{ id: { caja, lado, maestro, desvio, normaliza, plan? } }`, más las imágenes. */
export async function medirLote(carpeta, { sinNormalizar = [] } = {}) {
  comprobarCarpeta(carpeta)
  const imgs = {}, cajas = {}
  for (const id of IDS) {
    imgs[id] = await leerRGBA(readFileSync(join(carpeta, archivoEstatico(id))))
    cajas[id] = cajaAlfa(imgs[id].data, imgs[id].lado, imgs[id].lado)
    if (!cajas[id]) throw new Error(`${archivoEstatico(id)} es transparente entero`)
  }
  const medidas = {}
  for (const id of IDS) {
    const maestro = maestroDe(id.slice(0, 3))
    const { lado } = imgs[id]
    if (imgs[maestro].lado !== lado) throw new Error(`${id}: lienzo ${lado} distinto del de su maestro ${maestro}`)
    const dv = desvio(cajas[id], cajas[maestro], lado)
    const excede = dv.max > LIMITE_DESVIO
    const normaliza = excede && !sinNormalizar.includes(id)
    medidas[id] = {
      lado, maestro, caja: cajas[id], desvio: dv, excede, normaliza,
      ...(excede && !normaliza ? { excluido: true } : {}),
      ...(normaliza ? { plan: planNormalizar(cajas[id], cajas[maestro], lado) } : {}),
    }
  }
  return { medidas, imgs }
}

/** La imagen final de un id (normalizada si toca). */
export const imagenFinal = (id, { medidas, imgs }) =>
  medidas[id].normaliza ? normalizar(imgs[id], medidas[id].plan) : Promise.resolve(imgs[id])

// ── Hojas de contacto ────────────────────────────────────────────────────────
// Sobre el fondo del lobby (`lobby.css` `.lob-fondo` con los tokens de `theme.css`);
// el círculo, el del hueco de hoy (`.mp-av`: degradado green-bright → green-deep a
// 160° y borde de 2 px text-secondary), con el avatar recortado al círculo.

const C = { abyss: '#09170e', deep: '#153922', base: '#1b482c', bright: '#235c38', texto: '#f5edd8', borde: 'rgba(245,237,216,0.72)', rojo: '#ff6b6b' }
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')

function fondoSvg(w, h, extra = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
  <defs>
    <radialGradient id="g1" cx="50%" cy="42%" r="60%"><stop offset="0" stop-color="${C.base}"/><stop offset="0.7" stop-color="${C.base}" stop-opacity="0"/></radialGradient>
    <radialGradient id="g2" cx="50%" cy="100%" r="80%"><stop offset="0" stop-color="${C.deep}"/><stop offset="0.6" stop-color="${C.deep}" stop-opacity="0"/></radialGradient>
    <linearGradient id="av" x1="0.33" y1="0.03" x2="0.67" y2="0.97"><stop offset="0" stop-color="${C.bright}"/><stop offset="1" stop-color="${C.deep}"/></linearGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="${C.abyss}"/><rect width="${w}" height="${h}" fill="url(#g2)"/><rect width="${w}" height="${h}" fill="url(#g1)"/>
  ${extra}</svg>`
}
const textoSvg = (x, y, s, { tam = 13, color = C.texto, ancla = 'middle', peso = 400 } = {}) =>
  `<text x="${x}" y="${y}" text-anchor="${ancla}" font-family="Segoe UI, Arial, sans-serif" font-size="${tam}" font-weight="${peso}" fill="${color}">${esc(s)}</text>`
const circuloSvg = (cx, cy, d) =>
  `<circle cx="${cx}" cy="${cy}" r="${d / 2 - 1}" fill="url(#av)" stroke="${C.borde}" stroke-width="2"/>`

/** El avatar a `d` px (desde el archivo que le toca a ese tamaño a DPR 1), recortado al círculo interior. */
async function enCirculo(img, d) {
  const fuente = d <= 64 ? 128 : d <= 128 ? 256 : 512
  const tam = await aCrudo(img, fuente)
  const interior = d - 4
  const mascara = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${interior}" height="${interior}"><circle cx="${interior / 2}" cy="${interior / 2}" r="${interior / 2}" fill="#fff"/></svg>`)
  return sharp(tam).resize(interior, interior, { kernel: 'lanczos3' }).composite([{ input: mascara, blend: 'dest-in' }]).png().toBuffer()
}

async function hojaCirculos(lote, finales, { d, celda, titulo, conNombres }) {
  const cab = 56, etiqueta = conNombres ? 34 : 18, col0 = conNombres ? 96 : 44
  const normalizados = IDS.filter((id) => lote.medidas[id].normaliza)
  const filaExtra = d === 102 && normalizados.length ? celda + etiqueta + 40 : 0
  const w = Math.max(col0 + TONOS.length * celda + 16, 360)
  const h = cab + BASES.length * (celda + etiqueta) + filaExtra + 16
  let svg = textoSvg(16, 32, titulo, { tam: 18, ancla: 'start', peso: 600 })
  TONOS.forEach((t, j) => { svg += textoSvg(col0 + j * celda + celda / 2, cab - 8, t, { tam: 12 }) })
  const capas = []
  for (const [i, base] of BASES.entries()) {
    const y = cab + i * (celda + etiqueta)
    svg += textoSvg(10, y + celda / 2 + 4, base, { tam: 12, ancla: 'start' })
    for (const [j, t] of TONOS.entries()) {
      const id = `${base}_${t}`, x = col0 + j * celda + (celda - d) / 2, m = lote.medidas[id]
      svg += circuloSvg(x + d / 2, y + (celda - d) / 2 + d / 2, d)
      capas.push({ input: await enCirculo(finales[id], d), left: Math.round(x + 2), top: Math.round(y + (celda - d) / 2 + 2) })
      if (conNombres) {
        const marca = m.normaliza ? ` · N ${m.desvio.max}%` : m.excluido ? ` · sin N ${m.desvio.max}%` : ''
        svg += textoSvg(col0 + j * celda + celda / 2, y + celda + 14, `${id}${marca}`, { tam: 11, color: m.excede ? C.rojo : C.texto })
      }
    }
  }
  if (filaExtra) {
    const y = cab + BASES.length * (celda + etiqueta) + 30
    svg += textoSvg(16, y - 8, 'Normalizados: antes · después', { tam: 13, ancla: 'start', peso: 600, color: C.rojo })
    let k = 0
    for (const id of normalizados) {
      for (const [n, img] of [lote.imgs[id], finales[id]].entries()) {
        const x = col0 + k * celda + (celda - d) / 2
        svg += circuloSvg(x + d / 2, y + (celda - d) / 2 + d / 2, d)
        capas.push({ input: await enCirculo(img, d), left: Math.round(x + 2), top: Math.round(y + (celda - d) / 2 + 2) })
        svg += textoSvg(col0 + k * celda + celda / 2, y + celda + 14, `${id} ${n ? 'después' : 'antes'}`, { tam: 11 })
        k++
      }
    }
  }
  return sharp(Buffer.from(fondoSvg(w, h, svg))).composite(capas).png().toBuffer()
}

async function hojaTonos(lote, finales) {
  const d = 256, celda = 276, cab = 56, col0 = 70
  const w = col0 + TONOS.length * celda + 16, h = cab + BASES.length * (celda + 20) + 16
  let svg = textoSvg(16, 32, 'H3 · cada base con sus cuatro tonos a 256 px (guía: el círculo inscrito)', { tam: 18, ancla: 'start', peso: 600 })
  TONOS.forEach((t, j) => { svg += textoSvg(col0 + j * celda + celda / 2, cab - 8, t, { tam: 13 }) })
  const capas = []
  for (const [i, base] of BASES.entries()) {
    const y = cab + i * (celda + 20)
    svg += textoSvg(10, y + celda / 2, base, { tam: 14, ancla: 'start', peso: 600 })
    svg += textoSvg(10, y + celda / 2 + 18, `maestro ${maestroDe(base).slice(4)}`, { tam: 11, ancla: 'start' })
    for (const [j, t] of TONOS.entries()) {
      const id = `${base}_${t}`, x = col0 + j * celda + (celda - d) / 2, yy = y + (celda - d) / 2
      capas.push({ input: await aCrudo(finales[id], d), left: x, top: yy })
      capas.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${d}" height="${d}"><circle cx="${d / 2}" cy="${d / 2}" r="${d / 2 - 0.5}" fill="none" stroke="${C.borde}" stroke-dasharray="4 4"/></svg>`), left: x, top: yy })
    }
  }
  return sharp(Buffer.from(fondoSvg(w, h, svg))).composite(capas).png().toBuffer()
}

// ── Órdenes ──────────────────────────────────────────────────────────────────

const DIR_HOJAS = join(RAIZ, 'laminas', 'tie1b-ii')
const DIR_PUBLICO = join(RAIZ, 'public', 'avatares')
const DIR_STORAGE = join(RAIZ, 'scripts', 'avatares', 'salida-storage', 'animados')
const MEDIDAS = join(RAIZ, 'scripts', 'avatares', 'medidas.json')

function informe(medidas) {
  const filas = IDS.map((id) => {
    const m = medidas[id], d = m.desvio
    const estado = m.normaliza ? `NORMALIZA ×${m.plan.escala} (${m.plan.dx}, ${m.plan.dy})` : m.excluido ? 'excede, SIN normalizar (--sin-normalizar)' : ''
    return `  ${id}  vs ${m.maestro}  izq ${d.izq.toFixed(2)}  arr ${d.arr.toFixed(2)}  der ${d.der.toFixed(2)}  aba ${d.aba.toFixed(2)}  máx ${d.max.toFixed(2)} %  ${estado}`
  })
  const exceden = IDS.filter((id) => medidas[id].excede)
  const max = Math.max(...IDS.map((id) => medidas[id].desvio.max))
  return [
    `Desviación de la caja del alfa (umbral ${UMBRAL_ALFA}) contra el maestro de su base, en % del lado:`,
    ...filas,
    '',
    `Exceden el ${LIMITE_DESVIO} %: ${exceden.length} de ${IDS.length}${exceden.length ? ` (${exceden.join(', ')})` : ''}. Desviación máxima: ${max.toFixed(2)} %.`,
    `Se normalizan: ${IDS.filter((id) => medidas[id].normaliza).length}.`,
  ].join('\n')
}

export async function medir(carpeta, opciones) {
  const lote = await medirLote(carpeta, opciones)
  const finales = {}
  for (const id of IDS) finales[id] = await imagenFinal(id, lote)
  writeFileSync(MEDIDAS, JSON.stringify({ umbralAlfa: UMBRAL_ALFA, limiteDesvio: LIMITE_DESVIO, medidas: lote.medidas }, null, 2) + '\n')
  mkdirSync(DIR_HOJAS, { recursive: true })
  const hojas = {
    'H1_102px.png': await hojaCirculos(lote, finales, { d: 102, celda: 124, titulo: 'H1 · las 48 a 102 px (archivo 256)', conNombres: true }),
    'H2_36px.png': await hojaCirculos(lote, finales, { d: 36, celda: 48, titulo: 'H2 · las 48 a 36 px (archivo 128)', conNombres: false }),
    'H3_tonos_256px.png': await hojaTonos(lote, finales),
  }
  for (const [n, b] of Object.entries(hojas)) writeFileSync(join(DIR_HOJAS, n), b)
  console.log(informe(lote.medidas))
  console.log(`\nmedidas: ${MEDIDAS}\nhojas:   ${Object.keys(hojas).map((n) => join(DIR_HOJAS, n)).join('\n         ')}`)
  return lote
}

// `tamanos` y `webp` solo los cambia el test del lote entero: con `effort` 6 cada WebP
// con alfa cuesta ~0,7 s y el lote, minuto y medio.
export async function exportar(carpeta, opciones, { destino = DIR_PUBLICO, storage = DIR_STORAGE, registro = console.log, tamanos = TAMANOS, webp = WEBP } = {}) {
  const lote = await medirLote(carpeta, opciones)
  mkdirSync(destino, { recursive: true })
  let bytes = 0, n = 0
  for (const id of IDS) {
    const img = await imagenFinal(id, lote)
    for (const px of tamanos) {
      const b = await aWebp(img, px, webp)
      writeFileSync(join(destino, `${id}_${px}.webp`), b)
      bytes += b.length; n++
    }
  }
  mkdirSync(storage, { recursive: true })
  for (const id of ANIMADOS) copyFileSync(join(carpeta, archivoAnimado(id)), join(storage, archivoAnimado(id)))
  console.log(informe(lote.medidas))
  console.log(`\nEscritos ${n} WebP en ${destino} (${(bytes / 1024).toFixed(1)} KiB en total).`)
  console.log(`Copiados ${ANIMADOS.length} animados sin tocar a ${storage}.`)
  return { n, bytes, lote }
}

// ── Línea de órdenes ─────────────────────────────────────────────────────────

function argumentos(argv) {
  const [orden, ...resto] = argv
  let sinNormalizar = [...SIN_NORMALIZAR_SELLADO]
  const libres = []
  for (let i = 0; i < resto.length; i++) {
    const a = resto[i]
    if (a === '--sin-normalizar') sinNormalizar = [...new Set([...sinNormalizar, ...(resto[++i] ?? '').split(',').filter(Boolean)])]
    else if (a.startsWith('--sin-normalizar=')) sinNormalizar = [...new Set([...sinNormalizar, ...a.slice(17).split(',').filter(Boolean)])]
    else libres.push(a)
  }
  const malos = sinNormalizar.filter((id) => !IDS.includes(id))
  if (malos.length) throw new Error(`--sin-normalizar con ids que no existen: ${malos.join(', ')}`)
  return { orden, carpeta: libres[0] ? resolve(libres[0]) : null, sinNormalizar }
}

// La letra de la unidad puede llegar en minúscula (ARN-4): se compara sin mayúsculas.
if (process.argv[1] && import.meta.url.toLowerCase() === pathToFileURL(resolve(process.argv[1])).href.toLowerCase()) {
  try {
    const { orden, carpeta, sinNormalizar } = argumentos(process.argv.slice(2))
    if (orden === 'medir') await medir(carpeta, { sinNormalizar })
    else if (orden === 'exportar') await exportar(carpeta, { sinNormalizar })
    else throw new Error('uso: exportar.mjs medir|exportar "<carpeta master>" [--sin-normalizar id,id]')
  } catch (e) {
    console.error(`\n✖ ${e.message}`)
    process.exit(1)
  }
}
