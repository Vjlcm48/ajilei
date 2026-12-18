// NOC-2 · tanda §2 · la Noche del lobby, pura: momentos, contador, horas y días en la zona
// del aparato, los cambios de hora, el reloj del servidor, la ventana de la hoja y el botón.
// Las cadenas se miden con el `t()` de verdad sobre `textos.noc.es.js` (y la clave del
// tablero de Rankings, que la hoja reutiliza).
import { describe, expect, it, vi } from 'vitest'
import {
  claveUna, desfaseDe, diaSemana, horaCorta, horaTexto, jugarDesdeHoja, minutosHasta, momentoNoche,
  proximoCambioNoche, rangoTexto, restoTexto, ventanaHoja,
} from './nocheCore'
import { sumarTextos, t } from '../config/textos'
import { TEXTOS_NOC_ES } from '../config/textos.noc.es'

sumarTextos('es', TEXTOS_NOC_ES)

const MIN = 60 * 1000, HORA = 60 * MIN, DIA = 24 * HORA
// La Noche del sábado 19-dic-2026: 16:00–20:00 de Chicago (22:00Z–02:00Z).
const D = Date.UTC(2026, 11, 19, 22, 0)
const H = D + 4 * HORA
const antes = { activa: false, desde: D, hasta: H, proxima_desde: D, proxima_hasta: H }
const durante = { activa: true, desde: D, hasta: H, proxima_desde: D + 7 * DIA, proxima_hasta: H + 7 * DIA }
const despues = { activa: false, desde: D + 7 * DIA, hasta: H + 7 * DIA, proxima_desde: D + 7 * DIA, proxima_hasta: H + 7 * DIA }
const CHI = 'America/Chicago'
const hora = (ms, zona = CHI) => horaTexto(ms, zona, t)

describe('NOC-2 · momentoNoche: los cuatro momentos, en días civiles del aparato', () => {
  it('semana, mañana (el viernes), sábado (con sus minutos) y encendida', () => {
    expect(momentoNoche(antes, Date.UTC(2026, 11, 15, 20), CHI)).toEqual({ momento: 'semana', objetivo: D, n: 4 })
    expect(momentoNoche(antes, Date.UTC(2026, 11, 18, 20), CHI)).toEqual({ momento: 'manana', objetivo: D })
    expect(momentoNoche(antes, D - (2 * HORA + 10 * MIN), CHI)).toEqual({ momento: 'sabado', objetivo: D, min: 130 })
    expect(momentoNoche(antes, D - 40 * 1000, CHI)).toEqual({ momento: 'sabado', objetivo: D, min: 1 })
    expect(momentoNoche(durante, D + 90 * MIN, CHI)).toEqual({ momento: 'encendida', objetivo: H })
  })
  it('el sábado después de las 8 pm: «en 7 días»', () => {
    const m = momentoNoche(despues, H + HORA, CHI)
    expect(m).toEqual({ momento: 'semana', objetivo: D + 7 * DIA, n: 7 })
    expect(t('noc.frase.semana', { dia: 'sáb', hora: hora(m.objetivo), n: m.n })).toBe('La Noche · sáb 4 pm · en 7 días')
  })
  it('el viernes: «… · mañana», sin repetir «mañana» delante', () => {
    const m = momentoNoche(antes, Date.UTC(2026, 11, 18, 20), CHI)
    expect(t('noc.frase.manana', { dia: 'sáb', hora: hora(m.objetivo) })).toBe('La Noche · sáb 4 pm · mañana')
  })
  it('null: sin fila, interruptor apagado, sin hora o pasado el inicio sin estar activa', () => {
    expect(momentoNoche(null, D, CHI)).toBeNull()
    expect(momentoNoche({ activa: false, desde: null, hasta: null, proxima_desde: null, proxima_hasta: null }, D, CHI)).toBeNull()
    expect(momentoNoche(antes, Number.NaN, CHI)).toBeNull()
    expect(momentoNoche(antes, D, CHI)).toBeNull()
  })
  it('el día civil es el del aparato: el martes 9 pm de Chicago es miércoles en Madrid', () => {
    const martesNoche = Date.UTC(2026, 11, 16, 3)
    expect(momentoNoche(antes, martesNoche, CHI).n).toBe(4)
    expect(momentoNoche(antes, martesNoche, 'Europe/Madrid').n).toBe(3)
  })
})

