import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import '../styles/mia.css'
import { useIdioma } from '../hooks/useIdioma'
import { useVideo } from '../hooks/useVideo'
import { sumarTextos } from '../config/textos'
import { TEXTOS_MIA_ES } from '../config/textos.mia.es'
import { CORREO_SOPORTE } from '../config/soporte'
import { bancosDe, claveBanco, LARGO_MAX, sacarIdeas } from '../lib/miaCore'
import * as canal from '../lib/miaCanal'
import { miaVisible } from '../lib/miaVisible'
import { supabase } from '../lib/supabase'
import { crearEnviarTicket, crearResponderMia } from '../lib/miaApi'
import {
  RUTAS_MIA, SALUDO_INICIAL, SALUDO_TOTAL_MS, cortarSaludo, imagenMia, quePedirMia, relojPausable, saludoAcabado, saludoListo,
} from '../lib/miaAnim'
import imgBurbuja from '../assets/mia/mia-burbuja.webp'
import imgCabecera from '../assets/mia/mia-cabecera.webp'

// ── ASI-1 · Mia: la burbuja y la ventana ────────────────────────────────────
// Rector: AJILEI_ASI-1_Fase1L_Lamina_v1.0.md §1–§2 y su Ajuste L-2
// (AJILEI_ASI-1_Fase1L_Ajuste2_v1.0.md); normativo AJILEI_ASI-1_Mia_v1.0.md §2–§4.
//
// DÓNDE VIVE (D-3): `App` la monta en `conVideo`, el marco de TODAS las pantallas con barra,
// a través de `MiaRanura` (la entrada solo lleva el cargador). Por construcción no llega a
// `table`, `partida-pvp`, `guiada`, `ruta`, `capitulo`, `sumamente`, la Portada ni el
// Bautizo. Encima de un capítulo de la Pista C (`oculta`) tampoco se pinta.
//
// QUÉ SABE: la pantalla (`screen` de `App`), el nombre de usuario y si la hoja del ⚙ está
// abierta, que lee de `body.lobby-hoja-abierta` (D-15): ninguna pantalla ni la hoja cambian.
// El estado (abierta, la conversación, las ideas usadas, dónde la dejó el jugador) vive en
// `lib/miaCanal`, en memoria; el interruptor Sí/No, en el aparato (`lib/miaVisible`).
//
// AJUSTE L-2 · la burbuja es un cuadrado redondeado con el borde tricolor a la mitad
// (variante T o R), se arrastra a cualquier sitio, se esconde con su X o lanzándola a un
// borde, y en el teléfono vertical la ventana tiene tres tamaños (completa, media, icono).
//
// AJUSTE A-2 (AJILEI_ASI-1_Fase1_Ajuste_A2_v1.0.md) · J-9: la ventana sigue montada
// mientras sale. J-10: con el teclado abierto se ciñe a la parte visible.
//
// AJUSTE A-4 (AJILEI_ASI-1_Fase1_Ajuste_A4_v1.0.md) · M-1: la ventana nace desde la burbuja
// con un rebote leve y se encoge hacia ella al cerrar (`mia.css`; aquí, el centro de la
// burbuja). M-2: el teclado estable como en un chat: enviar no lo cierra, el alto cambia de
// golpe, la conversación queda anclada abajo y, al volver a la app, el campo recupera el foco.
// M-1 bis: crece como una sola pieza ya pintada. M-1 ter (exploración): todo al extremo, con
// LOS TIEMPOS EN `mia.css` (el bloque de `.mia-capa`).
//
// AJUSTE A-5 (AJILEI_ASI-1_Fase1_Ajuste_A5_v1.0.md) · el ciclo de vida de la burbuja: nace
// una vez y se queda al cambiar de pantalla (N-4: vive una vez en el marco), con un solo
// nacimiento (N-2) y un colapso con anillo (N-6); solo se va sola al entrar a jugar (N-5).
// Tiempos (N-1; los dos primeros, desde SOP-1): nace a los 1,4 s de abrir la app, en 0,65 s; el
// colapso, 0,45 s. Ver «EL CICLO DE LA BURBUJA» abajo.
//
// AJUSTE A-6 (AJILEI_ASI-1_Fase1_Ajuste_A6_v1.0.md) · O-2: la ventana entra (7 %) y sale en
// 0,45 s, lo mismo que el colapso. O-3: al cerrarse llega hasta la burbuja, a su caja exacta
// (`--mia-fin-*`, medidas en cada cuadro mientras sale) y con sus esquinas; la burbuja aparece
// debajo cuando llega (`data-mia-cerrando`).
//
// SOP-1 (AJILEI_SOP-1_Tanda_v1.0.md §3) · bajo una respuesta de soporte, el botón que manda el
// ticket (el estado vive en el mensaje, `lib/miaCanal`). Y con el video de recompensa abierto
// (`useVideo`, desde el toque hasta el fin de la celebración) Mia no está: se quita en el acto y
// vuelve naciendo, como tras un capítulo.
//
// ANI-1 (AJILEI_ANI-1_Tanda_v1.0.md) · Mia animada en la burbuja y en la cabecera: el reposo
// (parpadeo) en bucle; el saludo, UNA vez, al acabar de nacer la burbuja y al acabar de entrar la
// ventana; con movimiento reducido, quieta. Qué imagen toca lo dice `lib/miaAnim`; aquí se pide,
// se pinta y se cronometra. Ver «LAS ANIMACIONES» abajo.
//
// ES EL TROZO `mia` (`lib/trozos`): con su hoja, sus textos, su núcleo y sus dos imágenes (los
// pósteres; las animaciones viven en `public/mia/` y se piden aparte).
sumarTextos('es', TEXTOS_MIA_ES)

// Tanda de código §4.1 · quien responde es la función `mia` del servidor (Haiku 5.5).
canal.ponerResponder(crearResponderMia(supabase))
canal.ponerSoporte(crearEnviarTicket(supabase))
// SOP-1 · el mando `?sop=` (solo en desarrollo con el bypass): cambia las de arriba por simuladas.
const sembrarSop = canal.mandoSop()

// Ajuste A-4 · M-1 bis · la imagen de la cabecera se pide y se decodifica al cargar el trozo,
// mucho antes de abrir: la ventana crece ya pintada, con Mia en su aro. Si falla, la entrada
// no la espera (el tope de `PREPARAR_MAX_MS`).
// ANI-1 · D-4 · con movimiento reducido la cabecera pinta la quieta: es la que se prepara, y
// ningún `.webp` de Mia se pide.
const REDUCIDO = '(prefers-reduced-motion: reduce)'
const suscribirReducido = (f) => {
  const m = window.matchMedia(REDUCIDO)
  m.addEventListener('change', f)
  return () => m.removeEventListener('change', f)
}
const leerReducido = () => window.matchMedia(REDUCIDO).matches
const cabeceraLista = typeof Image === 'undefined'
  ? Promise.resolve()
  : (() => {
    const img = new Image()
    img.src = leerReducido() ? RUTAS_MIA.quieta : imgCabecera
    return (img.decode ? img.decode() : new Promise((ok) => { img.onload = ok; img.onerror = ok })).catch(() => {})
  })()

