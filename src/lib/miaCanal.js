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
import { claveSaludo, historialDe, LARGO_MAX } from './miaCore'
import { miaVisible } from './miaVisible'
import { medirMia } from './miaMedir'

const INICIAL = {
  abierta: false,
  ideasAbiertas: false,
  ideas: [],            // los ids de las tres ideas a la vista
  bancoIdeas: null,     // la clave del banco del que salieron (cambia ⇒ se sacan otras)
  mensajes: [],         // { de: 'yo' | 'mia', texto, fijo?: 'ritmo'|'tope'|'rechazo'|'fallo', saludo?: clave }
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
/** `fn(texto, { historial, primera }) → Promise<{ texto } | { motivo: 'ritmo'|'tope'|'rechazo'|'fallo' }>`. */
export const ponerResponder = (fn) => { responder = fn }

/**
 * El jugador envía. El saludo de la primera respuesta lo pinta la ventana con el nombre de
 * usuario; el servidor no lo recibe del cliente (K-5).
 * Una idea tocada se envía igual que lo escrito, y la lista se cierra; la siguiente vez
 * que se abra salen otras tres (§8.2).
 */
export function enviar(texto) {
  const limpio = String(texto ?? '').trim().slice(0, LARGO_MAX)
  if (!limpio || foto.escribiendo) return
  const antes = historialDe(foto.mensajes)
  poner({
    mensajes: [...foto.mensajes, { de: 'yo', texto: limpio }],
    escribiendo: true,
    ideasAbiertas: false,
    ideas: [],
  })
  const pedir = responder ? Promise.resolve().then(() => responder(limpio, antes)) : Promise.resolve({ motivo: 'fallo' })
  pedir.catch(() => ({ motivo: 'fallo' })).then((r) => {
    const yaRespondio = foto.mensajes.some((m) => m.de === 'mia' && !m.fijo)
    const msj = r?.texto
      ? { de: 'mia', texto: r.texto, saludo: yaRespondio ? null : claveSaludo() }
      : { de: 'mia', fijo: FIJOS.includes(r?.motivo) ? r.motivo : 'fallo' }
    poner({ mensajes: [...foto.mensajes, msj], escribiendo: false })
  })
}

/** K-7 · una idea tocada: el evento lleva su id (nunca su texto) y se envía como lo escrito. */
export function enviarIdea(id, texto) {
  if (foto.escribiendo) return
  medirMia('mia_idea', id)
  enviar(texto)
}
