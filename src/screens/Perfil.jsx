import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import PantallaChips from '../components/PantallaChips'
import '../styles/perfil.css'

import Bautizo from './Bautizo'
import Bandera from '../components/Bandera'
import CambiarCorreo from '../components/CambiarCorreo'
// PES-1 §3-B · la API del correo viaja con la pantalla, y se resuelve una vez.
import { correoApi } from '../lib/correoApi'
import { simulacionCorreo } from '../dev/correoFalso'
import { SoundButton } from '../components/SoundButton'
import { useIdioma } from '../hooks/useIdioma'
import { useCambioCorreo } from '../hooks/useCambioCorreo'
import { enmascararCorreo } from '../hooks/lobbyCore'
import { inicialDe } from './salaEsperaCore'
import { PAISES } from '../config/paises'
import { ESTADOS_VE } from '../config/estados'
import { buscarPaises, textoLugar, paisDe, DIASPORA } from '../lib/lugarCore'
import { fechaCorta } from '../lib/perfilApi'
import Avatar from '../components/Avatar'
import { useAvatarPropio, useAvatares, useHechos } from '../hooks/useAvatares'
import { celdasPerfil } from '../hooks/avataresCore'
import { NombreConCorona } from '../components/Corona'

// ── CFG-1 1b · La pantalla de perfil ────────────────────────────────────────
// Rector: AJILEI_CFG-1_Fase1b_v1.0.md §2.5–§2.6, con lo decidido por Victor
// (§0): V1-A, V3-A, la fila «Correo · Pronto» y el avatar sin columna (V4).
// Autoridad visual: la lámina `laminas/cfg1b` (`perfil.jsx`), copiada y
// recableada a `cuenta`. Lo que no se copia es lo de las variantes no
// elegidas (V1-B, V3-B, V7-B/C) y los mandos de la lámina.
//
// LA CARCASA ES `PantallaChips` (familia `.sal`): barra, ⚙, flecha y casa de
// siempre. La flecha deshace un paso (el selector vuelve a las filas, el
// estado vuelve al país) y desde las filas vuelve a la pantalla de ORIGEN
// (`onVolver`, lo decide `App` con su `desde`); la casa va al lobby.
//
// QUÉ SE GUARDA Y CUÁNDO (§0-1). El país y el estado se guardan solos al
// elegir (`cuenta.cambiarLugar`), con el toast «Guardado»; al elegir
// Venezuela la lista de estados sale enseguida, con «Sin estado» arriba y
// marcado (V3-A, §0-2). El nombre tiene su propia confirmación: es el Bautizo
// real en modo edición, con el freno de 30 días dentro (`Bautizo.jsx`).
//
// SIN PAÍS («Prefiero no decirlo», §0-10) el país queda vacío y se ve el
// isotipo de AJILEI en tenue.
//
// CFG-1 1d · EL CORREO. La fila lo enseña enmascarado (Decisión 2 del STOP-0) y
// abre `CambiarCorreo`, donde va completo. Entre pedir el cambio y confirmarlo
// dice «Pendiente» con la dirección nueva, hasta que el código vence.

function Chev() { return <span className="lob-chev" aria-hidden="true">›</span> }