// ── ANI-1 · LAS ANIMACIONES ─────────────────────────────────────────────────────────────
// D-5 · se piden la primera vez que hacen falta (al nacer la burbuja, o al abrir la ventana si
// la burbuja no nació), nunca antes; con Mia en No no llega ni este trozo. El reposo se
// decodifica antes de sustituir al póster (sin hueco ni parpadeo blanco). El saludo viaja detrás,
// sin prisa, entero (un Blob): si no llegó cuando toca, ese saludo se salta y nada espera.
// Memoria de módulo, como `yaNacio`: se pide una vez por sesión y la burbuja y la cabecera lo
// comparten (el reposo, la misma imagen: parpadean a la vez).
let anim = { reposo: false, saludo: null }
let animPedida = false
const oyentesAnim = new Set()
const suscribirAnim = (f) => { oyentesAnim.add(f); return () => oyentesAnim.delete(f) }
const leerAnim = () => anim
const ponerAnim = (cambio) => { anim = { ...anim, ...cambio }; oyentesAnim.forEach((f) => f()) }
const decodificar = (img) => (img.decode ? img.decode() : new Promise((ok, mal) => { img.onload = ok; img.onerror = mal }))
  .then(() => true, () => false)
function pedirAnim() {
  if (animPedida || typeof Image === 'undefined') return
  animPedida = true
  const img = new Image()
  img.src = RUTAS_MIA.reposo
  decodificar(img).then((ok) => { if (ok) ponerAnim({ reposo: true }) })
  fetch(RUTAS_MIA.saludo, { priority: 'low' })
    .then((r) => (r.ok ? r.blob() : null))
    .then((b) => { if (b) ponerAnim({ saludo: b }) })
    .catch(() => {})
}
// D-6 · UN SALUDO, SIEMPRE DESDE EL FOTOGRAMA 0: cada reproducción lleva su propia dirección
// (`URL.createObjectURL` del mismo Blob). Para el navegador es una imagen nueva: la decodifica de
// cero y la anima desde el principio (con la misma dirección de antes seguiría en su último
// cuadro: es de una sola vuelta). Se decodifica antes de pintarla; suena `SALUDO_TOTAL_MS` (4,1 s
// + 0,2) con un reloj que se para con la pestaña oculta, y luego vuelve el reposo y la dirección
// se suelta. Cortarlo (abrir o cerrar la ventana, esconder a Mia) se hace al pintar: quita el
// saludo y deja FUERA lo pedido antes (`corte`, `lib/miaAnim`), así que una decodificación que
// llegue tarde ya no lo vuelve a pintar (A-1). Su reloj acaba solo y no toca un saludo posterior (`n`).
let saludos = 0
function useSaludo() {
  const [estado, setEstado] = useState(SALUDO_INICIAL)
  const corte = useRef(0)
  const vivos = useRef(new Set())
  useEffect(() => { corte.current = estado.corte }, [estado.corte])
  const saludar = useCallback((blob) => {
    const url = URL.createObjectURL(blob)
    const n = ++saludos
    const pedido = corte.current
    let reloj = null
    let fuera = false
    const soltar = () => {
      if (fuera) return
      fuera = true
      reloj?.()
      vivos.current.delete(soltar)
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    }
    vivos.current.add(soltar)
    const img = new Image()
    img.src = url
    decodificar(img).then((ok) => {
      if (fuera) return
      if (!ok) { soltar(); return }
      setEstado((e) => saludoListo(e, pedido, { url, n }))
      reloj = relojPausable(SALUDO_TOTAL_MS, () => {
        setEstado((e) => saludoAcabado(e, n))
        soltar()
      })
    })
  }, [])
  const cortar = useCallback(() => setEstado(cortarSaludo), [])
  useEffect(() => {
    const v = vivos.current
    return () => { for (const f of [...v]) f() }
  }, [])
  return [estado.saludo, saludar, cortar]
}

// D-15 · la hoja del ⚙ se anuncia en el <body>; Mia solo la lee.
const suscribirHoja = (f) => {
  const o = new MutationObserver(f)
  o.observe(document.body, { attributes: true, attributeFilter: ['class'] })
  return () => o.disconnect()
}
const leerHoja = () => document.body.classList.contains('lobby-hoja-abierta')

// D-14 (S-1, variante A) · el teléfono acostado (la frontera de 600 de alto de `letra.css`).
const ACOSTADO = '(orientation: landscape) and (max-height: 599.98px)'
const suscribirAcostado = (f) => {
  const m = window.matchMedia(ACOSTADO)
  m.addEventListener('change', f)
  return () => m.removeEventListener('change', f)
}
const leerAcostado = () => window.matchMedia(ACOSTADO).matches

// D-1 · las barras de ancho completo que pueden ocupar la esquina: la del lobby, la banda
// «Tu posición» de Rankings y el botón anclado de una pantalla `.sal`. Si una cruza la
// caja de la burbuja, la burbuja sube 8 px por encima de ella; si no, se queda a 12 px.
// El aire sobre el botón anclado es 6 y no 8: en «Armar una mesa» a 360×640, con 8 la burbuja
// pisaba 1 px la tarjeta «Abierta» (medido en la lámina 1L; con 6 queda a 1 px de ella, S-3).
// La nota de la zona anclada (`.sal-caja`, p. ej. «Privada con código, o abierta a quien
// quiera» en «Jugar contra jugadores», o «Puedes salir cuando quieras…» del invitado en la
// sala de espera) cuenta por su TEXTO, no por su caja: a 390 y 360 de ancho la burbuja la
// tapaba (vara `cfg`, contraste; sonda de la lámina). La medida itera: si al subir cruza
// otra pieza, vuelve a subir.
const OBSTACULOS = [
  ['main.lobby > .lob-nav', 8], ['.sal-cuerpo.es-rnk .rnk-tu', 8],
  ['.sal-accion .sal-cta', 6], ['.sal-accion :is(.sal-caja, small, .sal-esp-espera)', 6, 'texto'],
]

const cajaDe = (el, modo) => {
  if (modo !== 'texto') return el.getBoundingClientRect()
  if (!el.textContent.trim()) return null
  const rango = document.createRange()
  rango.selectNodeContents(el)
  return rango.getBoundingClientRect()
}

// L-2 · con la hoja del ⚙ abierta, la barra y la zona anclada quedan bajo su velo: no hay
// nada que tocar ahí, así que la burbuja baja a su esquina (12 px). Con la fila «Mia» la hoja
// creció una fila y, a 360×640, su última («Eliminar cuenta») llegaba a la burbuja subida.
function medirPie(capa, hoja) {
  if (hoja) return null
  const W = window.innerWidth
  const H = window.innerHeight
  const cs = getComputedStyle(capa)
  const tam = capa.offsetWidth
  const margen = parseFloat(cs.getPropertyValue('--mia-margen')) || 12
  const izq = capa.dataset.miaLado === 'izq'
  const x0 = izq ? margen : W - margen - tam
  const x1 = x0 + tam
  const piezas = []
  for (const [sel, aire, modo] of OBSTACULOS) {
    for (const el of document.querySelectorAll(sel)) {
      if (getComputedStyle(el).visibility === 'hidden') continue
      const r = cajaDe(el, modo)
      if (r && r.width >= 1 && r.height >= 1 && r.left < x1 && r.right > x0) piezas.push([r, aire])
    }
  }
  let pie = null
  for (let vuelta = 0; vuelta < 4; vuelta++) {
    const abajo = H - (pie ?? margen)
    const arriba = abajo - tam
    let sube = pie
    for (const [r, aire] of piezas) {
      if (r.top < abajo && r.bottom > arriba) sube = Math.max(sube ?? 0, Math.round(H - r.top + aire))
    }
    if (sube === pie) break
    pie = sube
  }
  return pie
}

