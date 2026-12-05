import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import '../styles/tienda.css'

import PantallaChips from '../components/PantallaChips'
import Vitrina from '../components/Vitrina'
import ChipToken from '../components/ChipToken'
import { IconoPlay } from '../components/IconosVideo'
import { CAJA } from '../components/zonaAccionCore'
import { useIdioma } from '../hooks/useIdioma'
import { useSounds } from '../hooks/useSounds'
import { useVideo } from '../hooks/useVideo'
import { useTapetes } from '../hooks/useTapetes'
import { estaComprado } from '../hooks/tapetesCore'
import { ESTANTES, normalizarEstante, vistaArticulo, vistaReverso, filasReversos, vistaAvatar, filasAvatares, reciboAvatar, trasCompra, teQuedaran, TOPE_COMPRA_MS } from '../hooks/tiendaCore'
import { TAPETES, TONOS, conTonos, montoTexto } from '../config/tapetes'
import { saldoOculto as ojitoGuardado } from '../lib/saldoOculto'
import VitrinaReverso, { MiniReverso, SelectorTonoReverso } from '../components/VitrinaReverso'
import { useReversos } from '../hooks/useReversos'
import { reversoConTonos } from '../config/reversos'
import { sumarTextos } from '../config/textos'
import { TEXTOS_TIE_ES } from '../config/textos.tie.es'
import VitrinaAvatar, { MiniAvatar, ReciboAvatar } from '../components/VitrinaAvatar'
import { useAvatares, useHechos } from '../hooks/useAvatares'
import { PRECIO_ESTATICO, PRECIO_ANIMADO, PRECIO_MEJORA, esAvatarValido } from '../config/avatares'
import Corona from '../components/Corona'
import { PACKS, usdTexto } from '../config/packs'
import { PLANES_PREMIUM, usdAlMes } from '../config/premiumPlanes'

// TIE-1b 1b-i · los textos de la tienda viajan con su trozo (INV-84).
sumarTextos('es', TEXTOS_TIE_ES)

// ── TIE-1 1a · La tienda ─────────────────────────────────────────────────────
// Rector: AJILEI_TIE-1_Fase1a_v1.0.md §3.4; lámina `laminas/tie1a`, sellada
// por Victor el 2026-10-31: V2-B (cinco estantes), V3-A (filas), V4-A (la mesa
// entera, muestras redondas), V5-A (ventana centrada).
//
// LA CARCASA ES `PantallaChips` (familia `.sal`): barra con la píldora, ⚙,
// flecha y casa, cuerpo que desplaza y la zona de acción anclada al pie. La
// flecha vuelve a la pantalla de la que se entró (o, desde un artículo, a su
// estante); la casa, al lobby.
//
// ── EL SERVIDOR MANDA ───────────────────────────────────────────────────────
// Lo comprado y lo puesto son la foto del canal (`lib/controlTapetes`), que
// cambia sólo con el `'ok'` del servidor. Comprar, usar y elegir tono son sus
// tres llamadas; aquí no se decide nada por adelantado. Al entrar se relee el
// inventario.
//
// ── EL ESTANTE MONEDAS ES LA HOJA DE ANTES ──────────────────────────────────
// Las dos filas de «Conseguir monedas» (`HojaMonedas`, retirada), con sus
// clases `vid-*` y sus textos `video.*`: el video por el contexto del video
// (`MarcoVideo` envuelve esta pantalla) y los paquetes, «Pronto».
//
// ── TIE-1b 1b-i · LOS REVERSOS ──────────────────────────────────────────────
// Segundo estante vivo, con su canal (`lib/controlReversos`, misma fábrica que el de
// los tapetes). La fila lleva la minicarta del reverso como disco; tocarla abre
// `VitrinaReverso`: la carta grande sobre el tapete EN USO del jugador (D-8), con los
// tonos si los tiene. La ventana de compra es la misma, con el nombre y el precio del
// artículo abierto. `abierto` = `{ tipo: 'tapete' | 'reverso', id }`.
//
// ── TIE-1b 1b-ii · LOS AVATARES ─────────────────────────────────────────────
// Tercer estante vivo, con su canal (`lib/controlAvatares`, la misma fábrica). Una fila
// por personaje con su disco de 56 (V2); tocarla abre `VitrinaAvatar` (V3, ajuste L-1).
// Un personaje son DOS artículos (`f01` y `f01.animado`): la vitrina conmuta el nivel y
// compra, usa o cambia la piel del artículo de ese nivel (`vistaAvatar().articulo`). La
// mejora y la piel compartida las decide el servidor; aquí solo se enseña su precio. La
// lista de `avatares_hechos` se pide al abrir la tienda (una vez por carga, INV-95).
//
// ── EL OJITO (INV-69, redactado de nuevo en la 1a) ──────────────────────────
// La píldora de esta barra tapa la cifra si el jugador la tapó, y deja
// destaparla aquí mismo, como en el lobby. La ventana de compra enseña «Tu
// saldo» y «Te quedarán» SIEMPRE: no se compra a ciegas.

