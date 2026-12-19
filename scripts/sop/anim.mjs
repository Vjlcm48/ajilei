// ── ANI-1 · las celdas `mia.anim.*` de la vara de Mia (`diagDSK sop`) ───────────────────
// Rector: AJILEI_ANI-1_Tanda_v1.0.md §4. Las llama `runSop` (`scripts/sop/sop.mjs`), que es la
// vara de Mia: el nacimiento, el video y los cinco tamaños. Todo contra 5173 con el bypass
// (`test1976` simulado), Mia en Sí salvo en `mia.anim.no`.
//
// LAS PUERTAS (una sin medir es roja):
//   mia.anim.reposo  tras nacer (y saludar), la burbuja pinta el reposo (`.webp`, 256 px) y la
//                    cabecera también; las cajas de la burbuja, su aro y la cabecera son las
//                    mismas que con el póster (Δ = 0 contra el mismo build con el póster, en un
//                    contexto con las animaciones cortadas: `**/mia/mia_*` abortado). Cinco tamaños.
//   mia.anim.saludo  justo tras nacer la burbuja saluda (una dirección `blob:` nueva) entre 4.100 y
//                    4.350 ms (4.300 + 50 de cuadro y pintado) y vuelve al reposo; al abrir la
//                    ventana, la cabecera saluda cuando la
//                    entrada acaba (0,45 s), lo mismo; cerrar y abrir vuelve a saludar desde el
//                    principio (dirección nueva, y el primer cuadro igual al de la vez anterior y
//                    distinto del de 0,9 s después); con la pestaña oculta a mitad, el reloj no
//                    avanza. A-1: el brillo del aro espera 7 s, no está a la vista durante el
//                    primer saludo y su primer giro llega después. 1920×1080 y 360×640.
//   mia.anim.quieta  con `prefers-reduced-motion: reduce`, burbuja y cabecera pintan la `.png` y
//                    no se pidió ningún `.webp` de Mia. 1920×1080 y 360×640.
//   mia.anim.no      con «Mia · No» no se pidió ninguna imagen de Mia (`.webp` ni `.png`), ni
//                    hay burbuja. 1920×1080 y 360×640.
//   mia.anim.css     el giro de cabeza por CSS (`mia-inclina`) ya no está: ni animación ni
//                    `transform` en la imagen de la burbuja ni en la de la cabecera, y la hoja no
//                    lo define. Cinco tamaños (con `reposo`).
//
// LOS CONTROLES ROJOS: MIA_CONTROL= (con uno, solo corren sus celdas, y `sop` no corre las suyas)
//   saludo-en-bucle  el `Mia.jsx` servido deja sonar el saludo sin fin  → mia.anim.saludo
//   sin-quieta       el `Mia.jsx` servido no mira el movimiento reducido → mia.anim.quieta
// Capturas en `capturas-dsk/sop/anim/`.

import { mkdirSync } from 'node:fs'
import process from 'node:process'
import sharp from 'sharp'

const OUT = 'capturas-dsk/sop/anim'
const VP = {
  '1920x1080': { w: 1920, h: 1080, dpr: 1, movil: false },
  's25v 412x915': { w: 412, h: 915, dpr: 2, movil: true },
  's25h 915x412': { w: 915, h: 412, dpr: 2, movil: true },
  '390x844': { w: 390, h: 844, dpr: 2, movil: true },
  '360x640': { w: 360, h: 640, dpr: 1, movil: true },
}
const CINCO = Object.keys(VP)
const DOS = ['1920x1080', '360x640']
const A_LA_VEZ = 3
const SALUDO_MIN = 4100                  // lo que dura la animación: no se corta antes
const SALUDO_MAX = 4300 + 50             // 4,1 s + 0,2 de margen; 50 ms de cuadro y pintado
const ARRANQUE_MAX = 350                 // de «nacida» al saludo: decodificar, no esperar
const ENTRADA = [400, 800]               // de quitar la pausa de la entrada al saludo de la cabecera
const OCULTA_MS = 5000
const BRILLO_ESPERA_MS = 7000            // A-1 · el primer brillo del aro, después del primer saludo
const DE_MIA = /\/mia[-_][\w.-]*\.(?:webp|png)(?:\?|$)/
const RUIDO = /Failed to load resource/
const PUERTAS = ['reposo', 'saludo', 'quieta', 'no', 'css']

