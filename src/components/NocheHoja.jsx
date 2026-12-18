import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useIdioma } from '../hooks/useIdioma'
import { atributosHoja } from '../hooks/lobbyCore'
import { IconoPersonas } from './IconosLobby'
import { SoundButton } from './SoundButton'
import { diaSemana, minutosHasta, ventanaHoja } from '../lib/nocheCore'

// ── NOC-2 · lámina · La hoja corta de la Noche ──────────────────────────────
// Rector: AJILEI_NOC-2_Lamina_v1.0.md §2.2 y los ajustes del STOP-L. La abre la franja
// del lobby (`NocheFranja`), viaja con ella en el trozo `noche` y no entra en la entrada.
//
// ES LA HOJA DEL ⚙ POR SUS PIEZAS, NO POR SU COMPONENTE. `HojaConfiguracion` trae su
// título y sus filas cableados y nace bajo el ⚙; de ella se reutilizan el velo
// (`.lob-velo`, cierra al tocar fuera), la caja (`.lob-hoja`: fondo, radio, techo de
// alto, movimiento reducido) y `atributosHoja`; el hilo es el dorado de las ventanas de
// la app (`noche.css`). Lo propio de su marco: se CENTRA sobre el velo (ajuste 8), lleva la
// ✕ de las ventanas emergentes (ajuste 9) y, mientras está abierta,
// la burbuja de Mia se esconde (`noche.css`). NO pone `lobby-hoja-abierta` en el <body>:
// esa clase dice a Mia que está abierta la hoja del ⚙ (Mia.jsx D-15).
// Portal a `main.lobby`: la franja vive en una ranura absoluta y la caja se ancla a la
// pantalla, como la del ⚙.
//
// Como la del ⚙: se monta cerrada, se fuerza el cálculo y se abre en el fotograma
// siguiente; al abrir, el foco entra en el título (sin anillo: no lo puso el jugador);
// al cerrar, vuelve a la franja; `Escape` cierra.
//
// TODO EN LA HORA DEL APARATO (ajuste 6): las horas, el día de la semana («Todos los
// domingos» en Sídney) y la casilla sólida de la tira salen del día civil en que empieza
// la ventana para este aparato. Ni una palabra de ninguna ciudad.
//
// LA TANDA (AJILEI_NOC-2_Tanda_v1.0.md §2): el fin de la próxima es `proxima_hasta` del
// servidor (`nocheCore.ventanaHoja`), sin suponer 4 h; el «Quedan…» cuenta contra el `ahora`
// del servidor que le pasa la franja; el botón llama a `onJugarPvP` del lobby (`onJugar`).

const MARCA = '\u0000resto\u0000'

