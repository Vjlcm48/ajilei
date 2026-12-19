// ── ECO-1e · A-1 · lo puro del corredor de guiones SQL ──────────────────────
// Rector: AJILEI_ECO-1_Fase1e_v1.0.md §2. El corredor (`scripts/guiones.mjs`,
// `npm run guiones`) levanta un Postgres en memoria y corre contra él los
// guiones de `supabase/pruebas/`. Aquí vive lo que decide SIN base de datos —la
// lista de guiones, el veredicto de una tabla de resultados, el guion sin su
// `begin/rollback`— para que vitest lo pruebe sin cargar PGlite (25 MB de WASM
// que no pueden alargar cada corrida de pruebas).
//
// ── LA LISTA ES EL CONTRATO ────────────────────────────────────────────────
// Un guion nuevo en `supabase/pruebas/` que nadie declara aquí no se corre, y
// un guion que no se corre parece verde. Por eso la carpeta se compara con las
// dos listas: lo que no está ni en VIGENTES ni en RETIRADOS es un error del
// instrumento (código 2), en el corredor y en `guionesCore.test.js`.

/** Los guiones que el corredor corre, con las filas que cada uno devuelve. */
export const GUIONES_VIGENTES = Object.freeze([
  Object.freeze({ archivo: 'eco1a_verificacion.sql', filas: 21, migracion: '20261007144943_eco1a_libro.sql' }),
  Object.freeze({ archivo: 'eco1d_verificacion.sql', filas: 23, migracion: '20261009105658_eco1d_constancia_limites_valvula.sql' }),
  Object.freeze({ archivo: 'eco1g_verificacion.sql', filas: 21, migracion: '20261012230807_eco1g_video.sql' }),
  Object.freeze({ archivo: 'rnk1a_verificacion.sql', filas: 37, migracion: '20261024191731_rnk1a_libro_puntos.sql' }),
  Object.freeze({ archivo: 'cfg1c_verificacion.sql', filas: 14, migracion: '20261030001500_cfg1c_eliminar_cuenta.sql' }),
  Object.freeze({ archivo: 'cfg1b_verificacion.sql', filas: 18, migracion: '20261030013000_cfg1b_perfil.sql' }),
  Object.freeze({ archivo: 'cfg1e_verificacion.sql', filas: 19, migracion: '20261030193000_cfg1e_mano_actual.sql' }),
  Object.freeze({ archivo: 'tie1a_verificacion.sql', filas: 23, migracion: '20261031150000_tie1a_inventario.sql' }),
  Object.freeze({ archivo: 'arn4c_verificacion.sql', filas: 7, migracion: '20261103150000_arn4c_profiles_columnas.sql' }),
  Object.freeze({ archivo: 'mespvp8_verificacion.sql', filas: 14, migracion: '20261114120000_mespvp_sub8_consulta_pvp_manos.sql' }),
  Object.freeze({ archivo: 'med1a_verificacion.sql', filas: 36, migracion: '20261116120000_med1a_eventos.sql' }),
  Object.freeze({ archivo: 'tut1_verificacion.sql', filas: 23, migracion: '20261121150000_tut1_guiada.sql' }),
  // RNK-2: el de Victor (no escribe: lee la semana real) y el de datos fabricados, sólo aquí.
  Object.freeze({ archivo: 'rnk2_verificacion.sql', filas: 22, migracion: '20261128150000_rnk2_semana.sql' }),
  Object.freeze({ archivo: 'rnk2_datos_verificacion.sql', filas: 9, migracion: '20261128150000_rnk2_semana.sql' }),
  // NOC-1: el de Victor (no fabrica cuentas; lo que toca de la Noche lo deshace) y el de datos, sólo aquí.
  Object.freeze({ archivo: 'noc1_verificacion.sql', filas: 22, migracion: '20261129160000_noc1_noche.sql' }),
  Object.freeze({ archivo: 'noc1_datos_verificacion.sql', filas: 9, migracion: '20261129160000_noc1_noche.sql' }),
  // TIE-1b 1b-0: el de Victor (no escribe nada) y el de datos (compras, mejora, pack, Premium), sólo aquí.
  Object.freeze({ archivo: 'tie1b_verificacion.sql', filas: 23, migracion: '20261203150000_tie1b_tienda.sql' }),
  Object.freeze({ archivo: 'tie1b_datos_verificacion.sql', filas: 12, migracion: '20261203150000_tie1b_tienda.sql' }),
  // TIE-1b 1b-ii: el de Victor (no escribe nada) y el de datos (con avatar y sin él, el pendiente), sólo aquí.
  Object.freeze({ archivo: 'tie1b_avatares_verificacion.sql', filas: 7, migracion: '20261204160000_tie1b_avatares.sql' }),
  Object.freeze({ archivo: 'tie1b_avatares_datos_verificacion.sql', filas: 5, migracion: '20261204160000_tie1b_avatares.sql' }),
  // TIE-1b 1b-iii: el de Victor (no escribe nada) y el de datos (vigente, vencido, nunca), sólo aquí.
  Object.freeze({ archivo: 'tie1b_premium_de_verificacion.sql', filas: 5, migracion: '20261204184153_tie1b_premium_de.sql' }),
  Object.freeze({ archivo: 'tie1b_premium_de_datos_verificacion.sql', filas: 6, migracion: '20261204184153_tie1b_premium_de.sql' }),
  // ASI-1: el de Victor (no escribe nada) y el de datos (los cuatro candados, la devolución, la cascada), sólo aquí.
  // Ajuste A-2 (J-8): una fila más en cada uno (A8 y D12) por la de `registrar_evento`
  // (20261208150000_asi1_mia_eventos.sql); la migración de referencia sigue siendo la del contador.
  Object.freeze({ archivo: 'asi1_mia_verificacion.sql', filas: 10, migracion: '20261207190000_asi1_mia.sql' }),
  Object.freeze({ archivo: 'asi1_mia_datos_verificacion.sql', filas: 12, migracion: '20261207190000_asi1_mia.sql' }),
  // POST-1: sólo el de Victor (no escribe nada: el Grupo B prueba el cuerpo desplegado de
  // semana_fortunas sobre una tabla temporal). Los datos fabricados con cuentas siguen en
  // rnk2_datos y tie1b_datos, traducidos a la regla nueva.
  Object.freeze({ archivo: 'post1_verificacion.sql', filas: 5, migracion: '20261210230000_post1_semana.sql' }),
  // ANU-1: el de Victor (no escribe nada: prueba el cuerpo desplegado de registrar_evento sobre
  // tablas temporales, molde de POST-1).
  Object.freeze({ archivo: 'anu1_verificacion.sql', filas: 7, migracion: '20261211180000_anu1_eventos.sql' }),
  // LLE-1: el de Victor, con el mismo molde (no escribe nada).
  Object.freeze({ archivo: 'lle1_verificacion.sql', filas: 7, migracion: '20261212200000_lle1_eventos.sql' }),
  // SOP-1: el de Victor (no escribe nada) y el de datos (la oferta, el repetido, el tope de 5, cada fallo, la cascada), sólo aquí.
  Object.freeze({ archivo: 'sop1_verificacion.sql', filas: 10, migracion: '20261214153000_sop1_tickets.sql' }),
  Object.freeze({ archivo: 'sop1_datos_verificacion.sql', filas: 11, migracion: '20261214153000_sop1_tickets.sql' }),
  // NOC-2: sólo el de Victor (lo que toca de la Noche lo deshace; no usa los mandos). La A5 de
  // noc1_verificacion se tradujo a la forma nueva de `noche_estado` en la misma tanda.
  Object.freeze({ archivo: 'noc2_verificacion.sql', filas: 9, migracion: '20261217160000_noc2_proxima_hasta.sql' }),
  // GEN-1 1b+1c: el de Victor (fabrica cuentas y lo deshace todo, molde de TUT-1) y el de datos
  // (los borrados de cuenta, el `inv` sin forma, el alta repetida), sólo aquí.
  Object.freeze({ archivo: 'gen1_verificacion.sql', filas: 24, migracion: '20261218220000_gen1_invitacion.sql' }),
  Object.freeze({ archivo: 'gen1_datos_verificacion.sql', filas: 5, migracion: '20261218220000_gen1_invitacion.sql' }),
])

