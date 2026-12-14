// ── ASI-1 · El canal de Mia: su estado, en memoria ──────────────────────────
// Rector: AJILEI_ASI-1_Fase1L_Lamina_v1.0.md §2.3 («al cerrar») y normativo §4.
// Molde del canal del video (`lib/controlVideo` + `useSyncExternalStore`): un almacén de
// MÓDULO, no de componente. Así:
//   · la X cierra la ventana y la conversación sigue (vive aquí, no en `Mia.jsx`);
//   · al entrar a una mesa `Mia` se desmonta (vive en `conVideo`) y su limpieza llama a
//     `cerrar()`: al volver, la ventana nace cerrada y la conversación sigue ahí;
//   · recargar la app la borra: NADA va a `localStorage` ni a `sessionStorage` (§4 y el
//     censo de claves de INV-12).
// La tarjeta «Pregúntale a Mia» de «Cómo se juega» (D-4) llama a `mostrar()` y `abrir()`
// desde fuera.
//
// AJUSTE L-2 · lo que también vive aquí, en memoria (nada al aparato):
//   · `tamano`: la ventana en el teléfono vertical, 'completa' | 'media' (§4). El tercer
//     tamaño, «solo el icono», es la ventana cerrada (`cerrar()`): la conversación sigue.
//   · `posicion`: dónde la dejó el jugador, como fracción de la pantalla (§3.1); `null`
//     mientras no la mueva, y entonces manda la colocación automática (D-1, S-1).
//   · `aviso`: un contador; cada vez que se esconde sube y la burbuja pinta «Mia se ocultó…».
// El interruptor Sí/No NO vive aquí: es del aparato (`lib/miaVisible`, `ajilei.mia`).
//
// QUIÉN RESPONDE: `ponerResponder(fn)`. Lo pone el trozo de Mia (`components/Mia.jsx`) con
// la llamada a la función `mia` del servidor (`lib/miaApi`, tanda de código §4.1). Cada
// envío le pasa la conversación sin saludos ni textos fijos (`miaCore.historialDe`). Sin él,
// toda pregunta acaba en el texto fijo del fallo: el camino de D-12.
//
// K-7 · LA MEDICIÓN: abrir la ventana, tocar una idea, esconderla y volver a mostrarla dejan
// un evento sin texto (`lib/miaMedir`). Abrir y mostrar solo cuentan si cambian algo.
import { COMMIT, VERSION } from '../config/version'
import { claveSaludo, historialDe, LARGO_MAX } from './miaCore'
import { miaVisible } from './miaVisible'
import { medirMia as medirEnServidor } from './miaMedir'

// SOP-1 · con el mando `?sop=` puesto nada sale a la red: tampoco los eventos.
let conMando = false
const medirMia = (tipo, valor) => { if (!conMando) medirEnServidor(tipo, valor) }

const INICIAL = {
  abierta: false,
  ideasAbiertas: false,
  ideas: [],            // los ids de las tres ideas a la vista
  bancoIdeas: null,     // la clave del banco del que salieron (cambia ⇒ se sacan otras)
  mensajes: [],         // { de: 'yo' | 'mia', texto, pantalla?: la de cuando preguntó, fijo?: 'ritmo'|'tope'|'rechazo'|'fallo', saludo?: clave, respuesta?: id, soporte?: 'boton'|'enviando'|'listo'|'error' }
  escribiendo: false,   // los tres puntitos
  etiquetaVista: false, // «¿Te ayudo?», una vez por sesión
  tamano: 'completa',   // la ventana en el teléfono vertical: 'completa' | 'media'
  posicion: null,       // { fx, fy }: el centro de la burbuja, en fracciones de la pantalla
  aviso: 0,             // sube cada vez que se esconde
  avisoVisto: 0,        // el último aviso que ya terminó de verse (al volver no se repite)
  borde: 't',           // la lámina L-2: el borde tricolor, variante 't' (tercios) o 'r' (aros)
}

let foto = { ...INICIAL }
// Las ideas ya mostradas en la sesión (§8.2: no se repiten). Fuera de la foto: no se pinta.
const usadas = new Set()
const oyentes = new Set()

const poner = (cambio) => {
  foto = { ...foto, ...cambio }
  oyentes.forEach((f) => f())
}

export const suscribir = (f) => { oyentes.add(f); return () => oyentes.delete(f) }
export const leer = () => foto
export const ideasUsadas = () => usadas

