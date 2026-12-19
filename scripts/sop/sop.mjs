// ── SOP-1 · el modo `sop` de diagDSK: el ticket de soporte desde Mia, y Mia con el video ──
// Rector: AJILEI_SOP-1_Tanda_v1.0.md §3.5. Vive en su módulo, como `lle` y `anu`; diagDSK solo lo
// llama y lee su veredicto por `verde`.
//
// DOS SERVIDORES. Casi todo, contra el BUNDLE REAL (4173) con la sesión simulada de `contextoCap`
// y la función `mia` imitada (`nucleo.respuestaMia`): cada contexto trae su mando `mia`, que dice
// cómo acaba el ticket y guarda las peticiones tal como salieron de la app. Contra 5173 con el
// bypass van el video entero (en el bundle dura 40 s; allí, 3) y los controles rojos, que cambian
// el código servido.
//
// LAS PUERTAS (una sin medir es roja):
//   sop.normal    una respuesta normal no trae ni botón ni privacidad
//   sop.boton     la de soporte los trae: el botón a 44 o más de alto y tocable entero, la
//                 privacidad con su texto, y ninguno de los otros estados a la vista
//   sop.envio     un toque, una petición: con la pantalla donde se PREGUNTÓ (no donde se toca), el
//                 mensaje y la versión, y nada más (ni historial); el servidor la daría por buena.
//                 Pasa por «Enviando…» a «Listo», no se repite, sobrevive a cerrar la ventana, y
//                 el repetido también es «Listo». El cliente no escribe ningún evento de soporte,
//                 y la siguiente pregunta lleva el turno de Mia señalado
//   sop.error     si el servidor dice que no: su texto con el correo, sin botón y sin reintento
//   sop.caja      botón, enviando, listo y error ocupan lo mismo (Δ = 0 en todas las cajas de la
//                 ventana y en el desplazamiento) en los cinco tamaños; nada se corta a lo ancho; la
//                 privacidad se ve antes de enviar y después deja su hueco
//   sop.video     con el video abierto, desde el toque hasta que termina la celebración, Mia no
//                 está en ningún cuadro; al cerrarlo vuelve naciendo, o, si su ventana estaba
//                 abierta, con la ventana y la conversación
//   sop.tiempos   la burbuja espera 1,4 s y nace en 0,65: las variables, la animación que corre y
//                 los relojes de `Mia.jsx`, que las leen
//   sop.media     al achicar la ventana con la barrita, el bloque de soporte queda a la vista
//   consola       sin errores y sin ninguna clave de texto suelta (⟦…⟧)
//
// LOS CONTROLES ROJOS: SOP_CONTROL=
//   boton-siempre   el `miaCanal.js` servido en 5173 ofrece soporte en toda respuesta → sop.normal
//   mia-con-video   el `Mia.jsx` servido no mira el video                             → sop.video
//   ancla-suelta    el `Mia.jsx` servido lee el desplazamiento de la barrita como si
//                   fuera del jugador                                                 → sop.media
// Con un control solo corre la celda de su puerta. Capturas en `capturas-dsk/sop/`.
//
// ANI-1 · ES LA VARA DE MIA: también corre las celdas `mia.anim.*` (las dos animaciones de Mia
// (su invariante se numera en ANI-1 · cierre)), que viven en `scripts/sop/anim.mjs` con su
// control `MIA_CONTROL`. Con un control de los dos, solo corre el suyo.

import { mkdirSync, readFileSync } from 'node:fs'
import process from 'node:process'
import { PREGUNTA_SOPORTE, TEXTO_MIA_NORMAL, TEXTO_MIA_SOPORTE, crearBanco } from '../arnes/nucleo.mjs'
import { contextoCap } from '../cap/capMesa.mjs'
import { validarTicket } from '../../supabase/functions/mia/nucleo.js'
import { TEXTOS_MIA_ES } from '../../src/config/textos.mia.es.js'
import { CORREO_SOPORTE } from '../../src/config/soporte.js'
import { runAnim } from './anim.mjs'

