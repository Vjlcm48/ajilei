// ── TIE-1b 1b-ii · el modo `ava` de diagDSK: los nueve huecos del avatar ────────────────
// Rector: AJILEI_TIE-1b_Fase1b-ii_Avatares_v1.1.md §3.4 (INV-95); la tabla de huecos y V4
// sellados en el STOP-L. Vive en su módulo, como `tienda`; diagDSK solo lo llama y lee
// `verde`. Contra 5173 (DEV y bypass): la sala de espera (`?sal=espera-nombres`) y la
// victoria (`?pvp=final-todas`) solo existen ahí; el avatar propio sale de los mandos
// `?tie=ava-*` del banco imitado y los ajenos, de los sembrados de `simulacionAvatares`.
//
// Cada tamaño se abre DOS veces: «A» con `?tie=ava-comprado` (el propio, Carmen t3
// estática) y «B» sin mando (el propio, la inicial). Los huecos:
//   barra · hoja del ⚙ · perfil (cabecera, fila «Avatar», celda elegida de la cuadrícula) ·
//   fila de Rankings · mini-perfil (Rankings, ajeno) · silla de la sala (la propia) ·
//   mini-perfil de la victoria (el propio)
//
// LAS PUERTAS:
//   ava.caja       Δ = 0: la caja de cada hueco es la MISMA con avatar (A) que con la inicial
//                  (B), en x, y, ancho y alto (V4); la cuadrícula del perfil, sus ocho cajas una
//                  a una; y dentro de una misma lista (filas de Rankings, sillas, celdas) el disco
//                  con imagen mide lo mismo que el de la letra (± 0,05: el reparto de la rejilla).
//                  Control rojo: AVA_CONTROL=caja (un `margin-left` de 3 px al hueco con imagen).
//   ava.dpr        decisión 7: el estático NUNCA llega más chico que el hueco × DPR (el archivo
//                  del `srcset` ≥ mín(512, ancho × DPR)); el animado es su `_a.webp`.
//                  Control rojo: AVA_CONTROL=dpr (el `srcset` de cada imagen, solo con el de 128).
//   ava.pendiente  INV-95: con `?tie=ava-pendiente` (Jennifer t3 animada, sin hacer) la barra
//                  pinta `f02_t3_s`, y en Rankings el sembrado pendiente (Sergio t2) también
//                  sale estático; los hechos (Carmen t1, Claudio t2) salen animados.
//   ava.perfil     A3-2 · los tres gestos de la cuadrícula del perfil (412×915 y 1920×1080):
//                  tocar un comprado lo pone en uso (Omar, con `?tie=ava-comprado`: ✓ y barra);
//                  tocar el del ✓ abre su vitrina en la tienda con su tono y su nivel (Omar
//                  estático t1; con `?tie=ava-animado`, Carmen animada t1), con las ocho cajas de
//                  la cuadrícula iguales antes y después de usar; y el «+» abre el estante.
//                  Control rojo: AVA_CONTROL=perfil (espera la vitrina de otro personaje).
//   ava.mesa       INV-95 / INV-04: en la mesa (`?pvp=turno-propio&n=3`, con el propio
//                  animado) no hay ni una imagen de avatar.
//   consola        sin errores de página
//
// Capturas en `capturas-dsk/ava/` (regenerables).

import { mkdirSync } from 'node:fs'

const AVA_CONTROL = process.env.AVA_CONTROL || ''
const OUT = 'capturas-dsk/ava'
const TAMANOS = [
  { id: '1920x1080', w: 1920, h: 1080, dpr: 1, movil: false },
  { id: '412x915', w: 412, h: 915, dpr: 3, movil: true },
  { id: '915x412', w: 915, h: 412, dpr: 3, movil: true },
  { id: '360x640', w: 360, h: 640, dpr: 1, movil: true },
]

