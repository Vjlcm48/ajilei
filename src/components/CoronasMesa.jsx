import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Corona from './Corona'
import '../styles/coronasMesa.css'

// ── TIE-1b 1b-iii · La corona en la mesa de personas (INV-96) ───────────────
// Rector: AJILEI_TIE-1b_Fase1b-iii_Premium_v1.0.md §2.2, con lo sellado en el STOP-L.
// Una CAPA FLOTANTE hermana, por portal en `.game-table-screen`: no entra en el DOM del
// óvalo ni de los paneles (protegidos; los óvalos del teléfono, intocables al píxel), no
// tiene `pointer-events` y no mueve nada. Quién es Premium lo dice el árbitro
// (`players[i].premium`, Contrato v1.8; INV-97); contra las IAS no se monta.
//
// Busca los nombres que pinta la mesa (`.opp-name` en 5/4/3, `.ai-name` en la de 2 y
// `.pbr-name` para «Tú») y mide, a la derecha del texto, el hueco libre en su fila:
//   · rival → junto al nombre (tras el «…» si llega cortado) si `libre ≥ corona + 2 márgenes`;
//     si no, BAJO el nombre, a su izquierda: lejos de la pastilla M/P/T, que en todas las
//     mesas va al extremo derecho de la cabecera.
//   · «Tú» → junto al nombre si cabe; si no, no se pinta. En el teléfono vertical no se
//     pinta nunca: la pastilla «Turno» se monta en la misma fila que el nombre (6 px libres,
//     medido en la lámina).
// El peor caso incluye los transitorios (CLAUDE.md, O1): en el teléfono las pastillas de
// los rivales se montan y desmontan, así que el extremo derecho de la cabecera se reserva
// SIEMPRE para dos pastillas (rol + turno) y su separación, estén o no ahora. El ancho de
// una pastilla se toma de la mayor que haya en las cabeceras de los rivales (siempre hay
// un «M» o un «P» en alguna); sin ninguna, ≈ 1,95 em del nombre (25 px a 13 px, medido).
//
// Se vuelve a medir cuando cambia el tamaño de la mesa (girar, escalar) y cuando cambia
// algo dentro de una cabecera con corona (una pastilla que entra o sale, el nombre).

// La misma media query que `GameTable.jsx` (`PORTRAIT_TABLE_MQ`): el teléfono en vertical.
const VERTICAL_MQ = '(orientation: portrait)'
const SELECTOR_NOMBRES = '.opp-name, .ai-name, .pbr-name'
const SELECTOR_ASIENTO = '.opp-panel, .ai-zone, .player-zone'

function textoDe(el) {
  return [...el.childNodes].find((c) => c.nodeType === 3 && c.textContent.trim()) ?? null
}

/** El ancho de una pastilla y su separación, para la reserva del peor caso. */
function pastillaTipo(raiz, fs) {
  const anchos = [...raiz.querySelectorAll('.opp-header .seat-badge, .ai-label .seat-badge')]
    .map((b) => b.getBoundingClientRect().width).filter((w) => w > 0)
  return { ancho: anchos.length ? Math.max(...anchos) : fs * 1.95, separa: fs }
}

/**
 * Las coronas a pintar, en px de la capa (descontada la escala de la mesa). El origen es la
 * PROPIA capa: `.game-table-screen` no siempre es su bloque contenedor (en el escritorio sin
 * escala la capa cubre la ventana y la mesa va centrada), así que medir contra la mesa
 * corría las coronas tanto como el margen de la mesa.
 */
function medirCoronas(raiz, capa, { rivales, propio, vertical }) {
  const rr = capa.getBoundingClientRect()
  const k = capa.offsetWidth ? rr.width / capa.offsetWidth : 1
  const out = []
  for (const el of raiz.querySelectorAll(SELECTOR_NOMBRES)) {
    const esPropio = el.classList.contains('pbr-name')
    const txt = textoDe(el)
    if (!txt) continue
    const nombre = txt.textContent.trim()
    if (esPropio ? !propio || vertical : !rivales.has(nombre)) continue
    const er = el.getBoundingClientRect()
    if (!er.width) continue
    const rango = document.createRange()
    rango.selectNodeContents(txt)
    const tr = rango.getBoundingClientRect()
    const fs = parseFloat(getComputedStyle(el).fontSize) || 12
    const h = fs * 0.9
    const w = h * 1.2
    const gap = Math.max(2, fs * 0.2)
    const asiento = el.closest(SELECTOR_ASIENTO) ?? el.parentElement
    const cabecera = esPropio ? asiento : el.parentElement
    const cr = cabecera.getBoundingClientRect()
    const corte = el.scrollWidth > el.clientWidth + 1
    const fin = Math.min(tr.right, er.right)
    const y0 = er.top + (er.height - h) / 2
    // Lo siguiente de la fila: cualquier caja del asiento (también `visibility: hidden`) que
    // cruce la banda de la corona a la derecha del texto; y, en los rivales, la reserva de
    // las dos pastillas al extremo derecho de la cabecera.
    let tope = cr.right
    if (!esPropio) {
      const p = pastillaTipo(raiz, fs)
      tope = Math.min(tope, cr.right - (2 * p.ancho + p.separa))
    }
    for (const s of asiento.querySelectorAll('*')) {
      if (s === el || s.contains(el) || el.contains(s)) continue
      const sr = s.getBoundingClientRect()
      if (!sr.width || !sr.height || sr.right <= fin || sr.bottom <= y0 || sr.top >= y0 + h) continue
      if (s.children.length && [...s.children].some((c) => c.getBoundingClientRect().width)) continue
      tope = Math.min(tope, Math.max(fin, sr.left))
    }
    const libre = tope - fin
    // Un nombre cortado con «…» también lleva la corona al lado si hay hueco tras el «…» (en la
    // mesa de 2 en 915×412, bajo el nombre montaba 5 px sobre la primera carta).
    const cabe = libre >= w + 2 * gap
    if (esPropio && !cabe) continue
    const modo = cabe ? 'junto' : 'bajo'
    const x = cabe ? fin + gap : tr.left
    const y = cabe ? y0 : tr.bottom + 1
    out.push({
      clave: esPropio ? '·tu' : nombre, nombre: esPropio ? 'Tú' : nombre, modo, corte,
      libre: Math.round(libre * 10) / 10, necesita: Math.round((w + 2 * gap) * 10) / 10,
      x: (x - rr.left) / k, y: (y - rr.top) / k, w: w / k, h: h / k,
    })
  }
  return out
}

