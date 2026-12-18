import { supabase } from './supabase'

// ── NOC-1 · La puerta del cliente a la Noche ────────────────────────────────
// Rector: AJILEI_NOC-1_T1_v1.0.md §C.2. Viaja con el trozo de la franja (`trozos.noche`),
// no en la entrada, y no importa de `rankingApi.js`: la franja no arrastra la API de los
// rankings al lobby. Envoltorio delgado, sin estado y sin reglas.
//
// UNA RPC: `noche_estado()` (migración `20261129160000_noc1_noche.sql`), que devuelve UNA
// fila `{ activa, desde, hasta, proxima_desde, ahora, proxima_hasta }` (NOC-2:
// `20261217160000_noc2_proxima_hasta.sql` añade el fin de la próxima). La ventana la calcula
// el servidor (INV-92): aquí no se sabe qué día es sábado. Se traducen los instantes a ms y
// nada más. Antes del push de NOC-2 la base no trae `proxima_hasta`: llega `null`.
//
// NUNCA RECHAZA. Una red caída, un error de la base o una fila sin forma llegan como
// `null`, y la franja no se pinta: el lobby es el de siempre. No hay tope propio: la franja
// no bloquea nada (INV-56 no aplica), y el `fetch` del SDK ya corta a los 8 s.
//
// El cliente entra por parámetro para que el banco imitado del bypass (`?noc2=`, vía
// `dev/billeteraFalsa.js`) cambie SÓLO la fuente, como en las demás API.

const ms = (v) => {
  if (v === null || v === undefined) return null
  const n = typeof v === 'number' ? v : Date.parse(v)
  return Number.isFinite(n) ? n : null
}

/** La fila de `noche_estado()` → `{ activa, desde, hasta, proxima_desde, ahora, proxima_hasta }` en ms, o `null`. */
export function traducirNoche(data) {
  const f = Array.isArray(data) ? data[0] : data
  if (!f || typeof f !== 'object') return null
  return {
    activa: f.activa === true,
    desde: ms(f.desde),
    hasta: ms(f.hasta),
    proxima_desde: ms(f.proxima_desde),
    ahora: ms(f.ahora),
    proxima_hasta: ms(f.proxima_hasta),
  }
}

export function crearNocheApi(cliente = supabase) {
  return {
    /** La fila de la franja, o `null` (sin red, error o sin fila). Nunca rechaza. */
    async estado() {
      try {
        const { data, error } = await cliente.rpc('noche_estado')
        return error ? null : traducirNoche(data)
      } catch {
        return null
      }
    },
  }
}

export const nocheApi = crearNocheApi()
