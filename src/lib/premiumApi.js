import { supabase } from './supabase'

// ── TIE-1b 1b-iii · Premium como dato ───────────────────────────────────────
// Rector: AJILEI_TIE-1b_Fase1b-iii_Premium_v1.0.md §2.1. Envoltorio de SOLO LECTURA:
//   · `mi_premium()` (migración `tie1b`, B.3) → `(hasta, ahora)` o cero filas. Premium
//     es `hasta > ahora` con la hora del SERVIDOR (INV-91): el reloj del teléfono no cuenta.
//   · `premium_de(p_nombres text[])` (`20261204184153_tie1b_premium_de.sql`) → una fila
//     `(username, premium)` por nombre pedido: la corona de la sala de espera.
// El cliente nunca decide quién es Premium (INV-97): lo lee de aquí, de las RPC de ranking
// (`rankingApi`, `premium` al final) o del árbitro (`players[i].premium`).
//
// Censo: `miPremium` UNA vez al entrar con sesión (`App`, junto al saldo y los artículos);
// `premiumDe` una vez por carga de la sala de espera (y solo con los nombres nuevos).
// Ningún error sube: `null` = «no se pudo», y la pantalla pinta sin corona (nunca un hueco
// ni un error).
//
// El cliente entra por parámetro para que el banco imitado del bypass cambie SÓLO la
// fuente (contrato único, ECO-1c).

/** El tope de `premium_de` (más nombres: `limite`), el mismo que `avatares_de`. */
export const TOPE_PREMIUM_DE = 200

/** La forma de `profiles_username_formato_chk`: lo que no la cumple no es un nombre. */
const NOMBRE = /^[A-Za-z0-9_]{6,15}$/
const clave = (n) => String(n).toLowerCase()

/** La respuesta de `mi_premium()` → `true` / `false`; `null` si no es una lista. */
export function traducirMiPremium(data) {
  if (!Array.isArray(data)) return null
  const f = data[0]
  if (!f) return false
  const hasta = Date.parse(f.hasta)
  const ahora = Date.parse(f.ahora)
  return Number.isFinite(hasta) && Number.isFinite(ahora) && hasta > ahora
}

/** Las filas de `premium_de` → `Map(lower(username) → boolean)`; `null` si no es una lista. */
export function traducirPremiumDe(data) {
  if (!Array.isArray(data)) return null
  const m = new Map()
  for (const f of data) {
    if (f && typeof f.username === 'string') m.set(clave(f.username), f.premium === true)
  }
  return m
}

export function crearPremiumApi(cliente = supabase) {
  return {
    /** ¿Es Premium el jugador de la sesión? `true` / `false`; `null` si no se pudo. */
    async miPremium() {
      try {
        const { data, error } = await cliente.rpc('mi_premium')
        return error ? null : traducirMiPremium(data)
      } catch {
        return null
      }
    },
    /** Quién es Premium de estos nombres (sin repetir sin mayúsculas, solo válidos, hasta 200). `Map` vacío sin nombres; `null` si no se pudo. */
    async premiumDe(nombres) {
      const vistos = new Set()
      const pedidos = (Array.isArray(nombres) ? nombres : [])
        .filter((n) => typeof n === 'string' && NOMBRE.test(n) && !vistos.has(clave(n)) && vistos.add(clave(n)))
        .slice(0, TOPE_PREMIUM_DE)
      if (!pedidos.length) return new Map()
      try {
        const { data, error } = await cliente.rpc('premium_de', { p_nombres: pedidos })
        return error ? null : traducirPremiumDe(data)
      } catch {
        return null
      }
    },
  }
}

export const premiumApi = crearPremiumApi()