const OUT = 'capturas-dsk/sop'
const VP = {
  '1920x1080': { w: 1920, h: 1080, dpr: 1, movil: false },
  '390x844': { w: 390, h: 844, dpr: 2, movil: true },
  '360x640': { w: 360, h: 640, dpr: 1, movil: true },
  '640x360': { w: 640, h: 360, dpr: 2, movil: true },
}
const PREGUNTA_NORMAL = '¿Cómo se juega?'
const VERSION_APP = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')).version
const T = (clave) => TEXTOS_MIA_ES[clave].replace('{correo}', CORREO_SOPORTE)
const A_LA_VEZ = 3
const TOL = 0.5
const PIEZA = 44
const ENVIO_MS = 900                     // lo que tarda el ticket en contestar: da tiempo a medir «Enviando…»
const ESPERA_MS = 1400
const NACER_MS = 650
const VIDEO_DEV = 'apu=saldo:2500,video:3000'
const RUIDO = /Failed to load resource/
const PUERTAS = ['normal', 'boton', 'envio', 'error', 'caja', 'video', 'tiempos', 'media']

const CONTROLES = {
  'boton-siempre': { puerta: 'normal', archivo: '**/src/lib/miaCanal.js*', de: 'r.soporte ? {', a: 'true ? {' },
  'mia-con-video': { puerta: 'video', archivo: '**/src/components/Mia.jsx*', de: 'ocultaApp || conVideoAbierto', a: 'ocultaApp' },
  'ancla-suelta': { puerta: 'media', archivo: '**/src/components/Mia.jsx*', de: '"miaSuave" in ventana.current.dataset', a: 'false' },
}

// ── En la página ────────────────────────────────────────────────────────────
// Cada cuadro desde que nace: si hay Mia y en qué fase del ciclo, si su ventana está, y qué hay
// del video. Solo se guarda lo que cambia, con su hora.
const MUESTREO = () => {
  window.__sop = []
  let previa = ''
  const paso = () => {
    const capa = document.querySelector('.mia-capa')
    const e = {
      mia: capa ? capa.dataset.miaEstado : null,
      primera: !!capa && 'miaPrimera' in capa.dataset,
      ventana: !!document.querySelector('.mia-ventana'),
      video: document.querySelector('[data-accion="video"]')?.dataset.fase ?? (document.querySelector('[data-accion="video-celebracion"]') ? 'celebracion' : null),
    }
    const k = JSON.stringify(e)
    if (k !== previa && window.__sop.length < 4000) { previa = k; window.__sop.push({ t: Math.round(performance.now()), ...e }) }
    requestAnimationFrame(paso)
  }
  requestAnimationFrame(paso)
}
// El último bloque de soporte: qué se ve, dónde, y si el botón recibe el toque.
const BLOQUE = () => {
  const todos = [...document.querySelectorAll('.mia-sop')]
  const b = todos.at(-1)
  if (!b) return { cuantos: 0, botones: document.querySelectorAll('[data-accion="mia-soporte"]').length }
  const ve = (el) => getComputedStyle(el).visibility === 'visible'
  const caja = (el) => { const r = el.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map((v) => Math.round(v * 100) / 100) }
  const charla = document.querySelector('.mia-charla')
  const btn = b.querySelector('.mia-sop-btn'), priv = b.querySelector('.mia-sop-priv')
  const [x0, y0, x1, y1] = caja(btn)
  const toca = [[x0 + 12, (y0 + y1) / 2], [x1 - 12, (y0 + y1) / 2], [(x0 + x1) / 2, y0 + 2], [(x0 + x1) / 2, y1 - 2]]
    .every(([x, y]) => { const e = document.elementFromPoint(x, y); return !!e && btn.contains(e) })
  return {
    cuantos: todos.length, estado: b.dataset.miaSoporte, estados: todos.map((x) => x.dataset.miaSoporte),
    sueltos: [...b.querySelectorAll('[data-estado]')].filter(ve).map((el) => [el.dataset.estado, el.textContent.trim()]),
    boton: { caja: [x0, y0, x1, y1], toca }, priv: { texto: priv.textContent, ve: ve(priv), caja: caja(priv) },
    bloque: caja(b), charla: caja(charla), alFinal: charla.scrollHeight - charla.scrollTop - charla.clientHeight,
    desborda: charla.scrollHeight - charla.clientHeight,
  }
}
// Las cajas de toda la ventana, a centésima de píxel, y el desplazamiento de la conversación.
const CAJAS = () => {
  const r = (el) => { const b = el.getBoundingClientRect(); return [b.left, b.top, b.width, b.height].map((v) => Math.round(v * 100) / 100) }
  const out = {}
  for (const s of ['.mia-ventana', '.mia-cab', '.mia-charla', '.mia-campo', '.mia-msj', '.mia-sop', '.mia-sop-estados', '.mia-sop-btn', '.mia-sop-priv']) {
    document.querySelectorAll(s).forEach((el, i) => { out[`${s} ${i}`] = r(el) })
  }
  const c = document.querySelector('.mia-charla')
  out.charla = [c.scrollTop, c.scrollHeight, c.scrollWidth - c.clientWidth, 0]
  return out
}
const NACER = () => {
  const capa = document.querySelector('.mia-capa'), cs = getComputedStyle(capa)
  const a = document.querySelector('.mia-burbuja').getAnimations().find((x) => x.animationName === 'mia-nace')
  const t = a?.effect.getTiming()
  return {
    espera: cs.getPropertyValue('--mia-burbuja-espera').trim(), dur: cs.getPropertyValue('--mia-burbuja-dur').trim(),
    primera: 'miaPrimera' in capa.dataset, animacion: t ? { delay: t.delay, duration: t.duration } : null,
  }
}

