import { useCallback, useEffect, useMemo, useState } from 'react'
import '../styles/noche.css'
import { useIdioma } from '../hooks/useIdioma'
import { sumarTextos } from '../config/textos'
import { TEXTOS_NOC_ES } from '../config/textos.noc.es'
import { desfaseDe, proximoCambio, textoNoche } from '../lib/nocheCore'
import { crearNocheApi, nocheApi } from '../lib/nocheApi'

// ── NOC-1 · La franja del lobby ─────────────────────────────────────────────
// Rector: AJILEI_NOC-1_T1_v1.0.md §C.2 (D-9: V1-A con A′; la lámina 1-L §3 V1 y §4).
//
// QUÉ SABE: la fila de `noche_estado()` (activa, desde, hasta, proxima_desde, ahora)
// que le da `api.estado()`. NO decide nada: ni qué día es sábado ni cuándo empieza;
// pinta el tramo que sale de esa fila con el reloj corregido por el desfase con el
// servidor, así que adelantar el reloj del teléfono no cambia el texto (INV-92).
//
// CUÁNDO PREGUNTA: al montar, al volver al primer plano (`visibilitychange`) y al
// llegar al instante contra el que cuenta (el inicio o el fin). Entre medias, UN SOLO
// `setTimeout`, hasta el próximo cambio de texto (`proximoCambio`): días → horas →
// minutos, nunca segundos. No hay `setInterval` ni `requestAnimationFrame`.
//
// QUÉ OCUPA: la franja NO está en el flujo del lobby. Vive en la ranura (`.noc-ranura`),
// que el lobby reserva absoluta dentro de `.lob-accion` (`lobby.css`), así que llegar la
// respuesta, cambiar de grano o desaparecer no mueve nada.
//
// ES EL TROZO `noche` (`lib/trozos`): de la entrada solo importa `t`/`sumarTextos` y
// `useIdioma`; su API (`lib/nocheApi`), su núcleo y sus textos viajan con él.
sumarTextos('es', TEXTOS_NOC_ES)

// La API: la real, o en desarrollo con el bypass la del banco imitado (`?noc=`). La puerta
// es doble y el `import()` es constante en `vite build`: el banco no llega a `dist/`.
let laApi = null
const apiDeLaFranja = () => (laApi ??= import.meta.env.DEV && import.meta.env.VITE_AUTH_BYPASS
  ? import('../dev/billeteraFalsa').then((m) => { const c = m.clienteNocheImitado(); return c ? crearNocheApi(c) : nocheApi })
  : Promise.resolve(nocheApi))

const mismoDia = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()

export default function NocheFranja({ api = null }) {
  const { idioma, t } = useIdioma()
  // La fila del servidor, el desfase con el aparato y el «ahora» del servidor con el que se
  // pintó el texto. Solo cambia al consultar y cuando el único temporizador despierta.
  const [vista, setVista] = useState(null)

  const consultar = useCallback(() => {
    ;(api ? Promise.resolve(api) : apiDeLaFranja()).then((a) => a.estado()).then((f) => {
      const local = Date.now()
      const desfase = desfaseDe(f?.ahora, local)
      setVista({ fila: f ?? null, desfase, ahora: local + desfase })
    }).catch(() => {})
  }, [api])

  useEffect(() => {
    consultar()
    const alVolver = () => { if (document.visibilityState === 'visible') consultar() }
    document.addEventListener('visibilitychange', alVolver)
    return () => document.removeEventListener('visibilitychange', alVolver)
  }, [consultar])

  const formatos = useMemo(() => {
    const hora = new Intl.DateTimeFormat(idioma, { hour: '2-digit', minute: '2-digit' })
    const semana = new Intl.DateTimeFormat(idioma, { weekday: 'short' })
    return {
      hora: (ms) => hora.format(new Date(ms)),
      dia: (ms, ahoraMs) => {
        const d = new Date(ms), hoy = new Date(ahoraMs)
        if (mismoDia(d, hoy)) return t('noc.dia.hoy')
        const manana = new Date(ahoraMs); manana.setDate(manana.getDate() + 1)
        if (mismoDia(d, manana)) return t('noc.dia.manana')
        return semana.format(d).replace(/\.$/, '')
      },
    }
  }, [idioma, t])

  const texto = vista ? textoNoche(vista.fila, vista.ahora, formatos) : null

  // El ÚNICO temporizador: duerme hasta el próximo cambio de texto; si era el objetivo (el
  // inicio o el fin), pregunta otra vez al servidor.
  useEffect(() => {
    if (!vista) return undefined
    const { fila, desfase, ahora } = vista
    const proximo = proximoCambio(fila, ahora)
    if (proximo === null) return undefined
    const objetivo = fila.activa && ahora < fila.hasta ? fila.hasta : fila.proxima_desde
    const id = setTimeout(() => {
      const ya = Date.now() + desfase
      if (ya >= objetivo) consultar()
      else setVista((v) => ({ ...v, ahora: Math.max(ya, proximo) }))
    }, Math.max(0, proximo - ahora))
    return () => clearTimeout(id)
  }, [vista, consultar])

  if (!texto) return null
  return (
    <p className="noc-franja" role="status" data-noc-tramo={texto.tramo}>
      <span className="noc-franja-txt">{t(texto.clave, texto.vars)}</span>
    </p>
  )
}