describe('NOC-2 · el contador «faltan» / «Quedan»', () => {
  it('«2 h 10 min», «2 h», «40 min»', () => {
    expect(restoTexto(130, t)).toBe('2 h 10 min')
    expect(restoTexto(120, t)).toBe('2 h')
    expect(restoTexto(40, t)).toBe('40 min')
    expect(restoTexto(1, t)).toBe('1 min')
  })
  it('minutos hacia arriba, nunca menos de 1', () => {
    expect(minutosHasta(H, H - (2 * HORA + 30 * MIN))).toBe(150)
    expect(minutosHasta(H, H - (2 * HORA + 29 * MIN) - 1)).toBe(150)
    expect(minutosHasta(H, H - 1)).toBe(1)
    expect(minutosHasta(H, H + MIN)).toBe(1)
  })
  it('el reloj del aparato no cuenta: adelantado 2 días, el desfase lo devuelve a la hora del servidor', () => {
    const servidor = D - (2 * HORA + 10 * MIN)
    const aparato = servidor + 2 * DIA
    const ahora = aparato + desfaseDe(servidor, aparato)
    expect(momentoNoche(antes, ahora, CHI)).toEqual({ momento: 'sabado', objetivo: D, min: 130 })
    expect(momentoNoche(antes, aparato, CHI)).toBeNull()
    // «Quedan…» de la hoja: el servidor dice 4:30 pm; el aparato va 3 h atrasado.
    const enCurso = D + 30 * MIN
    const atrasado = enCurso - 3 * HORA
    expect(restoTexto(minutosHasta(H, atrasado + desfaseDe(enCurso, atrasado)), t)).toBe('3 h 30 min')
    expect(restoTexto(minutosHasta(H, atrasado), t)).not.toBe('3 h 30 min')
    expect(desfaseDe(Number.NaN, aparato)).toBe(0)
  })
  it('un solo temporizador: el sábado, al siguiente cambio de minuto; los demás, al objetivo o en 10 min', () => {
    expect(proximoCambioNoche(antes, D - (2 * HORA + 10 * MIN) - 30 * 1000, CHI)).toBe(D - (2 * HORA + 10 * MIN))
    expect(proximoCambioNoche(antes, D - 3 * DIA, CHI)).toBe(D - 3 * DIA + 10 * MIN)
    expect(proximoCambioNoche(durante, H - 5 * MIN, CHI)).toBe(H)
    expect(proximoCambioNoche(null, D, CHI)).toBeNull()
  })
})

describe('NOC-2 · la hora y el día en la zona del aparato', () => {
  const casos = [
    // zona, día de la semana del inicio (0 = domingo), inicio, fin, rango
    [CHI, 6, '4 pm', '8 pm', { inicio: '4', fin: '8 pm' }],
    ['America/Caracas', 6, '6 pm', '10 pm', { inicio: '6', fin: '10 pm' }],
    ['Europe/Madrid', 6, '11 pm', '3 am', { inicio: '11 pm', fin: '3 am' }],
    ['Australia/Sydney', 0, '9 am', '1 pm', { inicio: '9 am', fin: '1 pm' }],
    ['Asia/Tokyo', 0, '7 am', '11 am', { inicio: '7', fin: '11 am' }],
  ]
  it.each(casos)('%s', (zona, dia, inicio, fin, rango) => {
    expect(diaSemana(D, zona)).toBe(dia)
    expect(hora(D, zona)).toBe(inicio)
    expect(hora(H, zona)).toBe(fin)
    expect(rangoTexto(D, H, zona, t)).toEqual(rango)
  })
  it('la hora corta: «4:30», la medianoche y el mediodía', () => {
    expect(horaCorta(D + 30 * MIN, CHI)).toEqual({ num: '4:30', pm: true })
    expect(horaCorta(Date.UTC(2026, 11, 20, 6), CHI)).toEqual({ num: '12', pm: false })
    expect(horaCorta(Date.UTC(2026, 11, 20, 18), CHI)).toEqual({ num: '12', pm: true })
  })
  it('«hasta la 1» (Sídney) y «hasta las 8» (Chicago); 10, 11 y 12 siguen en plural', () => {
    const SYD = 'Australia/Sydney'
    expect(t(claveUna('noc.frase.encendida', H, SYD), { hora: hora(H, SYD) })).toBe('La Noche está encendida · hasta la 1 pm')
    expect(t(claveUna('noc.hoja.enc.sub', H, SYD), { fin: hora(H, SYD) })).toBe('Hoy, hasta la 1 pm')
    expect(t(claveUna('noc.frase.encendida', H, CHI), { hora: hora(H, CHI) })).toBe('La Noche está encendida · hasta las 8 pm')
    expect(claveUna('x', H + 30 * MIN, SYD)).toBe('x.1')
    for (const zona of ['America/Caracas', 'Asia/Tokyo']) expect(claveUna('x', H, zona)).toBe('x')
    expect(claveUna('x', Date.UTC(2026, 11, 20, 6), CHI)).toBe('x')
  })
})

