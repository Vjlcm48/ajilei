import { useEffect, useState } from 'react'
import '../styles/tiendaEscaparate.css'
import ChipToken from '../components/ChipToken'
import Corona from '../components/Corona'
import PlayingCard from '../components/PlayingCard'
import Avatar from '../components/Avatar'
import { IconoPlay } from '../components/IconosVideo'
import { useIdioma } from '../hooks/useIdioma'
import { useSounds } from '../hooks/useSounds'
import { useVideo } from '../hooks/useVideo'
import { estaComprado } from '../hooks/tapetesCore'
import { vistaReverso, vistaAvatar, filasAvatares, alcanzaDe } from '../hooks/tiendaCore'
import { paraPintar } from '../hooks/avataresCore'
import { TAPETES, montoTexto } from '../config/tapetes'
import { REVERSOS, normalizarTonoReverso } from '../config/reversos'
import { PRECIO_ESTATICO, articuloDe } from '../config/avatares'
import { PACKS, usdTexto } from '../config/packs'
import { PLANES_PREMIUM } from '../config/premiumPlanes'

// ── TIE-2 · El escaparate de la tienda (los cinco estantes) ─────────────────
// Rector: AJILEI_TIE-2_Fase1_Codigo_v1.0.md §0.1, con lo sellado en las láminas 1L (Tapetes),
// 1L-b (Reversos y Avatares), 1L-c (Monedas y Premium) y sus ajustes (L-1…L-3, Lb-1, Lc-1).
//
// SOLO ESTÉTICA. Tocar una tarjeta (o su precio) abre la vitrina de hoy de ese artículo
// (`onAbrir`, la de `Tienda.jsx`); «Usar» usa (`onUsar`). Monedas y Premium no compran: su
// precio en dólares y su tarjeta dan el aviso «Pronto» de hoy. El video es el de hoy
// (`useVideo`, el contexto de `MarcoVideo`).
//
// EL ESTÁNDAR ES UNO SOLO PARA LOS CINCO: la barra 3 + 2, la estrella a todo el ancho (borde
// N2, halo, cinta) y la cuadrícula (borde N1) con la misma tarjeta, la misma acción y la
// misma pastilla discreta. Cada estante solo pone su pieza: la mesa, el abanico, la cara, el
// montón de monedas o la medalla con la corona.
//
// LOS IDS SON CONTRATO (los del arnés): `tie-estante-<id>` en la barra; `tie-art` (abrir),
// `tie-precio`, `tie-usar` y `tie-enuso` en cada tarjeta, con `data-tap` / `data-rev` /
// `data-ava` / `data-pack` / `data-meses`; `tie-pronto` en el precio en dólares;
// `video-pedir` y `video-quedan` en la tarjeta de videos; y el estante, con el `data-accion`
// de su lista de antes (`tie-lista`, `tie-lista-reversos`, `tie-lista-avatares`,
// `tie-monedas`, `tie-premium`).

// La barra, 3 + 2 (el orden de la lámina; `tiendaCore.ESTANTES` sigue siendo la lista).
const FILAS = [['monedas', 'premium', 'avatares'], ['tapetes', 'reversos']]
// Tapetes: por precio, de mayor a menor (el catálogo, al revés). Reversos: por precio, el
// Oficial (gratis) al final. Avatares: la estrella es Carmen animada.
const ORDEN_TAP = ['tricolor', 'vinotinto', 'azul', 'grafito', 'verde']
const ORDEN_REV = ['tricolor', 'azul', 'negro', 'verde', 'oficial']
const CARMEN = 'f01'

export function BarraEstantes({ activo, onElegir }) {
  const { t } = useIdioma()
  return (
    <div className="tie-estantes" role="group" aria-label={t('lob.nav.tienda')}>
      {FILAS.flat().map((id) => (
        <button
          key={id}
          type="button"
          className={`tie-estante${id === 'premium' ? ' es-premium' : ''}`}
          data-accion={`tie-estante-${id}`}
          aria-pressed={activo === id}
          onClick={() => onElegir(id)}
        >
          {id === 'premium' && <Corona className="tie-estante-corona" />}
          <span>{t(`tie.estante.${id}`)}</span>
        </button>
      ))}
    </div>
  )
}

