// GEN-1 · lámina · `compartir`: share → wa.me → copiar.
import { describe, expect, it, vi } from 'vitest'
import { compartir, enlaceWhatsApp, mensajeConEnlace } from './compartir'

const URL_INV = 'https://ajilei.io/?inv=K7Q2M9'
const TEXTO = '¿Echamos un Ajilei? Entra con mi enlace y empiezas con 3.500 HC en vez de 2.500:'

describe('GEN-1 · mensajeConEnlace y enlaceWhatsApp', () => {
  it('el enlace va al final, una sola vez', () => {
    expect(mensajeConEnlace(TEXTO, URL_INV)).toBe(`${TEXTO} ${URL_INV}`)
    expect(mensajeConEnlace(`${TEXTO} ${URL_INV}`, URL_INV)).toBe(`${TEXTO} ${URL_INV}`)
    expect(mensajeConEnlace('', URL_INV)).toBe(URL_INV)
    expect(mensajeConEnlace(TEXTO, '')).toBe(TEXTO)
  })

  it('wa.me con el mensaje codificado entero (tildes, signos, la url)', () => {
    const u = enlaceWhatsApp(TEXTO, URL_INV)
    expect(u.startsWith('https://wa.me/?text=')).toBe(true)
    expect(decodeURIComponent(u.slice('https://wa.me/?text='.length))).toBe(`${TEXTO} ${URL_INV}`)
    expect(u).not.toMatch(/\s/)
  })
})

describe('GEN-1 · compartir', () => {
  it('con navigator.share: la hoja del sistema, con el enlace dentro del texto', async () => {
    const share = vi.fn().mockResolvedValue(undefined)
    const abrir = vi.fn()
    const copiar = vi.fn()
    expect(await compartir({ texto: TEXTO, url: URL_INV }, { nav: { share }, abrir, copiar })).toBe('share')
    expect(share).toHaveBeenCalledWith({ text: `${TEXTO} ${URL_INV}` })
    expect(abrir).not.toHaveBeenCalled()
    expect(copiar).not.toHaveBeenCalled()
  })

  it('cerrar la hoja sin elegir (AbortError) no abre nada más y no cuenta como envío', async () => {
    const share = vi.fn().mockRejectedValue(Object.assign(new Error('x'), { name: 'AbortError' }))
    const abrir = vi.fn()
    expect(await compartir({ texto: TEXTO, url: URL_INV }, { nav: { share }, abrir })).toBe('cancelado')
    expect(abrir).not.toHaveBeenCalled()
  })

  it('share que falla por otra cosa: cae a wa.me', async () => {
    const share = vi.fn().mockRejectedValue(Object.assign(new Error('x'), { name: 'NotAllowedError' }))
    const abrir = vi.fn()
    expect(await compartir({ texto: TEXTO, url: URL_INV }, { nav: { share }, abrir })).toBe('wa')
    expect(abrir).toHaveBeenCalledWith(enlaceWhatsApp(TEXTO, URL_INV))
  })

  it('sin share: wa.me', async () => {
    const abrir = vi.fn()
    expect(await compartir({ texto: TEXTO, url: URL_INV }, { nav: {}, abrir })).toBe('wa')
    expect(abrir).toHaveBeenCalledTimes(1)
  })

  it('sin share y con la pestaña bloqueada (lanza): copia', async () => {
    const abrir = vi.fn(() => { throw new Error('bloqueado') })
    const copiar = vi.fn().mockResolvedValue(true)
    expect(await compartir({ texto: TEXTO, url: URL_INV }, { nav: null, abrir, copiar })).toBe('copiar')
    expect(copiar).toHaveBeenCalledWith(`${TEXTO} ${URL_INV}`)
  })

  it('si tampoco copia: null, y nunca lanza', async () => {
    const abrir = vi.fn(() => { throw new Error('bloqueado') })
    expect(await compartir({ texto: TEXTO, url: URL_INV }, { nav: null, abrir, copiar: vi.fn().mockResolvedValue(false) })).toBe(null)
    expect(await compartir({ texto: TEXTO, url: URL_INV }, { nav: null, abrir, copiar: vi.fn().mockRejectedValue(new Error('x')) })).toBe(null)
  })
})
