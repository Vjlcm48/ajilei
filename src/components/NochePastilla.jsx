import { useLayoutEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { aPropios, escalaActual } from '../lib/escala'
import { useIdioma } from '../hooks/useIdioma'
import { sumarTextos } from '../config/textos'
import { TEXTOS_NOC_ES } from '../config/textos.noc.es'

// ── NOC-1 · La pastilla «Noche ×2» de la mesa ───────────────────────────────
// Rector: AJILEI_NOC-1_T1_v1.0.md §C.3 (D-10, V2-A de la lámina 1-L §3).
//
// SOLO LEE LA VISTA. `activa` es la marca de la mano que congela el árbitro al barajar
// (`vista.noche`, Contrato v1.7): sin reloj, sin consulta aparte (INV-92). Una mano
// repartida a las 19:59 la conserva hasta su cierre; la primera que no es de Noche la
// quita al barajar.
//
// FUERA DE LOS ÓVALOS Y DE LOS PROTEGIDOS. Portal a `.game-table-screen`, capa `fixed`
// con z 22 (`pvp.css`): por encima de `.voz2-capa` (20) y por debajo de las burbujas de
// los mensajes (25), la recarga (120), el anuncio (60/130), la transición (140) y el
// sorteo (150). No captura el puntero. Se coloca midiendo cajas ajenas de la cabecera,
// convertidas UNA vez a px propios por el `zoom` de `#root` (`aPropios`, TAB-1).
//
// DÓNDE: en el tramo libre más ancho de la banda de ✕ (la cabecera: la marca, «Mano #N»,
// ⋮ y ✕ son obstáculos). Si no hay (la mesa de 5 en apaisado, donde los rivales llenan la
// banda), en la franja libre sobre los rivales. Sin sitio, no se pinta.
sumarTextos('es', TEXTOS_NOC_ES)

const visible = (el) => !!el && el.offsetWidth > 0 && el.getClientRects().length > 0
const de = (sel) => [...document.querySelectorAll(`.game-table-screen ${sel}`)].find(visible) ?? null
const caja = (el) => aPropios(el.getBoundingClientRect(), escalaActual())

// La caja de la pastilla en px propios (10,5 px de letra, «Noche ×2»: ~58 × 16) y su aire.
const ANCHO = 60
const ALTO = 16
const AIRE = 4
const OBSTACULOS = ['.table-title', '.hand-badge', '.mute-button', '.btn-leave', '.opp-panel', '.ai-zone', '.center-zone', '.pot-box']

// Los tramos libres de una banda horizontal, contando como obstáculo todo lo que la cruce:
// la marca, «Mano #N», ⋮, ✕, y en apaisado el rival de arriba y el óvalo.
function huecos(fila, ancho) {
  const cruza = (r) => r.top < fila.bottom && r.bottom > fila.top
  const cajas = OBSTACULOS.flatMap((sel) => [...document.querySelectorAll(`.game-table-screen ${sel}`)].filter(visible).map(caja)).filter(cruza)
    .sort((a, b) => a.left - b.left)
  const libres = []
  let x = 8
  for (const r of cajas) {
    if (r.left - x > 0) libres.push({ izq: x, der: r.left })
    x = Math.max(x, r.right)
  }
  if (ancho - 8 - x > 0) libres.push({ izq: x, der: ancho - 8 })
  return libres
}

function sitioPastilla() {
  const salir = de('.btn-leave')
  if (!salir) return null
  const s = caja(salir)
  const y = s.top + s.height / 2
  const vista = aPropios({ left: 0, top: 0, width: window.innerWidth, height: window.innerHeight }, escalaActual())
  const cabe = (h) => h.der - h.izq >= ANCHO + 2 * AIRE
  const ancho = (h) => h.der - h.izq
  // El centro del tramo libre más ancho de la banda de ✕…
  const mejor = huecos({ top: y - 12, bottom: y + 12 }, vista.width).filter(cabe).sort((p, q) => ancho(q) - ancho(p))[0]
  if (mejor) return { x: (mejor.izq + mejor.der) / 2, y, banda: 'cabecera' }
  // …y si no hay, la franja libre sobre los rivales, si mide lo que la pastilla.
  const arriba = Math.min(...['.opp-panel', '.ai-zone'].flatMap((sel) => [...document.querySelectorAll(`.game-table-screen ${sel}`)].filter(visible).map((el) => caja(el).top)))
  if (!Number.isFinite(arriba) || arriba < ALTO + 2) return null
  const ya = arriba / 2
  const otra = huecos({ top: ya - ALTO / 2, bottom: ya + ALTO / 2 }, vista.width).filter(cabe).sort((p, q) => ancho(q) - ancho(p))[0]
  if (!otra) return null
  return { x: (otra.izq + otra.der) / 2, y: ya, banda: 'arriba' }
}

export default function NochePastilla({ activa, mano }) {
  const { t } = useIdioma()
  const [sitio, setSitio] = useState(null)

  useLayoutEffect(() => {
    if (!activa) return undefined
    const medir = () => setSitio(sitioPastilla())
    medir()
    const id = setTimeout(medir, 400)   // la cabecera termina de asentarse tras el barajado
    window.addEventListener('resize', medir)
    return () => { clearTimeout(id); window.removeEventListener('resize', medir) }
  }, [activa, mano])

  const raiz = typeof document !== 'undefined' ? document.querySelector('.game-table-screen') : null
  if (!activa || !sitio || !raiz) return null
  return createPortal(
    <div className="noc-pastilla" role="status" data-noc-banda={sitio.banda} style={{ left: sitio.x, top: sitio.y }}>
      {t('noc.pastilla')}
    </div>,
    raiz,
  )
}
