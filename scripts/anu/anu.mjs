// ── ANU-1 · el modo `anu` de diagDSK: la pausa de anuncio contra las IAS ─────────────────
// Rector: AJILEI_ANU-1_Tanda_v1.1.md §2.4. Contra 5173 (DEV y bypass), con `pausaReal()`: es
// el único modo que ve la pausa (los demás nacen con `__arnesSinPausaIA`, `arnes/comun.mjs`).
// Se juega de verdad, por la ruta del lobby: Básico, la apuesta más baja y la entrada de 50×.
// Y con la escala real (`escalaReal()`): en 1920×1080 se mide lo que ve el jugador.
//
// La celda «7 de verdad» va con la cadencia de producción; las demás, con `?anu=cada:2`.
// LAS PUERTAS:
//   anu.siete    mesa de 2 en 1920×1080, siete manos reales: ninguna capa hasta la 6 (y la 7 se
//                reparte), la capa tras la 7, y al omitirla la mano 8 se reparte y se juega
//   anu.aparece  con `cada:2`: sin capa tras la mano 1, con ella tras la 2 y sin «Siguiente mano»
//   anu.omitir   «Omitir» nace oculto con su caja; a los 5 s ± 0,4 se ve, en el mismo sitio y con
//                la pieza quieta, con zona táctil ≥ 44 por eje; al pulsarlo se reparte la mano
//   anu.tope     sin tocar nada, la capa se va a los 30 s ± 0,5 y se reparte la mano
//   anu.pieza    el cuadro es 16:9, la frase va entera (dos líneas a lo sumo) y todo cabe en la
//                pantalla sin pisarse; la pastilla ≥ 40×40; «Premium · Pronto» se abre en el sitio,
//                sin tapar «Omitir» ni salir de la mesa, y se cierra
//   anu.mesa     Δ = 0 de los óvalos, la barra y el centro: justo antes de la capa, con ella y
//                quitándola (mesas de 2 y de 5)
//   anu.premium  `?tie=premium`: el banco dice que lo es y no hay capa
//   anu.guiada   `tut guiada` en verde con `pausaReal()` y `?anu=cada:1`, y ninguna capa
//   anu.oscuras  con la pestaña oculta a mitad, el reloj se para: «Omitir» sale a los 5 s VISTOS
//   anu.evento   `anuncio_ia_inicio` y el cierre (`omitido` o `vuelto`) en el banco imitado, con
//                sus claves exactas y sin texto
//   anu.bandera  sin `pausaReal()`, el mismo recorrido no tiene capa
//   consola      sin errores de página y sin ninguna clave de texto suelta (⟦…⟧)
// Tamaños: los cinco de la doctrina para `pieza` y `mesa`; el resto, 1920×1080 y 360×640.
//
// LOS CONTROLES ROJOS cambian el código que sirve el servidor de desarrollo (no el repo), así
// que prueban la vara contra la avería de verdad: ANU_CONTROL=
//   omitir-ya            «Omitir» a los 0 s          → anu.omitir en rojo
//   sin-guarda-premium   la pausa no mira el Premium → anu.premium en rojo
//   frase-larga          la frase, cuatro veces      → anu.pieza en rojo
// Con un control solo corren las celdas de su puerta. Capturas en `capturas-dsk/anu/`.

import { mkdirSync } from 'node:fs'
import process from 'node:process'
import { escalaReal, pausaReal } from '../arnes/comun.mjs'
import { sembrarAzar } from '../arnes/siembra.mjs'
import { jugarMano, nuevoJuego, siguienteMano } from '../arnes/autojuego.mjs'
import { irALaMesa } from '../rutaMesa.mjs'
import { runTutGuiada } from '../tut/guiada.mjs'