/**
 * Los que ya no se corren, y por qué. El de la 1c (E10 de la 1e): corre en UNA
 * transacción, `now()` no se mueve y sienta 16 veces a la misma cuenta; desde
 * los límites por minuto de la 1d corta en su prueba 9 (la 11.ª sentada es
 * `limite`). Sus pruebas críticas viven en el guion de la 1d (22 y 23).
 */
export const GUIONES_RETIRADOS = Object.freeze([
  Object.freeze({
    archivo: 'eco1c_verificacion.sql', desde: 'ECO-1d',
    motivo: 'corta en su prueba 9 desde los límites por minuto; sus críticas, en el guion de la 1d (22 y 23)',
  }),
])

// Las pruebas 1 y 2 del guion de la 1a cuentan las CUATRO cuentas de antes de
// ECO-1 (D3), que la migración del libro bautiza con su bono. El banco las
// siembra justo antes de esa migración, como el banco de sesión de la 1a.
// Correos de `example.com`, con cuatro formas canónicas distintas (un punto y
// un `+` de más para que `correo_canonico` tenga algo que hacer).
export const SEMBRAR_ANTES_DE = '20261007144943_eco1a_libro.sql'
export const CUENTAS_PREVIAS = Object.freeze([
  Object.freeze({ id: '10000000-0000-4000-8000-000000000001', correo: 'Previa.Uno+s25@example.com', usuario: 'PreviaUno' }),
  Object.freeze({ id: '10000000-0000-4000-8000-000000000002', correo: 'previa.dos@example.com', usuario: 'PreviaDos' }),
  Object.freeze({ id: '10000000-0000-4000-8000-000000000003', correo: 'Previa.Tres@Example.com', usuario: 'PreviaTres' }),
  Object.freeze({ id: '10000000-0000-4000-8000-000000000004', correo: 'previacuatro@example.com', usuario: 'PreviaCuatro' }),
])

