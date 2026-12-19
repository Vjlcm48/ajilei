// ── MED-1a T3 · lo puro de `med_consultas` ──────────────────────────────────
// Sin PGlite: la carpeta, las cabeceras y los veredictos. Ejecutar las consultas
// es trabajo de `npm run guiones`.
import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { RAIZ } from '../arnes/fuente.mjs'
import {
  CONSULTAS, CONSULTAS_MED, CONSULTAS_NOC, CONSULTAS_SOP, CONSULTAS_TIE, PRUEBAS_CON_DATOS,
  clasificarConsultas, leerCabecera, fallosDeCabecera, fallosDeColumnas,
} from './consultasCore.mjs'

const CARPETA = join(RAIZ, 'supabase/consultas')
const sqlDe = (archivo) => readFileSync(join(CARPETA, archivo), 'utf8')
const enCarpeta = readdirSync(CARPETA).filter((f) => f.endsWith('.sql'))

describe('MED-1a T3 · la lista de consultas es el contrato', () => {
  // ANU-1 (D-11) · eran catorce; la 15 es la pausa contra las IAS. LLE-1 (D-6) · la 16, La
  // llegada, y la 17, la constancia día a día.
  it('son diecisiete, numeradas de 01 a 17, y están todas en la carpeta', () => {
    expect(CONSULTAS_MED.map((c) => c.nn)).toEqual(Array.from({ length: 17 }, (_, i) => String(i + 1).padStart(2, '0')))
    const c = clasificarConsultas(enCarpeta)
    expect(c.sinDeclarar).toEqual([])
    expect(c.faltan).toEqual([])
  })

  it('un archivo sin declarar y uno que falta se nombran', () => {
    const c = clasificarConsultas([...CONSULTAS.slice(1).map((x) => x.archivo), 'med_99_nueva.sql'])
    expect(c.sinDeclarar).toEqual(['med_99_nueva.sql'])
    expect(c.faltan).toEqual([CONSULTAS[0].archivo])
  })

  it('NOC-1 · la auditoría de la Noche va en la misma lista, con su prefijo', () => {
    expect(CONSULTAS_NOC.map((c) => [c.archivo, c.nombre])).toEqual([
      ['noc_01_auditoria.sql', 'NOC · 01 · Auditoría de una Noche'],
    ])
    expect(CONSULTAS).toEqual([...CONSULTAS_MED, ...CONSULTAS_NOC, ...CONSULTAS_TIE, ...CONSULTAS_SOP])
    expect(clasificarConsultas(['noc_01_auditoria.sql']).vigentes).toEqual(CONSULTAS_NOC)
  })

  it('TIE-1b · los pedidos de avatares animados van en la misma lista, con su prefijo', () => {
    expect(CONSULTAS_TIE.map((c) => [c.archivo, c.nombre])).toEqual([
      ['tie_01_pedidos.sql', 'TIE · 01 · Avatares animados pendientes'],
    ])
    expect(clasificarConsultas(['tie_01_pedidos.sql']).vigentes).toEqual(CONSULTAS_TIE)
  })

  it('SOP-1 · los tickets de soporte van en la misma lista, con su prefijo', () => {
    expect(CONSULTAS_SOP.map((c) => [c.archivo, c.nombre])).toEqual([['sop_01_tickets.sql', 'SOP · 01 · Tickets']])
    expect(clasificarConsultas(['sop_01_tickets.sql']).vigentes).toEqual(CONSULTAS_SOP)
    expect(leerCabecera(sqlDe('sop_01_tickets.sql')).nombre).toBe('SOP · 01 · Tickets')
    // La sentencia para atender uno va comentada: la consulta es de solo lectura.
    expect(sqlDe('sop_01_tickets.sql')).toMatch(/^-- {3}update public\.tickets_soporte set estado = 'atendido' where id = \d+;$/m)
  })

  it('SOP-1 · la 13 vigila los tres eventos del ticket', () => {
    for (const tipo of ['soporte_ofrecido', 'soporte_enviado', 'soporte_fallo']) expect(sqlDe('med_13_vigilancia.sql')).toContain(`('${tipo}')`)
  })

  it.each(CONSULTAS.map((c) => [c.archivo, c]))('%s trae su cabecera completa y es un solo select', (archivo, c) => {
    const sql = sqlDe(archivo)
    const cabecera = leerCabecera(sql)
    expect(fallosDeCabecera(c, cabecera)).toEqual([])
    const cuerpo = sql.split('\n').filter((l) => !l.startsWith('--')).join('\n').trim()
    expect(cuerpo).toMatch(/^(with|select)\b/)
    expect(cuerpo.replace(/;\s*$/, '')).not.toContain(';')
  })

  it('el README da el nombre exacto de cada una para el SQL Editor', () => {
    const readme = readFileSync(join(CARPETA, 'README.md'), 'utf8')
    for (const c of CONSULTAS) {
      expect(readme, c.nombre).toContain(c.nombre)
      expect(readme, c.archivo).toContain(c.archivo)
    }
  })
})

