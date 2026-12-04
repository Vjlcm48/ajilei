import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { AVATAR_KEY, AVATAR_TONO_KEY, normalizarArticuloAvatar } from '../config/avatares'
import { avatarDeFoto, paraPintar, pideHechos, mapaAvatares, claveDeNombre } from './avataresCore'

// ── TIE-1b 1b-ii · Estado de los avatares ────────────────────────────────────
// Rector: AJILEI_TIE-1b_Fase1b-ii_Avatares_v1.1.md §3.1. Molde de `useReversos`: el estado
// del avatar PROPIO vive en el canal (`lib/controlAvatares`) y aquí quedan la copia del
// aparato, la suscripción y lo que leen los nueve huecos (INV-95):
//   · `useAvatarPropio()`  el propio, para la barra, la hoja del ⚙, el perfil (×3), el
//                          mini-perfil propio (Rankings, sala y victoria) y la silla propia.
//   · `useAvataresDe(nombres)`  los de los demás, UNA llamada por carga de la lista (Rankings,
//                          mini-perfil ajeno, sala de espera): solo pide los nombres nuevos.
//   · `useHechos(pedir)`   `avatares_hechos`, una vez por carga de página, cuando hace falta
//                          (al abrir la tienda y al pintar un animado fuera del respaldo).
//
// El canal y la API se enchufan UNA vez en `App` (`enchufarAvatares`), como el video: la
// victoria vive dentro de la mesa, que no pasa por el marco común de las pantallas, y nueve
// huecos en siete pantallas no justifican pasar el canal de mano en mano.
//
// `ajilei.avatar` y `ajilei.avatar.tono` guardan el avatar EN USO para pintar la barra antes
// de que conteste el servidor y sin red (INV-12). Lo comprado no se guarda (INV-76).

export function crearAlmacenAvatares(almacen = () => window.localStorage) {
  return {
    leer() {
      try {
        return { enUso: almacen().getItem(AVATAR_KEY), tono: almacen().getItem(AVATAR_TONO_KEY) }
      } catch {
        return { enUso: null, tono: null }
      }
    },
    guardar(enUso, tono) {
      try {
        almacen().setItem(AVATAR_KEY, normalizarArticuloAvatar(enUso))
        if (tono) almacen().setItem(AVATAR_TONO_KEY, tono)
        else almacen().removeItem(AVATAR_TONO_KEY)
      } catch { /* storage denegado: la copia vive sólo en esta sesión */ }
    },
  }
}

const SIN_CANAL = { suscribir: () => () => {}, leer: () => null }

/** La foto del canal (`{ cargado, comprados, enUso, tono }`), o `null` sin canal. */
export function useAvatares(control) {
  const c = control ?? SIN_CANAL
  return useSyncExternalStore(c.suscribir, c.leer)
}

// ── El enchufe ───────────────────────────────────────────────────────────────
let canal = null
let api = null
/** `App`, una vez: el canal del propio y la API de lectura (`lib/avataresApi`). */
export function enchufarAvatares({ control = null, api: a = null } = {}) {
  canal = control
  api = a
  hechos = null
  pidiendo = null
}
export const canalAvatares = () => canal

// ── Los hechos (`avatares_hechos`) ───────────────────────────────────────────
let hechos = null
let pidiendo = null
const oyentesHechos = new Set()
const suscribirHechos = (fn) => { oyentesHechos.add(fn); return () => oyentesHechos.delete(fn) }
const leerHechos = () => hechos

/** Pide la lista una vez (sin API o con una ya pedida, nada). */
export function cargarHechos() {
  if (hechos || pidiendo || !api) return pidiendo
  pidiendo = api.avataresHechos().then((lista) => {
    pidiendo = null
    if (lista) {
      hechos = lista
      for (const f of oyentesHechos) f()
    }
  })
  return pidiendo
}

/** La lista de hechos (o `null`: manda el respaldo de arranque); con `pedir`, la carga. */
export function useHechos(pedir = false) {
  const h = useSyncExternalStore(suscribirHechos, leerHechos)
  useEffect(() => { if (pedir) cargarHechos() }, [pedir])
  return h
}

/** El avatar propio para pintar (`{ base, tono, nivel }`), o `null`: la inicial. */
export function useAvatarPropio() {
  const foto = useAvatares(canal)
  const av = avatarDeFoto(foto)
  const h = useHechos(pideHechos(av))
  return paraPintar(av, h)
}

/**
 * Los avatares de los demás por nombre. Pide a `avataresDe` los nombres que aún no pidió
 * (una llamada por carga de la lista; si llegan más, solo los nuevos). Devuelve
 * `(nombre) => { base, tono, nivel } | null`.
 */
export function useAvataresDe(nombres) {
  const clave = [...new Set((Array.isArray(nombres) ? nombres : []).filter(Boolean).map(claveDeNombre))].sort().join(',')
  const [mapa, setMapa] = useState(() => new Map())
  const pedidos = useRef(new Set())
  useEffect(() => {
    if (!api || !clave) return undefined
    const ya = pedidos.current
    const faltan = clave.split(',').filter((k) => !ya.has(k))
    if (!faltan.length) return undefined
    for (const k of faltan) ya.add(k)
    let resuelto = false
    api.avataresDe(faltan).then((filas) => {
      resuelto = true
      if (!filas) return
      const nuevos = mapaAvatares(filas)
      setMapa((m) => new Map([...m, ...nuevos]))
    })
    // StrictMode monta dos veces: lo que quedó en vuelo se vuelve a poder pedir.
    return () => { if (!resuelto) for (const k of faltan) ya.delete(k) }
  }, [clave])
  const h = useHechos([...mapa.values()].some(pideHechos))
  return (nombre) => paraPintar(mapa.get(claveDeNombre(nombre)), h)
}
