import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import '../styles/noche.css'
import { useIdioma } from '../hooks/useIdioma'
import { sumarTextos } from '../config/textos'
import { TEXTOS_NOC_ES } from '../config/textos.noc.es'
import {
  claveUna, desfaseDe, diaCivil, horaTexto, jugarDesdeHoja, minutosHasta, momentoNoche, proximoCambioNoche,
  rangoTexto, restoTexto,
} from '../lib/nocheCore'
import { crearNocheApi, nocheApi } from '../lib/nocheApi'
import NocheHoja from './NocheHoja'

// ── NOC-1 · La franja del lobby (NOC-2: la frase tocable) ───────────────────
// Rector: AJILEI_NOC-1_T1_v1.0.md §C.2 (D-9: V1-A con A′); NOC-2: la lámina sellada y
// AJILEI_NOC-2_Tanda_v1.0.md §2.
//
// QUÉ SABE: la fila de `noche_estado()` (activa, desde, hasta, proxima_desde, ahora,
// proxima_hasta) que le da `api.estado()`. NO decide nada: ni qué día es sábado ni cuándo
// empieza; pinta el momento que sale de esa fila con el reloj corregido por el desfase con
// el servidor (`ahora` del servidor + lo que el aparato vio pasar), así que adelantar el
// reloj del teléfono no cambia el texto ni el «Quedan…» de la hoja (INV-92). Del aparato
// solo se toma la ZONA.
//
// CUÁNDO PREGUNTA: al montar, al volver al primer plano (`visibilitychange`) y al
// llegar al instante contra el que cuenta (el inicio o el fin). Entre medias, UN SOLO
// `setTimeout`, hasta el próximo cambio de texto (`proximoCambioNoche`): nunca segundos.
// No hay `setInterval`; el único `requestAnimationFrame` es el de nacer la hoja (`NocheHoja`).
//
// QUÉ OCUPA: la franja NO está en el flujo del lobby. Vive en la ranura (`.noc-ranura`),
// que el lobby reserva absoluta dentro de `.lob-accion` (`lobby.css`), así que llegar la
// respuesta, cambiar de grano o desaparecer no mueve nada.
//
// ES EL TROZO `noche` (`lib/trozos`): de la entrada solo importa `t`/`sumarTextos` y
// `useIdioma`; su API (`lib/nocheApi`), su núcleo y sus textos viajan con él.
sumarTextos('es', TEXTOS_NOC_ES)

// La API: la real, o en desarrollo con el bypass la del banco imitado (`?noc2=`). La puerta
// es doble y el `import()` es constante en `vite build`: el banco no llega a `dist/`.
let laApi = null
const apiDeLaFranja = () => (laApi ??= import.meta.env.DEV && import.meta.env.VITE_AUTH_BYPASS
  ? import('../dev/billeteraFalsa').then((m) => {
    const c = m.clienteNocheImitado()
    // NOC-2 · lámina · el mando `?noc2=` añade a la API lo que no es la fila (hoja, zona).
    return c ? { ...crearNocheApi(c), lamina: m.laminaNoc2() } : nocheApi
  })
  : Promise.resolve(nocheApi))

// ── NOC-2 · lámina · la frase en tres momentos y la hoja ─────────────────────
// Rector: AJILEI_NOC-2_Lamina_v1.0.md §2. La franja pasa a ser un botón (abre la hoja
// corta, `NocheHoja`) con la pastilla «×2» delante y un chevron detrás. El momento lo
// elige `nocheCore.momentoNoche`; las horas, «4 pm», en la zona del aparato (`zona`
// solo la fija el mando). El alto es el de NOC-1: la pastilla mide la línea y la zona
// táctil es un `::after` absoluto (`noche.css`).
const MARCA = '\u0000resto\u0000'

