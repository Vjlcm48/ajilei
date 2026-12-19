// ── GEN-1 1b+1c · el modo `gen` de diagDSK: el enlace personal y la invitación ──────────
// Rector: AJILEI_GEN-1_Tanda1bc_v1.0.md §3 B.2. Vive en su módulo, como `lle` y `noc`; diagDSK
// solo lo llama y lee su veredicto por `verde`.
//
// DOS SERVIDORES, como `lle`. Casi todo, contra el BUNDLE REAL (4173) con la sesión simulada de
// `contextoCap` y el banco imitado de cada contexto, que contesta las RPC de la migración
// `20261218220000_gen1_invitacion.sql` con su misma forma (`mi_enlace_invitacion`,
// `mis_invitaciones`, `marcar_invitaciones_vistas`, `mi_llegada`, `registrar_evento`). El pago al
// invitador lo hace el disparador de la primera mano: aquí, el mando `pagarInvitador` antes de
// abrir. Contra 5173 con el bypass va el intento de unión (`?gen=unintento`), porque su control
// cambia el código servido.
//
// LAS PUERTAS (una sin medir es roja):
//   gen.enlace       la fila (o, en A′, el acceso de la cabecera) abre «Tu enlace»: la URL es
//                    `https://ajilei.io/?inv=<código>` y no lleva el correo ni el nombre; el código
//                    se pide al ABRIR, nunca al entrar al lobby; «n de 20» y «Ya juegan» son los
//                    del servidor; Escape cierra y el foco vuelve a quien abrió
//   gen.compartir    «Invitar por WhatsApp»: con `navigator.share`, la hoja del sistema con el
//                    texto A y el enlace; sin él, `wa.me` con el mensaje bien codificado; cerrar la
//                    hoja sin elegir no cuenta. Cada salida, un `invitacion_enviada { via }` exacto.
//                    «Copiar enlace» copia la URL, dice «Enlace copiado» y deja `{ via: 'copiar' }`;
//                    una copia que falla, ni lo dice ni se mide
//   gen.primer-toque una visita `directo` y después el enlace `?inv=`: el origen sigue siendo el
//                    primero, `datos.inv` se escribe, y el Bautizo lo manda en `origen_datos`
//   gen.unintento    (5173) la unión por enlace sale UNA vez: falla por saldo, «+» → tienda →
//                    «Volver», y la sala vuelve con el código escrito sin pedirla otra vez;
//                    «Entrar» la pide
//   gen.llegada      el Bautizo de un invitado que entró por `?inv=`: 0 → 2.500 → 3.500 con «+1.000
//                    HC de test1976», y ni en esa visita ni al recargar se le dice que la invitación
//                    no suma (el `?inv=` sale de la barra), tampoco si La llegada fue en las salas y
//                    pisa el lobby después; y con la marca, saldo 3.500 y SIN bono en el libro, no sale
//   gen.aviso        los amigos que ya jugaron: UN aviso con uno («+1.000 HC · Carmen ya jugó su
//                    primera mano», 5.000 → 6.000) y con ocho («+8.000 HC · 8 amigos…», 5.000 →
//                    13.000 de una vez); al terminar se marcan vistos y al volver a entrar no se
//                    repite; si la marca falla, tampoco en la misma sesión. El `?inv=` propio dice
//                    «Ese enlace es el tuyo»; el de otro con una cuenta que ya existía, también si
//                    entró invitada, «Esta cuenta ya cobró…»; si el libro no contesta, nada. O1: ni
//                    la fila ni el aviso mueven una caja del lobby
//   gen.google       la Portada sin sesión (la tarjeta del escritorio y la hoja del teléfono): tocar
//                    «Entrar con Google» enseña el toast con el texto de Victor, encima del botón y
//                    sin mover la tarjeta (O1); al cerrarse, el foco va al campo del correo. Ninguna
//                    petición a un proveedor, ninguna ventana y la misma dirección
//   consola         sin errores y sin ninguna clave de texto suelta (⟦…⟧)
//
// LOS CONTROLES ROJOS: GEN_CONTROL=
//   enlace-correo  el servidor contesta el correo como código                  → gen.enlace en rojo
//   primer-toque   el aparato no deja reescribir `ajilei.origen` tras la primera visita (la regla
//                  vieja del primer toque)                                     → gen.primer-toque en rojo
//   se-repite      el `App.jsx` servido en 5173 no apaga el intento automático → gen.unintento en rojo
//   sin-premio     la regla vieja: el bono se adivina por el saldo (2.500 + el premio = 3.500), y
//                  La llegada sale con `bono = false` en el libro               → gen.llegada en rojo
//   sin-foco       el campo del correo no acepta el foco que le da el código   → gen.google en rojo
// Con un control solo corre la celda de su puerta. Capturas en `capturas-dsk/gen/`.
// El flujo de Google encendido (`GOOGLE_ACTIVO = true`) queda para la 1a.

import { mkdirSync } from 'node:fs'
import process from 'node:process'
import { GUIA_VISTA } from '../arnes/comun.mjs'
import { crearBanco } from '../arnes/nucleo.mjs'
import { contextoCap, PERFIL_CAP } from '../cap/capMesa.mjs'

const OUT = 'capturas-dsk/gen'
const VP = {
  '1920x1080': { w: 1920, h: 1080, dpr: 1, movil: false },
  '1024x768': { w: 1024, h: 768, dpr: 1, movil: false },
  '390x844': { w: 390, h: 844, dpr: 2, movil: true },
  '360x640': { w: 360, h: 640, dpr: 1, movil: true },
}
const CODIGO = 'K7Q2M9'
const OTRO = 'M4X8P2'
const SALA = 'AJ-7K2M'                                // un enlace de mesa que el aparato guardaba
const URL_INV = `https://ajilei.io/?inv=${CODIGO}`
const CORREO = 'cap@example.invalid'                  // el de la sesión de `contextoCap`
const MENSAJE = `¿Echamos un Ajilei? Entra con mi enlace y empiezas con 3.500 HC en vez de 2.500: ${URL_INV}`
const BONO = 2500
const A_LA_VEZ = 3
const RUIDO = /Failed to load resource/
const PUERTAS = ['enlace', 'compartir', 'primer-toque', 'unintento', 'llegada', 'aviso', 'google']
const TOAST_GOOGLE = 'Entrar con Google llega pronto. Por ahora, entra con tu correo'
const YA_COBRO = 'Esta cuenta ya cobró su bienvenida: la invitación no suma'
const OCHO = ['Rafael', 'Mariela', 'Yusmary', 'Kervin', 'Daniela', 'Gustavo', 'Oriana', 'Wilmer']

