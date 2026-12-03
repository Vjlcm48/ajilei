import '../styles/playingCard.css'
import CardImage from './CardImage'
import { Dorso } from './ReversoSvg'

// TIE-1b (D-7) · `reverso` es el id del reverso de ESTA carta boca abajo ('oficial' por
// defecto) y `reversoTono` su tono. El oficial sigue siendo el <img> de siempre, byte a
// byte (vía A); los comprados salen en línea por `ReversoSvg` (vía B, sellada en la
// lámina 1b-L). Un id desconocido cae al oficial: nunca una carta vacía (`Dorso`).
function PlayingCard({ card, selected, onClick, faceDown, animClass, highlight, reverso = 'oficial', reversoTono }) {
  // Túnel del v1.3 · contra personas, la carta que la vista no enseña llega como `{ dorso: true }`
  // (`lib/vistaAMesa.js`), y la mesa la pondría de cara en el pago de un rival que no se retiró
  // y no reveló (ganó porque los demás se retiraron): sin cara que pintar, la imagen salía rota.
  // Contra las IAS ninguna carta lleva `dorso`.
  if (faceDown || card?.dorso) {
    return (
      <div className={`playing-card card-back${animClass ? ` ${animClass}` : ''}`} onClick={onClick}>
        <Dorso reverso={reverso} tono={reversoTono} />
      </div>
    )
  }
  if (!card) {
    return <div className="playing-card card-empty" />
  }
  return (
    <div
      className={`playing-card${selected ? ' card-selected' : ''}${onClick ? ' card-clickable' : ''}${highlight ? ' card-winner' : ''}${animClass ? ` ${animClass}` : ''}`}
      onClick={onClick}
    >
      <CardImage card={card} />
    </div>
  )
}

export default PlayingCard
