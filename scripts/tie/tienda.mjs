// ── TIE-1 1a · el modo `tienda` de diagDSK ──────────────────────────────────
// Rector: AJILEI_TIE-1_Fase1a_v1.0.md §3.5. Vive en su módulo, como `cfg`,
// `rnk` y `suma`; diagDSK sólo lo llama y lee su veredicto por `verde`.
//
// CONTRA EL BUNDLE REAL (4173) con la sesión simulada de `contextoCap` y el
// banco imitado por contexto (el contrato de `20261031150000_tie1a_inventario`
// en JS): la tienda se abre por el «+» del lobby, como la abrirá el jugador.
//
// LA MEDIDA DE LOS TOCABLES ES LA DE `cfg` (y la de la lámina 1a-L): zona
// GEOMÉTRICA (caja ∪ `::after`) ≥ 43,5 y zona EFECTIVA (barrido en cruz con
// `elementFromPoint`, tope 600) ≥ 43, y ningún solape entre dos zonas.
//
// LAS PUERTAS (cada una con su nombre; una celda sin medir es roja):
//   tie.zona      ≥ 44 en estantes, filas, «Usar», muestras de tono, CTA,
//                 enlace «Conseguir monedas», botones de la ventana, flecha,
//                 casa, «+», ⚙ y ojito, en los seis tamaños (Monedas, Tapetes,
//                 la vista del grafito y la ventana)
//   tie.solape    cero solape entre zonas, en las mismas vistas
//   tie.estantes  los cinco, en su orden, uno con `aria-pressed`; los tres
//                 últimos «Pronto»; bajo 760 de ancho la fila desplaza y el
//                 activo está entero a la vista; de 760 en adelante, no desplaza.
//                 TIE-2 (traducida): la barra 3 + 2 del escaparate, en el orden
//                 monedas · premium · avatares / tapetes · reversos, ninguno en
//                 «Pronto», y NUNCA desplaza (los cinco enteros en los seis tamaños)
//   tie.puerta    vitrina ↔ mesa: `body` con `data-tapete`/`data-tapete-tono` y
//                 una `.vit` con los mismos, los 9 valores (8 tokens del tapete
//                 en `body` y `.vit`, y `--luz-k` en `.game-table-screen` y en
//                 `.vit-fondo`) iguales en los 11 casos (INV-77)
//   tie.ventana   los cuatro estados: «confirmar» con Precio · Tu saldo · Te
//                 quedarán; «comprando» con `aria-busy` y los botones quietos;
//                 «listo» (vista en «✓ En uso», aviso, píldora y banco al día);
//                 «error» (la línea O1, el saldo intacto) y el reintento que sí
//   tie.falta     4.000 HC frente al vinotinto: CTA atenuado, «No te alcanza:
//                 faltan 21.000 HC» y el enlace lleva al estante Monedas
//   tie.ojito     la píldora de la tienda tapa la cifra (INV-69 de la 1a) y la
//                 ventana enseña el saldo igual
//   tie.inventario  con grafito oscuro en uso y azul comprado: la lista dice
//                 «✓ En uso» / «Usar» / precio; «Usar» y un tono cambian el
//                 servidor y la vitrina sólo con su «ok»
//   tie.contraste VIS-1, la gemela de `cfg.contraste`: el texto del token ≥ 4,5
//                 bajo su tinta en Monedas, Premium (desde la 1b-iii, en lugar de Tapetes,
//                 cuya única muestra era el estante «Pronto») y la vista del artículo sin saldo
//                 («No te alcanza», INV-79), y el rótulo de la vitrina a 0,55, igual que el de la mesa (INV-77)
//   TIE-1b 1b-i · los reversos (el estante abre; quedan «Pronto» avatares y premium):
//   tie.rev       el estante en siete casos contra el banco imitado: vacia (el oficial
//                 «✓ En uso», los demás «Comprar» con su precio), comprado («Usar» el
//                 verde y volver al oficial con «Usar»), en-uso (azul claro: la vitrina
//                 en claro, el tono a oscuro gratis), sin-saldo (azul con 4.000: «No te
//                 alcanza: faltan 3.500 HC»), tonos (verde y azul, los tres; negro,
//                 tricolor y oficial sin selector; comprar azul claro: ventana, «¡Listo!
//                 Azul es tu reverso», banco con azul claro en uso), error (la línea O1 y
//                 el reintento) y ojito (la cifra tapada; la ventana enseña el saldo)
//   tie.rev-vitrina  INV-94 · Δ = 0: la carta de la vitrina resuelve `--rev-campo`,
//                 `--rev-raya` y `--rev-halo` IGUALES a los de `reversosColores.js` —la
//                 tabla que pinta `ReversoSvg` en la mesa (y que `diagDSK rev` p3a/p3c
//                 mide en la mesa)— y a los de su minicarta, para los 9 casos (el oficial:
//                 el mismo <img> `reverso_carta_mesa`), en los seis tamaños.
//                 Control rojo: TIE_CONTROL=rev-vitrina (una regla CSS con !important pisa el campo
//                 dentro de la vitrina)
//   TIE-1b 1b-ii · los avatares (el estante abre; queda «Pronto» premium):
//   tie.ava       en los seis tamaños: el estante (doce filas, zonas de 44 y solapes) y la
//                 vitrina de Carmen (V3 con el ajuste L-1): el hueco mide 200 px CSS en PC
//                 (acostado y ≥ 601 de alto) y 160 en el resto, y NO cambia al pasar a
//                 «Animado» (Carmen t1 está hecha: se pinta a 102 dentro, `.is-256`), ni el
//                 botón anclado; conmutador y pieles de 44. Y cuatro casos contra el banco
//                 imitado (1366×768): mejora (Carmen t3 estática en uso → «Animado»: pendiente
//                 «hasta 72 h», «Mejorar a animado», 18.000; comprarla: ventana «¿Comprar
//                 Carmen · Animado?», «¡Listo! Carmen es tu avatar», banco con las dos filas en
//                 t3 y el animado en uso, la barra con el estático), animado (Claudio t2 sin el
//                 estático: 30.000, el banco crea las dos filas, la vitrina anima), piel
//                 (Marisela animada t1 → t2: gratis, las dos filas en t2, la vitrina y la barra
//                 en `f03_t2_a`) y usar (la fila de Omar: «Usar» lo pone en uso en el banco).
//                 Tramo A3 · vender el animado: la ficha de la vitrina en un tono sin animar
//                 (A3-1: «Llévate a …» / «Dale vida a …», con la nota de 72 h solo si el tono
//                 mirado no está animado, antes de comprar; «Animada en producción · lista en
//                 máximo 72 h» después) y el RECIBO (la ventana en `recibo`, inmediato al pago) en sus
//                 cinco casos: estático, animado con 0, 1 y 4 hechos y mejora (0 y 1): el avatar
//                 pintado en la piel elegida (animado si está hecha) en el hueco de la vitrina,
//                 el halo dorado, el texto exacto del caso, el foco en «Cerrar» y, con
//                 `prefers-reduced-motion`, el halo quieto; y en 360×640 y 915×412, el hueco
//                 de 160 y la ventana entera dentro de la pantalla. A3-1 · caída: un animado
//                 «hecho» sin archivo (404) se pinta estático del mismo tono, lleno, en la
//                 vitrina, el recibo y la barra (`data-avatar-caido`).
//                 Control rojo: TIE_CONTROL=ava-vitrina (el hueco a 150 px);
//                 TIE_CONTROL=ava-recibo (sin halo)
//   TIE-1b 1b-iii · packs y Premium (Tienda v1.6; Premium abre, ningún estante en «Pronto»):
//   tie.premium   en los seis tamaños: Monedas con las cuatro filas de packs (sus dólares
//                 de `config/packs.js`, el «mejor valor» solo en la última, texto, precio
//                 y «Pronto» en UNA línea sin cortes) y un solo pie de impuestos; Premium
//                 sin serlo (cuatro beneficios, los tres planes de `config/premiumPlanes.js`
//                 sin atenuar, la prueba y un pie, sin «Eres Premium») y siéndolo (el banco
//                 con la cuenta Premium: «Eres Premium» con su corona y los tres planes
//                 atenuados); ni rastro de «Paddle». Las zonas y los solapes de las dos
//                 vistas entran en tie.zona y tie.solape (el «Pronto» de cada fila, ≥ 44);
//                 tie.contraste mide las muestras tenues nuevas (premium y premium-eres,
//                 con las filas atenuadas contadas aparte, y que estén; desde ASI-1,
//                 esas filas se cuentan al pie de la lista de Premium)
//   TIE-2 · el escaparate (traducciones, sin bajar umbrales): las filas de packs y planes son
//                 tarjetas (la estrella primero, con su cinta; luego la cuadrícula): cada
//                 una con sus partes dentro, sin cortes, su pastilla en dólares y «Pronto»
//                 debajo; «tie.zona» mide además la pastilla de precio de cada tarjeta
//                 (`.tie-boton-precio`, ≥ 44 con su `::after`) en lugar del botón «Pronto»;
//                 en Reversos, la lista va en el orden del escaparate y la nota de la fila
//                 pasa a ser la cifra de la pastilla
//   consola       sin errores de página
//
// Capturas en `capturas-dsk/tienda/` (regenerables).

import { mkdirSync } from 'node:fs'
import { contextoCap, PERFIL_CAP } from '../cap/capMesa.mjs'
import { crearBanco } from '../../src/dev/bancoImitado.js'
import { QUIETA_CSS, esTenue, medirAtenuados } from '../arnes/tinta.mjs'
import { COLORES_REVERSO } from '../../src/config/reversosColores.js'
import { PRECIO_ESTATICO, PRECIO_ANIMADO, PRECIO_MEJORA } from '../../src/config/avatares.js'
import { PACKS, usdTexto } from '../../src/config/packs.js'
import { PLANES_PREMIUM } from '../../src/config/premiumPlanes.js'

const TIE_CONTROL = process.env.TIE_CONTROL || ''
// Los 9 casos del reverso (id/tono) en el orden del catálogo.
const CASOS_REV = Object.entries(COLORES_REVERSO).flatMap(([id, tonos]) => Object.keys(tonos).map((tn) => ({ id, tono: tn })))

const CELDAS = [
  { w: 1920, h: 1080, movil: false },
  { w: 1366, h: 768, movil: false },
  { w: 390, h: 844, movil: true },
  { w: 360, h: 640, movil: true },
  { w: 412, h: 915, movil: true },
  { w: 915, h: 412, movil: true },
]
const ZONA_GEO = 43.5
const ZONA_EFECTIVA = 43
const SALDO = 31400
// TIE-2 · los alfas de la crema que son «tenue» en el escaparate (ver tie.contraste).
const ESCAPARATE_TENUE = { alfas: [0.65, 0.72] }
// El botón de compra de un avatar: las cifras salen del catálogo (`config/avatares.js`), que
// `testAvatares` §2 ata a `precio_articulo` (1b-ii S2: 12.000 · 30.000 · la mejora 18.000).
const ctaHC = (n) => `Comprar · ${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.')} HC`
const OUT = 'capturas-dsk/tienda'
const TOKENS = ['--green-abyss', '--green-darkest', '--green-deep', '--green-base', '--green-bright',
  '--surface-game', '--surface-area', '--surface-area-light']

