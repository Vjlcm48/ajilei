import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import '../styles/tienda.css'

import PantallaChips from '../components/PantallaChips'
import Vitrina from '../components/Vitrina'
import ChipToken from '../components/ChipToken'
import { CAJA } from '../components/zonaAccionCore'
import { useIdioma } from '../hooks/useIdioma'
import { useSounds } from '../hooks/useSounds'
import { useTapetes } from '../hooks/useTapetes'
import { normalizarEstante, vistaArticulo, vistaReverso, vistaAvatar, reciboAvatar, trasCompra, teQuedaran, TOPE_COMPRA_MS } from '../hooks/tiendaCore'
import { TONOS, conTonos, montoTexto } from '../config/tapetes'
import { saldoOculto as ojitoGuardado } from '../lib/saldoOculto'
import VitrinaReverso, { SelectorTonoReverso } from '../components/VitrinaReverso'
import { useReversos } from '../hooks/useReversos'
import { reversoConTonos } from '../config/reversos'
import { sumarTextos } from '../config/textos'
import { TEXTOS_TIE_ES } from '../config/textos.tie.es'
import VitrinaAvatar, { ReciboAvatar } from '../components/VitrinaAvatar'
import { useAvatares, useHechos } from '../hooks/useAvatares'
import { esAvatarValido } from '../config/avatares'
import Escaparate from './TiendaEscaparate'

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
// ── TIE-2 · EL ESCAPARATE ───────────────────────────────────────────────────
// La barra 3 + 2 y los cinco estantes con estrella y cuadrícula viven en
// `TiendaEscaparate.jsx` (sustituyen a la fila de pestañas, las listas y las filas
// de antes). Tocar una tarjeta abre la vitrina de aquí; «Usar» usa por el canal.
// El estante Monedas lleva la tarjeta de videos (el contexto del video: `MarcoVideo`
// envuelve esta pantalla) y los packs, «Pronto»; Premium, sus planes, «Pronto».
//
// ── TIE-1b 1b-i · LOS REVERSOS ──────────────────────────────────────────────
// Segundo estante vivo, con su canal (`lib/controlReversos`, misma fábrica que el de
// los tapetes). Tocar su tarjeta abre
// `VitrinaReverso`: la carta grande sobre el tapete EN USO del jugador (D-8), con los
// tonos si los tiene. La ventana de compra es la misma, con el nombre y el precio del
// artículo abierto. `abierto` = `{ tipo: 'tapete' | 'reverso', id }`.
//
// ── TIE-1b 1b-ii · LOS AVATARES ─────────────────────────────────────────────
// Tercer estante vivo, con su canal (`lib/controlAvatares`, la misma fábrica). Tocar la
// tarjeta de un personaje abre `VitrinaAvatar` (V3, ajuste L-1).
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
        <Escaparate
          estante={estante}
          onElegir={(id) => { play('buttonClick'); irAEstante(id) }}
          foto={foto}
          fotoRev={fotoRev}
          fotoAva={fotoAva}
          hechos={hechos}
          saldo={saldo}
          oculto={oculto}
          ocupado={ocupado}
          premium={premium}
          onAbrir={{ tapete: abrirDe('tapete'), reverso: abrirDe('reverso'), avatar: abrirDe('avatar') }}
          onUsar={{ tapete: usarDe(control), reverso: usarDe(reversos), avatar: usarDe(avatares) }}
          onPronto={() => avisoRef.current?.avisar('lob.toast.pronto')}
        />
      )}
      {vista && esAvatar && <VitrinaAvatar vista={vista} onTono={elegirTonoAva} onNivel={elegirNivelAva} />}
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