// La caja de un hueco y lo que pinta.
const MEDIR = (sel) => {
  const el = document.querySelector(sel)
  if (!el) return null
  const r = el.getBoundingClientRect()
  const img = el.querySelector('img.av-img')
  return {
    caja: [r.x, r.y, r.width, r.height].map((v) => Math.round(v * 100) / 100),
    img: img ? { avatar: img.dataset.avatar, ancho: img.offsetWidth, src: (img.currentSrc || '').split('/').pop(), completo: img.complete } : null,
  }
}
// Las cajas de todos los discos de una lista, en orden: [x, y, ancho, alto].
const CAJAS = (sel) => [...document.querySelectorAll(sel)].map((el) => {
  const r = el.getBoundingClientRect()
  return [r.x, r.y, r.width, r.height].map((v) => Math.round(v * 100) / 100)
})
// Todos los discos de una lista: [ancho, alto, ¿con imagen?].
const DISCOS = (sel) => [...document.querySelectorAll(sel)].map((el) => {
  const r = el.getBoundingClientRect()
  return [Math.round(r.width * 100) / 100, Math.round(r.height * 100) / 100, !!el.querySelector('img.av-img')]
})
// Las imágenes estáticas y animadas de la página, con lo que eligió el navegador.
const IMAGENES = () => [...document.querySelectorAll('img.av-img')].filter((i) => i.offsetWidth > 0).map((i) => ({
  avatar: i.dataset.avatar, ancho: i.offsetWidth, src: (i.currentSrc || '').split('/').pop(), completo: i.complete,
}))

const quieta = (page, ms = 500) => page.waitForTimeout(ms)
async function esperarImagenes(page) {
  try {
    await page.waitForFunction(() => [...document.querySelectorAll('img.av-img')].every((i) => i.offsetWidth === 0 || (i.currentSrc && i.complete)), null, { timeout: 8000 })
  } catch { /* se mide igual: una imagen a medias sale roja en ava.dpr */ }
}

async function preparar(page) {
  if (AVA_CONTROL === 'caja') await page.addStyleTag({ content: ':has(> img.av-img) { margin-left: 3px }' })
}
async function controlDpr(page) {
  if (AVA_CONTROL !== 'dpr') return
  // Un `srcset` roto que solo ofrece el de 128 (bajar `sizes` no basta: Chromium no cambia a
  // un archivo más chico si ya tiene uno mayor).
  await page.evaluate(() => {
    for (const i of document.querySelectorAll('img.av-img[srcset]')) {
      const c = i.srcset.split(',')[0].trim()
      i.srcset = c
      i.src = c.split(' ')[0]
    }
  })
  await quieta(page, 400)
  await esperarImagenes(page)
}

async function lobby(page, base, q) {
  await page.goto(`${base}${q ? `?${q}` : ''}`)
  await page.waitForSelector('main.lobby .lob-top .lob-avatar', { timeout: 30000 })
  // Con mando, el propio llega con la primera respuesta del banco (en un contexto nuevo no
  // hay copia en el aparato y la barra empieza con la inicial, como un aparato nuevo).
  if (q) await page.waitForSelector('main.lobby .lob-top .lob-avatar img.av-img', { timeout: 15000 })
  await preparar(page)
  await quieta(page, 600)
  const no = await page.$('[data-accion="guiada-ahora-no"]')
  if (no) { await no.click(); await quieta(page, 450) }
}

