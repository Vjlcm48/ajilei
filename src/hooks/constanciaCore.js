// ── ECO-1d · La constancia, vista desde el teléfono ─────────────────────────
// Rector: AJILEI_ECO-1_Fase1d_v1.0.md §2.2 y el plan aprobado del STOP-1 (§1).
// Módulo PURO, sin React ni red: lo que aquí se decide se sella con pruebas sin
// jsdom (hallazgo de FRZ-1). El servidor es quien cuenta y quien paga
// (`marcar_ingreso`, migración eco1d); aquí sólo se decide CUÁNDO preguntarle y
// qué pinta la ficha del lobby (lámina `laminas/eco1d`, ubicación A, aprobada).
//
// ── CUÁNDO SE PREGUNTA ──────────────────────────────────────────────────────
// Al arrancar con sesión y perfil, una vez por cuenta (la guarda de App), y al
// volver a primer plano SÓLO si a la vez:
//   · el día de Chicago del reloj del teléfono ya no es el último que dijo el
//     servidor (o el servidor aún no ha dicho ninguno: la llamada del arranque
//     no llegó o contestó `limite`);
//   · no hay otra llamada en curso;
//   · pasaron al menos 60 s desde la última.
// El reloj del teléfono sólo decide cuándo preguntar: si miente, lo peor es una
// llamada de más, que el servidor contesta con `ya_marcado`.

/** Cada cuántos días seguidos se cobra. Espejo: `constancia_ciclo()` del SQL. */
export const CICLO_CONSTANCIA = 3

/** Lo mínimo entre dos llamadas que no son la del arranque. */
export const ESPERA_MARCAR_MS = 60_000

const FECHA_CHICAGO = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit',
})

/** El día de Chicago de un instante, 'AAAA-MM-DD' (como `dia_chicago` del SQL). */
export function diaChicago(ms) {
  return FECHA_CHICAGO.format(new Date(ms))
}

/**
 * ¿Toca preguntar al volver a primer plano?
 * @param {{ultimoDia:string|null, enVuelo:boolean, ultimaLlamada:number|null}} estado
 * @param {number} ahora  ms
 */
export function debeMarcar(estado, ahora) {
  if (!estado || estado.enVuelo) return false
  if (estado.ultimaLlamada !== null && ahora - estado.ultimaLlamada < ESPERA_MARCAR_MS) return false
  return diaChicago(ahora) !== estado.ultimoDia
}

/**
 * La ficha del lobby tras una respuesta de `marcar_ingreso`.
 *   lleno    cuántas monedas del ciclo están llenas (1, 2 o 3).
 *   racha    los días seguidos (LLE-1): el día 1 de un ciclo es racha 1 si empieza o se
 *            rompió, y 4, 7, 10… si viene de cobrar.
 *   posa     un contador: sube con cada ingreso NUEVO (`ok`) y la moneda del
 *            día se posa con un salto cuando cambia. `ya_marcado` no lo mueve:
 *            abrir otra vez el mismo día no salta.
 *   avisoId  si el ingreso cobró, el aviso de saldo que lo cuenta: la moneda
 *            del día se posa CUANDO ese aviso empieza a contar, no antes.
 * Una respuesta sin datos (`red`, `limite`, `sin_*`) deja la ficha como estaba.
 */
export function fichaTrasMarcar(previa, r, avisoId = null) {
  if (!r || !(r.diaDelCiclo >= 1 && r.diaDelCiclo <= CICLO_CONSTANCIA)) return previa ?? null
  if (r.codigo === 'ok') {
    return { lleno: r.diaDelCiclo, racha: r.racha, posa: (previa?.posa ?? 0) + 1, avisoId: r.cobrado > 0 ? avisoId : null }
  }
  if (r.codigo === 'ya_marcado') {
    return { lleno: r.diaDelCiclo, racha: r.racha, posa: previa?.posa ?? 0, avisoId: previa?.avisoId ?? null }
  }
  return previa ?? null
}

// ── LLE-1 · El recordatorio de la primera entrada del día ───────────────────
// Rector: AJILEI_LLE-1_Tanda_v1.0.md §1 (D-2 y D-5). Los textos y la cápsula viajan en el
// trozo `llegada`; aquí, cuál toca.

/** La fecha del teléfono, 'AAAA-MM-DD', en su propia hora (la que el jugador ve). */
export function fechaDelTelefono(ms) {
  const d = new Date(ms)
  const dos = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`
}

/**
 * La clave del recordatorio, o `null` si no toca (el día 3 es el del cobro).
 *   · racha 1: empieza o se rompió, «Racha nueva»; 4, 7, 10…: «Día 1 de 3».
 *   · `.hoy`: la fecha del teléfono va por delante del día del servidor (la madrugada de
 *     Venezuela, que en Chicago aún es ayer). Ahí «mañana» haría perder la racha.
 * @param {{lleno:number, racha:number}|null} ficha
 * @param {string|null} dia   el del servidor, en la respuesta de `marcar_ingreso`
 * @param {string} fecha      la del teléfono
 */
export function claveRecordatorio(ficha, dia, fecha) {
  const base = ficha?.lleno === 2 ? 'dia2' : ficha?.lleno === 1 ? (ficha.racha === 1 ? 'nueva' : 'dia1') : null
  if (base === null) return null
  return `lob.constancia.${base}${dia && fecha > dia ? '.hoy' : ''}`
}

/**
 * ¿La moneda del día ya se ve llena? Siempre, salvo que espere a su aviso de
 * cobro: entonces cuando ese aviso es el que se pinta y ya cuenta.
 */
export function monedaPosada(ficha, avisoEnCurso, contando) {
  if (!ficha?.avisoId) return true
  return avisoEnCurso?.id === ficha.avisoId && contando === true
}

/** La ficha suelta su aviso (terminó, o se vació la fila al entrar en la mesa). */
export function soltarAvisoDeFicha(ficha) {
  return ficha?.avisoId ? { ...ficha, avisoId: null } : ficha
}
