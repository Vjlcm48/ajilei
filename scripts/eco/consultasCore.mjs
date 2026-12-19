// ── MED-1a T3 · lo puro de la pasada `med_consultas` ────────────────────────
// Rector: AJILEI_MED-1a_T3_v1.0.md §3. Las consultas de `supabase/consultas/` son
// texto que Victor pega en el SQL Editor: si una campaña renombra una columna,
// tienen que romperse A LA VISTA. `scripts/guiones.mjs` las ejecuta contra el
// banco PGlite; aquí vive lo que decide sin base de datos (la lista, la cabecera
// y los veredictos), para que vitest lo pruebe sin cargar PGlite.
//
// Como con los guiones, LA LISTA ES EL CONTRATO: un `.sql` que nadie declara aquí
// no se corre, y lo que no se corre parece verde.

const consulta = (nn, slug, pregunta, familia = 'med') => Object.freeze({
  nn, archivo: `${familia}_${nn}_${slug}.sql`, nombre: `${familia.toUpperCase()} · ${nn} · ${pregunta}`,
})

export const CONSULTAS_MED = Object.freeze([
  consulta('01', 'cuentas_nuevas', 'Cuentas nuevas por día y embudo código → nombre'),
  consulta('02', 'activos', 'Activos por día (entró / jugó)'),
  consulta('03', 'manos_ias', 'Manos contra las IAS, total y por activo'),
  consulta('04', 'manos_humanos', 'Manos contra humanos, total y promedio por partida'),
  consulta('05', 'retencion', 'Retención D1/D7/D30'),
  consulta('06', 'sesiones', 'Tiempo de sesión'),
  consulta('07', 'tapetes', 'Tapetes comprados'),
  consulta('08', 'mano_actual', '«Mano actual» antes y después de las 20'),
  consulta('09', 'partidas_pvp', 'Partidas PvP por tamaño, apuesta, entrada y ritmo'),
  consulta('10', 'reconexiones_recargas', 'Reconexiones y recargas de las partidas PvP'),
  consulta('11', 'pausa_anuncio', 'La pausa de anuncio: cuántos omiten y a qué segundo'),
  consulta('12', 'origen_pais', 'Origen y país de las cuentas nuevas'),
  consulta('13', 'vigilancia', 'Vigilancia de la medición'),
  // GEN-1 1b+1c · reescrita: la invitación por semana (la de antes, por mes, ya no medía nada de GEN-1).
  consulta('14', 'generador', 'Generador: la invitación por semana'),
  // ANU-1 · los tres `anuncio_ia_*` del cliente (D-11). La 11 sigue siendo la de personas.
  consulta('15', 'pausa_ias', 'La pausa de anuncio contra las IAS'),
  // LLE-1 · los cuatro `llegada_*` (D-6) y la constancia, que sólo lee `ingreso`.
  consulta('16', 'llegada', 'La llegada'),
  consulta('17', 'constancia', 'La constancia día a día'),
])

// NOC-1 · T1 §D · las consultas de la Noche. Misma carpeta, misma cabecera y la misma
// pasada; la única diferencia es que la auditoría lleva DOS FECHAS que se cambian a mano
// (el CTE `parametros`). Con las de ejemplo corre igual: vacía, pero corre.
export const CONSULTAS_NOC = Object.freeze([
  consulta('01', 'auditoria', 'Auditoría de una Noche', 'noc'),
])

// TIE-1b 1b-0 · los avatares animados pendientes de producir (D-4): lo que Victor mira para
// cumplir las 72 h. Lleva, comentada, la sentencia inversa para marcar uno hecho.
export const CONSULTAS_TIE = Object.freeze([
  consulta('01', 'pedidos', 'Avatares animados pendientes', 'tie'),
])

// SOP-1 · los tickets que llegan a soporte desde Mia. Lleva, comentada, la sentencia para
// marcar uno atendido.
export const CONSULTAS_SOP = Object.freeze([
  consulta('01', 'tickets', 'Tickets', 'sop'),
])

