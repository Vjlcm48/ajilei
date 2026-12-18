// ── NOC-1 · T1 §C.4 · `diagDSK noc` · la Noche en el lobby, la mesa y la victoria ────────
// Ficha: AJILEI_NOC-1_T1_v1.0.md §C.4; NOC-2: AJILEI_NOC-2_Tanda_v1.0.md §3 (tramo C), que
// recablea el lobby a la frase tocable y su hoja. Vive en su módulo, como `rnk` y `lec`;
// diagDSK solo lo llama y lee su veredicto por `verde`.
//
// DOS SERVIDORES. La franja y la hoja se miden contra el BUNDLE REAL (4173, `vite preview`)
// con la sesión simulada de `contextoCap` y el banco imitado por contexto, que contesta
// `noche_estado()` con la fila que se le fije (`src/dev/nocheImitada.js`, ESTADOS_NOC: los
// momentos de la NOC-2): así el temporizador se instrumenta sobre el trozo `noche` que sale a
// producción. El aparato va en la zona de Chicago (CDP, como `lle`) salvo la celda de Madrid:
// los textos esperados son los de esa zona. La pastilla y la victoria, contra 5173 con bypass
// (`?pvp=<escena>&noc=mano`: el árbitro real en memoria congela cada mano como de Noche).
//
// LAS PUERTAS (cada una mide lo que dice; una celda sin medir es roja):
//   noc-franja        en las 8 celdas de la lámina (360×640, 640×360, 844×390, 412×915,
//                     915×412, 1024×768 y 1366×768 con A′, 1920×1080): la franja es un
//                     <button> con `data-noc-momento` en sus cuatro valores (semana, manana,
//                     sabado, encendida) y el texto de cada momento (semana, viernes, sábado,
//                     encendida y el sábado después de cerrar); cabe (dentro de la pantalla,
//                     sin cortarse, sin pisar los CTA ni la barra de abajo); MIDE LO MISMO DE
//                     ALTO en todos los momentos; su llegada (1,5 s de red), los momentos y
//                     apagarla no mueven ninguna caja del lobby (los dos botones, con su `top`),
//                     que mide lo mismo que sin la ranura; la ranura es hija de `.lob-accion`;
//                     `apagada` no monta nada. El contador del sábado guarda su ancho («2 h 10
//                     min», «1 h», «9 min»: ni él ni la franja cambian de caja). En 360×640 y
//                     1366×768, el cambio en vivo por el temporizador (11 → 10 min; sábado →
//                     encendida) tampoco mueve nada. En 360×640, con el reloj del aparato dos
//                     días adelantado el texto es el mismo, y el «Quedan…» de la hoja también
//                     (INV-92). En 360×640, en la zona de Madrid, los textos de Madrid.
//   noc-temporizador  instrumentado sobre el trozo (`setTimeout` envuelto, por la línea de la
//                     pila que lo arma): como mucho UN `setTimeout` vivo de la franja en todo
//                     momento (también con la hoja abierta, tras tres vueltas al primer plano
//                     y tras despertar); semana, mañana y encendida duermen 60 s o más; el
//                     sábado, hasta el cambio de minuto (59–60 s); cada vuelta al primer plano
//                     vuelve a preguntar (una llamada a `noche_estado` por vuelta); ni
//                     `setInterval`; `requestAnimationFrame` solo el de nacer la hoja (uno);
//                     apagada, ninguno
//   noc-hoja          en las 8 celdas: el toque abre la hoja (diálogo dentro de la pantalla) y
//                     no mueve ninguna caja del lobby; la ✕, `Escape` y el velo la cierran y el
//                     foco vuelve a la franja; encendida dice «Quedan 2 h 30 min». En 360×640 y
//                     1366×768, su botón la cierra y lleva a «Jugar contra jugadores» (`.sal`);
//                     con Mia y el aviso de la racha en pantalla, los dos se esconden mientras
//                     está abierta; al cerrarla Mia vuelve, y el aviso también si aún le queda
//                     tiempo (si ya se fue, eso no se mide)
//   noc-anim          el latido de la pastilla solo en sábado y encendida; el brillo del hilo
//                     solo con la hoja encendida; con `prefers-reduced-motion` nada de la franja
//                     ni de la hoja se anima (ni animación ni transición)
//   noc-pastilla      mesas de 5 y de 2 en 360×640, 360×740 y 740×360 (pantalla completa),
//                     640×360, 412×915, 1366×768 y 1920×1080, en `turno-propio`: «Noche ×2»
//                     colgada de `.game-table-screen`, dentro de la pantalla, sin cortar el
//                     óvalo, los rivales, la cabecera, el bote ni nada que pida un gesto; z 22,
//                     por debajo de las burbujas (`--dsk-u2-bub-z`)
//   noc-victoria      `final-paso` en la mesa de 2 (la partida jugada delante de la mesa):
//                     «Puntos obtenidos» es el doble que sin Noche, con el sello «×2», y ni el
//                     rótulo ni la cifra ni las demás filas se mueven (360×640, 640×360,
//                     1366×768)
//   noc-sin           fuera de la Noche: ni pastilla (mesas de 2 y 5) ni sello, y la cifra es
//                     la de siempre
//
// CONTROLES ROJOS (`NOC_CONTROL=<control>`, cada puerta en rojo una vez a propósito):
//   ranura-en-flujo  la ranura pasa al flujo (`position: static`)           → noc-franja
//   franja-crece     la pastilla encendida gana 3 px arriba y abajo          → noc-franja
//   sin-limpiar      el trozo servido sin `clearTimeout`                    → noc-temporizador
//   hoja-sin-cerrar  la ✕ y el velo sin toques y `Escape` no reconocido     → noc-hoja
//   latido-siempre   la pastilla late en todos los momentos                 → noc-anim
//   pastilla-encima  la pastilla con z 30, encima de las burbujas           → noc-pastilla
//   sello-en-flujo   el sello pasa al flujo de la cifra                     → noc-victoria
//   noche-siempre    las escenas «sin Noche» se piden con `noc=mano`        → noc-sin
import { contextoCap } from '../cap/capMesa.mjs'
import { sembrarAzar } from '../arnes/siembra.mjs'
import { recordatorioReal } from '../arnes/comun.mjs'
import { crearBanco, sumarDias } from '../../src/dev/bancoImitado.js'
import { DESDE_NOC, HASTA_NOC, ESTADOS_NOC } from '../../src/dev/nocheImitada.js'

const CONTROL = process.env.NOC_CONTROL || null
const CONTROLES = ['ranura-en-flujo', 'franja-crece', 'sin-limpiar', 'hoja-sin-cerrar', 'latido-siempre', 'pastilla-encima', 'sello-en-flujo', 'noche-siempre']
const CSS_CONTROL = {
  'franja-crece': '.lobby .noc2-toque[data-noc-momento="encendida"] .noc2-pas{padding-top:3px;padding-bottom:3px}',
  'latido-siempre': '.lobby .noc2-toque .noc2-pas{animation:noc2-latido 2s ease-in-out infinite}',
  'hoja-sin-cerrar': '.lobby .noc2-velo,.lobby .noc2-hoja .mp-cerrar{pointer-events:none}',
}
const TOL = 0.5
const MIN = 60 * 1000, HORA = 60 * MIN, DIA = 24 * HORA

