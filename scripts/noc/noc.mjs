// ── NOC-1 · T1 §C.4 · `diagDSK noc` · la Noche en el lobby, la mesa y la victoria ────────
// Ficha: AJILEI_NOC-1_T1_v1.0.md §C.4. Vive en su módulo, como `rnk` y `lec`; diagDSK solo lo
// llama y lee su veredicto por `verde`.
//
// DOS SERVIDORES. La franja se mide contra el BUNDLE REAL (4173, `vite preview`) con la sesión
// simulada de `contextoCap` y el banco imitado por contexto, que contesta `noche_estado()` con
// la fila que se le fije (`src/dev/nocheImitada.js`): así el temporizador se instrumenta sobre
// el trozo `noche` que sale a producción. La pastilla y la victoria, contra 5173 con bypass
// (`?pvp=<escena>&noc=mano`: el árbitro real en memoria congela cada mano como de Noche).
//
// LAS PUERTAS (cada una mide lo que dice; una celda sin medir es roja):
//   noc-franja        en las 8 celdas de la lámina (360×640, 640×360, 844×390, 412×915,
//                     915×412, 1024×768 y 1366×768 con A′, 1920×1080): la franja cabe (dentro
//                     de la pantalla, sin cortarse, sin pisar los CTA ni la barra de abajo);
//                     su llegada (1,5 s de red), los cambios de tramo (lejos, horas, dentro,
//                     cierra) y apagarla no mueven ninguna caja del lobby, que mide lo mismo
//                     que sin la ranura; la ranura es hija de `.lob-accion`; `apagada` no
//                     monta nada. En 360×640 y 1366×768, el cambio de grano en vivo (días →
//                     horas y horas → minutos, por el temporizador) tampoco mueve nada. En
//                     360×640, con el reloj del aparato dos días adelantado el texto es el
//                     mismo en lejos, horas y dentro (INV-92)
//   noc-temporizador  instrumentado sobre el trozo (`setTimeout` envuelto, por la línea de la
//                     pila que lo arma): como mucho UN `setTimeout` vivo de la franja, también
//                     tras tres vueltas al primer plano y tras despertar; ninguno de menos de
//                     60 s en lejos, horas y dentro; ni `setInterval` ni
//                     `requestAnimationFrame` del trozo; apagada, ninguno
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
//   sin-limpiar      el trozo servido sin `clearTimeout`                    → noc-temporizador
//   pastilla-encima  la pastilla con z 30, encima de las burbujas           → noc-pastilla
//   sello-en-flujo   el sello pasa al flujo de la cifra                     → noc-victoria
//   noche-siempre    las escenas «sin Noche» se piden con `noc=mano`        → noc-sin
import { contextoCap } from '../cap/capMesa.mjs'
import { sembrarAzar } from '../arnes/siembra.mjs'
import { crearBanco } from '../../src/dev/bancoImitado.js'
import { DESDE_NOC, ESTADOS_NOC } from '../../src/dev/nocheImitada.js'

const CONTROL = process.env.NOC_CONTROL || null
const CONTROLES = ['ranura-en-flujo', 'sin-limpiar', 'pastilla-encima', 'sello-en-flujo', 'noche-siempre']
const TOL = 0.5
const MIN = 60 * 1000, HORA = 60 * MIN, DIA = 24 * HORA

const CELDAS_LOB = [
  { w: 360, h: 640, movil: true }, { w: 640, h: 360, movil: true }, { w: 844, h: 390, movil: true },
  { w: 412, h: 915, movil: true }, { w: 915, h: 412, movil: true }, { w: 1024, h: 768, movil: false },
  { w: 1366, h: 768, movil: false }, { w: 1920, h: 1080, movil: false },
]
const TRAMOS = ['lejos', 'horas', 'dentro', 'cierra']
const CELDAS_MESA = [
  { w: 360, h: 640, movil: true }, { w: 360, h: 740, movil: true, nota: 'pantalla completa' },
  { w: 640, h: 360, movil: true }, { w: 740, h: 360, movil: true, nota: 'pantalla completa' },
  { w: 412, h: 915, movil: true }, { w: 1366, h: 768, movil: false }, { w: 1920, h: 1080, movil: false },
]
const CELDAS_VIC = [{ w: 360, h: 640, movil: true }, { w: 640, h: 360, movil: true }, { w: 1366, h: 768, movil: false }]
const id = (c) => `${c.w}x${c.h}`

