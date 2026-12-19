// ── GEN-1 · El trozo de la invitación: la llamada del lobby y la hoja «Tu enlace» ──
// Rector: AJILEI_GEN-1_Lamina_v1.0.md §2 (lobby, enlace, enlace-tope, avisos) y §3.5–3.6, con
// los ajustes del STOP-L (V2-a; sin escalera; el aviso del amigo).
// Viaja en su trozo (`trozos.gen`), con sus textos (`textos.gen.es.js`) y su hoja de estilos
// (`invitar.css`): de la entrada no viaja nada (INV-84). El lobby lo pide y monta lo que exporta.
//
//   FilaInvitar     V2 a (sellada) · la fila tocable bajo la frase de la Noche
//   BotonInvitar    el respaldo de la fila en A′ (1024×768): el acceso de la cabecera
//   default         la hoja «Tu enlace», centrada, con el hilo dorado y la ✕ de NOC-2
//   AvisoInvitacion al entrar al lobby: el aviso de la invitación recibida (toast) y el cobro
//                   por los amigos que ya jugaron (aviso de saldo de ECO-1c)
// La API (`apiInvitar`) vive en `lib/invitarApi.js`, que solo importa este trozo.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import '../styles/invitar.css'
import { sumarTextos } from '../config/textos'
import { TEXTOS_GEN_ES } from '../config/textos.gen.es'
import { useIdioma } from '../hooks/useIdioma'
import { atributosHoja } from '../hooks/lobbyCore'
import { compartir } from '../lib/compartir'
import { copiarTexto } from '../lib/copiarTexto'
import { apiInvitar, avisoDePendientes, claveAviso, lineaYaJuegan, TOPE_INV } from '../lib/invitarApi'
import { gastarInvDeLaVisita, invDeLaVisita } from '../lib/origen'
import { IconoCompartir } from './IconosSalas'
import { SoundButton } from './SoundButton'

sumarTextos('es', TEXTOS_GEN_ES)

// Una lectura de pendientes a la vez (el doble montaje de StrictMode no la duplica), y si la
// marca «visto» falla, el aviso no se repite en lo que queda de sesión (ficha, B.1 3).
let pidiendo = false
let marcaFallida = false

/**
 * Al entrar al lobby, una vez. No pinta nada:
 *   · la invitación que trajo esta visita (`?inv=`): si toca, le pasa al lobby la clave del
 *     aviso (el toast es el del lobby): «Ese enlace es el tuyo» o «Esta cuenta ya cobró…»;
 *   · los amigos que ya jugaron su primera mano (`mis_invitaciones().pendientes`): el servidor ya
 *     le pagó; se lee el saldo (que ya lo incluye) y se le pasa a `App` con UN aviso de saldo
 *     agrupado: «+1.000 HC · Carmen ya jugó su primera mano» o «+8.000 HC · 8 amigos ya jugaron
 *     su primera mano». Nunca uno por amigo. Al terminar el aviso, `marcar_invitaciones_vistas`.
 * @param {{ onAviso: Function, onCobro: Function, nueva?: boolean, invDev?: string|null }} p
 *   `nueva`: la cuenta nació en esta visita (La llegada); `invDev`: el `?inv=` del mando `?gen=`.
 */
export function AvisoInvitacion({ onAviso, onCobro, nueva = false, invDev = null }) {
  const avisar = useRef(onAviso)
  const cobrar = useRef(onCobro)
  const esNueva = useRef(nueva)
  useEffect(() => { avisar.current = onAviso; cobrar.current = onCobro; esNueva.current = nueva })
  useEffect(() => {
    let vivo = true
    apiInvitar().then(async (api) => {
      const inv = invDev ?? invDeLaVisita()
      if (inv) {
        const [e, l] = await Promise.all([api.miEnlace(), api.miLlegada()])
        if (vivo) {
          // Decidido (con aviso o sin él), el `?inv=` de esta visita no vuelve a contar.
          if (!invDev) gastarInvDeLaVisita()
          const clave = claveAviso({ inv, miCodigo: e.data?.codigo ?? null, nueva: esNueva.current, llegada: l.data })
          if (clave) avisar.current?.(clave)
        }
      }
      if (pidiendo || marcaFallida) return
      pidiendo = true
      try {
        const r = await api.misInvitaciones()
        const pendientes = r.data?.pendientes
        if (!(Number(pendientes?.cuenta) > 0)) return
        const s = await api.miSaldo()
        const aviso = avisoDePendientes(pendientes, s.data)
        // SIN la guarda `vivo`: el dinero ya está en el saldo y quien lo recibe es `App`, que sigue
        // montado (el doble montaje de StrictMode, o salir del lobby a tiempo, no lo pierden).
        if (aviso) {
          cobrar.current?.({
            saldo: s.data, aviso,
            alCerrar: () => api.marcarVistas().then((m) => { if (m.error) marcaFallida = true }),
          })
        }
      } finally { pidiendo = false }
    }).catch(() => {})
    return () => { vivo = false }
  }, [invDev])
  return null
}

