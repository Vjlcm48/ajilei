import { useSyncExternalStore } from 'react'
import { REVERSO_KEY, REVERSO_TONO_KEY, normalizarReverso } from '../config/reversos'

// ── TIE-1b · Estado y persistencia de los reversos ───────────────────────────
// Rector: AJILEI_TIE-1b_Fase1b-i_Reversos_v1.0.md §2. Molde de `useTapetes`: el
// estado vive en el canal (`lib/controlReversos`) y aquí quedan la copia del aparato
// y la suscripción.
//
// `ajilei.reverso` y `ajilei.reverso.tono` guardan el reverso EN USO para que la
// mesa lo pinte antes de que conteste el servidor y sin red (INV-12). Lo comprado no
// se guarda: lo dice `mi_inventario` (INV-76).

export function crearAlmacenReversos(almacen = () => window.localStorage) {
  return {
    leer() {
      try {
        return { enUso: almacen().getItem(REVERSO_KEY), tono: almacen().getItem(REVERSO_TONO_KEY) }
      } catch {
        return { enUso: null, tono: null }
      }
    },
    guardar(enUso, tono) {
      try {
        almacen().setItem(REVERSO_KEY, normalizarReverso(enUso))
        if (tono) almacen().setItem(REVERSO_TONO_KEY, tono)
        else almacen().removeItem(REVERSO_TONO_KEY)
      } catch { /* storage denegado: la copia vive sólo en esta sesión */ }
    },
  }
}

const SIN_CANAL = { suscribir: () => () => {}, leer: () => null }

/** La foto del canal (`{ cargado, comprados, enUso, tono }`), o `null` sin canal. */
export function useReversos(control) {
  const c = control ?? SIN_CANAL
  return useSyncExternalStore(c.suscribir, c.leer)
}
