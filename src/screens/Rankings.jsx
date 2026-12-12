import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

// `rankings.css` DESPUÉS de la carcasa, que trae `salas.css`: así la hoja de la
// pantalla va detrás en la cascada.
import PantallaChips from '../components/PantallaChips'
import '../styles/rankings.css'
import FilaChips from '../components/FilaChips'
import MiniPerfil from '../components/MiniPerfil'
import Bandera from '../components/Bandera'
import { textoLugar } from '../lib/lugarCore'
import { esPropio } from '../components/miniPerfilCore'
import { IconoTrofeo } from '../components/IconosLobby'
import { useIdioma } from '../hooks/useIdioma'
import { inicialDe } from './salaEsperaCore'
import { PESTANA_INICIAL, cifraTexto, esTu, muestraFin, debeRefrescar } from './rankingsCore'
import { VENTANA_INICIAL, estadoConVentana as estadoDe, textoBandaConVentana as textoBanda, claveSub, textoCierra, desfaseDe } from './rankingsVentanaCore'
import { conVentana } from '../lib/rankingVentanaApi'
import { sumarTextos } from '../config/textos'
import { TEXTOS_RNK_ES } from '../config/textos.rnk.es'
import heptacoinUrl from '../assets/heptacoin.svg?no-inline'
import { ENLACE_PLAY } from '../lib/sumaCore'
import { iconoSumaMente64 as iconoSumaMente } from '../lib/sumaIconos'
import Avatar from '../components/Avatar'
import { useAvatarPropio, useAvataresDe } from '../hooks/useAvatares'
import CoronaPremium from '../components/Corona'

// ── RNK-1c · La pantalla «Rankings» ─────────────────────────────────────────
// Rector: AJILEI_RNK-1_Fase1c-i_v1.0.md §2.3. Autoridad visual: la lámina
// `laminas/rnk1` con V1 A (banda «Tu posición» fija al pie) y V3 B (filas de
// 56 px con podio), selladas por Victor el 2026-10-24.
//
// La carcasa es `PantallaChips` SIN botón dorado (`cta={null}`) y con la lista
// por dentro (`listaInterna`): barra, cabecera, pestañas, subtítulo y banda
// quietos; desplaza sólo la lista. La banda ocupa la zona anclada (`pie`).
//
// ── LO QUE PIDE Y CUÁNDO ────────────────────────────────────────────────────
// Al montar y en cada cambio de pestaña, `top` y `mio` A LA VEZ. Sin botón de
// refrescar. La respuesta se guarda con la clave de la petición que la pidió
// (pestaña + intento): si cambia la pestaña antes de que llegue, la vieja ni
// se pinta (la limpieza del efecto la descarta) ni se confunde con la nueva.
//
// ── RNK-1d · LA FRESCURA ────────────────────────────────────────────────────
// Rector: AJILEI_RNK-1_Fase1d_v1.0.md §2.3. Además, al volver al primer plano
// (`visibilitychange`) se vuelve a pedir la pestaña activa si su última
// consulta tiene un minuto o más (`debeRefrescar`). Es un refresco CALLADO: la
// respuesta entra con la clave que ya se ve, así que no pasa por «Cargando…»,
// las filas siguen montadas (`key` = username) y el `scrollTop` de la lista no
// se toca; si falla, se queda lo que había. Con la tarjeta abierta se refresca
// igual la lista de detrás. El escucha vive aquí y no en `App`: la pantalla es
// dueña de su frescura, y al desmontar se quita. Sin reloj mientras se ve.
//
// ── LO QUE NO HACE ──────────────────────────────────────────────────────────
// No calcula puestos ni franjas, no reordena y no recuerda la pestaña.
//
// ── RNK-1c-ii · EL MINI-PERFIL ──────────────────────────────────────────────
// Rector: AJILEI_RNK-1_Fase1c-ii_v1.0.md §2.2. Tocar cualquier fila abre la
// tarjeta de ese jugador (la tuya → la propia); tocar la banda abre la propia,
// también cuando dice «Gana tu primera mano para entrar». Una sola a la vez:
// es un estado de esta pantalla, no un `screen`. Si el jugador ya no existe,
// la tarjeta se va, el toast de la carcasa dice «Jugador no encontrado» y se
// vuelven a pedir `top` y `mio`. Al cerrar, el foco vuelve a lo que la abrió.
//
// ── RNK-1 1e · LA LÍNEA DE LA FAMILIA ───────────────────────────────────────
// Rector: AJILEI_RNK-1_Fase1e_v1.0.md §0 y §2.4 (Rankings v1.2 §6.7). Al final
// del top 100, en las dos pestañas y para TODOS, siempre: icono · «SumaMente»
// · «Ver en Google Play», que abre la ficha de Play en pestaña nueva. Ocupa el
// hueco que la 1c-i dejó reservado (`.rnk-premium`), sin cambiarle el alto.