// ── Ajuste L-2 §3 · mover y lanzar ──────────────────────────────────────────
// Tocar sin arrastrar abre; pasados 8 px es un arrastre (§3.1). Al soltar, si el dedo iba
// a 1,6 px/ms o más (medido en los últimos 100 ms) y el arrastre pasó de 40 px, es un
// lanzamiento: sale deslizándose en esa dirección y se esconde (§3.2). Un arrastre normal
// se suelta casi parado (por debajo de 0,5 px/ms); un lanzamiento, a 2–5 px/ms.
const UMBRAL_ARRASTRE = 8
const UMBRAL_LANZAR = 1.6
const LANZAR_MIN = 40
const VENTANA_MS = 100
const SALIDA_MS = 280
// La X asoma 7 px por la derecha y nada por arriba (así no toca lo que hay justo encima,
// como «Abierta» en «Armar una mesa» a 360×640): la burbuja queda a 8 px o más de cada borde
// seguro, con la X entera a la vista.
const BORDE = 8
// §4 · la barrita: 48 px de recorrido cambian de tamaño.
const PASO_ASA = 48
// Ajuste A-2 · J-9 · la ventana sigue montada mientras sale (`mia.css`, `data-mia-saliendo`;
// Ajuste A-4, M-1: se encoge hacia la burbuja) y luego se quita. M-1 ter: LOS TIEMPOS NO VIVEN
// AQUÍ: se leen de `mia.css` (el bloque de `.mia-capa`), y la salida lleva este margen para
// no cortar la animación. Los `…_POR_DEFECTO_S`, solo si la variable no se pudiera leer
// (son los mismos valores que allí).
const SALIDA_MARGEN_MS = 20
const SALIDA_POR_DEFECTO_S = 0.45
// ANI-1 · D-2 (b) · la cabecera saluda cuando la ventana acaba de entrar (`--mia-entrada-dur`).
const ENTRADA_POR_DEFECTO_S = 0.45
const ESPERA_POR_DEFECTO_S = 1.4
const NACER_POR_DEFECTO_S = 0.65
const COLAPSO_POR_DEFECTO_S = 0.45
const segundosDe = (el, variable, porDefecto) => {
  const s = el ? parseFloat(getComputedStyle(el).getPropertyValue(variable)) : NaN
  return Number.isFinite(s) ? s : porDefecto
}
// ── Ajuste A-5 · EL CICLO DE LA BURBUJA ──────────────────────────────────────────────
// Un solo estado (`ciclo.fase`, en `data-mia-estado`): ausente → naciendo → presente →
// colapsando → ausente. La lanzada va de presente a ausente con su salida de siempre.
//   · N-2 · nace SIEMPRE por el mismo camino: al montarse con la burbuja a la vista (abrir la
//     app, volver de una partida), al volver a Sí, al acabar un capítulo encima o el video de
//     recompensa (SOP-1). La primera vez de la sesión (`primera`), tras
//     `--mia-burbuja-espera`; las demás, en el acto.
//   · N-3 · con la ventana abierta no nace: está (desde «Pregúntale a Mia», la ventana sale
//     del sitio de la burbuja y, al cerrarla, la burbuja simplemente está).
//   · N-6 · colapsa al esconderla con su X, con el ⚙ en No (si la ventana estaba abierta,
//     primero sale ella: `trasVentana`) y al entrar a jugar (`lib/miaJugar`). Un capítulo de
//     la Pista C encima, o el video, la quita sin animación (no es ninguna de las tres).
// Las fases las cierran relojes leídos de `mia.css`, no el fin de la animación: con las
// animaciones en pausa (el arnés) o la pestaña oculta, el ciclo no se queda a medias.
// Lo que tarda el colapso en ms (con la ventana abierta, más su salida).
const cuantoColapsa = (el, trasVentana) => ((trasVentana ? segundosDe(el, '--mia-salida-dur', SALIDA_POR_DEFECTO_S) : 0)
  + segundosDe(el, '--mia-colapso-dur', COLAPSO_POR_DEFECTO_S)) * 1000
const AUSENTE = { fase: 'ausente' }
const PRESENTE = { fase: 'presente' }
const nacer = (primera) => ({ fase: 'naciendo', primera })
// En la sesión (memoria de módulo): ya nació una vez. Al recargar la app, vuelve a esperar.
let yaNacio = false
// N-5 · si tras colapsar para jugar la pantalla no se fue (la entrada falló), renace.
const RENACER_MS = 1000
// M-1 bis · la entrada espera en pausa a que la cabecera esté decodificada y el contenido haya
// pintado dos cuadros; nunca más que esto (si la imagen tarda, arranca igual).
const PREPARAR_MAX_MS = 250
// Ajuste A-4 · M-2 (b) · lo que dura la marca `data-mia-suave`: el único cambio de alto que
// se anima (0,22 s en `mia.css`) es el de la barrita.
const SUAVE_MS = 300
// J-10 · el teclado del teléfono: lo que la parte visible (`visualViewport`) deja fuera por
// abajo. Por debajo de esto es la barra del navegador que se esconde, no un teclado.
const TECLADO_MIN = 80
// Ajuste A-3 · L-5 · el teclado sube animado (~0,3 s) y el aviso de `visualViewport` a veces
// llega tarde o no llega: al enfocar el campo se vuelve a medir en estos momentos.
const REVISAR_TECLADO_MS = [150, 350, 700]

function velocidad(muestras) {
  const ultima = muestras[muestras.length - 1]
  const primera = muestras.find((m) => ultima.t - m.t <= VENTANA_MS) ?? ultima
  const dt = Math.max(ultima.t - primera.t, 1)
  const vx = (ultima.x - primera.x) / dt
  const vy = (ultima.y - primera.y) / dt
  return { vx, vy, rapidez: Math.hypot(vx, vy) }
}

const esPC = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches

// M-1 y A-6 · O-3 · de la ventana `v` a la burbuja (la caja de la capa `c`): el centro de la
// burbuja desde la esquina de la ventana (`--mia-ox/--mia-oy`, origen de la entrada) y, para
// el final de la salida, el desplazamiento de centro a centro (`--mia-fin-x/-y`) y la escala
// por eje (`--mia-fin-sx/-sy`: lado de la burbuja / ancho y alto de la ventana). La caja de la
// ventana sale de su estilo calculado y de `offsetWidth/Height`, que no ven la escala animada.
function medirHaciaBurbuja(v, c) {
  const b = c.getBoundingClientRect()
  const cs = getComputedStyle(v)
  const x = b.left + b.width / 2 - (parseFloat(cs.left) || 0)
  const y = b.top + b.height / 2 - (parseFloat(cs.top) || 0)
  v.style.setProperty('--mia-ox', `${Math.round(x)}px`)
  v.style.setProperty('--mia-oy', `${Math.round(y)}px`)
  const ancho = v.offsetWidth
  const alto = v.offsetHeight
  if (!ancho || !alto) return
  v.style.setProperty('--mia-fin-x', `${(x - ancho / 2).toFixed(1)}px`)
  v.style.setProperty('--mia-fin-y', `${(y - alto / 2).toFixed(1)}px`)
  v.style.setProperty('--mia-fin-sx', (b.width / ancho).toFixed(4))
  v.style.setProperty('--mia-fin-sy', (b.height / alto).toFixed(4))
}