// ── V4 · el avatar ─────────────────────────────────────────────────────────
// La cuadrícula ES la de AVA-1. TIE-1b 1b-ii (decisión 6 del rector, geometría igual): la
// primera celda es el círculo de hoy (`inicial`), después los personajes comprados, en el
// orden del catálogo (tocar = usar: el animado si lo tiene, si no el estático), y las
// celdas que sobran hasta ocho son «+», que abre el estante Avatares. La marcada es la que
// está en uso. Con más de siete comprados, la cuadrícula crece de fila en fila.
// A3-2 (Victor): tocar el personaje EN USO (el del ✓) abre su vitrina en la tienda, con su
// tono y su nivel (`onVitrina(base)`), como la fila «Tapetes» del ⚙ abre la tienda. La
// inicial en uso no tiene vitrina: no hace nada, como antes.
function Avatares({ inicial, foto, hechos, ocupado, onUsar, onTienda, onVitrina, t }) {
  const { celdas, mas } = celdasPerfil(foto, hechos)
  return (
    <div className="pf-avatares">
      <div className="pf-av-rejilla" role="radiogroup" aria-label={t('perfil.fila.avatar')}>
        {celdas.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`pf-av-celda${c.enUso ? ' is-elegida' : ''}`}
            role="radio"
            aria-checked={c.enUso}
            data-accion={c.id === 'inicial' ? 'pf-av-inicial' : `pf-av-${c.id}`}
            disabled={ocupado && !c.enUso}
            onClick={c.enUso ? (c.id === 'inicial' ? undefined : () => onVitrina(c.id)) : () => onUsar(c.articulo)}
          >
            <span className="pf-av pf-av-c"><Avatar avatar={c.avatar} inicial={inicial} /></span>
            {c.enUso && <span className="pf-av-marca" aria-hidden="true">✓</span>}
          </button>
        ))}
        {Array.from({ length: mas }, (_, i) => (
          <button key={`mas${i}`} type="button" className="pf-av-celda is-hueco" data-accion="pf-av-mas" aria-label={t('perfil.avatar.pronto')} onClick={onTienda}>
            <span className="pf-av pf-av-c" aria-hidden="true">+</span>
          </button>
        ))}
      </div>
      <p className="pf-av-pronto"><span>{t('perfil.avatar.pronto')}</span></p>
    </div>
  )
}

function Opcion({ elegida, onElegir, children, accion, pais }) {
  return (
    <button
      type="button"
      className={`pf-op${elegida ? ' is-elegida' : ''}`}
      role="option"
      aria-selected={elegida}
      data-accion={accion}
      data-pais={pais}
      onClick={onElegir}
    >
      {children}
      <span className="pf-op-marca" aria-hidden="true">{elegida ? '✓' : ''}</span>
    </button>
  )
}