const CONTROLES = {
  'enlace-correo': { puerta: 'enlace' },
  'primer-toque': { puerta: 'primer-toque' },
  'se-repite': { puerta: 'unintento', archivo: '**/src/App.jsx*', de: '() => setIntentarInvitacion(false), [])', a: '() => {}, [])' },
  'sin-premio': { puerta: 'llegada' },
  'sin-foco': { puerta: 'google' },
}

// ── En la página ────────────────────────────────────────────────────────────
// Cada cuadro desde que nace: el aviso de saldo, la píldora, el toast del lobby y La llegada.
const MUESTREO = () => {
  window.__gen = []
  let previa = ''
  const paso = () => {
    const toast = document.querySelector('.lob-toast.is-on')
    const e = {
      aviso: document.querySelector('.avs')?.textContent.trim() ?? null,
      pildora: document.querySelector('.lob-pildora .bd-num')?.textContent?.trim() ?? null,
      toast: toast ? toast.textContent.trim() : null,
      capa: document.querySelector('.lle-raiz')?.dataset.fase ?? null,
    }
    const k = JSON.stringify(e)
    if (k !== previa && window.__gen.length < 4000) { previa = k; window.__gen.push({ t: Math.round(performance.now()), ...e }) }
    requestAnimationFrame(paso)
  }
  requestAnimationFrame(paso)
}
const CAJAS = () => {
  const r = (el) => { const b = el.getBoundingClientRect(); return [b.left, b.top, b.width, b.height].map((v) => Math.round(v * 100) / 100) }
  const out = {}
  for (const s of ['main.lobby', '.lob-top', '.lob-pildora', '.cst-ficha', '.lob-centro', '.lob-marca', '.lob-accion', '.lob-cta-ia', '.lob-cta-jugadores', '.lob-nav', '.noc-franja']) {
    const el = document.querySelector(s); out[s] = el ? r(el) : null
  }
  // La ranura de la Noche es absoluta y acoge la fila (`invitar.css` V2 a): crece hacia abajo,
  // sin empujar el flujo. Se mide su origen y su ancho; su alto es el de lo que lleva dentro.
  const ranura = document.querySelector('.noc-ranura')
  out['.noc-ranura (origen y ancho)'] = ranura ? r(ranura).slice(0, 3) : null
  document.querySelectorAll('.lob-top button:not(.gen-cab), .lob-nav button').forEach((b, i) => { out[`boton ${i}`] = r(b) })
  out.scroll = [document.documentElement.scrollWidth, document.documentElement.scrollHeight]
  return out
}
const CON_Y_SIN = ({ sel, cajas }) => {
  const medir = (0, eval)(`(${cajas})`)
  const con = medir()
  const piezas = [...document.querySelectorAll(sel)]
  const previos = piezas.map((p) => p.style.display)
  piezas.forEach((p) => { p.style.display = 'none' })
  const sin = medir()
  piezas.forEach((p, i) => { p.style.display = previos[i] })
  return { con, sin, piezas: piezas.length }
}
// La salida de compartir, imitada: `share` (o su falta), `open` y el portapapeles.
const COMPARTIR = ({ share }) => {
  window.__salidas = []
  if (share === 'ok') navigator.share = async (d) => { window.__salidas.push(['share', d.text]) }
  else if (share === 'abort') navigator.share = async () => { window.__salidas.push(['abort']); throw Object.assign(new Error('x'), { name: 'AbortError' }) }
  else Object.defineProperty(Navigator.prototype, 'share', { value: undefined, configurable: true })
  window.open = (u) => { window.__salidas.push(['open', u]); return null }
  Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => { window.__salidas.push(['copia', t]) } }, configurable: true })
}
// GEN_CONTROL=primer-toque: la regla vieja, el primer toque no se reescribe.
const SIN_REESCRIBIR = () => {
  const poner = Storage.prototype.setItem
  Storage.prototype.setItem = function (k, v) {
    if (k === 'ajilei.origen' && this.getItem(k) !== null) { sessionStorage.setItem('gen.noReescribo', '1'); return undefined }
    return poner.call(this, k, v)
  }
}
// Sin sesión, la Portada: se quita la que `contextoCap` acaba de sembrar (los guiones van en orden).
const SIN_SESION = () => { for (const k of Object.keys(localStorage)) if (k.startsWith('sb-')) localStorage.removeItem(k) }
// GEN_CONTROL=sin-foco: el `focus()` del código al correo se pierde; el toque del jugador, no.
const SIN_FOCO = () => {
  const enfocar = HTMLElement.prototype.focus
  HTMLElement.prototype.focus = function (...a) {
    if (this.id === 'entrada-correo') { window.__genSinFoco = true; return undefined }
    return enfocar.apply(this, a)
  }
}
const TARJETA = () => {
  const r = (s) => { const b = document.querySelector(s)?.getBoundingClientRect(); return b ? [b.left, b.top, b.width, b.height].map((v) => Math.round(v * 100) / 100) : null }
  return { tarjeta: r('.pue-tarjeta'), cuerpo: r('.entrada-cuerpo'), correo: r('#entrada-correo'), enviar: r('.pue-tarjeta .puerta-btn'), google: r('.puerta-google') }
}