export default function NocheHoja({ abierta, onCerrar, onJugar, origenRef, momento, fila, ahora, formatos }) {
  const { t } = useIdioma()
  const [raiz, setRaiz] = useState(null)
  const [armada, setArmada] = useState(false)
  const visible = abierta && armada && !!raiz
  const hojaRef = useRef(null)
  const tituloRef = useRef(null)
  const estuvoAbierta = useRef(false)

  useLayoutEffect(() => { setRaiz(origenRef.current?.closest('.lobby') ?? null) }, [origenRef])
  useLayoutEffect(() => {
    if (!raiz) return undefined
    hojaRef.current?.getBoundingClientRect()
    const id = requestAnimationFrame(() => setArmada(true))
    return () => cancelAnimationFrame(id)
  }, [raiz])

  useEffect(() => {
    if (visible) { estuvoAbierta.current = true; tituloRef.current?.focus() }
    else if (estuvoAbierta.current) { estuvoAbierta.current = false; origenRef.current?.focus() }
  }, [visible, origenRef])

  useEffect(() => {
    if (!visible) return undefined
    const alPulsar = (e) => { if (e.key === 'Escape') onCerrar?.() }
    document.addEventListener('keydown', alPulsar)
    return () => document.removeEventListener('keydown', alPulsar)
  }, [visible, onCerrar])

  if (!raiz) return null

  // La ventana: la encendida es la de la fila; la próxima, `proxima_desde`/`proxima_hasta`
  // del servidor (D-6 de la lámina, cerrado en la tanda).
  const encendida = momento.momento === 'encendida'
  const { desde, fin } = ventanaHoja(momento, fila)
  const dia = diaSemana(desde, formatos.zona)
  const dias = t('noc.hoja.dias.plural').split(',')[dia]
  // La tira va de lunes a domingo: el lunes es el 1.
  const casilla = (dia + 6) % 7

  // El tablero, con el nombre con que sale hoy en Rankings (ajuste 10).
  const tablero = t('rnk.pestana.maestros')

  let titulo, sub, l1, l3
  if (encendida) {
    titulo = t('noc.hoja.enc.titulo')
    sub = t(formatos.clave('noc.hoja.enc.sub', fin), { fin: formatos.hora(fin) })
    l1 = t('noc.hoja.enc.l1', { tablero })
    // «Quedan…»: el contador de la franja, contra el `ahora` del servidor, en su caja de ancho
    // reservado. La franja despierta cada minuto mientras esta hoja está abierta.
    const [antes, despues = ''] = t('noc.hoja.enc.l3', { resto: MARCA }).split(MARCA)
    l3 = <>{antes}<b className="noc2-resto">{formatos.resto(minutosHasta(fin, ahora))}</b>{despues}</>
  } else {
    titulo = t('noc.hoja.titulo')
    sub = t('noc.hoja.sub', { dias })
    l1 = t('noc.hoja.l1', { dias, tablero, ...formatos.rango(desde, fin) })
    l3 = t('noc.hoja.proxima', { fecha: formatos.fecha(desde) })
  }

  const letras = t('noc.hoja.dias').split(',')

  return createPortal(
    <>
      <div className={`lob-velo noc2-velo${visible ? ' is-on' : ''}`} onClick={() => onCerrar?.()} aria-hidden="true" />
      <aside
        ref={hojaRef}
        className={`lob-hoja noc2-hoja${visible ? ' is-on' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="noc2-hoja-t"
        data-noc-hoja={encendida ? 'encendida' : 'proxima'}
        {...atributosHoja(visible)}
      >
        {/* Ajuste 9 · la ✕ de las ventanas emergentes (la del mini-perfil, `.mp-cerrar`:
            44 × 44 en la esquina). Cierra como el velo y `Escape`. */}
        <button type="button" className="mp-cerrar" data-accion="noc-cerrar" aria-label={t('noc.hoja.cerrar')} onClick={() => onCerrar?.()}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
            aria-hidden="true" focusable="false">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
        <div className="noc2-cab">
          <span className="noc2-pas noc2-pas-grande" aria-hidden="true">{t('noc.sello')}</span>
          <div className="noc2-cab-txt">
            <h2 id="noc2-hoja-t" className="noc2-titulo" tabIndex={-1} ref={tituloRef}>{titulo}</h2>
            <p className="noc2-sub">{sub}</p>
          </div>
        </div>

        {/* La semana: solo la casilla del día de la Noche en sólido, que se enciende
            0,25 s después de abrir. */}
        <ol className="noc2-semana" aria-hidden="true">
          {letras.map((d, i) => <li key={i} className={`noc2-dia${i === casilla ? ' es-s' : ''}`}>{d}</li>)}
        </ol>

        <p className="noc2-linea">{l1}</p>
        <p className="noc2-linea">{t('noc.hoja.l2')}</p>
        <p className="noc2-linea noc2-gris">{l3}</p>

        {/* El MISMO «Jugar contra jugadores» del lobby: sus clases, su icono, su caja, su
            `SoundButton` (el clic) y su manejador (`onJugar` cierra y llama a `onJugarPvP`). */}
        <SoundButton type="button" className="lob-cta-jugadores noc2-cta" data-accion="noc-jugar-pvp" onClick={onJugar}>
          <IconoPersonas className="lob-cta-ico" />
          <span>{t('lob.cta.pvp')}</span>
        </SoundButton>

        {/* Ajuste 11b · el brillo que recorre el hilo, solo con la Noche encendida
            (`noche.css`). Decorado: fuera del flujo y de la lectura. */}
        {encendida && <span className="noc2-brillo" aria-hidden="true" />}
      </aside>
    </>,
    raiz,
  )
}
