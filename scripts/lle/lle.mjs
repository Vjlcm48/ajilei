// ── LLE-1 · el modo `lle` de diagDSK: La llegada y el recordatorio de la constancia ──────
// Rector: AJILEI_LLE-1_Tanda_v1.0.md §4.2. Vive en su módulo, como `noc` y `anu`; diagDSK solo
// lo llama y lee su veredicto por `verde`.
//
// DOS SERVIDORES. Casi todo, contra el BUNDLE REAL (4173) con la sesión simulada de
// `contextoCap` y el banco imitado de cada contexto. EL BAUTIZO SE RECORRE ENTERO: la cuenta
// llega sin perfil, se teclea el nombre, el `insert` sale de la app, y el perfil existe desde
// que esa petición sale, con el nombre que traía, como en la base (`cuenta` y `perfil` son
// objetos vivos). Nada pone la marca por la app. Contra 5173 con el bypass van la puerta de
// Mia (su control cambia el código servido), la unión a la sala que sale bien (`?lle=sala`) y
// los cuatro textos del recordatorio (`?lle=`).
//
// LAS PUERTAS (una sin medir es roja):
//   lle.bautizo   sin perfil → Bautizo → la marca, en el aparato antes de que conteste el
//                 `insert` → La llegada, con su nombre → «Ir al lobby»; recargar no la trae
//   lle.regalo    la píldora enseña 0 hasta el toque y después cuenta hasta 2.500 sin bajar,
//                 pasando por 10 cifras intermedias o más, con «+2.500 HC de bienvenida.», y ahí
//                 se queda al cerrar; el libro no cambia. Con movimiento reducido, de 0 a 2.500
//   lle.botones   ocultos hasta que la píldora contó; «Aprende…» lleva a la ruta de la primera
//                 vez y pone `ofrecida`; «Ir al lobby» deja en el lobby; las dos borran la
//                 marca. Los cuatro eventos, en orden y con `{ via }` exacto
//   lle.mia       Mia no existe, ni un cuadro, con La llegada pendiente o en pantalla; al
//                 cerrarla, nace (5173 y, de paso, en el recorrido del Bautizo)
//   lle.tarjeta   tras «Ir al lobby» la tarjeta de la guiada no sale en esa visita y sí al
//                 recargar; tras «Aprende…» no sale
//   lle.sala      con `?sala=`: un solo botón, «Ir a tu mesa»; `unirse_sala` no se pide ni una
//                 vez hasta pulsarlo, y entonces sí. Recargar con La llegada delante no pierde la
//                 invitación, y una vez pedida la unión no se repite. En 5173 la unión sale y se
//                 llega a la sala
//   lle.vieja     GEN-1 (D-6): LA DECIDE EL LIBRO (`mi_llegada().bono`). Sin marca; con la marca
//                 y SIN BONO EN EL LIBRO, con saldo 2.500 (el caso que la regla vieja del saldo
//                 dejaba salir) o con saldo 0; con bono y saldo 5.000 (la guarda secundaria); o
//                 con la marca de otra cuenta: no sale ni un cuadro, Mia nace, y la marca que no
//                 es se borra. Con la marca de esta cuenta Mia nace antes de que el tope de
//                 `LlegadaRanura` pudiera soltarla
//   lle.invitado  GEN-1 · el Bautizo de un invitado (el libro: bono y 1.000 de «Carmen»; saldo
//                 3.500): la píldora enseña 0 hasta el toque y cuenta 0 → 2.500 → 3.500 sin bajar,
//                 con «+2.500 HC de bienvenida.» y «+1.000 HC de Carmen»; el libro no cambia. Sin
//                 nombre del invitador (borró su cuenta), «+1.000 HC por tu invitación»
//   lle.dia       el recordatorio: racha 2, racha nueva y día 1 de otro ciclo, cada uno con su
//                 texto y unos 3 s; no sale el día del cobro, ni en la segunda entrada del día,
//                 ni tras La llegada. De madrugada (el reloj del teléfono, un día delante)
//                 dice «vuelve más tarde»
//   lle.o1        en 1920×1080, 412×915, 915×412, 390×844 y 360×640, con el nombre más ancho
//                 (15 «W»): ni La llegada ni el recordatorio mueven una caja del lobby; dentro
//                 de La llegada nada se mueve al encenderse los botones; todo cabe, nada se
//                 corta y los tocables miden ≥ 44 y reciben el toque
//   consola       sin errores y sin ninguna clave de texto suelta (⟦…⟧)
//
// LOS CONTROLES ROJOS: LLE_CONTROL=
//   mia-antes   el `App.jsx` servido en 5173 no le dice a Mia que se espere → lle.mia en rojo
//   se-repite   el aparato no borra la marca                                → lle.bautizo en rojo
//   por-saldo   GEN-1 · `mi_llegada` contesta lo que diría la cifra (2.500 ⇒ bono), no el libro:
//               La llegada sale sin bono en el libro                          → lle.vieja en rojo
// Con un control solo corre la celda de su puerta. Capturas en `capturas-dsk/lle/`.

import { mkdirSync, readFileSync } from 'node:fs'
import process from 'node:process'
import { GUIA_VISTA, guiaReal, recordatorioReal } from '../arnes/comun.mjs'
import { crearBanco } from '../arnes/nucleo.mjs'
import { contextoCap, PERFIL_CAP } from '../cap/capMesa.mjs'
import { sumarDias } from '../../src/dev/bancoImitado.js'

const OUT = 'capturas-dsk/lle'
const VP = {
  '1920x1080': { w: 1920, h: 1080, dpr: 1, movil: false },
  '412x915': { w: 412, h: 915, dpr: 2, movil: true },
  '915x412': { w: 915, h: 412, dpr: 2, movil: true },
  '390x844': { w: 390, h: 844, dpr: 2, movil: true },
  '360x640': { w: 360, h: 640, dpr: 1, movil: true },
}
const BONO = 2500
const CLAVE = 'ajilei.llegada'
const CODIGO = 'AJ-7K2M'
const OTRA_CUENTA = '0ca90000-0000-4000-8000-0000000000ff'
const ANCHO = 'W'.repeat(15)
const A_LA_VEZ = 3
const TOL = 0.5
const TOPE_MIA = 15000
const CLAVE_SALA = 'ajilei.salaPendiente'
const INTERMEDIAS = 10                   // medidas: más de 80
// El tope que suelta La llegada cuando no hay regalo que enseñar: se lee de su fuente.
const TOPE_RANURA = Number(readFileSync(new URL('../../src/components/LlegadaRanura.jsx', import.meta.url), 'utf8').match(/const TOPE_MS = (\d+)/)?.[1])
const RUIDO = /Failed to load resource/
const PUERTAS = ['bautizo', 'regalo', 'botones', 'mia', 'tarjeta', 'sala', 'vieja', 'invitado', 'dia', 'o1']

