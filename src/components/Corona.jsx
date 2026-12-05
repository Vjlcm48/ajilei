import { sumarTextos, t } from '../config/textos'
import { TEXTOS_CORONA_ES } from '../config/textos.tie.es'
import '../styles/corona.css'

// ── TIE-1b 1b-iii · La corona Premium (INV-96) ──────────────────────────────
// Rector: AJILEI_TIE-1b_Fase1b-iii_Premium_v1.0.md §2.2. Sellada en la lámina 1b-iiiL:
// tres picos, oro plano #e8b84b, ≈ 0,9 em de alto × 1,08 em de ancho, un solo SVG en
// línea. UN componente para los cinco huecos (Rankings, mini-perfil, perfil, sala de
// espera y la mesa de personas), solo para quien es Premium, junto al nombre y NUNCA
// sobre el avatar ni la inicial. Quién lo es no lo decide nadie aquí (INV-97): lo dice
// `mi_premium()`, `premium_de`, las RPC de ranking o el árbitro.
//
// `className` la coloca en su hueco: `rnk-corona` y `mp-corona` son las cajas que RNK-1
// reservó (O1) y que la corona llena sin moverlas; `corona-junto`, junto a un nombre en
// línea (perfil y sala, con `NombreConCorona`).
sumarTextos('es', TEXTOS_CORONA_ES)

export default function Corona({ className = '' }) {
  return (
    <svg className={`corona${className ? ` ${className}` : ''}`} viewBox="0 0 24 20" role="img"
      aria-label={t('tie.corona')} focusable="false" data-corona="">
      <path d="M2 6.2 7 11 12 2l5 9 5-4.8L20.2 16H3.8z" />
      <rect x="3.6" y="17" width="16.8" height="2.6" rx="0.8" />
    </svg>
  )
}

/**
 * El nombre que cede con «…» y la corona fuera del recorte (perfil y sala de espera).
 * El contenedor lleva la clase `con-corona` (ver `corona.css`): se pinta como hoy salvo
 * que el recorte pasa del contenedor al nombre.
 */
export function NombreConCorona({ nombre }) {
  return (
    <>
      <span className="corona-nombre">{nombre}</span>
      <Corona className="corona-junto" />
    </>
  )
}
