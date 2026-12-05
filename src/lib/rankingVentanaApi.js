// ── RNK-2 · La ventana «De siempre» · «Esta semana» del cliente ─────────────
// Rector: AJILEI_RNK-2_T1_v1.0.md §2 B.1. Normativo: Rankings v1.3 §4 y §8.1.
//
// Envuelve la API de `rankingApi.js` (la real o la del banco imitado, la misma
// que recibe la pantalla): «De siempre» es su `top`/`mio` sin tocar ni un byte
// de su camino (`ranking_top`, `ranking_mio`); «Esta semana» llama a sus
// hermanas de `20261128150000_rnk2_semana.sql` por esa misma API, con
// su mismo tope y su mismo `{ ok: false, motivo: 'sinred' }`.
//
// POR QUÉ UN ARCHIVO APARTE: `rankingApi.js` viaja en la ENTRADA (`App.jsx` lo
// importa para el mini-perfil de la victoria); sumarle esto subía `1.8b` de
// 180,2 a 180,3 KiB (medido). Esto lo importa sólo `screens/Rankings.jsx`, que
// es un trozo diferido.
//
// LA SEMANA LA DICE EL SERVIDOR: `ranking_semana_mio` devuelve SIEMPRE una
// fila con `desde` y `hasta`; aquí sólo se traducen a ms. El cliente nunca
// calcula la semana ni resta fechas para decidir qué entra (INV-91).

export const VENTANAS = /* @__PURE__ */ Object.freeze(['siempre', 'semana'])

// Este trozo NO importa nada de `rankingApi.js`: ese archivo viaja en la
// entrada, y cada nombre importado de él sería una exportación más de la
// entrada (con cuatro, `1.8b` pasaba de 180,2 a 180,3: medido). Por eso van
// aquí COPIAS de `RANKINGS`, `INVALIDO` y `traducirMio`; las prueba contra las
// de `rankingApi.js` `rankingVentanaApi.test.js`. Las filas del top las sigue
// traduciendo la propia API (`top` con el nombre de la hermana).
const RANKINGS = ['maestros', 'fortunas']
const INVALIDO = 'invalido'
const entero = (v) => {
  const n = v === null || v === undefined ? NaN : Number(v)
  return Number.isInteger(n) ? n : null
}
const num = (v) => {
  const n = v === null || v === undefined ? NaN : Number(v)
  return Number.isFinite(n) ? n : null
}

/** Copia de `rankingApi.traducirMio`: `{ puesto, total, franja, cifra, premium }`, o `null` sin `puesto` entero. */
export function traducirMioSemana(data) {
  const f = Array.isArray(data) ? data[0] : data
  if (!f || typeof f !== 'object') return null
  const puesto = entero(f.puesto)
  if (puesto === null) return null
  return { puesto, total: entero(f.total), franja: entero(f.franja), cifra: num(f.cifra), premium: f.premium === true }
}

/** La ventana de `ranking_semana_mio` → `{ desde, hasta }` en ms, o `null`. */
export function traducirSemana(data) {
  const f = Array.isArray(data) ? data[0] : data
  const desde = Date.parse(f?.desde)
  const hasta = Date.parse(f?.hasta)
  return desde < hasta ? { desde, hasta } : null
}

/**
 * @param {object} api  la de `crearRankingApi` (`top` con el nombre de la RPC, `mio`, `perfil` y `rpc`)
 * @returns {{ top(r, v): Promise, mio(r, v): Promise, ahora(): Promise<number>, perfil(u): Promise }}
 *   `mio` → `{ ok: true, mio, semana }`: `mio` como el de hoy (o `null` sin
 *   fila), `semana` = `{ desde, hasta }` en 'semana' (aunque no haya fila) y
 *   `null` en 'siempre'. `ahora` → la hora del servidor en ms (`ahora()`, la de
 *   las salas), `NaN` sin red: el desfase de «Cierra en…».
 */
export function conVentana(api) {
  const invalido = Promise.resolve({ ok: false, motivo: INVALIDO })
  const semanal = (ranking, ventana) => ventana === 'semana' && RANKINGS.includes(ranking)
  return {
    top(ranking, ventana = 'siempre') {
      if (!VENTANAS.includes(ventana)) return invalido
      return semanal(ranking, ventana) ? api.top(ranking, 'ranking_semana_top') : api.top(ranking)
    },
    mio(ranking, ventana = 'siempre') {
      if (!VENTANAS.includes(ventana)) return invalido
      if (!semanal(ranking, ventana)) return api.mio(ranking).then((r) => (r?.ok ? { ...r, semana: null } : r))
      return api.rpc('ranking_semana_mio', { p_ranking: ranking }, (data) => ({ ok: true, mio: traducirMioSemana(data), semana: traducirSemana(data) }))
    },
    ahora() {
      return api.rpc('ahora', undefined, Date.parse).then(Number)
    },
    perfil: (username) => api.perfil(username),
  }
}
