import { useState } from 'react'
import '../styles/vitrinaAvatar.css'
import Avatar from './Avatar'
import ChipToken from './ChipToken'
import { useIdioma } from '../hooks/useIdioma'
import { TONOS_AVATAR, ANIMADOS_512, pielDe } from '../config/avatares'
import { montoTexto } from '../config/tapetes'
import { clavesRecibo } from '../hooks/tiendaCore'

// ── TIE-1b 1b-ii · El estante y la vitrina de los avatares ───────────────────
// Rector: AJILEI_TIE-1b_Fase1b-ii_Avatares_v1.1.md §3.3; lámina sellada en el STOP-L
// (V2 el estante, V3 la vitrina con el ajuste L-1). Lo que se decide (estado, precio,
// `cta`, pendiente) lo da `tiendaCore` (`filasAvatares`, `vistaAvatar`); aquí solo se pinta.

/**
 * El personaje grande de la vitrina y del recibo, en su hueco (ajuste L-1: 160 px CSS en
 * teléfono, 200 en PC). El animado de 256 se pinta a 102 dentro (`.is-256`) salvo que su archivo
 * falle (A3-1): entonces `Avatar` cae al estático del mismo tono y éste llena el hueco.
 * Montarlo con `key` por avatar, para que una caída no pase al siguiente.
 */
function AvatarGrande({ avatar }) {
  const [caido, setCaido] = useState(false)
  const a256 = avatar?.nivel === 'a' && !caido && !ANIMADOS_512.includes(`${avatar.base}_${avatar.tono}`)
  return (
    <span className="tie-ava-vit-hueco">
      <span className={`tie-ava-grande${a256 ? ' is-256' : ''}`}>
        <Avatar avatar={avatar} eager onCaida={() => setCaido(true)} />
      </span>
    </span>
  )
}
const claveAvatar = (a) => (a ? `${a.base}_${a.tono}_${a.nivel}` : 'inicial')

/**
 * Tramo A3 · el recibo: lo que pinta la ventana de compra en su estado de éxito (`Tienda`,
 * `data-estado="recibo"`). El avatar comprado en la piel elegida, en el MISMO hueco que la
 * vitrina (160 px en teléfono, 200 en PC, el animado de 256 a 102 dentro), y el texto del caso
 * (`tiendaCore.clavesRecibo`). El halo dorado es de la ventana (`vitrinaAvatar.css`).
 */
export function ReciboAvatar({ recibo, idTexto }) {
  const { t } = useIdioma()
  const nombre = t(`tie.ava.nombre.${recibo.base}`)
  return (
    <div
      className="tie-ava-recibo"
      data-accion="tie-recibo"
      data-ava={recibo.base}
      data-ava-tono={recibo.tono}
      data-recibo-caso={recibo.caso}
      data-recibo-hechos={recibo.n ?? undefined}
    >
      <AvatarGrande key={claveAvatar(recibo.pinta)} avatar={recibo.pinta} />
      <p id={idTexto} className="tie-ava-recibo-txt" data-accion="tie-recibo-txt">
        {clavesRecibo(recibo).map((k) => t(k, { nombre })).join(' ')}
      </p>
    </div>
  )
}

/** V2 · el disco de la fila: 56 px CSS con el personaje en su nivel más alto (el pendiente, estático). */
export function MiniAvatar({ avatar }) {
  return <span className="tie-ava-mini" aria-hidden="true"><Avatar avatar={avatar} /></span>
}

/**
 * V3 · la vitrina: el personaje grande, el conmutador Estático / Animado (siempre, punto 9),
 * las cuatro pieles y la línea de la ficha.
 *
 * Ajuste L-1: el HUECO mide 160 px CSS en teléfono y 200 en PC y no cambia nunca; el animado
 * cuyo archivo es de 256 (los que no están en `ANIMADOS_512`) se pinta a 102 dentro de él,
 * para no estirarlo. Cambiar de nivel o de piel no mueve nada de lo que hay debajo.
 */
export default function VitrinaAvatar({ vista, onTono, onNivel }) {
  const { t } = useIdioma()
  const piel = pielDe(vista.id)
  const nombre = t(`tie.ava.nombre.${vista.id}`)
  const venta = vista.venta === 'animado' ? `tie.ava.venta.animado.${vista.sexo}` : vista.venta ? `tie.ava.venta.${vista.venta}` : null
  return (
    <section
      className="tie-vitrina tie-ava-vitrina"
      data-accion="tie-vitrina-avatar"
      data-ava={vista.id}
      data-ava-tono={vista.tono}
      data-ava-nivel={vista.nivel}
      data-ava-pendiente={vista.pendiente ? '' : undefined}
    >
      <AvatarGrande key={claveAvatar(vista.pinta)} avatar={vista.pinta} />
      <div className="tie-ava-nivel" role="radiogroup" aria-label={`${t('tie.ava.estatico')} / ${t('tie.ava.animado')}`}>
        {['s', 'a'].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={vista.nivel === n}
            className={`sal-chip tie-ava-chip${vista.nivel === n ? ' is-on' : ''}`}
            data-accion={`ava-nivel-${n}`}
            onClick={() => onNivel(n)}
          >
            {t(n === 's' ? 'tie.ava.estatico' : 'tie.ava.animado')}
          </button>
        ))}
      </div>
      <div className="tie-ava-tonos" role="radiogroup" aria-label={t('tie.ava.tono')}>
        <span className="tie-ava-tonos-t">{t('tie.ava.tono')}</span>
        <span className="tie-ava-muestras">
          {TONOS_AVATAR.map((tn, i) => (
            <button
              key={tn}
              type="button"
              role="radio"
              aria-checked={vista.tono === tn}
              aria-label={t('tie.ava.tono.n', { n: i + 1 })}
              className={`tie-ava-muestra${vista.tono === tn ? ' is-on' : ''}`}
              data-accion={`ava-tono-${tn}`}
              style={{ '--piel': piel[i] }}
              onClick={() => onTono(tn)}
            />
          ))}
        </span>
      </div>
      <p className="tie-ficha tie-ava-ficha">
        {/* A3-1 · antes de comprar: la venta (un precio, los cuatro tonos) y, si el tono que se mira
            no está animado, su nota de 72 h; después, la producción de ese tono. */}
        {venta && <span className="tie-ava-venta" data-accion="ava-venta">{t(venta, { nombre })}</span>}
        {vista.nota72 && <span className="tie-ava-venta tie-ava-pend" data-accion="ava-nota72">{t('tie.ava.nota72')}</span>}
        {vista.produccion
          ? <span className="tie-ava-pend" data-accion="ava-pendiente">{t(`tie.ava.produccion.${vista.sexo}`)}</span>
          : !vista.comprado
            ? <span className="tie-precio"><ChipToken size="icon" />{montoTexto(vista.precio)} HC</span>
            : vista.cta === 'usar' ? <span className="tie-comprado">{t('tie.comprado')}</span> : null}
        {vista.mejora && <span data-accion="ava-mejora">{t('tie.ava.mejora')}</span>}
      </p>
    </section>
  )
}