describe('MED-1a T3 · leerCabecera', () => {
  const sql = [
    '-- MED · 99 · Una prueba',
    '-- Contesta: algo',
    '-- Definiciones: una línea',
    '--   y otra que continúa',
    '-- Lee: public.x',
    '-- Ventana: 30 días',
    '-- Columnas: a, b ,c',
    'select 1 as a, 2 as b, 3 as c;',
    '-- Columnas: esto ya no es cabecera',
  ].join('\r\n')

  it('lee el nombre, las claves, la continuación y las columnas', () => {
    const c = leerCabecera(sql)
    expect(c.nombre).toBe('MED · 99 · Una prueba')
    expect(c.definiciones).toBe('una línea y otra que continúa')
    expect(c.columnas).toEqual(['a', 'b', 'c'])
  })

  it('sin cabecera no inventa nada, y fallosDeCabecera lo dice', () => {
    const c = leerCabecera('select 1;')
    expect(c.nombre).toBeNull()
    expect(c.columnas).toEqual([])
    expect(fallosDeCabecera({ nombre: 'MED · 99 · x' }, c).length).toBeGreaterThan(0)
  })
})

describe('MED-1a T3 · fallosDeColumnas', () => {
  const cabecera = { columnas: ['a', 'b'] }
  it('iguales, sin fallos', () => {
    expect(fallosDeColumnas(cabecera, [{ name: 'a' }, { name: 'b' }])).toEqual([])
  })
  it('otro nombre, otro número u otro orden: fallo', () => {
    expect(fallosDeColumnas(cabecera, [{ name: 'a' }, { name: 'x' }])).toHaveLength(1)
    expect(fallosDeColumnas(cabecera, [{ name: 'a' }])).toHaveLength(1)
    expect(fallosDeColumnas(cabecera, [{ name: 'b' }, { name: 'a' }])).toHaveLength(1)
  })
})