/**
 * La mesa ovalada en miniatura, en el tono «Medio». FIEL POR CONSTRUCCIÓN: dentro del aro
 * dorado van las MISMAS dos capas que la vitrina (`.vit-fondo` con la luz de luz.css y
 * `.vit-mesa` encima, con sus tokens y, en el Tricolor, sus bandas). La hoja de estilo solo
 * cambia la geometría de esas dos capas; ningún color.
 */
function MesaMini({ id, brillo = false }) {
  return (
    <span className={`vit tie-mini${brillo ? ' con-brillo' : ''}`} data-tapete={id === 'verde' ? undefined : id} aria-hidden="true">
      <span className="tie-mini-ovalo">
        <span className="vit-fondo"><span className="vit-mesa" /></span>
      </span>
    </span>
  )
}

/**
 * El abanico: tres cartas boca abajo con el reverso REAL. Cada carta es la `PlayingCard` de
 * la mesa (`faceDown`, `reverso`, `reversoTono`, en el tono «Medio» donde hay tonos).
 */
function Abanico({ id, brillo = false }) {
  const tono = normalizarTonoReverso(id, 'actual') ?? undefined
  return (
    <span className={`tie-abanico${brillo ? ' con-brillo' : ''}`} data-rev={id} aria-hidden="true">
      <PlayingCard faceDown reverso={id} reversoTono={tono} />
      <PlayingCard faceDown reverso={id} reversoTono={tono} />
      <PlayingCard faceDown reverso={id} reversoTono={tono} />
    </span>
  )
}

/** La cara de la cuadrícula: el disco de la fila de antes (`.tie-ava-mini`) a ~3×, con `Avatar`. */
function Cara({ pinta }) {
  return <span className="tie-ava-mini tie-cara" aria-hidden="true"><Avatar avatar={pinta} /></span>
}

/**
 * Carmen animada en la estrella: el disco de la vitrina (`.tie-ava-grande`) con el animado de
 * 256, a 102 px (D-9). Si el animado no carga, `Avatar` cae al estático y éste llena la escena.
 */
function EstrellaCarmen({ pinta }) {
  const [caido, setCaido] = useState(false)
  return (
    <span className="tie-ava-escena" data-anim={caido ? 'caido' : '102'} aria-hidden="true">
      <span className="tie-ava-grande tie-ava-disco">
        <Avatar avatar={pinta} eager onCaida={() => setCaido(true)} />
      </span>
    </span>
  )
}

// Monedas: el montón crece con el pack (filas de arriba abajo, por el puesto del pack en el
// catálogo ordenado por HC: 3, 5, 6 y 10 monedas). Cada moneda es la `ChipToken` de la barra
// de saldo, en su caja redonda: ahí la recorta el reflejo.
const PILAS = [[1, 2], [2, 3], [1, 2, 3], [1, 2, 3, 4]]
const PASO = 0.72 // el avance de una moneda a la siguiente, en diámetros (tiendaEscaparate.css)

function Pila({ filas, brillo = false }) {
  const ancho = Math.max(...filas)
  return (
    <span className={`tie-pila${brillo ? ' con-brillo' : ''}`} data-monedas={filas.reduce((a, b) => a + b, 0)} aria-hidden="true">
      <span className="tie-pila-monton">
        {filas.map((n, i) => (
          <span key={i} className="tie-pila-fila">
            {Array.from({ length: n }, (_, j) => (
              // La luz pasa de izquierda a derecha: cada moneda se enciende por su posición.
              <span key={j} className="tie-moneda" style={{ '--tie-d': `${(((ancho - n) * PASO) / 2 + j * PASO) * 0.12}s` }}>
                <ChipToken size="full" />
              </span>
            ))}
          </span>
        ))}
      </span>
    </span>
  )
}

// Premium: la corona en su medalla (aro dorado, como el óvalo de la mesa).
function Medalla({ brillo = false }) {
  return (
    <span className={`tie-pre-escena${brillo ? ' con-brillo' : ''}`} aria-hidden="true">
      <span className="tie-medalla"><Corona className="tie-medalla-corona" /></span>
    </span>
  )
}

// La pastilla discreta con el precio en dólares y, en el sitio de «Te faltan», «Pronto».
// Tocarla da el aviso de hoy (`lob.toast.pronto`): nada se compra.
function AccionPronto({ usd, onPronto }) {
  const { t } = useIdioma()
  return (
    <span className="tie-accion">
      <button type="button" className="tie-boton-precio tie-usd" data-accion="tie-pronto" onClick={onPronto}>{usdTexto(usd)}</button>
      <small className="tie-falta is-on tie-pronto-nota">{t('lob.toast.pronto')}</small>
    </span>
  )
}

