import { useLayoutEffect, useRef, useState } from 'react'
import '../styles/avatar.css'
import { urlAvatar, srcsetAvatar } from '../lib/avatarUrl'

// ── TIE-1b 1b-ii · El avatar, en sus nueve huecos (INV-95) ───────────────────
// Rector: AJILEI_TIE-1b_Fase1b-ii_Avatares_v1.1.md §3.2, lámina sellada (STOP-L) y
// decisiones del rector. UN componente para todos los huecos: barra del lobby, hoja del
// ⚙, perfil (cabecera, fila «Avatar» y cuadrícula), fila de Rankings, mini-perfil (el de
// Rankings, el de la sala y el de la victoria) y silla de la sala de espera. En la MESA no
// se usa nunca (INV-04: los óvalos no se tocan).
//
// Pinta DENTRO del hueco, no el hueco: la caja, el borde y el fondo son los de hoy.
//   · sin avatar (`avatar` nulo) → `inicial`, tal cual: la letra, o el icono de persona en
//     la barra y la hoja (decisión del rector, punto 4). Mismo DOM que antes: Δ = 0 (V4).
//   · con avatar → la `<img>`: el estático con `srcset` 128/256/512 y `sizes` = el ancho REAL
//     de la caja (medido aquí; no se supone), así el navegador nunca pinta una imagen más
//     chica que el hueco × DPR (decisión 7). El animado tiene un solo archivo (256): va sin
//     `srcset`. El pendiente llega ya como estático (`paraPintar`).
//
// `avatar` = `{ base, tono, nivel }` (de `useAvatarPropio` / `useAvataresDe`); `eager` solo
// en la barra del lobby (la ve todo el mundo al entrar); `nombre`, el texto alternativo
// (vacío en los huecos que ya son `aria-hidden`).
//
// A3-1 · ROBUSTEZ: si el animado no carga (`onError`: el archivo falta en Storage, la red),
// la imagen cae al ESTÁTICO del mismo tono, que viaja con la app; nunca queda un círculo
// vacío. `onCaida` avisa al hueco (la vitrina deja de pintarlo a 102).
export default function Avatar({ avatar = null, inicial = null, eager = false, nombre = '', onCaida = null }) {
  if (!avatar) return inicial
  return <ImagenAvatar key={`${avatar.base}_${avatar.tono}_${avatar.nivel}`} avatar={avatar} eager={eager} nombre={nombre} onCaida={onCaida} />
}

function ImagenAvatar({ avatar, eager, nombre, onCaida }) {
  const ref = useRef(null)
  const [ancho, setAncho] = useState(0)
  const [caido, setCaido] = useState(false)
  useLayoutEffect(() => {
    const img = ref.current
    if (!img) return undefined
    // `offsetWidth`: la hoja y el mini-perfil entran con un `scale` que falsea el rect.
    const medir = () => setAncho(img.offsetWidth)
    medir()
    if (typeof ResizeObserver === 'undefined') return undefined
    const ro = new ResizeObserver(medir)
    ro.observe(img)
    return () => ro.disconnect()
  }, [])
  const { base, tono } = avatar
  const nivel = avatar.nivel === 'a' && !caido ? 'a' : 's'
  const alFallar = () => {
    if (nivel !== 'a') return
    setCaido(true)
    onCaida?.()
  }
  const fuente = ancho === 0 ? {}
    : nivel === 'a' ? { src: urlAvatar(base, tono, 'a') }
      : { src: urlAvatar(base, tono, 's', 256), srcSet: srcsetAvatar(base, tono), sizes: `${ancho}px` }
  return (
    <img
      ref={ref}
      className="av-img"
      alt={nombre}
      draggable="false"
      decoding="async"
      loading={eager ? 'eager' : 'lazy'}
      data-avatar={`${base}_${tono}_${nivel}`}
      data-avatar-caido={caido ? '' : undefined}
      onError={alFallar}
      {...fuente}
    />
  )
}
