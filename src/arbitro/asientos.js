// ── MOT-1 1b · De las sillas de la sala a los índices del motor ─────────────
// Normativo: contrato §1 (K-11). `sala_jugadores.asiento` va de 0 a 4 y puede tener
// huecos; `players[i]` no. El orden de los asientos es el orden de los turnos.

/** v1.8 · el reverso de quien no tiene otro en uso (el vinotinto de siempre). */
export const REVERSO_OFICIAL = 'oficial'

//
// v1.8 (TIE-1b) · cada silla trae además el reverso en uso de su jugador (con su tono) y si es
// Premium, leídos UNA vez al arrancar (`nucleo.js`, `conCosmeticos`). Sin ellos, el oficial y
// `false`: una silla de antes (o de una base sin la migración `tie1b`) arranca como siempre.

/**
 * @param {{ asiento: number, uid: string, nombre?: string, reverso?: string, reversoTono?: string|null, premium?: boolean }[]} sillas las de la sala
 * @returns {{ silla: number, uid: string, nombre: string|null, reverso: string, reversoTono: string|null, premium: boolean }[]} el índice es la posición
 */
export function compactarAsientos(sillas) {
  return [...sillas]
    .sort((a, b) => a.asiento - b.asiento)
    .map(({ asiento, uid, nombre, reverso, reversoTono, premium }) => ({
      silla: asiento,
      uid,
      nombre: nombre ?? null,
      reverso: typeof reverso === 'string' && reverso !== '' ? reverso : REVERSO_OFICIAL,
      reversoTono: typeof reverso === 'string' && reverso !== '' && typeof reversoTono === 'string' ? reversoTono : null,
      premium: premium === true,
    }))
}
