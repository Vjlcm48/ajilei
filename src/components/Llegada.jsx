import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import '../styles/llegada.css'
import { sumarTextos, t } from '../config/textos'
import { TEXTOS_LLE_ES } from '../config/textos.lle.es'
import { guia } from '../lib/guia'
import { precargarSonidos, useSounds } from '../hooks/useSounds'
import { MONEDAS_LLEGADA, TIEMPOS_LLEGADA } from '../lib/llegadaCore'
import { medirLlegada } from '../lib/llegadaMedir'
import ChipToken from './ChipToken'
import { SoundButton } from './SoundButton'
import { Wordmark } from './Wordmark'

// ── LLE-1 · La llegada ──────────────────────────────────────────────────────
// Rector: AJILEI_LLE-1_Tanda_v1.0.md §1; la pieza, sellada en la lámina (D-1). La bienvenida del primer lobby, una sola
// vez por cuenta: el logo con su brillo, el saludo, la moneda grande que se toca, las
// monedas que caen y vuelan a la píldora, la píldora de 0 a 2.500, y los botones.
//
// LA CIFRA LA CUENTA LA PÍLDORA, no esta capa: al llegar la primera moneda llama a
// `onRegalo`, y `App` encola el aviso de saldo de siempre (`{ desde: 0, hasta: 2500 }`), que
// cuenta, brilla y suena. Aquí solo se pinta lo de alrededor.
//
// VA EN `body` (portal) Y EN z 50: encima del lobby y de la tarjeta de la guiada (40), debajo
// del aviso de saldo (60). El lobby no se mueve ni un píxel. El velo lleva un HUECO sobre la
// píldora (la técnica de `CapaSenal`), para que la subida se vea; el hueco no deja tocar.
//
// MIDE cuatro pasos (D-6, `lib/llegadaMedir`): mostrada, regalo y por dónde salió.
//
// NADA SALTA (INV-05): los botones tienen su caja desde el principio y se encienden
// con `visibility` cuando la píldora ya contó.
//
// MOVIMIENTO REDUCIDO: sin caída ni vuelo, la cifra queda puesta. El sonido sí
// suena: el aviso de saldo se calla en ese caso, así que lo pone esta pieza, igual de suave.
//
// El logo va en un `div` con su nombre y no en un `h1`: el de la página es el del lobby.

export { default as RecordatorioConstancia } from './RecordatorioConstancia'

sumarTextos('es', TEXTOS_LLE_ES)

const VOLUMEN_SUAVE = 0.35
const AIRE_HUECO = 5
const MONEDA_DE_LA_PILDORA = '.lob-pildora .lob-moneda .chip-token'
const MARCA = '{nombre}'

const reducidoAhora = () => {
  try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches } catch { return false }
}

// La ventana y el hueco. Sin píldora todavía (la pantalla de salas está llegando), sin hueco.
function medir() {
  const p = document.querySelector('.lob-pildora')?.getBoundingClientRect()
  const hueco = p && p.width > 0
    ? { x: p.left - AIRE_HUECO, y: p.top - AIRE_HUECO, w: p.width + 2 * AIRE_HUECO, h: p.height + 2 * AIRE_HUECO }
    : null
  return { w: window.innerWidth, h: window.innerHeight, hueco }
}
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b)

function useGeometria() {
  const [geo, setGeo] = useState(medir)
  useLayoutEffect(() => {
    let cuadro = 0
    const paso = () => { cuadro = 0; setGeo((previa) => { const g = medir(); return igual(previa, g) ? previa : g }) }
    const pedir = () => { if (!cuadro) cuadro = requestAnimationFrame(paso) }
    pedir()
    window.addEventListener('resize', pedir)
    // La píldora cambia de ancho con la cifra y en las salas llega después: se mira el árbol.
    const obs = new MutationObserver(pedir)
    const raiz = document.getElementById('root')
    if (raiz) obs.observe(raiz, { childList: true, subtree: true, characterData: true })
    return () => {
      window.removeEventListener('resize', pedir)
      obs.disconnect()
      cancelAnimationFrame(cuadro)
    }
  }, [])
  return geo
}

/**
 * @param {object} p
 * @param {string} p.nombre       el de la cuenta, de 6 a 15 caracteres
 * @param {boolean} [p.conSala]   llegó con un enlace a una mesa: un solo botón (D-4)
 * @param {Function} p.onRegalo   la primera moneda llegó a la píldora: que cuente
 * @param {Function} p.onAprende  a la ruta de la primera vez
 * @param {Function} p.onSalir    «Ir al lobby» o «Ir a tu mesa»
 */