const CELDAS_LOB = [
  { w: 360, h: 640, movil: true }, { w: 640, h: 360, movil: true }, { w: 844, h: 390, movil: true },
  { w: 412, h: 915, movil: true }, { w: 915, h: 412, movil: true }, { w: 1024, h: 768, movil: false },
  { w: 1366, h: 768, movil: false }, { w: 1920, h: 1080, movil: false },
]
// Los momentos que recorre cada celda: el estado imitado, el `data-noc-momento` y el texto
// que tiene que salir en la zona de Chicago y en la de Madrid. Escritos a mano: no salen
// del núcleo que miden.
const MOMENTOS = [
  { estado: 'semana', momento: 'semana', chicago: 'La Noche · sáb 4 pm · en 4 días', madrid: 'La Noche · sáb 11 pm · en 4 días' },
  { estado: 'viernes', momento: 'manana', chicago: 'La Noche · sáb 4 pm · mañana', madrid: 'La Noche · sáb 11 pm · mañana' },
  { estado: 'sabado', momento: 'sabado', chicago: 'La Noche · hoy 4 pm · faltan 2 h 10 min', madrid: 'La Noche · hoy 11 pm · faltan 2 h 10 min' },
  { estado: 'encendida', momento: 'encendida', chicago: 'La Noche está encendida · hasta las 8 pm', madrid: 'La Noche está encendida · hasta las 3 am' },
  { estado: 'despues', momento: 'semana', chicago: 'La Noche · sáb 4 pm · en 7 días', madrid: 'La Noche · sáb 11 pm · en 6 días' },
]
const LATE = new Set(['sabado', 'encendida'])
// El contador del sábado: tres anchos de texto, la misma caja.
const CONTADOR = [[130, '2 h 10 min'], [60, '1 h'], [9, '9 min']]
const CELDAS_MESA = [
  { w: 360, h: 640, movil: true }, { w: 360, h: 740, movil: true, nota: 'pantalla completa' },
  { w: 640, h: 360, movil: true }, { w: 740, h: 360, movil: true, nota: 'pantalla completa' },
  { w: 412, h: 915, movil: true }, { w: 1366, h: 768, movil: false }, { w: 1920, h: 1080, movil: false },
]
const CELDAS_VIC = [{ w: 360, h: 640, movil: true }, { w: 640, h: 360, movil: true }, { w: 1366, h: 768, movil: false }]
const id = (c) => `${c.w}x${c.h}`
const norm = (s) => (s == null ? s : s.replace(/[\s  ]+/g, ' ').trim())
const corto = (e) => String(e?.message || e).split('\n')[0].slice(0, 160)

// Filas a mano (el sábado a otra distancia; la que corre con el reloj).
const sabadoA = (min) => () => ({ activa: false, desde: DESDE_NOC, hasta: HASTA_NOC, proxima_desde: DESDE_NOC, ahora: DESDE_NOC - min * MIN, proxima_hasta: HASTA_NOC })
const sabadoMs = (ms) => () => ({ activa: false, desde: DESDE_NOC, hasta: HASTA_NOC, proxima_desde: DESDE_NOC, ahora: DESDE_NOC - ms, proxima_hasta: HASTA_NOC })
const queCorre = (faltaMs) => {
  const t0 = Date.now()
  return () => {
    const a = DESDE_NOC - faltaMs + (Date.now() - t0)
    return a < DESDE_NOC
      ? { activa: false, desde: DESDE_NOC, hasta: HASTA_NOC, proxima_desde: DESDE_NOC, ahora: a, proxima_hasta: HASTA_NOC }
      : { activa: true, desde: DESDE_NOC, hasta: HASTA_NOC, proxima_desde: DESDE_NOC + 7 * DIA, ahora: a, proxima_hasta: HASTA_NOC + 7 * DIA }
  }
}

// ── En la página ────────────────────────────────────────────────────────────
// Las cajas del lobby que no pueden moverse (el isotipo no: su animación es infinita). El
// primer `.lob-cta-jugadores` es el del lobby: el de la hoja va después, en su portal.
const CAJAS_LOB = () => {
  const q = ['main.lobby', '.lob-top', '.lob-centro', '.lob-marca', '.lob-accion', '.lob-cta-ia', '.lob-cta-jugadores', '.lob-nav',
    ...[0, 1, 2].map((i) => `.lob-nav .lob-nav-btn:nth-child(${i + 1})`)]
  const r = (el) => { const b = el.getBoundingClientRect(); return [b.left, b.top, b.width, b.height].map((v) => Math.round(v * 100) / 100) }
  const out = {}
  for (const s of q) { const el = document.querySelector(s); out[s] = el ? r(el) : null }
  out.scroll = [document.documentElement.scrollWidth, document.documentElement.scrollHeight]
  return out
}

const FRANJA = () => {
  const f = document.querySelector('.lobby .noc-franja')
  const ranura = document.querySelector('.lobby .noc-ranura')
  const caja = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height } }
  const txt = f?.querySelector('.noc-franja-txt')
  return {
    hay: !!f,
    boton: f?.tagName === 'BUTTON',
    texto: txt?.textContent ?? null,
    momento: f?.dataset.nocMomento ?? null,
    caja: caja(f),
    resto: caja(f?.querySelector('.noc2-resto')),
    restoTxt: f?.querySelector('.noc2-resto')?.textContent ?? null,
    // NOC-2: el botón es `overflow: visible` y su zona táctil (`::after`, ±8 px) desborda a
    // propósito; lo que se corta (con «…») es el texto.
    corta: txt ? txt.scrollWidth > txt.clientWidth + 0.5 : !!f,
    padre: ranura?.parentElement?.className ?? null,
    hijaDeMain: !!document.querySelector('main.lobby > .noc-ranura'),
    hijosRanura: ranura?.childElementCount ?? null,
    ia: caja(document.querySelector('.lob-cta-ia')),
    jug: caja(document.querySelector('.lob-cta-jugadores')),
    nav: caja(document.querySelector('.lob-nav')),
    top: caja(document.querySelector('.lob-top')),
    vw: innerWidth, vh: innerHeight,
  }
}

const HOJA = () => {
  const h = document.querySelector('.lobby .noc2-hoja')
  const v = document.querySelector('.lobby .noc2-velo')
  const vis = (s) => { const el = document.querySelector(s); return el ? getComputedStyle(el).visibility : null }
  const b = h?.getBoundingClientRect()
  return {
    hay: !!h,
    abierta: !!h?.classList.contains('is-on'),
    velo: !!v?.classList.contains('is-on'),
    dialogo: h?.getAttribute('role') === 'dialog',
    dentro: b ? b.left >= -0.5 && b.top >= -0.5 && b.right <= innerWidth + 0.5 && b.bottom <= innerHeight + 0.5 : false,
    caja: b ? [b.left, b.top, b.width, b.height].map((x) => Math.round(x * 10) / 10) : null,
    tipo: h?.dataset.nocHoja ?? null,
    gris: h?.querySelector('.noc2-gris')?.textContent ?? null,
    brillo: !!h?.querySelector('.noc2-brillo'),
    focoEnFranja: document.activeElement === document.querySelector('.lobby .noc-franja'),
    mia: vis('.mia-capa'),
    rec: vis('.lle-rec'),
    destello: vis('.lle-destello'),
  }
}

