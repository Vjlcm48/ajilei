// GEN-1 · la API de la invitación contra las RPC de `20261218220000_gen1_invitacion.sql`: el aviso
// agrupado de los amigos (de `pendientes`), el de la invitación recibida, la línea «Ya juegan» de
// la hoja y la API sobre el banco imitado (el mismo contrato que el SQL).
import { describe, expect, it, vi } from 'vitest'
import { avisoDePendientes, claveAviso, crearInvitarApi, enlacePersonal, lineaYaJuegan } from './invitarApi'
import { crearBanco } from '../dev/bancoImitado.js'
import { codigo } from '../../scripts/arnes/fuente.mjs'

describe('GEN-1 · avisoDePendientes', () => {
  it('un amigo: lo nombra, y la píldora sube su monto hasta el saldo (que ya lo incluye)', () => {
    expect(avisoDePendientes({ cuenta: 1, total_hc: 1000, nombres: ['Carmen'] }, 6000)).toEqual({
      clave: 'inv.aviso.amigo', monto: 1000, desde: 5000, hasta: 6000, params: { amigo: 'Carmen' },
    })
  })

  it('ocho amigos: UN aviso que los cuenta y sube los 8.000 de una vez', () => {
    const nombres = ['A', 'B', 'C', 'D', 'E']                        // la RPC da hasta 5 nombres
    expect(avisoDePendientes({ cuenta: 8, total_hc: 8000, nombres }, 13000)).toEqual({
      clave: 'inv.aviso.amigos', monto: 8000, desde: 5000, hasta: 13000, params: { n: 8 },
    })
  })

  it('sin pendientes, sin monto o sin saldo conocido: ningún aviso', () => {
    expect(avisoDePendientes({ cuenta: 0, total_hc: 0, nombres: [] }, 5000)).toBeNull()
    expect(avisoDePendientes({ cuenta: 2, total_hc: 0, nombres: ['X'] }, 5000)).toBeNull()
    expect(avisoDePendientes(undefined, 5000)).toBeNull()
    expect(avisoDePendientes({ cuenta: 1, total_hc: 1000, nombres: ['X'] }, null)).toBeNull()
  })

  it('la píldora nunca cuenta desde menos de 0', () => {
    expect(avisoDePendientes({ cuenta: 1, total_hc: 1000, nombres: ['X'] }, 400).desde).toBe(0)
  })
})

describe('GEN-1 · claveAviso (la invitación que trajo esta visita)', () => {
  const pago = { bono: true, invitacion: 1000, invitador: 'Carmen' }
  const sinPago = { bono: true, invitacion: 0, invitador: null }
  it('sin `?inv=`, nada', () => {
    expect(claveAviso({ inv: null, miCodigo: 'K7Q2M9' })).toBeNull()
  })
  it('el propio enlace: «Ese enlace es el tuyo», nueva o no', () => {
    expect(claveAviso({ inv: 'K7Q2M9', miCodigo: 'K7Q2M9' })).toBe('inv.aviso.propio')
    expect(claveAviso({ inv: 'K7Q2M9', miCodigo: 'K7Q2M9', nueva: true, llegada: sinPago })).toBe('inv.aviso.propio')
  })
  it('la invitación pagó en esta visita: nada (La llegada lo dice)', () => {
    expect(claveAviso({ inv: 'M4X8P2', miCodigo: 'K7Q2M9', nueva: true, llegada: pago })).toBeNull()
  })
  it('una cuenta antigua que entró invitada y abre otro enlace: «Esta cuenta ya cobró…»', () => {
    expect(claveAviso({ inv: 'M4X8P2', miCodigo: 'K7Q2M9', nueva: false, llegada: pago })).toBe('inv.aviso.cobrada')
  })
  it('cobró la invitación sin bono (volvió con otra cuenta, sin La llegada): nunca se le dice que no suma', () => {
    expect(claveAviso({ inv: 'M4X8P2', miCodigo: 'K7Q2M9', nueva: false, llegada: { bono: false, invitacion: 1000, invitador: 'Carmen' } })).toBeNull()
  })
  it('cuenta nueva con su bono y sin premio (código que no existe, tope…): nada', () => {
    expect(claveAviso({ inv: 'M4X8P2', miCodigo: 'K7Q2M9', nueva: true, llegada: sinPago })).toBeNull()
  })
  it('una cuenta que ya existía, o un correo que ya cobró su bienvenida: «Esta cuenta ya cobró…»', () => {
    expect(claveAviso({ inv: 'M4X8P2', miCodigo: 'K7Q2M9', nueva: false, llegada: sinPago })).toBe('inv.aviso.cobrada')
    expect(claveAviso({ inv: 'M4X8P2', miCodigo: 'K7Q2M9', nueva: true, llegada: { bono: false, invitacion: 0 } })).toBe('inv.aviso.cobrada')
    expect(claveAviso({ inv: 'M4X8P2', miCodigo: null, nueva: false, llegada: sinPago })).toBe('inv.aviso.cobrada')
  })
  it('si el libro no contesta no se afirma nada: ni a una cuenta nueva ni a una antigua', () => {
    for (const nueva of [true, false]) expect(claveAviso({ inv: 'M4X8P2', miCodigo: 'K7Q2M9', nueva, llegada: null })).toBeNull()
    // el enlace propio no lo dice el libro, sino el código
    expect(claveAviso({ inv: 'K7Q2M9', miCodigo: 'K7Q2M9', llegada: null })).toBe('inv.aviso.propio')
  })
  it('que la cuenta nació en esta visita lo guarda App aparte de `hubo`, que se apaga fuera del lobby', () => {
    const app = codigo('src/App.jsx')
    expect(app).toMatch(/cuentaNueva=\{nacidaAqui !== null && nacidaAqui === uidCompleto\}/)
    expect(app).not.toMatch(/cuentaNueva=\{llegada\.hubo\}/)
  })
})

