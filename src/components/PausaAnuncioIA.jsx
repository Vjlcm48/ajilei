import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnuncioCuadro, QuitarPublicidad } from './AnuncioCuadro'
import { t } from '../config/textos'
import { PAUSA_ANUNCIO_MS } from '../config/esperas'
import { relojALaVista } from '../lib/anuncioIACore'
import { reentrar as reentrarPantallaCompleta } from '../lib/pantallaCompletaCore'
import { OMITIR_MS } from '../lib/sumaCore'
import '../styles/anuncio.css'

// ── ANU-1 · La capa de la pausa contra las IAS ──────────────────────────────
// Rector: AJILEI_ANU-1_Tanda_v1.1.md §1 (D-5, D-7 y D-9). La monta `GameTable` después de
// «Siguiente mano» y de la recogida, cuando toca (`anuncioIACore.llevaPausaIA`), y al
// cerrarse reparte la mano. Arriba, el cuadro «Publicidad» y «Omitir» (a los 5 s, con su
// caja reservada desde el principio); debajo, la frase sellada y «Quitar publicidad», que
// abre «Premium · Pronto» en el sitio (INV-76). Sin tocar nada, se cierra a los 30 s.
//
// EL RELOJ SOLO CORRE CON LA PÁGINA A LA VISTA (D-7): lo para y lo arranca `congelado`, el
// mismo que congela la mesa (FRZ-1, `visibilitychange`). `alCerrar(como, ms)` se llama UNA
// vez: `como` es 'omitido' o 'vuelto', y `ms`, lo que la pausa estuvo a la vista.
//
// En portal sobre la raíz de la mesa y en `fixed`: no ocupa sitio, Δ = 0 de óvalos y barra.

export default function PausaAnuncioIA({ congelado, alCerrar }) {
  const [listo, setListo] = useState(false)
  const relojRef = useRef(null)
  const alCerrarRef = useRef(alCerrar)
  useEffect(() => { alCerrarRef.current = alCerrar })

  useEffect(() => {
    const reloj = relojALaVista([
      [OMITIR_MS, () => setListo(true)],
      [PAUSA_ANUNCIO_MS, () => alCerrarRef.current('vuelto', PAUSA_ANUNCIO_MS)],
    ])
    relojRef.current = reloj
    return () => { reloj.para(); relojRef.current = null }
  }, [])

  // Después del que crea el reloj (los efectos corren en orden).
  useEffect(() => {
    if (congelado) relojRef.current?.para()
    else relojRef.current?.arranca()
  }, [congelado])

  const omitir = () => {
    reentrarPantallaCompleta(document, window)   // INV-45: como «Omitir» entre personas
    alCerrar('omitido', relojRef.current?.ms() ?? 0)
  }

  const raiz = typeof document !== 'undefined' ? document.querySelector('.game-table-screen') : null
  if (!raiz) return null
  return createPortal(
    <div className="anu" role="dialog" aria-modal="true" aria-label={t('pvp.anuncio.publicidad')} data-anu="pausa">
      <AnuncioCuadro mesa="ia" listo={listo} onOmitir={omitir} accion="omitir-anuncio" />
      <div className="anu-pie">
        <p className="anu-frase" data-anu="frase">{t('pvp.anuncio.frase')}</p>
        <QuitarPublicidad mesa="ia" />
      </div>
    </div>,
    raiz,
  )
}
