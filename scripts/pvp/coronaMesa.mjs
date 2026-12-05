// ── TIE-1b 1b-iii · La corona en la mesa entre personas, en `diagDSK pvp mesa` ───────────────
// Ficha AJILEI_TIE-1b_Fase1b-iii_Premium_v1.0.md §2.2, §2.4 y §2.5 (INV-96/97). Contra 5173 con
// bypass: `?pvp=turno-propio&n=&asiento=1` con y sin `&premium=1` (el árbitro imitado siembra
// Premium en la silla propia y en dos rivales; en la mesa de 2, en el rival), por los dos caminos
// de render: mesas de 5 (`OpponentPanel`) y de 2 (`.ai-zone`). Lo que manda es el árbitro: los
// Premium esperados se leen de la vista (`window.__pvpImitada.foto().vista`), no del cliente.
// Por celda (mesa × tamaño):
//   · Δ = 0: con Premium, ninguna caja de la mesa se mueve ni cambia (los dos óvalos, los paneles
//     de los rivales o la zona de la IA, la cabecera, el nombre, las pastillas y la zona de «Tú»);
//   · las coronas salen en los rivales Premium de la vista y en ningún otro rival; la propia, nunca
//     en vertical, y en horizontal o escritorio solo junto al nombre (si cabe);
//   · ninguna corona pisa una pastilla M/P/T, una carta ni un óvalo; el modo es `junto` si
//     `libre ≥ necesita` y `bajo` si no; en `junto` empieza tras el nombre (o su «…») y en
//     `bajo`, debajo de él;
//   · con 15 «W» en 360×640: en la mesa de 5 no caben al lado (algún `bajo`), y en la de 2 sí
//     (tras el «…»); ningún choque.
// La pausa Premium (`?pvp=anuncio-cierre&n=5&premium=1`): la tarjeta con su texto y el reloj de
// verdad, que baja; y sin Premium, la pastilla «Quitar publicidad» con su corona mide lo mismo de
// alto que sin ella (Δ = 0).

const TAMANOS = [[360, 640], [412, 915], [915, 412], [1024, 768], [1920, 1080]]
const MESAS = [5, 2]

const abrir = (browser, [w, h]) => browser.newPage({ viewport: { width: w, height: h }, ...(w < 1024 ? { hasTouch: true, isMobile: true } : {}) })

async function aEscena(page, base, qs) {
  await page.goto(`${base}/?${qs}`, { waitUntil: 'networkidle' })
  await page.waitForSelector('[data-clavada]', { timeout: 15000 })
  await page.mouse.move(2, 2)
  await page.waitForTimeout(900)
}

// Las cajas que la corona no puede mover, por nombre estable (orden del DOM).
const CAJAS = () => {
  const r2 = (v) => Math.round(v * 100) / 100
  const sel = ['.felt-oval', '.opp-panel', '.ai-zone', '.player-zone', '.player-bar', '.opp-header', '.ai-label', '.opp-name', '.ai-name', '.pbr-name', '.seat-badge']
  const out = {}
  for (const s of sel) {
    document.querySelectorAll(s).forEach((e, i) => {
      const b = e.getBoundingClientRect()
      out[`${s}#${i}`] = [b.left, b.top, b.width, b.height].map(r2)
    })
  }
  return out
}

const CORONAS = () => {
  const vista = window.__pvpImitada?.foto().vista ?? null
  const premium = vista ? vista.players.filter((p) => p.premium === true).map((p) => p.name) : null
  const propio = document.querySelector('.pbr-name')?.textContent?.trim() ?? null
  const choca = (a, b) => !(a.bottom <= b.top + 0.5 || a.top >= b.bottom - 0.5 || a.right <= b.left + 0.5 || a.left >= b.right - 0.5)
  const obst = [...document.querySelectorAll('.seat-badge, .card, .opp-card-slot, .ai-card, .felt-oval')]
    .filter((e) => getComputedStyle(e).visibility !== 'hidden')
    .map((e) => ({ q: e.className.toString().split(' ')[0], r: e.getBoundingClientRect() }))
    .filter((o) => o.r.width > 0)
  const nombres = [...document.querySelectorAll('.opp-name, .ai-name, .pbr-name')]
  // Los rivales que pinta la mesa (en el cliente la silla propia se llama «Tú»).
  const rivalesMesa = [...document.querySelectorAll('.opp-name, .ai-name')].map((x) => x.textContent.trim())
  const coronas = [...document.querySelectorAll('[data-corona-mesa]')].map((c) => {
    const r = c.getBoundingClientRect()
    // El nombre de esta corona: el de su texto más cercano (con 15 «W» hay cuatro iguales).
    const dist = (x) => { const b = x.getBoundingClientRect(); return Math.hypot(Math.max(0, b.left - r.left, r.left - b.right), Math.max(0, b.top - r.top, r.top - b.bottom)) }
    const n = nombres.filter((x) => x.textContent.trim() === c.dataset.coronaMesa).sort((a, b) => dist(a) - dist(b))[0]
    let pos = null
    if (n) {
      const rg = document.createRange(); rg.selectNodeContents(n)
      const t = rg.getBoundingClientRect()
      pos = c.dataset.modo === 'junto' ? r.left >= Math.min(t.right, n.getBoundingClientRect().right) - 0.5 : r.top >= t.bottom - 1.5
    }
    return {
      n: c.dataset.coronaMesa, modo: c.dataset.modo, libre: Number(c.dataset.libre), necesita: Number(c.dataset.necesita),
      propia: c.dataset.coronaMesa === propio, pos,
      pisa: obst.filter((o) => choca(r, o.r)).map((o) => o.q),
    }
  })
  const esperados = premium ? rivalesMesa.filter((x) => premium.includes(x)) : null
  return { premium, propio, rivalesMesa, esperados, coronas, vertical: matchMedia('(orientation: portrait)').matches }
}