const CONTROLES = {
  'mia-antes': { puerta: 'mia', archivo: '**/src/App.jsx*', de: 'capitulo !== null || llegadaAbierta', a: 'capitulo !== null' },
  'se-repite': { puerta: 'bautizo' },
  'por-saldo': { puerta: 'vieja' },
}

// ── En la página ────────────────────────────────────────────────────────────
// Cada cuadro desde que nace: si está La llegada y en qué fase, si hay Mia, tarjeta o
// cápsula, y la cifra de la píldora. Solo se guarda lo que cambia, con su hora.
const MUESTREO = () => {
  window.__lle = []
  let previa = ''
  const paso = () => {
    const capa = document.querySelector('.lle-raiz')
    const e = {
      capa: capa?.dataset.fase ?? null,
      mia: !!document.querySelector('.mia-capa, [data-accion="mia"]'),
      tarjeta: !!document.querySelector('.ofg-raiz'),
      capsula: document.querySelector('[data-accion="constancia-recordatorio"]')?.textContent ?? null,
      aviso: document.querySelector('.avs')?.textContent.trim() ?? null,
      pildora: document.querySelector('.lob-pildora .bd-num')?.textContent?.trim() ?? null,
    }
    const k = JSON.stringify(e)
    if (k !== previa && window.__lle.length < 4000) { previa = k; window.__lle.push({ t: Math.round(performance.now()), ...e }) }
    requestAnimationFrame(paso)
  }
  requestAnimationFrame(paso)
}
// La marca, como la deja el Bautizo. Una vez por pestaña: al recargar no vuelve sola.
const SEMBRAR = ({ clave, uid }) => {
  if (sessionStorage.getItem('lle.sembrada')) return
  sessionStorage.setItem('lle.sembrada', '1')
  localStorage.setItem(clave, JSON.stringify({ uid, origen: 'directo' }))
}
const NO_BORRA = (clave) => {
  const borrar = Storage.prototype.removeItem
  Storage.prototype.removeItem = function (k) {
    if (k !== clave) return borrar.call(this, k)
    sessionStorage.setItem('lle.noBorro', '1')             // la prueba de que el control actuó
  }
}
// El reloj del teléfono, un día por delante del servidor: la madrugada de Venezuela.
const ADELANTADO = () => {
  const Real = Date
  const DIA = 24 * 3600 * 1000
  window.Date = class extends Real {
    constructor(...a) { if (a.length) super(...a); else super(Real.now() + DIA) }
    static now() { return Real.now() + DIA }
  }
}
const CAJAS = () => {
  const r = (el) => { const b = el.getBoundingClientRect(); return [b.left, b.top, b.width, b.height].map((v) => Math.round(v * 100) / 100) }
  const out = {}
  for (const s of ['main.lobby', '.lob-top', '.lob-pildora', '.cst-ficha', '.lob-centro', '.lob-marca', '.lob-accion', '.lob-cta-ia', '.lob-cta-jugadores', '.lob-nav']) {
    const el = document.querySelector(s); out[s] = el ? r(el) : null
  }
  document.querySelectorAll('.lob-top button, .lob-nav button').forEach((b, i) => { out[`boton ${i}`] = r(b) })
  out.scroll = [document.documentElement.scrollWidth, document.documentElement.scrollHeight]
  return out
}
// Las cajas con la pieza y, en el mismo instante, sin ella.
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
const PIEZAS = () => {
  const raiz = document.querySelector('.lle-raiz')
  if (!raiz) return null
  const caja = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map((v) => Math.round(v * 100) / 100) }
  const toca = (el) => {
    const b = el.getBoundingClientRect()
    return [[b.left + b.width / 2, b.top + 2], [b.left + b.width / 2, b.bottom - 2], [b.left + 12, b.top + b.height / 2], [b.right - 12, b.top + b.height / 2]]
      .every(([x, y]) => { const e = document.elementFromPoint(x, y); return !!e && el.contains(e) })
  }
  const texto = (el) => {
    const rango = document.createRange(); rango.selectNodeContents(el)
    const t = rango.getBoundingClientRect()
    return { corta: el.scrollWidth > el.clientWidth + 1 || t.left < -0.5 || t.right > innerWidth + 0.5 || t.top < -0.5 || t.bottom > innerHeight + 0.5 }
  }
  const q = (s) => raiz.querySelector(s)
  const botones = [...raiz.querySelectorAll('.lle-btn')]
  return {
    ventana: [innerWidth, innerHeight], fase: raiz.dataset.fase,
    cajas: { logo: caja(q('.lle-logo')), titulo: caja(q('.lle-titulo')), moneda: caja(q('.lle-grande')), botones: caja(q('.lle-botones')), frase: caja(q('.lle-frase')) },
    textos: Object.fromEntries([['titulo', q('.lle-titulo')], ['rotulo', q('.lle-grande-rotulo')], ['frase', q('.lle-frase')], ...botones.map((b, i) => [`boton ${i}`, b])].map(([k, el]) => [k, texto(el)])),
    titulo: q('.lle-titulo').textContent,
    moneda: { caja: caja(q('.lle-grande')), toca: toca(q('.lle-grande')) },
    botones: botones.map((b) => ({ rotulo: b.textContent.trim(), accion: b.dataset.accion, caja: caja(b), ve: getComputedStyle(b).visibility === 'visible', toca: toca(b) })),
    pildora: caja(document.querySelector('.lob-pildora')), aviso: caja(document.querySelector('.avs')),
    sueltas: /⟦/.test(document.body.textContent),
  }
}
const CAPSULA = () => {
  const el = document.querySelector('[data-accion="constancia-recordatorio"]')
  const ficha = document.querySelector('.cst-ficha')
  if (!el || !ficha) return null
  const b = el.getBoundingClientRect(), f = ficha.getBoundingClientRect()
  const atras = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2)
  return {
    texto: el.textContent, caja: [b.left, b.top, b.right, b.bottom].map((v) => Math.round(v * 10) / 10), bajo: b.top >= f.bottom - 0.5,
    corta: el.scrollWidth > el.clientWidth + 1, lineas: Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight) || 1),
    sinToques: !!atras && !el.contains(atras), ventana: [innerWidth, innerHeight], sueltas: /⟦/.test(document.body.textContent),
  }
}

