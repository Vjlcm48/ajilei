import {
  AVATAR_POR_DEFECTO, ANIMADOS_HECHOS_ARRANQUE, IDS_AVATAR, articuloAnimado, leerArticuloAvatar,
  normalizarArticuloAvatar, normalizarTonoAvatar,
} from '../config/avatares'

// ── TIE-1b 1b-ii · Núcleo puro de los avatares ───────────────────────────────
// Rector: AJILEI_TIE-1b_Fase1b-ii_Avatares_v1.1.md §3.1. Molde de `reversosCore`: sin
// React, sin DOM, sin localStorage. Va en la ENTRADA (la barra del lobby pinta el avatar
// propio): lo que solo pinta la tienda (la fila y la vitrina) vive en `tiendaCore`.
//
// INV-95 · «Pendiente» SE DERIVA, no se guarda: un animado comprado cuyo
// `<base>_<tono>_a` no está en `avatares_hechos`. Mientras está pendiente se pinta el
// estático. Sin la lista del servidor, manda el respaldo de arranque (los 6 hechos).

// ── Lo que dice el servidor ──────────────────────────────────────────────────
// Las filas de `mi_inventario('avatar')` en la foto del canal: `comprados` { articulo: tono }
// (`f01`, `f01.animado`); `enUso` el que tiene la fila en uso, o `inicial` (el gratis no
// tiene fila); `tono` el suyo. Lo que no se entiende se ignora.
export function desdeInventarioAvatares(filas) {
  const comprados = {}
  let enUso = AVATAR_POR_DEFECTO
  for (const f of Array.isArray(filas) ? filas : []) {
    if (!f || f.tipo !== 'avatar' || !leerArticuloAvatar(f.articulo)) continue
    comprados[f.articulo] = normalizarTonoAvatar(f.tono)
    if (f.en_uso === true) enUso = f.articulo
  }
  return { comprados, enUso, tono: enUso === AVATAR_POR_DEFECTO ? null : comprados[enUso] }
}

// Una sola piel por persona y base (`comprar_articulo` 8½ y `elegir_tono` de la migración
// `tie1b`): tras comprar el animado o cambiar el tono, el estático y el animado de la base
// llevan el mismo; y comprar el animado sin el estático crea el estático.
export function pielCompartida(comprados, id, tono, accion) {
  const a = leerArticuloAvatar(id)
  if (!a) return comprados
  const r = { ...comprados }
  if (accion === 'comprar' && a.animado) r[a.base] = tono
  for (const k of [a.base, articuloAnimado(a.base)]) if (Object.hasOwn(r, k)) r[k] = tono
  return r
}

/** Las semánticas del tipo para la fábrica (`lib/controlCosmetico`). */
export const CATALOGO_AVATARES = Object.freeze({
  porDefecto: AVATAR_POR_DEFECTO,
  conTonos: (id) => leerArticuloAvatar(id) !== null,
  normalizar: normalizarArticuloAvatar,
  normalizarTono: (id, tono) => (leerArticuloAvatar(id) ? normalizarTonoAvatar(tono) : null),
  desdeInventario: desdeInventarioAvatares,
  piel: pielCompartida,
})

// ── Hecho y pendiente ────────────────────────────────────────────────────────
/** ¿Existe el recurso? `hechos`: la lista de `avataresHechos()` (`'<base>_<tono>_<nivel>'`) o `null`. */
export function esHecho(hechos, base, tono, nivel = 'a') {
  if (Array.isArray(hechos)) return hechos.includes(`${base}_${tono}_${nivel}`)
  return nivel !== 'a' || ANIMADOS_HECHOS_ARRANQUE.includes(`${base}_${tono}`)
}

/**
 * Lo que se pinta de un avatar `{ base, tono: 't1'…'t4', nivel: 's' | 'a' }`: el mismo,
 * salvo el animado pendiente, que se pinta estático. `null` (la inicial) si no es del catálogo.
 */
