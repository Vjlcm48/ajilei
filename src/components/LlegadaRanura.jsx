import { useEffect, useRef, useState } from 'react'
import { trozos } from '../lib/trozos'

// ── LLE-1 · La ranura de La llegada y del recordatorio ──────────────────────
// Rector: AJILEI_LLE-1_Tanda_v1.0.md §1 y §3 (molde de `MiaRanura`). De la entrada solo viaja
// ESTO y el cargador (`trozos.llegada`): las dos piezas, su hoja y sus textos llegan en su
// trozo, que se pide cuando hay algo que enseñar. La monta `App` en `conVideo`, así que
// vale para las dos entradas: el lobby y las salas (D-4).
//
// NADIE SE QUEDA ESPERANDO (INV-56). Mientras La llegada está pendiente, Mia no nace y la
// unión a la sala no sale. Si el trozo falla, o en `TOPE_MS` no hay capa que enseñar (sin
// trozo o sin saldo), `onSoltar` la da por cerrada y todo sigue como si no existiera; la marca
// se queda y sale la próxima vez. Con un saldo que no es el bono, `App` la suelta en el acto.
const TOPE_MS = 6000

/**
 * @param {object} p
 * @param {boolean} p.abierta         La llegada toca: pendiente o en pantalla
 * @param {boolean} p.lista           el saldo confirma el bono: ya se puede enseñar
 * @param {Function} p.onSoltar       se rinde sin haberla enseñado
 * @param {object|null} p.recordatorio  { dia, fecha? } de un `ok` de `marcar_ingreso`, o `null`
 * @param {object|null} p.ficha         la de la constancia, que dice cuál toca
 * @param {Function} p.onRecordado
 * Lo demás (`nombre`, `conSala`, `onRegalo`, `onAprende`, `onSalir`) es de `Llegada`.
 */
export default function LlegadaRanura({ abierta, lista, onSoltar, recordatorio, ficha, onRecordado, ...deLlegada }) {
  const [piezas, setPiezas] = useState(null)
  const soltar = useRef(onSoltar)
  useEffect(() => { soltar.current = onSoltar })

  const recuerda = !abierta && recordatorio !== null && ficha !== null
  const pedir = (abierta || recuerda) && piezas === null
  useEffect(() => {
    if (!pedir) return undefined
    let vivo = true
    trozos.llegada.cargar()
      .then((m) => { if (vivo) setPiezas({ Llegada: m.default, Recordatorio: m.RecordatorioConstancia }) })
      .catch(() => { if (vivo) soltar.current?.() })
    return () => { vivo = false }
  }, [pedir])

  const pintada = abierta && lista && piezas !== null
  useEffect(() => {
    if (!abierta || pintada) return undefined
    const reloj = setTimeout(() => soltar.current?.(), TOPE_MS)
    return () => clearTimeout(reloj)
  }, [abierta, pintada])

  if (piezas === null) return null
  return (
    <>
      {pintada && <piezas.Llegada {...deLlegada} />}
      {recuerda && <piezas.Recordatorio dato={recordatorio} ficha={ficha} onFin={onRecordado} />}
    </>
  )
}
