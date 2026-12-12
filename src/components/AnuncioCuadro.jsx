import { useState } from 'react'
import Corona from './Corona'
import { SoundButton } from './SoundButton'
import { sumarTextos, t } from '../config/textos'
import { TEXTOS_ANUNCIO_ES } from '../config/textos.anuncio.es'

// ── ANU-1 · Las piezas de la pausa de anuncio, comunes a las dos mesas ──────
// Rector: AJILEI_ANU-1_Tanda_v1.1.md §2.3. Salen de `screens/AnuncioPvP.jsx` (L-M 3 y
// POST-1) sin cambio visible entre personas: el MISMO DOM, con las clases y los atributos
// de cada mesa. Aquí no hay reloj, ni capa, ni quién la cierra: eso lo pone cada pausa
// (`AnuncioPvP`, con el árbitro; `PausaAnuncioIA`, contra las IAS).
//   · `AnuncioCuadro`: el cuadro 16:9 «Publicidad» (donde irá el anuncio real) y «Omitir».
//   · `QuitarPublicidad`: la pastilla con la corona, que abre «Premium · Pronto» en el
//     sitio, sin puerta a la tienda desde la mesa (INV-76).
sumarTextos('es', TEXTOS_ANUNCIO_ES)

// La familia de clases y el atributo de datos de cada mesa. `pvp` es el contrato de
// `pvp.css` y de sus varas (`pvp lm`); `ia`, el de `anuncio.css` y `diagDSK anu`.
const MESA = {
  pvp: { clase: 'pvp-anu', dato: 'data-pvp' },
  ia: { clase: 'anu', dato: 'data-anu' },
}

/**
 * El cuadro y «Omitir». La caja del botón está desde el principio y el botón va con
 * `visibility: hidden` mientras no esté `listo` (O1: al aparecer no mueve nada).
 */
export function AnuncioCuadro({ mesa, listo, onOmitir, accion }) {
  const { clase } = MESA[mesa]
  return (
    <>
      <div className={`${clase}-pieza`} aria-hidden="true">
        <span className={`${clase}-etiqueta`}>{t('pvp.anuncio.publicidad')}</span>
      </div>
      <SoundButton
        className={`btn btn-pass ${clase}-omitir${listo ? '' : ' is-espera'}`}
        data-accion={accion}
        data-listo={listo ? '1' : '0'}
        onClick={listo ? onOmitir : undefined}
      >
        {t('rnk.suma.omitir')}
      </SoundButton>
    </>
  )
}

/** «Quitar publicidad» y, al tocarla, «Premium · Pronto» ahí mismo. */
export function QuitarPublicidad({ mesa, premiumInicial = false }) {
  const { clase, dato } = MESA[mesa]
  const [premium, setPremium] = useState(premiumInicial)
  return (
    <>
      <button type="button" className={`${clase}-quitar`} data-accion="quitar-publicidad" onClick={() => setPremium(true)}>
        <Corona className={`${clase}-corona`} />{t('pvp.anuncio.quitar')}
      </button>
      {premium && (
        <div className={`${clase}-premium`} role="dialog" {...{ [dato]: 'premium' }}>
          <p className={`${clase}-premium-titulo`}>{t('pvp.anuncio.premium')}</p>
          <SoundButton className="btn btn-pass" data-accion="cerrar-premium" onClick={() => setPremium(false)}>
            {t('lob.eliminar.cerrar')}
          </SoundButton>
        </div>
      )}
    </>
  )
}