// El Postgres de la base real (`supabase/.temp/postgres-version` el día de la
// 1e). PGlite trae otra versión mayor: la diferencia es CONOCIDA y está en el
// registro de invariantes (§6). El corredor imprime las dos en cada corrida.
export const POSTGRES_SUPABASE = '17.6.1'

/**
 * Compara la carpeta de guiones con las dos listas.
 * @param {string[]} archivos  los `.sql` de `supabase/pruebas/`
 * @returns {{ vigentes: object[], retirados: object[], sinDeclarar: string[], faltan: string[] }}
 */
export function clasificarGuiones(archivos) {
  const hay = new Set(archivos)
  const declarados = new Set([...GUIONES_VIGENTES, ...GUIONES_RETIRADOS].map((g) => g.archivo))
  return {
    vigentes: GUIONES_VIGENTES.filter((g) => hay.has(g.archivo)),
    retirados: GUIONES_RETIRADOS.filter((g) => hay.has(g.archivo)),
    sinDeclarar: archivos.filter((a) => !declarados.has(a)).sort(),
    faltan: GUIONES_VIGENTES.filter((g) => !hay.has(g.archivo)).map((g) => g.archivo),
  }
}

/**
 * El guion sin su `begin;` … `rollback;`: el segundo camino de «no deja
 * rastro» (la función de `pg_temp` que se deshace sola). Exige UNA línea de
 * cada, a solas en su línea; si no, `null`: el guion cambió de forma y el
 * corredor no adivina.
 */
export function sinTransaccion(sql) {
  const lineas = String(sql).replace(/\r\n/g, '\n').split('\n')
  const es = (palabra) => (l) => l.trim().toLowerCase() === `${palabra};`
  const begins = lineas.filter(es('begin')).length
  const rollbacks = lineas.filter(es('rollback')).length
  if (begins !== 1 || rollbacks !== 1) return null
  return lineas.filter((l) => !es('begin')(l) && !es('rollback')(l)).join('\n')
}

/** ¿La migración trae su propia transacción? (la 0001 sí; las demás las envuelve el corredor). */
export const traeTransaccion = (sql) => /^\s*begin;\s*$/im.test(String(sql)) && /^\s*commit;\s*$/im.test(String(sql))

/**
 * El veredicto de la tabla que devuelve un guion (`prueba | resultado | detalle`).
 * Verde solo si trae EXACTAMENTE las filas esperadas y todas dicen PASA. Sin
 * tabla o sin filas es 'error': un guion que no contesta no midió nada.
 * @returns {{ veredicto: 'verde'|'rojo'|'error', fallos: string[] }}
 */
export function veredictoGuion(filas, esperadas) {
  if (!Array.isArray(filas) || filas.length === 0) return { veredicto: 'error', fallos: ['el guion no devolvió ninguna fila'] }
  const fallos = []
  for (const f of filas) {
    if (f?.resultado !== 'PASA') fallos.push(`${f?.prueba ?? '(sin nombre)'} → ${f?.resultado ?? '(sin resultado)'} · ${f?.detalle ?? ''}`)
  }
  if (filas.length !== esperadas) fallos.push(`devolvió ${filas.length} filas y se esperaban ${esperadas}`)
  return { veredicto: fallos.length ? 'rojo' : 'verde', fallos }
}

/**
 * Las tablas cuyo contenido cambió entre dos fotos del banco (`{ tabla: huella }`).
 * Vacío = sin rastro.
 */
export function rastro(antes, despues) {
  const tablas = [...new Set([...Object.keys(antes ?? {}), ...Object.keys(despues ?? {})])].sort()
  return tablas.filter((t) => (antes ?? {})[t] !== (despues ?? {})[t])
}