/** Todas las que corre `med_consultas`. */
export const CONSULTAS = Object.freeze([...CONSULTAS_MED, ...CONSULTAS_NOC, ...CONSULTAS_TIE, ...CONSULTAS_SOP])

/** Compara la carpeta con la lista. */
export function clasificarConsultas(archivos) {
  const hay = new Set(archivos)
  const declaradas = new Set(CONSULTAS.map((c) => c.archivo))
  return {
    vigentes: CONSULTAS.filter((c) => hay.has(c.archivo)),
    sinDeclarar: archivos.filter((a) => !declaradas.has(a)).sort(),
    faltan: CONSULTAS.filter((c) => !hay.has(c.archivo)).map((c) => c.archivo),
  }
}

/**
 * La cabecera comentada de una consulta: la primera línea es su nombre para el
 * SQL Editor; después, `-- Clave: valor`. Una línea `--   …` continúa la anterior.
 * @returns {{ nombre: string|null, contesta?: string, definiciones?: string, lee?: string, ventana?: string, columnas: string[] }}
 */
export function leerCabecera(sql) {
  const lineas = String(sql).replace(/\r\n/g, '\n').split('\n')
  const comentarios = []
  for (const l of lineas) {
    if (!l.startsWith('--')) break
    comentarios.push(l)
  }
  const out = { nombre: comentarios[0]?.match(/^-- ((?:MED|NOC|TIE|SOP) · \d\d · .+)$/)?.[1] ?? null }
  let clave = null
  for (const l of comentarios.slice(1)) {
    const m = l.match(/^-- (Contesta|Definiciones|Lee|Ventana|Columnas): (.+)$/)
    if (m) {
      clave = m[1].toLowerCase()
      out[clave] = m[2].trim()
    } else if (clave && /^-- {3}\S/.test(l)) {
      out[clave] += ` ${l.slice(5).trim()}`
    } else {
      clave = null
    }
  }
  out.columnas = (out.columnas ?? '').split(',').map((c) => c.trim()).filter(Boolean)
  return out
}

/** Lo que la cabecera de una consulta tiene que traer, sin ejecutarla. */
export function fallosDeCabecera(consultaMed, cabecera) {
  const fallos = []
  if (cabecera.nombre !== consultaMed.nombre) fallos.push(`la cabecera se llama «${cabecera.nombre}» y la lista dice «${consultaMed.nombre}»`)
  for (const clave of ['contesta', 'definiciones', 'lee', 'ventana']) {
    if (!cabecera[clave]) fallos.push(`la cabecera no trae «${clave}»`)
  }
  if (!cabecera.columnas.length) fallos.push('la cabecera no promete columnas')
  return fallos
}

/** Las columnas devueltas contra las prometidas: nombre, número y orden. */
export function fallosDeColumnas(cabecera, campos) {
  const reales = (campos ?? []).map((c) => c.name)
  if (reales.join('|') === cabecera.columnas.join('|')) return []
  return [`columnas: prometía ${cabecera.columnas.length} (${cabecera.columnas.join(', ')}) y devolvió ${reales.length} (${reales.join(', ')})`]
}

const SALA_11 = 'e1a3a000-0000-4000-8000-000000000011'
const SALA_13 = 'e1a3a000-0000-4000-8000-000000000013'
const num = (v) => (v === null || v === undefined ? null : Number(v))
const distinto = (nombre, real, esperado) => (real === esperado ? [] : [`${nombre}: ${real} y se esperaba ${esperado}`])

const evento = (tipo, datos) => `(null, '${tipo}', '${JSON.stringify(datos)}'::jsonb)`
const anuncio = (tipo, asiento, extra = {}) => evento(tipo, { sala: SALA_11, mano: 7, asiento, ...extra })
const pausaIA = (tipo, extra = {}) => evento(tipo, { mano: 7, reto: 'basico', ...extra })