// ── En la página ────────────────────────────────────────────────────────────
// Las cajas del lobby que no pueden moverse (el isotipo no: su animación es infinita).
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
    texto: f?.textContent ?? null,
    tramo: f?.dataset.nocTramo ?? null,
    caja: caja(f),
    corta: f ? f.scrollWidth > f.clientWidth + 0.5 || (txt && txt.scrollWidth > txt.clientWidth + 0.5) : false,
    letra: f ? parseFloat(getComputedStyle(f).fontSize) : null,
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

// El instrumento de `noc-temporizador`: envuelve los relojes del navegador y cuenta los que
// arma el trozo de la franja, por la línea de la pila que los llama (`NocheFranja-*.js`).
function instrumentoRelojes() {
  const sT = window.setTimeout, cT = window.clearTimeout, sI = window.setInterval, rAF = window.requestAnimationFrame
  const vivos = new Map()
  const reg = { armados: [], disparos: 0, intervalos: 0, raf: 0 }
  const delTrozo = () => /NocheFranja-[\w-]+\.js/.test((new Error().stack || '').split('\n')[3] || '')
  window.setTimeout = function (fn, ms, ...a) {
    const nuestro = delTrozo()
    const id = sT.call(window, function (...b) {
      if (nuestro) { vivos.delete(id); reg.disparos++ }
      return typeof fn === 'function' ? fn.apply(this, b) : undefined
    }, ms, ...a)
    if (nuestro) { vivos.set(id, ms); reg.armados.push(ms) }
    return id
  }
  window.clearTimeout = function (id) { vivos.delete(id); return cT.call(window, id) }
  window.setInterval = function (...a) { if (delTrozo()) reg.intervalos++; return sI.apply(window, a) }
  window.requestAnimationFrame = function (fn) { if (delTrozo()) reg.raf++; return rAF.call(window, fn) }
  window.__nocRelojes = () => ({ vivos: vivos.size, armados: [...reg.armados], disparos: reg.disparos, intervalos: reg.intervalos, raf: reg.raf })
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
  if (f.corta) m.push('se corta')
  if (f.caja.l < -TOL || f.caja.r > f.vw + TOL || f.caja.t < -TOL || f.caja.b > f.vh + TOL) m.push('fuera de la pantalla')
  const cruza = (a, b) => a && b && a.l < b.r - TOL && a.r > b.l + TOL && a.t < b.b - TOL && a.b > b.t + TOL
  for (const k of ['ia', 'jug', 'nav', 'top']) if (cruza(f.caja, f[k])) m.push(`pisa ${k}`)
  if (f.padre !== 'lob-accion') m.push(`ranura en «${f.padre}»`)
  if (f.hijaDeMain) m.push('ranura hija de main.lobby')
  return m
}

