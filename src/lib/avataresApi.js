import { supabase } from './supabase'

// ── TIE-1b 1b-ii · El avatar de los demás y los animados hechos ─────────────
// Rector: AJILEI_TIE-1b_Fase1b-ii_Avatares_v1.1.md §1.0. Envoltorio de SOLO
// LECTURA sobre la migración `20261204160000_tie1b_avatares.sql`:
//   · `avatares_de(p_nombres text[])` → (username, avatar, tono smallint, nivel)
//   · `avatares_hechos` (select con política) → (base, tono, nivel)
// Por NOMBRE (rector, STOP-S): Rankings y el mini-perfil sólo tienen el
// `username`; la sala de espera también lo tiene. Una llamada por pantalla con
// los nombres que ya tiene; quien no venga en la respuesta se pinta con la
// inicial. El servidor compara sin mayúsculas y devuelve el nombre tal como está
// en `profiles`: quien pinta empareja con `claveNombre`. Ningún error sube:
// `null` = «no se pudo», y la pantalla se queda con la inicial (o con el
// respaldo de arranque de `config/avatares.js` para «hecho»).
//
// El cliente entra por parámetro para que el banco imitado del bypass cambie
// SÓLO la fuente (contrato único, ECO-1c).

/** El tope de `avatares_de` (más nombres: `limite`). */
export const TOPE_AVATARES_DE = 200

/** La forma de `profiles_username_formato_chk`: lo que no la cumple no es un nombre. */
const NOMBRE = /^[A-Za-z0-9_]{6,15}$/
/** La clave de un nombre, como la unicidad de `profiles` (`lower(username)`). */
export const claveNombre = (nombre) => String(nombre).toLowerCase()
const BASE = /^[fm]0[1-6]$/
const NIVEL = new Set(['s', 'a'])

/** Las filas de `avatares_de` como `{ username, avatar, tono: 't1'…'t4', nivel: 's'|'a' }`; `null` si no es una lista. */
export function traducirAvatares(data) {
  if (!Array.isArray(data)) return null
  return data
    .filter((f) => f && typeof f.username === 'string' && BASE.test(f.avatar)
      && Number.isInteger(f.tono) && f.tono >= 1 && f.tono <= 4 && NIVEL.has(f.nivel))
    .map((f) => ({ username: f.username, avatar: f.avatar, tono: `t${f.tono}`, nivel: f.nivel }))
}

/** Las filas de `avatares_hechos` como `'<base>_<tono>_<nivel>'` (p. ej. `f01_t1_a`); `null` si no es una lista. */
export function traducirHechos(data) {
  if (!Array.isArray(data)) return null
  return data
    .filter((f) => f && BASE.test(f.base) && /^t[1-4]$/.test(f.tono) && NIVEL.has(f.nivel))
    .map((f) => `${f.base}_${f.tono}_${f.nivel}`)
}

export function crearAvataresApi(cliente = supabase) {
  return {
    /** El avatar en uso de cada nombre (sin repetir sin mayúsculas, solo nombres válidos, hasta 200). `[]` sin nombres; `null` si no se pudo. */
    async avataresDe(nombres) {
      const vistos = new Set()
      const pedidos = (Array.isArray(nombres) ? nombres : [])
        .filter((n) => typeof n === 'string' && NOMBRE.test(n) && !vistos.has(claveNombre(n)) && vistos.add(claveNombre(n)))
        .slice(0, TOPE_AVATARES_DE)
      if (!pedidos.length) return []
      try {
        const { data, error } = await cliente.rpc('avatares_de', { p_nombres: pedidos })
        return error ? null : traducirAvatares(data)
      } catch {
        return null
      }
    },
    /** Los recursos hechos, como `'<base>_<tono>_<nivel>'`; `null` si no se pudo. */
    async avataresHechos() {
      try {
        const { data, error } = await cliente.from('avatares_hechos').select('base, tono, nivel')
        return error ? null : traducirHechos(data)
      } catch {
        return null
      }
    },
  }
}

export const avataresApi = crearAvataresApi()