const OUT = 'capturas-dsk/anu'
const VP = {
  '1920x1080': { w: 1920, h: 1080, dpr: 1, movil: false },
  '412x915': { w: 412, h: 915, dpr: 3, movil: true },
  '915x412': { w: 915, h: 412, dpr: 3, movil: true },
  '390x844': { w: 390, h: 844, dpr: 3, movil: true },
  '360x640': { w: 360, h: 640, dpr: 1, movil: true },
}
const GRANDE = '1920x1080'
const CHICA = '360x640'
const OMITIR_MS = 5000
const TOL_OMITIR = 400
const TOPE_MS = 30000
const TOL_TOPE = 500
const TOL = 0.5          // px, entre piezas de la capa
const INTENTOS = 3       // otra semilla si la mesa se acaba antes de llegar a la pausa
const A_LA_VEZ = 3
const CADENCIA = 'anu=cada:2'

const CONTROLES = {
  'omitir-ya': { archivo: '**/src/components/PausaAnuncioIA.jsx*', de: '[OMITIR_MS,', a: '[0,', puerta: 'omitir' },
  'sin-guarda-premium': { archivo: '**/src/lib/anuncioIACore.js*', de: ' || premium === true', a: '', puerta: 'premium' },
  'frase-larga': {
    archivo: '**/src/config/textos.anuncio.es.js*', de: 'gracias por tu comprensión',
    a: Array(4).fill('gracias por tu comprensión y por acompañarnos en cada mano').join(', '), puerta: 'pieza',
  },
}

// ── En la página ────────────────────────────────────────────────────────────
// El reloj de la capa, antes de que React monte nada: cuándo aparece, cuándo se ve «Omitir»,
// cuándo se va, y las cajas de la mesa en el último instante sin ella.
const RELOJ = () => {
  const cajas = () => ['.opp-panel', '.ai-zone', '.player-zone', '.player-bar', '.center-zone', '.game-table']
    .flatMap((sel) => [...document.querySelectorAll(sel)].map((e) => {
      const r = e.getBoundingClientRect()
      return [sel, ...[r.x, r.y, r.width, r.height].map((v) => Math.round(v * 100) / 100)]
    }))
  window.__anuCajas = cajas
  window.__anu = []
  let actual = null
  let antes = []
  setInterval(() => {
    const capa = document.querySelector('[data-anu="pausa"]')
    const t = performance.now()
    if (!capa) {
      if (actual) { actual.cierra = t; actual = null }
      antes = cajas()
      return
    }
    if (!actual) { actual = { monta: t, visible: null, cierra: null, antes }; window.__anu.push(actual) }
    const b = capa.querySelector('.anu-omitir')
    if (b && actual.visible === null && getComputedStyle(b).visibility === 'visible') actual.visible = t
  }, 20)
}
// La pestaña que se oculta (el molde de `congelado`, diagDSK).
const OCULTABLE = () => {
  let oculto = false
  Object.defineProperty(Document.prototype, 'hidden', { configurable: true, get: () => oculto })
  Object.defineProperty(Document.prototype, 'visibilityState', { configurable: true, get: () => (oculto ? 'hidden' : 'visible') })
  window.__arnesOcultar = (v) => { oculto = !!v; document.dispatchEvent(new Event('visibilitychange')) }
}