// `onJugarPvP`: el manejador del botón «Jugar contra jugadores» del lobby (`Lobby.jsx`), el
// mismo que usa el botón de la hoja (D-4 de la lámina).
export default function NocheFranja({ api = null, onJugarPvP = null }) {
  const { idioma, t } = useIdioma()
  // La fila del servidor, el desfase con el aparato y el «ahora» del servidor con el que se
  // pintó el texto. Solo cambia al consultar y cuando el único temporizador despierta.
  const [vista, setVista] = useState(null)
  // La hoja nace al primer toque y se queda montada (su animación es la del ⚙).
  const [hoja, setHoja] = useState(false)
  const [hojaNacida, setHojaNacida] = useState(false)
  const botonRef = useRef(null)
  const hojaDelMando = useRef(false)
  // Al abrir, el «ahora» se pone al día: encendida, la franja duerme hasta 10 min y la
  // hoja cuenta los minutos que quedan.
  const abrirHoja = useCallback(() => {
    setVista((v) => (v ? { ...v, ahora: Date.now() + v.desfase } : v))
    setHojaNacida(true)
    setHoja(true)
  }, [])

  const consultar = useCallback(() => {
    ;(api ? Promise.resolve(api) : apiDeLaFranja()).then((a) => a.estado().then((f) => {
      const local = Date.now()
      const desfase = desfaseDe(f?.ahora, local)
      setVista({ fila: f ?? null, desfase, ahora: local + desfase, lamina: a.lamina ?? null })
      // `?noc2=hoja`: la hoja nace abierta, una vez.
      if (a.lamina?.hoja && !hojaDelMando.current) { hojaDelMando.current = true; abrirHoja() }
    })).catch(() => {})
  }, [api, abrirHoja])

  const zona = vista?.lamina?.zona ?? undefined

  useEffect(() => {
    consultar()
    const alVolver = () => { if (document.visibilityState === 'visible') consultar() }
    document.addEventListener('visibilitychange', alVolver)
    return () => document.removeEventListener('visibilitychange', alVolver)
  }, [consultar])

  const formatos = useMemo(() => {
    const semana = new Intl.DateTimeFormat(idioma, { weekday: 'short', timeZone: zona })
    // Las reglas de texto viven en `nocheCore` (las miden sus pruebas); aquí se fijan la
    // zona y el `t()` del idioma.
    return {
      zona,
      hora: (ms) => horaTexto(ms, zona, t),
      clave: (base, ms) => claveUna(base, ms, zona),
      rango: (desde, hasta) => rangoTexto(desde, hasta, zona, t),
      resto: (min) => restoTexto(min, t),
      fecha: (ms) => new Intl.DateTimeFormat(idioma, { weekday: 'long', day: 'numeric', month: 'long', timeZone: zona })
        .format(new Date(ms)).replace(',', ''),
      // «hoy» el mismo día civil; si no, el día de la semana («sáb»): el viernes la frase
      // ya termina en «mañana».
      dia: (ms, ahoraMs) => (diaCivil(ms, zona) === diaCivil(ahoraMs, zona)
        ? t('noc.dia.hoy')
        : semana.format(new Date(ms)).replace(/\.$/, '')),
    }
  }, [idioma, t, zona])

  const m = vista ? momentoNoche(vista.fila, vista.ahora, zona) : null

  // El ÚNICO temporizador: duerme hasta el próximo cambio de texto; si era el objetivo (el
  // inicio o el fin), pregunta otra vez al servidor. Con la Noche encendida y la hoja
  // abierta, el texto que cambia es su «Quedan…»: despierta en cada cambio de minuto.
  useEffect(() => {
    if (!vista) return undefined
    const { fila, desfase, ahora } = vista
    const momento = momentoNoche(fila, ahora, zona)
    let proximo = proximoCambioNoche(fila, ahora, zona)
    if (!momento || proximo === null) return undefined
    if (hoja && momento.momento === 'encendida') {
      proximo = Math.min(proximo, momento.objetivo - (minutosHasta(momento.objetivo, ahora) - 1) * 60 * 1000)
    }
    const id = setTimeout(() => {
      if (proximo >= momento.objetivo) consultar()
      else setVista((v) => ({ ...v, ahora: Math.max(Date.now() + desfase, proximo) }))
    }, Math.max(0, proximo - ahora))
    return () => clearTimeout(id)
  }, [vista, consultar, zona, hoja])

  if (!m) return null

  // La frase, por `t()`. El sábado, `{resto}` se parte por su marca y va en negrita, en
  // una caja de ancho reservado (los dígitos no mueven la frase).
  let frase
  if (m.momento === 'encendida') {
    frase = t(formatos.clave('noc.frase.encendida', m.objetivo), { hora: formatos.hora(m.objetivo) })
  } else {
    const base = { dia: formatos.dia(m.objetivo, vista.ahora), hora: formatos.hora(m.objetivo) }
    if (m.momento === 'semana') frase = t('noc.frase.semana', { ...base, n: m.n })
    else if (m.momento === 'manana') frase = t('noc.frase.manana', base)
    else {
      const [antes, despues = ''] = t('noc.frase.sabado', { ...base, resto: MARCA }).split(MARCA)
      frase = <>{antes}<b className="noc2-resto">{formatos.resto(m.min)}</b>{despues}</>
    }
  }

  // El botón de la hoja: cierra la hoja y llama al MISMO manejador que el botón del lobby
  // (`onJugarPvP`, por props desde `Lobby.jsx`). Suena porque es un `SoundButton`, como él.
  const jugar = jugarDesdeHoja(() => setHoja(false), onJugarPvP)

  return (
    <>
      <button
        ref={botonRef}
        type="button"
        className="noc-franja noc2-toque"
        data-noc-momento={m.momento}
        aria-haspopup="dialog"
        aria-expanded={hoja}
        onClick={abrirHoja}
      >
        <span className="noc2-pas" aria-hidden="true">{t('noc.sello')}</span>
        <span className="noc-franja-txt">{frase}</span>
        <span className="noc2-chev" aria-hidden="true">›</span>
      </button>
      {hojaNacida && (
        <NocheHoja
          abierta={hoja}
          onCerrar={() => setHoja(false)}
          onJugar={jugar}
          origenRef={botonRef}
          momento={m}
          fila={vista.fila}
          ahora={vista.ahora}
          formatos={formatos}
        />
      )}
    </>
  )
}
