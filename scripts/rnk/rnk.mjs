// ── RNK-1c-ii · el modo `rnk` de diagDSK ────────────────────────────────────
// Rector: AJILEI_RNK-1_Fase1c-ii_v1.0.md §2.5. Vive en su módulo, como `tam` y
// `video`; diagDSK sólo lo llama y lee su veredicto por `verde`.
//
// CONTRA EL BUNDLE REAL (4173) Y EL BANCO IMITADO. `vite preview` no tiene el
// bypass (D-7 de la 1c-i): la sesión es la simulada de `contextoCap` y el
// servidor, el banco imitado POR CONTEXTO (`billetera.banco`), el mismo camino
// que `saldo` y `mesaia` (INV-16). Al banco se le siembran los 139 jugadores
// del bypass (`sembradosRanking`) y la cuenta del arnés suma los puntos del
// bypass: queda en el 7 de Maestros, como `DevLocal` en el 5173. Las celdas que
// necesitan otra población (menos de 100, sin puntos, un jugador que ya no
// existe) llevan su propio banco.
//
// LAS PUERTAS (cada una mide lo que dice; una celda sin medir es roja):
//   rnk-abre      del lobby, `[data-accion="rankings"]` lleva a Maestros «listo»
//   rnk-fila      fila 56 ± 0,5, círculo 34,7 ± 0,5, como mucho 100 filas
//   rnk-banda     la banda existe, mide lo de la lámina según `--u` y no se
//                 mueve al llevar la lista al final
//   rnk-desplaza  la lista al final: cuerpo y página en 0, cabecera pegada
//   rnk-fin       «Se muestran los 100 primeros.» con 100 filas; con 6, nada
//   rnk-2col      dos columnas en 832×384, 851×393, 915×412 y 1366×623; una en
//                 360×640 y 1920×1080
//   rnk-oro       la medalla del 1 sin relleno; el único oro macizo, el «+»
//   rnk-vino      Fortunas pinta `--fondo-vino` y la píldora sigue legible
//                 (≥ 4,5 : 1 contra el tono más claro del vino)
//   rnk-perfil    la fila 3 abre el dialog con su nombre, llega a «listo», mide
//                 lo de la lámina; ✕, velo y Escape cierran y el foco vuelve;
//                 un ajeno sin puntos dice «Aún no está en este ranking»
//                 (Ajuste B), no la frase de la banda
//   rnk-propio    la banda abre el propio (468 ± 2, «Solo lo ves tú.», «Editar»
//                 apagado, el correo de la sesión); con la banda en «Gana tu
//                 primera mano para entrar» también abre, con esa línea
//   rnk-uuid      ni un uuid en la pantalla ni en el dialog; el ajeno sin correo
//   rnk-escala    ninguna raíz con `data-escala`; el dialog fuera de `#root`
//   rnk-nohay     un jugador que ya no está → toast «Jugador no encontrado»,
//                 la tarjeta se va y la lista se vuelve a pedir (+1 llamada)
//   rnk-fresco    RNK-1d: volver al primer plano con < 60 s desde la última
//                 consulta no pide nada; con ≥ 60 s, UNA `ranking_top` y UNA
//                 `ranking_mio`, sin «Cargando…», sin tocar `scrollTop` ni la
//                 pestaña, también con la tarjeta abierta (que se queda); y
//                 `Rankings.jsx` sin `setInterval`. RNK-2: la frescura es por
//                 pestaña × ventana: en «Esta semana», < 60 s nada y ≥ 60 s UNA
//                 `ranking_semana_top`, UNA `ranking_semana_mio` y UNA `ahora`,
//                 ninguna de «De siempre», con el rótulo «Cierra en…» repintado
//   rnk-bandera   CFG-1 1b: cada fila de la vista lleva la bandera de su
//                 jugador (o el isotipo sin país), cargada, con el lugar en una
//                 segunda línea que no hace crecer la fila; la banda, la de la
//                 cuenta; la tarjeta de la fila 3, la pastilla llena con la
//                 bandera y el texto del lugar
//   rnk-ventana   RNK-2: abre en «Esta semana» (Maestros, 9 filas, «Puesto 6»)
//                 pidiendo SOLO las hermanas semanales y `ahora`; «De siempre»
//                 pide `ranking_top`/`ranking_mio`, trae las 100 y la lista mide
//                 lo mismo (no salta); la ventana se conserva al cambiar de
//                 pestaña, en las dos; salir y volver a entrar abre otra vez en
//                 la semana (no se recuerda)
//   rnk-semana-vacia RNK-2 (V2 A): la semana sin nadie, en Maestros y en
//                 Fortunas: la cabecera sola, ni frase ni «fin» ni familia en la
//                 lista, la banda con su frase en el recuadro discontinuo y
//                 «Cierra en…» igual; y la semana con filas pero sin la tuya:
//                 la lista llena, ninguna fila «· tú» y la frase en la banda
//   rnk-cierra    RNK-2 (V1 C): el rótulo sale del `hasta` de la respuesta en sus
//                 tres tramos («3 días», «5 h», «menos de 1 h»), vacío en «De
//                 siempre»; en 360×640 el más largo cabe sin cortarse y no
//                 empuja los chips (mismos anchos que vacío, la fila en 44);
//                 con el reloj del teléfono dos días adelantado dice lo del
//                 servidor (el desfase de `ahora()`); y `Rankings.jsx` sin
//                 `setTimeout`, `setInterval` ni `requestAnimationFrame`
//   rnk-cabecera  ANU-1: con la lista desplazada, la cabecera fija no cambia ni un píxel (en
//                 las dos pestañas, 360×640); su control, dentro de la celda: con el fondo
//                 translúcido de antes, la fila de abajo se transparenta
//   rnk-subtitulo ANU-1 (STOP-A, decisión 1): en los siete tamaños de SUB_TAMANOS, el
//                 subtítulo se lee entero en las dos pestañas y las dos ventanas (el de «Esta
//                 semana» de Fortunas, en 2 líneas; 3 con el teléfono acostado); ni su caja,
//                 ni la lista, ni los chips, ni la banda se mueven al cambiar (O1); «Cierra
//                 en…» entero; la lista, entera encima de la banda y sin desplazar el cuerpo,
//                 y cede como mucho una línea. Su control, dentro de la celda: con la caja de
//                 una línea de antes, ese texto se corta
//   rnk-corona    TIE-1b 1b-iii (INV-96/97): con el banco diciendo Premium del propio y de
//                 las filas 1 y 3, la corona sale en esas tres y en ninguna más; cada fila
//                 de la vista, la banda y el nombre del mini-perfil miden lo mismo que sin
//                 Premium (Δ = 0), y la corona del mini-perfil propio es visible; en los
//                 siete tamaños de la lámina 1b-iiiL (CORONA_TAMANOS)
//   consola       sin errores de página
//
// DESVIACIÓN ANOTADA (informe 1c-ii §M): la ficha pide 400 × 317 en 412×915;
// la fórmula sellada (`min(100%, 92u, 400px)`) y la lámina dan 379 × 317 ahí,
// y la puerta mide contra la lámina.

import { readFileSync } from 'node:fs'
import sharp from 'sharp'
import { contextoCap, PERFIL_CAP } from '../cap/capMesa.mjs'
import { crearBanco } from '../../src/dev/bancoImitado.js'
import { sembradosRanking, PUNTOS_DEL_BYPASS, SEMANA_DEL_BYPASS } from '../../src/dev/sembradosRanking.js'
import { PAISES } from '../../src/config/paises.js'
import { ESTADOS_VE } from '../../src/config/estados.js'

const YO = PERFIL_CAP.username
const CORREO = 'cap@example.invalid'   // el de la sesión simulada de `contextoCap`
const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-/i
const TOL = 0.5