/**
 * Las dos consultas con más lógica se prueban con filas fabricadas, que se
 * deshacen en la misma transacción. La 11, con un asiento por cada salida y dos
 * omisiones (4 s y 6 s): mediana 5,0 y p90 5,8.
 */
export const PRUEBAS_CON_DATOS = Object.freeze([
  Object.freeze({
    archivo: 'med_11_pausa_anuncio.sql',
    siembra: `insert into public.eventos (jugador_id, tipo, datos) values
      ${[
    ...[0, 1, 2, 3, 4].map((a) => anuncio('anuncio_inicio', a)),
    anuncio('anuncio_omitido', 0, { ms: 4000 }),
    anuncio('anuncio_omitido', 1, { ms: 6000 }),
    anuncio('anuncio_vuelto', 2, { ms: 30000, como: 'tope' }),
    anuncio('anuncio_vuelto', 3, { ms: 9000, como: 'mesa' }),
  ].join(',\n      ')}`,
    comprobar(filas) {
      if (filas.length !== 1) return [`devolvió ${filas.length} filas y se esperaba 1 (la mano 7)`]
      const f = filas[0]
      return [
        ...distinto('mano', num(f.mano), 7),
        ...distinto('pausas', num(f.pausas), 1),
        ...distinto('asientos', num(f.asientos), 5),
        ...distinto('omitieron', num(f.omitieron), 2),
        ...distinto('pct_omitieron', num(f.pct_omitieron), 40),
        ...distinto('segundo_mediana', num(f.segundo_mediana), 5),
        ...distinto('segundo_p90', num(f.segundo_p90), 5.8),
        ...distinto('devueltos_tope', num(f.devueltos_tope), 1),
        ...distinto('devueltos_mesa', num(f.devueltos_mesa), 1),
        ...distinto('no_volvieron (inicio sin cierre)', num(f.no_volvieron), 1),
        ...distinto('pct_no_volvieron', num(f.pct_no_volvieron), 20),
      ]
    },
  }),
  Object.freeze({
    archivo: 'med_13_vigilancia.sql',
    siembra: `insert into public.eventos (jugador_id, tipo, datos) values
      ${evento('medicion_invalida', { sala: SALA_13, efecto: 'fabricado' })}`,
    comprobar(filas) {
      const total = filas.find((f) => f.seccion === 'medicion_invalida' && f.nombre === 'filas')
      const detalle = filas.filter((f) => f.seccion === 'medicion_invalida' && f.nombre !== 'filas')
      if (!total) return ['no trae la fila medicion_invalida · filas']
      return [
        ...distinto('medicion_invalida · valor', num(total.valor), 1),
        ...distinto('medicion_invalida · estado', total.estado, 'DEFECTO'),
        ...distinto('filas de detalle', detalle.length, 1),
        ...distinto('el detalle lleva la sala', String(detalle[0]?.detalle ?? '').includes(SALA_13), true),
      ]
    },
  }),
  // ANU-1 · cinco pausas de Básico tras la mano 7 (dos omisiones a 5 y 9 s, dos enteras y
  // una sin cierre) y una de Avanzado tras la 14, sin cierre. Las de personas
  // (`anuncio_omitido`, mano 7) no se cuelan.
  Object.freeze({
    archivo: 'med_15_pausa_ias.sql',
    siembra: `insert into public.eventos (jugador_id, tipo, datos) values
      ${[
    ...Array.from({ length: 5 }, () => pausaIA('anuncio_ia_inicio')),
    pausaIA('anuncio_ia_omitido', { ms: 5000 }),
    pausaIA('anuncio_ia_omitido', { ms: 9000 }),
    pausaIA('anuncio_ia_vuelto', { ms: 30000 }),
    pausaIA('anuncio_ia_vuelto', { ms: 30000 }),
    pausaIA('anuncio_ia_inicio', { mano: 14, reto: 'avanzado' }),
    anuncio('anuncio_omitido', 0, { ms: 4000 }),
  ].join(',\n      ')}`,
    comprobar(filas) {
      if (filas.length !== 2) return [`devolvió ${filas.length} filas y se esperaba 2 (básico · 7 y avanzado · 14)`]
      const [b, a] = filas
      return [
        ...distinto('básico · reto', b.reto, 'basico'),
        ...distinto('básico · mano', num(b.mano), 7),
        ...distinto('básico · pausas', num(b.pausas), 5),
        ...distinto('básico · omitieron', num(b.omitieron), 2),
        ...distinto('básico · pct_omitieron', num(b.pct_omitieron), 40),
        ...distinto('básico · segundo_mediana', num(b.segundo_mediana), 7),
        ...distinto('básico · segundo_p90', num(b.segundo_p90), 8.6),
        ...distinto('básico · completas', num(b.completas), 2),
        ...distinto('básico · sin_cierre', num(b.sin_cierre), 1),
        ...distinto('básico · pct_sin_cierre', num(b.pct_sin_cierre), 20),
        ...distinto('avanzado · mano', num(a.mano), 14),
        ...distinto('avanzado · pausas', num(a.pausas), 1),
        ...distinto('avanzado · segundo_mediana (sin omisiones)', num(a.segundo_mediana), null),
        ...distinto('avanzado · pct_sin_cierre', num(a.pct_sin_cierre), 100),
      ]
    },
  }),
  // LLE-1 · tres cuentas de hace 3 días: una toca y sale por «Aprende» y vuelve al día
  // siguiente; otra la ve y no pulsa nada; la tercera no la ve. Las cuentas previas del banco
  // son de hoy: solo mueven `cuentas_nuevas`, y por eso se suma lo demás.
  Object.freeze({
    archivo: 'med_16_llegada.sql',
    siembra: `${cuentasLle(3)}
      insert into public.eventos (jugador_id, tipo, creado_en, datos) values
      ${[
    ...['llegada_mostrada', 'llegada_regalo', 'llegada_aprende'].map((t) => eventoLle(1, t, 3, { via: 'lobby' })),
    eventoLle(1, 'ingreso', 2, { racha: 2 }),
    eventoLle(2, 'llegada_mostrada', 3, { via: 'sala' }),
  ].join(',\n      ')}`,
    comprobar(filas) {
      const suma = (k) => filas.reduce((s, f) => s + num(f[k]), 0)
      const f = filas.find((x) => num(x.la_vieron) > 0)
      if (!f) return ['ninguna semana con La llegada vista']
      return [
        ...distinto('cuentas_nuevas, al menos las tres', suma('cuentas_nuevas') >= 3, true),
        ...distinto('la_vieron', suma('la_vieron'), 2),
        ...distinto('tocaron', suma('tocaron'), 1),
        ...distinto('pct_tocaron', num(f.pct_tocaron), 50),
        ...distinto('aprende', suma('aprende'), 1),
        ...distinto('pct_aprende', num(f.pct_aprende), 50),
        ...distinto('al_lobby', suma('al_lobby'), 0),
        ...distinto('sin_salida', suma('sin_salida'), 1),
        ...distinto('cobraron_guiada', suma('cobraron_guiada'), 0),
        ...distinto('volvieron_d1', suma('volvieron_d1'), 1),
      ]
    },
  }),
  // LLE-1 · una cuenta con cuatro días seguidos (hace 5, 4, 3 y 2) y ninguno más: el día 1 del
  // ciclo sale dos veces (rachas 1 y 4) y solo la primera volvió. El ingreso de ayer de otra
  // cuenta no cuenta: su día siguiente es hoy. Puede partirse en dos semanas: se suma por día.
  Object.freeze({
    archivo: 'med_17_constancia.sql',
    siembra: `${cuentasLle(6)}
      insert into public.eventos (jugador_id, tipo, creado_en, datos) values
      ${[
    ...[1, 2, 3, 4].map((racha) => eventoLle(1, 'ingreso', 6 - racha, { racha })),
    eventoLle(2, 'ingreso', 1, { racha: 2 }),
  ].join(',\n      ')}`,
    comprobar(filas) {
      const dia = (n, k) => filas.filter((f) => num(f.dia_del_ciclo) === n).reduce((s, f) => s + num(f[k]), 0)
      return [
        ...distinto('día 1 · ingresos', dia(1, 'ingresos'), 2),
        ...distinto('día 1 · volvieron', dia(1, 'volvieron_al_dia_siguiente'), 1),
        ...distinto('día 2 · ingresos', dia(2, 'ingresos'), 1),
        ...distinto('día 2 · volvieron', dia(2, 'volvieron_al_dia_siguiente'), 1),
        ...distinto('día 3 · ingresos', dia(3, 'ingresos'), 1),
        ...distinto('día 3 · volvieron', dia(3, 'volvieron_al_dia_siguiente'), 1),
      ]
    },
  }),
  // NOC-1 · la auditoría, con la Noche de ejemplo (sáb 12-dic-2026, 22:00Z–02:00Z más 2 h).
  // La pareja A–B juega dos partidas (cuatro manos a 10 s y dos a 30 s) y A, B y C una
  // de 3 (dos manos a 60 s). Fuera: una mano sin Noche, una antes y otra después de la
  // holgura. Una fila por grupo: el de 2 primero (60 puntos contra 24).
  Object.freeze({
    archivo: 'noc_01_auditoria.sql',
    siembra: siembraNoc(),
    comprobar(filas) {
      if (filas.length !== 2) return [`devolvió ${filas.length} filas y se esperaba 2 (la pareja y el trío)`]
      const [p, t] = filas
      const partes = (x) => String(x ?? '').split(' | ').sort()
      return [
        ...distinto('pareja · grupo', [].concat(p.grupo ?? []).join(','), 'nocaud_a,nocaud_b'),
        ...distinto('pareja · asientos', num(p.asientos), 2),
        ...distinto('pareja · partidas', num(p.partidas), 2),
        ...distinto('pareja · manos_noche (sin la de noche 0 ni las de fuera)', num(p.manos_noche), 6),
        ...distinto('pareja · puntos_totales (base + extra + noche)', num(p.puntos_totales), 60),
        ...distinto('pareja · seg_mediana_mas_rapida', num(p.seg_mediana_mas_rapida), 10),
        ...distinto('pareja · ganadores', partes(p.ganadores_por_partida).join(' | '), 'nocaud_a:2 | nocaud_a:3, nocaud_b:1'),
        ...distinto('trío · grupo', [].concat(t.grupo ?? []).join(','), 'nocaud_a,nocaud_b,nocaud_c'),
        ...distinto('trío · asientos', num(t.asientos), 3),
        ...distinto('trío · manos_noche', num(t.manos_noche), 2),
        ...distinto('trío · puntos_totales', num(t.puntos_totales), 24),
        ...distinto('trío · seg_mediana_mas_rapida', num(t.seg_mediana_mas_rapida), 60),
        ...distinto('trío · ganadores', t.ganadores_por_partida, 'nocaud_c:2'),
      ]
    },
  }),
  // GEN-1 1b+1c · la invitación por semana: dos invitadoras (tres envíos y uno) y siete altas con
  // código, una por estado más otra registrada. Todo es de esta semana: la primera fila.
  Object.freeze({
    archivo: 'med_14_generador.sql',
    siembra: siembraGen(),
    comprobar(filas) {
      const f = filas[0]
      if (!f) return ['no devolvió ninguna semana']
      return [
        ...distinto('semanas', filas.length, 12),
        ...distinto('invitadores_activos', num(f.invitadores_activos), 2),
        ...distinto('invitaciones_enviadas', num(f.invitaciones_enviadas), 4),
        ...distinto('registrados_por_invitacion (registrado, pagada y tope)', num(f.registrados_por_invitacion), 4),
        ...distinto('pagadas', num(f.pagadas), 1),
        ...distinto('rechazadas_tope', num(f.rechazadas_tope), 1),
        ...distinto('rechazadas_misma_huella', num(f.rechazadas_misma_huella), 1),
        ...distinto('rechazadas_codigo_invalido', num(f.rechazadas_codigo_invalido), 1),
        ...distinto('rechazadas_ya_cobrada', num(f.rechazadas_ya_cobrada), 1),
        ...distinto('k (4 / 2)', num(f.k), 2),
        ...distinto('la semana pasada, en cero', num(filas[1]?.registrados_por_invitacion), 0),
      ]
    },
  }),
  // TIE-1b · los pedidos: una cuenta con f02.animado en t3 (ningún tono hecho), f01.animado en t1 (t1
  // hecho en la siembra de la migración) y el estático m05 (no es animado). 1b-ii A3 (decisión de
  // Victor del 4-dic): un animado pide los cuatro tonos, así que salen siete filas, la compra más
  // vieja primero: f01 t2·t3·t4 (20 h) y f02 t1·t2·t3·t4 (10 h), cada una con las fechas de su pedido.
  Object.freeze({
    archivo: 'tie_01_pedidos.sql',
    siembra: `
      insert into auth.users (id, instance_id, aud, role, email, encrypted_password,
                              created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
      values ('e1a3a000-0000-4000-8000-00000000c001', '00000000-0000-0000-0000-000000000000', 'authenticated',
              'authenticated', 'tie01@example.invalid', '', now(), now(), '{}', '{}');
      insert into public.profiles (id, username) values ('e1a3a000-0000-4000-8000-00000000c001', 'tie01_pedido');
      insert into public.inventario (jugador_id, tipo, articulo, tono, en_uso, adquirido_en)
      values ('e1a3a000-0000-4000-8000-00000000c001', 'avatar', 'f02.animado', 't3', true, now() - interval '10 hours'),
             ('e1a3a000-0000-4000-8000-00000000c001', 'avatar', 'f01.animado', 't1', false, now() - interval '20 hours'),
             ('e1a3a000-0000-4000-8000-00000000c001', 'avatar', 'm05', 't2', false, now() - interval '30 hours')`,
    comprobar(filas) {
      const esperado = ['f01:t2', 'f01:t3', 'f01:t4', 'f02:t1', 'f02:t2', 'f02:t3', 'f02:t4']
      const vistas = filas.map((f) => `${f.base}:${f.tono}`)
      if (vistas.join() !== esperado.join()) return [`devolvió ${vistas.join(', ') || 'nada'} y se esperaba ${esperado.join(', ')}`]
      return filas.flatMap((f) => [
        ...distinto(`${f.base}:${f.tono} · username`, f.username, 'tie01_pedido'),
        ...distinto(`${f.base}:${f.tono} · horas`, num(f.horas), f.base === 'f01' ? 20 : 10),
        ...distinto(`${f.base}:${f.tono} · vence_en − comprado_en (h)`, (new Date(f.vence_en) - new Date(f.comprado_en)) / 3600000, 72),
      ])
    },
  }),
  // SOP-1 · tres tickets de una cuenta: el atendido es el más reciente y aun así va el último;
  // entre los nuevos, primero el más reciente.
  Object.freeze({
    archivo: 'sop_01_tickets.sql',
    siembra: `
      insert into auth.users (id, instance_id, aud, role, email, encrypted_password,
                              created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
      values ('e1a3a000-0000-4000-8000-00000000e001', '00000000-0000-0000-0000-000000000000', 'authenticated',
              'authenticated', 'sop01@example.invalid', '', now(), now(), '{}', '{}');
      insert into public.profiles (id, username) values ('e1a3a000-0000-4000-8000-00000000e001', 'sop01_ticket');
      insert into public.tickets_soporte (jugador_id, respuesta_id, usuario, pantalla, mensaje, creado_en, estado, aviso_enviado)
      values ('e1a3a000-0000-4000-8000-00000000e001', 'sop01-viejo', 'sop01_ticket', 'lobby', 'el viejo', '2026-12-13T18:30:00Z', 'nuevo', false),
             ('e1a3a000-0000-4000-8000-00000000e001', 'sop01-nuevo', 'sop01_ticket', 'tienda', 'el nuevo', '2026-12-14T18:30:00Z', 'nuevo', true),
             ('e1a3a000-0000-4000-8000-00000000e001', 'sop01-hecho', 'sop01_ticket', 'lobby', 'el hecho', '2026-12-14T19:30:00Z', 'atendido', true)`,
    comprobar(filas) {
      const orden = filas.map((f) => f.mensaje).join(', ')
      if (orden !== 'el nuevo, el viejo, el hecho') return [`devolvió «${orden}» y se esperaba «el nuevo, el viejo, el hecho»`]
      const [f] = filas
      return [
        ...distinto('usuario', f.usuario, 'sop01_ticket'),
        ...distinto('pantalla', f.pantalla, 'tienda'),
        ...distinto('aviso', f.aviso, true),
        ...distinto('el viejo · aviso', filas[1].aviso, false),
      ]
    },
  }),
])