// Lo que se anima dentro de la franja y de la hoja: animaciones CSS (con su nombre) y
// transiciones, también las de los pseudoelementos (el brillo vive en un `::before`).
const ANIMS = () => {
  const nuestro = (el) => !!el?.closest?.('.lobby .noc-ranura, .lobby .noc2-hoja, .lobby .noc2-velo')
  return document.getAnimations().filter((a) => a.playState === 'running' && nuestro(a.effect?.target)).map((a) => ({
    tipo: a.animationName ? 'anim' : 'trans',
    nombre: a.animationName || a.transitionProperty || '?',
    en: String(a.effect.target.className || a.effect.target.tagName).split(' ')[0] + (a.effect.pseudoElement || ''),
  }))
}

// El instrumento de `noc-temporizador`: envuelve los relojes del navegador y cuenta los que
// arma el trozo de la franja, por la línea de la pila que los llama (`NocheFranja-*.js`).
function instrumentoRelojes() {
  const sT = window.setTimeout, cT = window.clearTimeout, sI = window.setInterval, rAF = window.requestAnimationFrame
  const vivos = new Map()
  const reg = { armados: [], disparos: 0, intervalos: 0, raf: 0, maxVivos: 0 }
  const delTrozo = () => /NocheFranja-[\w-]+\.js/.test((new Error().stack || '').split('\n')[3] || '')
  window.setTimeout = function (fn, ms, ...a) {
    const nuestro = delTrozo()
    const id = sT.call(window, function (...b) {
      if (nuestro) { vivos.delete(id); reg.disparos++ }
      return typeof fn === 'function' ? fn.apply(this, b) : undefined
    }, ms, ...a)
    if (nuestro) { vivos.set(id, ms); reg.armados.push(ms); reg.maxVivos = Math.max(reg.maxVivos, vivos.size) }
    return id
  }
  window.clearTimeout = function (id) { vivos.delete(id); return cT.call(window, id) }
  window.setInterval = function (...a) { if (delTrozo()) reg.intervalos++; return sI.apply(window, a) }
  window.requestAnimationFrame = function (fn) { if (delTrozo()) reg.raf++; return rAF.call(window, fn) }
  window.__nocRelojes = () => ({ vivos: vivos.size, maxVivos: reg.maxVivos, armados: [...reg.armados], disparos: reg.disparos, intervalos: reg.intervalos, raf: reg.raf })
}

const PASTILLA = () => {
  const p = document.querySelector('.noc-pastilla')
  const visible = (el) => { const b = el.getBoundingClientRect(); const c = getComputedStyle(el); return b.width > 1 && b.height > 1 && c.visibility === 'visible' && c.display !== 'none' }
  const caja = (el) => { const b = el.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom } }
  const cruza = (a, b) => a.l < b.r - 0.5 && a.r > b.l + 0.5 && a.t < b.b - 0.5 && a.b > b.t + 0.5
  const pantalla = document.querySelector('.game-table-screen')
  if (!p) return { hay: false }
  const c = caja(p)
  const obst = ['.center-zone', '.opp-panel', '.ai-zone', '.table-title', '.hand-badge', '.mute-button', '.btn-leave', '.pot-box',
    'button', '[role="button"]', '.playing-card']
  const choques = []
  for (const s of obst) {
    for (const el of document.querySelectorAll(`.game-table-screen ${s}`)) {
      if (el === p || p.contains(el) || !visible(el)) continue
      if (cruza(c, caja(el))) choques.push(`${s}${el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : ''}`)
    }
  }
  const cs = getComputedStyle(p)
  const bub = parseFloat(getComputedStyle(pantalla).getPropertyValue('--dsk-u2-bub-z'))
  return {
    hay: true,
    texto: p.textContent,
    banda: p.dataset.nocBanda ?? null,
    padre: p.parentElement === pantalla,
    dentro: c.l >= 0 && c.t >= 0 && c.r <= innerWidth && c.b <= innerHeight,
    choques: [...new Set(choques)],
    z: parseFloat(cs.zIndex), pos: cs.position, bub,
    caja: [c.l, c.t, c.r - c.l, c.b - c.t].map((v) => Math.round(v * 10) / 10),
  }
}

const VICTORIA = () => {
  const fila = [...document.querySelectorAll('.cel-detalle .cel-linea-alta')].find((x) => x.querySelector('dt')?.textContent.trim() === 'Puntos obtenidos')
  if (!fila) return { hay: false }
  const r = (el) => { const b = el.getBoundingClientRect(); return [b.left, b.top, b.width, b.height].map((v) => Math.round(v * 100) / 100) }
  const dt = fila.querySelector('dt'), dd = fila.querySelector('dd'), sello = dd.querySelector('.noc-sello')
  const cifra = Number([...dd.childNodes].filter((n) => n.nodeType === 3).map((n) => n.nodeValue).join('').trim())
  const filas = [...document.querySelectorAll('.cel-detalle .cel-rubro')].map(r)
  const sb = sello?.getBoundingClientRect(), tb = dt.getBoundingClientRect()
  return {
    hay: true, cifra, sello: sello?.textContent ?? null,
    dt: r(dt), ddTop: r(dd)[1], ddAlto: r(dd)[3], ddDer: Math.round(dd.getBoundingClientRect().right * 100) / 100, filas,
    selloLibre: sb ? sb.left >= tb.right - 0.5 || sb.bottom <= tb.top || sb.top >= tb.bottom : null,
    visible: parseFloat(getComputedStyle(fila).opacity) > 0.98,
  }
}

const QUIETA = () => document.getAnimations().filter((a) => a.playState === 'running' && Number.isFinite(a.effect?.getComputedTiming?.().endTime)).length

// ── Lo que se compara en el arnés ───────────────────────────────────────────
const mismas = (a, b) => {
  const dif = []
  for (const k of Object.keys(a)) {
    const x = a[k], y = b[k]
    if (x === null || y === null || x === undefined || y === undefined) { if (x !== y) dif.push(`${k}: ${x} → ${y}`); continue }
    if (x.some((v, i) => Math.abs(v - y[i]) > TOL)) dif.push(`${k}: ${x.join(',')} → ${y.join(',')}`)
  }
  return dif
}
const cabe = (f) => {
  const m = []
  if (!f.hay) return ['sin franja']
  if (!f.boton) m.push('no es un <button>')
  if (f.corta) m.push('se corta')
  if (f.caja.l < -TOL || f.caja.r > f.vw + TOL || f.caja.t < -TOL || f.caja.b > f.vh + TOL) m.push('fuera de la pantalla')
  const cruza = (a, b) => a && b && a.l < b.r - TOL && a.r > b.l + TOL && a.t < b.b - TOL && a.b > b.t + TOL
  for (const k of ['ia', 'jug', 'nav', 'top']) if (cruza(f.caja, f[k])) m.push(`pisa ${k}`)
  if (f.padre !== 'lob-accion') m.push(`ranura en «${f.padre}»`)
  if (f.hijaDeMain) m.push('ranura hija de main.lobby')
  return m
}
const latidos = (anims) => anims.filter((a) => a.nombre === 'noc2-latido').length
const brillos = (anims) => anims.filter((a) => a.nombre === 'noc2-brillo').length