// CFG-1 1b · el lugar que DEBE salir para cada jugador: el de los sembrados
// (el banco los da en `ranking_top`) con el texto de `textoLugar`, rehecho aquí
// con las dos listas porque `lugarCore.js` importa sin extensión.
const NOMBRE_PAIS = new Map(PAISES.map((p) => [p.c, p.n]))
const NOMBRE_ESTADO = new Map(ESTADOS_VE.map((e) => [e.c, e.n]))
const textoLugar = (pais, estado) => {
  const p = NOMBRE_PAIS.get(pais)
  if (!p) return ''
  const e = pais === 'VE' ? NOMBRE_ESTADO.get(estado) : null
  return e ? `${p} · ${e}` : p
}
const LUGAR_ESPERADO = new Map(sembradosRanking().map((j) => [j.username, { pais: j.pais ?? null, texto: textoLugar(j.pais, j.estado) }]))
LUGAR_ESPERADO.set(YO, { pais: null, texto: '' })

// Las filas que se ven, con su lugar pintado.
const LUGARES = () => [...document.querySelectorAll('.rnk-filas .rnk-fila, .rnk-tu .rnk-fila')].filter((f) => {
  const r = f.getBoundingClientRect()
  return r.height > 0 && r.bottom > 0 && r.top < innerHeight
}).map((f) => {
  const b = f.querySelector('.rnk-nom b'), l = f.querySelector('.rnk-lugar'), img = l?.querySelector('img.cfg-band')
  return {
    nombre: b?.textContent ?? null,
    pais: img?.dataset.pais ?? null,
    iso: !!img?.classList.contains('es-iso'),
    cargada: !!img && img.complete && img.naturalWidth > 0,
    texto: l?.querySelector('.rnk-lugar-t')?.textContent ?? '',
    debajo: !!l && l.getBoundingClientRect().top >= b.getBoundingClientRect().bottom - 1,
    h: Math.round(f.getBoundingClientRect().height * 100) / 100,
  }
})

// La lámina §4 (informe 1-L): la banda por `--u` y el mini-perfil por tamaño.
const BANDA = { '360x640': 78.9, '412x915': 82, '915x412': 82, '744x1100': 93.5, '1366x623': 93.5, '1920x1080': 93.5 }
const PERFIL = { '412x915': { w: 379, h: 317 }, '915x412': { w: 600, h: 174 } }
const PROPIO_H = 468
const DOS_COL = { '832x384': true, '851x393': true, '915x412': true, '1366x623': true, '360x640': false, '1920x1080': false }

// Un banco que cuenta las llamadas y que puede «perder» a un jugador para
// `mini_perfil` (el que se renombró o se borró entre la lista y el toque).
// RNK-2 · `semana`: 'con' (los diez sembrados con semana y la cuenta del arnés
// dentro, como el bypass), 'fuera' (los diez, la cuenta sin fila) o 'vacia'
// (nadie); `cierra`: los ms hasta el cierre de la ventana (sin él, la
// semana de Chicago de verdad).
const DIA = 86_400_000
// TIE-1b 1b-iii · `premium`: lo que siembra `sembrarPremium` del banco ({ propioMs, nombres }).
function bancoDe({ sembrados = sembradosRanking(), puntos = PUNTOS_DEL_BYPASS, perdido = null, semana = 'con', cierra = null, premium = null } = {}) {
  const t0 = Date.now()
  const ventana = cierra === null ? null : { desde: t0 + cierra - 7 * DIA, hasta: t0 + cierra }
  const b = crearBanco({
    // 'vacia': los sembrados sin su semana (`sembradosRanking` la trae para diez).
    usuario: YO, sembrados: semana === 'vacia' ? sembrados.map((j) => ({ ...j, semana: null })) : sembrados,
    semanaDe: ventana ? (ms, atras = 0) => ({ desde: ventana.desde - atras * 7 * DIA, hasta: ventana.hasta - atras * 7 * DIA }) : undefined,
  })
  if (puntos) b.sumarPuntos(YO, puntos)
  if (semana === 'con') {
    const y = SEMANA_DEL_BYPASS
    b.sembrarSemana(YO, { puntos: y.puntos, puntosEn: t0 - y.hace * 6e4, entro: y.entro, entroEn: t0 - y.hace2 * 6e4 })
  }
  if (premium) b.sembrarPremium(premium)
  const cuenta = {}
  return {
    cuenta,
    banco: {
      get saldo() { return b.saldo },
      llamar(nombre, params) {
        cuenta[nombre] = (cuenta[nombre] ?? 0) + 1
        if (nombre === 'mini_perfil' && perdido && String(params?.p_username).toLowerCase() === perdido.toLowerCase()) return []
        return b.llamar(nombre, params)
      },
    },
  }
}

const TAMANOS = [[360, 640], [412, 915], [915, 412], [744, 1100], [1366, 623], [1920, 1080], [832, 384], [851, 393]]
// TIE-1b 1b-iii · rnk-corona, en los siete de la lámina 1b-iiiL (ficha §2.2: «en los siete tamaños»).
const CORONA_TAMANOS = [[1920, 1080], [412, 915], [915, 412], [390, 844], [360, 640], [1024, 768], [1366, 768]]
// ANU-1 · rnk-subtitulo, en los siete de la medida del STOP-A, con las líneas que pide allí el
// subtítulo de «Esta semana» de Fortunas.
const SUB_TAMANOS = [[360, 640, 2], [390, 844, 2], [412, 915, 2], [915, 412, 3], [832, 384, 3], [744, 1100, 2], [1920, 1080, 2]]

// RNK-2 · Rankings abre en «Esta semana». Las puertas de RNK-1 miden «De
// siempre» (100 filas, la banda, el podio…): `ventana: 'siempre'` (lo de
// siempre) toca su chip tras abrir. `abrio` es la ventana con la que abrió.
const EN_SEMANA = 'main.sal[data-ranking="maestros"][data-rnk-ventana="semana"]:is([data-rnk-estado="listo"], [data-rnk-estado="vacio"])'
async function aVentana(page, v) {
  await page.click(`.rnk-ventanas .sal-chip:nth-child(${v === 'siempre' ? 1 : 2})`)
  await page.waitForSelector(`main.sal[data-rnk-ventana="${v}"]:is([data-rnk-estado="listo"], [data-rnk-estado="vacio"])`, { timeout: 10000 })
  await page.waitForTimeout(200)
}
async function entrarARankings(page) {
  await page.waitForSelector('[data-accion="rankings"]', { timeout: 30000 })
  await page.click('[data-accion="rankings"]')
  await page.waitForSelector('main.sal[data-ranking="maestros"]:is([data-rnk-estado="listo"], [data-rnk-estado="vacio"])', { timeout: 15000 })
  return page.$eval('main.sal', (m) => m.dataset.rnkVentana ?? null)
}
async function abrirRankings(browser, base, w, h, banco, errores, antes = null, { ventana = 'siempre' } = {}) {
  const { ctx, page } = await contextoCap(browser, { w, h, dpr: 1, movil: false }, base, { billetera: { banco } })
  page.on('pageerror', (e) => errores.push(`${w}x${h} pageerror: ${e.message}`))
  page.on('console', (m) => { if (m.type() === 'error') errores.push(`${w}x${h} console: ${m.text()}`) })
  if (antes) await antes(page)
  await page.goto(base)
  const abrio = await entrarARankings(page)
  await page.waitForSelector(EN_SEMANA, { timeout: 5000 })
  if (ventana === 'siempre') {
    await aVentana(page, 'siempre')
    await page.waitForSelector('main.sal[data-ranking="maestros"][data-rnk-estado="listo"]', { timeout: 15000 })
  }
  await page.waitForTimeout(300)
  await page.mouse.move(2, 2)
  return { ctx, page, abrio }
}

const MEDIR = () => {
  const q = (s) => document.querySelector(s)
  const r = (el) => el.getBoundingClientRect()
  const lista = q('.rnk-lista'), sub = q('.rnk-sub'), tu = q('.rnk-tu')
  const filas = [...document.querySelectorAll('.rnk-filas .rnk-fila')]
  const f1 = filas[0]
  const med = q('.rnk-fila[data-puesto="1"] .rnk-medalla')
  // Todo fondo de oro macizo (el `--gold-brand` con α ≥ 0,9) que se pinte.
  const oros = [...document.querySelectorAll('body *')].filter((el) => {
    const c = getComputedStyle(el).backgroundColor.match(/rgba?\(([^)]+)\)/)
    if (!c) return false
    const [R, G, B, A = 1] = c[1].split(',').map(Number)
    return R === 232 && G === 184 && B === 75 && A >= 0.9 && el.getBoundingClientRect().width > 0
  }).map((el) => el.className || el.tagName)
  return {
    ranking: q('main.sal')?.dataset.ranking,
    filas: filas.length,
    filaH: f1 ? r(f1).height : null,
    av: f1 ? r(f1.querySelector('.rnk-av')).width : null,
    banda: tu ? r(tu).height : null,
    bandaTop: tu ? r(tu).top : null,
    dosColumnas: lista && sub ? r(lista).left > r(sub).right - 1 : null,
    fin: !!q('.rnk-fin'),
    medalla1: med ? { fondo: getComputedStyle(med).backgroundColor, borde: getComputedStyle(med).borderTopWidth } : null,
    oros,
    escala: !!q('[data-escala]'),
  }
}

