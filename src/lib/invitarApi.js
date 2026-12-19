// ── GEN-1 · La API de la invitación (el enlace personal, los amigos, La llegada) ──
// Rector: AJILEI_GEN-1_Tanda1bc_v1.0.md §3 B.1; la migración `20261218220000_gen1_invitacion.sql`
// §10. Sin React.
//
// Cuatro RPC, ninguna mueve dinero (el cliente nunca acredita HC de invitación):
//   mi_enlace_invitacion()        → { estado, codigo }   el código estable de la cuenta (lo crea
//                                   la primera vez)
//   mis_invitaciones()            → { n_pagadas, tope, ya_juegan, pendientes: { cuenta, total_hc,
//                                   nombres } }   la hoja «Tu enlace» y el aviso agrupado del lobby
//   marcar_invitaciones_vistas()  → { estado, marcadas }  al cerrarse ese aviso
//   mi_llegada()                  → { bono, invitacion, invitador }  La llegada por el libro (D-6)
// El invitador cobra en el servidor, cuando su amigo cierra la primera mano (los disparadores de
// la migración): cuando el lobby se entera, el dinero ya está en el saldo. El aviso solo lo cuenta.
// En 5173 con el bypass las contesta el banco imitado (`dev/bancoImitado.js`). Ninguna lanza:
// `{ data, error }` como `salasApi`.

/** El origen fijo de los enlaces que se comparten (el mismo de `salaEsperaCore.ORIGEN_ENLACE`). */
export const ORIGEN_INV = 'https://ajilei.io/'
export const TOPE_INV = 20

/** `https://ajilei.io/?inv=<código>`: ni el correo ni el nombre de usuario (Fase 0 B3.4). */
export function enlacePersonal(codigo) {
  return `${ORIGEN_INV}?inv=${codigo}`
}

let laApi = null
/** Una API por carga: con el bypass, la del banco imitado (nunca la red); si no, Supabase. */
export const apiInvitar = () => (laApi ??= import.meta.env.DEV && import.meta.env.VITE_AUTH_BYPASS
  ? import('../dev/billeteraFalsa').then((m) => crearInvitarApi(m.bancoDelBypass()))
  : import('./supabase').then((m) => crearInvitarApi(m.supabase)))

/**
 * El aviso de la invitación que trajo ESTA visita (`?inv=`), en el toast del lobby, o `null`.
 *   · el código es el de la propia cuenta                         → «Ese enlace es el tuyo»
 *   · el libro no contestó (`llegada` null) → nada: sin saberlo, no se afirma
 *   · la cuenta nació en esta visita con el bono → nada: si la invitación pagó lo dice La llegada,
 *     y si no pagó (código que no existe, tope…) no es «ya cobró»
 *   · cobró la invitación pero no el bono (volvió con otra cuenta): nada, porque sí sumó
 *   · si no → «Esta cuenta ya cobró…»: una cuenta que ya existía, también si entró invitada por
 *     otro enlace (su línea del libro es para siempre), o un correo que ya cobró
 * @param {{ inv: string|null, miCodigo: string|null, nueva: boolean, llegada: object|null }} p
 */
export function claveAviso({ inv, miCodigo = null, nueva = false, llegada = null }) {
  if (!inv) return null
  if (miCodigo && inv === miCodigo) return 'inv.aviso.propio'
  if (!llegada) return null
  const bono = llegada.bono === true
  if (nueva && bono) return null
  if (!bono && Number(llegada.invitacion) > 0) return null
  return 'inv.aviso.cobrada'
}

/**
 * El aviso de saldo de los amigos que ya jugaron su primera mano (`mis_invitaciones().pendientes`):
 * UNO por entrada al lobby, nunca uno por amigo. Con un amigo lo nombra; con varios, los cuenta.
 * El dinero ya está en el saldo (lo pagó el servidor): la píldora sube el total de una vez, del
 * saldo menos el total al saldo. Sin pendientes o sin saldo conocido, `null`.
 * @returns {{ clave: string, monto: number, desde: number, hasta: number, params: object } | null}
 */