// La acción de la tarjeta, siempre en la misma caja; la línea «Te faltan» tiene su sitio
// siempre (O1) y solo se ve si el saldo no alcanza y no está tapado.
function Accion({ precio, estado, falta, onAbrir, onUsar, ocupado }) {
  const { t } = useIdioma()
  return (
    <span className="tie-accion">
      {estado === 'en_uso' && <span className="tie-enuso-marca" data-accion="tie-enuso"><span className="tie-check">✓</span> {t('tie.en_uso')}</span>}
      {estado === 'usar' && (
        <button type="button" className="tie-usar" data-accion="tie-usar" disabled={ocupado} onClick={onUsar}>{t('tie.usar')}</button>
      )}
      {estado === 'precio' && (
        <button type="button" className="tie-boton-precio" data-accion="tie-precio" onClick={onAbrir}>
          <ChipToken size="icon" />{montoTexto(precio)}
        </button>
      )}
      <small className={`tie-falta${falta > 0 ? ' is-on' : ''}`} data-accion="tie-falta">
        {falta > 0 ? t('tie.te_faltan', { n: montoTexto(falta) }) : ' '}
      </small>
    </span>
  )
}

// «Te faltan»: solo con precio, saldo conocido y sin el ojito.
const faltaDe = (estado, precio, saldo, oculto) => (estado === 'precio' && !oculto && typeof saldo === 'number' && saldo < precio ? precio - saldo : 0)
// El `cta` de `tiendaCore` (vistaReverso / vistaAvatar), en los tres estados de la tarjeta.
const estadoDeCta = (cta) => (cta === 'en_uso' ? 'en_uso' : cta === 'usar' ? 'usar' : 'precio')

/**
 * El estante con estrella, uno para los cinco. `estrella` y cada pieza de `resto`:
 * `{ id, clase?, attr, pieza, nombre, desc?, cinta?, precio, estado, abrir, usar, accion?, tenue? }`.
 * `accion` sustituye a la de precio en HC (Monedas y Premium); `tenue`, la tarjeta atenuada de
 * «Eres Premium»; `centrada`, pocas tarjetas del ancho de una columna y centradas; `antes` y
 * `despues`, lo que va encima y debajo, en la misma columna.
 */
function EstanteEstrella({ clase, attr, estrella: h, resto, saldo = null, oculto = false, ocupado = false, centrada = false, antes = null, despues = null }) {
  const clases = (a, base) => `${base}${a.clase ? ` ${a.clase}` : ''}${a.estado === 'en_uso' ? ' is-enuso' : ''}${a.tenue ? ' is-tenue' : ''}`
  return (
    <div className={`tie-surtido ${clase}`} {...attr}>
      {antes}
      <div className={clases(h, 'tie-tarjeta tie-hero')} {...h.attr}>
        <button type="button" className="tie-art-abre" data-accion="tie-art" onClick={h.abrir}>{h.pieza}</button>
        <span className="tie-cinta" aria-hidden="true"><span>{h.cinta}</span></span>
        <span className="tie-hero-pie">
          <span className="tie-txt">
            <b className="tie-nombre">{h.nombre}</b>
            <small className="tie-desc">{h.desc}</small>
          </span>
          {h.accion ?? <Accion precio={h.precio} estado={h.estado} falta={faltaDe(h.estado, h.precio, saldo, oculto)} ocupado={ocupado} onAbrir={h.abrir} onUsar={h.usar} />}
        </span>
      </div>
      <div className={`tie-rejilla${centrada ? ' es-centrada' : ''}`}>
        {resto.map((a) => (
          <div key={a.id} className={clases(a, 'tie-tarjeta')} {...a.attr}>
            <button type="button" className="tie-art-abre" data-accion="tie-art" onClick={a.abrir}>
              {a.pieza}
              <b className="tie-nombre">{a.nombre}</b>
              {a.desc && <small className="tie-desc">{a.desc}</small>}
            </button>
            {a.accion ?? <Accion precio={a.precio} estado={a.estado} falta={faltaDe(a.estado, a.precio, saldo, oculto)} ocupado={ocupado} onAbrir={a.abrir} onUsar={a.usar} />}
          </div>
        ))}
      </div>
      {despues}
    </div>
  )
}