export default function Mia({ pantalla, nombre = '', oculta: ocultaApp = false, esperaInicial = false, registrarJugar = null }) {
  const { t } = useIdioma()
  // SOP-1 · el video manda desde aquí, sin pasar por `App`: Mia vive dentro de `MarcoVideo`.
  const conVideoAbierto = useVideo()?.ocupado ?? false
  const oculta = ocultaApp || conVideoAbierto
  const foto = useSyncExternalStore(canal.suscribir, canal.leer)
  const visible = useSyncExternalStore(miaVisible.suscribir, miaVisible.leer)
  const hoja = useSyncExternalStore(suscribirHoja, leerHoja)
  const acostado = useSyncExternalStore(suscribirAcostado, leerAcostado)
  // ANI-1 · el movimiento reducido (D-4), lo que ya llegó de las animaciones (D-5) y los dos
  // saludos, el de la burbuja y el de la cabecera (D-2, D-6).
  const reducido = useSyncExternalStore(suscribirReducido, leerReducido)
  const animada = useSyncExternalStore(suscribirAnim, leerAnim)
  const [saludoBurbuja, saludarBurbuja, cortarSaludoBurbuja] = useSaludo()
  const [saludoCab, saludarCab, cortarSaludoCab] = useSaludo()
  const capa = useRef(null)
  const seguro = useRef(null)
  const charla = useRef(null)
  const campo = useRef(null)
  const ventana = useRef(null)
  const arrastre = useRef(null)
  const sinClic = useRef(false)
  const asa = useRef(null)
  const [pie, setPie] = useState(null)
  const [sitio, setSitio] = useState(null)
  const [etiqueta, setEtiqueta] = useState(false)
  const [borrador, setBorrador] = useState('')
  // J-9 · cerrada en el canal, la ventana sigue montada mientras sale. Se ajusta al pintar
  // (no en un efecto), para que no haya un cuadro sin ventana antes de la salida.
  const [abiertaVista, setAbiertaVista] = useState(foto.abierta)
  const [cerrando, setCerrando] = useState(false)
  // M-1 bis · al abrir, la ventana se monta entera con la entrada en pausa (`data-mia-preparando`)
  // en el mismo render: no hay un cuadro con la animación corriendo sobre un contenido sin pintar.
  const [preparando, setPreparando] = useState(foto.abierta)
  if (abiertaVista !== foto.abierta) {
    setAbiertaVista(foto.abierta)
    setCerrando(!foto.abierta)
    setPreparando(foto.abierta)
    // ANI-1 · abrir o cerrar la ventana corta el saludo que sonara: la burbuja se va bajo la
    // ventana, y la cabecera vuelve a saludar en la próxima apertura, desde el principio.
    cortarSaludoBurbuja()
    cortarSaludoCab()
  }
  useEffect(() => {
    if (!preparando) return undefined
    let vivo = true
    let c1 = 0
    let c2 = 0
    const listo = () => { if (vivo) { vivo = false; setPreparando(false) } }
    const tope = setTimeout(listo, PREPARAR_MAX_MS)
    cabeceraLista.then(() => {
      if (vivo) c1 = requestAnimationFrame(() => { c2 = requestAnimationFrame(listo) })
    })
    return () => {
      vivo = false
      clearTimeout(tope)
      cancelAnimationFrame(c1)
      cancelAnimationFrame(c2)
    }
  }, [preparando])
  useEffect(() => {
    if (!cerrando) return undefined
    const ms = segundosDe(ventana.current ?? capa.current, '--mia-salida-dur', SALIDA_POR_DEFECTO_S) * 1000 + SALIDA_MARGEN_MS
    const t = setTimeout(() => setCerrando(false), ms)
    return () => clearTimeout(t)
  }, [cerrando])

  const movida = foto.posicion !== null
  const enPie = visible && !oculta
  // S-1 · con la hoja abierta en el teléfono acostado, a la izquierda. Movida, manda el
  // jugador: el lado solo dice hacia dónde sale «¿Te ayudo?».
  const lado = movida
    ? (sitio && sitio.x + 29 < window.innerWidth / 2 ? 'izq' : 'der')
    : (hoja && acostado ? 'izq' : 'der')
  const clave = claveBanco(pantalla, hoja)

  // ── A-5 · el ciclo (ver «EL CICLO DE LA BURBUJA»). Cambiar de pantalla NO lo toca (N-4): la
  // burbuja nacida sigue presente. Las transiciones se deciden al pintar (como `abiertaVista`),
  // para que no haya un cuadro con la burbuja en la fase de antes.
  const [ciclo, setCiclo] = useState(() => {
    if (!enPie) return AUSENTE
    return foto.abierta ? PRESENTE : nacer(esperaInicial && !yaNacio)
  })
  const [enPieVisto, setEnPieVisto] = useState(enPie)
  const [lanzada, setLanzada] = useState(false)
  if (enPieVisto !== enPie) {
    setEnPieVisto(enPie)
    setLanzada(false)
    // ANI-1 · Mia que se va (o vuelve) no arrastra un saludo a medias.
    cortarSaludoBurbuja()
    cortarSaludoCab()
    if (enPie) setCiclo(foto.abierta ? PRESENTE : nacer(false))
    // SOP-1 · si la ventana estaba abierta, se monta otra vez: entra como al abrirla (M-1 bis).
    if (enPie) setPreparando(foto.abierta)
    // Colapsa solo la que estaba a la vista; la lanzada ya salió, y el capítulo la quita sin más.
    else if (oculta || lanzada || ciclo.fase !== 'presente') setCiclo(AUSENTE)
    else setCiclo({ fase: 'colapsando', trasVentana: foto.abierta || cerrando })
  }
  // N-3 · con la ventana abierta, la burbuja está (sin nacer).
  if (enPie && foto.abierta && ciclo.fase !== 'presente') setCiclo(PRESENTE)
  const presente = ciclo.fase === 'presente'

  // Las fases se cierran con relojes, con los tiempos de `mia.css`.
  useEffect(() => {
    const c = capa.current
    let ms = 0
    let luego = null
    if (ciclo.fase === 'naciendo') {
      ms = ((ciclo.primera ? segundosDe(c, '--mia-burbuja-espera', ESPERA_POR_DEFECTO_S) : 0)
        + segundosDe(c, '--mia-burbuja-dur', NACER_POR_DEFECTO_S)) * 1000
      luego = () => {
        yaNacio = true
        setCiclo(PRESENTE)
        // ANI-1 · D-2 (a) · al acabar de nacer, saluda, si el saludo ya llegó; si no, se salta.
        const saludo = leerAnim().saludo
        if (saludo && !leerReducido() && !canal.leer().abierta) saludarBurbuja(saludo)
      }
    } else if (ciclo.fase === 'colapsando') {
      ms = cuantoColapsa(c, ciclo.trasVentana)
      luego = () => setCiclo(AUSENTE)
    } else if (ciclo.fase === 'ausente' && enPie) {
      ms = RENACER_MS
      luego = () => setCiclo(nacer(false))
    }
    if (!luego) return undefined
    const reloj = setTimeout(luego, ms)
    return () => clearTimeout(reloj)
  }, [ciclo, enPie, saludarBurbuja])
  // ANI-1 · D-5 · las animaciones se piden al nacer la burbuja, o al abrir la ventana si no nació
  // (desde «Pregúntale a Mia»); antes, no. Con movimiento reducido, nunca (solo la quieta).
  const pedirAhora = quePedirMia({
    visible: enPie && (ciclo.fase === 'naciendo' || foto.abierta), movimientoReducido: reducido,
  }).includes('reposo')
  useEffect(() => { if (pedirAhora) pedirAnim() }, [pedirAhora])
  // ANI-1 · D-2 (b) · la cabecera saluda cuando la ventana acaba de entrar: la entrada arranca al
  // quitarse `data-mia-preparando` y dura `--mia-entrada-dur`. Lo que llegue después no saluda:
  // si el saludo no estaba, se salta.
  useEffect(() => {
    if (!foto.abierta || preparando || !enPie) return undefined
    const ms = segundosDe(ventana.current, '--mia-entrada-dur', ENTRADA_POR_DEFECTO_S) * 1000
    return relojPausable(ms, () => {
      const saludo = leerAnim().saludo
      if (saludo && !leerReducido()) saludarCab(saludo)
    })
  }, [foto.abierta, preparando, enPie, saludarCab])
  // N-6 · el ⚙ en No con la ventana abierta: primero se cierra ella (su salida), luego colapsa.
  useEffect(() => { if (ciclo.fase === 'colapsando' && ciclo.trasVentana) canal.cerrar() }, [ciclo])

  // N-5 · entrar a jugar (`lib/miaJugar`): la burbuja a la vista colapsa (si la ventana estaba
  // abierta, primero sale ella) y `App` cambia de pantalla al acabar. Naciendo o ausente, no
  // hay nada que colapsar: se entra en el acto.
  const cicloVivo = useRef(ciclo)
  useEffect(() => { cicloVivo.current = ciclo }, [ciclo])
  useEffect(() => registrarJugar?.(() => {
    if (cicloVivo.current.fase !== 'presente') return 0
    const conVentana = canal.leer().abierta
    if (conVentana) canal.cerrar()
    setCiclo({ fase: 'colapsando', trasVentana: conVentana })
    return cuantoColapsa(capa.current, conVentana)
  }), [registrarJugar])

  const alternarIdeas = useCallback(() => {
    canal.alternarIdeas(clave, (usadas) => sacarIdeas(bancosDe(pantalla, hoja), usadas))
  }, [clave, pantalla, hoja])

  // Al irse (la mesa, la Portada), la ventana se cierra; la conversación sigue en el canal.
  useEffect(() => () => canal.cerrar(), [])
  // SOP-1 · detrás de la limpieza de arriba: en desarrollo los efectos corren dos veces.
  useEffect(() => { sembrarSop?.() }, [])

  // §2.2 · «¿Te ayudo?», una vez por sesión: sale a los 1,5 s y se va sola (4,2 s).
  // Escondida, no sale (L-2 §3.2). M-1 ter / A-5: tampoco antes de que la burbuja haya nacido;
  // los 1,5 s cuentan desde que está.
  useEffect(() => {
    if (canal.leer().etiquetaVista || !enPie || !presente) return undefined
    const a = setTimeout(() => {
      if (canal.leer().abierta || !miaVisible.leer()) return
      canal.marcarEtiqueta()
      setEtiqueta(true)
    }, 1500)
    return () => clearTimeout(a)
  }, [enPie, presente])
  useEffect(() => {
    if (!etiqueta) return undefined
    const b = setTimeout(() => setEtiqueta(false), 4300)
    return () => clearTimeout(b)
  }, [etiqueta])

  // §3.1 · el borde seguro de la pantalla, leído de `env()` por el relleno de `.mia-seguro`.
  const acotar = useCallback((x, y, tam) => {
    const s = seguro.current ? getComputedStyle(seguro.current) : null
    const px = (p) => (s ? parseFloat(s[p]) || 0 : 0)
    const W = window.innerWidth
    const H = window.innerHeight
    const xMin = px('paddingLeft') + BORDE
    const yMin = px('paddingTop') + BORDE
    const xMax = Math.max(xMin, W - px('paddingRight') - BORDE - tam)
    const yMax = Math.max(yMin, H - px('paddingBottom') - BORDE - tam)
    return { x: Math.round(Math.min(Math.max(x, xMin), xMax)), y: Math.round(Math.min(Math.max(y, yMin), yMax)) }
  }, [])

  // D-1 · el sitio: se mide al cambiar de pantalla, de hoja, de tamaño o el DOM (una
  // pantalla diferida que llega, la vitrina que se abre). Un solo cuadro por tanda.
  // L-2 · movida por el jugador, no se mide nada: su sitio (en fracciones) se pasa a px y se
  // acota dentro de la pantalla; al girar o cambiar el tamaño se recoloca dentro.
  const posicion = foto.posicion
  useLayoutEffect(() => {
    if (!enPie) return undefined
    let cuadro = 0
    const medir = () => {
      cuadro = 0
      const c = capa.current
      if (!c) return
      if (posicion) {
        const tam = c.offsetWidth
        const { x, y } = acotar(posicion.fx * window.innerWidth - tam / 2, posicion.fy * window.innerHeight - tam / 2, tam)
        setSitio((s) => (s && s.x === x && s.y === y ? s : { x, y }))
      } else setPie(medirPie(c, leerHoja()))
    }
    const pedir = () => { if (!cuadro) cuadro = requestAnimationFrame(medir) }
    pedir()
    window.addEventListener('resize', pedir)
    const raiz = document.getElementById('root') ?? document.body
    const o = new MutationObserver(pedir)
    if (!posicion) o.observe(raiz, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] })
    return () => {
      cancelAnimationFrame(cuadro)
      window.removeEventListener('resize', pedir)
      o.disconnect()
    }
  }, [pantalla, hoja, lado, enPie, posicion, acotar])

  // Al abrir: en la PC el cursor late en el campo; en el teléfono no (el teclado taparía
  // las ideas), el foco va a la ventana. Escape cierra.
  useEffect(() => {
    if (!foto.abierta || !enPie) return undefined
    if (esPC()) campo.current?.focus()
    else ventana.current?.focus()
    const alPulsar = (e) => { if (e.key === 'Escape') canal.cerrar() }
    document.addEventListener('keydown', alPulsar)
    return () => document.removeEventListener('keydown', alPulsar)
  }, [foto.abierta, enPie])

  // J-10 · con el teclado abierto, la ventana se ciñe a la parte visible de la pantalla: su
  // pie sube hasta el borde de arriba del teclado y su alto no pasa de lo que se ve, así el
  // campo queda siempre a la vista; la conversación baja al último mensaje. Lo que mide va en
  // variables de la ventana (`mia.css`, `data-mia-teclado`). Con la pantalla ampliada con
  // dos dedos (`scale` > 1) no se toca nada: eso no es un teclado.
  // Ajuste A-3 · L-5 · esto es ya el RESPALDO: con `interactive-widget=resizes-content`
  // (`index.html`), Chrome y Firefox en Android encogen la vista entera con el teclado, el
  // `100dvh` de `mia.css` lo sigue solo y aquí `abajo` da ~0 (no se marca nada). Queda para
  // iOS, que no lee esa palabra. Además de los avisos de `visualViewport` (y del `resize` de
  // la ventana), se mide al enfocar o soltar el campo, y otra vez mientras sube el teclado
  // (`REVISAR_TECLADO_MS`): el aviso a veces llegaba tarde y el campo quedaba tapado.
  const revisarTeclado = useRef(null)
  useEffect(() => {
    const vv = window.visualViewport
    const v = ventana.current
    if (!foto.abierta || !enPie || !vv || !v) return undefined
    let cuadro = 0
    let relojes = []
    const ajustar = () => {
      cuadro = 0
      const abajo = Math.round(window.innerHeight - vv.offsetTop - vv.height)
      if (vv.scale > 1.01 || abajo < TECLADO_MIN) {
        if ('miaTeclado' in v.dataset) delete v.dataset.miaTeclado
      } else {
        v.style.setProperty('--mia-teclado', `${abajo}px`)
        v.style.setProperty('--mia-visible', `${Math.round(vv.height)}px`)
        v.style.setProperty('--mia-arriba', `${Math.round(vv.offsetTop)}px`)
        v.dataset.miaTeclado = ''
      }
      // Con el campo enfocado (por cualquiera de los dos caminos), la conversación al final.
      const c = charla.current
      if (c && document.activeElement === campo.current) c.scrollTop = c.scrollHeight
    }
    const pedir = () => { if (!cuadro) cuadro = requestAnimationFrame(ajustar) }
    revisarTeclado.current = () => {
      relojes.forEach(clearTimeout)
      pedir()
      relojes = REVISAR_TECLADO_MS.map((ms) => setTimeout(pedir, ms))
    }
    pedir()
    vv.addEventListener('resize', pedir)
    vv.addEventListener('scroll', pedir)
    window.addEventListener('resize', pedir)
    return () => {
      cancelAnimationFrame(cuadro)
      relojes.forEach(clearTimeout)
      revisarTeclado.current = null
      vv.removeEventListener('resize', pedir)
      vv.removeEventListener('scroll', pedir)
      window.removeEventListener('resize', pedir)
    }
  }, [foto.abierta, enPie])

  // Ajuste A-4 · M-1 · la ventana nace desde la burbuja y se encoge hacia ella: el centro de
  // la burbuja (la capa), medido desde la esquina de arriba a la izquierda de la ventana, va
  // en `--mia-ox`/`--mia-oy` (`transform-origin` en `mia.css`). Se mide antes de pintar, al
  // abrir y al empezar la salida (la ventana pudo cambiar de alto o de sitio entretanto), y
  // otra vez si la burbuja se recoloca mientras entra. La caja de la ventana se lee de su
  // estilo calculado (`left`/`top` en px) y de `offsetWidth`/`offsetHeight`, que no ven la
  // escala de la animación.
  // A-6 · O-3 · y el final de la salida: la caja exacta de la burbuja, como desplazamiento del
  // centro de la ventana al de la burbuja (`--mia-fin-x`/`--mia-fin-y`) y escala por eje
  // (`--mia-fin-sx`/`--mia-fin-sy`), que `mia-encoge` usa desde el centro de la ventana.
  // `enPie`: tras un capítulo o el video la ventana es otra, sin medir, y crecería desde su esquina.
  useLayoutEffect(() => {
    if (ventana.current && capa.current) medirHaciaBurbuja(ventana.current, capa.current)
  }, [foto.abierta, cerrando, pie, sitio, enPie])
  // A-6 · O-3 · mientras sale, la caja de la burbuja se vuelve a medir en cada cuadro: al cerrar
  // con el teclado abierto, el teclado se va a la vez (el campo queda `inert`), la vista crece y
  // la ventana y la burbuja cambian de sitio a media salida. Los fotogramas leen las variables
  // al vuelo, así que la ventana sigue yendo a donde está la burbuja.
  useEffect(() => {
    if (!cerrando) return undefined
    let cuadro = 0
    const paso = () => {
      if (ventana.current && capa.current) medirHaciaBurbuja(ventana.current, capa.current)
      cuadro = requestAnimationFrame(paso)
    }
    cuadro = requestAnimationFrame(paso)
    return () => cancelAnimationFrame(cuadro)
  }, [cerrando])

  // M-2 (c) · la conversación anclada abajo: si estaba al final cuando la lista cambia de alto
  // (el teclado entra o sale y la ventana cambia de alto de golpe), vuelve al final en el
  // mismo cuadro (el aviso de `ResizeObserver` llega antes de pintar). Si el jugador había
  // subido a leer, no se le mueve. La cabecera y las ideas no cambian con el teclado.
  // SOP-1 · mientras la barrita anima el alto (`data-mia-suave`) el desplazamiento es nuestro, no
  // del jugador, y llega con la lista ya más corta: no se lee, o el ancla se soltaba a medias.
  useEffect(() => {
    const c = charla.current
    if (!foto.abierta || !c || typeof ResizeObserver === 'undefined') return undefined
    let alFinal = true
    const alDesplazar = () => {
      if (ventana.current && 'miaSuave' in ventana.current.dataset) return
      alFinal = c.scrollHeight - c.scrollTop - c.clientHeight < 8
    }
    const o = new ResizeObserver(() => { if (alFinal) c.scrollTop = c.scrollHeight })
    c.addEventListener('scroll', alDesplazar, { passive: true })
    o.observe(c)
    return () => {
      o.disconnect()
      c.removeEventListener('scroll', alDesplazar)
    }
    // `enPie`: la ventana se desmonta y vuelve (Mia oculta o escondida) sin que cambie `abierta`.
  }, [foto.abierta, enPie])

  // M-2 (d) · al volver a la app con la ventana abierta, si el campo tenía el foco al salir,
  // se le devuelve (mejor esfuerzo: el navegador puede no abrir el teclado sin un toque). Si
  // a la vuelta el campo sigue siendo el elemento activo (con el teclado ya cerrado), `focus()`
  // no haría nada: se suelta y se vuelve a enfocar.
  useEffect(() => {
    if (!foto.abierta || !enPie) return undefined
    let volver = false
    const alCambiar = () => {
      const f = campo.current
      if (document.visibilityState === 'hidden') { volver = !!f && document.activeElement === f; return }
      if (volver && f) {
        if (document.activeElement === f) f.blur()
        f.focus({ preventScroll: true })
      }
      volver = false
    }
    document.addEventListener('visibilitychange', alCambiar)
    return () => document.removeEventListener('visibilitychange', alCambiar)
  }, [foto.abierta, enPie])

  // M-2 (b) · el cambio de tamaño con la barrita es el único que se anima.
  const suave = useRef(0)
  useEffect(() => () => clearTimeout(suave.current), [])
  const suavizar = () => {
    const v = ventana.current
    if (!v) return
    v.dataset.miaSuave = ''
    clearTimeout(suave.current)
    suave.current = setTimeout(() => { if (ventana.current) delete ventana.current.dataset.miaSuave }, SUAVE_MS)
  }

  // La conversación baja sola al último mensaje. SOP-1 · cuenta cuántos hay, no el estado de su
  // bloque de soporte: tocar el de una respuesta de más arriba no mueve la conversación. Y
  // `enPie`: tras un capítulo o el video, la lista se monta de nuevo y nacería arriba.
  useLayoutEffect(() => {
    const c = charla.current
    if (c) c.scrollTop = c.scrollHeight
  }, [foto.mensajes.length, foto.escribiendo, foto.abierta, foto.tamano, enPie])

  // ── §3.1–§3.2 · arrastrar, soltar, lanzar ──
  const alApretar = (e) => {
    sinClic.current = false
    if (e.button !== 0 || foto.abierta) return
    const r = capa.current.getBoundingClientRect()
    arrastre.current = {
      id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top,
      movio: false, muestras: [{ t: e.timeStamp, x: e.clientX, y: e.clientY }],
    }
    // Desde el primer momento: con el ratón, un primer movimiento rápido ya sale de la
    // burbuja y, sin captura, ese evento iría a lo de debajo (el dedo se captura solo).
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }
  const alMover = (e) => {
    const a = arrastre.current
    if (!a || a.id !== e.pointerId) return
    const c = capa.current
    if (!a.movio) {
      if (Math.hypot(e.clientX - a.x0, e.clientY - a.y0) < UMBRAL_ARRASTRE) return
      a.movio = true
      setEtiqueta(false)
      c.dataset.miaArrastre = ''
    }
    const { x, y } = acotar(e.clientX - a.dx, e.clientY - a.dy, c.offsetWidth)
    Object.assign(c.style, { left: `${x}px`, top: `${y}px`, right: 'auto', bottom: 'auto' })
    a.muestras.push({ t: e.timeStamp, x: e.clientX, y: e.clientY })
    while (a.muestras.length > 2 && e.timeStamp - a.muestras[0].t > VENTANA_MS * 2) a.muestras.shift()
  }
  const alSoltar = (e) => {
    const a = arrastre.current
    arrastre.current = null
    if (!a || a.id !== e.pointerId || !a.movio) return
    sinClic.current = true
    const c = capa.current
    delete c.dataset.miaArrastre
    if (e.type === 'pointerup') a.muestras.push({ t: e.timeStamp, x: e.clientX, y: e.clientY })
    const v = velocidad(a.muestras)
    const recorrido = Math.hypot(e.clientX - a.x0, e.clientY - a.y0)
    if (e.type === 'pointerup' && v.rapidez >= UMBRAL_LANZAR && recorrido >= LANZAR_MIN) {
      // Sale deslizándose en la dirección del dedo, más allá del borde, y se esconde.
      const d = Math.hypot(window.innerWidth, window.innerHeight)
      c.dataset.miaLanzada = ''
      c.style.transform = `translate(${Math.round((v.vx / v.rapidez) * d)}px, ${Math.round((v.vy / v.rapidez) * d)}px)`
      // A-5 · N-6 · la lanzada conserva su salida: al esconderse no colapsa.
      setLanzada(true)
      setTimeout(() => canal.ocultar('lanzar'), SALIDA_MS)
      return
    }
    const r = c.getBoundingClientRect()
    canal.ponerPosicion({ fx: (r.left + r.width / 2) / window.innerWidth, fy: (r.top + r.height / 2) / window.innerHeight })
  }

  // ── §4 · la barrita de la ventana (teléfono vertical) ──
  const asaApretar = (e) => {
    if (e.button !== 0) return
    sinClic.current = false
    asa.current = { id: e.pointerId, y0: e.clientY, dy: 0 }
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }
  const asaMover = (e) => {
    const a = asa.current
    if (!a || a.id !== e.pointerId) return
    a.dy = e.clientY - a.y0
    if (Math.abs(a.dy) >= UMBRAL_ARRASTRE && ventana.current) {
      ventana.current.style.transform = `translateY(${Math.max(a.dy, -24)}px)`
      ventana.current.dataset.miaAsa = ''
    }
  }
  const asaSoltar = (e) => {
    const a = asa.current
    asa.current = null
    if (!a || a.id !== e.pointerId) return
    if (ventana.current) { ventana.current.style.transform = ''; delete ventana.current.dataset.miaAsa }
    if (Math.abs(a.dy) < UMBRAL_ARRASTRE) return
    sinClic.current = true
    suavizar()
    const actual = canal.leer().tamano
    if (a.dy >= PASO_ASA) canal.ponerTamano(actual === 'completa' ? 'media' : 'icono')
    else if (a.dy <= -PASO_ASA && actual === 'media') canal.ponerTamano('completa')
  }
  // Tocar la barrita (o Intro/Espacio en ella) alterna completa ⇄ media.
  const asaClic = () => {
    if (sinClic.current) { sinClic.current = false; return }
    suavizar()
    canal.ponerTamano(canal.leer().tamano === 'completa' ? 'media' : 'completa')
  }

  if (oculta) return null

  const textoDe = (m) => {
    if (m.fijo) return t(`mia.fijo.${m.fijo}`, { correo: CORREO_SOPORTE })
    if (m.saludo) return `${t(m.saludo, { nombre })} ${m.texto}`
    return m.texto
  }
  const enviar = (e) => {
    e?.preventDefault()
    if (!borrador.trim() || foto.escribiendo) return
    canal.enviar(borrador, pantalla)
    setBorrador('')
  }
  const abrir = () => {
    if (sinClic.current) { sinClic.current = false; return }
    setEtiqueta(false); canal.marcarEtiqueta(); canal.abrir(pantalla)
  }

  // §3.2 · el aviso, cada vez que se esconde: una capa flotante que no mueve nada.
  const aviso = foto.aviso > foto.avisoVisto && (
    <p key={foto.aviso} className="mia-aviso" role="status" data-accion="mia-aviso"
      onAnimationEnd={() => canal.avisoVisto(foto.aviso)}>
      {t('mia.aviso.oculta')}
    </p>
  )

  // A-5 · sin burbuja (escondida, o ya colapsada) solo queda el aviso; colapsando, la capa sigue.
  if (ciclo.fase === 'ausente') return aviso || null

  const estilo = movida
    ? (sitio ? { left: `${sitio.x}px`, top: `${sitio.y}px`, right: 'auto', bottom: 'auto' } : undefined)
    : (pie === null ? undefined : { '--mia-pie': `${pie}px` })

  // ANI-1 · qué pinta cada imagen (`lib/miaAnim`). El mismo elemento y las mismas clases: la
  // caja de la burbuja, del aro y de la cabecera no cambia (Δ = 0). `data-mia-anim` dice cuál.
  const cargado = { reposo: animada.reposo, saludo: !!animada.saludo }
  const claveB = imagenMia({
    nacida: ciclo.fase !== 'naciendo', saludando: !!saludoBurbuja && !foto.abierta, movimientoReducido: reducido, cargado,
  })
  const claveC = imagenMia({ saludando: !!saludoCab, movimientoReducido: reducido, cargado })
  const fuente = (clave, poster, saludo) => (clave === 'saludo' ? saludo.url : clave === 'poster' ? poster : RUTAS_MIA[clave])

  return (
    <>
      {aviso}
      <div
        ref={capa}
        className="mia-capa"
        data-mia-lado={lado}
        data-mia-abierta={foto.abierta ? '' : undefined}
        data-mia-cerrando={cerrando && !foto.abierta ? '' : undefined}
        data-mia-banco={clave}
        data-mia-borde={foto.borde}
        data-mia-movida={movida ? '' : undefined}
        data-mia-estado={ciclo.fase}
        data-mia-primera={ciclo.fase === 'naciendo' && ciclo.primera ? '' : undefined}
        data-mia-tras-ventana={ciclo.fase === 'colapsando' && ciclo.trasVentana ? '' : undefined}
        style={estilo}
      >
        <span ref={seguro} className="mia-seguro" aria-hidden="true" />
        <button type="button" className="mia-burbuja" data-accion="mia" aria-label={t('mia.burbuja.aria')}
          aria-describedby="mia-mover" aria-expanded={foto.abierta} onClick={abrir}
          onPointerDown={alApretar} onPointerMove={alMover} onPointerUp={alSoltar} onPointerCancel={alSoltar}>
          <span className="mia-brillo" aria-hidden="true" />
          <span className="mia-cara" aria-hidden="true">
            <img src={fuente(claveB, imgBurbuja, saludoBurbuja)} alt="" draggable="false" data-mia-anim={claveB} />
          </span>
        </button>
        <span id="mia-mover" hidden>{t('mia.burbuja.mover')}</span>
        <button type="button" className="mia-quitar" data-accion="mia-ocultar" aria-label={t('mia.ocultar')} onClick={() => canal.ocultar('x')}>
          <span aria-hidden="true">
            <svg viewBox="0 0 12 12"><path d="M3 3l6 6M9 3L3 9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          </span>
        </button>
        {etiqueta && presente && !foto.abierta && <span className="mia-etiqueta" aria-hidden="true">{t('mia.etiqueta')}</span>}

        {(foto.abierta || cerrando) && (
          <section ref={ventana} className="mia-ventana" role="dialog" aria-labelledby="mia-titulo" tabIndex={-1}
            data-accion="mia-ventana" data-mia-tamano={foto.tamano}
            data-mia-saliendo={foto.abierta ? undefined : ''} inert={!foto.abierta}
            data-mia-preparando={foto.abierta && preparando ? '' : undefined}>
            <button type="button" className="mia-asa" data-accion="mia-asa" aria-label={t('mia.asa')}
              onPointerDown={asaApretar} onPointerMove={asaMover} onPointerUp={asaSoltar} onPointerCancel={asaSoltar}
              onClick={asaClic}>
              <span aria-hidden="true" />
            </button>
            <header className="mia-cab">
              <span className="mia-aro-cab" aria-hidden="true">
                <span className="mia-cara">
                  <img src={fuente(claveC, imgCabecera, saludoCab)} alt="" draggable="false" decoding="sync" data-mia-anim={claveC} />
                </span>
              </span>
              <div className="mia-cab-txt">
                <h2 id="mia-titulo" className="mia-titulo">{t('mia.titulo')}</h2>
                <button type="button" className="mia-ideas-btn" data-accion="mia-ideas"
                  aria-expanded={foto.ideasAbiertas} aria-controls="mia-ideas" onClick={alternarIdeas}>
                  {t('mia.ideas')} <span className="mia-flecha" aria-hidden="true">▾</span>
                </button>
              </div>
              <button type="button" className="mia-x" data-accion="mia-cerrar" aria-label={t('mia.cerrar')} onClick={canal.cerrar}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
              </button>
            </header>

            {foto.ideasAbiertas && (
              <ul id="mia-ideas" className="mia-ideas">
                {foto.ideas.map((id) => (
                  <li key={id}>
                    <button type="button" className="mia-idea" data-idea={id} onClick={() => canal.enviarIdea(id, t(`mia.idea.${id}`), pantalla)}>
                      {t(`mia.idea.${id}`)}
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div ref={charla} className="mia-charla" role="log" aria-live="polite">
              {foto.mensajes.map((m, i) => (
                <Fragment key={i}>
                  <p className={`mia-msj mia-msj--${m.de}${m.fijo ? ' mia-msj--fijo' : ''}`} data-fijo={m.fijo}>{textoDe(m)}</p>
                  {/* SOP-1 · los cuatro estados comparten la celda y el que no toca queda en
                      `visibility: hidden`: el alto no cambia (O1). */}
                  {m.soporte && (
                    <div className="mia-sop" data-mia-soporte={m.soporte}>
                      <div className="mia-sop-estados">
                        <button type="button" className="mia-sop-btn" data-estado="boton" data-accion="mia-soporte"
                          onPointerDown={(e) => e.preventDefault()} onClick={() => canal.enviarSoporte(i)}>
                          {t('mia.sop.boton')}
                        </button>
                        <span className="mia-sop-txt" data-estado="enviando">{t('mia.sop.enviando')}</span>
                        <span className="mia-sop-txt" data-estado="listo">{t('mia.sop.listo')}</span>
                        <span className="mia-sop-txt" data-estado="error">{t('mia.sop.error', { correo: CORREO_SOPORTE })}</span>
                      </div>
                      <p className="mia-sop-priv">{t('mia.sop.privacidad')}</p>
                    </div>
                  )}
                </Fragment>
              ))}
              {foto.escribiendo && (
                <p className="mia-msj mia-msj--mia mia-puntitos" role="status" aria-label={t('mia.escribiendo')}>
                  <span /><span /><span />
                </p>
              )}
            </div>

            <form className="mia-campo" onSubmit={enviar}>
              <textarea
                ref={campo}
                className="mia-texto"
                rows={1}
                maxLength={LARGO_MAX}
                placeholder={t('mia.campo')}
                aria-label={t('mia.campo')}
                value={borrador}
                onChange={(e) => setBorrador(e.target.value)}
                // §4 · al tocar el campo, la ventana pasa sola a completa (el teclado), y la
                // conversación baja al final (J-10; al abrirse el teclado vuelve a bajar).
                // L-5 · y se vuelve a medir el teclado mientras sube (o baja, al soltarlo).
                onFocus={() => {
                  canal.ponerTamano('completa')
                  const c = charla.current
                  if (c) c.scrollTop = c.scrollHeight
                  revisarTeclado.current?.()
                }}
                onBlur={() => revisarTeclado.current?.()}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) enviar(e) }}
              />
              {/* M-2 (a) · enviar no cierra el teclado: el botón no se lleva el foco (sin
                  `pointerdown` no hay cambio de foco) y el campo se vacía sin soltarlo. Apagado
                  va con `aria-disabled` y no con `disabled`: un botón deshabilitado puede no
                  recibir el `pointerdown`, y el toque soltaría el campo (y el teclado) mientras
                  Mia escribe. `enviar` ya no hace nada con el campo vacío o con Mia escribiendo. */}
              <button type="submit" className="mia-enviar" data-accion="mia-enviar" aria-label={t('mia.enviar')}
                onPointerDown={(e) => e.preventDefault()}
                aria-disabled={!borrador.trim() || foto.escribiendo}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12l16-8-6 16-2.5-6.5z" fill="currentColor" /></svg>
              </button>
            </form>
          </section>
        )}
      </div>
    </>
  )
}