// LLE-1 · tres cuentas fabricadas (1, 2 y 3), registradas hace `dias`, y un evento suyo.
function uidLle(n) { return `e1a3a000-0000-4000-8000-00000000d00${n}` }
function eventoLle(n, tipo, dias, datos) {
  return `('${uidLle(n)}', '${tipo}', now() - interval '${dias} days', '${JSON.stringify(datos)}'::jsonb)`
}
function cuentasLle(dias) {
  return `
      insert into auth.users (id, instance_id, aud, role, email, encrypted_password,
                              created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
      select u.id::uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
             'lle01.' || u.n || '@example.invalid', '', now(), now(), '{}', '{}'
        from (values ${[1, 2, 3].map((n) => `('${uidLle(n)}', '${n}')`).join(', ')}) as u(id, n);
      insert into public.profiles (id, username, created_at)
      values ${[1, 2, 3].map((n) => `('${uidLle(n)}', 'llecta_${n}', now() - interval '${dias} days')`).join(', ')};`
}

// GEN-1 · dos invitadoras (1 y 2) y siete invitados (3 a 9), sin `?inv=`: las filas de
// `invitaciones` se escriben a mano, una por estado (el alta de verdad la mide gen1_verificacion).
function siembraGen() {
  const uid = (n) => `e1a3a000-0000-4000-8000-00000000f00${n}`
  const estados = ['registrado', 'registrado', 'pagada', 'tope', 'misma_huella', 'codigo_invalido', 'ya_cobrada']
  return `
    insert into auth.users (id, instance_id, aud, role, email, encrypted_password,
                            created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
    select u.id::uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
           'gen14.' || u.n || '@example.invalid', '', now(), now(), '{}', '{}'
      from (values ${Array.from({ length: 9 }, (_, i) => `('${uid(i + 1)}', '${i + 1}')`).join(', ')}) as u(id, n);
    insert into public.profiles (id, username)
    values ${Array.from({ length: 9 }, (_, i) => `('${uid(i + 1)}', 'gen14_${i + 1}')`).join(', ')};
    insert into public.eventos (jugador_id, tipo, datos) values
      ('${uid(1)}', 'invitacion_enviada', '{"via":"wa"}'::jsonb), ('${uid(1)}', 'invitacion_enviada', '{"via":"share"}'::jsonb),
      ('${uid(1)}', 'invitacion_enviada', '{"via":"copiar"}'::jsonb), ('${uid(2)}', 'invitacion_enviada', '{"via":"wa"}'::jsonb);
    insert into public.invitaciones (invitado_id, invitador_id, codigo, estado, pagada_en)
    values ${estados.map((e, i) => `('${uid(i + 3)}', ${e === 'codigo_invalido' ? 'null' : `'${uid(1)}'`}, 'K7Q2M9', '${e}', ${e === 'pagada' ? 'now()' : 'null'})`).join(', ')};`
}