function EstanteTapetes({ foto, saldo, oculto, ocupado, onAbrir, onUsar }) {
  const { t } = useIdioma()
  const enUso = foto?.enUso ?? 'verde'
  const pieza = (tap) => {
    const comprado = tap.precio === 0 || (foto?.cargado === true && estaComprado(tap.id, foto.comprados))
    const estado = enUso === tap.id ? 'en_uso' : comprado ? 'usar' : 'precio'
    return { id: tap.id, clase: 'tie-art', attr: { 'data-tap': tap.id }, nombre: tap.nombre, precio: tap.precio, estado, abrir: () => onAbrir(tap.id), usar: () => onUsar(tap.id) }
  }
  const [hero, ...resto] = ORDEN_TAP.map((id) => TAPETES.find((x) => x.id === id))
  return (
    <EstanteEstrella
      clase="tie-de-tapetes"
      attr={{ 'data-accion': 'tie-lista' }}
      estrella={{ ...pieza(hero), desc: hero.descripcion, cinta: t('tie.edicion'), pieza: <MesaMini id={hero.id} brillo /> }}
      resto={resto.map((tap) => ({ ...pieza(tap), pieza: <MesaMini id={tap.id} /> }))}
      saldo={saldo}
      oculto={oculto}
      ocupado={ocupado}
    />
  )
}

function EstanteReversos({ foto, saldo, oculto, ocupado, onAbrir, onUsar }) {
  const { t } = useIdioma()
  const pieza = (id) => {
    const v = vistaReverso({ id, foto, saldo: 0 })
    return { id, clase: 'tie-art tie-art-rev', attr: { 'data-rev': id }, nombre: t(`tie.rev.nombre.${id}`), precio: REVERSOS[id].precio, estado: estadoDeCta(v.cta), abrir: () => onAbrir(id), usar: () => onUsar(id), pieza: <Abanico id={id} /> }
  }
  const [hero, ...resto] = ORDEN_REV.map(pieza)
  return (
    <EstanteEstrella
      clase="tie-de-reversos"
      attr={{ 'data-accion': 'tie-lista-reversos' }}
      estrella={{ ...hero, desc: t('tie.rev.desc_estrella'), cinta: t('tie.edicion'), pieza: <Abanico id={hero.id} brillo /> }}
      resto={resto}
      saldo={saldo}
      oculto={oculto}
      ocupado={ocupado}
    />
  )
}

function EstanteAvatares({ foto, hechos, saldo, oculto, ocupado, onAbrir, onUsar }) {
  const { t } = useIdioma()
  // La estrella: Carmen ANIMADA (nivel 'a'): 30.000, la mejora de 18.000 si tiene la estática,
  // o «Usar» / «✓ En uso» si ya la tiene animada; el precio y el estado, de `vistaAvatar`.
  // Carmen sigue también en la cuadrícula: la estrella NO es `.tie-ava-art` (la lista de 12).
  const vh = vistaAvatar({ id: CARMEN, foto, hechos, saldo: 0, nivel: 'a' })
  const pintaH = paraPintar({ base: CARMEN, tono: 't1', nivel: 'a' }, hechos)
  const estrella = {
    id: CARMEN,
    clase: 'tie-ava-estrella',
    attr: { 'data-ava-estrella': CARMEN },
    nombre: t(`tie.ava.nombre.${CARMEN}`),
    desc: t('tie.ava.desc_estrella'),
    cinta: t('tie.ava.cinta'),
    precio: vh.precio,
    estado: estadoDeCta(vh.cta),
    abrir: () => onAbrir(CARMEN),
    usar: () => onUsar(articuloDe(CARMEN, 'a')),
    pieza: <EstrellaCarmen key={`${pintaH.base}_${pintaH.tono}_${pintaH.nivel}`} pinta={pintaH} />,
  }
  // La cuadrícula: los 12, en el orden y el tono de la fila de antes (`filasAvatares`), con UNA
  // pastilla: el precio del estático (12.000), o «Usar» / «✓ En uso» si tiene alguno de los dos.
  const resto = filasAvatares(foto, hechos).map((f) => ({
    id: f.base,
    clase: 'tie-art tie-ava-art',
    attr: { 'data-ava': f.base, 'data-ava-estado': f.estado },
    nombre: t(`tie.ava.nombre.${f.base}`),
    precio: PRECIO_ESTATICO,
    estado: f.nivelEnUso !== null ? 'en_uso' : f.estado !== 'sin' ? 'usar' : 'precio',
    abrir: () => onAbrir(f.base),
    usar: () => onUsar(f.usar),
    pieza: <Cara pinta={f.pinta} />,
  }))
  return (
    <EstanteEstrella
      clase="tie-de-avatares"
      attr={{ 'data-accion': 'tie-lista-avatares' }}
      estrella={estrella}
      resto={resto}
      saldo={saldo}
      oculto={oculto}
      ocupado={ocupado}
    />
  )
}