const MEDIR = () => {
  const d = (v) => Math.round(v * 100) / 100
  const caja = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(d) }
  const capa = document.querySelector('[data-anu="pausa"]')
  if (!capa) return null
  const de = (sel) => capa.querySelector(sel)
  // La zona táctil: la caja del botón unida a la de su `::after`. Se confirma tocando a 1 px
  // de sus bordes de arriba y de abajo.
  const zona = (b) => {
    if (!b) return null
    const x = b.getBoundingClientRect()
    const z = { l: x.left, t: x.top, r: x.right, b: x.bottom }
    const a = getComputedStyle(b, '::after')
    if (a.content && a.content !== 'none' && a.content !== 'normal' && a.position === 'absolute') {
      const k = b.offsetWidth ? x.width / b.offsetWidth : 1   // la escala de la mesa (`zoom` en #root)
      const [t, h, l, w] = [a.top, a.height, a.left, a.width].map(parseFloat)
      if ([t, h, l, w].every(Number.isFinite)) {
        const zt = x.top + (b.clientTop + t) * k, zl = x.left + (b.clientLeft + l) * k
        z.l = Math.min(z.l, zl); z.t = Math.min(z.t, zt); z.r = Math.max(z.r, zl + w * k); z.b = Math.max(z.b, zt + h * k)
      }
    }
    const toca = (px, py) => { const e = document.elementFromPoint(px, py); return !!e && (e === b || b.contains(e)) }
    const cx = (z.l + z.r) / 2
    return { w: d(z.r - z.l), h: d(z.b - z.t), toca: toca(cx, z.t + 1) && toca(cx, z.b - 1) }
  }
  const frase = de('[data-anu="frase"]')
  const rango = document.createRange(); rango.selectNodeContents(frase)
  const rr = rango.getBoundingClientRect(), fr = frase.getBoundingClientRect()
  const omitir = de('.anu-omitir')
  const premium = de('[data-anu="premium"]')
  return {
    ventana: [innerWidth, innerHeight],
    pieza: caja(de('.anu-pieza')), etiqueta: de('.anu-etiqueta')?.textContent ?? null,
    omitir: caja(omitir), visible: getComputedStyle(omitir).visibility === 'visible', listo: omitir.dataset.listo, zonaOmitir: zona(omitir),
    frase: {
      texto: frase.textContent, caja: caja(frase),
      lineas: new Set([...rango.getClientRects()].map((x) => Math.round(x.top))).size,
      cortada: frase.scrollWidth > frase.clientWidth + 1 || frase.scrollHeight > frase.clientHeight + 1
        || rr.left < fr.left - 0.5 || rr.right > fr.right + 0.5 || rr.bottom > fr.bottom + 0.5,
    },
    quitar: caja(de('.anu-quitar')), zonaQuitar: zona(de('.anu-quitar')),
    premium: premium ? { caja: caja(premium), texto: premium.querySelector('.anu-premium-titulo')?.textContent ?? null, zonaCerrar: zona(premium.querySelector('[data-accion="cerrar-premium"]')) } : null,
    siguienteMano: [...document.querySelectorAll('button')].some((b) => /^Siguiente mano/.test(b.textContent.trim()) && getComputedStyle(b).visibility === 'visible' && b.getClientRects().length > 0),
    mesa: !!document.querySelector('.game-table-screen'), tienda: !!document.querySelector('[data-tienda]'), url: location.href,
    clavesSueltas: /⟦/.test(document.body.textContent),
  }
}
// Las cajas con la capa y, en el mismo instante, sin ella.
const CON_Y_SIN = () => {
  const con = window.__anuCajas()
  const capa = document.querySelector('[data-anu="pausa"]')
  const previo = capa.style.display
  capa.style.display = 'none'
  const sin = window.__anuCajas()
  capa.style.display = previo
  return { antes: window.__anu.at(-1).antes, con, sin }
}

// ── Lo común ────────────────────────────────────────────────────────────────
class SinMano extends Error {}
const ancho = (c) => c[2] - c[0]
const alto = (c) => c[3] - c[1]
const igual = (a, b, tol) => !!a && !!b && a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) <= tol)
const dentro = (c, [w, h]) => !!c && c[0] >= -TOL && c[1] >= -TOL && c[2] <= w + TOL && c[3] <= h + TOL
const pisa = (a, b) => a[0] < b[2] - TOL && b[0] < a[2] - TOL && a[1] < b[3] - TOL && b[1] < a[3] - TOL
function deltaCajas(a, b) {
  if (!a?.length || a.length !== b?.length) return { max: Infinity, quien: `${a?.length ?? 0} cajas → ${b?.length ?? 0}` }
  let max = 0, quien = null
  a.forEach((c, i) => c.slice(1).forEach((v, k) => { const d = Math.abs(v - b[i][k + 1]); if (d > max) { max = d; quien = c[0] } }))
  return { max: Math.round(max * 100) / 100, quien }
}