// ── RNK-2 · LA VENTANA «DE SIEMPRE» · «ESTA SEMANA» ──────────────────────────
// Rector: AJILEI_RNK-2_T1_v1.0.md §0 y §2 B.3 (Rankings v1.3 §6.11). Una
// segunda fila de chips bajo las pestañas (el mismo `FilaChips`). Abre en «Esta
// semana», se conserva al cambiar de pestaña y no se recuerda entre entradas.
// Cambiar de ventana es estado de esta pantalla: no pasa por `App`, así que no
// cuenta entrada de SumaMente (§6.7.1). La API de la ventana
// (`lib/rankingVentanaApi.js`) envuelve la que llega por props; el mini-perfil
// sigue con la de siempre.
//
// «CIERRA EN…» (V1 C), dentro de la fila, a la derecha: con el `hasta` que trae
// `ranking_semana_mio` y la hora del servidor (`ahora()`, pedida a la vez: el
// desfase del reloj del teléfono no cuenta), en el instante en que llegó la
// respuesta. Sin reloj (§8.2): el rótulo cambia con cada consulta, también con
// la del primer plano. La semana nunca se calcula aquí (INV-91). Los textos
// viajan con el trozo (INV-84).
sumarTextos('es', TEXTOS_RNK_ES)

// El hueco de la corona Premium (O1): caja reservada e invisible detrás del
// nombre, para que el día que exista no mueva ninguno. Geometría de la lámina.
// TIE-1b 1b-iii · ya existe: con `premium` de la fila (la RPC, INV-97), la corona llena
// esa misma caja (INV-96); sin él, la caja sigue reservada e invisible.
function Corona({ premium = false }) {
  if (premium) return <CoronaPremium className="rnk-corona" />
  return (
    <svg className="rnk-corona" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z" />
    </svg>
  )
}

function Moneda() {
  return <img className="rnk-moneda" src={heptacoinUrl} alt="" draggable="false" />
}

// CFG-1 1b · la fila de dos líneas (§0-4): primera, el nombre (· tú) y la
// corona; segunda, la bandera y el lugar en tenue, que cede con «…». Sin país,
// el isotipo en tenue y nada más (INV-74). La fila sigue midiendo lo mismo.
function Lugar({ pais, estado }) {
  const texto = textoLugar(pais, estado)
  return (
    <span className="rnk-lugar">
      <Bandera pais={pais} />
      {texto ? <span className="rnk-lugar-t">{texto}</span> : null}
    </span>
  )
}

