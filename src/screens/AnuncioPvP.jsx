import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { SoundButton } from '../components/SoundButton'
import { t } from '../config/textos'
import { reentrar as reentrarPantallaCompleta } from '../lib/pantallaCompletaCore'
import { textoEnAnuncio } from '../lib/entreManosCore'
import Corona from '../components/Corona'
import { OMITIR_MS } from '../lib/sumaCore'

// ── MES-PvP L-M 3 · §3 · La pausa de anuncio con su tarjeta ─────────
// Sellado por Victor (2026-11-04, 2026-11-05 y 2026-11-14): la pausa cae después de las manos 7, 15, 22, 30…
// y dura hasta que todos vuelven o vencen 30 s.
//   · Tu anuncio: simulado (todavía no hay red de anuncios), con «Omitir».
//   · Si vuelves antes: una tarjeta que dice quién sigue en el anuncio, la frase sellada y
//     «Quitar publicidad», que abre ahí mismo «Premium · Pronto», sin salir de la mesa.
//     Centrada sobre la mesa, con velo (variante a, elegida por Victor en el STOP-L).
// Releva a la capa mínima de la sub-tanda 3 (`CapaAnuncio`).

// POST-1 · P4 · «Omitir» a los 5 s (Tienda §10.1), con el plazo del intersticial de SumaMente
// (`OMITIR_MS`). La caja del botón está desde el principio y el botón va con `visibility:
// hidden` hasta entonces (O1: al aparecer no mueve nada). Lo cuenta este componente desde
// que se monta; el tope de 30 s sigue siendo el del árbitro, que no cambia.
export function AnuncioSimulado({ game, enviar }) {
  const [listo, setListo] = useState(false)
  useEffect(() => {
    const reloj = setTimeout(() => setListo(true), OMITIR_MS)
    return () => clearTimeout(reloj)
  }, [])
  const omitir = () => {
    reentrarPantallaCompleta(document, window)   // §3.1 de la sub-tanda 3: y al cerrar el anuncio
    enviar('volver_anuncio', { mano: game.handCount })
  }
  return (
    <div className="pvp-capa pvp-anu" role="dialog" aria-modal="true" data-pvp="anuncio">
      <div className="pvp-anu-pieza" aria-hidden="true">
        <span className="pvp-anu-etiqueta">{t('pvp.anuncio.publicidad')}</span>
      </div>
      <SoundButton
        className={`btn btn-pass pvp-anu-omitir${listo ? '' : ' is-espera'}`}
        data-accion="volver-anuncio"
        data-listo={listo ? '1' : '0'}
        onClick={listo ? omitir : undefined}
      >
        {t('rnk.suma.omitir')}
      </SoundButton>
    </div>
  )
}

export function EsperaAnuncio({ game, premiumInicial = false }) {
  const [premium, setPremium] = useState(premiumInicial)
  const quien = textoEnAnuncio(game.players)
  const raiz = document.querySelector('.game-table-screen')
  if (!quien || !raiz) return null
  return createPortal(
    <div className="pvp-anu-espera" data-pvp="anuncio-espera">
      <div className="pvp-anu-tarjeta" role="status">
        <p className="pvp-anu-quien">{quien}</p>
        <p className="pvp-anu-frase" data-pvp="anuncio-frase">{t('pvp.anuncio.frase')}</p>
        {/* TIE-1b 1b-iii · la pastilla gana la corona (Tienda v1.5 §10.1) y sigue abriendo
            «Premium · Pronto» aquí mismo: sin puerta a la tienda desde la mesa (INV-76, D-3). */}
        <button type="button" className="pvp-anu-quitar" data-accion="quitar-publicidad" onClick={() => setPremium(true)}>
          <Corona className="pvp-anu-corona" />{t('pvp.anuncio.quitar')}
        </button>
        {premium && (
          <div className="pvp-anu-premium" role="dialog" data-pvp="premium">
            <p className="pvp-anu-premium-titulo">{t('pvp.anuncio.premium')}</p>
            <SoundButton className="btn btn-pass" data-accion="cerrar-premium" onClick={() => setPremium(false)}>
              {t('lob.eliminar.cerrar')}
            </SoundButton>
          </div>
        )}
      </div>
    </div>,
    raiz,
  )
}

// ── TIE-1b 1b-iii · §2.4 · La pausa del Premium ─────────────────────────────
// Rector: AJILEI_TIE-1b_Fase1b-iii_Premium_v1.0.md §2.4, texto (a) sellado en el STOP-L.
// Quien es Premium no ve anuncio (árbitro v1.8: `sinAnuncio = premium`): mientras los demás
// lo ven, la misma caja y el mismo velo que la tarjeta de quien vuelve antes, con la corona
// y la cuenta del reloj REAL de la pausa (el vencimiento del árbitro, tope 30 s,
// `esperas.js` PAUSA_ANUNCIO_MS; D-2). Sin «Quitar publicidad»: ya la quitó.
export function PausaPremium({ segundos }) {
  const raiz = document.querySelector('.game-table-screen')
  if (!raiz) return null
  return createPortal(
    <div className="pvp-anu-espera" data-pvp="anuncio-espera" data-pvp-premium="">
      <div className="pvp-anu-tarjeta pvp-anu-pausa-premium" role="status">
        <Corona className="pvp-anu-pausa-corona" />
        <p className="pvp-anu-frase" data-pvp="pausa-premium">{t('pvp.pausa.premium',{ n: segundos ?? '–' })}</p>
      </div>
    </div>,
    raiz,
  )
}