// ── Lo común ────────────────────────────────────────────────────────────────
const dentro = (c, [w, h]) => !!c && c[0] >= -TOL && c[1] >= -TOL && c[2] <= w + TOL && c[3] <= h + TOL
const pisa = (a, b) => !!a && !!b && a[0] < b[2] - TOL && b[0] < a[2] - TOL && a[1] < b[3] - TOL && b[1] < a[3] - TOL
const cifra = (s) => (/\d/.test(s ?? '') ? Number(s.replace(/\D/g, '')) : null)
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
const muestras = (page) => page.evaluate(() => window.__lle ?? [])
const marcaDe = (page) => page.evaluate((k) => localStorage.getItem(k), CLAVE)
const ofrecida = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('ajilei.guia') ?? '{}').ofrecida === true)
const eventosDe = (banco) => (banco?.eventos ?? []).filter((e) => e.tipo.startsWith('llegada_')).map((e) => `${e.tipo}:${JSON.stringify(e.datos)}`)
const serie = (via, salida) => ['llegada_mostrada', 'llegada_regalo', salida].map((t) => `${t}:${JSON.stringify({ via })}`)
const iguales = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const pulsar = (page, vp, sel) => (vp.movil ? page.locator(sel).tap({ timeout: 8000 }) : page.locator(sel).click({ timeout: 8000 }))
const fase = (page, f, ms = 12000) => page.waitForSelector(`.lle-raiz[data-fase="${f}"]`, { timeout: ms })
const seVa = (page) => page.waitForSelector('.lle-raiz', { state: 'detached', timeout: 5000 })
const lobbyListo = (page) => page.waitForSelector('main.lobby [data-accion="constancia"]:not(.cst-oculta)', { timeout: 20000 })
const haySi = (page, sel, ms) => page.waitForSelector(sel, { state: 'attached', timeout: ms }).then(() => true, () => false)

async function enParalelo(tareas, n) {
  const cola = [...tareas]
  await Promise.all(Array.from({ length: n }, async () => { while (cola.length) await cola.shift()() }))
}

export async function runLle(browser, opciones) {
  // Es la vara de la primera entrada: aparato nuevo y cuenta sin marcar hoy.
  guiaReal()
  recordatorioReal()
  try { return await recorrer(browser, opciones) } finally { guiaReal(false); recordatorioReal(false) }
}