// La ventana abre siempre en completa (§4). `pantalla`: el `screen` de `App` (K-7).
export function abrir(pantalla) {
  if (!foto.abierta) medirMia('mia_abrir', pantalla)
  poner({ abierta: true, tamano: 'completa' })
}
export const cerrar = () => { if (foto.abierta || foto.ideasAbiertas) poner({ abierta: false, ideasAbiertas: false }) }
export const marcarEtiqueta = () => { if (!foto.etiquetaVista) poner({ etiquetaVista: true }) }

/** §4 · el teléfono vertical: 'completa' | 'media' | 'icono' (= cerrar, la conversación sigue). */
export function ponerTamano(tamano) {
  if (tamano === 'icono') { cerrar(); return }
  if (foto.tamano !== tamano) poner({ tamano })
}

/** §3.1 · la burbuja quedó donde la soltó el jugador (`null`: vuelve a su esquina). */
export const ponerPosicion = (posicion) => poner({ posicion })

/** §3.2 · la X o el lanzamiento (`via`: 'x' | 'lanzar'): el interruptor a No, la ventana cerrada y el aviso. */
export function ocultar(via) {
  medirMia('mia_ocultar', via)
  miaVisible.poner(false)
  poner({ abierta: false, ideasAbiertas: false, aviso: foto.aviso + 1 })
}

/** El aviso `n` terminó su animación: no se vuelve a pintar al remontarse Mia. */
export const avisoVisto = (n) => { if (foto.avisoVisto < n) poner({ avisoVisto: n }) }

/** §3.3 · la fila del ⚙ o «Pregúntale a Mia» (`via`: 'cfg' | 'como'): el interruptor a Sí. */
export function mostrar(via) {
  if (!miaVisible.leer()) medirMia('mia_mostrar', via)
  miaVisible.poner(true)
}

/** Abre o cierra la lista; al abrirla con un banco nuevo, saca tres ideas con `sacar()`. */
export function alternarIdeas(clave, sacar) {
  if (foto.ideasAbiertas) { poner({ ideasAbiertas: false }); return }
  if (foto.bancoIdeas !== clave || foto.ideas.length === 0) {
    const ideas = sacar(usadas)
    ideas.forEach((id) => usadas.add(id))
    poner({ ideasAbiertas: true, ideas, bancoIdeas: clave })
    return
  }
  poner({ ideasAbiertas: true })
}

// Los textos fijos que puede pedir quien responde (`mia.fijo.*`); cualquier otro motivo es el
// del fallo. `ritmo` tiene el suyo desde el Ajuste A-2 (J-6).
const FIJOS = ['ritmo', 'tope', 'rechazo']

let responder = null
/** `fn(texto, { historial, primera }) → Promise<{ texto, soporte?, respuesta? } | { motivo: 'ritmo'|'tope'|'rechazo'|'fallo' }>`. */
export const ponerResponder = (fn) => { responder = fn }

/**
 * El jugador envía. El saludo de la primera respuesta lo pinta la ventana con el nombre de
 * usuario; el servidor no lo recibe del cliente (K-5).
 * Una idea tocada se envía igual que lo escrito, y la lista se cierra; la siguiente vez
 * que se abra salen otras tres (§8.2).
 * SOP-1 · `pantalla`: el `screen` de `App` al preguntar. Se queda en el mensaje, por si la
 * respuesta acaba en un ticket; con la pregunta no viaja.
 */
export function enviar(texto, pantalla) {
  const limpio = String(texto ?? '').trim().slice(0, LARGO_MAX)
  if (!limpio || foto.escribiendo) return
  const antes = historialDe(foto.mensajes)
  poner({
    mensajes: [...foto.mensajes, { de: 'yo', texto: limpio, pantalla }],
    escribiendo: true,
    ideasAbiertas: false,
    ideas: [],
  })
  const pedir = responder ? Promise.resolve().then(() => responder(limpio, antes)) : Promise.resolve({ motivo: 'fallo' })
  pedir.catch(() => ({ motivo: 'fallo' })).then((r) => {
    const yaRespondio = foto.mensajes.some((m) => m.de === 'mia' && !m.fijo)
    const msj = r?.texto
      ? { de: 'mia', texto: r.texto, saludo: yaRespondio ? null : claveSaludo(), ...(r.soporte ? { soporte: 'boton', respuesta: r.respuesta } : {}) }
      : { de: 'mia', fijo: FIJOS.includes(r?.motivo) ? r.motivo : 'fallo' }
    poner({ mensajes: [...foto.mensajes, msj], escribiendo: false })
  })
}