// Los huecos de una carga (`q` el mando del propio, o '' para la inicial). Devuelve
// { hueco: { caja, img } }, más las listas (Rankings, sillas) y las imágenes de cada vista.
export async function huecos(ctx, base, q, foto) {
  const r = { listas: {}, imagenes: [] }
  const vista = async (nombre, fn) => {
    const page = await ctx.newPage()
    try { await fn(page) } catch (e) { r[`error_${nombre}`] = String(e?.message ?? e).split('\n')[0] }
    await page.close()
  }
  const toma = async (page, nombre, sel) => {
    await esperarImagenes(page)
    await controlDpr(page)
    r[nombre] = await page.evaluate(MEDIR, sel)
    r.imagenes.push(...(await page.evaluate(IMAGENES)).map((x) => ({ ...x, vista: nombre })))
  }
  await vista('lobby', async (page) => {
    await lobby(page, base, q)
    await toma(page, 'barra', 'main.lobby .lob-top .lob-avatar')
    await foto(page, 'barra')
    await page.click('[data-accion="ajustes"]')
    await page.waitForSelector('.lob-hoja-cuenta:not(.cfg-reserva) .lob-avatar', { timeout: 10000 })
    await quieta(page)
    await toma(page, 'hoja', '.lob-hoja-cuenta:not(.cfg-reserva) .lob-avatar')
  })
  await vista('perfil', async (page) => {
    await lobby(page, base, q)
    await page.click('main.lobby .lob-top [data-accion="perfil"]')
    await page.waitForSelector('.pf-av-grande', { timeout: 10000 })
    await quieta(page)
    await toma(page, 'perfilGrande', '.pf-av-grande')
    await toma(page, 'perfilMini', '.pf-av-mini')
    await foto(page, 'perfil')
    await page.click('[data-accion="pf-fila-avatar"]')
    await page.waitForSelector('.pf-av-celda.is-elegida .pf-av', { timeout: 10000 })
    await quieta(page, 400)
    await toma(page, 'perfilRejilla', '.pf-av-celda.is-elegida .pf-av')
    r.listas.rejilla = await page.evaluate(DISCOS, '.pf-av-celda .pf-av')
    r.rejillaCajas = await page.evaluate(CAJAS, '.pf-av-celda .pf-av')
    await foto(page, 'rejilla')
  })
  await vista('rankings', async (page) => {
    await lobby(page, base, q)
    await page.click('[data-accion="rankings"]')
    await page.waitForSelector('.rnk-av', { timeout: 10000 })
    await quieta(page, 800)
    await toma(page, 'rankingFila', '.rnk-av')
    r.listas.rankings = await page.evaluate(DISCOS, '.rnk-av')
    await foto(page, 'rankings')
    await page.evaluate(() => document.querySelector('.rnk-av')?.closest('button')?.click())
    await page.waitForSelector('.mp-av', { timeout: 10000 })
    await quieta(page, 700)
    await toma(page, 'miniPerfil', '.mp-av')
  })
  await vista('sala', async (page) => {
    await page.goto(`${base}?sal=espera-nombres${q ? `&${q}` : ''}`)
    await preparar(page)
    await page.waitForSelector('.sal-esp-silla:not(.is-vacia) .sal-esp-av', { timeout: 30000 })
    await quieta(page, 1200)
    await toma(page, 'silla', '.sal-esp-silla:not(.is-vacia) .sal-esp-av')
    r.listas.sillas = await page.evaluate(DISCOS, '.sal-esp-silla:not(.is-vacia) .sal-esp-av')
    await foto(page, 'sala')
  })
  await vista('victoria', async (page) => {
    await page.goto(`${base}?pvp=final-todas${q ? `&${q}` : ''}`)
    await preparar(page)
    await page.waitForSelector('.cel-ranking:not([disabled])', { timeout: 30000 })
    await quieta(page, 400)
    await page.click('.cel-ranking')
    await page.waitForSelector('.mp-av', { timeout: 10000 })
    await quieta(page, 700)
    await toma(page, 'victoria', '.mp-av')
    await foto(page, 'victoria')
  })
  return r
}

// La cuadrícula del perfil va aparte: con avatar, la celda elegida es otra (la de Carmen),
// así que se comparan sus ocho cajas una a una.
const HUECOS = ['barra', 'hoja', 'perfilGrande', 'perfilMini', 'rankingFila', 'miniPerfil', 'silla', 'victoria']
// Dentro de una lista (filas, sillas, celdas) los discos ya varían en la centésima por el
// reparto de la rejilla, con imagen o sin ella (medido en B, sin ninguna): 0,05 px.
const TOL_LISTA = 0.05