async function recorrer(browser, { base, baseDev }) {
  const t0 = Date.now()
  mkdirSync(OUT, { recursive: true })
  const nombreControl = process.env.LLE_CONTROL || ''
  const control = nombreControl ? CONTROLES[nombreControl] : null
  if (nombreControl && !control) throw new Error(`LLE_CONTROL: «${nombreControl}» (valen ${Object.keys(CONTROLES).join(', ')})`)
  const puertas = {}
  const errores = []
  const cambios = []
  const anota = (p, celda, motivos, detalle = {}) => { (puertas[p] ??= []).push({ celda, ok: motivos.length === 0, motivos, ...detalle }) }
  // `exige(condición, qué)` va juntando los motivos de una celda y una puerta.
  const junta = () => { const m = []; const f = (ok, que) => { if (!ok) m.push(que) }; f.motivos = m; return f }

  // ── Un contexto de 4173 ───────────────────────────────────────────────────
  async function abrir(tam, { saldo = BONO, marca = null, racha = null, nombre = ANCHO, sinPerfil = false, vista = true, adelantado = false, reducido = false, ruta = '/', bono = true, invitado = null } = {}) {
    const vp = VP[tam]
    const banco = crearBanco({ saldo, usuario: nombre })
    // GEN-1 (D-6) · lo que el libro de la cuenta dice a `mi_llegada`: por defecto, el bono de la
    // cuenta nueva; `invitado` = { monto, invitador }. El control `por-saldo` contesta en su lugar
    // lo que diría la cifra.
    banco.fijarLlegada(nombreControl === 'por-saldo'
      ? { bono: saldo === BONO, invitacion: 0, invitador: null }
      : { bono, invitacion: invitado?.monto ?? 0, invitador: invitado?.invitador ?? null })
    if (nombreControl === 'por-saldo' && saldo === BONO && !bono) cambios.push('por-saldo')
    if (racha) banco.constanciaAdmin(racha[0], sumarDias(banco.hoy(), -racha[1]))
    const perfil = { id: PERFIL_CAP.id, username: nombre }
    const cuenta = sinPerfil ? { perfilVacio: true, perfilRetrasoMs: 600 } : null
    const { ctx, page, errores: deLaPagina } = await contextoCap(browser, vp, base, { billetera: { banco }, perfil, cuenta })
    if (vista) await ctx.addInitScript(GUIA_VISTA)
    if (marca) await ctx.addInitScript(SEMBRAR, { clave: CLAVE, uid: marca })
    if (adelantado) await ctx.addInitScript(ADELANTADO)
    else {
      // El teléfono, en el huso del servidor: el texto del recordatorio no depende de la hora.
      const cdp = await ctx.newCDPSession(page)
      await cdp.send('Emulation.setTimezoneOverride', { timezoneId: 'America/Chicago' })
    }
    if (nombreControl === 'se-repite') await ctx.addInitScript(NO_BORRA, CLAVE)
    if (reducido) await page.emulateMedia({ reducedMotion: 'reduce' })
    await ctx.addInitScript(MUESTREO)
    const uniones = []
    const alta = { cuerpo: null, sale: null }
    alta.espera = new Promise((ok) => { alta.sale = ok })
    page.on('request', (r) => {
      const u = new URL(r.url())
      if (u.pathname.endsWith('/rpc/unirse_sala')) uniones.push(r.postDataJSON())
      // La fila nace con el `insert`: la respuesta aún tarda `perfilRetrasoMs`, y ya la trae.
      if (cuenta && r.method() === 'POST' && u.pathname.startsWith('/rest/v1/profiles')) {
        const d = r.postDataJSON()
        alta.cuerpo = Array.isArray(d) ? d[0] : d
        perfil.username = alta.cuerpo?.username ?? ''
        cuenta.perfilVacio = false
        alta.sale()
      }
    })
    await page.goto(new URL(ruta, base).href)
    return { ctx, page, vp, tam, banco, perfil, uniones, alta, deLaPagina }
  }
  /** El Bautizo de verdad: teclear el nombre y confirmar. Devuelve la marca leída antes de la respuesta. */
  async function bautizar(s, nombre) {
    const { page, vp } = s
    await page.waitForSelector('#bautizo-nombre', { timeout: 20000 })
    const antes = { marca: await marcaDe(page), capa: await page.$('.lle-raiz') !== null }
    await page.locator('#bautizo-nombre').pressSequentially(nombre, { delay: 15 })
    await pulsar(page, vp, '.bautizo-card button[type="submit"]')
    await Promise.race([s.alta.espera, page.waitForTimeout(8000)])
    const enVuelo = { marca: JSON.parse(await marcaDe(page) ?? 'null'), bautizo: await page.$('#bautizo-nombre') !== null }
    return { antes, enVuelo, cuerpo: s.alta.cuerpo }
  }
  // Un contexto de 5173 con el bypass.
  async function abrirDev(tam, sufijo) {
    const vp = VP[tam]
    const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, deviceScaleFactor: vp.dpr, isMobile: vp.movil, hasTouch: vp.movil })
    const deLaPagina = []
    await ctx.addInitScript(GUIA_VISTA)
    await ctx.addInitScript(MUESTREO)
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

  // Una celda: lo que abra se cierra, y si se corta, todas sus puertas quedan en rojo.
  const celda = (nombre, susPuertas, fn) => ({ susPuertas, corre: async () => {
    const abiertos = []
    const con = async (promesa) => { const s = await promesa; abiertos.push(s); return s }
    try { await fn(nombre, con) } catch (e) {
      for (const p of susPuertas) anota(p, nombre, [`se cortó: ${String(e?.message ?? e).split('\n').slice(0, 2).join(' · ').slice(0, 260)}`])
      await abiertos.at(-1)?.page.screenshot({ path: `${OUT}/corte_${nombre.replace(/\W+/g, '_')}.png` }).catch(() => {})
    } finally {
      for (const s of abiertos) {
        if (await s.page.evaluate(() => sessionStorage.getItem('lle.noBorro') === '1').catch(() => false)) cambios.push('removeItem')
        if (await s.page.evaluate(() => /⟦/.test(document.body.textContent)).catch(() => false)) errores.push(`${nombre}: hay una clave de texto suelta (⟦…⟧)`)
        errores.push(...s.deLaPagina.filter((x) => !RUIDO.test(x)).map((x) => `${nombre} · ${x}`.slice(0, 220)))
        await s.ctx.close().catch(() => {})
      }
    }
  } })

  // Ni un cuadro de Mia hasta que la capa se fue, y el regalo, sobre las muestras.
  const sinMiaHastaCerrar = (m) => {
    const ultimo = m.findLastIndex((x) => x.capa !== null)
    return ultimo >= 0 && m.slice(0, ultimo + 1).every((x) => !x.mia)
  }
  function juzgaRegalo(m, exige, reducido = false) {
    const i = m.findIndex((x) => x.capa === 'regalo')
    const antes = [...new Set(m.slice(0, i).map((x) => cifra(x.pildora)).filter((v) => v !== null))]
    const cuenta = m.slice(i).map((x) => cifra(x.pildora)).filter((v) => v !== null)
    exige(i > 0, 'no hubo fase «regalo»')
    exige(iguales(antes, [0]), `antes del toque la píldora enseñó ${JSON.stringify(antes)}`)
    exige(cuenta.every((v, k) => k === 0 || v >= cuenta[k - 1]), 'la píldora bajó')
    exige(cuenta.at(-1) === BONO, `la píldora terminó en ${cuenta.at(-1)}`)
    const intermedias = new Set(cuenta.filter((v) => v > 0 && v < BONO)).size
    if (!reducido) exige(intermedias >= INTERMEDIAS, `la píldora no contó: ${intermedias} cifras entre 0 y ${BONO}`)
    exige(m.some((x) => x.aviso?.includes('+2.500 HC de bienvenida.')), `el aviso: ${JSON.stringify([...new Set(m.map((x) => x.aviso).filter(Boolean))])}`)
    return { antes, cuadros: new Set(cuenta).size, ultima: cuenta.at(-1) }
  }

  // ── 1 · El Bautizo entero y «Ir al lobby» (412×915) ───────────────────────
  const elBautizo = celda('bautizo 412x915', ['bautizo', 'regalo', 'botones', 'mia', 'tarjeta'], async (nombre, con) => {
    const s = await con(abrir('412x915', { sinPerfil: true, vista: false }))
    const { page, vp, banco } = s
    const b = await bautizar(s, 'Recien_Llegado')
    const eB = junta(), eR = junta(), eO = junta(), eM = junta(), eT = junta()
    eB(b.antes.marca === null && !b.antes.capa, 'antes del alta ya había marca o capa')
    eB(b.cuerpo?.username === 'Recien_Llegado', `el alta salió con ${JSON.stringify(b.cuerpo)}`)
    eB(b.enVuelo.bautizo && b.enVuelo.marca?.uid === PERFIL_CAP.id && typeof b.enVuelo.marca?.origen === 'string', `la marca con el alta en vuelo: ${JSON.stringify(b.enVuelo)}`)
    await fase(page, 'espera', 20000)
    await page.waitForTimeout(5000)                            // lo que Mia tardaría en nacer, de sobra
    const p = await page.evaluate(PIEZAS)
    eB(p.titulo.includes('Recien_Llegado'), `el saludo: «${p.titulo}»`)
    eO(p.botones.length === 2 && p.botones.every((x) => !x.ve), `botones antes del toque: ${JSON.stringify(p.botones.map((x) => [x.rotulo, x.ve]))}`)
    await page.screenshot({ path: `${OUT}/llegada_espera_${s.tam}.png` })
    await pulsar(page, vp, '[data-accion="llegada-moneda"]')
    await fase(page, 'botones')
    const q = await page.evaluate(PIEZAS)
    eO(iguales(q.botones.map((x) => [x.rotulo, x.ve]), [['Aprende en dos minutos', true], ['Ir al lobby', true]]), `botones: ${JSON.stringify(q.botones.map((x) => [x.rotulo, x.ve]))}`)
    await page.waitForTimeout(300)
    await page.screenshot({ path: `${OUT}/llegada_botones_${s.tam}.png` })
    await pulsar(page, vp, '[data-accion="llegada-lobby"]')
    await seVa(page)
    const mia = await haySi(page, '[data-accion="mia"]', TOPE_MIA)
    await page.waitForTimeout(1500)
    const m = await muestras(page)
    eO(await page.$('main.lobby') !== null, '«Ir al lobby» no dejó en el lobby')
    const ev = eventosDe(banco)
    eO(iguales(ev, serie('lobby', 'llegada_lobby')), `eventos: ${ev.join(' · ')}`)
    const regalo = juzgaRegalo(m, eR)
    eR(banco.saldo === BONO && banco.libro.length === 0, `el libro cambió: ${JSON.stringify(banco.libro)}`)
    eM(sinMiaHastaCerrar(m), 'Mia apareció con La llegada pendiente o en pantalla')
    eM(mia, 'al cerrarla, Mia no nació')
    eT(m.every((x) => !x.tarjeta), 'la tarjeta de la guiada salió en la visita de La llegada')
    eT(!await ofrecida(page), '«Ir al lobby» puso `ofrecida`')
    // La siguiente visita: La llegada no vuelve y la tarjeta sí.
    await page.reload()
    await lobbyListo(page)
    const tarjeta = await haySi(page, '.ofg-raiz', 8000)
    await page.waitForTimeout(2000)
    const m2 = await muestras(page)
    eB(await marcaDe(page) === null, 'la marca sigue en el aparato')
    eB(m2.every((x) => x.capa === null), 'al recargar, La llegada volvió')
    eT(tarjeta, 'en la siguiente visita la tarjeta no salió')
    anota('bautizo', nombre, eB.motivos, { marca: b.enVuelo.marca })
    anota('regalo', nombre, eR.motivos, regalo)
    anota('botones', nombre, eO.motivos, { eventos: ev })
    anota('mia', nombre, eM.motivos)
    anota('tarjeta', nombre, eT.motivos)
  })

  // ── 2 · «Aprende en dos minutos», también desde el Bautizo (1920×1080) ────
  const aprende = celda('aprende 1920x1080', ['botones', 'tarjeta', 'regalo'], async (nombre, con) => {
    const s = await con(abrir('1920x1080', { sinPerfil: true, vista: false }))
    const { page, vp, banco } = s
    const eO = junta(), eT = junta(), eR = junta()
    await bautizar(s, 'Recien_Llegado')
    await fase(page, 'espera', 20000)
    await pulsar(page, vp, '[data-accion="llegada-moneda"]')
    await fase(page, 'botones')
    await pulsar(page, vp, '[data-accion="llegada-aprende"]')
    eO(await haySi(page, '[data-ruta="intro"]', 10000), '«Aprende…» no llevó a la ruta de la primera vez')
    eO(await marcaDe(page) === null, 'la marca sigue en el aparato')
    eO(await ofrecida(page), '«Aprende…» no puso `ofrecida`')
    const ev = eventosDe(banco)
    eO(iguales(ev, serie('lobby', 'llegada_aprende')), `eventos: ${ev.join(' · ')}`)
    const regalo = juzgaRegalo(await muestras(page), eR)
    await page.reload()
    await lobbyListo(page)
    await page.waitForTimeout(3000)
    eT((await muestras(page)).every((x) => !x.tarjeta && x.capa === null), 'tras «Aprende…», la tarjeta o La llegada volvieron')
    anota('botones', nombre, eO.motivos, { eventos: ev })
    anota('tarjeta', nombre, eT.motivos)
    anota('regalo', nombre, eR.motivos, regalo)
  })

  // ── 3 · Con un enlace a una mesa (360×640), y la unión que sale bien en 5173 ─
  const sala = celda('sala 360x640', ['sala'], async (nombre, con) => {
    const e = junta()
    const s = await con(abrir('360x640', { sinPerfil: true, vista: false, ruta: `/?sala=${CODIGO}` }))
    const { page, vp, banco, uniones } = s
    await bautizar(s, 'Recien_Llegado')
    await fase(page, 'espera', 20000)
    await page.waitForTimeout(2500)
    e(uniones.length === 0, `\`unirse_sala\` salió antes del toque (${uniones.length})`)
    // Recargar aquí no pierde la invitación (P-2): vuelve con su único botón, «Ir a tu mesa».
    const invitacion = () => page.evaluate((k) => localStorage.getItem(k), CLAVE_SALA)
    await page.reload()
    await fase(page, 'espera', 20000)
    await page.waitForTimeout(1500)
    e(await invitacion() === CODIGO, `al recargar con La llegada delante, la invitación es ${await invitacion()}`)
    await pulsar(page, vp, '[data-accion="llegada-moneda"]')
    await fase(page, 'botones')
    await page.waitForTimeout(1500)
    e(uniones.length === 0, `\`unirse_sala\` salió con La llegada delante (${uniones.length})`)
    const p = await page.evaluate(PIEZAS)
    e(iguales(p.botones.map((x) => [x.rotulo, x.ve]), [['Ir a tu mesa', true]]), `botones: ${JSON.stringify(p.botones.map((x) => x.rotulo))}`)
    await page.screenshot({ path: `${OUT}/llegada_sala_${s.tam}.png` })
    juzgaRegalo(await muestras(page), e)
    await pulsar(page, vp, '[data-accion="llegada-mesa"]')
    await seVa(page)
    const fin = Date.now() + 6000
    while (uniones.length === 0 && Date.now() < fin) await page.waitForTimeout(50)
    e(uniones.length === 1 && uniones[0]?.p_codigo === CODIGO, `al cerrarla, \`unirse_sala\`: ${JSON.stringify(uniones)}`)
    e(await marcaDe(page) === null, 'la marca sigue en el aparato')
    const ev = eventosDe(banco)
    const esperados = serie('sala', 'llegada_lobby')
    e(iguales(ev, [esperados[0], ...esperados]), `eventos: ${ev.join(' · ')}`)   // se mostró dos veces
    // Pedida la unión, el código está gastado, aunque la mesa no conteste bien (A1 §4.1).
    e(await invitacion() === null, 'pedida la unión, la invitación sigue en el aparato')
    await page.reload()
    await lobbyListo(page)
    await page.waitForTimeout(1500)
    e(uniones.length === 1, `al volver a entrar, la unión se repitió (${uniones.length})`)
    anota('sala', nombre, e.motivos, { eventos: ev })
  })
  const salaDev = celda('sala 5173', ['sala'], async (nombre, con) => {
    const e = junta()
    const { page, vp } = await con(abrirDev('360x640', 'lle=sala'))
    await fase(page, 'espera', 30000)
    await page.waitForTimeout(1500)
    e(await page.$('.es-espera') === null, 'entró a la sala con La llegada delante')
    await pulsar(page, vp, '[data-accion="llegada-moneda"]')
    await fase(page, 'botones')
    await pulsar(page, vp, '[data-accion="llegada-mesa"]')
    e(await haySi(page, '.es-espera', 10000), 'al pulsar «Ir a tu mesa» no llegó a la sala')
    anota('sala', nombre, e.motivos)
  })

  // ── 4 · Mia (5173: su control cambia el código servido) ───────────────────
  const mia = celda('mia 5173', ['mia'], async (nombre, con) => {
    const e = junta()
    const { page, vp } = await con(abrirDev('390x844', 'lle=llegada'))
    await fase(page, 'espera', 30000)
    await page.waitForTimeout(6000)
    await pulsar(page, vp, '[data-accion="llegada-moneda"]')
    await fase(page, 'botones')
    await page.waitForTimeout(500)
    await pulsar(page, vp, '[data-accion="llegada-lobby"]')
    await seVa(page)
    const nace = await haySi(page, '[data-accion="mia"]', TOPE_MIA)
    e(sinMiaHastaCerrar(await muestras(page)), 'Mia apareció con La llegada pendiente o en pantalla')
    e(nace, 'al cerrarla, Mia no nació')
    anota('mia', nombre, e.motivos)
  })

  // ── 5 · Quien no la ve ────────────────────────────────────────────────────
  // GEN-1 (D-6) · traducido de «el saldo no es el bono» a «el libro no tiene bono»: el caso que
  // decide es el segundo (la regla vieja de la cifra lo dejaba salir).
  const viejas = [
    ['sin marca', { saldo: BONO }, true],
    ['sin bono en el libro · saldo 2.500', { saldo: BONO, marca: PERFIL_CAP.id, bono: false }, true],
    ['sin bono en el libro · saldo 0', { saldo: 0, marca: PERFIL_CAP.id, bono: false }, true],
    ['con bono · saldo 5.000 (guarda secundaria)', { saldo: 5000, marca: PERFIL_CAP.id }, true],
    ['la marca de otra cuenta', { saldo: BONO, marca: OTRA_CUENTA }, false],
  ].map(([caso, opciones, borrada]) => celda(`vieja · ${caso}`, ['vieja'], async (nombre, con) => {
    const e = junta()
    const { page, banco } = await con(abrir('390x844', opciones))
    await lobbyListo(page)
    const nace = await haySi(page, '[data-accion="mia"]', TOPE_MIA)
    await page.waitForTimeout(1000)
    const m = await muestras(page)
    const cifras = [...new Set(m.map((x) => cifra(x.pildora)).filter((v) => v !== null))]
    e(m.every((x) => x.capa === null), 'La llegada salió')
    e(iguales(cifras, [opciones.saldo]), `la píldora enseñó ${JSON.stringify(cifras)}`)
    e(nace, 'Mia no nació')
    // Con la marca y otro saldo, en el acto (D-3). Desde que se abre la página, el tope no pudo
    // vencer antes de `TOPE_RANURA`: si Mia nació antes, no la soltó él.
    const miaMs = m.find((x) => x.mia)?.t ?? null
    if (borrada && opciones.marca) e(TOPE_RANURA > 0 && miaMs !== null && miaMs < TOPE_RANURA, `Mia nació a los ${miaMs} ms (el tope: ${TOPE_RANURA})`)
    e(eventosDe(banco).length === 0, 'hubo eventos de La llegada')
    if (borrada) e(await marcaDe(page) === null, 'la marca sigue en el aparato')
    anota('vieja', nombre, e.motivos, { cifras, miaMs })
  }))

  // ── 5 bis · GEN-1 · La llegada del invitado: 0 → 2.500 → 3.500 ────────────
  const invitados = [
    ['con su invitador', { monto: 1000, invitador: 'Carmen' }, '+1.000 HC de Carmen'],
    ['el invitador ya no está', { monto: 1000, invitador: null }, '+1.000 HC por tu invitación'],
  ].map(([caso, invitado, linea]) => celda(`invitado · ${caso} 390x844`, ['invitado'], async (nombre, con) => {
    const e = junta()
    const s = await con(abrir('390x844', { sinPerfil: true, vista: false, saldo: BONO + invitado.monto, invitado }))
    const { page, vp, banco } = s
    await bautizar(s, 'Recien_Llegado')
    await fase(page, 'espera', 20000)
    await page.waitForTimeout(800)
    await pulsar(page, vp, '[data-accion="llegada-moneda"]')
    await fase(page, 'botones')
    // Los dos tramos, uno detrás del otro, y que la píldora se quede en 3.500.
    await page.waitForFunction((t) => (window.__lle ?? []).some((x) => x.aviso?.includes(t)), linea, { timeout: 12000 }).catch(() => {})
    await page.waitForFunction(() => !document.querySelector('.avs'), null, { timeout: 12000 }).catch(() => {})
    await page.waitForTimeout(400)
    await page.screenshot({ path: `${OUT}/invitado_${caso.replace(/\W+/g, '_')}.png` })
    const m = await muestras(page)
    const i = m.findIndex((x) => x.capa === 'regalo')
    const antes = [...new Set(m.slice(0, i).map((x) => cifra(x.pildora)).filter((v) => v !== null))]
    const cuenta = m.slice(i).map((x) => cifra(x.pildora)).filter((v) => v !== null)
    const avisos = [...new Set(m.map((x) => x.aviso).filter(Boolean))]
    e(i > 0, 'no hubo fase «regalo»')
    e(iguales(antes, [0]), `antes del toque la píldora enseñó ${JSON.stringify(antes)}`)
    e(cuenta.every((v, k) => k === 0 || v >= cuenta[k - 1]), 'la píldora bajó')
    e(cuenta.includes(BONO), 'la píldora no pasó por 2.500')
    e(cuenta.at(-1) === BONO + invitado.monto, `la píldora terminó en ${cuenta.at(-1)}`)
    e(new Set(cuenta.filter((v) => v > BONO && v < BONO + invitado.monto)).size >= 3, 'el segundo tramo no contó')
    const iB = avisos.findIndex((a) => a.includes('+2.500 HC de bienvenida.'))
    const iI = avisos.findIndex((a) => a.includes(linea))
    e(iB >= 0 && iI > iB, `los avisos: ${JSON.stringify(avisos)}`)
    e(banco.libro.length === 0, `el libro cambió: ${JSON.stringify(banco.libro)}`)
    anota('invitado', nombre, e.motivos, { avisos, ultima: cuenta.at(-1) })
  }))

  // ── 6 · El recordatorio ───────────────────────────────────────────────────
  const capsulas = (m) => [...new Set(m.map((x) => x.capsula).filter(Boolean))]
  const dura = (m) => {
    const i = m.findIndex((x) => x.capsula), k = m.findIndex((x, j) => j > i && !x.capsula)
    return i >= 0 && k > i ? m[k].t - m[i].t : null
  }
  const diaCon = [
    ['día 2', { racha: [1, 1] }, 'Día 2 de 3 · mañana cobras'],
    ['racha nueva', { racha: [2, 2] }, 'Racha nueva: día 1 de 3 · vuelve mañana'],
    ['día 1 de otro ciclo', { racha: [3, 1] }, 'Día 1 de 3 · vuelve mañana'],
    ['día 2 de madrugada', { racha: [1, 1], adelantado: true }, 'Día 2 de 3 · vuelve más tarde y cobras'],
    ['el día del cobro', { racha: [2, 1] }, null],
  ].map(([caso, opciones, texto]) => celda(`recordatorio · ${caso}`, ['dia'], async (nombre, con) => {
    const e = junta()
    const { page } = await con(abrir('360x640', { saldo: 5000, ...opciones }))
    await lobbyListo(page)
    await page.waitForTimeout(6500)
    const m = await muestras(page)
    const ms = dura(m)
    e(iguales(capsulas(m), texto ? [texto] : []), `dijo ${JSON.stringify(capsulas(m))}`)
    if (texto) e(ms !== null && Math.abs(ms - 3000) <= 400, `duró ${ms} ms`)
    if (texto) e(m.every((x) => x.aviso === null), 'salió un aviso de saldo')
    else e(m.some((x) => x.aviso?.includes('por tu constancia')), 'el día del cobro no cobró: no se midió')
    // La segunda entrada del día.
    await page.reload()
    await lobbyListo(page)
    await page.waitForTimeout(2500)
    e(capsulas(await muestras(page)).length === 0, 'salió en la segunda entrada del día')
    anota('dia', nombre, e.motivos, { ms })
  }))
  const trasLlegada = celda('recordatorio · tras La llegada', ['dia'], async (nombre, con) => {
    const e = junta()
    const { page, vp, banco } = await con(abrir('360x640', { marca: PERFIL_CAP.id }))
    await fase(page, 'espera', 20000)
    await pulsar(page, vp, '[data-accion="llegada-moneda"]')
    await fase(page, 'botones')
    await pulsar(page, vp, '[data-accion="llegada-lobby"]')
    await seVa(page)
    await page.waitForTimeout(5000)
    e(banco.constancia?.racha === 1, 'la entrada de hoy no se marcó: no se midió')
    e(capsulas(await muestras(page)).length === 0, 'salió el día de La llegada')
    anota('dia', nombre, e.motivos)
  })
  const diaDev = [
    ['dia1', 'Día 1 de 3 · vuelve mañana'], ['nueva', 'Racha nueva: día 1 de 3 · vuelve mañana'],
    ['dia2', 'Día 2 de 3 · mañana cobras'], ['dia2hoy', 'Día 2 de 3 · vuelve más tarde y cobras'],
  ].map(([escena, texto]) => celda(`recordatorio 5173 · ?lle=${escena}`, ['dia'], async (nombre, con) => {
    const e = junta()
    const { page } = await con(abrirDev('390x844', `lle=${escena}`))
    await haySi(page, '[data-accion="constancia-recordatorio"]', 30000)
    const dice = capsulas(await muestras(page))
    e(iguales(dice, [texto]), `dijo ${JSON.stringify(dice)}`)
    anota('dia', nombre, e.motivos)
  }))

  // ── 7 · Movimiento reducido ───────────────────────────────────────────────
  const reducida = celda('reducido 390x844', ['regalo'], async (nombre, con) => {
    const e = junta()
    const { page, vp } = await con(abrir('390x844', { marca: PERFIL_CAP.id, reducido: true }))
    await fase(page, 'espera', 20000)
    await pulsar(page, vp, '[data-accion="llegada-moneda"]')
    await fase(page, 'botones')
    await page.waitForTimeout(500)
    const monedas = await page.evaluate(() => [...document.querySelectorAll('.lle-moneda')].filter((x) => getComputedStyle(x).visibility === 'visible').length)
    const r = juzgaRegalo(await muestras(page), e, true)
    e(monedas === 0, `${monedas} monedas a la vista con movimiento reducido`)
    anota('regalo', nombre, e.motivos, r)
  })

  // ── 8 · O1, los 44 y que todo quepa, en los cinco tamaños ─────────────────
  const o1 = Object.keys(VP).flatMap((tam) => [
    celda(`o1 ${tam}`, ['o1'], async (nombre, con) => {
      const e = junta()
      const { page, vp } = await con(abrir(tam, { marca: PERFIL_CAP.id }))
      await fase(page, 'espera', 20000)
      await page.waitForTimeout(700)
      const conSin = (sel) => page.evaluate(CON_Y_SIN, { sel, cajas: CAJAS.toString() })
      // Las cajas sin la capa, al final: quitarla y ponerla repite su entrada.
      const p = await page.evaluate(PIEZAS)
      await page.screenshot({ path: `${OUT}/o1_espera_${tam}.png` })
      const a = await conSin('.lle-raiz')
      await pulsar(page, vp, '[data-accion="llegada-moneda"]')
      await page.waitForSelector('.avs', { timeout: 6000 })
      const avs = await page.evaluate(PIEZAS)
      await fase(page, 'botones')
      await page.waitForTimeout(300)
      const q = await page.evaluate(PIEZAS)
      await page.screenshot({ path: `${OUT}/o1_botones_${tam}.png` })
      const b = await conSin('.lle-raiz')
      const dEspera = delta(a.sin, a.con), dBotones = delta(b.sin, b.con), dDentro = delta(p.cajas, q.cajas)
      e(a.piezas === 1 && b.piezas === 1, 'no había una capa que medir')
      e(dEspera.max === 0 && dBotones.max === 0, `La llegada mueve el lobby: ${JSON.stringify([dEspera, dBotones])}`)
      e(dDentro.max === 0, `al salir los botones se mueve ${JSON.stringify(dDentro)}`)
      const todas = Object.entries(q.cajas)
      for (const [k, c] of todas) e(dentro(c, q.ventana), `${k} fuera de la pantalla (${c})`)
      todas.forEach(([k, c], i) => todas.slice(i + 1).forEach(([k2, c2]) => e(!pisa(c, c2), `${k} pisa ${k2}`)))
      for (const [k, t] of [...Object.entries(p.textos), ...Object.entries(q.textos)]) e(!t.corta, `${k}: texto cortado`)
      for (const [k, c] of todas) e(!pisa(c, q.pildora) && !pisa(c, avs.aviso), `${k} pisa la píldora o el aviso de saldo`)
      e(dentro(avs.aviso, avs.ventana), `el aviso de saldo fuera de la pantalla (${avs.aviso})`)
      const medida = (c) => [c[2] - c[0], c[3] - c[1]].map((v) => Math.round(v * 10) / 10)
      for (const x of [{ rotulo: 'la moneda', ...p.moneda }, ...q.botones]) {
        const [w, h] = medida(x.caja)
        e(w >= 44 - 0.01 && h >= 44 - 0.01 && x.toca, `«${x.rotulo}»: ${w}×${h}, toca ${x.toca}`)
      }
      // Cerrada, el lobby es el de una cuenta que nunca la tuvo (el de después de recargar).
      await pulsar(page, vp, '[data-accion="llegada-lobby"]')
      await seVa(page)
      await page.waitForFunction(() => !document.querySelector('.avs'), null, { timeout: 8000 })
      const cerrada = await page.evaluate(CAJAS)
      await page.reload()
      await lobbyListo(page)
      await page.waitForTimeout(1200)
      const dSinElla = delta(await page.evaluate(CAJAS), cerrada)
      e(dSinElla.max === 0, `el lobby tras cerrarla no es el de siempre: ${JSON.stringify(dSinElla)}`)
      anota('o1', nombre, e.motivos, { botones: q.botones.map((x) => [x.rotulo, ...medida(x.caja)]), moneda: medida(p.moneda.caja) })
    }),
    celda(`o1 recordatorio ${tam}`, ['o1'], async (nombre, con) => {
      const e = junta()
      // El texto más largo: racha nueva, de madrugada.
      const { page } = await con(abrir(tam, { saldo: 5000, racha: [2, 2], adelantado: true }))
      await page.waitForSelector('[data-accion="constancia-recordatorio"]', { timeout: 20000 })
      await page.waitForTimeout(400)
      const c = await page.evaluate(CAPSULA)
      await page.screenshot({ path: `${OUT}/o1_recordatorio_${tam}.png` })
      const d = await page.evaluate(CON_Y_SIN, { sel: '.lle-rec, .lle-destello', cajas: CAJAS.toString() })
      const dif = delta(d.sin, d.con)
      e(d.piezas === 2 && !!c, `piezas del recordatorio: ${d.piezas}`)
      e(dif.max === 0, `el recordatorio mueve el lobby: ${JSON.stringify(dif)}`)
      e(c?.texto === 'Racha nueva: día 1 de 3 · vuelve más tarde', `dice «${c?.texto}»`)
      e(!!c && dentro(c.caja, c.ventana) && !c.corta && c.bajo && c.sinToques, `la cápsula: ${JSON.stringify(c)}`)
      anota('o1', nombre, e.motivos, { caja: c?.caja })
    }),
  ])

  // ── La corrida ────────────────────────────────────────────────────────────
  const todas = [elBautizo, aprende, sala, salaDev, mia, ...viejas, ...invitados, ...diaCon, trasLlegada, ...diaDev, reducida, ...o1]
  const suyas = nombreControl === 'mia-antes' ? [mia] : nombreControl === 'se-repite' ? [elBautizo] : nombreControl === 'por-saldo' ? viejas : todas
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
  console.log(`── LLE${control ? ` · control ${nombreControl}` : ''} · ${verde ? 'VERDE' : 'ROJO'} · ${Object.entries(resumen).map(([k, v]) => `${k} ${v ? '✓' : '✗'}`).join(' · ')} · ${(ms / 1000).toFixed(0)} s`)
  for (const p of exigidas) for (const x of (puertas[p] ?? []).filter((c) => !c.ok)) console.log(`    ✗ lle.${p} · ${x.celda}: ${x.motivos.join(' | ')}`)
  for (const x of errores.slice(0, 12)) console.log(`    ✗ consola · ${x}`)
  return { verde, ms, control: nombreControl || null, resumen, puertas, errores }
}