const AL_FINAL = async () => {
  const q = (s) => document.querySelector(s)
  const lista = q('.rnk-lista')
  const tu0 = q('.rnk-tu').getBoundingClientRect().top
  lista.scrollTop = 1e6
  await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)))
  return {
    listaAbajo: lista.scrollTop > 0 && Math.abs(lista.scrollTop + lista.clientHeight - lista.scrollHeight) < 1.5,
    cuerpo: q('.sal-cuerpo').scrollTop,
    pagina: document.scrollingElement.scrollTop,
    cabeceraPegada: Math.abs(q('.rnk-cab-lista').getBoundingClientRect().top - lista.getBoundingClientRect().top) < 1.5,
    bandaQuieta: Math.abs(q('.rnk-tu').getBoundingClientRect().top - tu0) < 0.5,
  }
}

const TARJETA = () => {
  const t = document.querySelector('.mp-tarjeta')
  if (!t) return null
  const b = t.getBoundingClientRect()
  const velo = document.querySelector('.mp-velo')
  return {
    w: b.width, h: b.height,
    rol: t.getAttribute('role'), modal: t.getAttribute('aria-modal'),
    nombre: document.getElementById(t.getAttribute('aria-labelledby'))?.textContent ?? null,
    estado: velo.dataset.mpEstado,
    enRoot: document.getElementById('root').contains(t),
    padreBody: velo.parentElement === document.body,
    foco: document.activeElement?.dataset?.accion ?? null,
    html: t.outerHTML,
    solo: !!t.querySelector('.mp-solo'),
    editarApagado: t.querySelector('.mp-editar')?.disabled ?? null,
    correo: t.querySelector('.mp-correo span')?.textContent ?? null,
    maestros: t.querySelector('[data-mp-linea="maestros"] .mp-linea')?.textContent ?? null,
  }
}

const focoEn = (page) => page.evaluate(() => {
  const a = document.activeElement
  return a ? `${a.dataset.accion ?? a.tagName}${a.dataset.puesto ? `:${a.dataset.puesto}` : ''}` : null
})

async function abrirTarjeta(page, sel) {
  await page.click(sel)
  await page.waitForSelector('.mp-velo[data-mp-estado="listo"]', { timeout: 5000 })
  await page.waitForTimeout(100)
  return page.evaluate(TARJETA)
}

// El contraste WCAG de dos colores opacos [r, g, b].
function contraste(a, b) {
  const L = ([r, g, bl]) => {
    const c = [r, g, bl].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 })
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
  }
  const [x, y] = [L(a), L(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}
const rgba = (s) => { const m = s.match(/rgba?\(([^)]+)\)/); const [r, g, b, a = 1] = m[1].split(',').map(Number); return [r, g, b, a] }
const sobre = ([r, g, b, a], [R, G, B]) => [r * a + R * (1 - a), g * a + G * (1 - a), b * a + B * (1 - a)]

