import { useId } from 'react'
import fuente from '../assets/cards/reverso_carta_mesa.svg?raw'
import reversoUrl from '../assets/cards/reverso_carta_mesa.svg?no-inline'
import { REVERSO_POR_DEFECTO, normalizarReverso } from '../config/reversos'
import { coloresReverso, conBandas } from '../config/reversosColores'

// ── TIE-1b · El reverso en línea (vía B de D-9) ──────────────────────────────
// Rector: AJILEI_TIE-1b_Fase1L_Lamina_v1.0.md §1.2 y §1.4 (lámina 1b-L, sellada el
// 2026-12-03) y AJILEI_TIE-1b_Fase1b-i_Reversos_v1.0.md §3. Pinta TODO reverso que no
// sea el oficial; el oficial sigue siendo el <img> de `PlayingCard` (vía A, byte a byte).
//
// UN SOLO DIBUJO: el de la copia de mesa del oficial (`reverso_carta_mesa.svg`,
// 1005×1420, REV-1), leído tal cual y con tres cambios de texto:
//   · los tres colores del campo (#41101c, #4a1422, #531826) pasan a variables
//     (`--rev-campo`, `--rev-raya`, `--rev-halo`); el oro no se toca;
//   · dos capas nuevas, apagadas salvo en el tricolor: sus bandas sobre el campo
//     y la viñeta de la mesa (0,26) bajo el marco;
//   · los id llevan un sufijo por instancia: con cinco cartas en la mesa, un
//     `url(#rvPin)` repetido tomaría los colores de la PRIMERA carta del árbol.
// `preserveAspectRatio="xMidYMid slice"` es el `object-fit: cover` del <img>.

const BANDAS =
  '<linearGradient id="rvBandas" x1="0" y1="0" x2="0" y2="1">' +
  '<stop offset="0" stop-color="#3c331b"/><stop offset=".08" stop-color="#3c331b"/>' +
  '<stop offset=".40" stop-color="#1c2e45"/><stop offset=".62" stop-color="#1c2e45"/>' +
  '<stop offset=".92" stop-color="#3e191e"/><stop offset="1" stop-color="#3e191e"/></linearGradient>' +
  '<radialGradient id="rvVineta" cx="50%" cy="50%" r="72%">' +
  '<stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="1"/></radialGradient>'

const PLANTILLA = fuente
  .replace(/<!--[\s\S]*?-->/g, '')
  .replace(/^<svg[^>]*>/, '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1005 1420" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">')
  // La raya: su fondo es el campo (en el tricolor, transparente sobre las bandas).
  .replace('<rect width="36" height="36" fill="#41101c"/>', '<rect width="36" height="36" style="fill:var(--rev-fondo-raya)"/>')
  .replace('fill="#4a1422"', 'style="fill:var(--rev-raya)"')
  .replaceAll('stop-color="#531826"', 'style="stop-color:var(--rev-halo)"')
  .replace('</defs>\n\n', `${BANDAS}</defs>\n\n`)
  .replace(
    '<rect x="-47.5" width="1005" height="1420" fill="#41101c"/>',
    '<rect x="-47.5" width="1005" height="1420" style="fill:var(--rev-campo)"/>' +
    '<rect x="-47.5" width="1005" height="1420" fill="url(#rvBandas)" style="opacity:var(--rev-bandas)"/>',
  )
  .replace(
    '<ellipse cx="455" cy="650" rx="340" ry="540" fill="url(#rvHalo)"/>',
    '<ellipse cx="455" cy="650" rx="340" ry="540" fill="url(#rvHalo)"/>' +
    '<rect x="-47.5" width="1005" height="1420" fill="url(#rvVineta)" style="opacity:var(--rev-vineta)"/>',
  )

/** Las variables del campo para un reverso y tono (en `style`). */
function variablesReverso(id, tono) {
  const bandas = conBandas(id)
  const k = coloresReverso(id, tono)
  return {
    '--rev-campo': k.campo,
    '--rev-raya': k.raya,
    '--rev-halo': k.halo,
    '--rev-fondo-raya': bandas ? 'transparent' : k.campo,
    '--rev-bandas': bandas ? 1 : 0,
    '--rev-vineta': bandas ? 0.26 : 0,
  }
}

export default function ReversoSvg({ reverso, tono }) {
  const sufijo = useId().replace(/[^a-zA-Z0-9]/g, '')
  const html = PLANTILLA.replace(/(id="|#)(rv)/g, `$1rv${sufijo}`)
  return (
    <span
      className="reverso-svg"
      data-reverso={normalizarReverso(reverso)}
      style={{ display: 'block', width: '100%', height: '100%', ...variablesReverso(reverso, tono) }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}

// ── El dorso de una carta, en cualquier sitio (§3) ───────────────────────────
// El oficial (y todo id desconocido) es el <img> de siempre, byte a byte (vía A); los
// demás, `ReversoSvg`. Lo usan `PlayingCard` (la mesa) y la vitrina y la minicarta de
// la tienda: la carta de la vitrina y la de la mesa salen de la MISMA rama.
const ESTILO_IMG = { width: '100%', height: '100%', display: 'block', objectFit: 'cover' }
export function Dorso({ reverso, tono }) {
  return normalizarReverso(reverso) === REVERSO_POR_DEFECTO
    ? <img src={reversoUrl} alt="" style={ESTILO_IMG} />
    : <ReversoSvg reverso={reverso} tono={tono} />
}