// ASI-1 · Ajuste A-5 · la burbuja de Mia tiene un ciclo (`data-mia-estado` en `.mia-capa`): en
// cada contexto (una sesión nueva) nace a los 1,4 s, en 0,65 s (SOP-1), invisible y sin
// recibir toques mientras tanto; al esconderla colapsa (0,45 s). Las zonas de esta vara se miden con
// `elementFromPoint`, y el hueco de Mia (D-2) existe para que la burbuja no tape nada: la
// pantalla no está quieta mientras la burbuja nace o colapsa, o se mediría sin ella (la misma
// espera traducida que `cfg`). Su trozo llega en un momento ocioso: donde debe haber burbuja
// (Mia en Sí y una pantalla con la barra, `header.lob-top`) se espera a que esté `presente`;
// sin Mia, o fuera del marco, no espera más.
const esperarQuieta = async (page) => {
  await page.waitForTimeout(450)
  await page.waitForFunction(() => {
    if (document.querySelector('.mia-capa:is([data-mia-estado="naciendo"], [data-mia-estado="colapsando"])')) return false
    if (localStorage.getItem('ajilei.mia') === 'no' || !document.querySelector('header.lob-top')) return true
    return !!document.querySelector('.mia-capa[data-mia-estado="presente"]')
  }, null, { timeout: 8000 }).catch(() => {})
}

// Los tocables de la tienda, medidos como en `cfg`. `dentro`: sólo los de esa
// capa (la ventana tapa el resto con su velo).
const MEDIR = ({ dentro = null } = {}) => {
  const $$ = (s) => [...document.querySelectorAll(s)]
  const r2 = (x) => Math.round(x * 100) / 100
  const caja = (r) => ({ l: r.left, t: r.top, r: r.right, b: r.bottom })
  const wh = (z) => [r2(z.r - z.l), r2(z.b - z.t)]
  const cruza = (a, b) => {
    const l = Math.max(a.l, b.l), t = Math.max(a.t, b.t), r = Math.min(a.r, b.r), bb = Math.min(a.b, b.b)
    return r - l > 0.5 && bb - t > 0.5 ? { l, t, r, b: bb } : null
  }
  const zonaGeo = (el) => {
    const r = el.getBoundingClientRect()
    let z = caja(r)
    const a = getComputedStyle(el, '::after'), cs = getComputedStyle(el)
    if (a.content && a.content !== 'none' && a.content !== 'normal' && a.position === 'absolute' && cs.position !== 'static') {
      const bl = parseFloat(cs.borderLeftWidth) || 0, bt = parseFloat(cs.borderTopWidth) || 0
      const br = parseFloat(cs.borderRightWidth) || 0, bb = parseFloat(cs.borderBottomWidth) || 0
      const za = { l: r.left + bl + parseFloat(a.left), t: r.top + bt + parseFloat(a.top), r: r.right - br - parseFloat(a.right), b: r.bottom - bb - parseFloat(a.bottom) }
      z = { l: Math.min(z.l, za.l), t: Math.min(z.t, za.t), r: Math.max(z.r, za.r), b: Math.max(z.b, za.b) }
    }
    return z
  }
  const zonaEfectiva = (el) => {
    const r = el.getBoundingClientRect()
    const cx = Math.round((r.left + r.right) / 2), cy = Math.round((r.top + r.bottom) / 2)
    const suyo = (x, y) => { const t = document.elementFromPoint(x, y); return !!t && (t === el || el.contains(t)) }
    if (!suyo(cx, cy)) return null
    const barre = (dx, dy) => { let x = cx, y = cy, n = 0; while (n < 600 && suyo(x + dx, y + dy)) { x += dx; y += dy; n++ } return [x, y] }
    return [barre(1, 0)[0] - barre(-1, 0)[0] + 1, barre(0, 1)[1] - barre(0, -1)[1] + 1]
  }
  const capa = dentro ? document.querySelector(dentro) : null
  const visible = (el) => {
    const r = el.getBoundingClientRect()
    if (r.width < 1 || r.height < 1) return false
    if (dentro && !(capa && capa.contains(el))) return false
    if (r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth) return false
    // Lo que el cuerpo desplazable deja fuera, o a medias, no se toca ahí: se
    // toca tras desplazar, y entonces se mide (el criterio de `.sal-desplaza`
    // en `cfg`).
    // TIE-2 · «a medias» se mide con la zona de 44 (caja + `::after`), no con la caja: la
    // pastilla del escaparate la completa hacia abajo, y en la última fila a la vista esa
    // franja cae bajo el borde del cuerpo hasta que se desplaza.
    const cuerpo = el.closest('.sal-cuerpo')
    if (cuerpo && !el.closest('.sal-accion')) {
      const rc = cuerpo.getBoundingClientRect(), z = zonaGeo(el)
      if (z.t < rc.top - 0.5 || z.b > Math.min(rc.bottom, innerHeight) + 0.5) return false
    }
    // Un estante que la fila desplazable deja fuera (o a medias) no se toca ahí.
    const fila = el.closest('.tie-estantes')
    if (fila) {
      const rf = fila.getBoundingClientRect()
      if (r.left < rf.left - 0.5 || r.right > rf.right + 0.5) return false
    }
    const cs = getComputedStyle(el)
    return cs.visibility !== 'hidden' && cs.display !== 'none'
  }
  const TOCABLES = [
    ['⚙', '.lob-top [data-accion="ajustes"]'],
    ['avatar', '.lob-top [data-accion="perfil"]'],
    ['«+»', '.lob-pildora .lob-mas'],
    ['ojito', '.lob-pildora [data-accion="ojito"]'],
    ['casa', '[data-accion="casa"]'],
    ['flecha', '[data-accion="volver"]'],
    ['estante', '.tie-estante'],
    // TIE-2 · la tarjeta de videos (el mismo `video-pedir`) dentro del estante Monedas.
    ['video', '[data-accion="tie-monedas"] [data-accion="video-pedir"]'],
    // TIE-2 · «fila» = lo que abre cada tarjeta del escaparate (la pieza y su nombre).
    ['fila', '.tie-art-abre'],
    ['usar', '.tie-usar'],
    ['tono', '.tie-tono'],
    ['nivel', '.tie-ava-chip'],
    ['piel', '.tie-ava-muestra'],
    ['cta', '.sal-accion [data-accion="cta"]'],
    ['enlace', '.tie-enlace'],
    ['ventana', '.tie-ven-btn'],
    // 1b-iii · el «Pronto» de cada fila de packs y de planes (Tienda v1.6). TIE-2: la
    // pastilla de precio de cada tarjeta (en HC, o en dólares con «Pronto» en packs y planes).
    ['precio', '.tie-boton-precio'],
  ]
  const ts = []
  for (const [n, sel] of TOCABLES) {
    for (const el of $$(sel)) {
      if (!visible(el)) continue
      const txt = (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 16)
      ts.push({ n: `${n}:${el.dataset.accion || ''} ${txt}`.trim(), tipo: n, el, geo: zonaGeo(el), efectiva: zonaEfectiva(el) })
    }
  }
  const solapes = []
  for (let i = 0; i < ts.length; i++) {
    for (let j = i + 1; j < ts.length; j++) {
      const a = ts[i], b = ts[j]
      if (a.el.contains(b.el) || b.el.contains(a.el)) continue
      const x = cruza(a.geo, b.geo)
      if (x) solapes.push({ a: a.n, b: b.n, px: wh(x) })
    }
  }
  return {
    tocables: ts.map((t) => ({ n: t.n, tipo: t.tipo, caja: wh(caja(t.el.getBoundingClientRect())), zona: wh(t.geo), efectiva: t.efectiva })),
    solapes,
  }
}

// Los estantes: su orden, cuál está pulsado, y si la fila desplaza.
const ESTANTES = () => {
  const fila = document.querySelector('.tie-estantes')
  if (!fila) return null
  const bs = [...fila.querySelectorAll('.tie-estante')]
  const rf = fila.getBoundingClientRect()
  const activo = bs.find((b) => b.getAttribute('aria-pressed') === 'true')
  const ra = activo?.getBoundingClientRect()
  return {
    ids: bs.map((b) => b.dataset.accion.replace('tie-estante-', '')),
    pronto: bs.filter((b) => b.getAttribute('aria-disabled') === 'true').map((b) => b.dataset.accion.replace('tie-estante-', '')),
    pulsados: bs.filter((b) => b.getAttribute('aria-pressed') === 'true').length,
    activo: activo?.dataset.accion.replace('tie-estante-', '') ?? null,
    desplaza: fila.scrollWidth > fila.clientWidth + 0.5,
    activoEntero: !!ra && ra.left >= rf.left - 0.5 && ra.right <= rf.right + 0.5,
  }
}

// La puerta vitrina ↔ mesa, en la misma página (molde: laminas/tie1a/medir.js).
const PUERTA = (TOKENS) => {
  const mesa = document.createElement('div'); mesa.className = 'game-table-screen'; mesa.style.display = 'none'
  const vit = document.createElement('div'); vit.className = 'vit'; vit.style.display = 'none'
  const fondo = document.createElement('div'); fondo.className = 'vit-fondo'; vit.append(fondo)
  document.body.append(mesa, vit)
  const prev = { t: document.body.dataset.tapete, n: document.body.dataset.tapeteTono }
  const filas = []
  for (const id of ['verde', 'grafito', 'azul', 'vinotinto', 'tricolor']) {
    const tonos = ['grafito', 'azul', 'vinotinto'].includes(id) ? ['claro', 'actual', 'oscuro'] : ['actual']
    for (const tn of tonos) {
      for (const el of [document.body, vit]) {
        if (id === 'verde') delete el.dataset.tapete; else el.dataset.tapete = id
        if (tn === 'actual') delete el.dataset.tapeteTono; else el.dataset.tapeteTono = tn
      }
      const a = TOKENS.map((t) => getComputedStyle(document.body).getPropertyValue(t).trim()).concat(getComputedStyle(mesa).getPropertyValue('--luz-k').trim())
      const b = TOKENS.map((t) => getComputedStyle(vit).getPropertyValue(t).trim()).concat(getComputedStyle(fondo).getPropertyValue('--luz-k').trim())
      const distintos = a.map((v, i) => (v === b[i] && v !== '' ? null : [i < 8 ? TOKENS[i] : '--luz-k', v, b[i]])).filter(Boolean)
      filas.push({ caso: `${id}/${tn}`, iguales: distintos.length === 0, luzK: a[8], base: a[3], distintos })
    }
  }
  if (prev.t) document.body.dataset.tapete = prev.t; else delete document.body.dataset.tapete
  if (prev.n) document.body.dataset.tapeteTono = prev.n; else delete document.body.dataset.tapeteTono
  mesa.remove(); vit.remove()
  return filas
}