describe('NOC-2 · los cambios de hora', () => {
  it('Chicago, marzo de 2027: el 13 y el 20 son las 4 pm aunque la semana dure 167 h', () => {
    const s13 = Date.UTC(2027, 2, 13, 22), s20 = Date.UTC(2027, 2, 20, 21)
    expect(s20 - s13).toBe(167 * HORA)
    for (const s of [s13, s20]) {
      expect(diaSemana(s, CHI)).toBe(6)
      expect(rangoTexto(s, s + 4 * HORA, CHI, t)).toEqual({ inicio: '4', fin: '8 pm' })
    }
    // Madrid aún no cambió (28-mar): la misma Noche le cae una hora antes.
    expect(rangoTexto(s13, s13 + 4 * HORA, 'Europe/Madrid', t)).toEqual({ inicio: '11 pm', fin: '3 am' })
    expect(rangoTexto(s20, s20 + 4 * HORA, 'Europe/Madrid', t)).toEqual({ inicio: '10 pm', fin: '2 am' })
    // Los días civiles no se enteran: del miércoles 17 al sábado 20, 3 días.
    const fila = { activa: false, desde: s20, hasta: s20 + 4 * HORA, proxima_desde: s20, proxima_hasta: s20 + 4 * HORA }
    expect(momentoNoche(fila, Date.UTC(2027, 2, 17, 21), CHI)).toEqual({ momento: 'semana', objetivo: s20, n: 3 })
  })
  it('Chicago, noviembre de 2027: el 6 y el 13 son las 4 pm aunque la semana dure 169 h', () => {
    const s6 = Date.UTC(2027, 10, 6, 21), s13 = Date.UTC(2027, 10, 13, 22)
    expect(s13 - s6).toBe(169 * HORA)
    for (const s of [s6, s13]) {
      expect(diaSemana(s, CHI)).toBe(6)
      expect(rangoTexto(s, s + 4 * HORA, CHI, t)).toEqual({ inicio: '4', fin: '8 pm' })
    }
  })
  it('Madrid, octubre de 2027: la Noche del 30 cruza su cambio y acaba a las 2 am; dura 4 h', () => {
    const s30 = Date.UTC(2027, 9, 30, 21), fin = s30 + 4 * HORA
    expect(diaSemana(s30, 'Europe/Madrid')).toBe(6)
    expect(rangoTexto(s30, fin, 'Europe/Madrid', t)).toEqual({ inicio: '11 pm', fin: '2 am' })
    expect(restoTexto(minutosHasta(fin, s30), t)).toBe('4 h')
    expect(hora(Date.UTC(2027, 10, 6, 21), 'Europe/Madrid')).toBe('10 pm')
  })
})

describe('NOC-2 · la ventana de la hoja (D-6): proxima_hasta del servidor', () => {
  it('sin Noche en curso, la próxima es proxima_desde → proxima_hasta, aunque no duren 4 h', () => {
    const fila = { activa: false, desde: D, hasta: D + HORA, proxima_desde: D, proxima_hasta: D + 3 * HORA + 30 * MIN }
    const m = momentoNoche(fila, D - DIA * 3, CHI)
    expect(ventanaHoja(m, fila)).toEqual({ desde: D, fin: D + 3 * HORA + 30 * MIN })
    expect(rangoTexto(D, ventanaHoja(m, fila).fin, CHI, t)).toEqual({ inicio: '4', fin: '7:30 pm' })
  })
  it('encendida: la de la fila (desde → hasta), no la de la semana que viene', () => {
    expect(ventanaHoja(momentoNoche(durante, D + HORA, CHI), durante)).toEqual({ desde: D, fin: H })
  })
  it('sin momento, nada', () => {
    expect(ventanaHoja(null, antes)).toBeNull()
  })
})

describe('NOC-2 · el botón de la hoja (D-4): el manejador del lobby, por props', () => {
  it('cierra la hoja y llama UNA vez a onJugarPvP, en ese orden', () => {
    const orden = []
    const cerrar = vi.fn(() => orden.push('cerrar'))
    const onJugarPvP = vi.fn(() => orden.push('jugar'))
    jugarDesdeHoja(cerrar, onJugarPvP)()
    expect(cerrar).toHaveBeenCalledTimes(1)
    expect(onJugarPvP).toHaveBeenCalledTimes(1)
    expect(orden).toEqual(['cerrar', 'jugar'])
  })
  it('sin manejador, cierra y no revienta', () => {
    const cerrar = vi.fn()
    expect(() => jugarDesdeHoja(cerrar, null)()).not.toThrow()
    expect(cerrar).toHaveBeenCalledTimes(1)
  })
})

describe('NOC-2 · ningún texto de la Noche nombra una ciudad (INV-103)', () => {
  it('ni «Chicago» ni ninguna otra en textos.noc.es.js', () => {
    const cadenas = Object.values(TEXTOS_NOC_ES)
    expect(cadenas.length).toBeGreaterThan(10)
    for (const c of cadenas) expect(c).not.toMatch(/chicago|caracas|madrid|sídney|sydney|tokio|tokyo/i)
  })
  it('las de la franja de NOC-1 ya no están', () => {
    expect(Object.keys(TEXTOS_NOC_ES).filter((k) => k.startsWith('noc.franja.') || k === 'noc.dia.manana')).toEqual([])
  })
})