export default function Llegada({ nombre, conSala = false, onRegalo, onAprende, onSalir }) {
  const { play } = useSounds()
  const idBase = useId()
  const geo = useGeometria()
  const raiz = useRef(null)
  const grande = useRef(null)
  const monedas = useRef(null)
  const [tocada, setTocada] = useState(false)
  const [conBotones, setConBotones] = useState(false)
  const manos = useRef({ play, onRegalo })
  useEffect(() => { manos.current = { play, onRegalo } })

  const via = conSala ? 'sala' : 'lobby'
  const mostrada = useRef(false)

  // El lobby no precarga las fichas: se piden al abrir la capa.
  useEffect(() => { precargarSonidos(['chipsCollect']) }, [])
  useEffect(() => {
    if (mostrada.current) return
    mostrada.current = true
    medirLlegada('llegada_mostrada', via)
  }, [via])

  useEffect(() => {
    if (!tocada) return undefined
    const T = TIEMPOS_LLEGADA
    const relojes = []
    const vivas = []
    const en = (ms, fn) => relojes.push(setTimeout(fn, ms))
    const reducido = reducidoAhora()
    const lista = [...(monedas.current?.children ?? [])]
    const origen = grande.current?.getBoundingClientRect()

    if (reducido || !origen || !document.querySelector(MONEDA_DE_LA_PILDORA)) {
      manos.current.onRegalo?.()
      if (reducido) {
        const r = manos.current.play('chipsCollect')
        try { r?.sound?.volume(VOLUMEN_SUAVE, r.id) } catch { /* sin sonido */ }
      }
      en(T.botonesReducido, () => setConBotones(true))
      return () => relojes.forEach(clearTimeout)
    }

    const lado = lista[0].offsetWidth
    const cx = origen.left + origen.width / 2
    const cy = origen.top + origen.height / 2
    // La caída: cada una desde encima de la pantalla hasta su sitio, con un rebote corto.
    lista.forEach((el, i) => {
      const m = MONEDAS_LLEGADA[i]
      const x = Math.max(lado * 0.6, Math.min(window.innerWidth - lado * 0.6, cx + m.x * lado))
      const y = cy + m.y * lado
      el.style.left = `${x - lado / 2}px`
      el.style.top = `${y - lado / 2}px`
      el.style.visibility = 'visible'
      const arriba = -(y + lado * (1 + m.alto))
      vivas.push(el.animate([
        { transform: `translateY(${arriba}px)`, easing: 'cubic-bezier(0.5, 0, 0.9, 0.6)' },
        { transform: 'translateY(0)', offset: 0.7, easing: 'ease-out' },
        { transform: `translateY(${-lado * 0.35}px)`, offset: 0.85, easing: 'ease-in' },
        { transform: 'translateY(0)' },
      ], { duration: T.caida, delay: i * T.escalonCaida, fill: 'both' }))
    })
    // El vuelo (el molde de `CelebracionVideo`): el destino se mide AL EMPEZAR, porque entre
    // medias la pantalla completa pudo mover la píldora.
    lista.forEach((el, i) => en(T.vuelan + i * T.escalonVuelo, () => {
      const fin = document.querySelector(MONEDA_DE_LA_PILDORA)?.getBoundingClientRect()
      const sale = el.getBoundingClientRect()
      if (!fin) { el.style.visibility = 'hidden'; return }
      const dx = fin.left + fin.width / 2 - (sale.left + sale.width / 2)
      const dy = fin.top + fin.height / 2 - (sale.top + sale.height / 2)
      const k = fin.width / sale.width
      const arco = Math.min(60, Math.abs(dx) * 0.25 + 18)
      const vuelo = el.animate([
        { transform: 'translate(0, 0) scale(1)', opacity: 1 },
        { transform: `translate(${dx * 0.5 - arco}px, ${dy * 0.5}px) scale(${(1 + k) / 2})`, opacity: 1, offset: 0.5 },
        { transform: `translate(${dx}px, ${dy}px) scale(${k})`, opacity: 0.9 },
      ], { duration: T.vuelo, easing: 'cubic-bezier(0.4, 0, 0.6, 1)', fill: 'forwards' })
      vuelo.onfinish = () => { el.style.visibility = 'hidden' }
      vivas.push(vuelo)
    }))
    en(T.vuelan + T.vuelo, () => manos.current.onRegalo?.())
    en(T.botones, () => setConBotones(true))
    return () => { relojes.forEach(clearTimeout); vivas.forEach((a) => a.cancel()) }
  }, [tocada])

  // El foco: en la capa al abrir (en la moneda pintaría el aro sin haber tocado el teclado; el
  // primer Tab cae en ella), en el botón principal al salir los botones; no se escapa por
  // detrás del velo y vuelve a su sitio al cerrar.
  useEffect(() => {
    const previo = document.activeElement
    return () => { if (previo instanceof HTMLElement && previo.isConnected) previo.focus({ preventScroll: true }) }
  }, [])
  useEffect(() => {
    const destino = conBotones ? raiz.current?.querySelector('.lle-btn') : raiz.current
    destino?.focus({ preventScroll: true })
    const tecla = (ev) => {
      if (ev.key !== 'Tab') return
      const lista = [...(raiz.current?.querySelectorAll(conBotones ? '.lle-btn' : '.lle-grande') ?? [])]
      const i = lista.indexOf(document.activeElement)
      ev.preventDefault()
      lista[ev.shiftKey ? (i <= 0 ? lista.length - 1 : i - 1) : (i + 1) % lista.length]?.focus({ preventScroll: true })
    }
    document.addEventListener('keydown', tecla, true)
    return () => document.removeEventListener('keydown', tecla, true)
  }, [conBotones])

  // El nombre va en oro y no se parte: se separa del resto por su marca.
  const [antes, despues = ''] = t('lob.llegada.titulo', { nombre: MARCA }).split(MARCA)
  // «Aprende» contesta lo mismo que la tarjeta de la guiada, así que pone su misma marca.
  const aprender = () => { medirLlegada('llegada_aprende', via); guia.marcarOfrecida(); onAprende?.() }
  const salir = () => { medirLlegada('llegada_lobby', via); onSalir?.() }
  const tocar = () => {
    if (tocada) return
    medirLlegada('llegada_regalo', via)
    setTocada(true)
  }
  const { w, h, hueco } = geo

  return createPortal(
    <div
      ref={raiz}
      className="lle-raiz"
      role="dialog"
      tabIndex={-1}
      aria-modal="true"
      aria-label={t('lob.llegada.aria')}
      aria-describedby={`${idBase}-titulo`}
      data-accion="llegada"
      data-fase={conBotones ? 'botones' : tocada ? 'regalo' : 'espera'}
      style={{ '--lle-techo': `${hueco ? Math.round(hueco.y + hueco.h) : 0}px` }}
    >
      <svg className="lle-velo" width={w} height={h} aria-hidden="true">
        <defs>
          <mask id={`${idBase}-velo`} maskUnits="userSpaceOnUse" x="0" y="0" width={w} height={h}>
            <rect width={w} height={h} fill="white" />
            {hueco && <rect x={hueco.x} y={hueco.y} width={hueco.w} height={hueco.h} rx={hueco.h / 2} fill="black" />}
          </mask>
        </defs>
        <rect className="lle-velo-fondo" width={w} height={h} mask={`url(#${idBase}-velo)`} />
      </svg>

      <div className="lle-cuerpo">
        <div className="lle-saludo">
          <div className="lle-logo" role="img" aria-label="AJILEI"><Wordmark /></div>
          <h2 id={`${idBase}-titulo`} className="lle-titulo">{antes}<span className="lle-nombre">{nombre}{despues}</span></h2>
        </div>
        <div className="lle-regalo">
          <SoundButton
            type="button"
            className="lle-grande"
            data-accion="llegada-moneda"
            aria-disabled={tocada}
            onClick={tocar}
          >
            <span ref={grande} className="lle-grande-moneda"><ChipToken size="hero" /></span>
            <span className="lle-grande-rotulo">{t('lob.llegada.moneda')}</span>
          </SoundButton>
        </div>
        <div className="lle-botones">
          {!conSala && (
            <SoundButton type="button" className="lle-btn lle-btn--pri" data-accion="llegada-aprende" onClick={aprender}>
              {t('lob.llegada.aprende')}
            </SoundButton>
          )}
          <SoundButton type="button" className={`lle-btn ${conSala ? 'lle-btn--pri' : 'lle-btn--sec'}`}
            data-accion={conSala ? 'llegada-mesa' : 'llegada-lobby'} onClick={salir}>
            {t(conSala ? 'lob.llegada.mesa' : 'lob.llegada.lobby')}
          </SoundButton>
        </div>
        <p className="lle-frase">{t('lob.llegada.constancia')}</p>
      </div>

      <div ref={monedas} className="lle-monedas" aria-hidden="true">
        {MONEDAS_LLEGADA.map((_, i) => <span key={i} className="lle-moneda"><ChipToken size="full" /></span>)}
      </div>
    </div>,
    document.body,
  )
}