function siembraNoc() {
  const uid = (x) => `e1a3a000-0000-4000-8000-00000000a00${x}`
  const sala = (x) => `e1a3a000-0000-4000-8000-00000000b00${x}`
  const [A, B, C] = [uid(1), uid(2), uid(3)]
  const [S1, S2, S3] = [sala(1), sala(2), sala(3)]
  // jugador, instante UTC, sentados, noche (0 o la tabla), sala, mano
  const linea = (j, en, n, noche, s, mano) => `('${j}', '${en}', 'humanos', null, ${n}, ${n + 3}, 0, 0, ${noche}, '${s}', ${mano})`
  const seg = (base, k) => new Date(Date.parse(base) + k * 1000).toISOString()
  return `
    insert into auth.users (id, instance_id, aud, role, email, encrypted_password,
                            created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
    select u.id::uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
           'noc01.' || u.n || '@example.invalid', '', now(), now(), '{}', '{}'
      from (values ('${A}', 'a'), ('${B}', 'b'), ('${C}', 'c')) as u(id, n);
    insert into public.profiles (id, username) values ('${A}', 'nocaud_a'), ('${B}', 'nocaud_b'), ('${C}', 'nocaud_c');
    insert into public.salas (id, tipo, jugadores, apuesta, anfitrion_id, estado)
    values ('${S1}', 'abierta', 2, 100, '${A}', 'terminada'), ('${S2}', 'abierta', 2, 100, '${A}', 'terminada'),
           ('${S3}', 'abierta', 3, 100, '${C}', 'terminada');
    insert into public.partidas (sala_id, estado, version, correspondencia)
    values ('${S1}', '{}', 0, '{}'), ('${S2}', '{}', 0, '{}'), ('${S3}', '{}', 0, '{}');
    insert into public.partida_asientos (sala_id, asiento, uid, entrada, pila)
    values ('${S1}', 0, '${A}', 100, 100), ('${S1}', 1, '${B}', 100, 100),
           ('${S2}', 0, '${A}', 100, 100), ('${S2}', 1, '${B}', 100, 100),
           ('${S3}', 0, '${A}', 100, 100), ('${S3}', 1, '${B}', 100, 100), ('${S3}', 2, '${C}', 100, 100);
    insert into public.libro_puntos (jugador_id, creado_en, origen, nivel, sentados, puntos_base, ajilei, extra, noche, mesa_id, mano)
    values ${[
    linea(A, seg('2026-12-12T22:10:00Z', 0), 2, 5, S1, 1),
    linea(B, seg('2026-12-12T22:10:00Z', 10), 2, 5, S1, 2),
    linea(A, seg('2026-12-12T22:10:00Z', 20), 2, 5, S1, 3),
    linea(A, seg('2026-12-12T22:10:00Z', 30), 2, 5, S1, 4),
    linea(B, seg('2026-12-12T22:10:00Z', 40), 2, 0, S1, 5),
    linea(A, seg('2026-12-12T22:30:00Z', 0), 2, 5, S2, 1),
    linea(A, seg('2026-12-12T22:30:00Z', 30), 2, 5, S2, 2),
    linea(B, '2026-12-12T21:59:00Z', 2, 5, S2, 9),
    linea(C, seg('2026-12-12T23:00:00Z', 0), 3, 6, S3, 1),
    linea(C, seg('2026-12-12T23:00:00Z', 60), 3, 6, S3, 2),
    linea(C, '2026-12-13T04:00:00Z', 3, 6, S3, 3),
  ].join(',\n           ')};`
}