// TIE-1b 1b-iii · las filas de packs y de planes, el pie y lo de Premium (Tienda v1.6).
// TIE-2 · las filas pasan a ser las tarjetas del escaparate (la estrella y la cuadrícula): la
// referencia se traduce, no se resella. `unaFila` → `dentro`: cada parte de la tarjeta (la
// pieza, el nombre, la línea, la pastilla y «Pronto») cae dentro de ella; `corte`: un texto
// que no cabe en su caja; `usd`: la pastilla en dólares; `pronto`: la línea bajo ella; `oro`
// → `estrella`: la tarjeta grande con su cinta.
const FILAS_TIE = () => {
  const cont = document.querySelector('[data-accion="tie-monedas"], [data-accion="tie-premium"]')
  const filas = [...document.querySelectorAll('[data-accion="pack"], [data-accion="plan"]')].map((f) => {
    const r = f.getBoundingClientRect()
    const partes = [...f.querySelectorAll('.tie-art-abre > *, .tie-txt > *, .tie-accion > *')]
    const cortados = [...f.querySelectorAll('.tie-nombre, .tie-desc, .tie-boton-precio, .tie-falta')]
      .filter((x) => x.scrollWidth > x.clientWidth + 1).map((x) => `${x.className} ${x.scrollWidth}>${x.clientWidth}`)
    return {
      accion: f.dataset.accion,
      h: Math.round(r.height * 100) / 100,
      dentro: partes.length > 0 && partes.every((c) => { const b = c.getBoundingClientRect(); return b.left >= r.left - 0.5 && b.right <= r.right + 0.5 && b.top >= r.top - 0.5 && b.bottom <= r.bottom + 0.5 }),
      corte: cortados.length > 0,
      cortados,
      tenue: f.classList.contains('is-tenue') && parseFloat(getComputedStyle(f).opacity) < 0.9,
      usd: f.querySelector('[data-accion="tie-pronto"]')?.textContent ?? null,
      pronto: f.querySelector('.tie-pronto-nota')?.textContent ?? null,
      oro: f.classList.contains('tie-hero') && !!f.querySelector('.tie-cinta span')?.textContent,
    }
  })
  return {
    estante: document.querySelector('[data-tienda]')?.dataset.tienda ?? null,
    contenedor: cont?.dataset.accion ?? null,
    premium: document.querySelector('[data-accion="tie-premium"]')?.dataset.premium ?? null,
    filas,
    pies: document.querySelectorAll('[data-accion="tie-impuestos"]').length,
    beneficios: document.querySelectorAll('.tie-benef li').length,
    prueba: !!document.querySelector('[data-accion="tie-prueba"]'),
    eres: document.querySelector('[data-accion="tie-premium-eres"]')?.textContent ?? null,
    coronaEres: !!document.querySelector('[data-accion="tie-premium-eres"] svg.corona'),
    paddle: /paddle/i.test(document.body.textContent),
  }
}
// TIE-2 · el orden del escaparate: la estrella (el pack «mejor valor» y el plan más largo) y
// después la cuadrícula (packs de mayor a menor; planes de menor a mayor). Los dólares, del
// catálogo, como antes.
const PACK_ESTRELLA = PACKS.find((p) => p.mejorValor)
const USD_PACKS = [PACK_ESTRELLA, ...PACKS.filter((p) => p !== PACK_ESTRELLA).sort((a, b) => b.hc - a.hc)].map((p) => usdTexto(p.usd))
const PLAN_ESTRELLA = PLANES_PREMIUM.reduce((a, b) => (b.meses > a.meses ? b : a))
const USD_PLANES = [PLAN_ESTRELLA, ...PLANES_PREMIUM.filter((p) => p !== PLAN_ESTRELLA).sort((a, b) => a.meses - b.meses)].map((p) => usdTexto(p.usd))
const filasBien = (f) => f.filas.every((x) => x.dentro && !x.corte && x.pronto === 'Pronto')
// Monedas: los cuatro packs en su orden, la estrella (con su cinta) solo en el primero, y un pie.
const monedasBien = (f) => f.estante === 'monedas' && f.contenedor === 'tie-monedas' && f.filas.length === 4
  && f.filas.every((x) => x.accion === 'pack' && !x.tenue) && f.filas.map((x) => x.usd).join() === USD_PACKS.join()
  && f.filas.map((x) => x.oro).join() === 'true,false,false,false' && filasBien(f) && f.pies === 1 && !f.paddle
// Premium: cuatro beneficios, tres planes, la prueba y un pie; sin Premium, nada atenuado ni
// «Eres Premium»; con él, «Eres Premium» con su corona y las tres tarjetas atenuadas.
const premiumBien = (f, es) => f.estante === 'premium' && f.contenedor === 'tie-premium' && f.premium === (es ? 'si' : 'no') && f.beneficios === 4 && f.prueba && f.pies === 1
  && f.filas.length === 3 && f.filas.every((x) => x.accion === 'plan' && x.tenue === es) && f.filas.map((x) => x.usd).join() === USD_PLANES.join()
  && f.filas.map((x) => x.oro).join() === 'true,false,false'
  && filasBien(f) && (es ? f.eres === 'Eres Premium' && f.coronaEres : f.eres === null) && !f.paddle

const CIFRA = () => {
  const pil = document.querySelector('.lob-pildora')
  const num = pil?.querySelector('.bd-num')
  return num ? { texto: num.textContent.replace(/\s+/g, ''), tapada: pil.hasAttribute('data-saldo-oculto') } : null
}

// `ruido`: lo que el propio arnés provoca en la consola (el 503 de un corte) y
// no es un error de la página.
async function abrirTienda(browser, base, celda, errores, { saldo = SALDO, inventario = null, hechos = [], billetera = {}, ruido = null, ojito = false, premium = null } = {}) {
  const banco = crearBanco({ usuario: PERFIL_CAP.username, saldo })
  if (inventario) banco.sembrarInventario(inventario)
  // 1b-iii · la cuenta Premium, como la alta del SQL Editor (`mi_premium` la lee del banco).
  if (premium) banco.sembrarPremium(premium)
  // 1b-ii A3 · los animados hechos de más (`<base>_<tono>`), como el INSERT del SQL Editor.
  for (const h of hechos) banco.marcarHecho(...h.split('_'))
  const conBanco = { banco, ...billetera }
  const { ctx, page } = await contextoCap(browser, { w: celda.w, h: celda.h, dpr: celda.movil ? 2 : 1, movil: celda.movil }, base, { billetera: conBanco })
  const id = `${celda.w}x${celda.h}`
  page.on('pageerror', (e) => errores.push(`${id} pageerror: ${e.message}`))
  page.on('console', (m) => { if (m.type() === 'error' && !(ruido && ruido.test(m.text()))) errores.push(`${id} console: ${m.text()}`) })
  await page.goto(base)
  if (ojito) await page.evaluate(() => localStorage.setItem('ajilei.saldoOculto', 'si'))
  if (ojito) await page.reload()
  await page.waitForSelector('main.lobby .lob-pildora .bd-num', { timeout: 30000 })
  await page.waitForFunction(() => /\d/.test(document.querySelector('.lob-pildora .bd-num')?.textContent ?? ''), null, { timeout: 15000 })
  await page.click('.lob-pildora .lob-mas')
  await page.waitForSelector('[data-tienda="monedas"][data-tie-cargado]', { timeout: 15000 })
  await esperarQuieta(page)
  return { ctx, page, banco, billetera: conBanco }
}

async function irEstante(page, id) {
  await page.click(`[data-accion="tie-estante-${id}"]`)
  await page.waitForSelector(`[data-tienda="${id}"]`)
  await esperarQuieta(page)
}
async function abrirArticulo(page, id) {
  await page.click(`[data-tap="${id}"] [data-accion="tie-art"]`)
  await page.waitForSelector(`[data-tienda="vitrina"] .tie-vitrina[data-tap="${id}"]`)
  await esperarQuieta(page)
}
// TIE-1b 1b-i · el estante de reversos y la vitrina de uno.
async function abrirReverso(page, id) {
  await page.click(`.tie-art-rev[data-rev="${id}"] [data-accion="tie-art"]`)
  await page.waitForSelector(`[data-tienda="vitrina"] .tie-vitrina[data-rev="${id}"]`)
  await esperarQuieta(page)
}
// Lo que dice la lista: por id, 'en_uso' · 'usar' · 'comprar', y el texto pequeño.
// TIE-2 · el estante es el escaparate: cada reverso es una tarjeta (la estrella, el Tricolor)
// con UNA acción: «✓ En uso», «Usar» o su precio (la pastilla, que abre la vitrina como antes
// abría «Comprar»). La nota de la fila («Gratis», «Comprado», «3.000 HC») ya no existe: se
// traduce a la cifra de la pastilla (`precio`, `null` si no la hay).
const LISTA_REV = () => Object.fromEntries([...document.querySelectorAll('.tie-art-rev')].map((a) => [a.dataset.rev, {
  estado: a.querySelector('[data-accion="tie-enuso"]') ? 'en_uso' : a.querySelector('[data-accion="tie-usar"]') ? 'usar' : a.querySelector('[data-accion="tie-precio"]') ? 'comprar' : '?',
  precio: a.querySelector('[data-accion="tie-precio"]')?.textContent.replace(/\s+/g, ' ').trim() ?? null,
}]))
// Las variables de un dorso (`.reverso-svg`) o su <img>; `sel` es el contenedor.
const DORSO = (sel) => {
  const el = document.querySelector(sel)
  const svg = el?.querySelector('.reverso-svg'), img = el?.querySelector('img')
  if (svg) {
    const cs = getComputedStyle(svg)
    return { via: 'svg', rev: svg.dataset.reverso, campo: cs.getPropertyValue('--rev-campo').trim(), raya: cs.getPropertyValue('--rev-raya').trim(), halo: cs.getPropertyValue('--rev-halo').trim() }
  }
  return img ? { via: 'img', oficial: /reverso_carta_mesa/.test(img.currentSrc) } : null
}
// TIE-1b 1b-ii · la vitrina de un avatar: el hueco, lo pintado, el botón anclado y la ficha.
async function abrirAvatar(page, id) {
  await page.click(`.tie-ava-art[data-ava="${id}"] [data-accion="tie-art"]`)
  await page.waitForSelector(`[data-tienda="vitrina"] .tie-ava-vitrina[data-ava="${id}"]`)
  await esperarQuieta(page)
}
const VITRINA_AVA = () => {
  const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return [b.x, b.y, b.width, b.height].map((v) => Math.round(v * 100) / 100) }
  const s = document.querySelector('.tie-ava-vitrina')
  const img = s?.querySelector('img.av-img')
  return {
    nivel: s?.dataset.avaNivel, tono: s?.dataset.avaTono, pendiente: s?.dataset.avaPendiente !== undefined,
    hueco: r(document.querySelector('.tie-ava-vit-hueco')), grande: r(document.querySelector('.tie-ava-grande')),
    pinta: img?.dataset.avatar ?? null, src: (img?.currentSrc ?? '').split('/').pop(),
    accion: r(document.querySelector('.sal-accion')), cta: document.querySelector('.sal-accion [data-accion="cta"]')?.textContent ?? null,
    ficha: s?.querySelector('.tie-ficha')?.textContent ?? null,
    titulo: document.querySelector('.tie-ven-t')?.textContent ?? null,
    barra: document.querySelector('.lob-top .lob-avatar img.av-img')?.dataset.avatar ?? null,
  }
}
const LISTA_AVA = () => [...document.querySelectorAll('.tie-ava-art')].map((a) => `${a.dataset.ava}:${a.dataset.avaEstado}${a.classList.contains('is-enuso') ? '*' : ''}`)
const ventanaEn = (page, estado) => page.waitForSelector(`[data-accion="tie-ventana"][data-estado="${estado}"]`, { timeout: 15000 })
// 1b-ii A3 · el recibo: la ventana en su estado de éxito. Lo pintado (y si cargó), el hueco
// (el de la vitrina), el texto, el halo (alguna sombra dorada, `--gold-brand-rgb`) y su
// animación, y que el foco está en «Cerrar».
const RECIBO = () => {
  const v = document.querySelector('[data-accion="tie-ventana"][data-estado="recibo"]')
  const rc = v?.querySelector('[data-accion="tie-recibo"]')
  const img = rc?.querySelector('img.av-img')
  const h = rc?.querySelector('.tie-ava-vit-hueco')?.getBoundingClientRect()
  const cs = v ? getComputedStyle(v) : null
  const [r, g, b] = getComputedStyle(document.documentElement).getPropertyValue('--gold-brand-rgb').split(',').map((x) => Number(x))
  return {
    caso: rc?.dataset.reciboCaso ?? null, hechos: rc?.dataset.reciboHechos ?? null, tono: rc?.dataset.avaTono ?? null,
    pinta: img?.dataset.avatar ?? null, cargada: !!img && img.complete && img.naturalWidth > 0,
    hueco: h ? [Math.round(h.width * 100) / 100, Math.round(h.height * 100) / 100] : null,
    grande: Math.round((rc?.querySelector('.tie-ava-grande')?.getBoundingClientRect().width ?? 0) * 100) / 100,
    caida: img ? img.dataset.avatarCaido !== undefined : null,
    texto: rc?.querySelector('[data-accion="tie-recibo-txt"]')?.textContent ?? null,
    halo: !!cs && new RegExp(`rgba?\\(${r}, ${g}, ${b}`).test(cs.boxShadow),
    animacion: cs?.animationName ?? null,
    foco: document.activeElement?.dataset?.accion ?? null,
    // La ventana entera dentro de la pantalla (arriba, abajo) y el alto de la pantalla.
    ventana: v ? [Math.round(v.getBoundingClientRect().top), Math.round(v.getBoundingClientRect().bottom), innerHeight] : null,
  }
}