const CONTROLES = {
  'saludo-en-bucle': { puertas: ['saludo'], archivo: '**/src/components/Mia.jsx*', de: 'relojPausable(SALUDO_TOTAL_MS,', a: 'relojPausable(SALUDO_TOTAL_MS * 1000,' },
  'sin-quieta': { puertas: ['quieta'], archivo: '**/src/components/Mia.jsx*', de: 'useSyncExternalStore(suscribirReducido, leerReducido)', a: 'false' },
}

// ── En la página ────────────────────────────────────────────────────────────
// Cada cuadro: qué pinta la burbuja y la cabecera (y desde dónde), la fase del ciclo, la pausa de
// la entrada y la visibilidad. Solo lo que cambia, con su hora.
const REGISTRO = () => {
  window.__anim = []
  let previa = ''
  const paso = () => {
    const capa = document.querySelector('.mia-capa')
    const b = document.querySelector('.mia-burbuja .mia-cara img')
    const c = document.querySelector('.mia-aro-cab .mia-cara img')
    const v = document.querySelector('.mia-ventana')
    const brillo = document.querySelector('.mia-brillo')
    const e = {
      fase: capa?.dataset.miaEstado ?? null,
      // A-1 · el brillo del aro, a la vista o no (su opacidad la mueve su animación).
      br: !!brillo && parseFloat(getComputedStyle(brillo).opacity) > 0.01,
      b: b?.dataset.miaAnim ?? null, bsrc: b?.getAttribute('src') ?? null,
      c: c?.dataset.miaAnim ?? null, csrc: c?.getAttribute('src') ?? null,
      prep: !!v && 'miaPreparando' in v.dataset, oculta: document.visibilityState === 'hidden',
    }
    const k = JSON.stringify(e)
    if (k !== previa && window.__anim.length < 4000) { previa = k; window.__anim.push({ t: Math.round(performance.now()), ...e }) }
    requestAnimationFrame(paso)
  }
  requestAnimationFrame(paso)
}
// Las cajas de la burbuja y de la ventana, a centésima de píxel (sin la escala de una animación:
// se miden quietas).
const CAJAS = () => {
  const r = (el) => { const b = el.getBoundingClientRect(); return [b.left, b.top, b.width, b.height].map((v) => Math.round(v * 100) / 100) }
  const out = {}
  for (const s of ['.mia-capa', '.mia-burbuja', '.mia-burbuja .mia-cara', '.mia-burbuja .mia-cara img', '.mia-quitar',
    '.mia-ventana', '.mia-cab', '.mia-aro-cab', '.mia-aro-cab .mia-cara', '.mia-aro-cab .mia-cara img', '.mia-cab-txt',
    '.mia-titulo', '.mia-ideas-btn', '.mia-x', '.mia-charla', '.mia-campo']) {
    document.querySelectorAll(s).forEach((el, i) => { out[`${s} ${i}`] = r(el) })
  }
  return out
}
// D-3 · el giro de cabeza: la animación y el `transform` de las dos imágenes, y si la hoja lo define.
const GIRO = () => {
  const de = (sel) => {
    const img = document.querySelector(sel)
    if (!img) return null
    const cs = getComputedStyle(img)
    return { animacion: cs.animationName, transform: cs.transform, vivas: img.getAnimations().map((a) => a.animationName ?? a.constructor.name) }
  }
  let define = false
  for (const h of document.styleSheets) {
    let reglas = []
    try { reglas = [...h.cssRules] } catch { continue }
    if (reglas.some((r) => /mia-inclina/.test(r.cssText))) define = true
  }
  return { burbuja: de('.mia-burbuja .mia-cara img'), cabecera: de('.mia-aro-cab .mia-cara img'), define }
}
const IMAGEN = (sel) => {
  const img = document.querySelector(sel)
  return img ? { anim: img.dataset.miaAnim, src: img.getAttribute('src'), ancho: img.naturalWidth, lista: img.complete } : null
}

