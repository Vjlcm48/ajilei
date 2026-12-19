import { BONO_BIENVENIDA } from '../config/salas'

// ── LLE-1 · La marca de La llegada, en el aparato ───────────────────────────
// Rector: AJILEI_LLE-1_Tanda_v1.0.md §1 (D-3); Fase 0 §B2.5. Pura y sin React (molde de
// `origen.js`): el almacén puede fallar o traer basura, y entonces no hay marca.
//
// UNA clave, `ajilei.llegada = { uid, origen }` (INV-12). LA ESCRIBE EL BAUTIZO
// (`useAuth.crearPerfil`), antes del `insert`, y nadie más: el Bautizo ocurre una vez por
// cuenta, así que una cuenta que ya existía nunca la ve, y otro aparato tampoco. Se borra al
// pulsar un botón de salida, o si el libro dice que no hay regalo (GEN-1: `mi_llegada`, antes
// el saldo). Quien cierra la app a medias la vuelve a ver (INV-99).
//
// `origen` es el de `profiles.origen`: hoy solo se guarda, para cuando el invitado cobre más.

const CLAVE = 'ajilei.llegada'

const almacen = () => { try { return globalThis.localStorage ?? null } catch { return null } }

/** El Bautizo de `uid` empieza: si sale bien, La llegada le toca a esta cuenta. */
export function marcarLlegada(uid, origen) {
  try { almacen()?.setItem(CLAVE, JSON.stringify({ uid, origen })) } catch { /* sin almacén, no sale */ }
}

/** ¿Le toca a esta cuenta? Se lee en el primer pintado, sin red. */
export function hayLlegada(uid) {
  try { return Boolean(uid) && JSON.parse(almacen()?.getItem(CLAVE) ?? 'null')?.uid === uid } catch { return false }
}

export function borrarLlegada() {
  try { almacen()?.removeItem(CLAVE) } catch { /* sin almacén */ }
}

/**
 * ¿El saldo confirma el regalo? `null` mientras el servidor no lo ha dicho. Un correo que ya
 * cobró el bono nace con 0 (`ya_otorgado`): la subida de 0 a 2.500 sería mentira.
 * GEN-1 · ya no decide: es la guarda SECUNDARIA de `decideLlegada` (la cuenta que la píldora va a
 * enseñar, 0 → 2.500 → 2.500 + el premio del invitado, tiene que ser la del saldo).
 */
export function confirmaRegalo(saldo, premioInvitado = 0) {
  return typeof saldo === 'number' ? saldo === BONO_BIENVENIDA + premioInvitado : null
}

/**
 * GEN-1 (D-6) · `mi_llegada()` del libro: `{ bono, invitacion, invitador }`, o `null` si no
 * contesta o contesta otra cosa (entonces La llegada no sale: la prudencia de LLE-1). Nunca lanza.
 * @param {{ rpc: Function }} cliente  `supabase` o el banco imitado
 */
export async function leerLlegadaDelLibro(cliente) {
  try {
    const { data, error } = await cliente.rpc('mi_llegada')
    if (error || !data || typeof data.bono !== 'boolean') return null
    const invitacion = Number(data.invitacion)
    return {
      bono: data.bono,
      invitacion: Number.isFinite(invitacion) && invitacion > 0 ? invitacion : 0,
      invitador: typeof data.invitador === 'string' && data.invitador ? data.invitador : null,
    }
  } catch { return null }
}

/**
 * GEN-1 (D-6, INV-99) · ¿Sale La llegada? La decide el LIBRO: sale solo si hay `bono_bienvenida`
 * de esta cuenta. El saldo queda de guarda secundaria (`confirmaRegalo`): con bono, sale si la
 * píldora va a terminar donde dice el saldo.
 *   `true` sale · `false` no sale (se borra la marca) · `null` aún no se sabe (sin libro o sin saldo)
 * @param {{ bono: boolean, invitacion: number } | null} libro  lo de `leerLlegadaDelLibro`
 * @param {number|null|undefined} saldo
 */
export function decideLlegada(libro, saldo) {
  if (!libro) return null
  if (libro.bono !== true) return false
  return confirmaRegalo(saldo, libro.invitacion ?? 0)
}