// ── Lo común ────────────────────────────────────────────────────────────────
const iguales = (a, b) => JSON.stringify(a) === JSON.stringify(b)
function delta(a, b) {
  let max = 0, quien = null
  const claves = new Set([...Object.keys(a ?? {}), ...Object.keys(b ?? {})])
  if (claves.size < 8) return { max: Infinity, quien: 'sin cajas' }
  for (const k of claves) {
    if (!a[k] !== !b[k]) return { max: Infinity, quien: k }
    a[k].forEach((v, i) => { const d = Math.abs(v - b[k][i]); if (d > max) { max = d; quien = k } })
  }
  return { max: Math.round(max * 100) / 100, quien }
}
const pulsar = (page, vp, sel) => (vp.movil ? page.locator(sel).last().tap({ timeout: 8000 }) : page.locator(sel).last().click({ timeout: 8000 }))
const tocarEn = (page, vp, [x, y]) => (vp.movil ? page.touchscreen.tap(x, y) : page.mouse.click(x, y))
const presente = (page, ms = 20000) => page.waitForSelector('.mia-capa[data-mia-estado="presente"]', { state: 'attached', timeout: ms })
const enEstado = (page, estado) => page.waitForFunction((e) => [...document.querySelectorAll('.mia-sop')].at(-1)?.dataset.miaSoporte === e, estado, { timeout: 8000 })
const bloque = (page) => page.evaluate(BLOQUE)
const muestras = (page) => page.evaluate(() => window.__sop ?? [])

async function abrirMia(page, vp) {
  await presente(page)
  await pulsar(page, vp, '[data-accion="mia"]')
  await page.waitForSelector('.mia-ventana:not([data-mia-preparando]):not([data-mia-saliendo])', { timeout: 8000 })
  await page.waitForTimeout(700)           // la entrada (0,55 s)
}
async function cerrarMia(page, vp) {
  await pulsar(page, vp, '[data-accion="mia-cerrar"]')
  await page.waitForSelector('.mia-ventana', { state: 'detached', timeout: 5000 })
}
async function preguntar(page, vp, texto) {
  const habia = await page.locator('.mia-msj--mia:not(.mia-puntitos)').count()
  await page.fill('.mia-texto', texto)
  await pulsar(page, vp, '[data-accion="mia-enviar"]')
  await page.waitForFunction((n) => document.querySelectorAll('.mia-msj--mia:not(.mia-puntitos)').length === n + 1 && !document.querySelector('.mia-puntitos'), habia, { timeout: 8000 })
  await page.waitForTimeout(120)
}
const ultimaDeMia = (page) => page.locator('.mia-msj--mia').last().textContent()

async function enParalelo(tareas, n) {
  const cola = [...tareas]
  await Promise.all(Array.from({ length: n }, async () => { while (cola.length) await cola.shift()() }))
}

