// ── ASI-1 · El interruptor de Mia, en el aparato ────────────────────────────
// Rector: AJILEI_ASI-1_Fase1L_Ajuste2_v1.0.md §3.3 («la única verdad»).
//
// UNA clave, `ajilei.mia`, con `'si'` o `'no'` (molde de `saldoOculto`): es una preferencia
// de ESTE aparato, no viaja al servidor y no se borra al cerrar sesión; «Eliminar cuenta» la
// borra con las demás `ajilei.*` (`limpiarAparato`). Sin nada guardado, Mia se ve.
//
// Quién la cambia:
//   · a No: la X de la burbuja o lanzarla a un borde (`components/Mia.jsx`);
//   · a Sí: la fila «Mia» de la hoja del ⚙ (`HojaContenido`) o la tarjeta «Pregúntale a Mia»
//     de «Cómo se juega» (`ComoSeJuega`).
// Todos leen y escriben aquí, y se enteran del cambio por `suscribir` (useSyncExternalStore).
//
// El almacén puede fallar o no existir: todo va protegido; sin almacén dura lo que la sesión.

const CLAVE = 'ajilei.mia'

const almacenDelNavegador = () => {
  try { return globalThis.localStorage ?? null } catch { return null }
}

/** @param {() => Storage|null} [almacen] */
export function crearMiaVisible(almacen = almacenDelNavegador) {
  let memoria = null
  const oyentes = new Set()
  const leer = () => {
    if (memoria !== null) return memoria
    try { memoria = almacen()?.getItem(CLAVE) !== 'no' } catch { memoria = true }
    return memoria
  }
  return {
    /** `true` salvo que el jugador la haya escondido en este aparato. */
    leer,
    poner(visible) {
      const v = !!visible
      try { almacen()?.setItem(CLAVE, v ? 'si' : 'no') } catch { /* sin almacén, dura lo que la sesión */ }
      if (v === leer()) return
      memoria = v
      oyentes.forEach((f) => f())
    },
    suscribir(f) { oyentes.add(f); return () => oyentes.delete(f) },
  }
}

export const miaVisible = crearMiaVisible()