const pulsar = async (page, vp, sel) => {
  const b = page.locator(sel).first()
  if (vp.movil) await b.tap({ timeout: 3000 })
  else await b.click({ timeout: 3000 })
}
const capas = (page) => page.evaluate(() => window.__anu.length)
/** Juega la mano `n` hasta «Siguiente mano», o dice por qué no llegó (otra semilla). */
async function mano(page, juego, n, iniciar = false) {
  const r = await jugarMano(page, juego, { mano: n, cada: 0, iniciar })
  if (!r.cerrada) throw new SinMano(`la mano ${n} no cerró (${r.causa})`)
}
/** Pasa a la mano siguiente SIN pausa, o lo dice. */
async function pasaSinPausa(page, juego, n) {
  const antes = await capas(page)
  if (!await siguienteMano(page, juego)) throw new SinMano(`tras la mano ${n} la mesa no siguió`)
  return await capas(page) === antes
}
/** Pulsa «Siguiente mano» y espera a que la capa esté (o a que se acabe la paciencia). */
async function aLaPausa(page, n) {
  await page.locator('button:has-text("Siguiente mano")').first().click()
  await page.mouse.move(5, 5)
  try { await page.waitForSelector('[data-anu="pausa"]', { timeout: 4000 }); return true } catch {
    if (await page.$('.game-over-screen')) throw new SinMano(`la mesa terminó tras la mano ${n}`)
    return false
  }
}
/** La capa se fue y la mano nueva se baraja o ya tiene cartas. */
async function seReparte(page) {
  try {
    await page.waitForFunction(() => !document.querySelector('[data-anu="pausa"]')
      && (document.querySelectorAll('.shuffle-fan-card').length > 0 || document.querySelectorAll('[data-ancla="carta"] img[alt]').length > 0), null, { timeout: 6000 })
    return true
  } catch { return false }
}

async function enParalelo(tareas, n) {
  const cola = [...tareas]
  await Promise.all(Array.from({ length: n }, async () => { while (cola.length) await cola.shift()() }))
}