export async function runAva(browser, { base }) {
  const t0 = Date.now()
  mkdirSync(OUT, { recursive: true })
  const errores = []
  const puertas = { caja: [], dpr: [], pendiente: [], perfil: [], mesa: [] }
  const anota = (p, ok, detalle) => { puertas[p].push({ ok: ok === true, ...detalle }); return ok === true }
  const contexto = async (t) => {
    const ctx = await browser.newContext({ viewport: { width: t.w, height: t.h }, deviceScaleFactor: t.dpr, isMobile: t.movil, hasTouch: t.movil })
    ctx.on('page', (p) => {
      p.on('pageerror', (e) => errores.push(`${t.id} pageerror: ${e.message}`))
      p.on('console', (m) => { if (m.type() === 'error') errores.push(`${t.id} console: ${m.text()}`) })
    })
    return ctx
  }
  const celdas = {}

  // ── 1 · Los nueve huecos: Δ = 0 (A frente a B) y el archivo según el DPR ──
  for (const t of TAMANOS) {
    const medidas = {}
    for (const [carga, q] of [['A', 'tie=ava-comprado'], ['B', '']]) {
      const ctx = await contexto(t)
      try {
        const foto = (page, n) => (t.id === '412x915' || t.id === '1920x1080' ? page.screenshot({ path: `${OUT}/${carga}_${n}_${t.id}.png` }) : null)
        medidas[carga] = await huecos(ctx, base, q, foto)
      } finally { await ctx.close().catch(() => {}) }
    }
    celdas[t.id] = medidas
    const { A, B } = medidas
    for (const h of HUECOS) {
      const a = A[h], b = B[h]
      const iguales = !!a && !!b && a.caja.every((v, i) => Math.abs(v - b.caja[i]) <= 0.01)
      // En A el propio lleva imagen (los ajenos, siempre); en B la barra, la hoja, el perfil,
      // la silla y la victoria van con la inicial.
      const conImagenA = !!a?.img
      const sinImagenB = ['rankingFila', 'miniPerfil'].includes(h) || !b?.img
      anota('caja', iguales && conImagenA && sinImagenB, { celda: t.id, hueco: h, A: a ?? A[`error_${h}`] ?? null, B: b ?? null })
    }
    {
      const ca = A.rejillaCajas ?? [], cb = B.rejillaCajas ?? []
      const iguales = ca.length === 8 && cb.length === 8 && ca.every((c, i) => c.every((v, k) => Math.abs(v - cb[i][k]) <= 0.01))
      anota('caja', iguales && !!A.perfilRejilla?.img && !B.perfilRejilla?.img, { celda: t.id, hueco: 'perfilRejilla', A: ca, B: cb, elegidaA: A.perfilRejilla?.img ?? null })
    }
    for (const [lista, sel] of [['rankings', 'rankings'], ['sillas', 'sillas'], ['rejilla', 'rejilla']]) {
      for (const carga of ['A', 'B']) {
        const d = medidas[carga].listas[sel] ?? []
        const conImg = d.filter((x) => x[2]), sinImg = d.filter((x) => !x[2])
        const ok = d.length > 0 && d.every((x) => Math.abs(x[0] - d[0][0]) <= TOL_LISTA && Math.abs(x[1] - d[0][1]) <= TOL_LISTA)
        anota('caja', ok, { celda: t.id, lista, carga, discos: d.length, conImagen: conImg.length, sinImagen: sinImg.length, medidas: [...new Set(d.map((x) => `${x[0]}×${x[1]}`))] })
      }
    }
    for (const carga of ['A', 'B']) {
      for (const err of Object.keys(medidas[carga]).filter((k) => k.startsWith('error_'))) {
        anota('caja', false, { celda: t.id, carga, error: medidas[carga][err] })
      }
      for (const im of medidas[carga].imagenes) {
        const animado = /_a$/.test(im.avatar)
        const px = Number(/_(\d+)\.webp$/.exec(im.src)?.[1] ?? NaN)
        const pide = Math.min(512, im.ancho * t.dpr)
        const ok = im.completo && (animado ? /^ava_.*_a\.webp$/.test(im.src) : px >= pide - 0.5)
        if (!ok) anota('dpr', false, { celda: t.id, carga, ...im, archivo: px, pide })
      }
      anota('dpr', medidas[carga].imagenes.length > 0, { celda: t.id, carga, imagenes: medidas[carga].imagenes.length })
    }
  }

  // ── 2 · Pendiente derivado (INV-95) ─────────────────────────────────────
  {
    const ctx = await contexto(TAMANOS[1])
    try {
      const page = await ctx.newPage()
      await lobby(page, base, 'tie=ava-pendiente')
      await esperarImagenes(page)
      const barra = await page.evaluate(MEDIR, 'main.lobby .lob-top .lob-avatar')
      await page.click('[data-accion="rankings"]')
      await page.waitForSelector('.rnk-av img.av-img', { timeout: 10000 })
      await quieta(page, 800)
      const pintados = await page.evaluate(() => [...document.querySelectorAll('.rnk-av img.av-img')].map((i) => i.dataset.avatar))
      await page.screenshot({ path: `${OUT}/pendiente_412x915.png` })
      anota('pendiente', barra?.img?.avatar === 'f02_t3_s' && pintados.includes('m03_t2_s') && !pintados.includes('m03_t2_a')
        && pintados.includes('f01_t1_a') && pintados.includes('m02_t2_a'), { barra: barra?.img ?? null, rankings: pintados })
    } catch (e) {
      anota('pendiente', false, { error: String(e?.message ?? e).split('\n')[0] })
    } finally { await ctx.close().catch(() => {}) }
  }

  // ── 2bis · A3-2 · los tres gestos de la cuadrícula del perfil ────────────
  const rejilla = async (page, q) => {
    await lobby(page, base, q)
    await page.click('main.lobby .lob-top [data-accion="perfil"]')
    await page.waitForSelector('.pf-sec', { timeout: 10000 }).catch(() => {})
    await page.click('[data-accion="pf-fila-avatar"]')
    await page.waitForSelector('.pf-av-celda.is-elegida .pf-av', { timeout: 10000 })
    await quieta(page, 400)
  }
  const VITRINA = () => {
    const s = document.querySelector('[data-tienda="vitrina"] .tie-ava-vitrina')
    return s ? {
      ava: s.dataset.ava, tono: s.dataset.avaTono, nivel: s.dataset.avaNivel,
      chip: document.querySelector('.tie-ava-chip[aria-checked="true"]')?.dataset.accion ?? null,
      piel: document.querySelector('.tie-ava-muestra[aria-checked="true"]')?.dataset.accion ?? null,
      pinta: s.querySelector('img.av-img')?.dataset.avatar ?? null,
    } : null
  }
  const vitrinaDe = (ava) => page => page.waitForSelector(`[data-tienda="vitrina"] .tie-ava-vitrina[data-ava="${AVA_CONTROL === 'perfil' ? 'x00' : ava}"]`, { timeout: 10000 })
  for (const t of [TAMANOS[1], TAMANOS[0]]) {
    const ctx = await contexto(t)
    try {
      // Usar y luego abrir la vitrina del que quedó en uso.
      {
        const page = await ctx.newPage()
        await rejilla(page, 'tie=ava-comprado')
        const antes = await page.evaluate(CAJAS, '.pf-av-celda .pf-av')
        await page.click('[data-accion="pf-av-m01"]')
        await page.waitForSelector('.pf-av-celda.is-elegida[data-accion="pf-av-m01"]', { timeout: 10000 })
        await page.waitForSelector('main .lob-avatar img.av-img[data-avatar="m01_t1_s"], .sal-top .lob-avatar img.av-img[data-avatar="m01_t1_s"]', { timeout: 10000 }).catch(() => {})
        await quieta(page, 300)
        const despues = await page.evaluate(CAJAS, '.pf-av-celda .pf-av')
        const iguales = antes.length === 8 && despues.length === 8 && antes.every((c, i) => c.every((v, k) => Math.abs(v - despues[i][k]) <= 0.01))
        anota('perfil', iguales, { celda: t.id, gesto: 'usar', antes, despues })
        await page.click('[data-accion="pf-av-m01"]')
        let v = null
        try { await vitrinaDe('m01')(page); await quieta(page, 400); v = await page.evaluate(VITRINA) } catch { /* rojo abajo */ }
        if (t.id === '412x915') await page.screenshot({ path: `${OUT}/perfil_vitrina_m01_${t.id}.png` })
        anota('perfil', v?.ava === 'm01' && v.tono === 't1' && v.nivel === 's' && v.chip === 'ava-nivel-s' && v.piel === 'ava-tono-t1' && v.pinta === 'm01_t1_s',
          { celda: t.id, gesto: 'vitrina', vitrina: v })
        await page.close()
      }
      // El del ✓ animado: su vitrina en «Animado», con su piel.
      {
        const page = await ctx.newPage()
        await rejilla(page, 'tie=ava-animado')
        await page.click('.pf-av-celda.is-elegida')
        let v = null
        try { await vitrinaDe('f01')(page); await quieta(page, 400); v = await page.evaluate(VITRINA) } catch { /* rojo abajo */ }
        anota('perfil', v?.ava === 'f01' && v.tono === 't1' && v.nivel === 'a' && v.chip === 'ava-nivel-a' && v.piel === 'ava-tono-t1' && v.pinta === 'f01_t1_a',
          { celda: t.id, gesto: 'vitrina-animado', vitrina: v })
        await page.close()
      }
      // El «+»: el estante Avatares, sin vitrina.
      {
        const page = await ctx.newPage()
        await rejilla(page, 'tie=ava-comprado')
        await page.click('[data-accion="pf-av-mas"]')
        let estante = false
        try { await page.waitForSelector('[data-tienda="avatares"] .tie-ava-art', { timeout: 10000 }); estante = true } catch { /* rojo abajo */ }
        anota('perfil', estante && (await page.$('.tie-ava-vitrina')) === null, { celda: t.id, gesto: 'mas', estante })
        await page.close()
      }
    } catch (e) {
      anota('perfil', false, { celda: t.id, error: String(e?.message ?? e).split('\n')[0] })
    } finally { await ctx.close().catch(() => {}) }
  }

  // ── 3 · La mesa no lleva avatar (INV-04) ────────────────────────────────
  for (const t of [TAMANOS[0], TAMANOS[1]]) {
    const ctx = await contexto(t)
    try {
      const page = await ctx.newPage()
      await page.goto(`${base}?pvp=turno-propio&n=3&tie=ava-animado`)
      await page.waitForSelector('.game-table-screen', { timeout: 30000 })
      await quieta(page, 1500)
      const n = await page.evaluate(() => ({
        enMesa: document.querySelectorAll('.game-table-screen img.av-img').length,
        enPagina: document.querySelectorAll('img.av-img').length,
        // Lo que pinta a cada jugador en la mesa: los paneles de los rivales y la barra propia.
        ovalos: document.querySelectorAll('.game-table-screen .opp-panel, .game-table-screen .player-bar').length,
      }))
      anota('mesa', n.enMesa === 0 && n.enPagina === 0 && n.ovalos === 3, { celda: t.id, ...n })
    } catch (e) {
      anota('mesa', false, { celda: t.id, error: String(e?.message ?? e).split('\n')[0] })
    } finally { await ctx.close().catch(() => {}) }
  }

  const veredictos = Object.fromEntries(Object.entries(puertas).map(([k, v]) => [`ava.${k}`, v.length > 0 && v.every((x) => x.ok)]))
  veredictos.consola = errores.length === 0
  return {
    verde: Object.values(veredictos).every(Boolean),
    veredictos,
    control: AVA_CONTROL || null,
    fallos: Object.fromEntries(Object.entries(puertas).map(([k, v]) => [k, v.filter((x) => !x.ok)]).filter(([, v]) => v.length)),
    puertas,
    celdas,
    errores,
    capturas: OUT,
    segundos: Math.round((Date.now() - t0) / 100) / 10,
  }
}