function compara(a, b) {
  const malas = []
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (!a[k] || !b[k] || a[k].some((v, i) => Math.abs(v - b[k][i]) > 0.01)) malas.push(`${k} ${a[k]?.join(',')}→${b[k]?.join(',')}`)
  }
  return malas
}

async function celda(browser, base, [w, h], n, largo = false) {
  const id = `corona ${w}x${h} mesa ${n}${largo ? ' 15W' : ''}`
  const page = await abrir(browser, [w, h])
  try {
    const qs = `pvp=turno-propio&n=${n}&asiento=1${largo ? '&nombres=largo' : ''}`
    await aEscena(page, base, qs)
    const sin = await page.evaluate(CAJAS)
    const sinCoronas = await page.evaluate(() => document.querySelectorAll('[data-corona-mesa]').length)
    await aEscena(page, base, `${qs}&premium=1`)
    const con = await page.evaluate(CAJAS)
    const m = await page.evaluate(CORONAS)
    const movidas = compara(sin, con)
    const rivales = m.coronas.filter((c) => !c.propia)
    const propia = m.coronas.find((c) => c.propia) ?? null
    // Con 15 «W» todos se llaman igual: la corona va por nombre y no distingue sillas; ahí
    // solo se exige el modo `bajo` y que nada se pise.
    const quienes = largo ? true : !!m.esperados && m.esperados.length > 0 && rivales.map((c) => c.n).sort().join() === [...m.esperados].sort().join()
    const ok = sinCoronas === 0 && Object.keys(sin).length > 0 && movidas.length === 0 && m.premium !== null && m.premium.length > 0
      && quienes && rivales.length > 0
      && m.coronas.every((c) => c.pisa.length === 0 && c.pos === true)
      && (!m.vertical || propia === null) && (propia === null || propia.modo === 'junto')
      && m.coronas.every((c) => c.modo === (c.libre >= c.necesita ? 'junto' : 'bajo'))
      && (!largo || n !== 5 || rivales.some((c) => c.modo === 'bajo'))
    return { celda: id, ok, premium: m.premium, esperados: m.esperados, vertical: m.vertical, coronas: m.coronas, movidas: movidas.slice(0, 6), cajas: Object.keys(sin).length }
  } catch (e) {
    return { celda: id, ok: false, error: String(e?.message || e).slice(0, 160) }
  } finally {
    await page.close()
  }
}

async function pausa(browser, base, [w, h]) {
  const id = `corona pausa ${w}x${h}`
  const page = await abrir(browser, [w, h])
  try {
    await page.goto(`${base}/?pvp=anuncio-cierre&n=5&premium=1`, { waitUntil: 'networkidle' })
    await page.waitForSelector('[data-pvp-premium] [data-pvp="pausa-premium"]', { timeout: 15000 })
    const leer = () => page.evaluate(() => ({
      texto: document.querySelector('[data-pvp-premium] [data-pvp="pausa-premium"]')?.textContent ?? null,
      corona: !!document.querySelector('[data-pvp-premium] svg.corona'),
      anuncio: !!document.querySelector('[data-accion="quitar-publicidad"]'),
    }))
    const a = await leer()
    await page.waitForTimeout(2200)
    const b = await leer()
    const seg = (x) => Number(/sigue en (\d+) s\.$/.exec(x?.texto ?? '')?.[1])
    const forma = /^Pausa Premium\. Tus compañeros están viendo un anuncio; tú no\. La mano sigue en \d+ s\.$/
    await page.goto(`${base}/?pvp=anuncio-cierre&n=5`, { waitUntil: 'networkidle' })
    await page.waitForSelector('[data-accion="quitar-publicidad"]', { timeout: 15000 })
    await page.waitForTimeout(400)
    const quitar = await page.evaluate(() => {
      const q = document.querySelector('[data-accion="quitar-publicidad"]'), c = q.querySelector('svg.corona')
      const con = q.getBoundingClientRect().height
      c.style.display = 'none'
      const sinCorona = q.getBoundingClientRect().height
      c.style.display = ''
      return { corona: !!c, con: Math.round(con * 100) / 100, sinCorona: Math.round(sinCorona * 100) / 100, premium: !!document.querySelector('[data-pvp-premium]') }
    })
    const ok = forma.test(a.texto ?? '') && a.corona && !a.anuncio && seg(a) <= 30 && seg(b) < seg(a)
      && quitar.corona && !quitar.premium && Math.abs(quitar.con - quitar.sinCorona) <= 0.01
    return { celda: id, ok, antes: a.texto, despues: b.texto, quitar }
  } catch (e) {
    return { celda: id, ok: false, error: String(e?.message || e).slice(0, 160) }
  } finally {
    await page.close()
  }
}

export async function runCoronaMesa(browser, base) {
  const celdas = []
  for (const n of MESAS) for (const t of TAMANOS) celdas.push(await celda(browser, base, t, n))
  celdas.push(await celda(browser, base, [360, 640], 5, true))
  celdas.push(await celda(browser, base, [360, 640], 2, true))
  for (const t of [[360, 640], [1920, 1080]]) celdas.push(await pausa(browser, base, t))
  for (const c of celdas) console.log(`pvp·${c.celda} · ${c.ok ? 'OK' : 'FALLA'} · ${JSON.stringify(c)}`)
  return { celdas }
}