export async function runAnu(browser, { base }) {
  const t0 = Date.now()
  mkdirSync(OUT, { recursive: true })
  const nombreControl = process.env.ANU_CONTROL || ''
  const control = nombreControl ? CONTROLES[nombreControl] : null
  if (nombreControl && !control) throw new Error(`ANU_CONTROL: «${nombreControl}» (valen ${Object.keys(CONTROLES).join(', ')})`)
  const puertas = {}
  const errores = []
  const notas = []
  const anota = (p, ok, detalle) => { (puertas[p] ??= []).push({ ok: ok === true, ...detalle }) }
  const cambios = []       // cuántas veces sirvió el control su código cambiado

  // Una celda: su contexto, su mesa y, si el azar acaba la mesa antes, otra semilla.
  const celda = (puertasDeLaCelda, nombre, tam, n, sufijo, fn, { ocultable = false } = {}) => ({ puertasDeLaCelda, corre: async () => {
    const vp = VP[tam]
    let causa = null
    for (let k = 1; k <= INTENTOS; k++) {
      const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, deviceScaleFactor: vp.dpr, isMobile: vp.movil, hasTouch: vp.movil })
      const propios = []
      try {
        await sembrarAzar(ctx, k)
        await ctx.addInitScript(RELOJ)
        if (ocultable) await ctx.addInitScript(OCULTABLE)
        if (control) {
          await ctx.route(control.archivo, async (route) => {
            const resp = await route.fetch()
            const cuerpo = await resp.text()
            const headers = { ...resp.headers(), 'cache-control': 'no-store' }
            delete headers['content-length']; delete headers.etag
            if (cuerpo.includes(control.de)) cambios.push(nombre)
            await route.fulfill({ status: 200, headers, body: cuerpo.replace(control.de, control.a) })
          })
        }
        const page = await ctx.newPage()
        page.on('pageerror', (e) => propios.push(`${nombre} pageerror: ${String(e?.message ?? e).slice(0, 160)}`))
        await irALaMesa(page, base, n, 'basico', 0, 'techo', `/${sufijo ? `?${sufijo}` : ''}`)
        await fn({ page, vp, ctx, tam, n, nombre, juego: nuevoJuego(), eventos: () => (ctx.__banco?.eventos ?? []).filter((e) => e.tipo.startsWith('anuncio_ia_')) })
        errores.push(...propios)
        return
      } catch (e) {
        errores.push(...propios)
        causa = String(e?.message ?? e).split('\n')[0]
        if (!(e instanceof SinMano)) break
        notas.push(`${nombre}: ${causa}; otra semilla`)
      } finally { await ctx.close().catch(() => {}) }
    }
    for (const p of puertasDeLaCelda) anota(p, false, { celda: nombre, error: causa })
  } })

  // ── Los recorridos ──────────────────────────────────────────────────────
  // Dos manos y la pausa (la mano 1 pasa sin ella).
  const hastaLaPausa = async (c) => {
    await mano(c.page, c.juego, 1, true)
    const sinTrasUna = await pasaSinPausa(c.page, c.juego, 1)
    await mano(c.page, c.juego, 2)
    return { sinTrasUna, abierta: await aLaPausa(c.page, 2) }
  }
  const anotaEventos = (c, cierre, ms) => {
    const ev = c.eventos().map((e) => ({ tipo: e.tipo, datos: e.datos }))
    const [a, b] = ev
    const claves = (o) => Object.keys(o ?? {}).sort().join()
    const ok = ev.length === 2 && a.tipo === 'anuncio_ia_inicio' && claves(a.datos) === 'mano,reto' && a.datos.mano === 2 && a.datos.reto === 'basico'
      && b.tipo === cierre && claves(b.datos) === 'mano,ms,reto' && b.datos.mano === 2 && b.datos.reto === 'basico'
      && Number.isInteger(b.datos.ms) && Math.abs(b.datos.ms - ms) <= 150
    anota('evento', ok, { celda: c.nombre, cierre, msEnPantalla: Math.round(ms), eventos: ev })
  }

  // La pausa entera: aparece, la pieza, la mesa, «Omitir» y el evento.
  const entera = (mideOmitir) => async (c) => {
    const { page, vp, tam, n, nombre } = c
    const { sinTrasUna, abierta } = await hastaLaPausa(c)
    if (!abierta) { for (const p of ['aparece', 'pieza', 'mesa']) anota(p, false, { celda: nombre, error: 'no hay pausa tras la mano 2' }); return }
    const antes = await page.evaluate(MEDIR)
    if (mideOmitir) anota('aparece', sinTrasUna && await capas(page) === 1 && !antes.siguienteMano && antes.mesa, { celda: nombre, sinTrasUna, siguienteMano: antes.siguienteMano })

    // La mesa no se mueve.
    const m = await page.evaluate(CON_Y_SIN)
    const dAntes = deltaCajas(m.antes, m.con), dSin = deltaCajas(m.sin, m.con)
    const rivales = m.con.filter((x) => x[0] === '.opp-panel' || x[0] === '.ai-zone').length
    anota('mesa', dAntes.max === 0 && dSin.max === 0 && rivales >= 1 && m.con.some((x) => x[0] === '.player-bar'), { celda: nombre, antesCon: dAntes, sinCon: dSin, rivales, cajas: m.con.length })

    // La pieza, con «Omitir» ya a la vista (es cuando está todo).
    await page.waitForFunction(() => window.__anu.at(-1).visible !== null, null, { timeout: OMITIR_MS + 4000 }).catch(() => {})
    const d = await page.evaluate(MEDIR)
    await page.screenshot({ path: `${OUT}/pausa_m${n}_${tam}.png` })
    if (!d) { for (const p of ['pieza', ...(mideOmitir ? ['omitir'] : [])]) anota(p, false, { celda: nombre, error: 'la capa se fue sola' }); return }
    const pie = [Math.min(d.frase.caja[0], d.quitar[0]), d.frase.caja[1], Math.max(d.frase.caja[2], d.quitar[2]), d.quitar[3]]
    const razon = ancho(d.pieza) / alto(d.pieza)
    await pulsar(page, vp, '[data-accion="quitar-publicidad"]')
    await page.waitForSelector('[data-anu="premium"]', { timeout: 3000 }).catch(() => {})
    const p = await page.evaluate(MEDIR)
    await page.screenshot({ path: `${OUT}/premium_m${n}_${tam}.png` })
    const motivos = []
    const exige = (ok, que) => { if (!ok) motivos.push(que) }
    exige(Math.abs(razon - 16 / 9) < 0.02, `la pieza no es 16:9 (${razon.toFixed(3)})`)
    exige(d.etiqueta === 'Publicidad', `etiqueta «${d.etiqueta}»`)
    for (const [k, v] of [['pieza', d.pieza], ['omitir', d.omitir], ['pie', pie]]) exige(dentro(v, d.ventana), `${k} fuera de la pantalla (${v.join(', ')})`)
    exige(!pisa(d.pieza, d.omitir) && !pisa(d.omitir, pie), 'las piezas se pisan')
    exige(!d.frase.cortada && d.frase.lineas <= 2, `la frase: cortada ${d.frase.cortada}, ${d.frase.lineas} líneas`)
    exige(d.zonaQuitar.w >= 40 && d.zonaQuitar.h >= 40 && d.zonaQuitar.toca, `la pastilla: ${d.zonaQuitar.w}×${d.zonaQuitar.h}, toca ${d.zonaQuitar.toca}`)
    exige(p?.premium?.texto === 'Premium · Pronto' && dentro(p.premium.caja, p.ventana), `«Premium · Pronto»: ${JSON.stringify(p?.premium ?? null)}`)
    exige(!!p?.premium && !pisa(p.premium.caja, p.omitir) && p.zonaOmitir.toca, '«Premium · Pronto» tapa «Omitir»')
    exige(!!p?.premium?.zonaCerrar && p.premium.zonaCerrar.h >= 44 && p.premium.zonaCerrar.w >= 44 && p.premium.zonaCerrar.toca, `«Cerrar»: ${JSON.stringify(p?.premium?.zonaCerrar ?? null)}`)
    exige(!!p && p.mesa && !p.tienda && p.url === d.url, 'la pastilla sacó de la mesa')
    if (p?.premium) {
      await pulsar(page, vp, '[data-accion="cerrar-premium"]')
      exige(await page.waitForSelector('[data-anu="premium"]', { state: 'detached', timeout: 3000 }).then(() => true, () => false), '«Cerrar» no cierra')
    }
    if (d.clavesSueltas) errores.push(`${nombre}: hay una clave de texto suelta (⟦…⟧)`)
    anota('pieza', motivos.length === 0, { celda: nombre, motivos, pieza: [ancho(d.pieza), alto(d.pieza)].map(Math.round), lineas: d.frase.lineas, pastilla: [d.zonaQuitar.w, d.zonaQuitar.h], zonaOmitir: [d.zonaOmitir.w, d.zonaOmitir.h] })
    if (!mideOmitir) return

    // «Omitir» y la mano nueva.
    const reloj = await page.evaluate(() => window.__anu.at(-1))
    const ms = reloj.visible === null ? null : reloj.visible - reloj.monta
    await pulsar(page, vp, '[data-accion="omitir-anuncio"]')
    const reparte = await seReparte(page)
    const fin = await page.evaluate(() => window.__anu.at(-1))
    anota('omitir', !antes.visible && antes.listo === '0' && ancho(antes.omitir) > 0 && alto(antes.omitir) > 0
      && d.visible && d.listo === '1' && ms !== null && Math.abs(ms - OMITIR_MS) <= TOL_OMITIR
      && igual(antes.omitir, d.omitir, 0) && igual(antes.pieza, d.pieza, 0)
      && d.zonaOmitir.w >= 44 && d.zonaOmitir.h >= 44 && d.zonaOmitir.toca && reparte && fin.cierra !== null,
    { celda: nombre, ocultoAlEmpezar: !antes.visible, cajaReservada: antes.omitir, ms: ms === null ? null : Math.round(ms), zona: d.zonaOmitir, reparte })
    if (reparte && fin.cierra !== null) anotaEventos(c, 'anuncio_ia_omitido', fin.cierra - fin.monta)
  }

  const tope = async (c) => {
    const { abierta } = await hastaLaPausa(c)
    if (!abierta) { anota('tope', false, { celda: c.nombre, error: 'no hay pausa tras la mano 2' }); return }
    await c.page.waitForFunction(() => window.__anu.at(-1).cierra !== null, null, { timeout: TOPE_MS + 6000 }).catch(() => {})
    const r = await c.page.evaluate(() => window.__anu.at(-1))
    const ms = r.cierra === null ? null : r.cierra - r.monta
    const reparte = ms !== null && await seReparte(c.page)
    anota('tope', ms !== null && Math.abs(ms - TOPE_MS) <= TOL_TOPE && reparte, { celda: c.nombre, ms: ms === null ? null : Math.round(ms), reparte })
    if (ms !== null) anotaEventos(c, 'anuncio_ia_vuelto', ms)
  }

  // Se oculta a los 2 s y vuelve 5 s después: a oscuras pasan los 5 s de reloj y no sale nada;
  // «Omitir» llega a los 5 s vistos (unos 10 de reloj).
  const OCULTA_MS = 5000
  const oscuras = async (c) => {
    const { page } = c
    const { abierta } = await hastaLaPausa(c)
    if (!abierta) { anota('oscuras', false, { celda: c.nombre, error: 'no hay pausa tras la mano 2' }); return }
    await page.waitForTimeout(2000)
    const t1 = await page.evaluate(() => { window.__arnesOcultar(true); return performance.now() })
    await page.waitForTimeout(OCULTA_MS)
    const aOscuras = await page.evaluate(() => ({ visible: window.__anu.at(-1).visible, t: performance.now(), monta: window.__anu.at(-1).monta }))
    const t2 = await page.evaluate(() => { window.__arnesOcultar(false); return performance.now() })
    await page.waitForFunction(() => window.__anu.at(-1).visible !== null, null, { timeout: OMITIR_MS + 4000 }).catch(() => {})
    const r = await page.evaluate(() => window.__anu.at(-1))
    const vistos = r.visible === null ? null : r.visible - r.monta - (t2 - t1)
    anota('oscuras', aOscuras.visible === null && aOscuras.t - aOscuras.monta > OMITIR_MS + TOL_OMITIR && vistos !== null && Math.abs(vistos - OMITIR_MS) <= TOL_OMITIR,
      { celda: c.nombre, deReloj: r.visible === null ? null : Math.round(r.visible - r.monta), oculta: Math.round(t2 - t1), vistos: vistos === null ? null : Math.round(vistos) })
  }

  // Sin capa tras la mano 2, que es donde tocaría, y la mano 3 se juega.
  const sinCapa = (puerta, premisa) => async (c) => {
    await mano(c.page, c.juego, 1, true)
    await pasaSinPausa(c.page, c.juego, 1)
    await mano(c.page, c.juego, 2)
    const p = await premisa(c.page)
    const sin = !await aLaPausa(c.page, 2)
    if (!sin) { anota(puerta, false, { celda: c.nombre, premisa: p, capas: await capas(c.page) }); return }
    await mano(c.page, c.juego, 3)
    anota(puerta, p === true && await capas(c.page) === 0 && c.eventos().length === 0, { celda: c.nombre, premisa: p, capas: await capas(c.page), eventos: c.eventos().length, manos: 3 })
  }
  const esPremium = (page) => page.evaluate(() => {
    const f = window.__ajileiBancoImitado?.banco?.llamar('mi_premium')?.[0]
    return !!f && Date.parse(f.hasta) > Date.parse(f.ahora)
  })
  const conBandera = (page) => page.evaluate(() => window.__arnesSinPausaIA === true)

  const siete = async (c) => {
    const { page, juego, vp } = c
    const trasCada = []
    for (let n = 1; n <= 6; n++) {
      await mano(page, juego, n, n === 1)
      trasCada.push(await pasaSinPausa(page, juego, n))
    }
    await mano(page, juego, 7)
    const abierta = await aLaPausa(page, 7)
    let reparte = false
    if (abierta) {
      await page.waitForFunction(() => window.__anu.at(-1).visible !== null, null, { timeout: OMITIR_MS + 4000 }).catch(() => {})
      await pulsar(page, vp, '[data-accion="omitir-anuncio"]')
      reparte = await seReparte(page)
      if (reparte) await mano(page, juego, 8)
    }
    const ev = c.eventos().map((e) => `${e.tipo} ${e.datos.mano}`)
    anota('siete', trasCada.every(Boolean) && abierta && reparte && await capas(page) === 1 && ev.join() === 'anuncio_ia_inicio 7,anuncio_ia_omitido 7',
      { celda: c.nombre, sinPausaTras: trasCada.map((ok, i) => (ok ? i + 1 : `¡${i + 1}!`)), trasLa7: abierta, la8: reparte, eventos: ev })
  }

  // ── Las corridas ────────────────────────────────────────────────────────
  const dos = [GRANDE, CHICA]
  const celdas = [
    celda(['siete'], 'siete m2 1920x1080', GRANDE, 2, '', siete),
    ...Object.keys(VP).flatMap((tam) => [2, 5].map((n) => {
      const completa = n === 2 && dos.includes(tam)
      return celda(completa ? ['aparece', 'pieza', 'mesa', 'omitir', 'evento'] : ['pieza', 'mesa'], `pausa m${n} ${tam}`, tam, n, CADENCIA, entera(completa))
    })),
    ...dos.map((tam) => celda(['tope', 'evento'], `tope m2 ${tam}`, tam, 2, CADENCIA, tope)),
    ...dos.map((tam) => celda(['oscuras'], `oscuras m2 ${tam}`, tam, 2, CADENCIA, oscuras, { ocultable: true })),
    ...dos.map((tam) => celda(['premium'], `premium m2 ${tam}`, tam, 2, `${CADENCIA}&tie=premium`, sinCapa('premium', esPremium))),
  ]
  const banderas = dos.map((tam) => celda(['bandera'], `bandera m2 ${tam}`, tam, 2, CADENCIA, sinCapa('bandera', conBandera)))
  const toca = (c) => !control || c.puertasDeLaCelda.includes(control.puerta)

  escalaReal()
  try {
    pausaReal(false)
    await enParalelo(banderas.filter(toca).map((c) => c.corre), A_LA_VEZ)
    pausaReal()
    await enParalelo(celdas.filter(toca).map((c) => c.corre), A_LA_VEZ)
    if (!control) {
      // `tut guiada`, la misma vara, con la pausa encendida y tocando en CADA mano.
      escalaReal(false)
      let vistas = 0
      const vigia = { newContext: async (op) => {
        const ctx = await browser.newContext(op)
        await ctx.exposeBinding('__anuVista', () => { vistas++ })
        await ctx.addInitScript(() => { new MutationObserver(() => { if (document.querySelector('[data-anu="pausa"]')) window.__anuVista() }).observe(document, { childList: true, subtree: true }) })
        return ctx
      } }
      const g = await runTutGuiada(vigia, { base: `${base}/?anu=cada:1&de=anu` })
      anota('guiada', g.verde === true && vistas === 0, { verde: g.verde, capas: vistas, fallos: g.fallos })
    }
  } finally { pausaReal(false); escalaReal(false) }

  const PUERTAS = control ? [control.puerta] : ['siete', 'aparece', 'omitir', 'tope', 'pieza', 'mesa', 'premium', 'guiada', 'oscuras', 'evento', 'bandera']
  const veredictos = Object.fromEntries(PUERTAS.map((k) => [`anu.${k}`, (puertas[k]?.length ?? 0) > 0 && puertas[k].every((x) => x.ok)]))
  veredictos.consola = errores.length === 0
  // Un control que no llegó a cambiar el código no prueba nada.
  if (control) veredictos['control servido'] = cambios.length > 0
  for (const [k, v] of Object.entries(veredictos)) console.log(`  ${k} · ${v ? 'VERDE' : 'ROJO'}${puertas[k.slice(4)] ? ` · ${puertas[k.slice(4)].filter((x) => x.ok).length}/${puertas[k.slice(4)].length}` : ''}`)
  return {
    verde: Object.values(veredictos).every(Boolean),
    veredictos,
    control: nombreControl || null,
    fallos: Object.fromEntries(Object.entries(puertas).map(([k, v]) => [k, v.filter((x) => !x.ok)]).filter(([, v]) => v.length)),
    puertas,
    notas,
    errores,
    capturas: OUT,
    segundos: Math.round((Date.now() - t0) / 100) / 10,
  }
}