function Fila({ puesto, username, cifra, fortunas, yo, pais = null, estado = null, avatar = null, premium = false, onJugador, t }) {
  const podio = puesto <= 3
  return (
    <button
      type="button"
      className={`rnk-fila${podio ? ' es-podio' : ''}${yo ? ' es-yo' : ''}`}
      data-accion="rnk-fila"
      data-puesto={puesto}
      onClick={(e) => onJugador?.(username, e.currentTarget)}
    >
      <span className="rnk-pos">
        {podio ? <span className="rnk-medalla">{puesto}</span> : cifraTexto(puesto)}
      </span>
      <span className="rnk-av" aria-hidden="true"><Avatar avatar={avatar} inicial={inicialDe(username)} /></span>
      <span className="rnk-nom">
        <b>{username}</b>
        {yo && <span className="rnk-yo">{t('rnk.tu.yo')}</span>}
        <Corona premium={premium} />
        <Lugar pais={pais} estado={estado} />
      </span>
      <span className="rnk-cifra">
        {fortunas && <Moneda />}
        <span>{cifraTexto(cifra)}</span>
      </span>
    </button>
  )
}

const VENTANAS_CHIPS = ['siempre', 'semana']

export default function Rankings({
  api,
  cuenta,
  billetera = null,
  aviso = null,
  onAvisoFin,
  onVolver,
  onLobby,
}) {
  const { t } = useIdioma()
  const [pestana, setPestana] = useState(PESTANA_INICIAL)
  const [ventana, setVentana] = useState(VENTANA_INICIAL)
  const vapi = useMemo(() => conVentana(api), [api])
  const [intento, setIntento] = useState(0)
  const [respuesta, setRespuesta] = useState(null)
  // RNK-1c-ii · la tarjeta abierta (`{ username, inicial, propio }`) y lo que la abrió.
  const [perfil, setPerfil] = useState(null)
  const origen = useRef(null)
  const carcasa = useRef(null)

  const clave = `${pestana}:${ventana}:${intento}`
  // RNK-1d · cuándo se pidió por última vez cada pestaña (`Date.now()`).
  // RNK-2 · por pestaña × ventana.
  const ultimaConsulta = useRef({})
  // RNK-2 · `top`, `mio` y, en la semana, la hora del servidor, A LA VEZ.
  const pedir = useCallback((p, v, k) => Promise.all([
    vapi.top(p, v), vapi.mio(p, v), v === 'semana' ? vapi.ahora() : null,
  ]).then(([top, mio, servidor]) => {
    const recibida = Date.now()
    return { clave: k, ranking: p, ventana: v, top, mio, recibida, desfase: desfaseDe(servidor, recibida) }
  }), [vapi])
  useEffect(() => {
    let vigente = true
    ultimaConsulta.current[`${pestana}:${ventana}`] = Date.now()
    pedir(pestana, ventana, clave).then((r) => { if (vigente) setRespuesta(r) })
    return () => { vigente = false }
  }, [pedir, pestana, ventana, clave])

  // RNK-1d · la frescura al volver al primer plano (ver la cabecera). El
  // escucha lee la pestaña y la clave de ESTE render por referencia, para no
  // renovarse en cada cambio de pestaña.
  const vista = useRef({ pestana, ventana, clave })
  useEffect(() => { vista.current = { pestana, ventana, clave } })
  useEffect(() => {
    const alVolver = () => {
      if (document.visibilityState !== 'visible') return
      const { pestana: p, ventana: v, clave: k } = vista.current
      const ahora = Date.now()
      if (!debeRefrescar({ ultimaConsulta: ultimaConsulta.current[`${p}:${v}`], ahora })) return
      ultimaConsulta.current[`${p}:${v}`] = ahora
      pedir(p, v, k).then((nueva) => {
        if (vista.current.clave === k && estadoDe(nueva) !== 'sinred') setRespuesta(nueva)
      })
    }
    document.addEventListener('visibilitychange', alVolver)
    return () => document.removeEventListener('visibilitychange', alVolver)
  }, [pedir])

  // La respuesta de OTRA petición (la pestaña de antes, el intento de antes)
  // no vale: mientras llega la nueva, «Cargando…».
  const actual = respuesta?.clave === clave ? respuesta : null
  const estado = estadoDe(actual)
  // TIE-1b 1b-ii · los avatares (INV-95): el propio del canal; los de las filas, UNA
  // llamada a `avatares_de` por carga de la lista (solo los nombres que aún no pidió).
  const propio = useAvatarPropio()
  const avatarDe = useAvataresDe(estado === 'listo' ? actual.top.filas.map((f) => f.username) : null)
  const fortunas = pestana === 'fortunas'
  const usuario = cuenta?.username ?? ''
  const mio = estado === 'listo' || estado === 'vacio' ? actual.mio.mio : null
  const banda = estado === 'listo' || estado === 'vacio' ? textoBanda({ ranking: pestana, mio, ventana }) : null
  // RNK-2 · «Cierra en…», con la ventana que trajo `mio` (nunca calculada aquí),
  // contada en hora del servidor en el instante en que llegó.
  const cierra = ventana === 'semana' && (estado === 'listo' || estado === 'vacio')
    ? textoCierra(actual.mio.semana?.hasta, actual.recibida + actual.desfase) : null

  const onJugador = useCallback((username, el) => {
    origen.current = el ?? null
    setPerfil({ username, inicial: inicialDe(username), propio: esPropio(username, usuario) })
  }, [usuario])
  const cerrarPerfil = useCallback(() => {
    setPerfil(null)
    if (origen.current?.isConnected) origen.current.focus()
  }, [])
  const noHay = useCallback(() => {
    cerrarPerfil()
    carcasa.current?.avisar('rnk.perfil.nohay')
    setIntento((n) => n + 1)
  }, [cerrarPerfil])

  const opciones = [
    { id: 'maestros', etiqueta: <><IconoTrofeo className="rnk-ico" /><span>{t('rnk.pestana.maestros')}</span></> },
    { id: 'fortunas', etiqueta: <><Moneda /><span>{t('rnk.pestana.fortunas')}</span></> },
  ]
  const ventanas = VENTANAS_CHIPS.map((id) => ({ id, etiqueta: t(`rnk.ventana.${id}`) }))

  return (
    <PantallaChips
      titulo={t('rnk.titulo')}
      clase="es-rnk"
      cuenta={cuenta}
      saldo={billetera?.saldo ?? null}
      estadoSaldo={billetera?.estado}
      recordado={billetera?.recordado ?? null}
      cobrando={billetera?.pendiente === true}
      aviso={aviso}
      onAvisoFin={onAvisoFin}
      onVolver={onVolver}
      onLobby={onLobby}
      cta={null}
      listaInterna
      raiz={{ 'data-ranking': pestana, 'data-rnk-ventana': ventana, 'data-rnk-estado': estado }}
      avisoRef={carcasa}
      pie={(
        <section className="rnk-tu" data-accion="rnk-tu">
          <div className="rnk-tu-l">
            <span>{t('rnk.tu')}</span>
            {/* La línea reserva su alto con o sin frase (O1). */}
            <strong>{banda && mio ? t(banda.clave, banda.vars) : ' '}</strong>
          </div>
          {mio ? (
            <Fila
              puesto={mio.puesto} username={usuario} cifra={mio.cifra} fortunas={fortunas} yo premium={mio.premium === true}
              pais={cuenta?.pais ?? null} estado={cuenta?.estado ?? null} avatar={propio} onJugador={onJugador} t={t}
            />
          ) : banda ? (
            // Sin puntos todavía, la banda también abre tu tarjeta (§0).
            <button type="button" className="rnk-vacio" data-accion="rnk-tu-abre" onClick={(e) => onJugador(usuario, e.currentTarget)}>
              {t(banda.clave, banda.vars)}
            </button>
          ) : (
            <div className="rnk-hueco" aria-hidden="true" />
          )}
        </section>
      )}
    >
      <FilaChips
        titulo={t('rnk.titulo')}
        accion="rnk-pestana"
        claseChips="rnk-pestanas"
        opciones={opciones}
        valor={pestana}
        onChange={setPestana}
      />

      <FilaChips
        titulo={t('rnk.ventana')}
        accion="rnk-ventana"
        claseChips="rnk-ventanas"
        opciones={ventanas}
        valor={ventana}
        onChange={setVentana}
      >
        {/* «Cierra en…» dentro de la fila, tenue a la derecha; la caja existe
            también en «De siempre», vacía (O1). */}
        <span className="rnk-cierra" data-accion="rnk-cierra">{cierra ? t(cierra.clave, cierra.vars) : ' '}</span>
      </FilaChips>

      {/* ANU-1 · la caja la reserva el subtítulo más largo, en las dos pestañas y las dos
          ventanas: cambiar de una a otra no mueve la lista (O1, `rankings.css`). */}
      <p className="rnk-sub" data-reserva={t('rnk.sub.fortunas.semana')}>{t(claveSub(pestana, ventana))}</p>

      <div className="rnk-lista sal-desplaza" data-accion="rnk-lista">
        <div className="rnk-cab-lista" aria-hidden="true">
          <span>{t('rnk.col.puesto')}</span>
          <span>{t('rnk.col.jugador')}</span>
          <span>{t(fortunas ? 'rnk.col.hc' : 'rnk.col.puntos')}</span>
        </div>

        {estado === 'cargando' && <p className="rnk-estado" role="status">{t('rnk.cargando')}</p>}

        {estado === 'sinred' && (
          <div className="rnk-estado" role="status">
            <p>{t('rnk.sinred')}</p>
            <button type="button" className="rnk-reintentar" data-accion="rnk-reintentar" onClick={() => setIntento((n) => n + 1)}>
              {t('ia.retar.saldo.reintentar')}
            </button>
          </div>
        )}

        {estado === 'listo' && (
          <>
            <ol className="rnk-filas">
              {actual.top.filas.map((f) => (
                <li key={f.username}>
                  <Fila
                    puesto={f.puesto}
                    username={f.username}
                    cifra={f.cifra}
                    fortunas={fortunas}
                    yo={f.esTu || esTu(f, usuario)}
                    pais={f.pais}
                    estado={f.estado}
                    avatar={f.esTu || esTu(f, usuario) ? propio : avatarDe(f.username)}
                    premium={f.premium === true}
                    onJugador={onJugador}
                    t={t}
                  />
                </li>
              ))}
            </ol>
            {/* Ajuste A (M-4): sólo con la lista llena, 100 filas exactas. */}
            {muestraFin(actual.top.filas) && <p className="rnk-fin">{t('rnk.fin')}</p>}
            {/* El hueco reservado en la 1c-i (O1), con la línea de la familia (1e). */}
            <div className="rnk-premium">
              <a
                className="rnk-familia"
                data-accion="sumamente"
                href={ENLACE_PLAY}
                target="_blank"
                rel="noopener noreferrer"
                // CFG-1 1a · INV-45: abre otra app (la tienda); el toque es suyo.
                data-sin-pantalla-completa=""
                aria-label={t('rnk.suma.linea')}
              >
                <img src={iconoSumaMente} alt="" draggable="false" />
                <b>{t('rnk.suma.titulo')}</b>
                <span>{t('rnk.suma.boton')}</span>
              </a>
            </div>
          </>
        )}
      </div>

      {perfil && (
        <MiniPerfil
          key={perfil.username}
          api={api}
          username={perfil.username}
          inicial={perfil.inicial}
          avatar={perfil.propio ? null : avatarDe(perfil.username)}
          propio={perfil.propio}
          correo={perfil.propio ? (cuenta?.correo ?? '') : ''}
          onCerrar={cerrarPerfil}
          onNoHay={noHay}
          onEditar={perfil.propio && cuenta?.abrirPerfil ? cuenta.abrirPerfil : undefined}
        />
      )}
    </PantallaChips>
  )
}