const AVISO_LISTO_MS = 2600

function Estantes({ activo, onElegir, onPronto }) {
  const { t } = useIdioma()
  const fila = useRef(null)
  // En teléfono la fila desplaza: la activa, a la vista.
  useEffect(() => {
    const b = fila.current?.querySelector('[aria-pressed="true"]')
    const f = fila.current
    if (!b || !f || f.scrollWidth <= f.clientWidth) return
    const izq = b.offsetLeft - f.offsetLeft
    if (izq < f.scrollLeft || izq + b.offsetWidth > f.scrollLeft + f.clientWidth) f.scrollLeft = izq
  }, [activo])
  return (
    <div ref={fila} className="sal-chips tie-estantes" role="group" aria-label={t('lob.nav.tienda')}>
      {ESTANTES.map((e) => (
        <button
          key={e.id}
          type="button"
          className={`sal-chip tie-estante${e.pronto ? ' is-pronto' : ''}`}
          data-accion={`tie-estante-${e.id}`}
          aria-pressed={activo === e.id}
          aria-disabled={e.pronto ? 'true' : undefined}
          onClick={() => (e.pronto ? onPronto() : onElegir(e.id))}
        >
          <span>{t(`tie.estante.${e.id}`)}</span>
          {e.pronto && <span className="lob-pastilla tie-pronto">{t('lob.toast.pronto')}</span>}
        </button>
      ))}
    </div>
  )
}

// ── TIE-1b 1b-iii · Packs y Premium (Tienda v1.6) ───────────────────────────
// Rector: AJILEI_TIE-1b_Fase1b-iii_Premium_v1.0.md §2.3, con lo sellado en el STOP-L
// (rótulo b: la cifra en HC; la prueba gratis tal cual; «Eres Premium»). Nada se vende
// hasta PAS-1: el botón tiene la forma del de comprar y dice «Pronto» (el aviso de hoy al
// tocarlo). El pie de impuestos, una vez bajo las filas.
function Pronto({ onPronto }) {
  const { t } = useIdioma()
  return (
    <button type="button" className="sal-chip tie-pronto-boton" data-accion="tie-pronto" aria-disabled="true" onClick={onPronto}>
      {t('lob.toast.pronto')}
    </button>
  )
}

function FilasPacks({ onPronto }) {
  const { t } = useIdioma()
  return (
    <div className="tie-filas" data-accion="paquetes">
      {PACKS.map((p) => (
        <div key={p.id} className={`tie-fila${p.mejorValor ? ' is-mejor' : ''}`} data-accion="pack" data-pack={p.id}>
          <span className="tie-fila-txt">
            <b>{t('sal.armar.entrada.monto', { hc: montoTexto(p.hc) })}</b>
            {p.mejorValor && <small className="tie-fila-oro">{t('tie.pack.mejor')}</small>}
          </span>
          <span className="tie-fila-usd">{usdTexto(p.usd)}</span>
          <Pronto onPronto={onPronto} />
        </div>
      ))}
      <p className="tie-pie" data-accion="tie-impuestos">{t('tie.impuestos')}</p>
    </div>
  )
}

const BENEFICIOS = ['tie.premium.sin_anuncios', 'tie.premium.bono', 'tie.premium.corona', 'tie.premium.pausa']