function anotaZonas(anota, celda, vista, m) {
  for (const t of m.tocables) {
    const ok = Math.min(...t.zona) >= ZONA_GEO && t.efectiva !== null && Math.min(...t.efectiva) >= ZONA_EFECTIVA
    if (!ok) anota('zona', false, { celda, vista, tocable: t.n, zona: t.zona, efectiva: t.efectiva })
  }
  anota('zona', m.tocables.length > 0, { celda, vista, tocables: m.tocables.length })
  anota('solape', m.solapes.length === 0, { celda, vista, solapes: m.solapes })
}

export async function runTienda(browser, { base }) {
  const t0 = Date.now()
  mkdirSync(OUT, { recursive: true })
  const errores = []
  const celdas = []
  const puertas = { zona: [], solape: [], estantes: [], puerta: [], ventana: [], falta: [], ojito: [], inventario: [], contraste: [], rev: [], 'rev-vitrina': [], ava: [], premium: [] }
  const anota = (p, ok, detalle) => { puertas[p].push({ ok: ok === true, ...detalle }); return ok === true }
  const foto = (page, nombre) => page.screenshot({ path: `${OUT}/${nombre}.png` })

  // ── 1 · Los seis tamaños: zonas, solapes y estantes ─────────────────────
  for (const celda of CELDAS) {
    const id = `${celda.w}x${celda.h}`
    const c = { id, vistas: {} }
    celdas.push(c)
    let ctx = null
    try {
      let page
      ;({ ctx, page } = await abrirTienda(browser, base, celda, errores))
      c.vistas.monedas = await page.evaluate(MEDIR)
      anotaZonas(anota, id, 'monedas', c.vistas.monedas)
      const e = await page.evaluate(ESTANTES)
      const estrecha = celda.w < 760
      // 1b-iii · Premium abre (`pronto: false`): desde aquí ningún estante está en «Pronto»
      // (la 1b-ii esperaba 'premium'; la referencia se traduce, no se resella).
      // TIE-2 · la barra 3 + 2 del escaparate: su orden es el de la lámina y NUNCA desplaza
      // (antes, la fila de pestañas desplazaba bajo 760 de ancho): los cinco, enteros, siempre.
      anota('estantes', e && e.ids.join() === 'monedas,premium,avatares,tapetes,reversos'
        && e.pronto.length === 0 && e.pulsados === 1 && e.activo === 'monedas'
        && e.activoEntero && e.desplaza === false, { celda: id, ...e, estrecha })
      if (id === '1366x768' || id === '360x640') await foto(page, `a_monedas_${id}`)
      // 1b-iii · tie.premium: las cuatro filas de packs y el pie, y el estante Premium sin
      // serlo (sus zonas de 44 entran en tie.zona y tie.solape).
      const fm = await page.evaluate(FILAS_TIE)
      anota('premium', monedasBien(fm), { celda: id, vista: 'monedas', ...fm })
      await irEstante(page, 'premium')
      c.vistas.premium = await page.evaluate(MEDIR)
      anotaZonas(anota, id, 'premium', c.vistas.premium)
      const fp = await page.evaluate(FILAS_TIE)
      anota('premium', premiumBien(fp, false), { celda: id, vista: 'premium', ...fp })
      await foto(page, `p1_premium_${id}`)
      await irEstante(page, 'monedas')

      await irEstante(page, 'tapetes')
      c.vistas.tapetes = await page.evaluate(MEDIR)
      anotaZonas(anota, id, 'tapetes', c.vistas.tapetes)
      const e2 = await page.evaluate(ESTANTES)
      anota('estantes', e2?.activo === 'tapetes' && e2.pulsados === 1 && e2.activoEntero, { celda: id, vista: 'tapetes', ...e2 })
      await foto(page, `b_tapetes_${id}`)

      await abrirArticulo(page, 'grafito')
      c.vistas.vitrina = await page.evaluate(MEDIR)
      anotaZonas(anota, id, 'vitrina', c.vistas.vitrina)
      await foto(page, `c_grafito_${id}`)

      await page.click('.sal-accion [data-accion="cta"]')
      await ventanaEn(page, 'confirmar')
      await esperarQuieta(page)
      c.vistas.ventana = await page.evaluate(MEDIR, { dentro: '.tie-ven' })
      anotaZonas(anota, id, 'ventana', c.vistas.ventana)
      if (id === '360x640' || id === '915x412') await foto(page, `d_ventana_${id}`)

      // TIE-1b 1b-i · el estante de reversos y la vitrina del azul (con sus tonos), en cada tamaño.
      await page.click('[data-accion="tie-compra-no"]')
      await page.click('.sal-barra [data-accion="volver"], [data-accion="sal-volver"], .sal-volver').catch(() => {})
      await page.waitForSelector('[data-tienda="tapetes"]', { timeout: 5000 }).catch(() => {})
      await irEstante(page, 'reversos')
      c.vistas.reversos = await page.evaluate(MEDIR)
      anotaZonas(anota, id, 'reversos', c.vistas.reversos)
      await foto(page, `r1_reversos_${id}`)
      await abrirReverso(page, 'azul')
      c.vistas.vitrinaRev = await page.evaluate(MEDIR)
      anotaZonas(anota, id, 'vitrina-reverso', c.vistas.vitrinaRev)
      await foto(page, `r2_azul_${id}`)
      if (TIE_CONTROL === 'rev-vitrina') await page.addStyleTag({ content: '.vit-reverso .reverso-svg { --rev-campo: #ff0000 !important }' })
      const v = await page.evaluate(DORSO, '.vit-reverso-carta')
      const k = COLORES_REVERSO.azul.actual
      anota('rev-vitrina', v?.via === 'svg' && v.campo === k.campo && v.raya === k.raya && v.halo === k.halo, { celda: id, caso: 'azul/actual', vitrina: v, tabla: k })

      // TIE-1b 1b-ii · el estante de avatares y la vitrina de Carmen, estática y animada.
      await page.click('.sal-barra [data-accion="volver"], [data-accion="sal-volver"], .sal-volver').catch(() => {})
      await page.waitForSelector('[data-tienda="reversos"]', { timeout: 5000 }).catch(() => {})
      await irEstante(page, 'avatares')
      await page.waitForSelector('[data-tie-ava-cargado] .tie-ava-art img.av-img[src]', { timeout: 15000 })
      c.vistas.avatares = await page.evaluate(MEDIR)
      anotaZonas(anota, id, 'avatares', c.vistas.avatares)
      const lista = await page.evaluate(LISTA_AVA)
      await foto(page, `v1_avatares_${id}`)
      await abrirAvatar(page, 'f01')
      if (TIE_CONTROL === 'ava-vitrina') await page.addStyleTag({ content: '.tie-ava-vit-hueco { --vit-ava: 150px }' })
      await page.waitForSelector('.tie-ava-vitrina img.av-img[src]', { timeout: 10000 })
      c.vistas.vitrinaAva = await page.evaluate(MEDIR)
      anotaZonas(anota, id, 'vitrina-avatar', c.vistas.vitrinaAva)
      const est = await page.evaluate(VITRINA_AVA)
      await foto(page, `v2_carmen_${id}`)
      await page.click('[data-accion="ava-nivel-a"]')
      await page.waitForSelector('.tie-ava-vitrina[data-ava-nivel="a"] img.av-img[data-avatar="f01_t1_a"]', { timeout: 10000 })
      await esperarQuieta(page)
      const ani = await page.evaluate(VITRINA_AVA)
      await foto(page, `v3_carmen_animada_${id}`)
      const pc = celda.w > celda.h && celda.h >= 601
      const lado = pc ? 200 : 160
      const igual = (a, b) => !!a && !!b && a.every((v, i) => Math.abs(v - b[i]) <= 0.01)
      anota('ava', lista.length === 12 && lista.every((x) => x.endsWith(':sin'))
        && est.hueco?.[2] === lado && est.hueco?.[3] === lado && est.grande?.[2] === lado && est.pinta === 'f01_t1_s'
        && igual(est.hueco, ani.hueco) && ani.grande?.[2] === 102 && ani.pinta === 'f01_t1_a' && /^ava_f01_t1_a\.webp$/.test(ani.src)
        && igual(est.accion, ani.accion) && est.cta === ctaHC(PRECIO_ESTATICO) && ani.cta === ctaHC(PRECIO_ANIMADO),
      { celda: id, caso: 'vitrina', lado, lista, estatico: est, animado: ani })
    } catch (err) {
      anota('zona', false, { celda: id, error: String(err?.message ?? err).split('\n')[0] })
    } finally {
      await ctx?.close().catch(() => {})
    }
  }

  // ── 1b · TIE-1b 1b-iii · el estante Premium siendo Premium ───────────────
  // El banco dice Premium de la cuenta (7 días, como la alta del SQL Editor): «Eres Premium»
  // con su corona y los tres planes atenuados, en los seis tamaños, con sus zonas de 44.
  for (const celda of CELDAS) {
    const id = `${celda.w}x${celda.h}`
    let ctx = null
    try {
      let page
      ;({ ctx, page } = await abrirTienda(browser, base, celda, errores, { premium: { propioMs: 7 * 86_400_000 } }))
      await irEstante(page, 'premium')
      const m = await page.evaluate(MEDIR)
      anotaZonas(anota, id, 'premium-eres', m)
      const fp = await page.evaluate(FILAS_TIE)
      anota('premium', premiumBien(fp, true), { celda: id, vista: 'premium-eres', ...fp })
      await foto(page, `p2_premium_eres_${id}`)
    } catch (err) {
      anota('premium', false, { celda: id, vista: 'premium-eres', error: String(err?.message ?? err).split('\n')[0] })
    } finally {
      await ctx?.close().catch(() => {})
    }
  }

  // ── 2 · La puerta vitrina ↔ mesa, los cuatro estados de la ventana ──────
  {
    const celda = CELDAS[1]
    let ctx = null
    try {
      let page, banco, billetera
      ;({ ctx, page, banco, billetera } = await abrirTienda(browser, base, celda, errores, { billetera: { retrasos: { comprar_articulo: 1200 } } }))
      const filas = await page.evaluate(PUERTA, TOKENS)
      anota('puerta', filas.length === 11 && filas.every((f) => f.iguales), { casos: filas.length, distintos: filas.filter((f) => !f.iguales), luzK: filas.map((f) => `${f.caso}=${f.luzK}`) })

      await irEstante(page, 'tapetes')
      await abrirArticulo(page, 'grafito')
      await page.click('[data-accion="tie-tono-claro"]')
      await page.click('.sal-accion [data-accion="cta"]')
      await ventanaEn(page, 'confirmar')
      const cifras = await page.evaluate(() => ({
        saldo: document.querySelector('[data-accion="tie-ven-saldo"]')?.textContent,
        queda: document.querySelector('[data-accion="tie-ven-queda"]')?.textContent,
        titulo: document.querySelector('.tie-ven-t')?.textContent,
      }))
      anota('ventana', cifras.saldo === '31.400 HC' && cifras.queda === '21.400 HC' && cifras.titulo === '¿Comprar Negro grafito?',
        { estado: 'confirmar', ...cifras })
      await foto(page, 'd_ventana_1366x768')

      await page.click('[data-accion="tie-compra-si"]')
      await ventanaEn(page, 'comprando')
      const comprando = await page.evaluate(() => ({
        busy: document.querySelector('[data-accion="tie-compra-si"]')?.getAttribute('aria-busy'),
        quietos: [...document.querySelectorAll('.tie-ven-btn')].every((b) => b.disabled),
        texto: document.querySelector('[data-accion="tie-compra-si"]')?.textContent,
      }))
      anota('ventana', comprando.busy === 'true' && comprando.quietos && comprando.texto === 'Comprando…', { estado: 'comprando', ...comprando })
      await foto(page, 'e_comprando_1366x768')

      await page.waitForSelector('[data-accion="tie-listo"]', { timeout: 15000 })
      await page.waitForFunction(() => document.querySelector('.lob-pildora .bd-num')?.textContent.includes('21.400'), null, { timeout: 15000 })
      const listo = await page.evaluate(() => ({
        aviso: document.querySelector('[data-accion="tie-listo"]')?.textContent,
        enUso: !!document.querySelector('.sal-accion [data-accion="tie-enuso"]'),
        sinCta: !document.querySelector('.sal-accion [data-accion="cta"]'),
        ventana: !!document.querySelector('[data-accion="tie-ventana"]'),
      }))
      const fila = banco.inventario.find((f) => f.articulo === 'grafito')
      const compras = banco.libro.filter((l) => l.tipo === 'compra')
      anota('ventana', listo.aviso === '¡Listo! Negro grafito es tu tapete' && listo.enUso && listo.sinCta && !listo.ventana
        && fila?.tono === 'claro' && fila?.en_uso === true && compras.length === 1 && banco.saldo === 21400,
      { estado: 'listo', ...listo, fila, compras: compras.length, saldo: banco.saldo })
      await foto(page, 'f_listo_1366x768')
      billetera.retrasos = {}
    } catch (err) {
      anota('ventana', false, { error: String(err?.message ?? err).split('\n')[0] })
    } finally {
      await ctx?.close().catch(() => {})
    }
  }
  {
    let ctx = null
    try {
      let page, banco
      ;({ ctx, page, banco } = await abrirTienda(browser, base, CELDAS[1], errores, { billetera: { cortes: { comprar_articulo: { veces: 1, modo: 'antes' } } }, ruido: /status of 503/ }))
      await irEstante(page, 'tapetes')
      await abrirArticulo(page, 'azul')
      await page.click('.sal-accion [data-accion="cta"]')
      await ventanaEn(page, 'confirmar')
      await page.click('[data-accion="tie-compra-si"]')
      await ventanaEn(page, 'error')
      const error = await page.evaluate(() => ({
        linea: document.querySelector('.tie-ven-error.is-on')?.textContent,
        pildora: document.querySelector('.lob-pildora .bd-num')?.textContent.replace(/\s+/g, ''),
      }))
      anota('ventana', error.linea === 'No se pudo comprar. Tu saldo no cambió.' && banco.saldo === SALDO && banco.inventario.length === 0
        && error.pildora === '31.400', { estado: 'error', ...error, saldo: banco.saldo })
      await foto(page, 'g_error_1366x768')
      await page.click('[data-accion="tie-compra-si"]')
      await page.waitForSelector('[data-accion="tie-listo"]', { timeout: 15000 })
      anota('ventana', banco.inventario.some((f) => f.articulo === 'azul' && f.tono === 'actual' && f.en_uso) && banco.saldo === SALDO - 15000,
        { estado: 'reintento', saldo: banco.saldo })
    } catch (err) {
      anota('ventana', false, { estado: 'error', error: String(err?.message ?? err).split('\n')[0] })
    } finally {
      await ctx?.close().catch(() => {})
    }
  }

  // ── 3 · «No te alcanza» ─────────────────────────────────────────────────
  {
    let ctx = null
    try {
      let page
      ;({ ctx, page } = await abrirTienda(browser, base, CELDAS[2], errores, { saldo: 4000 }))
      await irEstante(page, 'tapetes')
      await abrirArticulo(page, 'vinotinto')
      const f = await page.evaluate(() => ({
        cta: document.querySelector('.sal-accion [data-accion="cta"]')?.disabled,
        nota: document.querySelector('.sal-accion .sal-caja, .sal-accion [role="status"], .sal-accion .sal-nota')?.textContent?.trim() ?? null,
        todo: document.querySelector('.sal-accion')?.textContent,
        enlace: document.querySelector('[data-accion="tie-conseguir"]')?.textContent,
      }))
      await foto(page, 'h_falta_390x844')
      await page.click('[data-accion="tie-conseguir"]')
      await page.waitForSelector('[data-tienda="monedas"]')
      anota('falta', f.cta === true && /No te alcanza: faltan 21\.000 HC/.test(f.todo ?? '') && f.enlace === 'Conseguir monedas',
        { cta: f.cta, enlace: f.enlace, texto: f.todo, llegaAMonedas: true })
    } catch (err) {
      anota('falta', false, { error: String(err?.message ?? err).split('\n')[0] })
    } finally {
      await ctx?.close().catch(() => {})
    }
  }

  // ── 4 · El ojito ────────────────────────────────────────────────────────
  {
    let ctx = null
    try {
      let page
      ;({ ctx, page } = await abrirTienda(browser, base, CELDAS[4], errores))
      const antes = await page.evaluate(CIFRA)
      await page.click('.lob-pildora [data-accion="ojito"]')
      await esperarQuieta(page)
      const tapada = await page.evaluate(CIFRA)
      const guardado = await page.evaluate(() => localStorage.getItem('ajilei.saldoOculto'))
      await irEstante(page, 'tapetes')
      await abrirArticulo(page, 'grafito')
      await page.click('.sal-accion [data-accion="cta"]')
      await ventanaEn(page, 'confirmar')
      const enVentana = await page.evaluate(() => document.querySelector('[data-accion="tie-ven-saldo"]')?.textContent)
      await foto(page, 'i_ojito_412x915')
      anota('ojito', antes?.tapada === false && tapada?.tapada === true && guardado === 'si' && enVentana === '31.400 HC',
        { antes, tapada, guardado, enVentana })
    } catch (err) {
      anota('ojito', false, { error: String(err?.message ?? err).split('\n')[0] })
    } finally {
      await ctx?.close().catch(() => {})
    }
  }

  // ── 5 · Lo comprado: la lista, «Usar» y el tono ─────────────────────────
  {
    let ctx = null
    try {
      let page, banco
      ;({ ctx, page, banco } = await abrirTienda(browser, base, CELDAS[3], errores, {
        inventario: [{ articulo: 'grafito', tono: 'oscuro', en_uso: true }, { articulo: 'azul', tono: 'actual' }],
      }))
      await irEstante(page, 'tapetes')
      const lista = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('.tie-art')].map((a) => [
        a.dataset.tap, a.querySelector('[data-accion="tie-enuso"]') ? 'en_uso' : a.querySelector('[data-accion="tie-usar"]') ? 'usar' : 'precio'])))
      await foto(page, 'j_comprado_360x640')
      await abrirArticulo(page, 'azul')
      const antes = await page.evaluate(() => document.querySelector('.tie-vitrina .vit')?.dataset.tapeteTono ?? null)
      await page.click('.sal-accion [data-accion="cta"]')
      await page.waitForSelector('.sal-accion [data-accion="tie-enuso"]', { timeout: 15000 })
      await page.click('[data-accion="tie-tono-oscuro"]')
      await page.waitForFunction(() => document.querySelector('.tie-vitrina .vit')?.dataset.tapeteTono === 'oscuro', null, { timeout: 15000 })
      await foto(page, 'k_azul_oscuro_360x640')
      const azul = banco.inventario.find((f) => f.articulo === 'azul')
      const grafito = banco.inventario.find((f) => f.articulo === 'grafito')
      anota('inventario', lista.verde === 'usar' && lista.grafito === 'en_uso' && lista.azul === 'usar'
        && lista.vinotinto === 'precio' && lista.tricolor === 'precio' && antes === null
        && azul?.en_uso === true && azul?.tono === 'oscuro' && grafito?.en_uso === false
        && banco.libro.filter((l) => l.tipo === 'compra').length === 0,
      { lista, antes, azul, grafito })
    } catch (err) {
      anota('inventario', false, { error: String(err?.message ?? err).split('\n')[0] })
    } finally {
      await ctx?.close().catch(() => {})
    }
  }

  // ── VIS-1 · tie.contraste: la gemela de `cfg.contraste` ───────────────────
  for (const celda of CELDAS) {
    const id = `${celda.w}x${celda.h}`
    const dpr = celda.movil ? 2 : 1
    let ctx = null
    try {
      let page
      ;({ ctx, page } = await abrirTienda(browser, base, celda, errores, { saldo: SALDO }))
      await page.addStyleTag({ content: QUIETA_CSS })
      const anotaVista = (vista, m) => anota('contraste', m.n > 0 && m.bajo.length === 0 && m.viejos.length === 0,
        { celda: id, vista, n: m.n, peor: m.peor?.contraste ?? null, fondo: m.peor?.fondo ?? null, texto: m.peor?.txt ?? null, bajo: m.bajo, viejos: m.viejos, ruido: m.ruido })
      // TIE-2 · en el escaparate lo tenue es `--text-secondary` (crema 0,72: la línea de la
      // tarjeta, «Pronto», «Te faltan», la nota de la prueba); se mide junto al 0,65 de
      // siempre, con el mismo piso. La vitrina sigue con su referencia.
      anotaVista('monedas', await medirAtenuados(page, dpr, ESCAPARATE_TENUE))
      // TIE-1b 1b-iii · la vista `tapetes` se traduce a `premium`. Lo único tenue que medía
      // Tapetes era el estante «Pronto» (desde la 1b-ii, solo Premium), y Premium ya abre: en
      // los seis tamaños Tapetes dio n = 0. Esa muestra tenue no existe; las nuevas son el
      // «Pronto» de cada fila, el pie de impuestos y la nota de la prueba, en el estante
      // Premium (≥ 4,5 bajo su tinta). Se mide con el cuerpo al final, donde están el pie y
      // la nota (en 915×412 quedan bajo el pliegue).
      const alFinal = () => page.evaluate(() => { const c = document.querySelector('.sal-cuerpo'); if (c) c.scrollTop = c.scrollHeight })
      await page.click('[data-accion="tie-estante-premium"]')
      await page.waitForSelector('[data-tienda="premium"]')
      await alFinal()
      anotaVista('premium', await medirAtenuados(page, dpr, ESCAPARATE_TENUE))
      // Y siendo Premium: las tres filas atenuadas a propósito (opacidad de grupo 0,45) se
      // cuentan aparte, sin piso (VIS-1); lo demás tenue sigue ≥ 4,5. Tienen que estar.
      await ctx.close()
      ;({ ctx, page } = await abrirTienda(browser, base, celda, errores, { premium: { propioMs: 7 * 86_400_000 } }))
      await page.addStyleTag({ content: QUIETA_CSS })
      await page.click('[data-accion="tie-estante-premium"]')
      await page.waitForSelector('[data-tienda="premium"] [data-premium="si"]')
      // Lo tenue (la nota de la prueba y el pie de impuestos), al final del cuerpo como siempre:
      // el hueco de Mia (D-2) existe para que ahí la burbuja no tape nada.
      await alFinal()
      const eres = await medirAtenuados(page, dpr, ESCAPARATE_TENUE)
      anotaVista('premium-eres', eres)
      // ASI-1 (tanda de código §4.5) · traducida, no resellada: las tres filas atenuadas se
      // cuentan AL PIE DE LA LISTA DE PREMIUM (el último plan contra el borde de abajo). Con el
      // hueco D-2 (≈ 78 px más al final del escaparate), «al final» las sacaba de la vista en
      // 915×412. Mismo umbral (`apagados > 0`); solo cambia dónde se cuentan.
      const alPie = await page.evaluate(() => {
        const ultimo = [...document.querySelectorAll('[data-tienda="premium"] .tie-plan')].at(-1)
        ultimo?.scrollIntoView({ block: 'end' })
        return !!ultimo
      })
      const filas = alPie ? await medirAtenuados(page, dpr, ESCAPARATE_TENUE) : { apagados: 0 }
      // Sin el último plan no se sabe dónde se contó: rojo, no un verde a ciegas.
      anota('contraste', alPie && filas.apagados > 0, { celda: id, vista: 'premium-eres: las filas atenuadas, aparte, al pie de la lista', apagados: filas.apagados, alPie })
      // La vista del artículo, sin saldo: con el que alcanza no queda texto del
      // token fuera de `.vit`, y una celda sin medir es roja. El que se mide es
      // «No te alcanza», que nadie más vigila.
      await ctx.close()
      ;({ ctx, page } = await abrirTienda(browser, base, celda, errores, { saldo: 0 }))
      await page.addStyleTag({ content: QUIETA_CSS })
      await page.click('[data-accion="tie-estante-tapetes"]')
      await page.waitForSelector('[data-tienda="tapetes"]')
      await page.click('[data-tap="azul"] [data-accion="tie-art"]')
      await page.waitForSelector('[data-tienda="vitrina"] .tie-vitrina[data-tap="azul"]')
      anotaVista('vitrina', await medirAtenuados(page, dpr))
      const rotulo = await page.evaluate(() => getComputedStyle(document.querySelector('.vit .vit-pozo-l')).color)
      anota('contraste', esTenue(rotulo, 0.55), { celda: id, vista: 'el rótulo de la vitrina, a 0,55', rotulo })
    } catch (err) {
      anota('contraste', false, { celda: id, error: String(err?.message ?? err).split('\n')[0] })
    } finally {
      await ctx?.close().catch(() => {})
    }
  }

  // ── 6 · TIE-1b 1b-i · Los reversos ──────────────────────────────────────
  const conRev = (filas) => filas.map((f) => ({ tipo: 'reverso', ...f }))
  const caso = async (nombre, opciones, cuerpo) => {
    let ctx = null
    try {
      let page, banco
      ;({ ctx, page, banco } = await abrirTienda(browser, base, opciones.celda ?? CELDAS[1], errores, opciones))
      await irEstante(page, 'reversos')
      await page.waitForSelector('[data-tie-rev-cargado]', { timeout: 15000 })
      await cuerpo(page, banco)
    } catch (err) {
      anota('rev', false, { caso: nombre, error: String(err?.message ?? err).split('\n')[0] })
    } finally {
      await ctx?.close().catch(() => {})
    }
  }
  await caso('vacia', {}, async (page) => {
    const l = await page.evaluate(LISTA_REV)
    await foto(page, 'r3_vacia_1366x768')
    // TIE-2 · el orden del escaparate (la estrella Tricolor y, por precio, el Oficial al final).
    anota('rev', Object.keys(l).join() === 'tricolor,azul,negro,verde,oficial' && l.oficial.estado === 'en_uso' && l.oficial.precio === null
      && ['verde', 'negro', 'azul', 'tricolor'].every((id) => l[id].estado === 'comprar')
      && l.verde.precio === '3.000' && l.negro.precio === '5.000' && l.azul.precio === '7.500' && l.tricolor.precio === '25.000', { caso: 'vacia', lista: l })
  })
  await caso('comprado', { inventario: conRev([{ articulo: 'verde', tono: 'oscuro' }]) }, async (page, banco) => {
    const l = await page.evaluate(LISTA_REV)
    await page.click('.tie-art-rev[data-rev="verde"] [data-accion="tie-usar"]')
    await page.waitForSelector('.tie-art-rev[data-rev="verde"] [data-accion="tie-enuso"]', { timeout: 15000 })
    const enVerde = banco.inventario.find((f) => f.tipo === 'reverso' && f.articulo === 'verde')?.en_uso
    const l2 = await page.evaluate(LISTA_REV)
    await page.click('.tie-art-rev[data-rev="oficial"] [data-accion="tie-usar"]')
    await page.waitForSelector('.tie-art-rev[data-rev="oficial"] [data-accion="tie-enuso"]', { timeout: 15000 })
    const ninguno = !banco.inventario.some((f) => f.tipo === 'reverso' && f.en_uso)
    anota('rev', l.oficial.estado === 'en_uso' && l.verde.estado === 'usar' && l.verde.precio === null && enVerde === true
      && l2.verde.estado === 'en_uso' && l2.oficial.estado === 'usar' && ninguno && banco.libro.filter((x) => x.tipo === 'compra').length === 0,
    { caso: 'comprado', antes: l, despues: l2, alOficial: ninguno })
  })
  await caso('en-uso', { inventario: conRev([{ articulo: 'verde', tono: 'actual' }, { articulo: 'azul', tono: 'claro', en_uso: true }]) }, async (page, banco) => {
    const l = await page.evaluate(LISTA_REV)
    await abrirReverso(page, 'azul')
    const antes = await page.evaluate(DORSO, '.vit-reverso-carta')
    await page.click('[data-accion="tie-rev-tono-oscuro"]')
    await page.waitForFunction(() => document.querySelector('.tie-vitrina[data-rev="azul"]')?.dataset.revTono === 'oscuro', null, { timeout: 15000 })
    const despues = await page.evaluate(DORSO, '.vit-reverso-carta')
    await foto(page, 'r4_azul_oscuro_1366x768')
    const fila = banco.inventario.find((f) => f.tipo === 'reverso' && f.articulo === 'azul')
    anota('rev', l.azul.estado === 'en_uso' && l.verde.estado === 'usar' && l.oficial.estado === 'usar'
      && antes?.campo === COLORES_REVERSO.azul.claro.campo && despues?.campo === COLORES_REVERSO.azul.oscuro.campo
      && fila?.tono === 'oscuro' && fila?.en_uso === true && banco.libro.filter((x) => x.tipo === 'compra').length === 0 && banco.saldo === SALDO,
    { caso: 'en-uso', lista: l, antes, despues, fila })
  })
  await caso('sin-saldo', { saldo: 4000, celda: CELDAS[2] }, async (page) => {
    await abrirReverso(page, 'azul')
    const f = await page.evaluate(() => ({ cta: document.querySelector('.sal-accion [data-accion="cta"]')?.disabled, todo: document.querySelector('.sal-accion')?.textContent }))
    await foto(page, 'r5_sin_saldo_390x844')
    anota('rev', f.cta === true && /No te alcanza: faltan 3\.500 HC/.test(f.todo ?? ''), { caso: 'sin-saldo', ...f })
  })
  await caso('tonos', { billetera: { retrasos: { comprar_articulo: 600 } } }, async (page, banco) => {
    const vistos = {}
    for (const id of ['verde', 'azul']) {
      await abrirReverso(page, id)
      const botones = await page.evaluate(() => [...document.querySelectorAll('[data-accion^="tie-rev-tono-"]')].map((b) => b.textContent.trim()))
      vistos[id] = { botones }
      for (const tn of ['claro', 'actual', 'oscuro']) {
        await page.click(`[data-accion="tie-rev-tono-${tn}"]`)
        await esperarQuieta(page)
        const d = await page.evaluate(DORSO, '.vit-reverso-carta')
        const disco = await page.evaluate(DORSO, `[data-accion="tie-rev-tono-${tn}"]`)
        vistos[id][tn] = d?.campo === COLORES_REVERSO[id][tn].campo && disco?.campo === d?.campo
      }
      await page.click('.sal-barra [data-accion="volver"], [data-accion="sal-volver"], .sal-volver').catch(() => {})
      await page.waitForSelector('[data-tienda="reversos"]', { timeout: 5000 })
    }
    const sinSelector = {}
    for (const id of ['negro', 'tricolor', 'oficial']) {
      await abrirReverso(page, id)
      sinSelector[id] = await page.evaluate(() => !document.querySelector('[data-accion^="tie-rev-tono-"]'))
      await page.click('.sal-barra [data-accion="volver"], [data-accion="sal-volver"], .sal-volver').catch(() => {})
      await page.waitForSelector('[data-tienda="reversos"]', { timeout: 5000 })
    }
    await abrirReverso(page, 'azul')
    await page.click('[data-accion="tie-rev-tono-claro"]')
    await page.click('.sal-accion [data-accion="cta"]')
    await ventanaEn(page, 'confirmar')
    const cifras = await page.evaluate(() => ({
      saldo: document.querySelector('[data-accion="tie-ven-saldo"]')?.textContent,
      queda: document.querySelector('[data-accion="tie-ven-queda"]')?.textContent,
      titulo: document.querySelector('.tie-ven-t')?.textContent,
    }))
    await foto(page, 'r6_ventana_azul_1366x768')
    await page.click('[data-accion="tie-compra-si"]')
    await page.waitForSelector('[data-accion="tie-listo"]', { timeout: 15000 })
    const aviso = await page.evaluate(() => document.querySelector('[data-accion="tie-listo"]')?.textContent)
    const titulo = await page.evaluate(() => document.querySelector('.sal-titulo, h1')?.textContent)
    await foto(page, 'r7_listo_azul_1366x768')
    const fila = banco.inventario.find((f) => f.tipo === 'reverso' && f.articulo === 'azul')
    const tonosOk = ['verde', 'azul'].every((id) => vistos[id].botones.join() === 'Claro,Medio,Oscuro' && vistos[id].claro && vistos[id].actual && vistos[id].oscuro)
    anota('rev', tonosOk && Object.values(sinSelector).every(Boolean)
      && cifras.saldo === '31.400 HC' && cifras.queda === '23.900 HC' && cifras.titulo === '¿Comprar Azul?'
      && aviso === '¡Listo! Azul es tu reverso' && fila?.tono === 'claro' && fila?.en_uso === true && banco.saldo === SALDO - 7500,
    { caso: 'tonos', vistos, sinSelector, cifras, aviso, titulo, fila, saldo: banco.saldo })
  })
  await caso('error', { billetera: { cortes: { comprar_articulo: { veces: 1, modo: 'antes' } } }, ruido: /status of 503/ }, async (page, banco) => {
    await abrirReverso(page, 'negro')
    await page.click('.sal-accion [data-accion="cta"]')
    await ventanaEn(page, 'confirmar')
    await page.click('[data-accion="tie-compra-si"]')
    await ventanaEn(page, 'error')
    const linea = await page.evaluate(() => document.querySelector('.tie-ven-error.is-on')?.textContent)
    const intacto = banco.saldo === SALDO && !banco.inventario.some((f) => f.tipo === 'reverso')
    await foto(page, 'r8_error_1366x768')
    await page.click('[data-accion="tie-compra-si"]')
    await page.waitForSelector('[data-accion="tie-listo"]', { timeout: 15000 })
    anota('rev', linea === 'No se pudo comprar. Tu saldo no cambió.' && intacto
      && banco.inventario.some((f) => f.tipo === 'reverso' && f.articulo === 'negro' && f.en_uso && f.tono === null) && banco.saldo === SALDO - 5000,
    { caso: 'error', linea, intacto, saldo: banco.saldo })
  })
  await caso('ojito', { ojito: true, celda: CELDAS[4] }, async (page) => {
    const tapada = await page.evaluate(CIFRA)
    await abrirReverso(page, 'verde')
    await page.click('.sal-accion [data-accion="cta"]')
    await ventanaEn(page, 'confirmar')
    const enVentana = await page.evaluate(() => document.querySelector('[data-accion="tie-ven-saldo"]')?.textContent)
    await foto(page, 'r9_ojito_412x915')
    anota('rev', tapada?.tapada === true && enVentana === '31.400 HC', { caso: 'ojito', tapada, enVentana })
  })

  // ── 7 · TIE-1b 1b-i · rev-vitrina: los 9 casos (INV-94) ─────────────────
  {
    let ctx = null
    try {
      let page
      ;({ ctx, page } = await abrirTienda(browser, base, CELDAS[1], errores))
      await irEstante(page, 'reversos')
      if (TIE_CONTROL === 'rev-vitrina') await page.addStyleTag({ content: '.vit-reverso .reverso-svg { --rev-campo: #ff0000 !important }' })
      for (const { id, tono } of CASOS_REV) {
        await abrirReverso(page, id)
        if (tono !== 'actual') await page.click(`[data-accion="tie-rev-tono-${tono}"]`)
        if (tono !== 'actual') await esperarQuieta(page)
        const v = await page.evaluate(DORSO, '.vit-reverso-carta')
        const fila = await page.evaluate(DORSO, `.tie-vitrina [data-accion="tie-rev-tono-${tono}"]`)
        const k = COLORES_REVERSO[id][tono]
        const ok = id === 'oficial'
          ? v?.via === 'img' && v.oficial
          : v?.via === 'svg' && v.rev === id && v.campo === k.campo && v.raya === k.raya && v.halo === k.halo
            && (fila === null || (fila.campo === v.campo && fila.raya === v.raya && fila.halo === v.halo))
        anota('rev-vitrina', ok, { celda: '1366x768', caso: `${id}/${tono}`, vitrina: v, disco: fila, tabla: k })
        await page.click('.sal-barra [data-accion="volver"], [data-accion="sal-volver"], .sal-volver').catch(() => {})
        await page.waitForSelector('[data-tienda="reversos"]', { timeout: 5000 })
      }
    } catch (err) {
      anota('rev-vitrina', false, { error: String(err?.message ?? err).split('\n')[0] })
    } finally {
      await ctx?.close().catch(() => {})
    }
  }

  // ── 8 · TIE-1b 1b-ii · los avatares contra el banco imitado ────────────
  const conAva = (filas) => filas.map((f) => ({ tipo: 'avatar', en_uso: false, ...f }))
  // A3 · los textos exactos (los de `textos.tie.es.js`, escritos aquí a mano a propósito).
  // A3-1 · la venta: un precio, los cuatro tonos; el 72 h, solo la nota del tono mirado.
  const VENTA_JENNIFER = 'Llévate a Jennifer con sus cuatro tonos de piel.'
  const VENTA_JENNIFER_ANI = 'Llévate a Jennifer animada con sus cuatro tonos de piel.'
  const VENTA_CARMEN_ANI = 'Llévate a Carmen animada con sus cuatro tonos de piel.'
  const VENTA_CLAUDIO_ANI = 'Llévate a Claudio animado con sus cuatro tonos de piel.'
  const MEJORA_CARMEN = 'Dale vida a Carmen: sus cuatro tonos de piel, animados.'
  const MEJORA_OMAR = 'Dale vida a Omar: sus cuatro tonos de piel, animados.'
  const NOTA72 = 'Este tono aún no está animado: lo recibirás en un máximo de 72 horas.'
  const con = (ficha, ...txt) => typeof ficha === 'string' && txt.every((x) => ficha.includes(x))
  const sin = (ficha, ...txt) => typeof ficha === 'string' && txt.every((x) => !ficha.includes(x))
  const PRODUCCION_F = 'Animada en producción · lista en máximo 72 h'
  const TONOS_TXT = 'Disfruta desde ya de sus cuatro tonos de piel'
  const RECIBO_TXT = {
    estatico: `¡Listo! Jennifer es tu avatar. ${TONOS_TXT}.`,
    animado0: `¡Listo! Jennifer animada es tuya. ${TONOS_TXT}; sus cuatro animaciones las recibirás en un máximo de 72 horas.`,
    jennifer1: `¡Listo! Jennifer animada es tuya. ${TONOS_TXT} y de la animación que ya está lista; las otras tres las recibirás en un máximo de 72 horas.`,
    claudio1: `¡Listo! Claudio animado es tuyo. ${TONOS_TXT} y de la animación que ya está lista; las otras tres las recibirás en un máximo de 72 horas.`,
    animado4: `¡Listo! Carmen animada es tuya. ${TONOS_TXT} y de sus cuatro animaciones.`,
    mejora0: `¡Listo! Omar ahora es animado. ${TONOS_TXT}; sus cuatro animaciones las recibirás en un máximo de 72 horas.`,
    mejora1: `¡Listo! Carmen ahora es animada. ${TONOS_TXT} y de la animación que ya está lista; las otras tres las recibirás en un máximo de 72 horas.`,
  }
  const leerRecibo = async (page) => {
    await ventanaEn(page, 'recibo')
    if (TIE_CONTROL === 'ava-recibo') await page.addStyleTag({ content: '.tie-ven.tie-ven-recibo { box-shadow: none; animation: none }' })
    await page.waitForFunction(() => { const i = document.querySelector('[data-accion="tie-recibo"] img.av-img'); return !!i && i.complete }, null, { timeout: 10000 }).catch(() => {})
    await page.waitForTimeout(300)
    return page.evaluate(RECIBO)
  }
  const cerrarRecibo = async (page) => {
    await page.click('[data-accion="tie-recibo-cerrar"]')
    await page.waitForSelector('[data-accion="tie-ventana"]', { state: 'detached', timeout: 10000 })
    await esperarQuieta(page)
  }
  // El hueco del recibo es el de la vitrina a 1366×768 (acostado y ≥ 601 de alto): 200 px.
  const reciboBien = (r, { caso, hechos, tono, pinta, texto, quieto = false, lado = 200 }) => !!r && r.caso === caso && (r.hechos ?? null) === hechos
    && r.tono === tono && r.pinta === pinta && r.cargada && r.hueco?.[0] === lado && r.hueco?.[1] === lado
    && (r.pinta.endsWith('_a') ? r.grande === 102 : r.grande === lado) && r.texto === texto
    && r.ventana?.[0] >= 0 && r.ventana?.[1] <= r.ventana?.[2]
    && r.halo && (quieto ? r.animacion === 'none' : r.animacion === 'tie-recibo-halo') && r.foco === 'tie-recibo-cerrar'
  const casoAva = async (nombre, opciones, cuerpo) => {
    let ctx = null
    try {
      let page, banco
      ;({ ctx, page, banco } = await abrirTienda(browser, base, opciones.celda ?? CELDAS[1], errores, opciones))
      await irEstante(page, 'avatares')
      await page.waitForSelector('[data-tie-ava-cargado] .tie-ava-art img.av-img[src]', { timeout: 15000 })
      await cuerpo(page, banco)
    } catch (err) {
      anota('ava', false, { caso: nombre, error: String(err?.message ?? err).split('\n')[0] })
    } finally {
      await ctx?.close().catch(() => {})
    }
  }
  const inv = (banco) => banco.inventario.filter((f) => f.tipo === 'avatar').map((f) => `${f.articulo}:${f.tono}:${f.en_uso ? 1 : 0}`).sort()
  await casoAva('mejora', { inventario: conAva([{ articulo: 'f01', tono: 't3', en_uso: true }]) }, async (page, banco) => {
    const lista = await page.evaluate(LISTA_AVA)
    await abrirAvatar(page, 'f01')
    await page.click('[data-accion="ava-nivel-a"]')
    await esperarQuieta(page)
    const antes = await page.evaluate(VITRINA_AVA)
    await page.click('.sal-accion [data-accion="cta"]')
    await ventanaEn(page, 'confirmar')
    const titulo = await page.evaluate(() => document.querySelector('.tie-ven-t')?.textContent)
    await page.click('[data-accion="tie-compra-si"]')
    const recibo = await leerRecibo(page)
    await foto(page, 'v4_mejora_recibo_1366x768')
    await cerrarRecibo(page)
    const despues = await page.evaluate(VITRINA_AVA)
    await foto(page, 'v4_mejora_1366x768')
    anota('ava', lista[0] === 'f01:estatico*' && antes.pendiente && antes.pinta === 'f01_t3_s' && con(antes.ficha, MEJORA_CARMEN, NOTA72)
      && /Mejorar a animado/.test(antes.ficha) && antes.cta === ctaHC(PRECIO_MEJORA) && titulo === '¿Comprar Carmen · Animado?'
      && reciboBien(recibo, { caso: 'mejora', hechos: '1', tono: 't3', pinta: 'f01_t3_s', texto: RECIBO_TXT.mejora1 })
      && despues.pinta === 'f01_t3_s' && despues.barra === 'f01_t3_s' && con(despues.ficha, PRODUCCION_F) && sin(despues.ficha, 'Dale vida', NOTA72)
      && inv(banco).join() === 'f01.animado:t3:1,f01:t3:0' && banco.saldo === SALDO - PRECIO_MEJORA,
    { caso: 'mejora', lista: lista[0], antes, titulo, recibo, despues, inventario: inv(banco), saldo: banco.saldo })
  })
  await casoAva('animado', {}, async (page, banco) => {
    await abrirAvatar(page, 'm02')
    await page.click('[data-accion="ava-tono-t2"]')
    await page.click('[data-accion="ava-nivel-a"]')
    await esperarQuieta(page)
    const antes = await page.evaluate(VITRINA_AVA)
    await page.click('.sal-accion [data-accion="cta"]')
    await ventanaEn(page, 'confirmar')
    await page.click('[data-accion="tie-compra-si"]')
    const recibo = await leerRecibo(page)
    await foto(page, 'v5_animado_recibo_1366x768')
    await cerrarRecibo(page)
    await page.waitForSelector('.lob-top .lob-avatar img.av-img[data-avatar="m02_t2_a"]', { timeout: 10000 })
    const despues = await page.evaluate(VITRINA_AVA)
    await foto(page, 'v5_animado_1366x768')
    anota('ava', antes.pinta === 'm02_t2_a' && !antes.pendiente && antes.cta === ctaHC(PRECIO_ANIMADO) && con(antes.ficha, VENTA_CLAUDIO_ANI) && sin(antes.ficha, NOTA72)
      && reciboBien(recibo, { caso: 'animado', hechos: '1', tono: 't2', pinta: 'm02_t2_a', texto: RECIBO_TXT.claudio1 })
      && despues.pinta === 'm02_t2_a' && despues.barra === 'm02_t2_a'
      && inv(banco).join() === 'm02.animado:t2:1,m02:t2:0' && banco.saldo === SALDO - PRECIO_ANIMADO,
    { caso: 'animado', antes, recibo, despues, inventario: inv(banco), saldo: banco.saldo })
  })
  // A3 · los recibos que faltan: estático, animado con 0 y 4 hechos, mejora con 0. Comprar en la
  // vitrina (`nivel` 'a' pulsa «Animado»; `tono` elige la piel antes) y leer el recibo.
  const comprarAva = async (page, id, { nivel = 's', tono = null } = {}) => {
    await abrirAvatar(page, id)
    if (tono) await page.click(`[data-accion="ava-tono-${tono}"]`)
    if (nivel === 'a') await page.click('[data-accion="ava-nivel-a"]')
    await esperarQuieta(page)
    const antes = await page.evaluate(VITRINA_AVA)
    await page.click('.sal-accion [data-accion="cta"]')
    await ventanaEn(page, 'confirmar')
    await page.click('[data-accion="tie-compra-si"]')
    return { antes, recibo: await leerRecibo(page) }
  }
  await casoAva('recibo-estatico', {}, async (page, banco) => {
    const { antes, recibo } = await comprarAva(page, 'f02', { tono: 't3' })
    await foto(page, 'v8_recibo_estatico_1366x768')
    anota('ava', con(antes.ficha, VENTA_JENNIFER) && sin(antes.ficha, NOTA72) && reciboBien(recibo, { caso: 'estatico', hechos: null, tono: 't3', pinta: 'f02_t3_s', texto: RECIBO_TXT.estatico })
      && inv(banco).join() === 'f02:t3:1' && banco.saldo === SALDO - PRECIO_ESTATICO,
    { caso: 'recibo-estatico', antes: antes.ficha, recibo, inventario: inv(banco), saldo: banco.saldo })
  })
  await casoAva('recibo-animado-0', {}, async (page, banco) => {
    const { antes, recibo } = await comprarAva(page, 'f02', { nivel: 'a' })
    await foto(page, 'v9_recibo_animado0_1366x768')
    await cerrarRecibo(page)
    const despues = await page.evaluate(VITRINA_AVA)
    anota('ava', con(antes.ficha, VENTA_JENNIFER_ANI, NOTA72) && reciboBien(recibo, { caso: 'animado', hechos: '0', tono: 't1', pinta: 'f02_t1_s', texto: RECIBO_TXT.animado0 })
      && con(despues.ficha, PRODUCCION_F) && sin(despues.ficha, 'Llévate', NOTA72) && inv(banco).join() === 'f02.animado:t1:1,f02:t1:0' && banco.saldo === SALDO - PRECIO_ANIMADO,
    { caso: 'recibo-animado-0', antes: antes.ficha, recibo, despues: despues.ficha, inventario: inv(banco), saldo: banco.saldo })
  })
  await casoAva('recibo-animado-4', { hechos: ['f01_t2', 'f01_t3', 'f01_t4'] }, async (page, banco) => {
    const { antes, recibo } = await comprarAva(page, 'f01', { nivel: 'a' })
    await foto(page, 'v10_recibo_animado4_1366x768')
    anota('ava', con(antes.ficha, VENTA_CARMEN_ANI) && sin(antes.ficha, NOTA72) && reciboBien(recibo, { caso: 'animado', hechos: '4', tono: 't1', pinta: 'f01_t1_a', texto: RECIBO_TXT.animado4 })
      && inv(banco).join() === 'f01.animado:t1:1,f01:t1:0',
    { caso: 'recibo-animado-4', antes: antes.ficha, recibo, inventario: inv(banco) })
  })
  // La mejora con 0 hechos, con `prefers-reduced-motion`: el halo sigue, quieto.
  await casoAva('recibo-mejora-0', { inventario: conAva([{ articulo: 'm01', tono: 't4', en_uso: true }]) }, async (page, banco) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const { antes, recibo } = await comprarAva(page, 'm01', { nivel: 'a' })
    await foto(page, 'v11_recibo_mejora0_1366x768')
    anota('ava', con(antes.ficha, MEJORA_OMAR, NOTA72) && reciboBien(recibo, { caso: 'mejora', hechos: '0', tono: 't4', pinta: 'm01_t4_s', texto: RECIBO_TXT.mejora0, quieto: true })
      && inv(banco).join() === 'm01.animado:t4:1,m01:t4:0' && banco.saldo === SALDO - PRECIO_MEJORA,
    { caso: 'recibo-mejora-0', antes: antes.ficha, recibo, inventario: inv(banco), saldo: banco.saldo })
  })
  // A3-1 · un animado inexistente: Jennifer t1 «hecha» (de mentira) sin archivo en Storage (404).
  // La vitrina, el recibo y la barra caen al estático del mismo tono, que llena el hueco (no a 102):
  // nunca un círculo vacío. El 404 es ruido provocado por el arnés.
  await casoAva('caida', { hechos: ['f02_t1'], ruido: /status of 404/ }, async (page, banco) => {
    await abrirAvatar(page, 'f02')
    await page.click('[data-accion="ava-nivel-a"]')
    await page.waitForSelector('.tie-ava-vitrina img.av-img[data-avatar="f02_t1_s"][data-avatar-caido]', { timeout: 10000 })
    await page.waitForFunction(() => { const i = document.querySelector('.tie-ava-vitrina img.av-img'); return !!i && i.complete && i.naturalWidth > 0 }, null, { timeout: 10000 })
    const vit = await page.evaluate(VITRINA_AVA)
    await foto(page, 'v13_caida_vitrina_1366x768')
    await page.click('.sal-accion [data-accion="cta"]')
    await ventanaEn(page, 'confirmar')
    await page.click('[data-accion="tie-compra-si"]')
    await ventanaEn(page, 'recibo')
    await page.waitForSelector('[data-accion="tie-recibo"] img.av-img[data-avatar="f02_t1_s"][data-avatar-caido]', { timeout: 10000 })
    const recibo = await leerRecibo(page)
    await foto(page, 'v13_caida_recibo_1366x768')
    await cerrarRecibo(page)
    await page.waitForSelector('.lob-top .lob-avatar img.av-img[data-avatar="f02_t1_s"][data-avatar-caido]', { timeout: 10000 })
    const barra = await page.evaluate(() => { const i = document.querySelector('.lob-top .lob-avatar img.av-img'); return { avatar: i?.dataset.avatar, cargada: !!i && i.complete && i.naturalWidth > 0 } })
    anota('ava', vit.pinta === 'f02_t1_s' && vit.grande?.[2] === 200 && vit.hueco?.[2] === 200 && con(vit.ficha, VENTA_JENNIFER_ANI) && sin(vit.ficha, NOTA72)
      && reciboBien(recibo, { caso: 'animado', hechos: '1', tono: 't1', pinta: 'f02_t1_s', texto: RECIBO_TXT.jennifer1 }) && recibo.caida
      && barra.avatar === 'f02_t1_s' && barra.cargada,
    { caso: 'caida', vitrina: vit, recibo, barra, inventario: inv(banco) })
  })
  // En teléfono (de pie y acostado) el hueco es el de 160 y la ventana cabe entera.
  for (const celda of [CELDAS[3], CELDAS[5]]) {
    const id = `${celda.w}x${celda.h}`
    await casoAva(`recibo-${id}`, { celda }, async (page, banco) => {
      const { recibo } = await comprarAva(page, 'f02', { nivel: 'a' })
      await foto(page, `v12_recibo_${id}`)
      anota('ava', reciboBien(recibo, { caso: 'animado', hechos: '0', tono: 't1', pinta: 'f02_t1_s', texto: RECIBO_TXT.animado0, lado: 160 })
        && inv(banco).join() === 'f02.animado:t1:1,f02:t1:0',
      { caso: `recibo-${id}`, recibo, inventario: inv(banco) })
    })
  }
  await casoAva('piel', { inventario: conAva([{ articulo: 'f03', tono: 't1' }, { articulo: 'f03.animado', tono: 't1', en_uso: true }]) }, async (page, banco) => {
    await abrirAvatar(page, 'f03')
    const antes = await page.evaluate(VITRINA_AVA)
    await page.click('[data-accion="ava-tono-t2"]')
    await page.waitForSelector('.tie-ava-vitrina[data-ava-tono="t2"] img.av-img[data-avatar="f03_t2_a"]', { timeout: 10000 })
    await page.waitForSelector('.lob-top .lob-avatar img.av-img[data-avatar="f03_t2_a"]', { timeout: 10000 })
    const despues = await page.evaluate(VITRINA_AVA)
    await foto(page, 'v6_piel_1366x768')
    anota('ava', antes.pinta === 'f03_t1_s' && antes.pendiente && despues.pinta === 'f03_t2_a' && !despues.pendiente && despues.barra === 'f03_t2_a'
      && inv(banco).join() === 'f03.animado:t2:1,f03:t2:0' && banco.saldo === SALDO,
    { caso: 'piel', antes, despues, inventario: inv(banco), saldo: banco.saldo })
  })
  await casoAva('usar', { inventario: conAva([{ articulo: 'm01', tono: 't1' }, { articulo: 'f04', tono: 't3', en_uso: true }]) }, async (page, banco) => {
    await page.click('.tie-ava-art[data-ava="m01"] [data-accion="tie-usar"]')
    await page.waitForSelector('.tie-ava-art[data-ava="m01"].is-enuso', { timeout: 10000 })
    await page.waitForSelector('.lob-top .lob-avatar img.av-img[data-avatar="m01_t1_s"]', { timeout: 10000 })
    const lista = await page.evaluate(LISTA_AVA)
    anota('ava', lista.includes('m01:estatico*') && lista.includes('f04:estatico') && inv(banco).join() === 'f04:t3:0,m01:t1:1' && banco.saldo === SALDO,
      { caso: 'usar', lista, inventario: inv(banco) })
  })

  const veredictos = Object.fromEntries(Object.entries(puertas).map(([k, v]) => [`tie.${k}`, v.length > 0 && v.every((x) => x.ok)]))
  veredictos.consola = errores.length === 0
  const verde = Object.values(veredictos).every(Boolean)
  return {
    verde,
    veredictos,
    fallos: Object.fromEntries(Object.entries(puertas).map(([k, v]) => [k, v.filter((x) => !x.ok)]).filter(([, v]) => v.length)),
    puertas,
    celdas,
    errores,
    capturas: OUT,
    segundos: Math.round((Date.now() - t0) / 100) / 10,
  }
}
