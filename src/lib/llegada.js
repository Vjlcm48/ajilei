import { BONO_BIENVENIDA } from '../config/salas'

// ── LLE-1 · La marca de La llegada, en el aparato ───────────────────────────
// Rector: AJILEI_LLE-1_Tanda_v1.0.md §1 (D-3); Fase 0 §B2.5. Pura y sin React (molde de
// `origen.js`): el almacén puede fallar o traer basura, y entonces no hay marca.
//
// UNA clave, `ajilei.llegada = { uid, origen }` (INV-12). LA ESCRIBE EL BAUTIZO
// (`useAuth.crearPerfil`), antes del `insert`, y nadie más: el Bautizo ocurre una vez por
// cuenta, así que una cuenta que ya existía nunca la ve, y otro aparato tampoco. Se borra al
// pulsar un botón de salida, o si el saldo dice que no hay regalo. Quien cierra la app a
// medias la vuelve a ver (INV-99).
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
 */
export function confirmaRegalo(saldo) {
  return typeof saldo === 'number' ? saldo === BONO_BIENVENIDA : null
}
