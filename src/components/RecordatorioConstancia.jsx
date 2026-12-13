import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import '../styles/llegada.css'
import { t } from '../config/textos'
import { claveRecordatorio, fechaDelTelefono } from '../hooks/constanciaCore'

// ── LLE-1 · El recordatorio diario de la constancia ─────────────────────────
// Rector: AJILEI_LLE-1_Tanda_v1.0.md §1 (D-2 y D-5); la pieza, sellada en la lámina. Una
// cápsula pequeña bajo la ficha «n/3» del lobby con la primera entrada del día: «Día 2 de 3 ·
// mañana cobras». Cuándo sale lo decide el servidor: `App` solo la pide con un `ok` de
// `marcar_ingreso` que no cobró (INV-101).
//
// NO ES EL AVISO DE SALDO: sin sonido, sin contar y sin recibir toques, y por eso no lleva
// su clase ni su `data-accion` (`diagDSK constancia` exige cero avisos sin cobro).
//
// Se coloca contra la ficha, en `body`: no está en el flujo de la barra y no la ensancha. El
// destello es un círculo encima de la moneda del día, también aquí: la ficha no se toca.
//
// ESPERA SU TURNO: la ficha se posa primero, y si la tarjeta de la guiada está delante —o
// llega mientras la cápsula se ve—, aguarda a que se vaya. Sale una vez aunque el lobby se
// desmonte a medias (`vistos`).
const ESPERA_MS = 600
const REINTENTO_MS = 300
const VIDA_MS = 3000
const SALE_MS = 250
const MIRA_MS = 100
const MARGEN = 12

const vistos = new WeakSet()
const tarjetaDelante = () => document.querySelector('.ofg-raiz') !== null

/**
 * @param {object} p
 * @param {object} p.dato    { dia, fecha? }: el día del servidor; `fecha`, la del teléfono que fija `?lle=`
 * @param {object} p.ficha   la de la constancia ({ lleno, racha })
 * @param {Function} p.onFin
 */
export default function RecordatorioConstancia({ dato, ficha, onFin }) {
  const capsula = useRef(null)
  const destello = useRef(null)
  const fin = useRef(onFin)
  useEffect(() => { fin.current = onFin })
  const [fase, setFase] = useState('espera')   // espera → visible → sale

  useEffect(() => {
    if (vistos.has(dato)) { fin.current?.(); return undefined }
    let reloj = 0
    let hasta = 0
    const paso = () => {
      if (tarjetaDelante()) {
        hasta = 0
        vistos.delete(dato)
        setFase('espera')
        reloj = setTimeout(paso, REINTENTO_MS)
        return
      }
      const ahora = performance.now()
      if (hasta === 0) {
        hasta = ahora + VIDA_MS - SALE_MS
        vistos.add(dato)
        setFase('visible')
      }
      if (ahora < hasta) { reloj = setTimeout(paso, Math.min(MIRA_MS, hasta - ahora)); return }
      setFase('sale')
      reloj = setTimeout(() => fin.current?.(), SALE_MS)
    }
    reloj = setTimeout(paso, ESPERA_MS)
    return () => clearTimeout(reloj)
  }, [dato])

  const visto = fase !== 'espera'
  const lleno = ficha.lleno
  useLayoutEffect(() => {
    if (!visto) return undefined
    const colocar = () => {
      const enLaBarra = document.querySelector('.cst-ficha')
      const el = capsula.current
      if (!enLaBarra || !el) return
      const f = enLaBarra.getBoundingClientRect()
      const vw = document.documentElement.clientWidth
      const ancho = el.offsetWidth
      const x = Math.max(MARGEN, Math.min(vw - MARGEN - ancho, f.left + f.width / 2 - ancho / 2))
      const pip = enLaBarra.querySelectorAll('.cst-pip')[lleno - 1]?.getBoundingClientRect()
      el.style.left = `${x.toFixed(1)}px`
      el.style.top = `${(f.bottom + 9).toFixed(1)}px`
      const mira = pip ? pip.left + pip.width / 2 : f.left + f.width / 2
      el.style.setProperty('--lle-pico', `${Math.max(14, Math.min(ancho - 14, mira - x)).toFixed(1)}px`)
      const d = destello.current
      if (d && pip) {
        d.style.left = `${mira.toFixed(1)}px`
        d.style.top = `${(pip.top + pip.height / 2).toFixed(1)}px`
        d.style.setProperty('--lle-pip', `${pip.width.toFixed(1)}px`)
      }
    }
    colocar()
    window.addEventListener('resize', colocar)
    return () => window.removeEventListener('resize', colocar)
  }, [visto, lleno])

  const [clave] = useState(() => claveRecordatorio(ficha, dato.dia, dato.fecha ?? fechaDelTelefono(Date.now())))
  if (!visto || clave === null) return null
  return createPortal(
    <>
      <span ref={destello} className="lle-destello" aria-hidden="true" />
      <div ref={capsula} className={`lle-rec${fase === 'sale' ? ' is-sale' : ''}`} role="status" aria-live="polite"
        data-accion="constancia-recordatorio">
        {t(clave)}
      </div>
    </>,
    document.body,
  )
}