// `premium` = el `esPremium` de `App` (`mi_premium()`, INV-97). `mi_premium()` no devuelve el
// plan: quien ya lo es ve «Eres Premium» encima de las filas y las tres atenuadas.
function EstantePremium({ premium = false, onPronto }) {
  const { t } = useIdioma()
  return (
    <div className="tie-filas tie-premium" data-accion="tie-premium" data-premium={premium ? 'si' : 'no'}>
      <ul className="tie-benef">
        {BENEFICIOS.map((k) => (
          <li key={k}>
            {k === 'tie.premium.corona' ? <Corona className="tie-benef-ico" /> : <span className="tie-benef-ico tie-benef-punto" aria-hidden="true" />}
            <span>{t(k)}</span>
          </li>
        ))}
      </ul>
      {premium && <p className="tie-eres" data-accion="tie-premium-eres"><Corona className="tie-benef-ico" />{t('tie.premium.eres')}</p>}
      {PLANES_PREMIUM.map((p) => (
        <div key={p.meses} className={`tie-fila${premium ? ' is-tenue' : ''}`} data-accion="plan" data-meses={p.meses}>
          <span className="tie-fila-txt">
            <b>{t(`tie.premium.plan.${p.meses}`)}</b>
            <small>{t('tie.premium.al_mes', { precio: usdTexto(usdAlMes(p)) })} · {t('tie.premium.bono_mes', { hc: montoTexto(p.bonoMes) })}</small>
            <small>{t('tie.premium.total', { hc: montoTexto(p.total) })}</small>
          </span>
          <span className="tie-fila-usd">{usdTexto(p.usd)}</span>
          <Pronto onPronto={onPronto} />
        </div>
      ))}
      <p className="tie-nota" data-accion="tie-prueba">{t('tie.premium.prueba')}</p>
      <p className="tie-pie" data-accion="tie-impuestos">{t('tie.impuestos')}</p>
    </div>
  )
}

function EstanteMonedas({ onPronto }) {
  const { t } = useIdioma()
  const { play } = useSounds()
  const video = useVideo()
  // La hoja de antes preguntaba al abrirse cuántos videos quedan hoy; el
  // estante lo hace al montarse.
  const mirar = video?.mirar
  useEffect(() => { mirar?.() }, [mirar])
  return (
    <div className="tie-monedas" data-accion="tie-monedas">
      <button
        type="button"
        className="vid-fila"
        data-accion="video-pedir"
        disabled={video?.apagado === true}
        onClick={() => { play('buttonClick'); video?.pedir() }}
      >
        <span className="vid-fila-ico"><IconoPlay /></span>
        <span className="vid-fila-txt">
          <b>{t('video.hoja.video')}</b>
          <small className="vid-quedan" data-accion="video-quedan">{video?.contador ?? ' '}</small>
        </span>
        <span className="vid-fila-premio"><ChipToken size="icon" />{t('video.premio.corto', { hc: montoTexto(video?.premio ?? 0) })}</span>
      </button>
      {/* TIE-1b 1b-iii · las cuatro filas de packs sustituyen a «Paquetes de monedas · Pronto». */}
      <FilasPacks onPronto={onPronto} />
    </div>
  )
}

// La pastilla de la lista: tres franjas (claro · actual · oscuro) en los que
// tienen tonos; una sola en el verde y el tricolor.
function Pastilla({ id }) {
  return (
    <span className="tie-pastilla" aria-hidden="true">
      {conTonos(id)
        ? TONOS.map((tn) => <Vitrina key={tn} tapete={id} tono={tn} tamano="muestra" className="tie-franja" />)
        : <Vitrina tapete={id} tamano="muestra" className="tie-franja" />}
    </span>
  )
}

function ListaTapetes({ foto, ocupado, onAbrir, onUsar }) {
  const { t } = useIdioma()
  const enUso = foto?.enUso
  return (
    <div className="tie-lista" data-accion="tie-lista">
      {TAPETES.map((tap) => {
        const comprado = tap.precio === 0 || (foto?.cargado === true && estaComprado(tap.id, foto.comprados))
        return (
          <div key={tap.id} className={`tie-art${enUso === tap.id ? ' is-enuso' : ''}`} data-tap={tap.id}>
            <button type="button" className="tie-art-abre" data-accion="tie-art" onClick={() => onAbrir(tap.id)}>
              <Pastilla id={tap.id} />
              <span className="tie-art-txt">
                <b>{tap.nombre}</b>
                <small>{tap.descripcion}</small>
              </span>
            </button>
            {enUso === tap.id
              ? <span className="tie-enuso" data-accion="tie-enuso">✓ {t('tie.en_uso')}</span>
              : comprado
                ? (
                  <button type="button" className="sal-chip tie-usar" data-accion="tie-usar" disabled={ocupado} onClick={() => onUsar(tap.id)}>
                    {t('tie.usar')}
                  </button>
                )
                : <span className="tie-precio"><ChipToken size="icon" />{montoTexto(tap.precio)}</span>}
          </div>
        )
      })}
    </div>
  )
}