// ── V3-A · el país: buscador fijo, la diáspora, «Prefiero no decirlo» ──────
function ElegirPais({ pais, busqueda, setBusqueda, guardando, onElegir, t }) {
  const campo = useRef(null)
  const vacia = busqueda.trim() === ''
  const res = vacia ? [] : buscarPaises(busqueda)
  const marcado = guardando !== undefined ? guardando : pais
  const fila = (p, lazy) => (
    <Opcion key={p.c} pais={p.c} accion="pf-op" elegida={marcado === p.c} onElegir={() => onElegir(p.c)}>
      <Bandera pais={p.c} lazy={lazy} />
      <span className="pf-op-n">{p.n}</span>
    </Opcion>
  )
  return (
    <>
      <div className="pf-buscar">
        <input
          ref={campo}
          id="pf-buscar"
          className="pf-campo"
          type="search"
          inputMode="search"
          enterKeyHint="search"
          autoComplete="off"
          autoCorrect="off"
          spellCheck="false"
          placeholder={t('perfil.lugar.buscar')}
          aria-label={t('perfil.lugar.buscar')}
          aria-controls="pf-lista"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        {!vacia && (
          <button
            type="button"
            className="pf-borrar"
            data-accion="pf-borrar"
            aria-label={t('perfil.lugar.borrar')}
            onClick={() => { setBusqueda(''); campo.current?.focus() }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" focusable="false">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        )}
      </div>
      <div
        className="pf-lista sal-desplaza"
        id="pf-lista"
        role="listbox"
        aria-label={t('perfil.lugar.paises')}
        aria-busy={guardando !== undefined}
        data-accion="pf-lista"
      >
        {vacia && (
          <>
            <Opcion accion="pf-op-nada" elegida={marcado === null} onElegir={() => onElegir(null)}>
              <Bandera pais={null} />
              <span className="pf-op-n">{t('perfil.lugar.nada')}</span>
            </Opcion>
            <p className="pf-grupo">{t('perfil.lugar.diaspora')}</p>
            {DIASPORA.map((c) => fila(paisDe(c), false))}
            <p className="pf-grupo">{t('perfil.lugar.todos')}</p>
            {PAISES.map((p) => fila(p, true))}
          </>
        )}
        {!vacia && res.map((p) => fila(p, true))}
        {!vacia && res.length === 0 && <p className="pf-vacio" role="status">{t('perfil.lugar.vacio')}</p>}
      </div>
    </>
  )
}

// ── V3-A · el estado de Venezuela, con «Sin estado» arriba ─────────────────
function ElegirEstado({ estado, guardando, onElegir, t }) {
  const venezuela = paisDe('VE').n
  const marcado = guardando !== undefined ? guardando : estado
  return (
    <div
      className="pf-lista sal-desplaza"
      id="pf-lista"
      role="listbox"
      aria-label={t('perfil.lugar.estados', { pais: venezuela })}
      aria-busy={guardando !== undefined}
      data-accion="pf-lista"
    >
      <p className="pf-paso"><Bandera pais="VE" /><span>{t('perfil.lugar.estado', { pais: venezuela })}</span></p>
      <Opcion accion="pf-op-sinestado" elegida={!marcado} onElegir={() => onElegir(null)}>
        <span className="pf-op-n">{t('perfil.lugar.sin_estado')}</span>
      </Opcion>
      {ESTADOS_VE.map((x) => (
        <Opcion key={x.c} accion="pf-op-estado" elegida={marcado === x.c} onElegir={() => onElegir(x.c)}>
          <span className="pf-op-n">{x.n}</span>
        </Opcion>
      ))}
    </div>
  )
}

// ── La cabecera: el círculo, el nombre y el lugar ──────────────────────────
// TIE-1b 1b-iii · `premium` (el `esPremium` de `App`, de `mi_premium()`): la corona junto al
// nombre, fuera del «…» (INV-96); el nombre cede y la cabecera no crece (Δ = 0, lámina).
function Cabecera({ cuenta, premium = false }) {
  const propio = useAvatarPropio()
  const lugar = textoLugar(cuenta.pais, cuenta.estado)
  return (
    <section className="pf-cab" data-accion="pf-cab">
      <div className="pf-av pf-av-grande" aria-hidden="true"><Avatar avatar={propio} inicial={inicialDe(cuenta.username)} eager /></div>
      {premium
        ? <b className="pf-nom pf-trunca con-corona"><NombreConCorona nombre={cuenta.username} /></b>
        : <b className="pf-nom pf-trunca">{cuenta.username}</b>}
      <span className="pf-lugar">
        <Bandera pais={cuenta.pais} />
        {lugar ? <span className="pf-trunca">{lugar}</span> : null}
      </span>
    </section>
  )
}

// ── V1-A · filas que abren su editor ───────────────────────────────────────
function Filas({ cuenta, correoPropio, pendiente, abrir, t }) {
  const propio = useAvatarPropio()
  const lugar = textoLugar(cuenta.pais, cuenta.estado)
  const correo = enmascararCorreo(correoPropio)
  const hasta = cuenta.proximoCambio instanceof Date ? cuenta.proximoCambio : null
  return (
    <div className="pf-filas">
      <SoundButton className="lob-fila pf-fila" data-accion="pf-fila-avatar" onClick={() => abrir('avatar')}>
        <span className="pf-fila-l">{t('perfil.fila.avatar')}</span>
        <span className="pf-valor"><span className="pf-av pf-av-mini" aria-hidden="true"><Avatar avatar={propio} inicial={inicialDe(cuenta.username)} /></span></span>
        <Chev />
      </SoundButton>
      <SoundButton className="lob-fila pf-fila" data-accion="pf-fila-nombre" onClick={() => abrir('nombre')}>
        <span className="pf-fila-l">{t('perfil.fila.nombre')}</span>
        <span className="pf-valor pf-valor-2">
          <span className="pf-trunca">{cuenta.username}</span>
          {hasta && <small>{t('perfil.proximo', { fecha: fechaCorta(hasta) })}</small>}
        </span>
        <Chev />
      </SoundButton>
      <SoundButton className="lob-fila pf-fila" data-accion="pf-fila-pais" onClick={() => abrir('pais')}>
        <span className="pf-fila-l">{t('perfil.fila.lugar')}</span>
        <span className="pf-valor">
          {cuenta.pais ? <Bandera pais={cuenta.pais} /> : null}
          <span className={`pf-trunca${lugar ? '' : ' pf-tenue'}`}>{lugar || t('perfil.sin_elegir')}</span>
        </span>
        <Chev />
      </SoundButton>
      {/* El correo enmascarado (§0-5, Decisión 2 de la 1d). Sin correo, la
          fila reserva su caja (O1). */}
      <SoundButton className="lob-fila pf-fila" data-accion="pf-fila-correo" onClick={() => abrir('correo')}>
        <span className="pf-fila-l">{t('perfil.fila.correo')}</span>
        {pendiente ? (
          <span className="pf-valor pf-valor-2">
            <span className="pf-trunca">{t('perfil.correo.pendiente', { correo: enmascararCorreo(pendiente.nuevo) })}</span>
            <small>{t('perfil.correo.pendiente_2')}</small>
          </span>
        ) : (
          <span className="pf-valor"><span className="pf-trunca">{correo || ' '}</span></span>
        )}
        <Chev />
      </SoundButton>
    </div>
  )
}

const TITULO = { inicio: 'perfil.titulo', nombre: 'perfil.titulo', correo: 'perfil.titulo', avatar: 'perfil.fila.avatar', pais: 'perfil.fila.lugar', estado: 'perfil.fila.lugar' }

const apiCorreo = simulacionCorreo() ?? correoApi

export default function Perfil({ cuenta, billetera, aviso, onAvisoFin, onVolver, onLobby, premium = false, avatares = null, onEstanteAvatares, onVitrinaAvatar }) {
  const { t } = useIdioma()
  const [sub, setSub] = useState('inicio')
  // TIE-1b 1b-ii · la cuadrícula del avatar: lo comprado (el canal) y los hechos.
  const fotoAv = useAvatares(avatares)
  const hechosAv = useHechos(sub === 'avatar' && Object.keys(fotoAv?.comprados ?? {}).some((a) => a.endsWith('.animado')))
  const [usandoAv, setUsandoAv] = useState(false)
  const [busqueda, setBusqueda] = useState('')
  // El estado vino de elegir Venezuela en la lista: la flecha vuelve a ella.
  const [desdePais, setDesdePais] = useState(false)
  // Lo que se está guardando (`undefined` = nada): la opción tocada se queda
  // marcada mientras el servidor contesta.
  const [guardando, setGuardando] = useState(undefined)
  const toast = useRef(null)
  const avisar = (clave, vars) => toast.current?.avisar(clave, vars)
  const cambioCorreo = useCambioCorreo(apiCorreo, cuenta.correo)

  const abrir =(s) => { setBusqueda(''); setDesdePais(false); setSub(s) }
  const volver = () => {
    if (sub === 'estado' && desdePais) return abrir('pais')
    if (sub !== 'inicio') return abrir('inicio')
    onVolver?.()
  }

  const guardar = async (pais, estado, despues) => {
    if (guardando !== undefined) return
    setGuardando(pais)
    const r = await cuenta.cambiarLugar(pais, estado)
    setGuardando(undefined)
    if (!r.ok) { avisar('perfil.error'); return }
    despues()
  }
  // Venezuela se guarda ya (con el estado vacío) y abre los estados; los
  // demás se guardan y vuelven a las filas.
  const elegirPais = (c) => guardar(c, null, () => {
    if (c === 'VE') { setBusqueda(''); setDesdePais(true); setSub('estado'); return }
    abrir('inicio')
    avisar('perfil.guardado')
  })
  const elegirEstado = (c) => {
    if (guardando !== undefined) return
    setGuardando(c)
    cuenta.cambiarLugar('VE', c).then((r) => {
      setGuardando(undefined)
      if (!r.ok) { avisar('perfil.error'); return }
      abrir('inicio')
      avisar('perfil.guardado')
    })
  }

  const confirmarNombre = async (nuevo) => {
    const r = await cuenta.cambiarNombre(nuevo)
    if (r.ok) avisar('perfil.listo', { nombre: nuevo })
    return r
  }

  const lista = sub === 'pais' || sub === 'estado'
  return (
    <PantallaChips
      titulo={t(TITULO[sub])}
      clase={`es-perfil${lista ? ' es-lista' : ''}`}
      cuenta={cuenta}
      saldo={billetera?.saldo ?? null}
      estadoSaldo={billetera?.estado}
      recordado={billetera?.recordado ?? null}
      cobrando={billetera?.pendiente === true}
      aviso={aviso}
      onAvisoFin={onAvisoFin}
      onVolver={volver}
      onLobby={onLobby}
      cta={null}
      listaInterna={lista}
      raiz={{ 'data-perfil': sub }}
      avisoRef={toast}
    >
      {!lista && sub !== 'avatar' && <Cabecera cuenta={cuenta} premium={premium} />}
      {!lista && sub !== 'avatar' && <Filas cuenta={cuenta} correoPropio={cambioCorreo.correo} pendiente={cambioCorreo.pendiente} abrir={abrir} t={t} />}
      {sub === 'avatar' && (
        <section className="pf-sec pf-sec-avatar">
          <Avatares
            inicial={inicialDe(cuenta.username)} foto={fotoAv} hechos={hechosAv} ocupado={usandoAv} t={t}
            onUsar={async (articulo) => {
              if (!avatares || usandoAv) return
              setUsandoAv(true)
              const motivo = await avatares.usar(articulo)
              setUsandoAv(false)
              if (motivo !== 'ok') avisar('perfil.error')
            }}
            onTienda={() => onEstanteAvatares?.()}
            onVitrina={(base) => onVitrinaAvatar?.(base)}
          />
        </section>
      )}
      {sub === 'pais' && (
        <ElegirPais pais={cuenta.pais} busqueda={busqueda} setBusqueda={setBusqueda} guardando={guardando} onElegir={elegirPais} t={t} />
      )}
      {sub === 'estado' && <ElegirEstado estado={cuenta.estado} guardando={guardando} onElegir={elegirEstado} t={t} />}

      {/* El editor del nombre: el Bautizo real en modo edición, en `body`
          (fuera de `.sal-cuerpo`, que es un contexto de apilamiento por
          debajo de la barra). */}
      {sub === 'nombre' && createPortal(
        <Bautizo
          modo="edicion"
          actual={cuenta.username}
          bloqueadoHasta={cuenta.proximoCambio instanceof Date ? cuenta.proximoCambio : null}
          onComprobar={cuenta.comprobarNombre}
          onConfirmar={confirmarNombre}
          onCancelar={() => abrir('inicio')}
        />,
        document.body,
      )}
      {sub === 'correo' && createPortal(
        <CambiarCorreo
          api={apiCorreo}
          actual={cambioCorreo.correo}
          pendiente={cambioCorreo.pendiente}
          onPedido={cambioCorreo.alPedir}
          onCompletado={(correo) => {
            cambioCorreo.alCompletar(correo)
            abrir('inicio')
            avisar('perfil.correo.listo', { correo })
          }}
          onCerrar={() => abrir('inicio')}
        />,
        document.body,
      )}
    </PantallaChips>
  )
}