// ── Lo común ────────────────────────────────────────────────────────────────
// `minimo`: las cajas que tiene que haber (la burbuja sola, 5; con la ventana, 16).
function delta(a, b, minimo) {
  let max = 0, quien = null
  const claves = new Set([...Object.keys(a ?? {}), ...Object.keys(b ?? {})])
  if (claves.size < minimo) return { max: Infinity, quien: `sin cajas (${claves.size} de ${minimo})` }
  for (const k of claves) {
    if (!a[k] !== !b[k]) return { max: Infinity, quien: k }
    a[k].forEach((v, i) => { const d = Math.abs(v - b[k][i]); if (d > max) { max = d; quien = k } })
  }
  return { max: Math.round(max * 100) / 100, quien }
}
const pulsar = (page, vp, sel) => (vp.movil ? page.locator(sel).last().tap({ timeout: 8000 }) : page.locator(sel).last().click({ timeout: 8000 }))
const registro = (page) => page.evaluate(() => window.__anim ?? [])
const esperarEn = (page, cual, valor, ms = 15000) => page.waitForFunction(([k, v]) => (window.__anim ?? []).at(-1)?.[k] === v, [cual, valor], { timeout: ms })
async function abrirVentana(page, vp) {
  await pulsar(page, vp, '[data-accion="mia"]')
  await page.waitForSelector('.mia-ventana:not([data-mia-preparando]):not([data-mia-saliendo])', { timeout: 8000 })
}
async function cerrarVentana(page, vp) {
  await pulsar(page, vp, '[data-accion="mia-cerrar"]')
  await page.waitForSelector('.mia-ventana', { state: 'detached', timeout: 5000 })
  await page.waitForSelector('.mia-capa[data-mia-estado="presente"]:not([data-mia-cerrando])', { state: 'attached', timeout: 5000 })
}
// La diferencia media (0–255) entre dos capturas de la misma caja.
async function diferencia(a, b) {
  const [x, y] = await Promise.all([a, b].map((buf) => sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true })))
  if (x.info.width !== y.info.width || x.info.height !== y.info.height) return Infinity
  let s = 0
  for (let i = 0; i < x.data.length; i++) s += Math.abs(x.data[i] - y.data[i])
  return Math.round((s / x.data.length) * 100) / 100
}
// Los tramos de un valor en el registro: [{ desde, hasta, src }] mientras `k` vale `v`.
function tramos(m, k, v, srcK) {
  const out = []
  let abierto = null
  for (const e of m) {
    if (e[k] === v && !abierto) abierto = { desde: e.t, src: e[srcK], hasta: null, i: m.indexOf(e) }
    else if (e[k] !== v && abierto) { abierto.hasta = e.t; out.push(abierto); abierto = null }
  }
  if (abierto) out.push(abierto)
  return out
}
// El tiempo con la pestaña oculta entre dos horas del registro.
function oculto(m, desde, hasta) {
  let ms = 0
  for (let i = 0; i < m.length; i++) {
    if (!m[i].oculta) continue
    const a = Math.max(m[i].t, desde), b = Math.min(m[i + 1]?.t ?? hasta, hasta)
    if (b > a) ms += b - a
  }
  return ms
}

async function enParalelo(tareas, n) {
  const cola = [...tareas]
  await Promise.all(Array.from({ length: n }, async () => { while (cola.length) await cola.shift()() }))
}

