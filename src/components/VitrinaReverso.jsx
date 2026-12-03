import '../styles/vitrina.css'
import '../styles/luz.css'
import '../styles/playingCard.css'
import '../styles/vitrinaReverso.css'
import { Dorso } from './ReversoSvg'
import { atributosTapete } from '../hooks/tapetesCore'
import { TONOS_REVERSO, normalizarReverso, reversoConTonos } from '../config/reversos'
import { t } from '../config/textos'

// ── TIE-1b · La vitrina del reverso (D-8) ────────────────────────────────────
// Rector: AJILEI_TIE-1b_Fase1L_Lamina_v1.0.md §1.5 (sellada el 2026-12-03) y
// AJILEI_TIE-1b_Fase1b-i_Reversos_v1.0.md §4. El reverso no es fieltro: su vitrina es
// la caja `grande` de la de tapetes (`.vit` + `.vit-fondo` + `.vit-mesa`, los mismos
// tokens y la misma luz de LUZ-1) con el tapete EN USO del jugador, y encima una carta
// boca abajo grande con el reverso. La carta sale de `Dorso`, la misma rama que la de
// la mesa (`PlayingCard`): mismas variables para el mismo reverso y tono (INV-94,
// `diagDSK tienda` · `rev-vitrina`). La Vitrina de tapetes no se toca (INV-77).

export default function VitrinaReverso({ reverso, tono, tapete, tapeteTono }) {
  const { tapete: dt, tono: dn } = atributosTapete(tapete, tapeteTono)
  return (
    <div className="vit vit-grande vit-reverso" data-tapete={dt ?? undefined} data-tapete-tono={dn ?? undefined} aria-hidden="true">
      <div className="vit-fondo">
        <div className="vit-mesa">
          <div className="playing-card card-back vit-reverso-carta" data-rev={normalizarReverso(reverso)}>
            <Dorso reverso={reverso} tono={tono} />
          </div>
        </div>
      </div>
    </div>
  )
}

/** La minicarta del reverso (el disco de la fila del estante y de los tonos). */
export function MiniReverso({ reverso, tono, className = 'vit-reverso-disco' }) {
  return (
    <span className={className} aria-hidden="true">
      <Dorso reverso={reverso} tono={tono} />
    </span>
  )
}

/** Los tonos del reverso (verde y azul), con el molde de botones `.tie-tono` de la tienda. */
export function SelectorTonoReverso({ reverso, tono, onElegir }) {
  const id = normalizarReverso(reverso)
  if (!reversoConTonos(id)) return null
  return (
    <div className="tie-tonos" role="radiogroup" aria-label={t('tie.tono')}>
      {TONOS_REVERSO.map((tn) => (
        <button
          key={tn}
          type="button"
          role="radio"
          aria-checked={tono === tn}
          className={`tie-tono${tono === tn ? ' is-on' : ''}`}
          data-accion={`tie-rev-tono-${tn}`}
          onClick={() => onElegir(tn)}
        >
          <MiniReverso reverso={id} tono={tn} />
          <span>{t(`tie.tono.${tn}`)}</span>
        </button>
      ))}
    </div>
  )
}