export function avisoDePendientes(pendientes, saldo) {
  const cuenta = Number(pendientes?.cuenta) || 0
  const monto = Number(pendientes?.total_hc) || 0
  if (cuenta <= 0 || monto <= 0 || typeof saldo !== 'number') return null
  const nombres = Array.isArray(pendientes?.nombres) ? pendientes.nombres : []
  const params = cuenta === 1 ? { amigo: String(nombres[0] ?? '') } : { n: cuenta }
  return { clave: cuenta === 1 ? 'inv.aviso.amigo' : 'inv.aviso.amigos', monto, desde: Math.max(0, saldo - monto), hasta: saldo, params }
}

/** Cuántos nombres enseña «Ya juegan» en la hoja: los últimos amigos que jugaron. */
export const YA_JUEGAN = 5

/**
 * La línea «Ya juegan: Carmen, Luis, Ana…» de la hoja: los últimos `YA_JUEGAN` nombres (el
 * primero, el más reciente) y los puntos suspensivos si hay más amigos que nombres. Sin
 * amigos, `null`: la caja se queda reservada (O1) pero vacía.
 * @param {string[]} ultimos  lo que da `mis_invitaciones().ya_juegan`, del más reciente al más viejo
 * @param {number} n          los amigos que ya le pagaron (`n_pagadas`)
 * @returns {{ clave: string, nombres: string[] } | null}
 */
export function lineaYaJuegan(ultimos, n) {
  const nombres = (Array.isArray(ultimos) ? ultimos : []).filter(Boolean).map(String).slice(0, YA_JUEGAN)
  if (!nombres.length) return null
  const clave = Math.max(Number(n) || 0, nombres.length) > nombres.length
    ? 'inv.yajuegan.mas' : nombres.length === 1 ? 'inv.yajuegan.uno' : 'inv.yajuegan.varios'
  return { clave, nombres }
}

/** Las vías que `registrar_evento` admite para `invitacion_enviada` (`gen1_invitacion.sql` §11). */
export const VIAS_INVITACION = Object.freeze(['share', 'wa', 'copiar'])

/** @param {{ rpc: Function }} cliente  `supabase` o el banco imitado */
export function crearInvitarApi(cliente) {
  const llamar = (nombre) => Promise.resolve()
    .then(() => cliente.rpc(nombre))
    .then(
      ({ data, error }) => (error ? { data: null, error: String(error.message ?? 'error') } : { data, error: null }),
      () => ({ data: null, error: 'red' }),
    )
  return {
    /** `{ codigo, url }` o el error (`sin_sesion`, `limite`…). */
    miEnlace: () => llamar('mi_enlace_invitacion').then((r) => {
      if (r.error) return r
      const codigo = r.data?.estado === 'ok' ? r.data.codigo : null
      return codigo ? { data: { codigo, url: enlacePersonal(codigo) }, error: null } : { data: null, error: r.data?.estado ?? 'error' }
    }),
    misInvitaciones: () => llamar('mis_invitaciones'),
    /** Cuántas marcó, o el error: una marca que no llega no se reintenta en la sesión. */
    marcarVistas: () => llamar('marcar_invitaciones_vistas').then((r) => (
      r.error ? r : r.data?.estado === 'ok' ? { data: r.data.marcadas ?? 0, error: null } : { data: null, error: r.data?.estado ?? 'error' }
    )),
    miLlegada: () => llamar('mi_llegada'),
    /** `mi_billetera()`: el saldo que ya incluye lo que el servidor pagó (número), o el error. */
    miSaldo: () => llamar('mi_billetera').then((r) => {
      const n = typeof r.data === 'number' ? r.data : Number(r.data)
      return r.error || r.data === null || !Number.isFinite(n) ? { data: null, error: r.error ?? 'sin_saldo' } : { data: n, error: null }
    }),
    /** `invitacion_enviada { via }`: dispara y olvida, como `lib/eventos`. Medición, no dinero. */
    registrarEnvio: (via) => {
      if (!VIAS_INVITACION.includes(via)) return
      try {
        Promise.resolve(cliente.rpc('registrar_evento', { p_tipo: 'invitacion_enviada', p_datos: { via } })).then(() => {}, () => {})
      } catch { /* sin cliente: se pierde */ }
    },
  }
}