// ── Lo común ────────────────────────────────────────────────────────────────
const cifra = (s) => (/\d/.test(s ?? '') ? Number(s.replace(/\D/g, '')) : null)
const iguales = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const muestras = (page) => page.evaluate(() => window.__gen ?? [])
const pulsar = (page, vp, sel) => (vp.movil ? page.locator(sel).first().tap({ timeout: 8000 }) : page.locator(sel).first().click({ timeout: 8000 }))
const lobbyListo = (page) => page.waitForSelector('main.lobby [data-accion="constancia"]:not(.cst-oculta)', { timeout: 20000 })
const haySi = (page, sel, ms) => page.waitForSelector(sel, { state: 'visible', timeout: ms }).then(() => true, () => false)
const fase = (page, f, ms = 12000) => page.waitForSelector(`.lle-raiz[data-fase="${f}"]`, { timeout: ms })
const eventos = (banco) => (banco?.eventos ?? []).filter((e) => e.tipo === 'invitacion_enviada').map((e) => JSON.stringify(e.datos))
function delta(a, b) {
  let max = 0, quien = null
  const claves = new Set([...Object.keys(a ?? {}), ...Object.keys(b ?? {})])
  if (claves.size < 5) return { max: Infinity, quien: 'sin cajas' }
  for (const k of claves) {
    if (!a[k] !== !b[k]) return { max: Infinity, quien: k }
    a[k]?.forEach((v, i) => { const d = Math.abs(v - b[k][i]); if (d > max) { max = d; quien = k } })
  }
  return { max: Math.round(max * 100) / 100, quien }
}
/** Lo que se ve de la llamada a invitar: la fila o, en A′, el acceso de la cabecera. */
const llamadaVisible = (page) => page.evaluate(() => {
  const b = [...document.querySelectorAll('[data-accion="invitar"]')].find((x) => {
    const r = x.getBoundingClientRect(); const s = getComputedStyle(x)
    return r.width > 0 && r.height > 0 && s.visibility === 'visible' && s.display !== 'none'
  })
  return b ? (b.classList.contains('gen-cab') ? '.gen-cab' : '.gen-fila') : null
})

async function enParalelo(tareas, n) {
  const cola = [...tareas]
  await Promise.all(Array.from({ length: n }, async () => { while (cola.length) await cola.shift()() }))
}