export async function runSop(browser, { base, baseDev }) {
  const t0 = Date.now()
  mkdirSync(OUT, { recursive: true })
  const nombreControl = process.env.SOP_CONTROL || ''
  const control = nombreControl ? CONTROLES[nombreControl] : null
  if (nombreControl && !control) throw new Error(`SOP_CONTROL: «${nombreControl}» (valen ${Object.keys(CONTROLES).join(', ')})`)
  const puertas = {}
  const errores = []
  const cambios = []
  const anota = (p, celda, motivos, detalle = {}) => { (puertas[p] ??= []).push({ celda, ok: motivos.length === 0, motivos, ...detalle }) }
  const junta = () => { const m = []; const f = (ok, que) => { if (!ok) m.push(que) }; f.motivos = m; return f }

  // ── Un contexto de 4173 ───────────────────────────────────────────────────
  async function abrir(tam, mia = {}) {
    const vp = VP[tam]
    const banco = crearBanco({ saldo: 2500 })
    const { ctx, page, errores: deLaPagina } = await contextoCap(browser, vp, base, { billetera: { banco }, mia })
    await ctx.addInitScript(MUESTREO)
    await page.goto(base)
    return { ctx, page, vp, tam, banco, mia, deLaPagina }
  }
  // Un contexto de 5173 con el bypass; con un control, el código que cambia.
  async function abrirDev(tam, sufijo = '') {
    const vp = VP[tam]
    const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, deviceScaleFactor: vp.dpr, isMobile: vp.movil, hasTouch: vp.movil })
    const mia = ctx.__mia = {}
    const deLaPagina = []
    await ctx.addInitScript(MUESTREO)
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
    await page.goto(`${baseDev}/?${sufijo}`)
    return { ctx, page, vp, tam, mia, deLaPagina }
  }
  // Los controles se miden en 5173, con la MISMA celda que en 4173.
  const donde = (tam, mia) => (control ? abrirDev(tam) : abrir(tam, mia))

  // Una celda: lo que abra se cierra, y si se corta, todas sus puertas quedan en rojo.
  const celda = (nombre, susPuertas, fn) => ({ susPuertas, corre: async () => {
    const abiertos = []
    const con = async (promesa) => { const s = await promesa; abiertos.push(s); return s }
    try { await fn(nombre, con) } catch (e) {
      for (const p of susPuertas) anota(p, nombre, [`se cortó: ${String(e?.message ?? e).split('\n').slice(0, 2).join(' · ').slice(0, 260)}`])
      await abiertos.at(-1)?.page.screenshot({ path: `${OUT}/corte_${nombre.replace(/\W+/g, '_')}.png` }).catch(() => {})
    } finally {
      for (const s of abiertos) {
        if (await s.page.evaluate(() => /⟦/.test(document.body.textContent)).catch(() => false)) errores.push(`${nombre}: hay una clave de texto suelta (⟦…⟧)`)
        errores.push(...s.deLaPagina.filter((x) => !RUIDO.test(x)).map((x) => `${nombre} · ${x}`.slice(0, 220)))
        await s.ctx.close().catch(() => {})
      }
    }
  } })

  // ── 1 · Una respuesta normal, y los tiempos del nacimiento ────────────────
  const normal = celda('normal 390x844', ['normal'], async (nombre, con) => {
    const e = junta()
    const { page, vp, mia } = await con(donde('390x844'))
    await abrirMia(page, vp)
    await preguntar(page, vp, PREGUNTA_NORMAL)
    const b = await bloque(page)
    const dijo = await ultimaDeMia(page)
    e(dijo.includes(TEXTO_MIA_NORMAL), `no contestó la imitada: «${dijo}»`)
    e(b.cuantos === 0 && b.botones === 0, `la respuesta normal trae ${b.cuantos} bloque(s) de soporte`)
    e(!(await page.locator('.mia-charla').textContent()).includes(T('mia.sop.privacidad')), 'la respuesta normal trae la línea de privacidad')
    const pedido = mia.peticiones?.[0]
    e(iguales(Object.keys(pedido ?? {}).sort(), ['historial', 'mensaje', 'primera']), `la pregunta salió con ${Object.keys(pedido ?? {})}`)
    await page.screenshot({ path: `${OUT}/normal_390x844.png` })
    anota('normal', nombre, e.motivos)
  })
  const tiempos = celda('tiempos 390x844', ['tiempos'], async (nombre, con) => {
    const e = junta()
    const { page } = await con(abrir('390x844'))
    await page.waitForSelector('.mia-capa[data-mia-estado="naciendo"]', { state: 'attached', timeout: 20000 })
    const n = await page.evaluate(NACER)
    await presente(page)
    const m = await muestras(page)
    const i = m.findIndex((x) => x.mia === 'naciendo'), k = m.findIndex((x) => x.mia === 'presente')
    const ms = i >= 0 && k > i ? m[k].t - m[i].t : null
    e(parseFloat(n.espera) * 1000 === ESPERA_MS && parseFloat(n.dur) * 1000 === NACER_MS, `las variables: ${n.espera} y ${n.dur}`)
    e(n.primera, 'la primera de la sesión no lleva la espera')
    e(n.animacion?.delay === ESPERA_MS && n.animacion?.duration === NACER_MS, `la animación: ${JSON.stringify(n.animacion)}`)
    e(ms !== null && Math.abs(ms - (ESPERA_MS + NACER_MS)) <= 200, `de nacer a estar pasaron ${ms} ms`)
    anota('tiempos', nombre, e.motivos, { ...n, ms })
  })

  // ── 2 · Preguntar en la Tienda, tocar en el lobby ─────────────────────────
  const envio = celda('envio 390x844', ['boton', 'envio'], async (nombre, con) => {
    const eB = junta(), eE = junta()
    const s = await con(abrir('390x844', { retrasoMs: ENVIO_MS }))
    const { page, vp, mia, banco } = s
    const tickets = () => mia.peticiones.filter((x) => x?.accion === 'ticket')
    await presente(page)
    await pulsar(page, vp, '.lob-pildora [data-accion="tienda"]')
    await page.waitForSelector('[data-accion="tie-monedas"]', { timeout: 10000 })
    await abrirMia(page, vp)
    await preguntar(page, vp, PREGUNTA_NORMAL)
    await preguntar(page, vp, PREGUNTA_SOPORTE)
    const b = await bloque(page)
    const dijo = await ultimaDeMia(page)
    eB(dijo === TEXTO_MIA_SOPORTE, `la respuesta dice «${dijo}»`)
    eB(b.cuantos === 1 && b.estado === 'boton' && iguales(b.sueltos, [['boton', T('mia.sop.boton')]]), `a la vista: ${JSON.stringify(b.sueltos)}`)
    const [w, h] = [b.boton.caja[2] - b.boton.caja[0], b.boton.caja[3] - b.boton.caja[1]]
    eB(w >= PIEZA && h >= PIEZA && b.boton.toca, `el botón: ${w}×${h}, toca ${b.boton.toca}`)
    eB(b.priv.ve && b.priv.texto === T('mia.sop.privacidad'), `la privacidad: ${JSON.stringify(b.priv)}`)
    await page.screenshot({ path: `${OUT}/boton_390x844.png` })
    anota('boton', nombre, eB.motivos, { boton: [w, h] })
    // Cerrar la ventana y volver al lobby: el botón sigue, y el ticket recuerda la Tienda.
    await cerrarMia(page, vp)
    await pulsar(page, vp, '[data-accion="casa"]')
    await page.waitForSelector('main.lobby', { timeout: 8000 })
    await abrirMia(page, vp)
    const antes = await bloque(page)
    eE(antes.estado === 'boton', `al volver, el bloque está en «${antes.estado}»`)
    eE(tickets().length === 0, 'salió un ticket sin tocar')
    const centro = [(antes.boton.caja[0] + antes.boton.caja[2]) / 2, (antes.boton.caja[1] + antes.boton.caja[3]) / 2]
    await pulsar(page, vp, '[data-accion="mia-soporte"]')
    await enEstado(page, 'enviando')
    const enviando = await bloque(page)
    eE(iguales(enviando.sueltos, [['enviando', T('mia.sop.enviando')]]), `enviando: ${JSON.stringify(enviando.sueltos)}`)
    await tocarEn(page, vp, centro)
    await enEstado(page, 'listo')
    const listo = await bloque(page)
    eE(iguales(listo.sueltos, [['listo', T('mia.sop.listo')]]), `al acabar: ${JSON.stringify(listo.sueltos)}`)
    eE(!listo.priv.ve && iguales(listo.priv.caja, antes.priv.caja), 'la privacidad sigue a la vista, o su hueco cambió')
    await page.screenshot({ path: `${OUT}/listo_390x844.png` })
    await tocarEn(page, vp, centro)
    await cerrarMia(page, vp)
    await abrirMia(page, vp)
    eE((await bloque(page)).estado === 'listo', 'al cerrar y abrir, dejó de decir «Listo»')
    await page.waitForTimeout(ENVIO_MS)
    // La petición, tal como salió.
    const pedido = tickets()[0]
    const v = validarTicket(pedido)
    eE(tickets().length === 1, `salieron ${tickets().length} tickets`)
    eE(iguales(Object.keys(pedido ?? {}).sort(), ['accion', 'mensaje', 'pantalla', 'respuesta', 'version']), `viajó: ${Object.keys(pedido ?? {})}`)
    eE(v.ok && v.version !== null, `el servidor no lo daría por bueno: ${JSON.stringify(v)}`)
    eE(pedido?.pantalla === 'tienda' && pedido?.mensaje === PREGUNTA_SOPORTE && pedido?.respuesta === 'arnes-0002', `el ticket: ${JSON.stringify(pedido)}`)
    eE(pedido?.version?.startsWith(`${VERSION_APP} · `), `la versión: «${pedido?.version}» (la app es ${VERSION_APP})`)
    // La siguiente pregunta de soporte: el turno de Mia va señalado y trae otro botón.
    mia.ticket = 'repetido'
    await preguntar(page, vp, PREGUNTA_SOPORTE)
    const otra = mia.peticiones.at(-1)
    const turnos = (otra?.historial ?? []).filter((x) => x.de === 'mia')
    eE(iguales(turnos.map((x) => x.soporte ?? false), [false, true]), `el historial: ${JSON.stringify(turnos.map((x) => x.soporte ?? false))}`)
    const dos = await bloque(page)
    eE(iguales(dos.estados, ['listo', 'boton']), `los dos bloques: ${dos.estados}`)
    await pulsar(page, vp, '[data-accion="mia-soporte"]')
    await enEstado(page, 'listo')
    eE(tickets().length === 2 && tickets()[1].pantalla === 'lobby' && tickets()[1].respuesta !== pedido?.respuesta, `el segundo ticket: ${JSON.stringify(tickets()[1])}`)
    const suyos = (banco.eventos ?? []).map((x) => x.tipo).filter((x) => /soporte|ticket/.test(x))
    eE(suyos.length === 0, `el cliente escribió eventos de soporte: ${suyos}`)
    anota('envio', nombre, eE.motivos, { pedido })
  })

  // ── 3 · El servidor dice que no ───────────────────────────────────────────
  const error = celda('error 1920x1080', ['error'], async (nombre, con) => {
    const e = junta()
    const { page, vp, mia } = await con(abrir('1920x1080', { ticket: 'fallo' }))
    await abrirMia(page, vp)
    await preguntar(page, vp, PREGUNTA_SOPORTE)
    const { boton: { caja: c } } = await bloque(page)
    await pulsar(page, vp, '[data-accion="mia-soporte"]')
    await enEstado(page, 'error')
    const b = await bloque(page)
    e(iguales(b.sueltos, [['error', T('mia.sop.error')]]) && b.sueltos[0]?.[1].includes('@'), `dice ${JSON.stringify(b.sueltos)}`)
    e(!b.priv.ve, 'la privacidad sigue a la vista')
    await tocarEn(page, vp, [(c[0] + c[2]) / 2, (c[1] + c[3]) / 2])
    await page.waitForTimeout(800)
    e((await bloque(page)).estado === 'error', 'el error no se quedó')
    e(mia.peticiones.filter((x) => x?.accion === 'ticket').length === 1, `salieron ${mia.peticiones.filter((x) => x?.accion === 'ticket').length} tickets`)
    await page.screenshot({ path: `${OUT}/error_1920x1080.png` })
    anota('error', nombre, e.motivos)
  })

  // ── 4 · Δ = 0 entre los cuatro estados, en los cinco tamaños ──────────────
  const cajas = [['1920x1080'], ['390x844'], ['360x640'], ['360x640', 'media'], ['640x360']].map(([tam, tamano]) => celda(`caja ${tam}${tamano ? ` ${tamano}` : ''}`, ['caja'], async (nombre, con) => {
    const e = junta()
    const { page, vp, mia } = await con(abrir(tam, { retrasoMs: ENVIO_MS }))
    await abrirMia(page, vp)
    const d = {}
    // Dos respuestas en la misma conversación: la primera acaba en «Listo», la segunda en error.
    for (const [final, modo] of [['listo', 'bien'], ['error', 'fallo']]) {
      mia.ticket = modo
      await preguntar(page, vp, PREGUNTA_SOPORTE)
      if (tamano) {                                            // escribir la devuelve a completa
        await pulsar(page, vp, '[data-accion="mia-asa"]')
        await page.waitForSelector(`.mia-ventana[data-mia-tamano="${tamano}"]:not([data-mia-suave])`, { timeout: 5000 })
      }
      await page.locator('[data-accion="mia-soporte"]').last().scrollIntoViewIfNeeded()
      const foto = async () => ({ cajas: await page.evaluate(CAJAS), b: await bloque(page) })
      const boton = await foto()
      e(boton.b.estado === 'boton' && boton.b.priv.ve, `${final}: se partió de «${boton.b.estado}»`)
      e(boton.cajas.charla[2] <= 0, `${final}: la conversación desborda ${boton.cajas.charla[2]} px a lo ancho`)
      await pulsar(page, vp, '[data-accion="mia-soporte"]')
      await enEstado(page, 'enviando')
      const enviando = await foto()
      e(enviando.b.estado === 'enviando' && enviando.b.priv.ve, `no se midió «Enviando…» (${enviando.b.estado})`)
      await enEstado(page, final)
      await page.waitForTimeout(150)
      const fin = await foto()
      e(fin.b.estado === final && !fin.b.priv.ve, `no se midió «${final}» (${fin.b.estado})`)
      d[`enviando→${final}`] = delta(boton.cajas, enviando.cajas)
      d[final] = delta(boton.cajas, fin.cajas)
      await page.screenshot({ path: `${OUT}/caja_${tam}${tamano ? `_${tamano}` : ''}_${final}.png` })
    }
    for (const [k, v] of Object.entries(d)) e(v.max === 0, `${k}: se mueve ${JSON.stringify(v)}`)
    anota('caja', nombre, e.motivos, { deltas: d })
  }))

  // ── 5 · La barrita no esconde el bloque ───────────────────────────────────
  const media = celda('media 360x640', ['media'], async (nombre, con) => {
    const e = junta()
    const { page, vp } = await con(donde('360x640'))
    await abrirMia(page, vp)
    await preguntar(page, vp, PREGUNTA_NORMAL)
    await preguntar(page, vp, PREGUNTA_SOPORTE)
    await pulsar(page, vp, '[data-accion="mia-asa"]')
    await page.waitForSelector('.mia-ventana[data-mia-tamano="media"]:not([data-mia-suave])', { timeout: 5000 })
    await page.waitForTimeout(200)
    const b = await bloque(page)
    e(b.desborda > 40, `la conversación cabe entera (${b.desborda} px de más): no se midió`)
    e(b.alFinal <= 1, `quedó a ${b.alFinal} px del final`)
    e(b.bloque[1] >= b.charla[1] - TOL && b.bloque[3] <= b.charla[3] + TOL && b.boton.toca, `el bloque ${b.bloque} no se ve entero en ${b.charla}`)
    await page.screenshot({ path: `${OUT}/media_360x640.png` })
    anota('media', nombre, e.motivos, { desborda: b.desborda, alFinal: b.alFinal })
  })

  // ── 6 · Mia y el video ────────────────────────────────────────────────────
  async function pedirVideo(page, vp) {
    await pulsar(page, vp, '.lob-pildora [data-accion="tienda"]')
    await page.waitForFunction(() => /\d/.test(document.querySelector('[data-accion="tie-monedas"] [data-accion="video-quedan"]')?.textContent ?? ''), null, { timeout: 10000 })
  }
  // Ni un cuadro con el video y Mia a la vez, y cómo es el primero en que Mia vuelve.
  function juzgaVideo(m, e, { conCelebracion }) {
    const i = m.findIndex((x) => x.video !== null), k = m.findLastIndex((x) => x.video !== null)
    e(i > 0 && m.slice(0, i).some((x) => x.mia === 'presente'), 'antes del video Mia no estaba: no se midió')
    e(!conCelebracion || m.some((x) => x.video === 'celebracion'), 'no hubo celebración: no se midió')
    const juntos = m.slice(i, k + 1).filter((x) => x.mia !== null)
    e(juntos.length === 0, `Mia estaba con el video (${[...new Set(juntos.map((x) => x.video))]})`)
    return m.slice(k + 1).find((x) => x.mia !== null) ?? null
  }
  const videoCerrado = celda('video cerrado 390x844', ['video'], async (nombre, con) => {
    const e = junta()
    const { page, vp } = await con(abrir('390x844'))
    await presente(page)
    await pedirVideo(page, vp)
    await pulsar(page, vp, '[data-accion="tie-monedas"] [data-accion="video-pedir"]')
    await page.waitForSelector('[data-accion="video"][data-fase="corriendo"]', { timeout: 10000 })
    await page.waitForTimeout(1500)
    await page.screenshot({ path: `${OUT}/video_390x844.png` })
    await pulsar(page, vp, '[data-accion="video-cerrar"]')
    await pulsar(page, vp, '[data-accion="video-confirma"] [data-accion="video-salir"]')
    await page.waitForSelector('[data-accion="video"]', { state: 'detached', timeout: 5000 })
    await presente(page, 8000)
    const vuelve = juzgaVideo(await muestras(page), e, { conCelebracion: false })
    e(vuelve?.mia === 'naciendo' && !vuelve.primera, `Mia volvió ${JSON.stringify(vuelve)}`)
    anota('video', nombre, e.motivos, { vuelve })
  })
  const videoEntero = celda('video entero 5173 · 360x640', ['video'], async (nombre, con) => {
    const e = junta()
    const { page, vp } = await con(abrirDev('360x640', VIDEO_DEV))
    await presente(page, 30000)
    await pedirVideo(page, vp)
    await pulsar(page, vp, '[data-accion="tie-monedas"] [data-accion="video-pedir"]')
    await page.waitForSelector('[data-accion="video-celebracion"]', { timeout: 20000 })
    await page.waitForSelector('[data-accion="video-celebracion"]', { state: 'detached', timeout: 10000 })
    await presente(page, 8000)
    const vuelve = juzgaVideo(await muestras(page), e, { conCelebracion: true })
    e(vuelve?.mia === 'naciendo' && !vuelve.primera, `Mia volvió ${JSON.stringify(vuelve)}`)
    anota('video', nombre, e.motivos, { vuelve })
  })
  const videoVentana = celda('video con la ventana abierta 5173 · 1920x1080', ['video'], async (nombre, con) => {
    const e = junta()
    const { page, vp } = await con(abrirDev('1920x1080', VIDEO_DEV))
    await presente(page, 30000)
    await pedirVideo(page, vp)
    await abrirMia(page, vp)
    for (let i = 0; i < 4; i++) await preguntar(page, vp, PREGUNTA_SOPORTE)
    const antes = await page.evaluate(CAJAS)
    await pulsar(page, vp, '[data-accion="tie-monedas"] [data-accion="video-pedir"]')
    await page.waitForSelector('[data-accion="video-celebracion"]', { timeout: 20000 })
    await page.waitForSelector('[data-accion="video-celebracion"]', { state: 'detached', timeout: 10000 })
    await page.waitForSelector('.mia-ventana:not([data-mia-preparando])', { timeout: 5000 })
    await page.waitForTimeout(700)
    const vuelve = juzgaVideo(await muestras(page), e, { conCelebracion: true })
    e(vuelve?.mia === 'presente' && vuelve.ventana, `Mia volvió ${JSON.stringify(vuelve)}`)
    const d = delta(antes, await page.evaluate(CAJAS))
    e(d.max <= TOL, `la ventana no volvió igual: ${JSON.stringify(d)}`)
    e((await bloque(page)).alFinal <= 1, 'la conversación no volvió al final')
    anota('video', nombre, e.motivos, { vuelve, d })
  })

  // ── La corrida ────────────────────────────────────────────────────────────
  const todas = [envio, ...cajas, normal, tiempos, error, media, videoCerrado, videoEntero, videoVentana]
  const suyas = { 'boton-siempre': [normal], 'mia-con-video': [videoEntero], 'ancla-suelta': [media] }[nombreControl] ?? todas
  // ANI-1 · con `MIA_CONTROL`, solo las celdas de las animaciones; con `SOP_CONTROL`, solo las de aquí.
  const soloAnim = !!process.env.MIA_CONTROL
  const exigidas = soloAnim ? [] : control ? [control.puerta] : PUERTAS
  if (!soloAnim) await enParalelo(suyas.map((c) => c.corre), A_LA_VEZ)
  if (control && !cambios.length) errores.push(`el control «${nombreControl}» no cambió nada: no midió`)

  const resumen = {}
  for (const p of exigidas) {
    const l = puertas[p] ?? []
    resumen[p] = l.length > 0 && l.every((x) => x.ok)
  }
  if (!soloAnim) resumen.consola = errores.length === 0
  const ms = Date.now() - t0
  if (!soloAnim) {
    const verdeSop = Object.values(resumen).every(Boolean)
    console.log(`── SOP${control ? ` · control ${nombreControl}` : ''} · ${verdeSop ? 'VERDE' : 'ROJO'} · ${Object.entries(resumen).map(([k, v]) => `${k} ${v ? '✓' : '✗'}`).join(' · ')} · ${(ms / 1000).toFixed(0)} s`)
    for (const p of exigidas) for (const x of (puertas[p] ?? []).filter((c) => !c.ok)) console.log(`    ✗ sop.${p} · ${x.celda}: ${x.motivos.join(' | ')}`)
    for (const x of errores.slice(0, 12)) console.log(`    ✗ consola · ${x}`)
  }
  const anim = control ? null : await runAnim(browser, { baseDev })
  if (anim) {
    Object.assign(resumen, anim.resumen)
    for (const [p, l] of Object.entries(anim.puertas)) puertas[`anim.${p}`] = l
  }
  const verde = Object.values(resumen).every(Boolean)
  return { verde, ms: Date.now() - t0, control: nombreControl || anim?.control || null, resumen, puertas, errores: [...errores, ...(anim?.errores ?? [])] }
}