function SelectorTono({ tapete, tono, onElegir }) {
  const { t } = useIdioma()
  return (
    <div className="tie-tonos" role="radiogroup" aria-label={t('tie.tono')}>
      {TONOS.map((tn) => (
        <button
          key={tn}
          type="button"
          role="radio"
          aria-checked={tono === tn}
          className={`tie-tono${tono === tn ? ' is-on' : ''}`}
          data-accion={`tie-tono-${tn}`}
          onClick={() => onElegir(tn)}
        >
          <Vitrina tapete={tapete} tono={tn} tamano="disco" className="tie-tono-disco" />
          <span>{t(`tie.tono.${tn}`)}</span>
        </button>
      ))}
    </div>
  )
}

// TIE-1b 1b-i · la lista de reversos (molde de `ListaTapetes`): minicarta, nombre, lo
// que cuesta o «Gratis» / «Comprado», y a la derecha «✓ En uso», «Usar» o «Comprar».
function ListaReversos({ foto, ocupado, onAbrir, onUsar }) {
  const { t } = useIdioma()
  return (
    <div className="tie-lista" data-accion="tie-lista-reversos">
      {filasReversos(foto).map((v) => (
        <div key={v.id} className={`tie-art tie-art-rev${v.enUso ? ' is-enuso' : ''}`} data-rev={v.id}>
          <button type="button" className="tie-art-abre" data-accion="tie-art" onClick={() => onAbrir(v.id)}>
            <MiniReverso reverso={v.id} tono={v.tono} className="tie-minicarta" />
            <span className="tie-art-txt">
              <b>{t(`tie.rev.nombre.${v.id}`)}</b>
              {v.gratis
                ? <small>{t('tie.gratis')}</small>
                : v.comprado
                  ? <small>{t('tie.comprado')}</small>
                  : <small className="tie-precio"><ChipToken size="icon" />{montoTexto(v.precio)} HC</small>}
            </span>
          </button>
          {v.enUso
            ? <span className="tie-enuso" data-accion="tie-enuso">✓ {t('tie.en_uso')}</span>
            : v.comprado
              ? (
                <button type="button" className="sal-chip tie-usar" data-accion="tie-usar" disabled={ocupado} onClick={() => onUsar(v.id)}>
                  {t('tie.usar')}
                </button>
              )
              : (
                <button type="button" className="sal-chip tie-usar tie-rev-comprar" data-accion="tie-rev-comprar" onClick={() => onAbrir(v.id)}>
                  {t('tie.rev.comprar')}
                </button>
              )}
        </div>
      ))}
    </div>
  )
}

// TIE-1b 1b-ii · V2 · la lista de avatares (molde de `ListaReversos`): el disco de 56, el
// nombre y la línea de su estado; a la derecha «✓ En uso», «Usar» o «Comprar».
function ListaAvatares({ foto, hechos, ocupado, onAbrir, onUsar }) {
  const { t } = useIdioma()
  const precio = (n) => <span className="tie-precio tie-ava-precio"><ChipToken size="icon" />{montoTexto(n)}</span>
  const cargado = foto?.cargado === true
  return (
    <div className="tie-lista tie-ava-lista" data-accion="tie-lista-avatares">
      {filasAvatares(foto, hechos).map((f) => {
        const enUso = f.nivelEnUso !== null
        const linea = f.estado === 'sin'
          ? <small className="tie-ava-precios">{t('tie.ava.estatico')} {precio(PRECIO_ESTATICO)} · {t('tie.ava.animado')} {precio(PRECIO_ANIMADO)}</small>
          : f.estado === 'estatico'
            ? <small className="tie-ava-precios">{t(enUso ? 'tie.ava.estatico.uso' : 'tie.ava.estatico.tuyo')} · {t('tie.ava.animado')} {precio(PRECIO_MEJORA)}</small>
            : f.estado === 'animado'
              ? <small>{t(enUso && f.nivelEnUso === 'a' ? 'tie.ava.animado.uso' : 'tie.ava.animado.tuyo')}</small>
              : <small className="tie-ava-pend">{t('tie.ava.pendiente')}</small>
        return (
          <div key={f.base} className={`tie-art tie-ava-art${enUso ? ' is-enuso' : ''}`} data-ava={f.base} data-ava-estado={f.estado}>
            <button type="button" className="tie-art-abre" data-accion="tie-art" onClick={() => onAbrir(f.base)}>
              <MiniAvatar avatar={f.pinta} />
              <span className="tie-art-txt">
                <b>{t(`tie.ava.nombre.${f.base}`)}</b>
                {linea}
              </span>
            </button>
            {enUso
              ? <span className="tie-enuso" data-accion="tie-enuso">✓ {t('tie.en_uso')}</span>
              : f.estado !== 'sin'
                ? (
                  <button type="button" className="sal-chip tie-usar" data-accion="tie-usar" disabled={ocupado || !cargado} onClick={() => onUsar(f.usar)}>
                    {t('tie.usar')}
                  </button>
                )
                : (
                  <button type="button" className="sal-chip tie-usar" data-accion="tie-ava-comprar" onClick={() => onAbrir(f.base)}>
                    {t('tie.rev.comprar')}
                  </button>
                )}
          </div>
        )
      })}
    </div>
  )
}