/** K-7 · una idea tocada: el evento lleva su id (nunca su texto) y se envía como lo escrito. */
export function enviarIdea(id, texto, pantalla) {
  if (foto.escribiendo) return
  medirMia('mia_idea', id)
  enviar(texto, pantalla)
}

// ── SOP-1 · el bloque de soporte ────────────────────────────────────────────
// Rector: AJILEI_SOP-1_Lamina_v1.0.md §1 y AJILEI_SOP-1_Tanda_v1.0.md §3.1. El estado va en el
// MENSAJE (`soporte`), no en el componente: cada respuesta tiene el suyo y sobrevive a cerrar la
// ventana y a cambiar de pantalla. Un toque y listo: boton → enviando → listo | error, y ni
// `listo` ni `error` devuelven el botón. Sin eventos desde aquí: los escribe el servidor (INV-87).
let mandarSoporte = null
/** `fn({ respuesta, pantalla, mensaje, version }) → Promise<boolean>`: cierto, soporte lo recibió. */
export const ponerSoporte = (fn) => { mandarSoporte = fn }

const marcarSoporte = (i, soporte) => poner({ mensajes: foto.mensajes.map((m, j) => (j === i ? { ...m, soporte } : m)) })

/**
 * El toque en «Enviar a soporte» de la respuesta `i` (los mensajes solo se añaden: `i` no cambia).
 * Una sola petición, sin historial: el mensaje del jugador que provocó esa respuesta y la
 * pantalla donde estaba al escribirlo.
 */
export function enviarSoporte(i) {
  const m = foto.mensajes[i]
  if (m?.soporte !== 'boton') return
  const pregunta = foto.mensajes.slice(0, i).findLast((x) => x.de === 'yo')
  const ticket = {
    respuesta: m.respuesta, pantalla: pregunta?.pantalla, mensaje: pregunta?.texto, version: `${VERSION} · ${COMMIT}`,
  }
  marcarSoporte(i, 'enviando')
  Promise.resolve().then(() => mandarSoporte?.(ticket)).catch(() => false)
    .then((bien) => marcarSoporte(i, bien ? 'listo' : 'error'))
}

// SOP-1 · EL MANDO `?sop=` (§2 de la ficha): normal · boton · enviando · listo · error · dos.
// Puerta doble, como `?lle=`: `DEV` y el bypass; en un build se queda en su primera línea.
// Deja simulados el que responde y el envío (1,2 s y «Listo»). Devuelve la función que siembra
// la conversación con la ventana abierta, o `null`. `Mia.jsx` la llama al montarse: si se entra
// a una mesa y se vuelve, la escena nace otra vez.
const SOP_ENVIO_MS = 1200
export function mandoSop() {
  if (!import.meta.env.DEV) return null
  if (!import.meta.env.VITE_AUTH_BYPASS) return null
  let id
  try { id = new URLSearchParams(window.location.search).get('sop') } catch { return null }
  const yo = (texto) => ({ de: 'yo', texto })
  const normal = [yo('¿Cómo se juega?'), { de: 'mia', texto: 'Primero recibes dos cartas y llegan tres más. Descartas y gana la suma más alta del mismo palo.' }]
  // S-2 y S-1 del banco de soporte (`corpus.md`, A.3), con el remate de la Fase 0.
  const s2 = (soporte) => [yo('No me llegaron las monedas que compré'), { de: 'mia', soporte, texto: 'Para eso necesitas a soporte: soporte@ajilei.io. Diles tu nombre de usuario y qué viste; así lo revisan rápido, o toca Enviar a soporte.' }]
  const s1 = (soporte) => [yo('Se me cerró el juego en plena mano'), { de: 'mia', soporte, texto: 'Eso lo tiene que ver el equipo de soporte, no yo. Escríbeles a soporte@ajilei.io con tu nombre de usuario y lo que pasó, o toca Enviar a soporte.' }]
  const escenas = {
    normal,
    boton: s2('boton'),
    enviando: s2('enviando'),
    listo: s2('listo'),
    error: s2('error'),
    dos: [...normal, ...s2('listo'), ...s1('boton')],
  }
  if (!Object.hasOwn(escenas, id ?? '')) return null
  conMando = true
  ponerResponder(() => ({ motivo: 'fallo' }))
  ponerSoporte(() => new Promise((ok) => { setTimeout(() => ok(true), SOP_ENVIO_MS) }))
  return () => poner({ mensajes: escenas[id], abierta: true, tamano: 'completa' })
}