export async function runGen(browser, { base, baseDev }) {
  const t0 = Date.now()
  mkdirSync(OUT, { recursive: true })
  const nombreControl = process.env.GEN_CONTROL || ''
  const control = nombreControl ? CONTROLES[nombreControl] : null
  if (nombreControl && !control) throw new Error(`GEN_CONTROL: «${nombreControl}» (valen ${Object.keys(CONTROLES).join(', ')})`)
  const puertas = {}
  const errores = []
  const cambios = []
  const anota = (p, celda, motivos, detalle = {}) => { (puertas[p] ??= []).push({ celda, ok: motivos.length === 0, motivos, ...detalle }) }
  const junta = () => { const m = []; const f = (ok, que) => { if (!ok) m.push(que) }; f.motivos = m; return f }

  // ── Un contexto de 4173 ───────────────────────────────────────────────────
  async function abrir(tam, { saldo = 5000, gen = {}, llegada = null, sinPerfil = false, ruta = '/', share = null, errores: errRpc = null, marca = false, sinSesion = false, sala = null } = {}) {
    const vp = VP[tam]
    const banco = crearBanco({ saldo, usuario: PERFIL_CAP.username, gen: { codigo: CODIGO, ...gen } })
    if (llegada) banco.fijarLlegada(llegada)
    const cuenta = sinPerfil ? { perfilVacio: true, perfilRetrasoMs: 400 } : null
    const billetera = { banco, ...(errRpc ? { errores: errRpc } : {}) }
    const perfil = { ...PERFIL_CAP }
    const { ctx, page, errores: deLaPagina } = await contextoCap(browser, vp, base, { billetera, perfil, cuenta })
    await ctx.addInitScript(GUIA_VISTA)
    if (sinSesion) await ctx.addInitScript(SIN_SESION)
    if (sala) await ctx.addInitScript((c) => { if (!sessionStorage.getItem('gen.sala')) { sessionStorage.setItem('gen.sala', '1'); localStorage.setItem('ajilei.salaPendiente', c) } }, sala)
    if (nombreControl === 'sin-foco') await ctx.addInitScript(SIN_FOCO)
    if (share) await ctx.addInitScript(COMPARTIR, { share })
    if (marca) await ctx.addInitScript((uid) => { if (!sessionStorage.getItem('gen.marca')) { sessionStorage.setItem('gen.marca', '1'); localStorage.setItem('ajilei.llegada', JSON.stringify({ uid, origen: 'invitacion' })) } }, PERFIL_CAP.id)
    if (nombreControl === 'primer-toque') await ctx.addInitScript(SIN_REESCRIBIR)
    await ctx.addInitScript(MUESTREO)
    const rpcs = []
    const alta = { cuerpo: null }
    page.on('request', (r) => {
      const u = new URL(r.url())
      if (u.pathname.startsWith('/rest/v1/rpc/')) rpcs.push(u.pathname.slice('/rest/v1/rpc/'.length))
      if (cuenta && r.method() === 'POST' && u.pathname.startsWith('/rest/v1/profiles')) {
        const d = r.postDataJSON()
        alta.cuerpo = Array.isArray(d) ? d[0] : d
        perfil.username = alta.cuerpo?.username ?? ''
        cuenta.perfilVacio = false
      }
    })
    if (nombreControl === 'enlace-correo') {
      await page.route('**/rest/v1/rpc/mi_enlace_invitacion', (r) => { cambios.push('enlace-correo'); return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ estado: 'ok', codigo: CORREO }) }) })
    }
    await page.goto(new URL(ruta, base).href)
    return { ctx, page, vp, tam, banco, rpcs, alta, cuenta, deLaPagina }
  }
  async function bautizar(s, nombre) {
    await s.page.waitForSelector('#bautizo-nombre', { timeout: 20000 })
    await s.page.locator('#bautizo-nombre').pressSequentially(nombre, { delay: 15 })
    await pulsar(s.page, s.vp, '.bautizo-card button[type="submit"]')
    const fin = Date.now() + 8000
    while (!s.alta.cuerpo && Date.now() < fin) await s.page.waitForTimeout(50)
    return s.alta.cuerpo
  }
  async function abrirDev(tam, sufijo) {
    const vp = VP[tam]
    const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, deviceScaleFactor: vp.dpr, isMobile: vp.movil, hasTouch: vp.movil })
    const deLaPagina = []
    await ctx.addInitScript(GUIA_VISTA)
    if (control?.archivo) {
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
    return { ctx, page, vp, tam, deLaPagina }
  }
  const celda = (nombre, susPuertas, fn) => ({ susPuertas, corre: async () => {
    const abiertos = []
    const con = async (promesa) => { const s = await promesa; abiertos.push(s); return s }
    try { await fn(nombre, con) } catch (e) {
      for (const p of susPuertas) anota(p, nombre, [`se cortó: ${String(e?.message ?? e).split('\n').slice(0, 2).join(' · ').slice(0, 260)}`])
      await abiertos.at(-1)?.page.screenshot({ path: `${OUT}/corte_${nombre.replace(/\W+/g, '_')}.png` }).catch(() => {})
    } finally {
      for (const s of abiertos) {
        if (await s.page.evaluate(() => sessionStorage.getItem('gen.noReescribo') === '1').catch(() => false)) cambios.push('noReescribo')
        if (await s.page.evaluate(() => /⟦/.test(document.body.textContent)).catch(() => false)) errores.push(`${nombre}: hay una clave de texto suelta (⟦…⟧)`)
        errores.push(...s.deLaPagina.filter((x) => !RUIDO.test(x)).map((x) => `${nombre} · ${x}`.slice(0, 220)))
        await s.ctx.close().catch(() => {})
      }
    }
  } })

  // El aviso del `?inv=` ya se decidió (el código salió de la barra) y, de haberlo, se pintó.
  const seGasta = async (s) => {
    await s.page.waitForFunction(() => !/[?&]inv=/.test(location.search), null, { timeout: 10000 })
    await s.page.waitForTimeout(700)
  }
  // Abre «Tu enlace» desde lo que se vea y espera el enlace.
  async function abrirHoja(s) {
    // La llamada llega en su trozo, un momento después del lobby: se la espera, con tope.
    const fin = Date.now() + 10000
    let sel = await llamadaVisible(s.page)
    while (!sel && Date.now() < fin) { await s.page.waitForTimeout(50); sel = await llamadaVisible(s.page) }
    if (!sel) throw new Error('no hay llamada a invitar a la vista')
    await pulsar(s.page, s.vp, `${sel}[data-accion="invitar"]`)
    await s.page.waitForSelector('.gen-hoja.is-on', { timeout: 8000 })
    await s.page.waitForFunction(() => /\?inv=/.test(document.querySelector('.gen-enlace')?.textContent ?? ''), null, { timeout: 8000 }).catch(() => {})
    await s.page.waitForTimeout(400)
    return sel
  }

  // ── 1 · El enlace ─────────────────────────────────────────────────────────
  const enlace = ['390x844', '1920x1080', '1024x768'].map((tam) => celda(`enlace ${tam}`, ['enlace'], async (nombre, con) => {
    const e = junta()
    const s = await con(abrir(tam, { gen: { n: 3, amigos: ['Luis', 'Ana', 'Pedro'] } }))
    await lobbyListo(s.page)
    await s.page.waitForSelector('[data-accion="invitar"]', { state: 'attached', timeout: 10000 })
    await s.page.waitForTimeout(1500)
    e(!s.rpcs.includes('mi_enlace_invitacion'), 'el código se pidió al entrar al lobby, sin abrir la hoja')
    const sel = await abrirHoja(s)
    e(tam !== '1024x768' || sel === '.gen-cab', `en A′ abrió ${sel}, no el acceso de la cabecera`)
    const h = await s.page.evaluate(() => ({
      url: document.querySelector('.gen-enlace')?.textContent.trim(),
      progreso: document.querySelector('.gen-progreso-t')?.textContent.trim(),
      yaJuegan: document.querySelector('.gen-yajuegan')?.textContent.trim(),
    }))
    await s.page.screenshot({ path: `${OUT}/enlace_${tam}.png` })
    e(h.url === URL_INV, `la URL es «${h.url}»`)
    e(!/@|cap@|Jugador_CAP/i.test(h.url ?? ''), `la URL lleva el correo o el nombre: «${h.url}»`)
    e(h.progreso === '3 de 20 amigos', `el progreso: «${h.progreso}»`)
    e(h.yaJuegan === 'Ya juegan: Luis, Ana, Pedro', `«Ya juegan»: «${h.yaJuegan}»`)
    await s.page.keyboard.press('Escape')
    await s.page.waitForSelector('.gen-hoja.is-on', { state: 'detached', timeout: 5000 }).catch(() => {})
    await s.page.waitForTimeout(400)
    const foco = await s.page.evaluate(() => document.activeElement?.dataset?.accion ?? null)
    e(await s.page.$('.gen-hoja.is-on') === null, 'Escape no cerró la hoja')
    e(foco === 'invitar', `el foco volvió a «${foco}»`)
    anota('enlace', nombre, e.motivos, { url: h.url })
  }))

  // ── 2 · Compartir ─────────────────────────────────────────────────────────
  const compartir = [
    ['share', '390x844', 'ok'], ['wa.me', '1920x1080', 'sin'], ['cerrar sin elegir', '390x844', 'abort'],
  ].map(([caso, tam, share]) => celda(`compartir · ${caso} ${tam}`, ['compartir'], async (nombre, con) => {
    const e = junta()
    const s = await con(abrir(tam, { share }))
    await lobbyListo(s.page)
    await abrirHoja(s)
    await pulsar(s.page, s.vp, '[data-accion="gen-wa"]')
    await s.page.waitForTimeout(900)
    const salidas = await s.page.evaluate(() => window.__salidas)
    const ev = eventos(s.banco)
    if (share === 'ok') {
      e(iguales(salidas, [['share', MENSAJE]]), `la hoja del sistema recibió ${JSON.stringify(salidas)}`)
      e(iguales(ev, ['{"via":"share"}']), `eventos: ${JSON.stringify(ev)}`)
    } else if (share === 'sin') {
      e(iguales(salidas, [['open', `https://wa.me/?text=${encodeURIComponent(MENSAJE)}`]]), `se abrió ${JSON.stringify(salidas)}`)
      e(iguales(ev, ['{"via":"wa"}']), `eventos: ${JSON.stringify(ev)}`)
      // «Copiar enlace»: la URL sola, y el aviso dentro de la hoja.
      await pulsar(s.page, s.vp, '[data-accion="gen-copiar"]')
      const copiado = await haySi(s.page, '.gen-copiado.is-on', 3000)
      const tras = await s.page.evaluate(() => window.__salidas)
      e(iguales(tras.at(-1), ['copia', URL_INV]) && copiado, `copiar: ${JSON.stringify(tras.at(-1))}, aviso ${copiado}`)
      // Y se mide, una vez (Victor, STOP-T, D-B5).
      await s.page.waitForTimeout(900)
      const evCopia = eventos(s.banco)
      e(iguales(evCopia, ['{"via":"wa"}', '{"via":"copiar"}']), `tras copiar, eventos: ${JSON.stringify(evCopia)}`)
    } else {
      e(iguales(salidas, [['abort']]), `cerrar sin elegir abrió ${JSON.stringify(salidas)}`)
      e(ev.length === 0, `cerrar sin elegir se midió: ${JSON.stringify(ev)}`)
      // Una copia que falla (sin permiso y sin respaldo) ni dice «Enlace copiado» ni se mide.
      await s.page.evaluate(() => {
        navigator.clipboard.writeText = async () => { window.__salidas.push(['copia-no']); throw new Error('x') }
        document.execCommand = () => false
      })
      await pulsar(s.page, s.vp, '[data-accion="gen-copiar"]')
      await s.page.waitForTimeout(900)
      const trasNo = await s.page.evaluate(() => window.__salidas)
      const evNo = eventos(s.banco)
      e(iguales(trasNo.at(-1), ['copia-no']), `la copia que falla no se pidió: ${JSON.stringify(trasNo.at(-1))}`)
      e(await s.page.$('.gen-copiado.is-on') === null, 'la copia falló y dijo «Enlace copiado»')
      e(evNo.length === 0, `una copia fallida se midió: ${JSON.stringify(evNo)}`)
    }
    anota('compartir', nombre, e.motivos, { salidas, eventos: eventos(s.banco) })
  }))

  // ── 3 · El primer toque ───────────────────────────────────────────────────
  const primerToque = celda('primer toque 390x844', ['primer-toque'], async (nombre, con) => {
    const e = junta()
    const s = await con(abrir('390x844', { sinPerfil: true }))
    await s.page.waitForSelector('#bautizo-nombre', { timeout: 20000 })
    const primera = await s.page.evaluate(() => JSON.parse(localStorage.getItem('ajilei.origen') ?? 'null'))
    await s.page.goto(new URL(`/?inv=${CODIGO.toLowerCase()}`, base).href)
    await s.page.waitForSelector('#bautizo-nombre', { timeout: 20000 })
    const segunda = await s.page.evaluate(() => JSON.parse(localStorage.getItem('ajilei.origen') ?? 'null'))
    const cuerpo = await bautizar(s, 'Recien_Invitado')
    e(primera?.origen === 'directo' && !primera?.datos?.inv, `la primera visita guardó ${JSON.stringify(primera)}`)
    e(segunda?.origen === 'directo' && segunda?.datos?.inv === CODIGO && segunda?.llegada === primera?.llegada, `tras el enlace: ${JSON.stringify(segunda)}`)
    e(cuerpo?.origen === 'directo' && cuerpo?.origen_datos?.inv === CODIGO, `el Bautizo mandó ${JSON.stringify({ origen: cuerpo?.origen, inv: cuerpo?.origen_datos?.inv })}`)
    anota('primer-toque', nombre, e.motivos, { segunda, inv: cuerpo?.origen_datos?.inv ?? null })
  })

  // ── 4 · Un intento por visita (5173) ──────────────────────────────────────
  const unintento = celda('un intento 5173 390x844', ['unintento'], async (nombre, con) => {
    const e = junta()
    const { page, vp } = await con(abrirDev('390x844', 'gen=unintento'))
    await page.waitForSelector('[data-accion="codigo"]', { timeout: 30000 })
    await page.waitForFunction(() => window.__genUnirse === 1, null, { timeout: 10000 }).catch(() => {})
    await page.waitForTimeout(1200)
    const veces = () => page.evaluate(() => window.__genUnirse ?? 0)
    // El campo guarda solo el cuerpo (`SalaOpciones`: el «AJ-» se dibuja fuera).
    const campo = () => page.evaluate(() => document.querySelector('[data-accion="codigo"]')?.value ?? null)
    const alCargar = await campo()
    e(alCargar === 'TEST', `al cargar, el código del enlace no está escrito: «${alCargar}»`)
    e(await veces() === 1, `al cargar, \`unirse_sala\` ×${await veces()}`)
    await pulsar(page, vp, '.lob-pildora [data-accion="tienda"]')
    await page.waitForSelector('[data-accion="codigo"]', { state: 'detached', timeout: 10000 })
    await page.waitForTimeout(600)
    e(await veces() === 1, `en la tienda, \`unirse_sala\` ×${await veces()}`)
    await pulsar(page, vp, '[data-accion="volver"]')
    await page.waitForSelector('[data-accion="codigo"]', { timeout: 10000 })
    await page.waitForTimeout(2000)
    const tras = await veces()
    const escrito = await campo()
    await page.screenshot({ path: `${OUT}/unintento_vuelta.png` })
    e(tras === 1, `al volver de la tienda, \`unirse_sala\` ×${tras}`)
    e(escrito === alCargar, `el código no sigue escrito: «${escrito}» (al cargar, «${alCargar}»)`)
    await pulsar(page, vp, '[data-accion="entrar"]')
    await page.waitForFunction(() => window.__genUnirse === 2, null, { timeout: 6000 }).catch(() => {})
    e(await veces() === 2, `«Entrar» no la volvió a pedir (×${await veces()})`)
    anota('unintento', nombre, e.motivos, { tras, escrito })
  })

  // ── 5 · La llegada del invitado ───────────────────────────────────────────
  const llegada = celda('llegada · invitado 390x844', ['llegada'], async (nombre, con) => {
    const e = junta()
    const s = await con(abrir('390x844', { ruta: `/?inv=${OTRO}`, sinPerfil: true, saldo: BONO + 1000, llegada: { bono: true, invitacion: 1000, invitador: 'test1976' } }))
    await bautizar(s, 'Recien_Invitado')
    await fase(s.page, 'espera', 20000)
    await s.page.waitForTimeout(800)
    await pulsar(s.page, s.vp, '[data-accion="llegada-moneda"]')
    await fase(s.page, 'botones')
    await s.page.waitForFunction(() => (window.__gen ?? []).some((x) => x.aviso?.includes('test1976')), null, { timeout: 12000 }).catch(() => {})
    await s.page.waitForFunction(() => !document.querySelector('.avs'), null, { timeout: 12000 }).catch(() => {})
    await s.page.screenshot({ path: `${OUT}/llegada_390x844.png` })
    const m = await muestras(s.page)
    const i = m.findIndex((x) => x.capa === 'regalo')
    const antes = [...new Set(m.slice(0, i).map((x) => cifra(x.pildora)).filter((v) => v !== null))]
    const cuenta = m.slice(i).map((x) => cifra(x.pildora)).filter((v) => v !== null)
    const avisos = [...new Set(m.map((x) => x.aviso).filter(Boolean))]
    e(i > 0, 'La llegada no llegó al regalo')
    e(iguales(antes, [0]), `antes del toque la píldora enseñó ${JSON.stringify(antes)}`)
    e(cuenta.every((v, k) => k === 0 || v >= cuenta[k - 1]) && cuenta.includes(BONO) && cuenta.at(-1) === BONO + 1000, `la píldora: ${JSON.stringify([...new Set(cuenta)].slice(-6))}`)
    e(avisos.some((a) => a.includes('+2.500 HC de bienvenida.')) && avisos.some((a) => a.includes('+1.000 HC de test1976')), `los avisos: ${JSON.stringify(avisos)}`)
    e(s.banco.libro.length === 0, 'el libro cambió: el cliente acreditó algo')
    // Su propia invitación sumó: ni en esta visita ni al recargar se le dice lo contrario.
    const barra = await s.page.evaluate(() => location.search)
    e(!/inv=/.test(barra), `el ?inv= sigue en la barra: «${barra}»`)
    await s.page.reload()
    await lobbyListo(s.page)
    await s.page.waitForTimeout(2500)
    const toasts = [...new Set([...m, ...await muestras(s.page)].map((x) => x.toast).filter(Boolean))]
    e(toasts.length === 0, `al recién invitado le salió ${JSON.stringify(toasts)}`)
    anota('llegada', nombre, e.motivos, { avisos, ultima: cuenta.at(-1), toasts })
  })
  // El aparato guardaba un enlace de mesa sin usar: tras el Bautizo, las salas y no el lobby. La
  // llegada se cierra allí, y la primera vez que pisa el lobby sigue siendo una cuenta nueva.
  const porLasSalas = celda('llegada · por las salas 390x844', ['llegada'], async (nombre, con) => {
    const e = junta()
    const s = await con(abrir('390x844', { ruta: `/?inv=${OTRO}`, sala: SALA, sinPerfil: true, saldo: BONO + 1000, llegada: { bono: true, invitacion: 1000, invitador: 'test1976' } }))
    await bautizar(s, 'Recien_Invitado')
    await fase(s.page, 'espera', 20000)
    e(await s.page.$('main.lobby') === null, 'tras el Bautizo fue al lobby y no a las salas: no midió el camino')
    await s.page.waitForTimeout(800)
    await pulsar(s.page, s.vp, '[data-accion="llegada-moneda"]')
    await fase(s.page, 'botones')
    await s.page.waitForTimeout(1500)
    await pulsar(s.page, s.vp, '[data-accion="llegada-mesa"]')
    await s.page.waitForSelector('.lle-raiz', { state: 'detached', timeout: 8000 })
    e(/inv=/.test(await s.page.evaluate(() => location.search)), 'el ?inv= se gastó antes de pisar el lobby: no midió')
    await pulsar(s.page, s.vp, '[data-accion="volver"]')
    await lobbyListo(s.page)
    await seGasta(s)
    const toasts = [...new Set((await muestras(s.page)).map((x) => x.toast).filter(Boolean))]
    e(toasts.length === 0, `al recién invitado, al pisar el lobby, le salió ${JSON.stringify(toasts)}`)
    anota('llegada', nombre, e.motivos, { toasts })
  })
  // GEN_CONTROL=sin-premio: la regla vieja, el bono adivinado por el saldo (2.500 + el premio).
  const porSaldo = nombreControl === 'sin-premio'
  if (porSaldo) cambios.push('bono por saldo')
  const sinBono = celda('llegada · sin bono, saldo 3.500', ['llegada'], async (nombre, con) => {
    const e = junta()
    const saldo = BONO + 1000
    const s = await con(abrir('390x844', { saldo, marca: true, llegada: { bono: porSaldo ? saldo === BONO + 1000 : false, invitacion: 1000, invitador: 'test1976' } }))
    await lobbyListo(s.page)
    await s.page.waitForTimeout(2500)
    const m = await muestras(s.page)
    const cifras = [...new Set(m.map((x) => cifra(x.pildora)).filter((v) => v !== null))]
    e(m.every((x) => x.capa === null), 'La llegada salió sin bono en el libro')
    e(iguales(cifras, [BONO + 1000]), `la píldora enseñó ${JSON.stringify(cifras)}`)
    e(await s.page.evaluate(() => localStorage.getItem('ajilei.llegada')) === null, 'la marca sigue en el aparato')
    anota('llegada', nombre, e.motivos, { cifras })
  })

  // ── 6 · El aviso de los amigos y el de la invitación recibida ─────────────
  async function juzgaAviso(s, e, { desde, hasta, texto }) {
    await s.page.waitForSelector('.avs', { timeout: 15000 })
    const durante = await s.page.evaluate(CON_Y_SIN, { sel: '.avs', cajas: CAJAS.toString() })
    await s.page.screenshot({ path: `${OUT}/aviso_${s.tam}_${hasta}.png` })
    await s.page.waitForFunction(() => !document.querySelector('.avs'), null, { timeout: 15000 })
    await s.page.waitForTimeout(600)
    const m = await muestras(s.page)
    const avisos = [...new Set(m.map((x) => x.aviso).filter(Boolean))]
    const apariciones = m.filter((x, k) => x.aviso && !(m[k - 1]?.aviso)).length
    const cuenta = m.map((x) => cifra(x.pildora)).filter((v) => v !== null)
    const dAviso = delta(durante.sin, durante.con)
    e(apariciones === 1 && avisos.length >= 1 && avisos.every((a) => a.includes(texto)), `avisos (${apariciones}): ${JSON.stringify(avisos)}`)
    e(cuenta.includes(desde) && cuenta.at(-1) === hasta && cuenta.slice(cuenta.indexOf(desde)).every((v, k, l) => k === 0 || v >= l[k - 1]), `la píldora: ${JSON.stringify([...new Set(cuenta)].slice(0, 3))}…${cuenta.at(-1)}`)
    e(dAviso.max === 0, `el aviso mueve el lobby: ${JSON.stringify(dAviso)}`)
    return { avisos, apariciones }
  }
  const aviso = [
    ['uno', '390x844', ['Carmen'], { desde: 5000, hasta: 6000, texto: '+1.000 HC · Carmen ya jugó su primera mano' }, '4 de 20 amigos', 'Ya juegan: Carmen, Luis, Ana, Pedro'],
    ['ocho', '1920x1080', OCHO, { desde: 5000, hasta: 13000, texto: '+8.000 HC · 8 amigos ya jugaron su primera mano' }, '11 de 20 amigos', 'Ya juegan: Wilmer, Oriana, Gustavo, Daniela, Kervin…'],
  ].map(([caso, tam, pagos, esperado, progreso, yaJuegan]) => celda(`aviso · ${caso} ${tam}`, ['aviso'], async (nombre, con) => {
    const e = junta()
    const s = await con(abrir(tam, { gen: { n: 3, amigos: ['Luis', 'Ana', 'Pedro'], pagos } }))
    await lobbyListo(s.page)
    const r = await juzgaAviso(s, e, esperado)
    e(s.banco.gen.pendientes.length === 0, `al terminar el aviso no se marcaron vistas (${s.banco.gen.pendientes.length})`)
    // O1 · la llamada a invitar, con y sin ella, en el mismo instante.
    const fila = await s.page.evaluate(CON_Y_SIN, { sel: '.gen-fila, .gen-cab', cajas: CAJAS.toString() })
    const dFila = delta(fila.sin, fila.con)
    e(fila.piezas === 2 && dFila.max === 0, `la llamada a invitar mueve el lobby: ${JSON.stringify(dFila)} (${fila.piezas} piezas)`)
    await abrirHoja(s)
    const h = await s.page.evaluate(() => [document.querySelector('.gen-progreso-t')?.textContent.trim(), document.querySelector('.gen-yajuegan')?.textContent.trim()])
    e(iguales(h, [progreso, yaJuegan]), `la hoja dice ${JSON.stringify(h)}`)
    // Al volver a entrar, no se repite.
    await s.page.reload()
    await lobbyListo(s.page)
    await s.page.waitForTimeout(3500)
    e((await muestras(s.page)).every((x) => !x.aviso), 'al volver a entrar, el aviso se repitió')
    anota('aviso', nombre, e.motivos, r)
  }))
  const marcaFalla = celda('aviso · la marca falla 390x844', ['aviso'], async (nombre, con) => {
    const e = junta()
    const s = await con(abrir('390x844', { gen: { pagos: ['Carmen'] }, errores: { marcar_invitaciones_vistas: 'limite' } }))
    await lobbyListo(s.page)
    await juzgaAviso(s, e, { desde: 5000, hasta: 6000, texto: '+1.000 HC · Carmen ya jugó su primera mano' })
    // Otra entrada al lobby en la MISMA sesión (Rankings y volver): no se repite.
    await pulsar(s.page, s.vp, 'main.lobby [data-accion="rankings"]')
    await s.page.waitForSelector('main.lobby', { state: 'detached', timeout: 10000 })
    await s.page.waitForTimeout(500)
    await pulsar(s.page, s.vp, '[data-accion="volver"]')
    await lobbyListo(s.page)
    await s.page.waitForTimeout(3500)
    const tras = (await muestras(s.page)).filter((x, k, m) => x.aviso && !(m[k - 1]?.aviso)).length
    e(tras === 1, `con la marca caída el aviso salió ${tras} veces en la sesión`)
    anota('aviso', nombre, e.motivos)
  })
  const recibida = [
    ['propio', CODIGO, 'Ese enlace es el tuyo', null],
    ['de otro, cuenta que ya existía', OTRO, YA_COBRO, null],
    ['de otro, cuenta que entró invitada', OTRO, YA_COBRO, { bono: true, invitacion: 1000, invitador: 'test1976' }],
  ].map(([caso, inv, texto, libro]) => celda(`aviso · ?inv= ${caso} 360x640`, ['aviso'], async (nombre, con) => {
    const e = junta()
    const s = await con(abrir('360x640', { ruta: `/?inv=${inv}`, llegada: libro }))
    await lobbyListo(s.page)
    await s.page.waitForFunction(() => (window.__gen ?? []).some((x) => x.toast), null, { timeout: 10000 }).catch(() => {})
    await s.page.waitForTimeout(300)
    const toasts = [...new Set((await muestras(s.page)).map((x) => x.toast).filter(Boolean))]
    await s.page.screenshot({ path: `${OUT}/recibida_${inv}.png` })
    e(iguales(toasts, [texto]), `el toast: ${JSON.stringify(toasts)}`)
    e(s.banco.libro.length === 0, 'el libro cambió')
    anota('aviso', nombre, e.motivos, { toasts })
  }))

  // El libro no contesta (`mi_llegada` falla): de la invitación no se afirma nada.
  const libroCaido = celda('aviso · ?inv= con el libro caído 360x640', ['aviso'], async (nombre, con) => {
    const e = junta()
    const s = await con(abrir('360x640', { ruta: `/?inv=${OTRO}`, errores: { mi_llegada: 'limite' } }))
    await lobbyListo(s.page)
    await seGasta(s)
    e(s.rpcs.includes('mi_llegada'), 'no preguntó al libro: no midió')
    const toasts = [...new Set((await muestras(s.page)).map((x) => x.toast).filter(Boolean))]
    e(toasts.length === 0, `sin libro, le salió ${JSON.stringify(toasts)}`)
    anota('aviso', nombre, e.motivos, { toasts })
  })

  // ── 7 · «Entrar con Google», apagado ──────────────────────────────────────
  const google = ['1920x1080', '390x844'].map((tam) => celda(`google ${tam}`, ['google'], async (nombre, con) => {
    const e = junta()
    const s = await con(abrir(tam, { sinSesion: true }))
    await s.page.waitForSelector('.portada-lienzo', { timeout: 20000 })
    if (s.vp.movil) await pulsar(s.page, s.vp, '.pue-btn-jugar')
    await s.page.waitForSelector('.puerta-google', { state: 'visible', timeout: 8000 })
    await s.page.waitForTimeout(900)                       // la hoja del teléfono termina de subir
    const pedidos = []
    let ventanas = 0
    s.page.on('request', (r) => { if (new URL(r.url()).host !== new URL(base).host) pedidos.push(r.url().slice(0, 120)) })
    s.page.on('popup', () => { ventanas++ })
    const dir = s.page.url()
    const antes = await s.page.evaluate(TARJETA)
    await pulsar(s.page, s.vp, '[data-accion="google"]')
    const salio = await haySi(s.page, '[data-accion="google-pronto"].is-on', 2000)
    await s.page.waitForTimeout(400)
    const ver = () => s.page.evaluate(() => {
      const t = document.querySelector('[data-accion="google-pronto"]')
      const c = t?.getBoundingClientRect(); const b = document.querySelector('.puerta-google')?.getBoundingClientRect()
      return {
        texto: t?.textContent.trim() ?? null, rol: t?.getAttribute('role') ?? null, encendido: t?.classList.contains('is-on') ?? false,
        encima: !!c && !!b && c.left <= b.left + 1 && c.right >= b.right - 1 && c.top <= b.top + 1 && c.bottom >= b.bottom - 1,
        dentro: !!c && c.left >= 0 && c.right <= innerWidth && c.bottom <= innerHeight,
        foco: document.activeElement?.id || document.activeElement?.dataset?.accion || null,
      }
    })
    const durante = await ver()
    const conToast = await s.page.evaluate(TARJETA)
    await s.page.screenshot({ path: `${OUT}/google_${tam}.png` })
    await s.page.waitForSelector('[data-accion="google-pronto"].is-on', { state: 'detached', timeout: 8000 }).catch(() => {})
    await s.page.waitForTimeout(300)
    const despues = await ver()
    const trasToast = await s.page.evaluate(TARJETA)
    if (await s.page.evaluate(() => window.__genSinFoco === true)) cambios.push('sin-foco')
    e(salio && durante.texto === TOAST_GOOGLE && durante.rol === 'status', `el toast: ${JSON.stringify(durante)}`)
    e(durante.encima && durante.dentro, `el toast no tapa el botón o se sale: ${JSON.stringify(durante)}`)
    e(durante.foco !== 'entrada-correo', 'el foco fue al correo antes de cerrarse el toast')
    e(Object.values(antes).every(Boolean) && iguales(antes, conToast) && iguales(antes, trasToast), `la tarjeta se movió: ${JSON.stringify({ antes, conToast, trasToast })}`)
    e(!despues.encendido && despues.texto === '', `el toast no se cerró: ${JSON.stringify(despues)}`)
    e(despues.foco === 'entrada-correo', `al cerrarse, el foco está en «${despues.foco}», no en el correo`)
    e(pedidos.length === 0 && ventanas === 0 && s.page.url() === dir, `salió de la app: ${JSON.stringify({ pedidos, ventanas, url: s.page.url() })}`)
    anota('google', nombre, e.motivos, { foco: despues.foco })
  }))

  // ── La corrida ────────────────────────────────────────────────────────────
  const porPuerta = { enlace, 'primer-toque': [primerToque], unintento: [unintento], llegada: [sinBono], google }
  const todas = [...enlace, ...compartir, primerToque, unintento, llegada, porLasSalas, sinBono, ...aviso, marcaFalla, ...recibida, libroCaido, ...google]
  const suyas = control ? porPuerta[control.puerta] : todas
  const exigidas = control ? [control.puerta] : PUERTAS
  await enParalelo(suyas.map((c) => c.corre), A_LA_VEZ)
  if (control && !cambios.length) errores.push(`el control «${nombreControl}» no cambió nada: no midió`)

  const resumen = {}
  for (const p of exigidas) {
    const l = puertas[p] ?? []
    resumen[p] = l.length > 0 && l.every((x) => x.ok)
  }
  resumen.consola = errores.length === 0
  const verde = Object.values(resumen).every(Boolean)
  const ms = Date.now() - t0
  console.log(`── GEN${control ? ` · control ${nombreControl}` : ''} · ${verde ? 'VERDE' : 'ROJO'} · ${Object.entries(resumen).map(([k, v]) => `${k} ${v ? '✓' : '✗'}`).join(' · ')} · ${(ms / 1000).toFixed(0)} s`)
  for (const p of exigidas) for (const x of (puertas[p] ?? []).filter((c) => !c.ok)) console.log(`    ✗ gen.${p} · ${x.celda}: ${x.motivos.join(' | ')}`)
  for (const x of errores.slice(0, 12)) console.log(`    ✗ consola · ${x}`)
  return { verde, ms, control: nombreControl || null, resumen, puertas, errores }
}