const Chevron = () => <span className="gen-chev" aria-hidden="true">›</span>

/** V2-a · la fila bajo la frase de la Noche: apagada como ella, compartir delante, chevron detrás. */
export function FilaInvitar({ onAbrir, refBoton }) {
  const { t } = useIdioma()
  return (
    <button ref={refBoton} type="button" className="gen-fila" data-accion="invitar" aria-haspopup="dialog" onClick={onAbrir}>
      <IconoCompartir className="gen-fila-ico" />
      <span className="gen-fila-txt">{t('lob.invitar.fila')}</span>
      <Chevron />
    </button>
  )
}

/**
 * El respaldo de la fila en A′ (1024×768, 1366×768): allí la fila no cabe bajo la frase de la
 * Noche y el CSS enseña este acceso en la cabecera, junto al ⚙. Fuera de A′ no existe.
 */
export function BotonInvitar({ onAbrir, refBoton }) {
  const { t } = useIdioma()
  return (
    <button ref={refBoton} type="button" className="gen-cab" data-accion="invitar" aria-haspopup="dialog"
      aria-label={t('lob.invitar.aria')} onClick={onAbrir}>
      <IconoCompartir className="gen-cab-ico" />
      <span className="gen-cab-txt">{t('lob.invitar.corto')}</span>
    </button>
  )
}

/**
 * La hoja «Tu enlace». Se ancla al `.lobby` (como la de la Noche) para heredar sus unidades.
 * @param {{ abierta: boolean, onCerrar: Function, origenRef: object }} p
 */