/**
 * La tarjeta de videos «GRATIS», arriba de Monedas. LA MISMA FUNCIÓN DE ANTES: el contexto del
 * video (`useVideo`), `pedir()` al tocar y, sin videos, el botón apagado con «Vuelven en…».
 * Los puntitos salen de `quedan` y `tope` del contexto: el mismo dato que el contador.
 */
function TarjetaVideo() {
  const { t } = useIdioma()
  const { play } = useSounds()
  const video = useVideo()
  const apagado = video?.apagado === true
  const tope = video?.tope ?? 0
  const quedan = video?.quedan ?? null
  return (
    <button
      type="button"
      className={`tie-tarjeta tie-video${apagado ? '' : ' con-pulso'}`}
      data-accion="video-pedir"
      data-videos-quedan={quedan ?? undefined}
      disabled={apagado}
      aria-label={t('video.hoja.video')}
      onClick={() => { play('buttonClick'); video?.pedir() }}
    >
      <span className="tie-cinta tie-cinta-gratis" aria-hidden="true"><span>{t('tie.video.cinta')}</span></span>
      <span className="tie-video-play" aria-hidden="true"><IconoPlay /></span>
      <span className="tie-video-txt">
        <b className="tie-video-premio"><ChipToken size="full" />{t('video.premio.corto', { hc: montoTexto(video?.premio ?? 0) })}</b>
        {/* O1 · los puntitos guardan su caja aunque el servidor no haya contestado. */}
        <span className={`tie-video-puntos${quedan === null ? ' is-vacio' : ''}`} aria-hidden="true">
          {Array.from({ length: tope }, (_, i) => (
            <span key={i} className={`tie-punto${quedan !== null && i < tope - quedan ? ' is-visto' : ''}`} />
          ))}
        </span>
        <small className="tie-video-quedan" data-accion="video-quedan">{video?.contador ?? ' '}</small>
      </span>
    </button>
  )
}

/**
 * Monedas: arriba la tarjeta de videos; la estrella es el pack «Mejor valor» del catálogo y la
 * cuadrícula, los otros de mayor a menor, con «Alcanza para…» (`tiendaCore.alcanzaDe`), el
 * precio en dólares y «Pronto». El pie de impuestos, una vez.
 */
function EstanteMonedas({ onPronto }) {
  const { t } = useIdioma()
  // Al montarse, el estante pregunta cuántos videos quedan hoy (lo de antes).
  const mirar = useVideo()?.mirar
  useEffect(() => { mirar?.() }, [mirar])
  const puesto = [...PACKS].sort((a, b) => a.hc - b.hc)
  const queDe = (a) => (a.tipo === 'tapete'
    ? t('tie.alcanza.tapete', { nombre: TAPETES.find((x) => x.id === a.id).nombre })
    : a.tipo === 'reverso' ? t('tie.alcanza.reverso', { nombre: t(`tie.rev.nombre.${a.id}`) }) : t('tie.alcanza.avatar'))
  const pieza = (p, brillo = false) => {
    const al = alcanzaDe(p.hc)
    return {
      id: p.id,
      clase: 'tie-pack',
      attr: { 'data-accion': 'pack', 'data-pack': p.id, 'data-alcanza': al ? `${al.tipo}:${al.id}${al.mas ? '+' : ''}` : undefined },
      nombre: t('sal.armar.entrada.monto', { hc: montoTexto(p.hc) }),
      desc: al ? t(al.mas ? 'tie.alcanza.mas' : 'tie.alcanza', { que: queDe(al) }) : null,
      abrir: onPronto,
      accion: <AccionPronto usd={p.usd} onPronto={onPronto} />,
      pieza: <Pila filas={PILAS[puesto.indexOf(p)]} brillo={brillo} />,
    }
  }
  const hero = PACKS.find((p) => p.mejorValor)
  const resto = PACKS.filter((p) => p !== hero).sort((a, b) => b.hc - a.hc)
  return (
    <EstanteEstrella
      clase="tie-de-monedas"
      attr={{ 'data-accion': 'tie-monedas' }}
      estrella={{ ...pieza(hero, true), cinta: t('tie.pack.cinta') }}
      resto={resto.map((p) => pieza(p))}
      centrada
      antes={<TarjetaVideo />}
      despues={<p className="tie-pie" data-accion="tie-impuestos">{t('tie.impuestos')}</p>}
    />
  )
}