export async function runNoc(browser, { base, baseDev }) {
  const t0 = Date.now()
  if (CONTROL && !CONTROLES.includes(CONTROL)) throw new Error(`NOC_CONTROL desconocido: ${CONTROL} (${CONTROLES.join(', ')})`)
  const puertas = { 'noc-franja': [], 'noc-temporizador': [], 'noc-hoja': [], 'noc-anim': [], 'noc-pastilla': [], 'noc-victoria': [], 'noc-sin': [] }
  const anota = (p, ok, celda, detalle) => puertas[p].push({ ok: !!ok, celda, detalle })
  const errores = []

  // Un lobby del bundle real con su banco. `antes` corre antes de la carga (relojes, rutas).
  const abrirLobby = async (c, banco, { antes = null, zona = 'America/Chicago', reducido = false } = {}) => {
    // La primera respuesta tarda 1,5 s (la red lenta: se mide el lobby antes de que llegue);
    // las demás, al momento.
    const billetera = { banco, retrasos: { noche_estado: { ms: 1500, veces: 1 } } }
    const { ctx, page, errores: e } = await contextoCap(browser, { w: c.w, h: c.h, dpr: 1, movil: c.movil }, base, { billetera })
    const cdp = await ctx.newCDPSession(page)
    await cdp.send('Emulation.setTimezoneOverride', { timezoneId: zona })
    if (reducido) await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.addInitScript(instrumentoRelojes)
    const llamadas = { n: 0 }
    page.on('request', (r) => { if (r.url().includes('/rpc/noche_estado')) llamadas.n++ })
    if (CONTROL === 'sin-limpiar' || CONTROL === 'hoja-sin-cerrar') {
      await page.route(/\/assets\/NocheFranja-[\w-]+\.js$/, async (route) => {
        const r = await route.fetch()
        const js = await r.text()
        route.fulfill({ response: r, body: CONTROL === 'sin-limpiar' ? js.replaceAll('clearTimeout(', 'void(') : js.replaceAll('`Escape`', '`Escape·`').replaceAll('"Escape"', '"Escape·"') })
      })
    }
    if (antes) await antes(page)
    await page.goto(base)
    await page.waitForSelector('main.lobby .lob-cta-jugadores', { timeout: 20000 })
    if (CSS_CONTROL[CONTROL]) await page.addStyleTag({ content: CSS_CONTROL[CONTROL] })
    await page.mouse.move(2, 2)
    return { ctx, page, errores: e, llamadas }
  }
  const alPrimerPlano = (page) => page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  const esperaTexto = async (page, cumple, ms = 4000) => {
    const fin = Date.now() + ms
    let f = await page.evaluate(FRANJA)
    while (!cumple(f) && Date.now() < fin) { await page.waitForTimeout(100); f = await page.evaluate(FRANJA) }
    return f
  }
  const esperaHoja = async (page, abierta, ms = 2500) => {
    const fin = Date.now() + ms
    let h = await page.evaluate(HOJA)
    while (h.abierta !== abierta && Date.now() < fin) { await page.waitForTimeout(50); h = await page.evaluate(HOJA) }
    return h
  }
  // Abre la hoja con un toque en la franja (si ya estaba abierta, no la toca).
  const abreHoja = async (page) => {
    if (!(await page.evaluate(HOJA)).abierta) await page.locator('.lobby .noc-franja').click({ timeout: 3000 })
    const h = await esperaHoja(page, true)
    await page.waitForTimeout(450)   // la subida de 12 px de la caja (la del ⚙)
    return { ...(await page.evaluate(HOJA)), abrio: h.abierta }
  }
  const FORMAS_DE_CERRAR = {
    '✕': (page) => page.locator('.lobby .noc2-hoja [data-accion="noc-cerrar"]').click({ timeout: 2500 }),
    Escape: (page) => page.keyboard.press('Escape'),
    velo: (page) => page.locator('.lobby .noc2-velo').click({ position: { x: 4, y: 40 }, timeout: 2500 }),
  }
  const cierraCon = async (page, forma) => {
    try { await FORMAS_DE_CERRAR[forma](page) } catch (e) { return { cerro: false, motivo: corto(e) } }
    const h = await esperaHoja(page, false)
    await page.waitForTimeout(350)
    const d = await page.evaluate(HOJA)
    return { cerro: !h.abierta, foco: d.focoEnFranja, velo: d.velo }
  }
  const mueve = async (page, antes) => mismas(antes, await page.evaluate(CAJAS_LOB))

  // ── noc-franja, noc-temporizador, noc-hoja y noc-anim, celda a celda ──────
  for (const c of CELDAS_LOB) {
    const banco = crearBanco()
    banco.fijarNoche(ESTADOS_NOC.semana)
    const conCta = c.w === 360 || c.w === 1366
    let s = null
    try {
      s = await abrirLobby(c, banco)
      const { page } = s
      await page.waitForTimeout(500)
      const antes = await page.evaluate(CAJAS_LOB)            // la respuesta aún no llegó (1,5 s)
      if ((await page.evaluate(FRANJA)).hay) throw new Error('la franja llegó antes de medir el lobby sin ella (sin medir)')
      let f = await esperaTexto(page, (x) => x.hay)
      if (CONTROL === 'ranura-en-flujo') {
        await page.addStyleTag({ content: '.lobby .noc-ranura{position:static}' })
        await page.waitForTimeout(100)
      }
      const dLlega = await mueve(page, antes)
      // Sin la ranura: el lobby de hoy.
      const llego = await page.evaluate(CAJAS_LOB)
      const sinRanura = await page.evaluate((fn) => {
        const r = document.querySelector('.lobby .noc-ranura'); const p = r.parentElement; const sig = r.nextSibling
        r.remove(); const out = (0, eval)(`(${fn})`)(); p.insertBefore(r, sig); return out
      }, CAJAS_LOB.toString())
      const dHoy = mismas(sinRanura, llego)

      // Los momentos: texto, botón, alto, cajas, latido y el reloj que arma cada uno.
      const porMomento = []
      const fallos = [], fT = [], fA = []
      for (const mo of MOMENTOS) {
        const armados0 = (await page.evaluate(() => window.__nocRelojes())).armados.length
        banco.fijarNoche(ESTADOS_NOC[mo.estado])
        await alPrimerPlano(page)
        f = await esperaTexto(page, (x) => norm(x.texto) === mo.chicago && x.momento === mo.momento)
        await page.waitForTimeout(650)            // el fundido de la pastilla (0,5 s)
        const anims = await page.evaluate(ANIMS)
        const rel = await page.evaluate(() => window.__nocRelojes())
        porMomento.push({ mo, f, anims, reloj: rel.armados.slice(armados0).at(-1) })
        if (f.momento !== mo.momento) fallos.push(`${mo.estado}: data-noc-momento «${f.momento}»`)
        if (norm(f.texto) !== mo.chicago) fallos.push(`${mo.estado}: «${norm(f.texto)}», esperado «${mo.chicago}»`)
        for (const m of cabe(f)) fallos.push(`${mo.estado}: ${m}`)
        const d = await mueve(page, antes)
        if (d.length) fallos.push(`${mo.estado} mueve: ${d.join(' · ')}`)
        const late = latidos(anims)
        if (LATE.has(mo.momento) ? late !== 1 : late !== 0) fA.push(`${mo.estado}: ${late} latido(s)`)
        if (brillos(anims)) fA.push(`${mo.estado}: brillo con la hoja cerrada`)
      }
      const momentosVistos = new Set(porMomento.map((x) => x.f.momento))
      for (const v of ['semana', 'manana', 'sabado', 'encendida']) if (!momentosVistos.has(v)) fallos.push(`sin el momento «${v}»`)
      const altos = porMomento.map((x) => x.f.caja?.h ?? NaN)
      if (Math.max(...altos) - Math.min(...altos) > TOL || altos.some((h) => !Number.isFinite(h))) {
        fallos.push(`el alto cambia con el momento: ${porMomento.map((x) => `${x.mo.estado} ${x.f.caja?.h?.toFixed(2)}`).join(', ')}`)
      }
      for (const x of porMomento) {
        const ms = x.reloj
        if (!Number.isFinite(ms)) fT.push(`${x.mo.estado}: ningún reloj armado (sin medir)`)
        else if (x.mo.momento === 'sabado' ? !(ms >= 59000 && ms <= 60000) : ms < 60000) fT.push(`${x.mo.estado}: reloj de ${Math.round(ms)} ms`)
      }

      // El contador del sábado: tres anchos de texto, la misma caja.
      const cont = []
      for (const [min, txt] of CONTADOR) {
        banco.fijarNoche(sabadoA(min))
        await alPrimerPlano(page)
        const x = await esperaTexto(page, (y) => norm(y.restoTxt) === txt)
        cont.push({ txt, ok: norm(x.restoTxt) === txt, resto: x.resto, caja: x.caja })
      }
      for (const x of cont) {
        if (!x.ok || !x.resto) { fallos.push(`contador «${x.txt}»: no salió (sin medir)`); continue }
        const r0 = cont[0].resto, c0 = cont[0].caja
        if (Math.abs(x.resto.w - r0.w) > TOL || Math.abs(x.resto.l - r0.l) > TOL) fallos.push(`contador «${x.txt}» ${x.resto.w.toFixed(2)} de ancho (con «${cont[0].txt}» ${r0.w.toFixed(2)})`)
        if (Math.abs(x.caja.l - c0.l) > TOL || Math.abs(x.caja.w - c0.w) > TOL || Math.abs(x.caja.h - c0.h) > TOL) fallos.push(`contador «${x.txt}» mueve la franja (${x.caja.l.toFixed(1)},${x.caja.w.toFixed(1)})`)
      }

      // Relojes y consultas: tres vueltas al primer plano, tres preguntas.
      const n0 = s.llamadas.n
      for (let i = 0; i < 3; i++) { await alPrimerPlano(page); await page.waitForTimeout(150) }
      await page.waitForTimeout(600)
      const vueltas = s.llamadas.n - n0
      const relojesVivo = await page.evaluate(() => window.__nocRelojes())
      if (vueltas !== 3) fT.push(`tres vueltas al primer plano, ${vueltas} consulta(s)`)

      // La hoja: abrir, y cerrar con la ✕, `Escape` y el velo.
      banco.fijarNoche(ESTADOS_NOC.semana)
      await alPrimerPlano(page)
      await esperaTexto(page, (x) => norm(x.texto) === MOMENTOS[0].chicago)
      const fH = []
      const rafAntes = (await page.evaluate(() => window.__nocRelojes())).raf
      if (rafAntes) fT.push(`requestAnimationFrame antes de abrir la hoja: ${rafAntes}`)
      const cerrados = []
      for (const forma of Object.keys(FORMAS_DE_CERRAR)) {
        const h = await abreHoja(page)
        if (!h.abrio) { fH.push(`${forma}: el toque no abrió la hoja`); continue }
        if (!h.dialogo) fH.push('la hoja no es un diálogo')
        if (!h.dentro) fH.push(`la hoja se sale de la pantalla (${h.caja})`)
        if (h.tipo !== 'proxima') fH.push(`la hoja de la semana dice «${h.tipo}»`)
        const d = await mueve(page, antes)
        if (d.length) fH.push(`con la hoja abierta se mueve: ${d.join(' · ')}`)
        const anims = await page.evaluate(ANIMS)
        if (brillos(anims)) fA.push('brillo con la hoja de la semana')
        const r = await cierraCon(page, forma)
        cerrados.push(`${forma} ${r.cerro ? '✓' : '✗'}`)
        if (!r.cerro) fH.push(`${forma} no la cierra${r.motivo ? ` (${r.motivo})` : ''}`)
        else if (!r.foco) fH.push(`${forma}: el foco no vuelve a la franja`)
        if ((await page.evaluate(HOJA)).abierta) { await page.keyboard.press('Escape'); await page.evaluate(() => document.querySelector('.lobby .noc2-velo')?.click()); await page.waitForTimeout(300) }
      }
      const rafHoja = (await page.evaluate(() => window.__nocRelojes())).raf
      if (rafHoja > 1) fT.push(`requestAnimationFrame del trozo: ${rafHoja} (solo el de nacer la hoja)`)

      // La hoja encendida: «Quedan…» y el brillo del hilo.
      banco.fijarNoche(ESTADOS_NOC.encendida)
      await alPrimerPlano(page)
      await esperaTexto(page, (x) => x.momento === 'encendida')
      const he = await abreHoja(page)
      const animsE = await page.evaluate(ANIMS)
      const relHoja = await page.evaluate(() => window.__nocRelojes())
      if (!he.abrio) fH.push('encendida: el toque no abrió la hoja')
      else {
        if (he.tipo !== 'encendida') fH.push(`la hoja encendida dice «${he.tipo}»`)
        if (norm(he.gris) !== 'Quedan 2 h 30 min') fH.push(`encendida: «${norm(he.gris)}»`)
        if (!he.dentro) fH.push(`la hoja encendida se sale (${he.caja})`)
        if (brillos(animsE) !== 1) fA.push(`hoja encendida: ${brillos(animsE)} brillo(s)`)
        const d = await mueve(page, antes)
        if (d.length) fH.push(`con la hoja encendida se mueve: ${d.join(' · ')}`)
      }
      if (relHoja.vivos > 1) fT.push(`${relHoja.vivos} setTimeout vivos con la hoja abierta`)
      await cierraCon(page, 'Escape')
      if ((await page.evaluate(HOJA)).abierta) { await page.evaluate(() => document.querySelector('.lobby .noc2-velo')?.click()); await page.waitForTimeout(300) }

      // Apagada: nada montado, ningún reloj, nada se mueve.
      banco.fijarNoche(ESTADOS_NOC.apagada)
      await alPrimerPlano(page)
      const apagada = await esperaTexto(page, (x) => !x.hay)
      await page.waitForTimeout(150)
      const relojesApagada = await page.evaluate(() => window.__nocRelojes())
      const dApagada = await mueve(page, antes)

      // El botón de la hoja: la cierra y lleva a «Jugar contra jugadores».
      let cta = null
      if (conCta) {
        banco.fijarNoche(ESTADOS_NOC.semana)
        await alPrimerPlano(page)
        await esperaTexto(page, (x) => x.hay)
        const h = await abreHoja(page)
        if (!h.abrio) fH.push('CTA: el toque no abrió la hoja')
        else {
          try {
            await page.locator('.lobby .noc2-hoja [data-accion="noc-jugar-pvp"]').click({ timeout: 3000 })
            await page.waitForSelector('.sal', { timeout: 8000 })
            const hojaTras = await page.evaluate(HOJA)
            cta = 'lleva a .sal'
            if (hojaTras.abierta) fH.push('CTA: la hoja sigue abierta')
          } catch (e) { fH.push(`CTA: ${corto(e)}`) }
        }
      }

      if (dLlega.length) fallos.push(`la llegada mueve: ${dLlega.join(' · ')}`)
      if (dHoy.length) fallos.push(`frente al lobby sin ranura: ${dHoy.join(' · ')}`)
      if (apagada.hay || apagada.hijosRanura !== 0) fallos.push(`apagada monta algo (${apagada.hijosRanura} hijos)`)
      if (dApagada.length) fallos.push(`apagar mueve: ${dApagada.join(' · ')}`)
      anota('noc-franja', !fallos.length, id(c), fallos.length ? fallos.join(' | ')
        : `${porMomento.map((x) => `${x.mo.estado} «${norm(x.f.texto)}»`).join(' · ')} · alto ${altos[0].toFixed(2)} en los 5 · contador ${cont[0].resto.w.toFixed(1)} px en los 3 · ia/jug top ${antes['.lob-cta-ia'][1]}/${antes['.lob-cta-jugadores'][1]} quietos`)

      if (relojesVivo.maxVivos > 1) fT.push(`${relojesVivo.maxVivos} setTimeout vivos a la vez`)
      if (relojesVivo.intervalos) fT.push(`setInterval ${relojesVivo.intervalos}`)
      if (relojesApagada.vivos !== 0) fT.push(`apagada: ${relojesApagada.vivos} vivos`)
      if (relojesVivo.armados.length < MOMENTOS.length) fT.push(`el instrumento vio ${relojesVivo.armados.length} relojes armados (sin medir)`)
      anota('noc-temporizador', !fT.length, id(c), fT.length ? fT.join(' | ')
        : `${porMomento.map((x) => `${x.mo.estado} ${Math.round(x.reloj / 1000)} s`).join(' · ')} · máx. ${relojesVivo.maxVivos} vivo · 3 vueltas, 3 consultas · rAF ${rafHoja} (la hoja) · apagada ${relojesApagada.vivos}`)

      anota('noc-hoja', !fH.length, id(c), fH.length ? fH.join(' | ')
        : `abre y cierra: ${cerrados.join(', ')} · foco a la franja · «${norm(he.gris)}» · nada se mueve${cta ? ` · CTA ${cta}` : ''}`)
      anota('noc-anim', !fA.length, id(c), fA.length ? fA.join(' | ')
        : `latido ${porMomento.map((x) => `${x.mo.estado} ${latidos(x.anims)}`).join(', ')} · brillo solo encendida (${brillos(animsE)})`)
    } catch (e) {
      anota('noc-franja', false, id(c), `la celda se cortó: ${corto(e)}`)
      for (const p of ['noc-temporizador', 'noc-hoja', 'noc-anim']) anota(p, false, id(c), 'sin medir: la celda se cortó')
    } finally {
      if (s) { errores.push(...s.errores.map((x) => `${id(c)} ${x}`)); await s.ctx.close() }
    }
  }

  // ── El cambio en vivo, por el temporizador (11 → 10 min; sábado → encendida) ─
  for (const c of [CELDAS_LOB[0], CELDAS_LOB[6]]) {
    for (const [nombre, fila, cumple, quiero] of [
      ['11→10 min', sabadoMs(10 * MIN + 2500),(x) => norm(x.restoTxt) === '10 min', 'La Noche · hoy 4 pm · faltan 10 min'],
      ['sábado→encendida', null, (x) => x.momento === 'encendida', 'La Noche está encendida · hasta las 8 pm'],
    ]) {
      const banco = crearBanco()
      banco.fijarNoche(fila ?? queCorre(4000))
      let s = null
      try {
        s = await abrirLobby(c, banco)
        const { page } = s
        const f0 = await esperaTexto(page, (x) => x.hay)
        const cajas0 = await page.evaluate(CAJAS_LOB)
        const f1 = await esperaTexto(page, cumple, 7000)
        await page.waitForTimeout(700)
        const d = mismas(cajas0, await page.evaluate(CAJAS_LOB))
        const f2 = await page.evaluate(FRANJA)
        const rel = await page.evaluate(() => window.__nocRelojes())
        const fallos = []
        if (norm(f1.texto) !== quiero) fallos.push(`no cambió: «${norm(f1.texto)}»`)
        if (d.length) fallos.push(`mueve: ${d.join(' · ')}`)
        if (Math.abs(f2.caja.h - f0.caja.h) > TOL) fallos.push(`el alto cambia ${f0.caja.h.toFixed(2)} → ${f2.caja.h.toFixed(2)}`)
        fallos.push(...cabe(f2))
        anota('noc-franja', !fallos.length, `${id(c)} ${nombre}`, fallos.length ? fallos.join(' | ') : `«${norm(f0.texto)}» → «${norm(f1.texto)}», nada se mueve`)
        const fT = []
        if (rel.disparos < 1) fT.push('el reloj no despertó (sin medir)')
        if (rel.maxVivos > 1) fT.push(`${rel.maxVivos} vivos a la vez`)
        if (rel.intervalos || rel.raf) fT.push(`setInterval ${rel.intervalos}, rAF ${rel.raf}`)
        anota('noc-temporizador', !fT.length, `${id(c)} ${nombre}`, fT.length ? fT.join(' | ') : `despertó ${rel.disparos} vez/veces, máx. ${rel.maxVivos} vivo`)
      } catch (e) {
        anota('noc-franja', false, `${id(c)} ${nombre}`, `se cortó: ${corto(e)}`)
      } finally {
        if (s) { errores.push(...s.errores.map((x) => `${id(c)} ${x}`)); await s.ctx.close() }
      }
    }
  }

  // ── El reloj del aparato dos días adelantado: el mismo texto (INV-92) ─────
  {
    const c = CELDAS_LOB[0]
    const textos = {}
    for (const salto of [0, 2 * DIA]) {
      for (const estado of ['semana', 'sabado', 'encendida']) {
        const banco = crearBanco()
        banco.fijarNoche(ESTADOS_NOC[estado])
        let s = null
        try {
          s = await abrirLobby(c, banco, {
            antes: (page) => page.addInitScript((ms) => {
              const ahora = Date.now.bind(Date)
              Date.now = () => ahora() + ms
            }, salto),
          })
          const f = await esperaTexto(s.page, (x) => x.hay)
          let t = norm(f.texto)
          if (estado === 'encendida') t += ` / hoja «${norm((await abreHoja(s.page)).gris)}»`
          ;(textos[estado] ??= []).push(t)
        } catch (e) {
          ;(textos[estado] ??= []).push(`(se cortó: ${corto(e).slice(0, 80)})`)
        } finally {
          if (s) { errores.push(...s.errores.map((x) => `${id(c)} ${x}`)); await s.ctx.close() }
        }
      }
    }
    for (const [estado, [hoy, adelantado]] of Object.entries(textos)) {
      anota('noc-franja', !!hoy && hoy === adelantado && !hoy.startsWith('(') && !hoy.includes('null'), `${id(c)} reloj +2 días ${estado}`, `«${hoy}» / «${adelantado}»`)
    }
  }

  // ── La zona del aparato: Madrid ───────────────────────────────────────────
  {
    const c = CELDAS_LOB[0]
    const banco = crearBanco()
    banco.fijarNoche(ESTADOS_NOC.semana)
    let s = null
    try {
      s = await abrirLobby(c, banco, { zona: 'Europe/Madrid' })
      const fallos = [], vistos = []
      for (const mo of MOMENTOS) {
        banco.fijarNoche(ESTADOS_NOC[mo.estado])
        await alPrimerPlano(s.page)
        const f = await esperaTexto(s.page, (x) => norm(x.texto) === mo.madrid)
        vistos.push(`«${norm(f.texto)}»`)
        if (norm(f.texto) !== mo.madrid) fallos.push(`${mo.estado}: «${norm(f.texto)}», esperado «${mo.madrid}»`)
      }
      anota('noc-franja', !fallos.length, `${id(c)} zona Madrid`, fallos.length ? fallos.join(' | ') : vistos.join(' · '))
    } catch (e) {
      anota('noc-franja', false, `${id(c)} zona Madrid`, `se cortó: ${corto(e)}`)
    } finally {
      if (s) { errores.push(...s.errores.map((x) => `${id(c)} Madrid ${x}`)); await s.ctx.close() }
    }
  }

  // ── Mia y el aviso de la racha se esconden con la hoja abierta ────────────
  for (const c of [CELDAS_LOB[0], CELDAS_LOB[6]]) {
    recordatorioReal()
    let s = null
    try {
      const banco = crearBanco({ saldo: 5000 })
      banco.constanciaAdmin(2, sumarDias(banco.hoy(), -2))
      banco.fijarNoche(ESTADOS_NOC.semana)
      s = await abrirLobby(c, banco)
      const { page } = s
      await esperaTexto(page, (x) => x.hay)
      await page.waitForSelector('[data-accion="constancia-recordatorio"]', { timeout: 20000 })
      await page.waitForSelector('.mia-capa[data-mia-estado="presente"]', { state: 'attached', timeout: 15000 })
      await page.waitForTimeout(300)
      const antes = await page.evaluate(HOJA)
      const h = await abreHoja(page)
      const r = await cierraCon(page, '✕')
      await page.waitForTimeout(300)
      const tras = await page.evaluate(HOJA)
      const fallos = []
      if (antes.mia !== 'visible' || antes.rec !== 'visible') fallos.push(`antes de abrir: Mia ${antes.mia}, aviso ${antes.rec} (sin medir)`)
      if (!h.abrio) fallos.push('el toque no abrió la hoja')
      else {
        if (h.mia !== 'hidden') fallos.push(`hoja abierta: Mia ${h.mia}`)
        if (h.rec !== 'hidden' || (h.destello !== null && h.destello !== 'hidden')) fallos.push(`hoja abierta: aviso ${h.rec}, destello ${h.destello}`)
      }
      if (!r.cerro) fallos.push('la ✕ no la cerró')
      if (tras.mia !== 'visible') fallos.push(`cerrada: Mia ${tras.mia}`)
      if (tras.rec !== null && tras.rec !== 'visible') fallos.push(`cerrada: aviso ${tras.rec}`)
      anota('noc-hoja', !fallos.length, `${id(c)} Mia y la racha`, fallos.length ? fallos.join(' | ')
        : `antes Mia ${antes.mia}/aviso ${antes.rec} → abierta ${h.mia}/${h.rec} → cerrada ${tras.mia}/${tras.rec ?? 'ya se fue'}`)
    } catch (e) {
      anota('noc-hoja', false, `${id(c)} Mia y la racha`, `se cortó: ${corto(e)}`)
    } finally {
      recordatorioReal(false)
      if (s) { errores.push(...s.errores.map((x) => `${id(c)} racha ${x}`)); await s.ctx.close() }
    }
  }

  // ── Movimiento reducido: nada se anima ────────────────────────────────────
  {
    const c = CELDAS_LOB[3]
    const banco = crearBanco()
    banco.fijarNoche(ESTADOS_NOC.sabado)
    let s = null
    try {
      s = await abrirLobby(c, banco, { reducido: true })
      const { page } = s
      const fA = [], vistos = []
      await esperaTexto(page, (x) => x.momento === 'sabado')
      await page.waitForTimeout(200)
      const a1 = await page.evaluate(ANIMS)
      vistos.push(`sábado ${a1.length}`)
      banco.fijarNoche(ESTADOS_NOC.encendida)
      await alPrimerPlano(page)
      await esperaTexto(page, (x) => x.momento === 'encendida', 4000)
      const a2 = await page.evaluate(ANIMS)          // justo al cambiar: el fundido de la pastilla
      vistos.push(`al encender ${a2.length}`)
      await page.locator('.lobby .noc-franja').click({ timeout: 3000 })
      await esperaHoja(page, true)
      const a3 = await page.evaluate(ANIMS)          // justo al abrir: la caja, el velo, la casilla
      await page.waitForTimeout(800)
      const a4 = await page.evaluate(ANIMS)          // el brillo, pasado su reposo
      vistos.push(`al abrir ${a3.length}`, `hoja encendida ${a4.length}`)
      for (const [que, a] of [['sábado', a1], ['al encender', a2], ['al abrir la hoja', a3], ['la hoja encendida', a4]]) {
        if (a.length) fA.push(`${que}: ${a.map((x) => `${x.tipo} ${x.nombre} en ${x.en}`).join(', ')}`)
      }
      anota('noc-anim', !fA.length, `${id(c)} movimiento reducido`, fA.length ? fA.join(' | ') : `nada se anima (${vistos.join(', ')})`)
    } catch (e) {
      anota('noc-anim', false, `${id(c)} movimiento reducido`, `se cortó: ${corto(e)}`)
    } finally {
      if (s) { errores.push(...s.errores.map((x) => `${id(c)} reducido ${x}`)); await s.ctx.close() }
    }
  }

  // ── noc-pastilla, noc-victoria y noc-sin: contra 5173 ─────────────────────
  // El azar de la página, sembrado (INV-82): la frase de la victoria sale de `Math.random`, y
  // con Noche y sin ella tiene que ser la misma para comparar las cajas.
  const abrirMesa = async (c, query) => {
    const ctx = await browser.newContext({ viewport: { width: c.w, height: c.h }, ...(c.movil ? { hasTouch: true, isMobile: true } : {}) })
    await sembrarAzar(ctx, 1)
    const page = await ctx.newPage()
    page.on('pageerror', (e) => errores.push(`${id(c)} ${query} pageerror: ${e.message}`))
    await page.goto(`${baseDev}/?${query}`, { waitUntil: 'networkidle' })
    return { ctx, page }
  }

  for (const n of [5, 2]) {
    for (const c of CELDAS_MESA) {
      let s = null
      try {
        s = await abrirMesa(c, `pvp=turno-propio&n=${n}&asiento=0&noc=mano`)
        await s.page.waitForSelector('[data-clavada]', { timeout: 15000 })
        await s.page.mouse.move(2, 2)
        await s.page.waitForSelector('.noc-pastilla', { timeout: 5000 }).catch(() => {})
        await s.page.waitForTimeout(700)   // la segunda medida de la pastilla (400 ms)
        if (CONTROL === 'pastilla-encima') await s.page.addStyleTag({ content: '.noc-pastilla{z-index:30}' })
        const p = await s.page.evaluate(PASTILLA)
        const fallos = []
        if (!p.hay) fallos.push('sin pastilla')
        else {
          if (p.texto !== 'Noche ×2') fallos.push(`texto «${p.texto}»`)
          if (!p.padre) fallos.push('no cuelga de .game-table-screen')
          if (!p.dentro) fallos.push(`fuera de la pantalla (${p.caja})`)
          if (p.choques.length) fallos.push(`corta ${p.choques.join(', ')}`)
          if (p.pos !== 'fixed' || p.z !== 22) fallos.push(`z ${p.z} ${p.pos}`)
          if (!(p.z < p.bub)) fallos.push(`z ${p.z} no queda bajo las burbujas (${p.bub})`)
        }
        anota('noc-pastilla', !fallos.length, `mesa ${n} ${id(c)}${c.nota ? ` (${c.nota})` : ''}`,
          fallos.length ? fallos.join(' | ') : `${p.banda} · ${p.caja.join(',')} · z ${p.z} < ${p.bub}`)
      } catch (e) {
        anota('noc-pastilla', false, `mesa ${n} ${id(c)}`, `se cortó: ${corto(e)}`)
      } finally { if (s) await s.ctx.close() }
    }
  }

  // La victoria: con Noche y sin ella, la misma partida jugada delante de la mesa.
  const victoria = async (c, noche) => {
    const s = await abrirMesa(c, `pvp=final-paso&n=2&asiento=0${noche ? '&noc=mano' : ''}`)
    try {
      const fin = Date.now() + 30000
      let v = { hay: false }
      let tocado = false
      while (Date.now() < fin) {
        v = await s.page.evaluate(VICTORIA)
        // Sin audio la coreografía no avanza sola: un toque la lleva a `fin` (los rubros, visibles).
        if (v.hay && !tocado) { await s.page.mouse.click(2, 2); tocado = true; await s.page.waitForTimeout(300); continue }
        if (v.hay && Number.isFinite(v.cifra) && v.cifra > 0 && (await s.page.evaluate(QUIETA)) === 0) break
        await s.page.waitForTimeout(250)
      }
      await s.page.waitForTimeout(400)
      if (CONTROL === 'sello-en-flujo') await s.page.addStyleTag({ content: '.cel-detalle .noc-sello{position:static}' })
      return await s.page.evaluate(VICTORIA)
    } finally { await s.ctx.close() }
  }
  for (const c of CELDAS_VIC) {
    try {
      const [conN, sinN] = await Promise.all([victoria(c, true), victoria(c, CONTROL === 'noche-siempre')])
      const fallos = []
      if (!conN.hay || !sinN.hay) fallos.push('sin victoria')
      else {
        if (conN.cifra !== 2 * sinN.cifra) fallos.push(`cifra ${conN.cifra}, sin Noche ${sinN.cifra}`)
        if (conN.sello !== '×2') fallos.push(`sello «${conN.sello}»`)
        if (!conN.visible) fallos.push('la fila de «Puntos obtenidos» no se ve')
        if (!conN.selloLibre) fallos.push('el sello pisa el rótulo')
        const d = mismas({ dt: conN.dt, dd: [conN.ddTop, conN.ddAlto, conN.ddDer], ...Object.fromEntries(conN.filas.map((f, i) => [`fila${i}`, f])) },
          { dt: sinN.dt, dd: [sinN.ddTop, sinN.ddAlto, sinN.ddDer], ...Object.fromEntries(sinN.filas.map((f, i) => [`fila${i}`, f])) })
        if (d.length) fallos.push(`se mueve: ${d.join(' · ')}`)
      }
      anota('noc-victoria', !fallos.length, id(c), fallos.length ? fallos.join(' | ') : `Puntos obtenidos ${sinN.cifra} → ${conN.cifra} con «×2»; dt y dd quietos`)
      const fS = []
      if (!sinN.hay) fS.push('sin victoria')
      else {
        if (sinN.sello !== null) fS.push(`sello «${sinN.sello}» fuera de la Noche`)
        if (sinN.cifra !== 5) fS.push(`cifra ${sinN.cifra}, esperada 5 (mesa de 2)`)
      }
      anota('noc-sin', !fS.length, `victoria ${id(c)}`, fS.length ? fS.join(' | ') : `cifra ${sinN.cifra}, sin sello`)
    } catch (e) {
      anota('noc-victoria', false, id(c), `se cortó: ${corto(e)}`)
    }
  }
  for (const n of [2, 5]) {
    const c = { w: 412, h: 915, movil: true }
    let s = null
    try {
      s = await abrirMesa(c, `pvp=turno-propio&n=${n}&asiento=0${CONTROL === 'noche-siempre' ? '&noc=mano' : ''}`)
      await s.page.waitForSelector('[data-clavada]', { timeout: 15000 })
      await s.page.waitForTimeout(1100)
      const p = await s.page.evaluate(PASTILLA)
      anota('noc-sin', !p.hay, `mesa ${n} ${id(c)}`, p.hay ? `pastilla «${p.texto}» fuera de la Noche` : 'sin pastilla')
    } catch (e) {
      anota('noc-sin', false, `mesa ${n} ${id(c)}`, `se cortó: ${corto(e)}`)
    } finally { if (s) await s.ctx.close() }
  }

  const resumen = Object.fromEntries(Object.entries(puertas).map(([k, v]) => [k, v.length > 0 && v.every((x) => x.ok)]))
  const verde = Object.values(resumen).every(Boolean) && !errores.length
  const ms = Date.now() - t0
  console.log(`  noc · ${verde ? 'VERDE' : 'ROJO'} · ${Object.entries(resumen).map(([k, v]) => `${k} ${v ? '✓' : '✗'}`).join(' · ')} · ${(ms / 1000).toFixed(0)} s${CONTROL ? ` · control ${CONTROL}` : ''}`)
  for (const [k, v] of Object.entries(puertas)) for (const x of v) if (!x.ok) console.log(`    ✗ ${k} ${x.celda}: ${x.detalle}`)
  for (const e of errores.slice(0, 8)) console.log(`    ✗ consola: ${e}`)
  return { verde, ms, control: CONTROL, resumen, puertas, consola: errores }
}