describe('MED-1a T3 · las pruebas con filas fabricadas', () => {
  const de = (archivo) => PRUEBAS_CON_DATOS.find((p) => p.archivo === archivo)

  it('son la 11, la 13, la 15, la 16, la 17, la auditoría de la Noche, la 14 (GEN-1), los pedidos de TIE-1b y los tickets de SOP-1, y cada una apunta a una consulta declarada', () => {
    expect(PRUEBAS_CON_DATOS.map((p) => p.archivo)).toEqual(['med_11_pausa_anuncio.sql', 'med_13_vigilancia.sql', 'med_15_pausa_ias.sql', 'med_16_llegada.sql', 'med_17_constancia.sql', 'noc_01_auditoria.sql', 'med_14_generador.sql', 'tie_01_pedidos.sql', 'sop_01_tickets.sql'])
    for (const p of PRUEBAS_CON_DATOS) expect(CONSULTAS.some((c) => c.archivo === p.archivo)).toBe(true)
  })

  const pareja = {
    grupo: ['nocaud_a', 'nocaud_b'], asientos: '2', partidas: '2', manos_noche: '6', puntos_totales: '60',
    seg_mediana_mas_rapida: '10.0', ganadores_por_partida: 'nocaud_a:3, nocaud_b:1 | nocaud_a:2',
  }
  const trio = {
    grupo: ['nocaud_a', 'nocaud_b', 'nocaud_c'], asientos: '3', partidas: '1', manos_noche: '2', puntos_totales: '24',
    seg_mediana_mas_rapida: '60.0', ganadores_por_partida: 'nocaud_c:2',
  }
  it('NOC-1 · la auditoría acepta lo esperado (en cualquier orden de partidas) y señala la línea de fuera que se coló', () => {
    const p = de('noc_01_auditoria.sql')
    expect(p.comprobar([pareja, trio])).toEqual([])
    expect(p.comprobar([{ ...pareja, ganadores_por_partida: 'nocaud_a:2 | nocaud_a:3, nocaud_b:1' }, trio])).toEqual([])
    expect(p.comprobar([{ ...pareja, manos_noche: '7', puntos_totales: '70' }, trio])).toHaveLength(2)
    expect(p.comprobar([trio])).toHaveLength(1)
    expect(p.siembra).toContain("'2026-12-12T21:59:00Z'")
  })

  const bien11 = {
    mano: 7, pausas: '1', asientos: '5', omitieron: '2', pct_omitieron: '40.0', segundo_mediana: '5.0',
    segundo_p90: '5.8', devueltos_tope: '1', devueltos_mesa: '1', no_volvieron: '1', pct_no_volvieron: '20.0',
  }
  it('la 11 acepta lo esperado y señala un inicio sin cierre mal contado', () => {
    expect(de('med_11_pausa_anuncio.sql').comprobar([bien11])).toEqual([])
    const mal = de('med_11_pausa_anuncio.sql').comprobar([{ ...bien11, no_volvieron: '0' }])
    expect(mal.join(' ')).toContain('no_volvieron')
  })

  it('ANU-1 · la 15 acepta lo esperado y señala una pausa sin cierre mal contada', () => {
    const p = de('med_15_pausa_ias.sql')
    const basico = {
      reto: 'basico', mano: 7, pausas: '5', omitieron: '2', pct_omitieron: '40.0', segundo_mediana: '7.0', segundo_p90: '8.6',
      completas: '2', pct_completas: '40.0', sin_cierre: '1', pct_sin_cierre: '20.0',
    }
    const avanzado = { reto: 'avanzado', mano: 14, pausas: '1', segundo_mediana: null, pct_sin_cierre: '100.0' }
    expect(p.comprobar([basico, avanzado])).toEqual([])
    expect(p.comprobar([{ ...basico, sin_cierre: '0' }, avanzado]).join(' ')).toContain('sin_cierre')
    expect(p.comprobar([basico])).toHaveLength(1)
  })

  it('LLE-1 · la 16 suma las semanas, y señala una salida mal contada y una semana sin llegadas', () => {
    const p = de('med_16_llegada.sql')
    const previas = { cuentas_nuevas: '4', la_vieron: '0', tocaron: '0', pct_tocaron: null, aprende: '0', pct_aprende: null, al_lobby: '0', sin_salida: '0', cobraron_guiada: '0', volvieron_d1: '0' }
    const bien = { ...previas, cuentas_nuevas: '3', la_vieron: '2', tocaron: '1', pct_tocaron: '50.0', aprende: '1', pct_aprende: '50.0', sin_salida: '1', volvieron_d1: '1' }
    expect(p.comprobar([previas, bien])).toEqual([])
    expect(p.comprobar([{ ...bien, sin_salida: '0' }]).join(' ')).toContain('sin_salida')
    expect(p.comprobar([previas])).toHaveLength(1)
  })

  it('LLE-1 · la 17 suma por día del ciclo, aunque caiga en dos semanas, y señala una vuelta de más', () => {
    const p = de('med_17_constancia.sql')
    const fila = (dia_del_ciclo, ingresos, volvieron) => ({ dia_del_ciclo, ingresos: String(ingresos), volvieron_al_dia_siguiente: String(volvieron) })
    expect(p.comprobar([fila(1, 1, 0), fila(1, 1, 1), fila(2, 1, 1), fila(3, 1, 1)])).toEqual([])
    expect(p.comprobar([fila(1, 2, 2), fila(2, 1, 1), fila(3, 1, 1)]).join(' ')).toContain('día 1 · volvieron')
  })

  it('la 13 exige la fila DEFECTO y su detalle', () => {
    const p = de('med_13_vigilancia.sql')
    expect(p.comprobar([{ seccion: 'medicion_invalida', nombre: 'filas', valor: 0, estado: 'OK' }]).length).toBeGreaterThan(0)
    expect(p.comprobar([])).toEqual(['no trae la fila medicion_invalida · filas'])
  })

  it('SOP · 01 · los nuevos primero; señala un atendido arriba y un aviso cambiado. La fecha se lee en hora de Chicago', () => {
    const p = de('sop_01_tickets.sql')
    const fila = (mensaje, aviso) => ({ usuario: 'sop01_ticket', pantalla: 'tienda', mensaje, aviso })
    const [nuevo, viejo, hecho] = [fila('el nuevo', true), fila('el viejo', false), fila('el hecho', true)]
    expect(p.comprobar([nuevo, viejo, hecho])).toEqual([])
    expect(p.comprobar([hecho, nuevo, viejo])).toHaveLength(1)
    expect(p.comprobar([{ ...nuevo, aviso: false }, viejo, hecho]).join(' ')).toContain('aviso')
    expect(sqlDe('sop_01_tickets.sql')).toMatch(/t\.creado_en at time zone 'America\/Chicago' as fecha/)
  })

  it('TIE · 01 (1b-ii A3) · un animado comprado pide los cuatro tonos: siete filas, la compra más vieja primero', () => {
    const p = de('tie_01_pedidos.sql')
    const fila = (base, tono) => {
      const horas = base === 'f01' ? 20 : 10
      const comprado = new Date(Date.UTC(2026, 11, 4, 12) - horas * 3600000)
      return { username: 'tie01_pedido', base, tono, comprado_en: comprado.toISOString(), vence_en: new Date(+comprado + 72 * 3600000).toISOString(), horas: `${horas}.0` }
    }
    const bien = [['f01', 't2'], ['f01', 't3'], ['f01', 't4'], ['f02', 't1'], ['f02', 't2'], ['f02', 't3'], ['f02', 't4']].map(([b, t]) => fila(b, t))
    expect(p.comprobar(bien)).toEqual([])
    // La consulta de antes (solo el tono de la fila) daba una: f02 t3.
    expect(p.comprobar([fila('f02', 't3')])).toHaveLength(1)
    // El tono hecho (f01 t1) no sale.
    expect(p.comprobar([fila('f01', 't1'), ...bien])).toHaveLength(1)
    expect(p.comprobar(bien.map((f) => (f.base === 'f02' ? { ...f, horas: '11.0' } : f)))).toHaveLength(4)
  })
})