export async function runRnk(browser, { base }) {
  const errores = []
  const puertas = {}
  const p = (k) => (puertas[k] ??= { fallos: [], medidas: [], esperadas: 0 })
  const anota = (k, ok, quien, valor) => {
    const x = p(k)
    x.medidas.push(`${quien} ${valor}`)
    if (!ok) x.fallos.push(`${quien} ${valor}`)
  }
  const espera = (k, n) => { p(k).esperadas += n }
  for (const [k, n] of Object.entries({ 'rnk-abre': 2, 'rnk-fila': 3, 'rnk-banda': 6, 'rnk-desplaza': 2, 'rnk-fin': 2, 'rnk-2col': 6, 'rnk-oro': 1, 'rnk-vino': 1, 'rnk-perfil': 3, 'rnk-propio': 2, 'rnk-uuid': 1, 'rnk-escala': 1, 'rnk-nohay': 1, 'rnk-fresco': 6, 'rnk-bandera': 5,
    'rnk-ventana': 4, 'rnk-semana-vacia': 3, 'rnk-cierra': 5, 'rnk-cabecera': 2, 'rnk-subtitulo': SUB_TAMANOS.length, 'rnk-corona':2 * CORONA_TAMANOS.length })) espera(k, n)

  for (const [w, h] of TAMANOS) {
    const clave = `${w}x${h}`
    const { banco } = bancoDe()
    let sesion
    try {
      sesion = await abrirRankings(browser, base, w, h, banco, errores)
    } catch (e) {
      errores.push(`${clave} no llegó a Rankings: ${String(e.message).split('\n')[0]}`)
      continue
    }
    const { ctx, page, abrio } = sesion
    try {
      const m = await page.evaluate(MEDIR)
      if (clave === '360x640' || clave === '1920x1080') anota('rnk-abre', m.ranking === 'maestros' && abrio === 'semana', clave, `ranking=${m.ranking} ventana al abrir=${abrio}`)
      if (['360x640', '412x915', '1920x1080'].includes(clave)) {
        // CFG-1 1b · rnk-bandera en la fila (espera a que carguen las de la vista).
        await page.waitForFunction(() => [...document.querySelectorAll('.rnk-lugar img.cfg-band')].every((i) => i.complete), null, { timeout: 5000 }).catch(() => {})
        const lugares = await page.evaluate(LUGARES)
        const malas = lugares.filter((x) => {
          const e = LUGAR_ESPERADO.get(x.nombre)
          return !e || x.pais !== e.pais || x.texto !== e.texto || x.iso !== (e.pais === null) || !x.cargada || !x.debajo || Math.abs(x.h - 56) > TOL
        })
        anota('rnk-bandera', lugares.length > 5 && malas.length === 0 && lugares.some((x) => x.texto.includes(' · ')) && lugares.some((x) => x.iso),
          `${clave} filas`, `filas=${lugares.length} malas=${JSON.stringify(malas.slice(0, 3))}`)
        anota('rnk-fila', Math.abs(m.filaH - 56) <= TOL && Math.abs(m.av - 34.72) <= TOL && m.filas <= 100 && m.filas > 0,
          clave, `fila=${m.filaH?.toFixed(2)} av=${m.av?.toFixed(2)} filas=${m.filas}`)
      }
      if (clave in DOS_COL) anota('rnk-2col', m.dosColumnas === DOS_COL[clave], clave, `dosColumnas=${m.dosColumnas}`)
      if (clave === '412x915') {
        anota('rnk-fin', m.fin === true && m.filas === 100, `${clave} 100`, `filas=${m.filas} fin=${m.fin}`)
        const sinRelleno = m.medalla1 && rgba(m.medalla1.fondo)[3] === 0
        const soloMas = m.oros.length === 1 && String(m.oros[0]).includes('lob-mas')
        anota('rnk-oro', sinRelleno && soloMas, clave, `medalla1=${JSON.stringify(m.medalla1)} oros=${JSON.stringify(m.oros)}`)
      }
      if (clave in BANDA || clave === '360x640' || clave === '412x915') {
        // La banda, y que no se mueva al llevar la lista al final.
        const d = await page.evaluate(AL_FINAL)
        if (clave in BANDA) {
          anota('rnk-banda', m.banda !== null && Math.abs(m.banda - BANDA[clave]) <= TOL && d.bandaQuieta, clave, `banda=${m.banda?.toFixed(1)} quieta=${d.bandaQuieta}`)
        }
        if (clave === '360x640' || clave === '412x915') {
          anota('rnk-desplaza', d.listaAbajo && d.cuerpo === 0 && d.pagina === 0 && d.cabeceraPegada, clave, JSON.stringify(d))
        }
        await page.evaluate(() => { document.querySelector('.rnk-lista').scrollTop = 0 })
      }
      if (clave === '412x915' || clave === '915x412') {
        // rnk-perfil: la fila 3, y los tres cierres con el foco de vuelta.
        const fila3 = '.rnk-filas .rnk-fila[data-puesto="3"]'
        const nombre3 = await page.$eval(fila3, (el) => el.querySelector('.rnk-nom b').textContent)
        const t = await abrirTarjeta(page, fila3)
        const esp = PERFIL[clave]
        const medidaOk = Math.abs(t.w - esp.w) <= 2 && Math.abs(t.h - esp.h) <= 2
        // CFG-1 1b · rnk-bandera en la tarjeta: la pastilla llena con su lugar.
        const tl = await page.evaluate(() => {
          const p = document.querySelector('.mp-tarjeta .mp-pais'), img = p?.querySelector('img.cfg-band')
          return { llena: !!p?.classList.contains('es-lleno'), pais: img?.dataset.pais ?? null, iso: !!img?.classList.contains('es-iso'), cargada: !!img && img.complete && img.naturalWidth > 0,
            texto: p?.querySelector('.mp-pais-t')?.textContent ?? '', h: p ? Math.round(p.getBoundingClientRect().height * 100) / 100 : null }
        })
        const e3 = LUGAR_ESPERADO.get(nombre3)
        anota('rnk-bandera', tl.llena && tl.pais === e3.pais && tl.texto === e3.texto && tl.iso === (e3.pais === null) && (tl.cargada || tl.iso) && Math.abs(tl.h - 28) <= TOL,
          `${clave} tarjeta`, JSON.stringify({ ...tl, esperado: e3 }))
        await page.click('.mp-cerrar')
        const x = { cerrada: !(await page.$('.mp-velo')), foco: await focoEn(page) }
        await abrirTarjeta(page, fila3)
        await page.mouse.click(3, h - 3)
        const v = { cerrada: !(await page.$('.mp-velo')), foco: await focoEn(page) }
        await abrirTarjeta(page, fila3)
        await page.keyboard.press('Escape')
        const e = { cerrada: !(await page.$('.mp-velo')), foco: await focoEn(page) }
        const cierres = [x, v, e].every((c) => c.cerrada && c.foco === 'rnk-fila:3')
        anota('rnk-perfil', t.rol === 'dialog' && t.modal === 'true' && t.nombre === nombre3 && t.estado === 'listo' && t.foco === 'mp-cerrar' && medidaOk && cierres,
          clave, `${t.w.toFixed(1)}×${t.h.toFixed(1)} (lámina ${esp.w}×${esp.h}) nombre=${t.nombre}/${nombre3} foco=${t.foco} ✕=${JSON.stringify(x)} velo=${JSON.stringify(v)} esc=${JSON.stringify(e)}`)

        if (clave === '412x915') {
          // rnk-uuid y rnk-escala, con el ajeno abierto.
          await abrirTarjeta(page, fila3)
          const html = await page.evaluate(() => ({ pantalla: document.querySelector('main.sal').outerHTML, dialog: document.querySelector('.mp-tarjeta').outerHTML }))
          const fuera = await page.evaluate(TARJETA)
          anota('rnk-uuid', !UUID.test(html.pantalla) && !UUID.test(html.dialog) && !html.dialog.includes('@'), clave,
            `uuidPantalla=${UUID.test(html.pantalla)} uuidDialog=${UUID.test(html.dialog)} correoEnAjeno=${html.dialog.includes('@')}`)
          anota('rnk-escala', !m.escala && !fuera.enRoot && fuera.padreBody, clave, `data-escala=${m.escala} enRoot=${fuera.enRoot} body=${fuera.padreBody}`)
          await page.keyboard.press('Escape')

          // rnk-propio: la banda.
          const pr = await abrirTarjeta(page, '.rnk-tu .rnk-fila')
          // CFG-1 1b · «Editar» ya lleva al perfil: encendido (antes, apagado con «Pronto»).
          anota('rnk-propio', Math.abs(pr.h - PROPIO_H) <= 2 && pr.solo && pr.editarApagado === false && pr.correo === CORREO && pr.nombre === YO && !UUID.test(pr.html),
            `${clave} banda`, `h=${pr.h.toFixed(1)} solo=${pr.solo} editar=${pr.editarApagado} correo=${pr.correo} nombre=${pr.nombre}`)
          await page.keyboard.press('Escape')

          // rnk-vino: Fortunas.
          await page.click('.rnk-pestanas .sal-chip:nth-child(2)')
          await page.waitForSelector('main.sal[data-ranking="fortunas"][data-rnk-estado="listo"]', { timeout: 10000 })
          await page.waitForTimeout(200)
          const vino = await page.evaluate(() => {
            const sonda = document.createElement('div')
            sonda.style.background = 'var(--fondo-vino)'
            document.body.appendChild(sonda)
            const token = getComputedStyle(sonda).backgroundImage
            sonda.remove()
            const css = getComputedStyle(document.documentElement)
            const num = document.querySelector('.lob-pildora .bd-num')
            return {
              fondo: getComputedStyle(document.querySelector('.sal-fondo')).backgroundImage,
              token,
              texto: getComputedStyle(num).color,
              pildora: getComputedStyle(document.querySelector('.lob-pildora')).backgroundColor,
              vinos: ['--vino', '--vino-deep', '--vino-abyss'].map((k) => css.getPropertyValue(k).trim()),
            }
          })
          const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16))
          const tx = rgba(vino.texto)
          const peor = Math.min(...vino.vinos.map((v) => contraste(sobre(tx, sobre(rgba(vino.pildora), hex(v))), sobre(rgba(vino.pildora), hex(v)))))
          anota('rnk-vino', vino.token !== 'none' && vino.fondo === vino.token && peor >= 4.5, clave, `fondo=token:${vino.fondo === vino.token} contrastePíldora=${peor.toFixed(2)}`)
        }
      }
    } catch (e) {
      errores.push(`${clave}: ${String(e.message).split('\n')[0]}`)
    }
    await ctx.close()
  }

  // rnk-fin con menos de 100 y rnk-propio con la banda vacía: 5 jugadores y la
  // cuenta del arnés SIN puntos (no está en Maestros: 5 filas, sin «fin»).
  // Y el ajeno sin puntos de rnk-perfil (Ajuste B): en el banco grande los diez
  // sin puntos tienen 2.500 o 0 y quedan fuera de los 100 de Fortunas (113.º a
  // 139.º), así que aquí se siembra uno —Rio_Caroni, 2.500— y se le toca en
  // Fortunas, donde sí sale.
  {
    const SIN_PUNTOS = 'Rio_Caroni'
    const todos = sembradosRanking()
    const pocos = [...todos.filter((j) => j.puntos).slice(0, 5), todos.find((j) => j.username === SIN_PUNTOS)]
    const { banco } = bancoDe({ sembrados: pocos, puntos: 0, semana: 'fuera' })
    try {
      const { ctx, page } = await abrirRankings(browser, base, 412, 915, banco, errores)
      const m = await page.evaluate(MEDIR)
      anota('rnk-fin', m.fin === false && m.filas === 5, '412x915 pocos', `filas=${m.filas} fin=${m.fin}`)
      const pr = await abrirTarjeta(page, '[data-accion="rnk-tu-abre"]')
      anota('rnk-propio', pr.nombre === YO && pr.maestros === 'Gana tu primera mano para entrar' && Math.abs(pr.h - PROPIO_H) <= 2,
        '412x915 banda vacía', `h=${pr.h.toFixed(1)} maestros="${pr.maestros}"`)
      await page.keyboard.press('Escape')

      await page.click('.rnk-pestanas .sal-chip:nth-child(2)')
      await page.waitForSelector('main.sal[data-ranking="fortunas"][data-rnk-estado="listo"]', { timeout: 10000 })
      await page.waitForTimeout(200)
      const puesto = await page.$$eval('.rnk-filas .rnk-fila', (fs, n) => fs.find((f) => f.querySelector('.rnk-nom b')?.textContent === n)?.dataset.puesto ?? null, SIN_PUNTOS)
      if (puesto === null) throw new Error(`${SIN_PUNTOS} no sale en Fortunas`)
      const aj = await abrirTarjeta(page, `.rnk-filas .rnk-fila[data-puesto="${puesto}"]`)
      anota('rnk-perfil', aj.nombre === SIN_PUNTOS && aj.estado === 'listo' && aj.maestros === 'Aún no está en este ranking' && !aj.solo && !aj.html.includes('@'),
        '412x915 ajeno sin puntos', `${aj.w.toFixed(1)}×${aj.h.toFixed(1)} nombre=${aj.nombre} (Fortunas ${puesto}) maestros="${aj.maestros}" correo=${aj.solo}`)
      await page.keyboard.press('Escape')
      await ctx.close()
    } catch (e) {
      errores.push(`412x915 pocos: ${String(e.message).split('\n')[0]}`)
    }
  }

  // rnk-nohay: MaracuchaBrava_ (puesto 3) «se va» entre la lista y el toque.
  {
    const { banco, cuenta } = bancoDe({ perdido: 'MaracuchaBrava_' })
    try {
      const { ctx, page } = await abrirRankings(browser, base, 412, 915, banco, errores)
      const antes = cuenta.ranking_top ?? 0
      await page.click('.rnk-filas .rnk-fila[data-puesto="3"]')
      const toast = await page.waitForFunction(() => {
        const t = document.querySelector('.sal-toast.is-on')
        return t && t.textContent.trim() === 'Jugador no encontrado' ? t.textContent.trim() : null
      }, null, { timeout: 5000 }).then((x) => x.jsonValue(), () => null)
      await page.waitForSelector('main.sal[data-rnk-estado="listo"]', { timeout: 5000 })
      await page.waitForTimeout(200)
      const despues = cuenta.ranking_top ?? 0
      const sinTarjeta = !(await page.$('.mp-velo'))
      anota('rnk-nohay', toast === 'Jugador no encontrado' && despues === antes + 1 && sinTarjeta, '412x915',
        `toast=${toast} ranking_top ${antes}→${despues} tarjeta=${!sinTarjeta}`)
      await ctx.close()
    } catch (e) {
      errores.push(`412x915 nohay: ${String(e.message).split('\n')[0]}`)
    }
  }

  // rnk-fresco (RNK-1d): el reloj y la visibilidad, fingidos SÓLO en la página
  // del arnés. `Date.now()` lleva un salto que el arnés mueve (la pantalla
  // guarda la última consulta con `Date.now()`), y `visibilityState` lo pone el
  // arnés antes de lanzar `visibilitychange`, como al bloquear el teléfono.
  {
    const { banco, cuenta } = bancoDe()
    const fingir = (page) => page.addInitScript(() => {
      window.__rnkSalto = 0
      const ahora = Date.now.bind(Date)
      Date.now = () => ahora() + window.__rnkSalto
      window.__rnkOculta = false
      Object.defineProperty(Document.prototype, 'visibilityState', { configurable: true, get() { return window.__rnkOculta ? 'hidden' : 'visible' } })
      Object.defineProperty(Document.prototype, 'hidden', { configurable: true, get() { return window.__rnkOculta } })
      // «Cargando…» que aparezca durante un refresco: el refresco no debe pintarlo.
      window.__rnkCargo = 0
      new MutationObserver(() => { if (document.querySelector('.rnk-estado')) window.__rnkCargo++ })
        .observe(document, { childList: true, subtree: true })   // aún no hay <html>: se observa el documento
    })
    // Se va y vuelve con el reloj `seg` segundos por delante de la carga.
    const irYVolver = (page, seg) => page.evaluate(async (ms) => {
      window.__rnkOculta = true
      document.dispatchEvent(new Event('visibilitychange'))
      window.__rnkSalto = ms
      window.__rnkOculta = false
      window.__rnkCargo = 0
      document.dispatchEvent(new Event('visibilitychange'))
      await new Promise((ok) => setTimeout(ok, 600))
      const lista = document.querySelector('.rnk-lista')
      return {
        scrollTop: lista?.scrollTop ?? null,
        ranking: document.querySelector('main.sal')?.dataset.ranking ?? null,
        estado: document.querySelector('main.sal')?.dataset.rnkEstado ?? null,
        cargo: window.__rnkCargo,
        tarjeta: !!document.querySelector('.mp-velo'),
      }
    }, seg * 1000)
    const llamadas = () => `${cuenta.ranking_top ?? 0}/${cuenta.ranking_mio ?? 0}`
    try {
      const { ctx, page } = await abrirRankings(browser, base, 412, 915, banco, errores, fingir)
      const s0 = await page.evaluate(() => { const l = document.querySelector('.rnk-lista'); l.scrollTop = 900; return l.scrollTop })
      await page.waitForTimeout(150)
      // < 60 s: nada.
      let antes = llamadas()
      let v = await irYVolver(page, 59)
      anota('rnk-fresco', llamadas() === antes && v.scrollTop === s0, '412x915 59 s', `llamadas top/mio ${antes}→${llamadas()} scrollTop ${s0}→${v.scrollTop}`)
      // ≥ 60 s: una y una, sin moverse.
      const [t0, m0] = [cuenta.ranking_top ?? 0, cuenta.ranking_mio ?? 0]
      v = await irYVolver(page, 61)
      const [t1, m1] = [cuenta.ranking_top ?? 0, cuenta.ranking_mio ?? 0]
      anota('rnk-fresco', t1 === t0 + 1 && m1 === m0 + 1 && v.scrollTop === s0 && v.ranking === 'maestros' && v.estado === 'listo' && v.cargo === 0,
        '412x915 61 s', `top ${t0}→${t1} mio ${m0}→${m1} scrollTop ${s0}→${v.scrollTop} pestaña=${v.ranking} estado=${v.estado} cargando=${v.cargo}`)
      // Con la tarjeta abierta: la lista de detrás se refresca y la tarjeta se queda.
      // El clic trae la fila 3 a la vista (Playwright desplaza la lista hasta
      // ella): con la tarjeta ya abierta, la lista vuelve a 900 y se compara
      // contra esa cifra.
      await page.click('.rnk-filas .rnk-fila[data-puesto="3"]')
      await page.waitForSelector('.mp-velo[data-mp-estado="listo"]', { timeout: 5000 })
      const s1 = await page.evaluate(() => { const l = document.querySelector('.rnk-lista'); l.scrollTop = 900; return l.scrollTop })
      await page.waitForTimeout(150)
      const [t2, m2] = [cuenta.ranking_top ?? 0, cuenta.ranking_mio ?? 0]
      v = await irYVolver(page, 61 + 61)
      const [t3, m3] = [cuenta.ranking_top ?? 0, cuenta.ranking_mio ?? 0]
      anota('rnk-fresco', t3 === t2 + 1 && m3 === m2 + 1 && v.tarjeta && s1 > 0 && v.scrollTop === s1, '412x915 tarjeta abierta',
        `top ${t2}→${t3} mio ${m2}→${m3} tarjeta=${v.tarjeta} scrollTop ${s1}→${v.scrollTop}`)
      // RNK-2 · por pestaña × ventana: en «Esta semana», su propia última consulta.
      await page.keyboard.press('Escape')
      await aVentana(page, 'semana')
      const semanales = () => [cuenta.ranking_semana_top ?? 0, cuenta.ranking_semana_mio ?? 0, cuenta.ahora ?? 0, cuenta.ranking_top ?? 0, cuenta.ranking_mio ?? 0]
      const rotulo = () => page.$eval('.rnk-cierra', (e) => e.textContent.trim())
      let a0 = semanales()
      v = await irYVolver(page, 122 + 59)
      let a1 = semanales()
      anota('rnk-fresco', a1.join() === a0.join() && v.estado === 'listo', '412x915 semana 59 s', `semana_top/semana_mio/ahora/top/mio ${a0.join('/')}→${a1.join('/')}`)
      a0 = semanales()
      v = await irYVolver(page, 122 + 61)
      a1 = semanales()
      const r1 = await rotulo()
      anota('rnk-fresco', a1[0] === a0[0] + 1 && a1[1] === a0[1] + 1 && a1[2] === a0[2] + 1 && a1[3] === a0[3] && a1[4] === a0[4]
        && v.estado === 'listo' && v.cargo === 0 && /^Cierra en /.test(r1), '412x915 semana 61 s',
        `semana_top/semana_mio/ahora/top/mio ${a0.join('/')}→${a1.join('/')} cargando=${v.cargo} rótulo="${r1}"`)
      await ctx.close()
    } catch (e) {
      errores.push(`412x915 fresco: ${String(e.message).split('\n')[0]}`)
    }
    // Sin reloj mientras se ve.
    const fuente = readFileSync(new URL('../../src/screens/Rankings.jsx', import.meta.url), 'utf8')
    anota('rnk-fresco', !/setInterval/.test(fuente), 'Rankings.jsx', `setInterval=${/setInterval/.test(fuente)}`)
  }

  // ── RNK-2 · rnk-ventana ──────────────────────────────────────────────────
  {
    const { banco, cuenta } = bancoDe()
    try {
      const { ctx, page, abrio } = await abrirRankings(browser, base, 412, 915, banco, errores, null, { ventana: 'semana' })
      const foto = () => page.evaluate(() => {
        const q = (s) => document.querySelector(s)
        const chips = [...document.querySelectorAll('.rnk-ventanas .sal-chip')]
        return {
          ventana: q('main.sal').dataset.rnkVentana, ranking: q('main.sal').dataset.ranking,
          pulsado: chips.map((c) => c.getAttribute('aria-pressed')).join('/'),
          filas: document.querySelectorAll('.rnk-filas .rnk-fila').length,
          lista: Math.round(q('.rnk-lista').getBoundingClientRect().height * 10) / 10,
          banda: q('.rnk-tu-l strong')?.textContent ?? null,
        }
      })
      const c = () => ({ st: cuenta.ranking_semana_top ?? 0, sm: cuenta.ranking_semana_mio ?? 0, ah: cuenta.ahora ?? 0, t: cuenta.ranking_top ?? 0, m: cuenta.ranking_mio ?? 0 })
      const f0 = await foto(); const c0 = c()
      anota('rnk-ventana', abrio === 'semana' && f0.ventana === 'semana' && f0.pulsado === 'false/true' && f0.filas === 9 && f0.banda === 'Puesto 6'
        && c0.st === 1 && c0.sm === 1 && c0.ah === 1 && c0.t === 0 && c0.m === 0, '412x915 abre',
        `${JSON.stringify(f0)} llamadas ${JSON.stringify(c0)}`)
      await aVentana(page, 'siempre')
      const f1 = await foto(); const c1 = c()
      await aVentana(page, 'semana')
      const f2 = await foto()
      anota('rnk-ventana', f1.ventana === 'siempre' && f1.filas === 100 && c1.t === 1 && c1.m === 1 && c1.st === 1 && c1.sm === 1
        && Math.abs(f1.lista - f0.lista) <= 0.5 && Math.abs(f2.lista - f0.lista) <= 0.5 && f2.filas === 9, '412x915 de siempre y vuelta',
        `siempre=${JSON.stringify(f1)} llamadas ${JSON.stringify(c1)} · lista semana/siempre/semana ${f0.lista}/${f1.lista}/${f2.lista}`)
      await page.click('.rnk-pestanas .sal-chip:nth-child(2)')
      await page.waitForSelector('main.sal[data-ranking="fortunas"][data-rnk-estado="listo"]', { timeout: 10000 })
      const f3 = await foto()
      await aVentana(page, 'siempre')
      await page.click('.rnk-pestanas .sal-chip:nth-child(1)')
      await page.waitForSelector('main.sal[data-ranking="maestros"][data-rnk-estado="listo"]', { timeout: 10000 })
      const f4 = await foto()
      anota('rnk-ventana', f3.ventana === 'semana' && f3.ranking === 'fortunas' && f3.filas === 11 && f3.banda === 'Puesto 7' && f4.ventana === 'siempre' && f4.filas === 100,
        '412x915 la ventana se conserva', `semana→Fortunas ${JSON.stringify(f3)} · siempre→Maestros ${JSON.stringify(f4)}`)
      await page.click('[data-accion="volver"]')
      const otra = await entrarARankings(page)
      anota('rnk-ventana', otra === 'semana', '412x915 no se recuerda', `salió en «De siempre» y volvió a entrar en «${otra}»`)
      await ctx.close()
    } catch (e) {
      errores.push(`412x915 ventana: ${String(e.message).split('\n')[0]}`)
    }
  }

  // ── RNK-2 · rnk-semana-vacia ─────────────────────────────────────────────
  const VISTA_SEMANA = () => {
    const q = (s) => document.querySelector(s)
    const lista = q('.rnk-lista')
    const vacio = q('.rnk-tu .rnk-vacio')
    return {
      estado: q('main.sal').dataset.rnkEstado, cab: !!lista.querySelector('.rnk-cab-lista'),
      filas: document.querySelectorAll('.rnk-filas .rnk-fila').length, yo: !!q('.rnk-filas .rnk-fila.es-yo'),
      frasesEnLista: [...lista.querySelectorAll('.rnk-estado, .rnk-fin, .rnk-familia')].length,
      banda: vacio?.textContent ?? null, borde: vacio ? getComputedStyle(vacio).borderTopStyle : null,
      cierra: q('.rnk-cierra')?.textContent.trim() ?? null,
    }
  }
  for (const [caso, semana] of [['vacía', 'vacia'], ['sin la tuya', 'fuera']]) {
    const { banco } = bancoDe({ semana })
    try {
      const { ctx, page } = await abrirRankings(browser, base, 412, 915, banco, errores, null, { ventana: 'semana' })
      const m = await page.evaluate(VISTA_SEMANA)
      await page.click('.rnk-pestanas .sal-chip:nth-child(2)')
      await page.waitForSelector('main.sal[data-ranking="fortunas"][data-rnk-ventana="semana"]:is([data-rnk-estado="listo"], [data-rnk-estado="vacio"])', { timeout: 10000 })
      await page.waitForTimeout(200)
      const f = await page.evaluate(VISTA_SEMANA)
      const banda = (x, frase) => x.banda === frase && x.borde === 'dashed' && /^Cierra en /.test(x.cierra)
      if (semana === 'vacia') {
        const sola = (x) => x.estado === 'vacio' && x.cab && x.filas === 0 && x.frasesEnLista === 0
        anota('rnk-semana-vacia', sola(m) && banda(m, 'Gana una mano esta semana para entrar'), '412x915 vacía Maestros', JSON.stringify(m))
        anota('rnk-semana-vacia', sola(f) && banda(f, 'Aún no sumaste esta semana'), '412x915 vacía Fortunas', JSON.stringify(f))
      } else {
        anota('rnk-semana-vacia', m.estado === 'listo' && m.filas === 8 && !m.yo && banda(m, 'Gana una mano esta semana para entrar')
          && f.estado === 'listo' && f.filas === 10 && !f.yo && banda(f, 'Aún no sumaste esta semana'), '412x915 sin la tuya',
        `Maestros ${JSON.stringify(m)} · Fortunas ${JSON.stringify(f)}`)
      }
      await ctx.close()
    } catch (e) {
      errores.push(`412x915 semana ${caso}: ${String(e.message).split('\n')[0]}`)
    }
  }

  // ── RNK-2 · rnk-cierra ───────────────────────────────────────────────────
  const CIERRA = () => {
    const q = (s) => document.querySelector(s)
    const c = q('.rnk-cierra')
    const chips = [...document.querySelectorAll('.rnk-ventanas .sal-chip')]
    const r2 = (x) => Math.round(x * 100) / 100
    return {
      texto: c.textContent.trim(), corta: c.scrollWidth > c.clientWidth + 0.5, ancho: r2(c.getBoundingClientRect().width),
      chips: chips.map((b) => r2(b.getBoundingClientRect().width)).join('/'),
      chipsH: chips.map((b) => r2(b.getBoundingClientRect().height)).join('/'),
      chipCorta: chips.some((b) => b.scrollWidth > b.clientWidth + 0.5),
      fila: r2(q('.rnk-ventanas').getBoundingClientRect().height),
    }
  }
  const HORA = 3_600_000
  for (const [caso, cierra, esperado] of [['3 días', 3 * DIA - 60_000, 'Cierra en 3 días'], ['5 h', 5 * HORA - 60_000, 'Cierra en 5 h'], ['40 min', 40 * 60_000, 'Cierra en menos de 1 h']]) {
    const { banco } = bancoDe({ cierra })
    try {
      const { ctx, page } = await abrirRankings(browser, base, 360, 640, banco, errores, null, { ventana: 'semana' })
      const s = await page.evaluate(CIERRA)
      await aVentana(page, 'siempre')
      const v = await page.evaluate(CIERRA)
      const base_ = s.texto === esperado && v.texto === '' && !s.corta
      if (caso !== '40 min') {
        anota('rnk-cierra', base_, `360x640 ${caso}`, `semana="${s.texto}" siempre="${v.texto}" corta=${s.corta}`)
      } else {
        // El más largo: cabe, y los chips son los de la fila vacía (no los empuja).
        anota('rnk-cierra', base_ && !s.chipCorta && s.chips === v.chips && s.fila === v.fila && s.chipsH.split('/').every((x) => Math.abs(Number(x) - 44) <= 0.5) && Math.abs(s.fila - 44) <= 0.5,
          '360x640 el más largo', `"${s.texto}" celda ${s.ancho} px corta=${s.corta} · chips ${s.chips} (vacía ${v.chips}) alto ${s.chipsH} · fila ${s.fila} (vacía ${v.fila})`)
      }
      await ctx.close()
    } catch (e) {
      errores.push(`360x640 cierra ${caso}: ${String(e.message).split('\n')[0]}`)
    }
  }
  {
    // El teléfono con el reloj dos días adelantado: sin el desfase diría «24 h».
    const { banco } = bancoDe({ cierra: 3 * DIA - 60_000 })
    const adelantado = (page) => page.addInitScript((ms) => { const ahora = Date.now.bind(Date); Date.now = () => ahora() + ms }, 2 * DIA)
    try {
      const { ctx, page } = await abrirRankings(browser, base, 412, 915, banco, errores, adelantado, { ventana: 'semana' })
      const s = await page.evaluate(CIERRA)
      anota('rnk-cierra', s.texto === 'Cierra en 3 días', '412x915 reloj +2 días', `"${s.texto}" (sin el desfase sería «Cierra en 24 h»)`)
      await ctx.close()
    } catch (e) {
      errores.push(`412x915 cierra desfase: ${String(e.message).split('\n')[0]}`)
    }
    const fuente = readFileSync(new URL('../../src/screens/Rankings.jsx', import.meta.url), 'utf8')
    const relojes = fuente.match(/setInterval|setTimeout|requestAnimationFrame/g) ?? []
    anota('rnk-cierra', relojes.length === 0, 'Rankings.jsx', `relojes=${JSON.stringify(relojes)}`)
  }

  // ANU-1 · rnk-cabecera (tramo R): la cabecera fija de la lista es opaca. Se desplaza la lista
  // de 4 en 4 px durante dos filas y pico, y ni su píxel central ni ningún otro de la caja
  // cambian respecto a la lista arriba del todo. El control, en la misma celda: con el fondo
  // translúcido que tenía, la fila de abajo SÍ se ve; si no, la celda no mediría nada y es roja.
  for (const ranking of ['maestros', 'fortunas']) {
    try {
      const { ctx, page } = await abrirRankings(browser, base, 360, 640, bancoDe().banco, errores)
      if (ranking === 'fortunas') {
        await page.click('.rnk-pestanas .sal-chip:nth-child(2)')
        await page.waitForSelector('main.sal[data-ranking="fortunas"][data-rnk-estado="listo"]', { timeout: 10000 })
        await page.waitForTimeout(300)
      }
      const caja = await page.$eval('.rnk-cab-lista', (el) => { const r = el.getBoundingClientRect(); return { x: Math.ceil(r.left), y: Math.ceil(r.top), width: Math.floor(r.width) - 1, height: Math.floor(r.height) - 1 } })
      const foto = async (y) => {
        const s = await page.evaluate(async (v) => {
          const l = document.querySelector('.rnk-lista'); l.scrollTop = v
          await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)))
          return l.scrollTop
        }, y)
        const { data, info } = await sharp(await page.screenshot({ clip: caja })).removeAlpha().raw().toBuffer({ resolveWithObject: true })
        return { s, data, info }
      }
      const barrido = async () => {
        const cero = await foto(0)
        const { width: w, height: h } = cero.info
        const c = (Math.floor(h / 2) * w + Math.floor(w / 2)) * 3
        let centro = 0, caben = 0, distintos = 0, bajo = 0
        for (let y = 4; y <= 128; y += 4) {
          const f = await foto(y)
          if (f.s === y) caben++
          centro = Math.max(centro, ...[0, 1, 2].map((k) => Math.abs(f.data[c + k] - cero.data[c + k])))
          let n = 0
          for (let i = 0; i < f.data.length; i++) { const d = Math.abs(f.data[i] - cero.data[i]); if (d > 0) n++; if (d > bajo) bajo = d }
          distintos = Math.max(distintos, n)
        }
        await foto(0)
        return { centro, distintos, bajo, caben }
      }
      const r = await barrido()
      await page.addStyleTag({ content: `:not(html):not(html) .sal-cuerpo.es-rnk .rnk-cab-lista.rnk-cab-lista { background: rgba(var(--${ranking === 'fortunas' ? 'vino' : 'green'}-abyss-rgb), ${ranking === 'fortunas' ? 0.94 : 0.92}); }` })
      const control = await barrido()
      anota('rnk-cabecera', r.caben === 32 && r.centro === 0 && r.distintos === 0 && control.distintos > 0, `360x640 ${ranking}`,
        `centro Δ=${r.centro} · caja: ${r.distintos} muestras distintas (Δ máx ${r.bajo}) · control translúcido: centro Δ=${control.centro}, ${control.distintos} distintas (Δ máx ${control.bajo}) · pasos ${r.caben}/32`)
      await ctx.close()
    } catch (e) {
      errores.push(`360x640 cabecera ${ranking}: ${String(e.message).split('\n')[0]}`)
    }
  }

  // ANU-1 · rnk-subtitulo (STOP-A, decisión 1): el subtítulo entero y su caja reservada. Las
  // cuatro vistas (dos pestañas × dos ventanas) tienen que medir lo mismo al centésimo.
  const SUBTITULO = () => {
    const q = (s) => document.querySelector(s)
    const r2 = (x) => Math.round(x * 100) / 100
    const caja = (s) => { const b = q(s).getBoundingClientRect(); return [b.left, b.top, b.width, b.height].map(r2).join(' ') }
    const p = q('.rnk-sub'), b = p.getBoundingClientRect(), lh = parseFloat(getComputedStyle(p).lineHeight)
    const rango = document.createRange(); rango.selectNodeContents(p)
    const rs = [...rango.getClientRects()]
    const medios = [...new Set(rs.map((x) => Math.round(x.top + x.height / 2)))].sort((x, y) => x - y)
    const c = q('.rnk-cierra'), l = q('.rnk-lista').getBoundingClientRect(), tu = q('.rnk-tu').getBoundingClientRect()
    return {
      texto: p.textContent, lineas: medios.length,
      entero: rs.every((x) => x.left >= b.left - 0.5 && x.right <= b.right + 0.5)
        && medios[0] - lh / 2 >= b.top - 1 && medios.at(-1) + lh / 2 <= b.bottom + 1,
      cajas: { sub: caja('.rnk-sub'), lista: caja('.rnk-lista'), chips: caja('.rnk-ventanas'), banda: caja('.rnk-tu') },
      cierra: c.textContent.trim(), cierraCorta: c.scrollWidth > c.clientWidth + 0.5,
      listaH: l.height,
      // La lista, por encima de la banda (o en su propia columna), dentro de la ventana y con el cuerpo quieto.
      listaEntera: (l.bottom <= tu.top + 0.5 || l.left >= tu.right - 0.5) && l.bottom <= innerHeight + 0.5 && l.height > 0
        && q('.sal-cuerpo').scrollHeight <= q('.sal-cuerpo').clientHeight + 1 && document.scrollingElement.scrollHeight <= innerHeight + 1,
    }
  }
  for (const [w, h, lineas] of SUB_TAMANOS) {
    const clave = `${w}x${h}`
    try {
      const { ctx, page } = await abrirRankings(browser, base, w, h, bancoDe({ cierra: 3 * DIA - 60_000 }).banco, errores, null, { ventana: 'semana' })
      const aPestana = async (n, ranking) => {
        await page.click(`.rnk-pestanas .sal-chip:nth-child(${n})`)
        await page.waitForSelector(`main.sal[data-ranking="${ranking}"][data-rnk-estado="listo"]`, { timeout: 10000 })
        await page.waitForTimeout(200)
      }
      const v = {}
      v.maestrosSemana = await page.evaluate(SUBTITULO)
      await aPestana(2, 'fortunas'); v.fortunasSemana = await page.evaluate(SUBTITULO)
      await aVentana(page, 'siempre'); v.fortunasSiempre = await page.evaluate(SUBTITULO)
      await aPestana(1, 'maestros'); v.maestrosSiempre = await page.evaluate(SUBTITULO)
      // El control: la caja de una línea de antes. Ese texto, ahí, se corta.
      await page.addStyleTag({ content: ':not(html):not(html) .sal-cuerpo.es-rnk > .rnk-sub.rnk-sub { display: block; white-space: nowrap; } :not(html):not(html) .sal-cuerpo.es-rnk > .rnk-sub.rnk-sub::after { content: none; }' })
      await aPestana(2, 'fortunas'); await aVentana(page, 'semana')
      const control = await page.evaluate(SUBTITULO)
      const todas = Object.values(v), f = v.fortunasSemana
      const quietas = todas.every((x) => JSON.stringify(x.cajas) === JSON.stringify(f.cajas))
      const cede = control.listaH - f.listaH
      const ok = todas.every((x) => x.entero && x.listaEntera && !x.cierraCorta) && f.lineas === lineas
        && new Set(todas.map((x) => x.texto)).size === 4 && quietas
        && v.maestrosSemana.cierra === 'Cierra en 3 días' && f.cierra === 'Cierra en 3 días'
        && Math.round(cede) <= 22 && control.texto === f.texto && !control.entero
      anota('rnk-subtitulo', ok, clave, `«${f.texto}» líneas=${f.lineas}/${lineas} · entero ${todas.map((x) => x.entero).join('/')} · quietas=${quietas} ${JSON.stringify(quietas ? f.cajas : todas.map((x) => x.cajas))} · «${f.cierra}» corta=${f.cierraCorta} · lista entera ${todas.map((x) => x.listaEntera).join('/')}, ${control.listaH.toFixed(1)} → ${f.listaH.toFixed(1)} (cede ${cede.toFixed(1)}) · control de una línea: entero=${control.entero}`)
      await ctx.close()
    } catch (e) {
      errores.push(`${clave} subtitulo: ${String(e.message).split('\n')[0]}`)
    }
  }

  // TIE-1b 1b-iii · rnk-corona (INV-96/97): la corona sale donde el banco dice Premium y en
  // ningún otro sitio, y no mueve nada. La misma lista, sin Premium y con él (el propio y las
  // filas 1 y 3 del top), en los siete tamaños de la lámina 1b-iiiL (ficha §2.2): la altura de
  // CADA fila de la vista, la banda
  // y el nombre del mini-perfil propio, Δ = 0 (las cajas de `.rnk-corona` y `.mp-corona` ya
  // estaban reservadas e invisibles, O1). Y la corona del mini-perfil, visible.
  {
    const VISTA = () => {
      const filas = [...document.querySelectorAll('.rnk-filas .rnk-fila, .rnk-tu .rnk-fila')].filter((f) => {
        const r = f.getBoundingClientRect()
        return r.height > 0 && r.bottom > 0 && r.top < innerHeight
      })
      const tu = document.querySelector('.rnk-tu')
      return {
        filas: filas.map((f) => ({
          nombre: f.querySelector('.rnk-nom b')?.textContent ?? null,
          h: Math.round(f.getBoundingClientRect().height * 100) / 100,
          corona: !!f.querySelector('svg.corona'),
          enBanda: !!f.closest('.rnk-tu'),
        })),
        banda: tu ? Math.round(tu.getBoundingClientRect().height * 100) / 100 : null,
      }
    }
    const MP = () => {
      const n = document.querySelector('.mp-nom'), c = n?.querySelector('.mp-corona')
      return { nomH: n ? Math.round(n.getBoundingClientRect().height * 100) / 100 : null, visible: c ? getComputedStyle(c).visibility : null, svg: c?.tagName.toLowerCase() ?? null }
    }
    for (const [w, h] of CORONA_TAMANOS) {
      const clave = `${w}x${h}`
      try {
        const sin = bancoDe()
        const s = await abrirRankings(browser, base, w, h, sin.banco, errores)
        const vSin = await s.page.evaluate(VISTA)
        const mpSin = await abrirTarjeta(s.page, '.rnk-tu .rnk-fila').then(() => s.page.evaluate(MP))
        await s.ctx.close()
        const top = vSin.filas.filter((f) => !f.enBanda).map((f) => f.nombre)
        const premium = [top[0], top[2]]
        const con = bancoDe({ premium: { propioMs: 7 * DIA, nombres: premium } })
        const c = await abrirRankings(browser, base, w, h, con.banco, errores)
        const vCon = await c.page.evaluate(VISTA)
        const mpCon = await abrirTarjeta(c.page, '.rnk-tu .rnk-fila').then(() => c.page.evaluate(MP))
        await c.ctx.close()
        const esperadas = new Set([...premium, YO])
        const malas = vCon.filas.filter((f) => f.corona !== esperadas.has(f.nombre))
        const mismas = vCon.filas.length === vSin.filas.length && vCon.filas.every((f, i) => f.nombre === vSin.filas[i].nombre && Math.abs(f.h - vSin.filas[i].h) <= 0.01)
        // La cuenta propia sale en el top y en la banda: las coronas son las filas de los tres.
        const conCorona = new Set(vCon.filas.filter((f) => f.corona).map((f) => f.nombre))
        anota('rnk-corona', vSin.filas.length > 3 && vSin.filas.every((f) => !f.corona) && malas.length === 0 && mismas
          && conCorona.size === 3 && [...esperadas].every((x) => conCorona.has(x)),
          `${clave} filas`, `filas=${vCon.filas.length} coronas=${vCon.filas.filter((f) => f.corona).map((f) => f.nombre).join('/')} malas=${JSON.stringify(malas.slice(0, 3))} alturas Δ=0 ${mismas}`)
        anota('rnk-corona', vSin.banda !== null && Math.abs(vCon.banda - vSin.banda) <= 0.01 && vCon.filas.some((f) => f.enBanda && f.corona)
          && mpSin.visible === 'hidden' && mpCon.visible === 'visible' && mpCon.svg === 'svg' && Math.abs(mpCon.nomH - mpSin.nomH) <= 0.01,
        `${clave} banda y mini-perfil`, `banda ${vSin.banda}→${vCon.banda} · mp-nom ${mpSin.nomH}→${mpCon.nomH} · corona ${mpSin.visible}→${mpCon.visible} (${mpCon.svg})`)
      } catch (e) {
        errores.push(`${clave} corona: ${String(e.message).split('\n')[0]}`)
      }
    }
  }

  // Una puerta con menos medidas de las esperadas no es verde (un verde mide lo que dice).
  for (const x of Object.values(puertas)) {
    x.ok = x.fallos.length === 0 && x.medidas.length === x.esperadas
  }
  puertas.consola = { errores, ok: errores.length === 0 }
  const verde = Object.values(puertas).every((x) => x.ok === true)
  const resumen = `${verde ? 'VERDE' : 'ROJO'} · ` + Object.entries(puertas).map(([k, x]) => `${k} ${x.ok ? '✓' : '✗'}${x.medidas ? ` (${x.medidas.length}/${x.esperadas})` : ''}`).join(' · ')
  console.log(`── RNK · ${resumen}`)
  for (const [k, x] of Object.entries(puertas)) {
    for (const f of x.fallos ?? []) console.log(`   ${k} ✗ ${f}`)
    for (const mm of x.medidas ?? []) console.log(`   ${k} · ${mm}`)
  }
  for (const e of errores.slice(0, 8)) console.log(`   consola · ${e}`)
  return { verde, puertas, resumen }
}