export async function runNoc(browser, { base, baseDev }) {
  const t0 = Date.now()
  if (CONTROL && !CONTROLES.includes(CONTROL)) throw new Error(`NOC_CONTROL desconocido: ${CONTROL} (${CONTROLES.join(', ')})`)
  const puertas = { 'noc-franja': [], 'noc-temporizador': [], 'noc-pastilla': [], 'noc-victoria': [], 'noc-sin': [] }
  const anota = (p, ok, celda, detalle) => puertas[p].push({ ok: !!ok, celda, detalle })
  const errores = []

  // Un lobby del bundle real con su banco. `antes` corre antes de la carga (relojes, rutas).
  const abrirLobby = async (c, banco, antes = null) => {
    // La primera respuesta tarda 1,5 s (la red lenta: se mide el lobby antes de que llegue);
    // las demás, al momento.
    const billetera = { banco, retrasos: { noche_estado: { ms: 1500, veces: 1 } } }
    const { ctx, page, errores: e } = await contextoCap(browser, { w: c.w, h: c.h, dpr: 1, movil: c.movil }, base, { billetera })
    await page.addInitScript(instrumentoRelojes)
    if (CONTROL === 'sin-limpiar') {
      await page.route(/\/assets\/NocheFranja-[\w-]+\.js$/, async (route) => {
        const r = await route.fetch()
        route.fulfill({ response: r, body: (await r.text()).replaceAll('clearTimeout(', 'void(') })
      })
    }
    if (antes) await antes(page)
    await page.goto(base)
    await page.waitForSelector('main.lobby .lob-cta-jugadores', { timeout: 20000 })
    await page.mouse.move(2, 2)
    return { ctx, page, errores: e }
  }
  const alPrimerPlano = (page) => page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  const esperaTexto = async (page, cumple, ms = 4000) => {
    const fin = Date.now() + ms
    let f = await page.evaluate(FRANJA)
    while (!cumple(f) && Date.now() < fin) { await page.waitForTimeout(100); f = await page.evaluate(FRANJA) }
    return f
  }

  // ── noc-franja y noc-temporizador, celda a celda ──────────────────────────
  for (const c of CELDAS_LOB) {
    const banco = crearBanco()
    banco.fijarNoche(ESTADOS_NOC.lejos)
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
      const llego = await page.evaluate(CAJAS_LOB)
      const dLlega = mismas(antes, llego)
      // Sin la ranura: el lobby de hoy.
      const sinRanura = await page.evaluate((fn) => {
        const r = document.querySelector('.lobby .noc-ranura'); const p = r.parentElement; const sig = r.nextSibling
        r.remove(); const out = (0, eval)(`(${fn})`)(); p.insertBefore(r, sig); return out
      }, CAJAS_LOB.toString())
      const dHoy = mismas(sinRanura, llego)
      const porTramo = { lejos: f }
      const movs = []
      for (const tramo of TRAMOS.slice(1)) {
        banco.fijarNoche(ESTADOS_NOC[tramo])
        await alPrimerPlano(page)
        f = await esperaTexto(page, (x) => x.tramo === tramo)
        porTramo[tramo] = f
        const d = mismas(antes, await page.evaluate(CAJAS_LOB))
        if (d.length) movs.push(`${tramo}: ${d.join(' · ')}`)
      }
      // Relojes con un tramo vivo (cierra): tres vueltas al primer plano.
      for (let i = 0; i < 3; i++) { await alPrimerPlano(page); await page.waitForTimeout(150) }
      await page.waitForTimeout(600)
      const relojesVivo = await page.evaluate(() => window.__nocRelojes())
      banco.fijarNoche(ESTADOS_NOC.apagada)
      await alPrimerPlano(page)
      const apagada = await esperaTexto(page, (x) => !x.hay)
      await page.waitForTimeout(150)
      const relojesApagada = await page.evaluate(() => window.__nocRelojes())
      const dApagada = mismas(antes, await page.evaluate(CAJAS_LOB))

      const fallos = []
      for (const [tramo, x] of Object.entries(porTramo)) {
        if (x.tramo !== tramo) fallos.push(`${tramo}: llegó «${x.tramo}»`)
        for (const m of cabe(x)) fallos.push(`${tramo}: ${m}`)
      }
      if (dLlega.length) fallos.push(`la llegada mueve: ${dLlega.join(' · ')}`)
      if (dHoy.length) fallos.push(`frente al lobby sin ranura: ${dHoy.join(' · ')}`)
      fallos.push(...movs.map((m) => `el tramo mueve ${m}`))
      if (apagada.hay || apagada.hijosRanura !== 0) fallos.push(`apagada monta algo (${apagada.hijosRanura} hijos)`)
      if (dApagada.length) fallos.push(`apagar mueve: ${dApagada.join(' · ')}`)
      anota('noc-franja', !fallos.length, id(c), fallos.length ? fallos.join(' | ')
        : TRAMOS.map((t) => `${t} «${porTramo[t].texto}» ${porTramo[t].caja.h.toFixed(1)} alto, aire ${(porTramo[t].caja.t - porTramo[t].jug.b).toFixed(1)}/${(porTramo[t].nav.t - porTramo[t].caja.b).toFixed(1)}`).join(' · '))

      const fT = []
      const largos = relojesVivo.armados.slice(0, 1)
      if (relojesVivo.armados.length < 4) fT.push(`el instrumento vio ${relojesVivo.armados.length} relojes armados (sin medir)`)
      if (relojesVivo.vivos > 1) fT.push(`${relojesVivo.vivos} setTimeout vivos tras volver al primer plano`)
      if (relojesVivo.intervalos || relojesVivo.raf) fT.push(`setInterval ${relojesVivo.intervalos}, rAF ${relojesVivo.raf}`)
      if (relojesApagada.vivos !== 0) fT.push(`apagada: ${relojesApagada.vivos} vivos`)
      // lejos, horas y dentro: el primer reloj de cada uno (los de cierra pueden ser de 60 s justos).
      const cortos = relojesVivo.armados.slice(0, 3).filter((ms) => ms < 60000)
      if (cortos.length) fT.push(`relojes de menos de 60 s en lejos/horas/dentro: ${cortos.map((x) => Math.round(x)).join(', ')}`)
      anota('noc-temporizador', !fT.length, id(c), fT.length ? fT.join(' | ')
        : `vivos ${relojesVivo.vivos} → apagada ${relojesApagada.vivos} · ${relojesVivo.armados.length} armados (${largos.map((x) => Math.round(x / 1000) + ' s')}…) · sin intervalos ni rAF`)
    } catch (e) {
      anota('noc-franja', false, id(c), `la celda se cortó: ${String(e?.message || e).split('\n')[0].slice(0, 160)}`)
      anota('noc-temporizador', false, id(c), 'sin medir: la celda se cortó')
    } finally {
      if (s) { errores.push(...s.errores.map((x) => `${id(c)} ${x}`)); await s.ctx.close() }
    }
  }

  // El cambio de grano en vivo, por el temporizador (días → horas; horas → minutos).
  for (const c of [CELDAS_LOB[0], CELDAS_LOB[6]]) {
    for (const [nombre, falta, despues] of [['días→horas', DIA + 2500, 'horas'], ['horas→minutos', HORA + 2500, 'minutos']]) {
      const banco = crearBanco()
      banco.fijarNoche(() => ({ activa: false, desde: DESDE_NOC, hasta: DESDE_NOC + 4 * HORA, proxima_desde: DESDE_NOC, ahora: DESDE_NOC - falta }))
      let s = null
      try {
        s = await abrirLobby(c, banco)
        const { page } = s
        const f0 = await esperaTexto(page, (x) => x.hay)
        const cajas0 = await page.evaluate(CAJAS_LOB)
        const f1 = await esperaTexto(page, (x) => x.tramo === despues, 6000)
        await page.waitForTimeout(200)
        const d = mismas(cajas0, await page.evaluate(CAJAS_LOB))
        const rel = await page.evaluate(() => window.__nocRelojes())
        const fallos = []
        if (f1.tramo !== despues) fallos.push(`no cambió de grano: «${f1.texto}»`)
        if (d.length) fallos.push(`mueve: ${d.join(' · ')}`)
        fallos.push(...cabe(f1))
        anota('noc-franja', !fallos.length, `${id(c)} ${nombre}`, fallos.length ? fallos.join(' | ') : `«${f0.texto}» → «${f1.texto}», nada se mueve`)
        const fT = []
        if (rel.disparos < 1) fT.push('el reloj no despertó (sin medir)')
        if (rel.vivos > 1) fT.push(`${rel.vivos} vivos tras despertar`)
        if (rel.intervalos || rel.raf) fT.push(`setInterval ${rel.intervalos}, rAF ${rel.raf}`)
        anota('noc-temporizador', !fT.length, `${id(c)} ${nombre}`, fT.length ? fT.join(' | ') : `despertó ${rel.disparos} vez/veces, ${rel.vivos} vivo`)
      } catch (e) {
        anota('noc-franja', false, `${id(c)} ${nombre}`, `se cortó: ${String(e?.message || e).split('\n')[0].slice(0, 160)}`)
      } finally {
        if (s) { errores.push(...s.errores.map((x) => `${id(c)} ${x}`)); await s.ctx.close() }
      }
    }
  }

  // El reloj del aparato dos días adelantado: el mismo texto (INV-92).
  {
    const c = CELDAS_LOB[0]
    const textos = {}
    for (const salto of [0, 2 * DIA]) {
      for (const tramo of ['lejos', 'horas', 'dentro']) {
        const banco = crearBanco()
        banco.fijarNoche(ESTADOS_NOC[tramo])
        let s = null
        try {
          s = await abrirLobby(c, banco, (page) => page.addInitScript((ms) => {
            const ahora = Date.now.bind(Date)
            Date.now = () => ahora() + ms
          }, salto))
          const f = await esperaTexto(s.page, (x) => x.hay)
          ;(textos[tramo] ??= []).push(f.texto)
        } catch (e) {
          ;(textos[tramo] ??= []).push(`(se cortó: ${String(e?.message || e).split('\n')[0].slice(0, 80)})`)
        } finally {
          if (s) { errores.push(...s.errores.map((x) => `${id(c)} ${x}`)); await s.ctx.close() }
        }
      }
    }
    for (const [tramo, [hoy, adelantado]] of Object.entries(textos)) {
      anota('noc-franja', !!hoy && hoy === adelantado, `${id(c)} reloj +2 días ${tramo}`, `«${hoy}» / «${adelantado}»`)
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
        anota('noc-pastilla', false, `mesa ${n} ${id(c)}`, `se cortó: ${String(e?.message || e).split('\n')[0].slice(0, 160)}`)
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
      anota('noc-victoria', false, id(c), `se cortó: ${String(e?.message || e).split('\n')[0].slice(0, 160)}`)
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
      anota('noc-sin', false, `mesa ${n} ${id(c)}`, `se cortó: ${String(e?.message || e).split('\n')[0].slice(0, 160)}`)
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