const iguales = (a, b) => a.length === b.length && a.every((c, i) => {
  const d = b[i]
  return c.clave === d.clave && c.modo === d.modo && Math.abs(c.x - d.x) < 0.5 && Math.abs(c.y - d.y) < 0.5 && Math.abs(c.w - d.w) < 0.5
})

/**
 * @param {{ jugadores: Array<{ name: string, premium?: boolean }>, asiento: number }} props
 *   `jugadores` = `game.players` (en el cliente, `players[asiento]` es la silla propia).
 */
export default function CoronasMesa({ jugadores, asiento = 0 }) {
  const [estado, setEstado] = useState({ raiz: null, coronas: [] })
  // La capa se monta (vacía) en cuanto hay mesa; al montarse pide la medida, que la usa de origen.
  const capaRef = useRef(null)
  const pedirRef = useRef(null)
  const alMontarCapa = useCallback((el) => { capaRef.current = el; if (el) pedirRef.current?.() }, [])
  const lista = Array.isArray(jugadores) ? jugadores : []
  const rivales = lista.filter((p, i) => p?.premium === true && i !== asiento).map((p) => p.name)
  const propio = lista[asiento]?.premium === true
  const clave = `${rivales.join('|')}#${propio ? 1 : 0}`
  useEffect(() => {
    if (clave === '#0') return undefined
    const [r, p] = clave.split('#')
    const opciones = { rivales: new Set(r ? r.split('|') : []), propio: p === '1', vertical: false }
    const mq = window.matchMedia(VERTICAL_MQ)
    let marco = 0
    let espera = 0
    const vigilados = new Set()
    const ro = new ResizeObserver(() => pedir())
    const mo = new MutationObserver(() => pedir())
    function vigilar(raiz) {
      for (const el of raiz.querySelectorAll(SELECTOR_NOMBRES)) {
        const c = el.classList.contains('pbr-name') ? el.closest(SELECTOR_ASIENTO) : el.parentElement
        if (c && !vigilados.has(c)) {
          vigilados.add(c)
          ro.observe(c)
          mo.observe(c, { childList: true, subtree: true, characterData: true })
        }
      }
    }
    function medir() {
      marco = 0
      const raiz = document.querySelector('.game-table-screen')
      if (!raiz || !raiz.querySelector(SELECTOR_NOMBRES)) {
        // La mesa aún no pintó los nombres: se vuelve a mirar en un rato.
        espera = window.setTimeout(medir, 250)
        return
      }
      if (!vigilados.has(raiz)) { vigilados.add(raiz); ro.observe(raiz) }
      vigilar(raiz)
      const capa = capaRef.current
      if (!capa || !raiz.contains(capa)) {
        // Primero la capa: montada, su referencia vuelve a pedir la medida.
        setEstado((viejo) => (viejo.raiz === raiz ? viejo : { raiz, coronas: [] }))
        return
      }
      const coronas = medirCoronas(raiz, capa, { ...opciones, vertical: mq.matches })
      setEstado((viejo) => (viejo.raiz === raiz && iguales(viejo.coronas, coronas) ? viejo : { raiz, coronas }))
    }
    function pedir() { if (!marco) marco = window.requestAnimationFrame(medir) }
    pedirRef.current = pedir
    mq.addEventListener('change', pedir)
    pedir()
    return () => {
      pedirRef.current = null
      window.cancelAnimationFrame(marco)
      window.clearTimeout(espera)
      ro.disconnect()
      mo.disconnect()
      mq.removeEventListener('change', pedir)
    }
  }, [clave])
  if (clave === '#0' || !estado.raiz) return null
  return createPortal(
    <div className="coronas-mesa" data-coronas-mesa="" ref={alMontarCapa}>
      {estado.coronas.map((c) => (
        <span
          key={c.clave}
          className="coronas-mesa-una"
          data-corona-mesa={c.nombre} data-modo={c.modo} data-libre={c.libre} data-necesita={c.necesita} data-corte={c.corte ? '1' : '0'}
          style={{ left: `${c.x}px`, top: `${c.y}px`, width: `${c.w}px`, height: `${c.h}px` }}
        >
          <Corona />
        </span>
      ))}
    </div>,
    estado.raiz,
  )
}
