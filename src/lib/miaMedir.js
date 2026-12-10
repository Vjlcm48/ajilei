import { supabase } from './supabase'
import { registrarEvento } from './eventos'

// ── ASI-1 · K-7 · Los eventos de Mia que escribe el cliente ─────────────────
// Rector: AJILEI_ASI-1_Fase1_Codigo_v1.0.md §1 (K-7) y §4.4; el canal de MED-1a
// (`lib/eventos.registrarEvento`, dispara y olvida). La lista blanca del servidor
// (`registrar_evento`, migración asi1_mia) admite estos cuatro y nada más:
//   mia_abrir   { pantalla }  · la ventana se abrió (burbuja o «Pregúntale a Mia»);
//   mia_idea    { clave }     · tocó una idea: su id (`lobby.ias`), nunca su texto;
//   mia_ocultar { via }       · 'x' o 'lanzar';
//   mia_mostrar { via }       · 'cfg' (la fila del ⚙) o 'como' («Cómo se juega»).
// `mia_mensaje` y `mia_tope` los escribe el servidor (`mia_contar`): no salen de aquí.
//
// SIN TEXTO (normativo §7.1): cada evento lleva UNA clave, y su valor tiene que ser un
// identificador corto (minúsculas, cifras, punto, guion). Lo que no lo sea no se envía.
//
// Módulo aparte y diminuto: lo importan el canal (`miaCanal`) y la hoja del ⚙, que no
// cargan el trozo de Mia (con el interruptor en No, el trozo no se pide: K-8).

export const CLAVE_DE = /* @__PURE__ */ Object.freeze({
  mia_abrir: 'pantalla', mia_idea: 'clave', mia_ocultar: 'via', mia_mostrar: 'via',
})

const IDENTIFICADOR = /^[a-z0-9][a-z0-9._-]{0,39}$/

/** Los datos del evento, o `null` si el tipo no es de Mia o el valor no es un identificador. */
export function datosMia(tipo, valor) {
  const clave = Object.hasOwn(CLAVE_DE, tipo) ? CLAVE_DE[tipo] : null
  if (!clave || typeof valor !== 'string' || !IDENTIFICADOR.test(valor)) return null
  return { [clave]: valor }
}

/** Dispara y olvida. `cliente` se inyecta en las pruebas. */
export function medirMia(tipo, valor, cliente = supabase) {
  const datos = datosMia(tipo, valor)
  if (datos) registrarEvento(cliente, tipo, datos)
}