describe('GEN-1 · lineaYaJuegan', () => {
  it('los últimos cinco, con puntos suspensivos solo si hay más amigos', () => {
    const siete = ['G', 'F', 'E', 'D', 'C', 'B', 'A']
    expect(lineaYaJuegan(siete, 7)).toEqual({ clave: 'inv.yajuegan.mas', nombres: ['G', 'F', 'E', 'D', 'C'] })
    expect(lineaYaJuegan(['Carmen', 'Luis', 'Ana'], 3)).toEqual({ clave: 'inv.yajuegan.varios', nombres: ['Carmen', 'Luis', 'Ana'] })
    expect(lineaYaJuegan(['Carmen', 'Luis', 'Ana'], 20).clave).toBe('inv.yajuegan.mas')
    expect(lineaYaJuegan(['Carmen'], 1)).toEqual({ clave: 'inv.yajuegan.uno', nombres: ['Carmen'] })
  })

  it('sin amigos: nada', () => {
    expect(lineaYaJuegan([], 0)).toBeNull()
    expect(lineaYaJuegan(undefined, 3)).toBeNull()
  })
})

describe('GEN-1 · la API sobre el banco imitado (el contrato del SQL)', () => {
  it('el enlace lleva el código y nunca el correo ni el nombre', async () => {
    const api = crearInvitarApi(crearBanco({ usuario: 'Maximilianoruiz', gen: { codigo: 'K7Q2M9' } }))
    const r = await api.miEnlace()
    expect(r).toEqual({ data: { codigo: 'K7Q2M9', url: 'https://ajilei.io/?inv=K7Q2M9' }, error: null })
    expect(r.data.url).not.toMatch(/Maximiliano|@/)
    expect(enlacePersonal('K7Q2M9')).toBe(r.data.url)
  })

  it('el disparador paga: el saldo ya lo incluye, las pendientes agrupan y la marca las limpia', async () => {
    const banco = crearBanco({ saldo: 5000, gen: { n: 3, amigos: ['Luis', 'Ana', 'Pedro'] } })
    const api = crearInvitarApi(banco)
    expect(banco.pagarInvitador('Carmen')).toBe(true)
    expect(banco.pagarInvitador('Carmen')).toBe(false)                         // idempotente por amigo
    expect(banco.pagarInvitador('Rafael')).toBe(true)
    expect(banco.libro.map((l) => [l.tipo, l.monto])).toEqual([['premio_invitador', 1000], ['premio_invitador', 1000]])
    const m = (await api.misInvitaciones()).data
    expect(m).toEqual({
      n_pagadas: 5, tope: 20, ya_juegan: ['Rafael', 'Carmen', 'Luis', 'Ana', 'Pedro'],
      pendientes: { cuenta: 2, total_hc: 2000, nombres: ['Rafael', 'Carmen'] },
    })
    const saldo = (await api.miSaldo()).data
    expect(saldo).toBe(7000)
    expect(avisoDePendientes(m.pendientes, saldo)).toMatchObject({ clave: 'inv.aviso.amigos', desde: 5000, hasta: 7000 })
    expect(await api.marcarVistas()).toEqual({ data: 2, error: null })
    expect((await api.misInvitaciones()).data.pendientes).toEqual({ cuenta: 0, total_hc: 0, nombres: [] })
  })

  it('el tope: el amigo 21 no paga al invitador', () => {
    const banco = crearBanco({ gen: { n: 20 } })
    expect(banco.pagarInvitador('Veintiuno')).toBe(false)
    expect(banco.libro).toEqual([])
  })

  it('`invitacion_enviada { via }` solo con las tres vías, y el banco lo acepta como el SQL', () => {
    const banco = crearBanco()
    const api = crearInvitarApi(banco)
    for (const via of ['share', 'wa', 'copiar', 'cancelado', null, 'lobby']) api.registrarEnvio(via)
    expect(banco.eventos.map((e) => e.datos.via)).toEqual(['share', 'wa', 'copiar'])
  })

  it('ninguna lanza: un cliente que falla da `{ data: null, error }`', async () => {
    const roto = { rpc: vi.fn(() => { throw new Error('sin red') }) }
    const api = crearInvitarApi(roto)
    for (const f of ['miEnlace', 'misInvitaciones', 'marcarVistas', 'miLlegada', 'miSaldo']) {
      expect((await api[f]()).data, f).toBeNull()
    }
    expect(() => api.registrarEnvio('wa')).not.toThrow()
  })

  it('la marca que no llega es un error (el aviso no se repite en la sesión)', async () => {
    const banco = crearBanco()
    const api = crearInvitarApi({ rpc: (n) => (n === 'marcar_invitaciones_vistas' ? Promise.resolve({ data: { estado: 'limite', marcadas: 0 }, error: null }) : banco.rpc(n)) })
    expect(await api.marcarVistas()).toEqual({ data: null, error: 'limite' })
  })
})

describe('GEN-1 · el cliente nunca acredita HC de invitación', () => {
  it('ni la API ni el trozo ni La llegada llaman a algo que pague: los pagos son del servidor', () => {
    for (const ruta of ['src/lib/invitarApi.js', 'src/components/Invitar.jsx', 'src/lib/llegada.js', 'src/App.jsx']) {
      expect(codigo(ruta), ruta).not.toMatch(/cobrar_invitaci|aplicar_movimiento|'premio_invitador'|'premio_invitacion'/)
    }
  })
})