export function paraPintar(av, hechos) {
  const a = leerArticuloAvatar(av?.base)
  if (!a || a.animado) return null
  const tono = normalizarTonoAvatar(av.tono)
  const nivel = av.nivel === 'a' && esHecho(hechos, a.base, tono) ? 'a' : 's'
  return { base: a.base, tono, nivel }
}

/** El avatar EN USO según la foto del canal, como `{ base, tono, nivel }`; `null` = la inicial. */
export function avatarDeFoto(foto) {
  const a = leerArticuloAvatar(foto?.enUso)
  if (!a) return null
  return { base: a.base, tono: normalizarTonoAvatar(foto.tono), nivel: a.animado ? 'a' : 's' }
}

/** ¿Hace falta la lista de hechos para pintarlo bien? (un animado fuera del respaldo de arranque) */
export const pideHechos = (av) => av?.nivel === 'a' && !ANIMADOS_HECHOS_ARRANQUE.includes(`${av.base}_${av.tono}`)

// ── Los de los demás ─────────────────────────────────────────────────────────
// Las filas de `avataresDe(nombres)` (`{ username, avatar, tono: 't1'…, nivel }`) como un
// mapa por la clave del nombre (sin mayúsculas, como `profiles_username_lower_uniq`).
export const claveDeNombre = (nombre) => String(nombre ?? '').toLowerCase()
export function mapaAvatares(filas) {
  const m = new Map()
  for (const f of Array.isArray(filas) ? filas : []) {
    if (f && typeof f.username === 'string') m.set(claveDeNombre(f.username), { base: f.avatar, tono: f.tono, nivel: f.nivel })
  }
  return m
}

// ── El estado de un personaje para el jugador (V2) ──────────────────────────
//   estado      'sin' · 'estatico' · 'animado' · 'pendiente' (el del nivel más alto que tiene)
//   tono        su piel (la de los dos artículos), o `null` si no tiene ninguno
//   tieneEst / tieneAni   lo comprado
//   nivelEnUso  's' · 'a' · null (no está en uso)
export function estadoBase(foto, base, hechos) {
  const c = foto?.comprados ?? {}
  const ani = articuloAnimado(base)
  const tieneEst = Object.hasOwn(c, base)
  const tieneAni = Object.hasOwn(c, ani)
  const tono = tieneAni ? c[ani] : tieneEst ? c[base] : null
  const nivelEnUso = foto?.enUso === ani ? 'a' : foto?.enUso === base ? 's' : null
  let estado = 'sin'
  if (tieneAni) estado = esHecho(hechos, base, tono) ? 'animado' : 'pendiente'
  else if (tieneEst) estado = 'estatico'
  return { base, estado, tono, tieneEst, tieneAni, nivelEnUso }
}

// ── La cuadrícula del perfil (decisión 6 del rector) ─────────────────────────
// La de AVA-1, con la misma geometría: ocho celdas como mínimo. La primera, `inicial`; luego
// un personaje por base comprada, en el orden del catálogo, pintado en su nivel más alto
// (el pendiente, estático) y que al tocarlo pone en uso ese artículo; el resto, «+».
export const CELDAS_PERFIL = 8
export function celdasPerfil(foto, hechos) {
  const celdas = [{ id: AVATAR_POR_DEFECTO, articulo: AVATAR_POR_DEFECTO, avatar: null, enUso: !leerArticuloAvatar(foto?.enUso) }]
  for (const base of IDS_AVATAR) {
    const e = estadoBase(foto, base, hechos)
    if (e.estado === 'sin') continue
    celdas.push({
      id: base,
      articulo: e.tieneAni ? articuloAnimado(base) : base,
      avatar: paraPintar({ base, tono: e.tono, nivel: e.tieneAni ? 'a' : 's' }, hechos),
      enUso: e.nivelEnUso !== null,
    })
  }
  return { celdas, mas: Math.max(0, CELDAS_PERFIL - celdas.length) }
}
