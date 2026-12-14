// ── ASI-1 · El núcleo de Mia, puro ──────────────────────────────────────────
// Rector: AJILEI_ASI-1_Fase1L_Lamina_v1.0.md §1 (D-3, D-5) y §2.3; normativo §8.
// Sin React ni DOM: qué banco toca en cada pantalla, qué tres ideas salen y qué saludo
// abre la primera respuesta. Lo usan el canal (`lib/miaCanal`) y la ventana.
//
// LAS IDEAS (§8.2): tres al azar, de ELEMENTOS DISTINTOS de la pantalla y sin repetirse
// en la sesión. Cada idea lleva el elemento de la pantalla al que se refiere (`el`):
// dos ideas del mismo elemento no salen juntas.

/** id de la idea → elemento de la pantalla. La clave del texto es `mia.idea.<id>`. */
export const BANCOS = /* @__PURE__ */ Object.freeze({
  lobby: [
    ['lobby.ias', 'cta-ias'], ['lobby.amigos', 'cta-pvp'], ['lobby.guiada', 'csj'],
    ['lobby.hc', 'saldo'], ['lobby.gratis', 'saldo-mas'], ['lobby.config', 'ajustes'],
    ['lobby.tienda', 'nav-tienda'], ['lobby.noche', 'noche'], ['lobby.circulos', 'constancia'],
    ['lobby.rankings', 'nav-rankings'],
  ],
  reglas: [
    ['reglas.gana', 'mano'], ['reglas.mano', 'mano-actual'], ['reglas.rapida', 'rapida'],
    ['reglas.tiempo', 'reloj'], ['reglas.letras', 'letras'], ['reglas.reacciones', 'reacciones'],
    ['reglas.signo', 'menu-signo'],
  ],
  tienda: [
    ['tienda.estantes', 'estantes'], ['tienda.videos', 'videos'], ['tienda.tono', 'tapetes'],
    ['tienda.avatar', 'avatares'], ['tienda.premium', 'premium'], ['tienda.packs', 'monedas'],
    ['tienda.comprado', 'comprado'],
  ],
  rnk: [
    ['rnk.como', 'lista'], ['rnk.semana', 'pestanas'], ['rnk.maestros', 'tablas'],
    ['rnk.subir', 'tu-posicion'], ['rnk.corona', 'corona'],
  ],
  perfil: [
    ['perfil.nombre', 'nombre'], ['perfil.avatar', 'avatar'], ['perfil.correo', 'correo'],
    ['perfil.pais', 'pais'],
  ],
  sala: [
    ['sala.invitar', 'compartir'], ['sala.empieza', 'jugar-ya'], ['sala.sevan', 'sillas'],
    ['sala.privada', 'tipo'],
  ],
  cfg: [
    ['cfg.idiomas', 'idioma'], ['cfg.sonido', 'sonido'], ['cfg.perfil', 'perfil'],
    ['cfg.tapete', 'tapetes'], ['cfg.sugerencia', 'sugerencia'], ['cfg.version', 'acerca'],
    ['cfg.sesion', 'sesion'], ['cfg.eliminar', 'eliminar'],
  ],
})

// D-3 · la pantalla (`screen` de `App`) → los bancos que se mezclan. La hoja del ⚙ abierta
// manda sobre la pantalla (D-15): banco «Configuraciones».
const POR_PANTALLA = /* @__PURE__ */ Object.freeze({
  lobby: ['lobby', 'reglas'],
  'retar-ias': ['reglas'],
  'como-se-juega': ['reglas'],
  'sala-opciones': ['sala'],
  'armar-mesa': ['sala'],
  'sala-espera': ['sala'],
  tienda: ['tienda'],
  rankings: ['rnk'],
  perfil: ['perfil'],
})

/** Los nombres de los bancos de una pantalla (`hoja`: la del ⚙ está abierta). */
export function bancosDe(pantalla, hoja = false) {
  if (hoja) return ['cfg']
  return POR_PANTALLA[pantalla] ?? ['lobby', 'reglas']
}

/** La clave del banco como una sola cadena (cambia ⇒ las ideas se sacan de nuevo). */
export const claveBanco = (pantalla, hoja = false) => bancosDe(pantalla, hoja).join('+')

/**
 * Tres ideas de los bancos, de elementos distintos, sin repetir las `usadas` de la sesión.
 * Si las que quedan sin usar no llegan a tres, se completa con las usadas (la sesión es
 * larga y la lista no se queda corta): esto lo anota el informe de la lámina.
 * `azar` se inyecta para las pruebas; por defecto `Math.random`.
 */
export function sacarIdeas(bancos, usadas = new Set(), azar = Math.random, n = 3) {
  const todas = bancos.flatMap((b) => (BANCOS[b] ?? []).map(([id, el]) => ({ id, el: `${b}:${el}` })))
  const barajar = (lista) => {
    const l = [...lista]
    for (let i = l.length - 1; i > 0; i--) {
      const j = Math.floor(azar() * (i + 1))
      ;[l[i], l[j]] = [l[j], l[i]]
    }
    return l
  }
  const elegidas = []
  const elementos = new Set()
  const tomar = (lista) => {
    for (const idea of lista) {
      if (elegidas.length >= n) return
      if (elementos.has(idea.el) || elegidas.includes(idea.id)) continue
      elegidas.push(idea.id)
      elementos.add(idea.el)
    }
  }
  tomar(barajar(todas.filter((i) => !usadas.has(i.id))))
  tomar(barajar(todas.filter((i) => usadas.has(i.id))))
  return elegidas
}

// §8.1 · el saludo: uno de la lista, nunca inventado. Ajuste L-2 (S-5): fuera el 4
// («¡Hola de nuevo…!»); quedan seis, con el número que llevan en el normativo.
const SALUDOS = [1, 2, 3, 5, 6, 7]

/** La clave del saludo de la primera respuesta. */
export function claveSaludo(azar = Math.random) {
  return `mia.saludo.${SALUDOS[Math.floor(azar() * SALUDOS.length)]}`
}

/** El largo máximo del mensaje del jugador (§7.2; el servidor también lo corta). */
export const LARGO_MAX = 300

/** Los turnos que viajan con cada mensaje (K-3; el servidor también los corta a 10). */
export const TURNOS = 10

/**
 * ASI-1 código §4.1 · la conversación como la recibe la función `mia`: solo lo que se dijo.
 * Los textos fijos (tope, rechazo, fallo) y los saludos los pinta la app (D-10): no viajan,
 * y la IA no los ve como dichos por ella. `primera`: Mia todavía no respondió de verdad.
 * SOP-1 · el turno de Mia que fue de soporte lleva `soporte: true`: el servidor le repone la
 * marca antes de llamar al modelo. Ni la pantalla ni el estado del bloque viajan.
 */
export function historialDe(mensajes = []) {
  const historial = mensajes
    .filter((m) => !m.fijo && (m.de === 'yo' || m.de === 'mia') && typeof m.texto === 'string' && m.texto)
    .map((m) => ({ de: m.de, texto: m.texto, ...(m.de === 'mia' && m.soporte ? { soporte: true } : {}) }))
    .slice(-TURNOS)
  return { historial, primera: !mensajes.some((m) => m.de === 'mia' && !m.fijo) }
}