export async function runAnim(browser, { baseDev }) {
  const t0 = Date.now()
  mkdirSync(OUT, { recursive: true })
  const nombreControl = process.env.MIA_CONTROL || ''
  const control = nombreControl ? CONTROLES[nombreControl] : null
  if (nombreControl && !control) throw new Error(`MIA_CONTROL: «${nombreControl}» (valen ${Object.keys(CONTROLES).join(', ')})`)
  const puertas = {}
  const errores = []
  const cambios = []
  const anota = (p, celda, motivos, detalle = {}) => { (puertas[p] ??= []).push({ celda, ok: motivos.length === 0, motivos, ...detalle }) }
  const junta = () => { const m = []; const f = (ok, que) => { if (!ok) m.push(que) }; f.motivos = m; return f }

  // Un contexto de 5173 con el bypass. `sin`: las animaciones no llegan (la referencia del póster).
  async function abrir(tam, { reducido = false, miaNo = false, sin = false } = {}) {
    const vp = VP[tam]
    const ctx = await browser.newContext({
      viewport: { width: vp.w, height: vp.h }, deviceScaleFactor: vp.dpr, isMobile: vp.movil, hasTouch: vp.movil,
      ...(reducido ? { reducedMotion: 'reduce' } : {}),
    })
    const deLaPagina = []
    const pedidas = []
    await ctx.addInitScript(REGISTRO)
    if (miaNo) await ctx.addInitScript(() => { try { localStorage.setItem('ajilei.mia', 'no') } catch { /* sin almacén */ } })
    if (sin) await ctx.route('**/mia/mia_*', (route) => route.abort())
    if (control) {
      await ctx.route(control.archivo, async (route) => {
        const resp = await route.fetch()
        const cuerpo = await resp.text()
        const headers = { ...resp.headers(), 'cache-control': 'no-store' }
        delete headers['content-length']; delete headers.etag
        if (cuerpo.includes(control.de)) cambios.push(control.de)
        await route.fulfill({ status: 200, headers, body: cuerpo.replace(control.de, control.a) })
      })
    }
    const page = await ctx.newPage()
    page.on('pageerror', (e) => deLaPagina.push(`pageerror: ${e.message}`))
    page.on('console', (m) => { if (m.type() === 'error') deLaPagina.push(`console.error: ${m.text()}`) })
    // Las imágenes de Mia que se pidieron de verdad (no el módulo `?import` del servidor de desarrollo).
    page.on('request', (r) => { if (DE_MIA.test(r.url()) && ['image', 'fetch'].includes(r.resourceType())) pedidas.push(`${r.resourceType()} ${r.url().replace(baseDev, '')}`) })
    await page.goto(`${baseDev}/`)
    await page.waitForSelector('main.lobby', { timeout: 30000 })
    return { ctx, page, vp, tam, pedidas, deLaPagina }
  }
  const celda = (nombre, susPuertas, fn) => ({ susPuertas, corre: async () => {
    const abiertos = []
    const con = async (promesa) => { const s = await promesa; abiertos.push(s); return s }
    try { await fn(nombre, con) } catch (e) {
      for (const p of susPuertas) anota(p, nombre, [`se cortó: ${String(e?.message ?? e).split('\n').slice(0, 2).join(' · ').slice(0, 260)}`])
      await abiertos.at(-1)?.page.screenshot({ path: `${OUT}/corte_${nombre.replace(/\W+/g, '_')}.png` }).catch(() => {})
    } finally {
      for (const s of abiertos) {
        errores.push(...s.deLaPagina.filter((x) => !RUIDO.test(x)).map((x) => `${nombre} · ${x}`.slice(0, 220)))
        await s.ctx.close().catch(() => {})
      }
    }
  } })
  const presente = (page) => page.waitForSelector('.mia-capa[data-mia-estado="presente"]', { state: 'attached', timeout: 30000 })

  // ── 1 · El reposo y Δ = 0 (y el giro retirado), en los cinco tamaños ──────
  const reposos = CINCO.map((tam) => celda(`reposo ${tam}`, ['reposo', 'css'], async (nombre, con) => {
    const eR = junta(), eC = junta()
    // La referencia: el mismo build con el póster, con las animaciones cortadas (`**/mia/mia_*`
    // abortado; es también el respaldo de D-5).
    const ref = await con(abrir(tam, { sin: true }))
    await presente(ref.page)
    await ref.page.waitForTimeout(1500)
    const bRef = await ref.page.evaluate(IMAGEN, '.mia-burbuja .mia-cara img')
    eR(bRef?.anim === 'poster' && bRef.lista && bRef.ancho > 0, `sin animaciones, la burbuja no pinta el póster: ${JSON.stringify(bRef)}`)
    await abrirVentana(ref.page, ref.vp)
    await ref.page.waitForTimeout(700)
    const cajasRef = await ref.page.evaluate(CAJAS)
    const cRef = await ref.page.evaluate(IMAGEN, '.mia-aro-cab .mia-cara img')
    eR(cRef?.anim === 'poster' && cRef.lista, `sin animaciones, la cabecera no pinta el póster: ${JSON.stringify(cRef)}`)
    const cajasRefB = await (async () => { await cerrarVentana(ref.page, ref.vp); await ref.page.waitForTimeout(300); return ref.page.evaluate(CAJAS) })()

    // Con las animaciones: nace, saluda y queda el reposo.
    const s = await con(abrir(tam))
    await presente(s.page)
    await esperarEn(s.page, 'b', 'reposo', 12000)
    await s.page.waitForTimeout(300)
    const b = await s.page.evaluate(IMAGEN, '.mia-burbuja .mia-cara img')
    eR(b?.anim === 'reposo' && /\/mia\/mia_reposo\.webp$/.test(b.src) && b.ancho === 256, `la burbuja: ${JSON.stringify(b)}`)
    const cajasB = await s.page.evaluate(CAJAS)
    const gB = await s.page.evaluate(GIRO)
    await s.page.screenshot({ path: `${OUT}/reposo_${tam.replace(/\W+/g, '_')}.png` })
    await abrirVentana(s.page, s.vp)
    await s.page.waitForTimeout(700)
    const cajasV = await s.page.evaluate(CAJAS)
    const c = await s.page.evaluate(IMAGEN, '.mia-aro-cab .mia-cara img')
    eR(['reposo', 'saludo'].includes(c?.anim) && c.ancho === 256, `la cabecera: ${JSON.stringify(c)}`)
    const gC = await s.page.evaluate(GIRO)
    const dB = delta(cajasRefB, cajasB, 5), dV = delta(cajasRef, cajasV, 16)
    eR(dB.max === 0, `la burbuja se movió contra el póster: ${JSON.stringify(dB)}`)
    eR(dV.max === 0, `la ventana se movió contra el póster: ${JSON.stringify(dV)}`)
    // D-3 · el giro, fuera.
    for (const [quien, g] of [['burbuja', gB.burbuja], ['cabecera', gC.cabecera]]) {
      eC(g !== null, `${quien}: no se midió`)
      eC(g?.animacion === 'none' && g?.transform === 'none' && g?.vivas.length === 0, `${quien}: ${JSON.stringify(g)}`)
    }
    eC(!gB.define, 'la hoja aún define `mia-inclina`')
    anota('reposo', nombre, eR.motivos, { dB, dV })
    anota('css', nombre, eC.motivos, { giro: { burbuja: gB.burbuja, cabecera: gC.cabecera } })
  }))

  // ── 2 · El saludo: al nacer, al abrir, otra vez, y con la pestaña oculta ──
  const saludos = DOS.map((tam) => celda(`saludo ${tam}`, ['saludo'], async (nombre, con) => {
    const e = junta()
    const { page, vp } = await con(abrir(tam))
    await presente(page)
    if (!(await esperarEn(page, 'b', 'reposo', 12000).then(() => true, () => false))) {
      const b = await page.evaluate(IMAGEN, '.mia-burbuja .mia-cara img')
      anota('saludo', nombre, [`12 s después de nacer, la burbuja no volvió al reposo: pinta «${b?.anim}» (${b?.src})`])
      return
    }
    // A-1 · el brillo del aro: su primer giro espera 7 s (la animación que corre).
    const brilloTiempo = await page.evaluate(() => {
      const a = document.querySelector('.mia-brillo')?.getAnimations().find((x) => x.animationName === 'mia-brillo')
      return a ? { delay: a.effect.getTiming().delay, duration: a.effect.getTiming().duration } : null
    })
    e(brilloTiempo?.delay === BRILLO_ESPERA_MS && brilloTiempo?.duration === 24000, `el brillo: ${JSON.stringify(brilloTiempo)}`)
    // (a) la burbuja, al acabar de nacer.
    let m = await registro(page)
    const nacida = m.find((x) => x.fase === 'presente')?.t
    const [sb] = tramos(m, 'b', 'saludo', 'bsrc')
    e(sb && nacida !== undefined, `la burbuja no saludó al nacer (${JSON.stringify(m.slice(0, 12))})`)
    if (sb) {
      e(sb.desde - nacida >= 0 && sb.desde - nacida <= ARRANQUE_MAX, `el saludo de la burbuja empezó ${sb.desde - nacida} ms después de nacer`)
      e(sb.hasta - sb.desde >= SALUDO_MIN && sb.hasta - sb.desde <= SALUDO_MAX, `el saludo de la burbuja duró ${sb.hasta - sb.desde} ms`)
      e(/^blob:/.test(sb.src ?? ''), `el saludo de la burbuja no tiene dirección propia: ${sb.src}`)
      e(m[m.findIndex((x) => x.t === sb.hasta)]?.b === 'reposo', 'tras el saludo, la burbuja no volvió al reposo')
      e(tramos(m, 'b', 'saludo', 'bsrc').length === 1, 'la burbuja saludó más de una vez')
    }
    // (b) la cabecera, al acabar de entrar la ventana.
    const tomarCab = () => page.locator('.mia-aro-cab .mia-cara img').screenshot()
    await pulsar(page, vp, '[data-accion="mia"]')
    await page.waitForFunction(() => document.querySelector('.mia-aro-cab .mia-cara img')?.dataset.miaAnim === 'saludo', null, { timeout: 8000 })
    const primero1 = await tomarCab()
    await esperarEn(page, 'c', 'reposo', 8000)
    await cerrarVentana(page, vp)
    // (c) otra vez: desde el principio.
    await pulsar(page, vp, '[data-accion="mia"]')
    await page.waitForFunction(() => document.querySelector('.mia-aro-cab .mia-cara img')?.dataset.miaAnim === 'saludo', null, { timeout: 8000 })
    const primero2 = await tomarCab()
    await page.waitForTimeout(900)
    const medio = await tomarCab()
    // (d) a mitad, la pestaña se oculta: el reloj no avanza.
    const ocultar = (v) => page.evaluate((oculta) => {
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (oculta ? 'hidden' : 'visible') })
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => oculta })
      document.dispatchEvent(new Event('visibilitychange'))
    }, v)
    await ocultar(true)
    await page.waitForTimeout(OCULTA_MS)
    const sigue = await page.evaluate(IMAGEN, '.mia-aro-cab .mia-cara img')
    await ocultar(false)
    await esperarEn(page, 'c', 'reposo', 8000)
    await page.screenshot({ path: `${OUT}/saludo_${tam}.png` })
    m = await registro(page)
    // A-1 · durante el primer saludo el brillo no está; su primer giro llega después (si no
    // llega nunca en la celda, no se midió).
    if (sb) {
      const enSaludo = m.filter((x, i) => x.br && (m[i + 1]?.t ?? Infinity) > sb.desde && x.t < sb.hasta)
      e(enSaludo.length === 0, `el brillo estaba a la vista durante el primer saludo (${enSaludo.map((x) => x.t)})`)
      const primerBrillo = m.find((x) => x.br)?.t
      e(primerBrillo !== undefined && primerBrillo >= sb.hasta, `el primer brillo: ${primerBrillo} ms (el saludo acabó a ${sb.hasta})`)
    }
    const sc = tramos(m, 'c', 'saludo', 'csrc')
    const entradas = tramos(m, 'prep', false, 'csrc').filter((x) => m[x.i]?.c !== null)
    e(sc.length === 2, `la cabecera saludó ${sc.length} veces en dos aperturas`)
    for (const [i, x] of sc.entries()) {
      const visible = x.hasta - x.desde - oculto(m, x.desde, x.hasta)
      e(visible >= SALUDO_MIN && visible <= SALUDO_MAX, `el saludo ${i + 1} de la cabecera duró ${visible} ms a la vista`)
      e(/^blob:/.test(x.src ?? ''), `el saludo ${i + 1} de la cabecera no tiene dirección propia: ${x.src}`)
      const entra = entradas.filter((y) => y.desde <= x.desde).at(-1)
      const tras = entra ? x.desde - entra.desde : null
      e(tras !== null && tras >= ENTRADA[0] && tras <= ENTRADA[1], `el saludo ${i + 1} de la cabecera empezó ${tras} ms después de la entrada`)
    }
    e(oculto(m, sc[1]?.desde ?? 0, sc[1]?.hasta ?? 0) >= OCULTA_MS - 100, 'la pestaña no estuvo oculta a mitad del segundo saludo: no se midió')
    e(sigue?.anim === 'saludo', `con la pestaña oculta ${OCULTA_MS} ms el saludo acabó (${sigue?.anim})`)
    const dirs = [sb?.src, ...sc.map((x) => x.src)]
    e(new Set(dirs).size === dirs.length && dirs.every(Boolean), `las direcciones de los saludos se repiten: ${dirs}`)
    // Desde el principio: el primer cuadro de la segunda vez es el de la primera, no el de 0,9 s después.
    const [igual, distinto] = await Promise.all([diferencia(primero1, primero2), diferencia(primero2, medio)])
    e(distinto >= 1 && igual * 2 <= distinto, `el segundo saludo no empezó desde el principio: 1.º–2.º ${igual}, 2.º–a 0,9 s ${distinto}`)
    anota('saludo', nombre, e.motivos, {
      burbuja: sb ? { tras: sb.desde - nacida, ms: sb.hasta - sb.desde } : null,
      cabecera: sc.map((x) => ({ ms: x.hasta - x.desde, oculta: oculto(m, x.desde, x.hasta) })), pixeles: { igual, distinto },
    })
  }))

  // ── 3 · Movimiento reducido: la quieta, y ningún `.webp` de Mia ───────────
  const quietas = DOS.map((tam) => celda(`quieta ${tam}`, ['quieta'], async (nombre, con) => {
    const e = junta()
    const { page, vp, pedidas } = await con(abrir(tam, { reducido: true }))
    await presente(page)
    await page.waitForTimeout(2500)
    const b = await page.evaluate(IMAGEN, '.mia-burbuja .mia-cara img')
    await abrirVentana(page, vp)
    await page.waitForTimeout(1200)
    const c = await page.evaluate(IMAGEN, '.mia-aro-cab .mia-cara img')
    await page.screenshot({ path: `${OUT}/quieta_${tam}.png` })
    for (const [quien, x] of [['burbuja', b], ['cabecera', c]]) {
      e(x?.anim === 'quieta' && /\/mia\/mia_quieta_256\.png$/.test(x.src) && x.ancho === 256, `${quien}: ${JSON.stringify(x)}`)
    }
    const webp = pedidas.filter((x) => /\.webp/.test(x))
    e(webp.length === 0, `se pidieron: ${webp}`)
    e(pedidas.some((x) => /mia_quieta_256\.png/.test(x)), 'la quieta no se pidió: no se midió')
    anota('quieta', nombre, e.motivos, { pedidas })
  }))

  // ── 4 · «Mia · No»: nada de Mia se pide ───────────────────────────────────
  const noes = DOS.map((tam) => celda(`no ${tam}`, ['no'], async (nombre, con) => {
    const e = junta()
    const { page, pedidas } = await con(abrir(tam, { miaNo: true }))
    await page.waitForTimeout(6000)
    e(await page.evaluate(() => localStorage.getItem('ajilei.mia')) === 'no', 'el interruptor no estaba en No: no se midió')
    e(await page.locator('.mia-capa').count() === 0, 'con Mia en No hay burbuja')
    e(pedidas.length === 0, `se pidieron: ${pedidas}`)
    anota('no', nombre, e.motivos, { pedidas })
  }))

  // ── La corrida ────────────────────────────────────────────────────────────
  const todas = [...saludos, ...reposos, ...quietas, ...noes]
  const suyas = { 'saludo-en-bucle': saludos.slice(0, 1), 'sin-quieta': quietas.slice(0, 1) }[nombreControl] ?? todas
  const exigidas = control ? control.puertas : PUERTAS
  await enParalelo(suyas.map((c) => c.corre), A_LA_VEZ)
  if (control && !cambios.length) errores.push(`el control «${nombreControl}» no cambió nada: no midió`)

  const resumen = {}
  for (const p of exigidas) {
    const l = puertas[p] ?? []
    resumen[`anim.${p}`] = l.length > 0 && l.every((x) => x.ok)
  }
  resumen['anim.consola'] = errores.length === 0
  const verde = Object.values(resumen).every(Boolean)
  const ms = Date.now() - t0
  console.log(`── MIA · ANIM${control ? ` · control ${nombreControl}` : ''} · ${verde ? 'VERDE' : 'ROJO'} · ${Object.entries(resumen).map(([k, v]) => `${k} ${v ? '✓' : '✗'}`).join(' · ')} · ${(ms / 1000).toFixed(0)} s`)
  for (const p of exigidas) for (const x of (puertas[p] ?? []).filter((c) => !c.ok)) console.log(`    ✗ mia.anim.${p} · ${x.celda}: ${x.motivos.join(' | ')}`)
  for (const x of errores.slice(0, 12)) console.log(`    ✗ consola · ${x}`)
  return { verde, ms, control: nombreControl || null, resumen, puertas, errores }
}