// V5-A · molde de la ventana de «Eliminar cuenta»: velo, tarjeta, título,
// cifras y dos botones de 48. `estado`: 'confirmar' · 'comprando' · 'error' y, en el avatar,
// 'recibo' (tramo A3: el estado de éxito, inmediato al pago, con `recibo` de `reciboAvatar`).
function Ventana({ estado, art, saldo, recibo = null, onNo, onSi }) {
  const { t } = useIdioma()
  const titulo = useRef(null)
  const cerrar = useRef(null)
  const comprando = estado === 'comprando'
  const enRecibo = estado === 'recibo' && recibo !== null
  useEffect(() => { titulo.current?.focus({ preventScroll: true }) }, [])
  useEffect(() => { if (enRecibo) cerrar.current?.focus({ preventScroll: true }) }, [enRecibo])
  useEffect(() => {
    const alPulsar = (e) => { if (e.key === 'Escape' && !comprando) onNo() }
    document.addEventListener('keydown', alPulsar)
    return () => document.removeEventListener('keydown', alPulsar)
  }, [comprando, onNo])
  const [antes, despues] = t('tie.compra.titulo', { nombre: '\u0000' }).split('\u0000')
  if (enRecibo) {
    return createPortal(
      <div className="tie-ven-raiz">
        <div className="tie-ven-velo" aria-hidden="true" onClick={onNo} />
        <div className="tie-ven tie-ven-recibo" role="dialog" aria-modal="true" aria-labelledby="tie-ven-recibo-t" data-accion="tie-ventana" data-estado="recibo">
          <ReciboAvatar recibo={recibo} idTexto="tie-ven-recibo-t" />
          <div className="tie-ven-btns tie-ven-btns-recibo">
            <button type="button" ref={cerrar} className="tie-ven-btn tie-ven-si" data-accion="tie-recibo-cerrar" onClick={onNo}>
              {t('lob.eliminar.cerrar')}
            </button>
          </div>
        </div>
      </div>,
      document.body,
    )
  }
  return createPortal(
    <div className="tie-ven-raiz">
      <div className="tie-ven-velo" aria-hidden="true" onClick={comprando ? undefined : onNo} />
      <div className="tie-ven" role="alertdialog" aria-modal="true" aria-labelledby="tie-ven-t" data-accion="tie-ventana" data-estado={estado}>
        <h2 id="tie-ven-t" className="tie-ven-t" tabIndex={-1} ref={titulo}>{antes}<b>{art.nombre}</b>{despues}</h2>
        <dl className="tie-ven-cifras">
          <div><dt>{t('tie.compra.precio')}</dt><dd><ChipToken size="icon" />{montoTexto(art.precio)} HC</dd></div>
          <div><dt>{t('tie.compra.saldo')}</dt><dd data-accion="tie-ven-saldo">{montoTexto(saldo ?? 0)} HC</dd></div>
          <div className="tie-ven-queda"><dt>{t('tie.compra.queda')}</dt><dd data-accion="tie-ven-queda">{montoTexto(teQuedaran(saldo, art.precio))} HC</dd></div>
        </dl>
        {/* O1 · la línea del error tiene su sitio siempre. */}
        <p className={`tie-ven-error${estado === 'error' ? ' is-on' : ''}`} role="status">
          {estado === 'error' ? t('tie.compra.error') : ' '}
        </p>
        <div className="tie-ven-btns">
          <button type="button" className="tie-ven-btn tie-ven-no" data-accion="tie-compra-no" disabled={comprando} onClick={onNo}>
            {t('lob.cfg.no')}
          </button>
          <button
            type="button"
            className="tie-ven-btn tie-ven-si"
            data-accion="tie-compra-si"
            disabled={comprando}
            aria-busy={comprando || undefined}
            onClick={onSi}
          >
            {comprando ? t('tie.compra.comprando') : t('tie.compra.si')}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

export default function Tienda({
  cuenta,
  billetera = null,
  aviso = null,
  onAvisoFin,
  control,
  reversos = null,
  avatares = null,
  // TIE-1b 1b-iii · el `esPremium` de `App` (`mi_premium()`): «Eres Premium» en su estante.
  premium = false,
  estanteInicial,
  avatarInicial = null,
  onVolver,
  onLobby,
}) {
  const { t } = useIdioma()
  const { play } = useSounds()
  const foto = useTapetes(control)
  const fotoRev = useReversos(reversos)
  const fotoAva = useAvatares(avatares)
  const hechos = useHechos(true)                        // `avatares_hechos`, al abrir la tienda
  const [estante, setEstante] = useState(() => normalizarEstante(estanteInicial))
  // A3-2 · desde el ✓ de la cuadrícula del perfil se entra con la vitrina de ese personaje
  // abierta; `vistaAvatar` toma su nivel y su piel en uso (sin `nivelAva` ni `previa`).
  const [abierto, setAbierto] = useState(() => (esAvatarValido(avatarInicial) ? { tipo: 'avatar', id: avatarInicial } : null))
  const [previa, setPrevia] = useState(null)          // tono de vista previa (no comprado)
  const [nivelAva, setNivelAva] = useState(null)      // 1b-ii · el nivel que mira la vitrina del avatar
  const [ventana, setVentana] = useState(null)        // null · 'confirmar' · 'comprando' · 'error' · 'recibo'
  const [recibo, setRecibo] = useState(null)          // 1b-ii A3 · el recibo del avatar recién pagado
  const [listo, setListo] = useState(false)
  const [ocupado, setOcupado] = useState(false)       // un «Usar» o un tono en vuelo
  const [oculto, setOculto] = useState(() => ojitoGuardado.leer())
  const avisoRef = useRef(null)
  const vivo = useRef(true)
  const relojListo = useRef(null)

  useEffect(() => {
    vivo.current = true
    control?.refrescar()
    reversos?.refrescar()
    avatares?.refrescar()
    return () => { vivo.current = false; clearTimeout(relojListo.current) }
  }, [control, reversos, avatares])

  const saldo = billetera?.saldo ?? null
  const articulo = abierto?.id ?? null
  const esReverso = abierto?.tipo === 'reverso'
  const esAvatar = abierto?.tipo === 'avatar'
  const canal = esAvatar ? avatares : esReverso ? reversos : control
  // La vista del artículo abierto, con la misma forma para los tres tipos: `nombre`,
  // `precio`, `descripcion`, `tonos` (si tiene) y lo de `vistaArticulo` / `vistaReverso` /
  // `vistaAvatar`. El avatar compra y usa el artículo de su nivel, no la base.
  let vista = null
  if (esAvatar) {
    const v = vistaAvatar({ id: articulo, foto: fotoAva, hechos, saldo, previa, nivel: nivelAva })
    if (v) {
      const nombre = t(`tie.ava.nombre.${articulo}`)
      vista = { ...v, nombre: v.nivel === 'a' ? t('tie.ava.titulo.animado', { nombre }) : nombre, titulo: nombre, tonos: true }
    }
  } else if (esReverso) {
    const v = vistaReverso({ id: articulo, foto: fotoRev, saldo, previa })
    if (v) vista = { ...v, nombre: t(`tie.rev.nombre.${articulo}`), descripcion: t('tie.rev.nota'), tonos: reversoConTonos(articulo) }
  } else if (abierto) {
    const v = vistaArticulo({ id: articulo, foto, saldo, previa })
    if (v) vista = { ...v, nombre: v.tap.nombre, precio: v.tap.precio, descripcion: v.tap.descripcion, tonos: conTonos(articulo) }
  }

  const alternarOjito = () => {
    const nuevo = !oculto
    ojitoGuardado.guardar(nuevo)
    setOculto(nuevo)
  }

  const abrirDe = (tipo) => (id) => { play('buttonClick'); setAbierto({ tipo, id }); setPrevia(null); setNivelAva(null); setListo(false) }
  const cerrarArticulo = () => { setAbierto(null); setPrevia(null); setNivelAva(null); setListo(false); setVentana(null) }
  const irAEstante = (id) => { cerrarArticulo(); setEstante(id) }

  const cambiar = useCallback(async (llamada) => {
    setOcupado(true)
    const motivo = await llamada()
    if (!vivo.current) return
    setOcupado(false)
    if (motivo !== 'ok') avisoRef.current?.avisar('tie.cambio.error')
  }, [])
  const usarDe = (c) => (id) => { play('buttonClick'); cambiar(() => c.usar(id)) }
  const elegirTono = (tn) => {
    play('buttonClick')
    if (vista?.comprado) cambiar(() => canal.elegirTono(articulo, tn))
    else setPrevia(tn)
  }
  // El avatar: una sola piel por personaje (8½). Si tiene alguno de los dos artículos, la
  // piel se cambia en el servidor (gratis, vale para los dos); si no, es vista previa.
  const elegirTonoAva = (tn) => {
    play('buttonClick')
    if (vista?.tieneAlgo && vista.conPiel) { if (tn !== vista.tono) cambiar(() => avatares.elegirTono(vista.conPiel, tn)) }
    else setPrevia(tn)
  }
  const elegirNivelAva = (n) => { play('buttonClick'); setNivelAva(n); setListo(false) }
  // Lo que compra y usa la vista abierta: la base del tapete o del reverso; el artículo del nivel, en el avatar.
  const deLaVista = esAvatar ? vista?.articulo : articulo

  const cerrarVentana = useCallback(() => setVentana(null), [])
  const comprar = async () => {
    play('buttonClick')
    setVentana('comprando')
    // A3 · el recibo se toma de la vista de ANTES de pagar (nivel, piel elegida, ¿mejora?).
    const reciboAntes = esAvatar ? reciboAvatar(vista, hechos) : null
    let reloj
    const tope = new Promise((ok) => { reloj = setTimeout(() => ok(null), TOPE_COMPRA_MS) })
    const motivo = await Promise.race([canal.comprar(deLaVista, vista?.tono ?? null), tope])
    clearTimeout(reloj)
    if (!vivo.current) return
    const r = trasCompra(motivo)
    if (r === 'error') { setVentana('error'); return }
    if (r === 'listo' || r === 'sin_saldo') billetera?.refrescar?.()
    // El avatar: la ventana se queda abierta, en su estado de éxito (en vez del aviso «¡Listo!»).
    if (r === 'listo' && reciboAntes) { setRecibo(reciboAntes); setVentana('recibo'); return }
    setVentana(null)
    if (r === 'listo') {
      setListo(true)
      clearTimeout(relojListo.current)
      relojListo.current = setTimeout(() => setListo(false), AVISO_LISTO_MS)
    }
  }

  // ── La zona anclada de la vista del artículo ──────────────────────────────
  let cta = null
  let pie = null
  if (vista) {
    const enUsoPie = <p className="tie-enuso tie-enuso-pie" data-accion="tie-enuso">✓ {t('tie.en_uso')}</p>
    if (vista.cta === 'en_uso') {
      pie = listo
        ? <>{enUsoPie}<div className="tie-listo" role="status" data-accion="tie-listo">{t(esReverso ? 'tie.rev.listo' : 'tie.listo', { nombre: vista.nombre })}</div></>
        : enUsoPie
    } else if (vista.cta === 'usar') {
      cta = { etiqueta: t('tie.usar'), disabled: ocupado, onClick: () => usarDe(canal)(deLaVista) }
    } else {
      const falta = vista.cta === 'falta'
      cta = {
        etiqueta: t('tie.comprar', { precio: montoTexto(vista.precio) }),
        disabled: vista.cta !== 'comprar',
        caja: falta ? { tipo: CAJA.NOTA, texto: t('tie.falta', { n: montoTexto(vista.falta) }) } : { tipo: CAJA.NADA },
        onClick: () => { play('buttonClick'); setVentana('confirmar') },
      }
      if (falta) {
        pie = (
          <button type="button" className="tie-enlace" data-accion="tie-conseguir" onClick={() => irAEstante('monedas')}>
            {t('video.hoja.titulo')}
          </button>
        )
      }
    }
  }

  return (
    <PantallaChips
      titulo={vista ? (esReverso ? t('tie.rev.titulo', { nombre: vista.nombre }) : vista.titulo ?? vista.nombre) : t('lob.nav.tienda')}
      clase={`es-tienda${vista ? ' es-vitrina' : ''}`}
      cuenta={cuenta}
      saldo={saldo}
      estadoSaldo={billetera?.estado}
      recordado={billetera?.recordado ?? null}
      cobrando={billetera?.pendiente === true}
      aviso={aviso}
      onAvisoFin={onAvisoFin}
      saldoOculto={oculto}
      onOjito={alternarOjito}
      onVolver={vista ? cerrarArticulo : onVolver}
      onLobby={onLobby}
      cta={cta}
      pie={pie}
      avisoRef={avisoRef}
      raiz={{
        'data-tienda': vista ? 'vitrina' : estante,
        'data-tie-cargado': foto?.cargado ? '' : undefined,
        'data-tie-rev-cargado': fotoRev?.cargado ? '' : undefined,
        'data-tie-ava-cargado': fotoAva?.cargado ? '' : undefined,
      }}
    >
      {!vista && (
        <Estantes activo={estante} onElegir={(id) => { play('buttonClick'); irAEstante(id) }} onPronto={() => avisoRef.current?.avisar('lob.toast.pronto')} />
      )}
      {!vista && estante === 'monedas' && <EstanteMonedas onPronto={() => avisoRef.current?.avisar('lob.toast.pronto')} />}
      {!vista && estante === 'premium' && <EstantePremium premium={premium} onPronto={() => avisoRef.current?.avisar('lob.toast.pronto')} />}
      {!vista && estante === 'tapetes' && (
        <ListaTapetes foto={foto} ocupado={ocupado} onAbrir={abrirDe('tapete')} onUsar={usarDe(control)} />
      )}
      {!vista && estante === 'avatares' && (
        <ListaAvatares foto={fotoAva} hechos={hechos} ocupado={ocupado} onAbrir={abrirDe('avatar')} onUsar={usarDe(avatares)} />
      )}
      {vista && esAvatar && <VitrinaAvatar vista={vista} onTono={elegirTonoAva} onNivel={elegirNivelAva} />}
      {!vista && estante === 'reversos' && (
        <ListaReversos foto={fotoRev} ocupado={ocupado} onAbrir={abrirDe('reverso')} onUsar={usarDe(reversos)} />
      )}
      {vista && esReverso && (
        <section className="tie-vitrina" data-accion="tie-vitrina-reverso" data-rev={articulo} data-rev-tono={vista.tono ?? undefined}>
          <VitrinaReverso reverso={articulo} tono={vista.tono} tapete={foto?.enUso} tapeteTono={foto?.tono} />
          {vista.tonos && <SelectorTonoReverso reverso={articulo} tono={vista.tono} onElegir={elegirTono} />}
          <p className="tie-ficha">
            <span>{vista.descripcion}</span>
            {!vista.comprado && <span className="tie-precio"><ChipToken size="icon" />{montoTexto(vista.precio)} HC</span>}
            {vista.comprado && !vista.enUso && <span className="tie-comprado">{t(vista.gratis ? 'tie.gratis' : 'tie.comprado')}</span>}
          </p>
        </section>
      )}
      {vista && !esReverso && !esAvatar && (
        <section className="tie-vitrina" data-accion="tie-vitrina" data-tap={articulo}>
          <Vitrina tapete={articulo} tono={vista.tono} />
          {vista.tonos && <SelectorTono tapete={articulo} tono={vista.tono} onElegir={elegirTono} />}
          <p className="tie-ficha">
            <span>{vista.descripcion}</span>
            {!vista.comprado && <span className="tie-precio"><ChipToken size="icon" />{montoTexto(vista.precio)} HC</span>}
            {vista.comprado && !vista.enUso && <span className="tie-comprado">{t('tie.comprado')}</span>}
          </p>
        </section>
      )}
      {vista && ventana && (
        <Ventana estado={ventana} art={vista} saldo={saldo} recibo={ventana === 'recibo' ? recibo : null} onNo={cerrarVentana} onSi={comprar} />
      )}
    </PantallaChips>
  )
}