export default function HojaInvitar({ abierta, onCerrar, origenRef }) {
  const { t } = useIdioma()
  const [raiz, setRaiz] = useState(null)
  const [armada, setArmada] = useState(false)
  const [enlace, setEnlace] = useState(null)        // { codigo, url } | null
  const [amigos, setAmigos] = useState(null)        // { n, tope, ultimos } | null (`mis_invitaciones`)
  const [copiado, setCopiado] = useState(false)
  const visible = abierta && armada && !!raiz
  const hojaRef = useRef(null)
  const tituloRef = useRef(null)
  const estuvoAbierta = useRef(false)
  const relojCopiado = useRef(null)

  useLayoutEffect(() => { setRaiz(origenRef?.current?.closest('.lobby') ?? null) }, [origenRef])
  useLayoutEffect(() => {
    if (!raiz) return undefined
    hojaRef.current?.getBoundingClientRect()
    const id = requestAnimationFrame(() => setArmada(true))
    return () => cancelAnimationFrame(id)
  }, [raiz])

  // Los datos al ABRIR (no al montarse: `mi_enlace_invitacion` crea el código la primera vez, y
  // quien nunca abre la hoja no necesita uno), y otra vez a cada apertura: algún amigo puede
  // haber jugado su primera mano desde la anterior.
  useEffect(() => {
    if (!abierta) return undefined
    let vivo = true
    apiInvitar().then((api) => Promise.all([api.miEnlace(), api.misInvitaciones()])).then(([e, a]) => {
      if (!vivo) return
      if (e.data) setEnlace(e.data)
      if (a.data) setAmigos({ n: Number(a.data.n_pagadas) || 0, tope: a.data.tope ?? TOPE_INV, ultimos: a.data.ya_juegan ?? [] })
    }).catch(() => {})
    return () => { vivo = false }
  }, [abierta])
  useEffect(() => () => clearTimeout(relojCopiado.current), [])

  useEffect(() => {
    if (visible) { estuvoAbierta.current = true; tituloRef.current?.focus() }
    else if (estuvoAbierta.current) { estuvoAbierta.current = false; origenRef?.current?.focus?.() }
  }, [visible, origenRef])

  useEffect(() => {
    if (!visible) return undefined
    const alPulsar = (e) => { if (e.key === 'Escape') onCerrar?.() }
    document.addEventListener('keydown', alPulsar)
    return () => document.removeEventListener('keydown', alPulsar)
  }, [visible, onCerrar])

  if (!raiz) return null

  const n = amigos?.n ?? 0
  const tope = amigos?.tope ?? TOPE_INV
  const enTope = n >= tope
  const url = enlace?.url ?? ''
  const yaJuegan = lineaYaJuegan(amigos?.ultimos, n)
  const avisarCopiado = () => {
    setCopiado(true)
    clearTimeout(relojCopiado.current)
    relojCopiado.current = setTimeout(() => setCopiado(false), 1800)
  }
  // `invitacion_enviada { via }`. «Invitar por WhatsApp» mide la salida que haya tomado (`share`,
  // `wa` o `copiar`), y cerrar la hoja del teléfono sin elegir no cuenta. «Copiar enlace» mide
  // `copiar` si la copia salió (Victor, STOP-T, D-B5).
  const medir = (via) => { apiInvitar().then((api) => api.registrarEnvio(via)).catch(() => {}) }
  const invitar = async () => {
    if (!url) return
    const via = await compartir({ texto: t('inv.mensaje', { url }), url })
    if (via === 'copiar') avisarCopiado()
    medir(via)
  }
  const copiar = async () => {
    if (!url || !(await copiarTexto(url))) return
    avisarCopiado()
    medir('copiar')
  }

  return createPortal(
    <>
      <div className={`lob-velo gen-velo${visible ? ' is-on' : ''}`} onClick={() => onCerrar?.()} aria-hidden="true" />
      <aside
        ref={hojaRef}
        className={`lob-hoja gen-hoja${visible ? ' is-on' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="gen-hoja-t"
        data-gen-tope={enTope ? '' : undefined}
        {...atributosHoja(visible)}
      >
        <button type="button" className="mp-cerrar" data-accion="gen-cerrar" aria-label={t('inv.cerrar')} onClick={() => onCerrar?.()}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
            aria-hidden="true" focusable="false">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>

        <div className="gen-cab-hoja">
          <h2 id="gen-hoja-t" className="gen-titulo" tabIndex={-1} ref={tituloRef}>{t('inv.hoja.titulo')}</h2>
          <p className="gen-sub">{t('inv.hoja.sub')}</p>
        </div>

        {/* El enlace, a la vista: se puede leer y seleccionar; nunca lleva el correo ni el nombre. */}
        <p className="gen-enlace" data-accion="gen-enlace">{url || ' '}</p>

        <SoundButton type="button" className="gen-wa" data-accion="gen-wa" disabled={!url} onClick={invitar}>
          <IconoCompartir className="gen-wa-ico" />
          <span>{t('inv.boton.wa')}</span>
        </SoundButton>
        <div className="gen-copiar-fila">
          <SoundButton type="button" className="gen-copiar" data-accion="gen-copiar" disabled={!url} onClick={copiar}>
            {t('inv.boton.copiar')}
          </SoundButton>
          {/* O1: la caja del «Enlace copiado» está siempre; solo cambia su visibilidad. */}
          <span className={`gen-copiado${copiado ? ' is-on' : ''}`} role="status" aria-live="polite">{t('inv.copiado')}</span>
        </div>

        <div className="gen-progreso" data-accion="gen-progreso">
          <p className="gen-progreso-t">{t('inv.progreso', { n: Math.min(n, tope) })}</p>
          <div className="gen-barra" aria-hidden="true"><span style={{ width: `${(Math.min(n, tope) / tope) * 100}%` }} /></div>
          {/* «Ya juegan: Carmen, Luis, Ana…»: una línea, cortada con «…» si no cabe. O1: la caja
              está siempre (sin amigos, vacía e invisible), así la hoja no crece al llegar los datos. */}
          <p className={`gen-yajuegan${yaJuegan ? '' : ' is-vacia'}`} data-accion="gen-yajuegan">
            {yaJuegan ? t(yaJuegan.clave, { nombres: yaJuegan.nombres.join(t('inv.yajuegan.sep')) }) : ' '}
          </p>
        </div>

        {/* Sin escalera de cosméticos por ahora (decisión de Victor en el STOP-L): la regla
            de D-2 en un párrafo, o `inv.tope` en oro al llegar a 20. */}
        <p className={`gen-regla${enTope ? ' es-tope' : ''}`}>{t(enTope ? 'inv.tope' : 'inv.regla')}</p>
      </aside>
    </>,
    raiz,
  )
}