const BENEFICIOS = ['tie.premium.sin_anuncios', 'tie.premium.bono', 'tie.premium.corona', 'tie.premium.pausa']

/**
 * Premium: la estrella es el plan más largo del catálogo (1 año) y, debajo, los otros dos; bajo
 * los planes, los beneficios y la prueba gratis en su tarjeta, y el pie de impuestos. «Eres
 * Premium» como antes: el aviso encima y los planes atenuados (0,45).
 */
function EstantePremium({ premium, onPronto }) {
  const { t } = useIdioma()
  const pieza = (p, brillo = false) => ({
    id: `plan-${p.meses}`,
    clase: 'tie-plan',
    attr: { 'data-accion': 'plan', 'data-meses': p.meses },
    nombre: t(`tie.premium.plan.${p.meses}`),
    desc: t('tie.premium.bono_mes', { hc: montoTexto(p.bonoMes) }),
    tenue: premium,
    abrir: onPronto,
    accion: <AccionPronto usd={p.usd} onPronto={onPronto} />,
    pieza: <Medalla brillo={brillo} />,
  })
  const hero = PLANES_PREMIUM.reduce((a, b) => (b.meses > a.meses ? b : a))
  const resto = PLANES_PREMIUM.filter((p) => p !== hero).sort((a, b) => a.meses - b.meses)
  return (
    <EstanteEstrella
      clase="tie-de-premium"
      attr={{ 'data-accion': 'tie-premium', 'data-premium': premium ? 'si' : 'no' }}
      estrella={{ ...pieza(hero, true), cinta: t('tie.premium.cinta') }}
      resto={resto.map((p) => pieza(p))}
      centrada
      antes={premium ? <p className="tie-eres" data-accion="tie-premium-eres"><Corona className="tie-benef-ico" />{t('tie.premium.eres')}</p> : null}
      despues={(
        <>
          <div className="tie-tarjeta tie-beneficios" data-accion="tie-beneficios">
            <ul className="tie-benef">
              {BENEFICIOS.map((k) => (
                <li key={k}>
                  {k === 'tie.premium.corona' ? <Corona className="tie-benef-ico" /> : <span className="tie-benef-ico tie-benef-punto" aria-hidden="true" />}
                  <span>{t(k)}</span>
                </li>
              ))}
            </ul>
            <p className="tie-nota" data-accion="tie-prueba">{t('tie.premium.prueba')}</p>
          </div>
          <p className="tie-pie" data-accion="tie-impuestos">{t('tie.impuestos')}</p>
        </>
      )}
    />
  )
}

/**
 * Los estantes de la tienda (sin artículo abierto): la barra y el estante activo. `Tienda.jsx`
 * lo monta con lo que ya tiene: las fotos de los tres canales, el saldo, el ojito, `ocupado`,
 * `premium` y sus manejadores de abrir, usar y avisar.
 */
export default function Escaparate({ estante, onElegir, foto, fotoRev, fotoAva, hechos, saldo, oculto, ocupado, premium = false, onAbrir, onUsar, onPronto }) {
  const comun = { saldo, oculto, ocupado }
  return (
    <div className="tie-escaparate" data-estante={estante}>
      <BarraEstantes activo={estante} onElegir={onElegir} />
      {estante === 'tapetes' && <EstanteTapetes foto={foto} {...comun} onAbrir={onAbrir.tapete} onUsar={onUsar.tapete} />}
      {estante === 'reversos' && <EstanteReversos foto={fotoRev} {...comun} onAbrir={onAbrir.reverso} onUsar={onUsar.reverso} />}
      {estante === 'avatares' && <EstanteAvatares foto={fotoAva} hechos={hechos} {...comun} onAbrir={onAbrir.avatar} onUsar={onUsar.avatar} />}
      {estante === 'monedas' && <EstanteMonedas onPronto={onPronto} />}
      {estante === 'premium' && <EstantePremium premium={premium} onPronto={onPronto} />}
    </div>
  )
}
