import { TAPETES, TAPETE_POR_DEFECTO, tapetePorId, conTonos, esGratuito } from '../config/tapetes'
import { estaComprado, normalizarTapete, normalizarTono } from './tapetesCore'
import { REVERSOS, REVERSO_POR_DEFECTO, IDS_REVERSO, esReversoValido, normalizarTonoReverso } from '../config/reversos'
import { AVATARES, IDS_AVATAR, TONOS_AVATAR, PRECIO_ESTATICO, PRECIO_ANIMADO, PRECIO_MEJORA, esAvatarValido, articuloDe, normalizarTonoAvatar } from '../config/avatares'
import { estadoBase, esHecho, paraPintar } from './avataresCore'

// ── TIE-1 1a · Núcleo puro de la tienda ──────────────────────────────────────
// Rector: AJILEI_TIE-1_Fase1a_v1.0.md §3.4; lámina `laminas/tie1a` (V2–V5).
// Sin React ni DOM: qué enseña la vista de un artículo, qué hace cada motivo del
// servidor y en qué orden van los estantes. `Tienda.jsx` sólo pinta y llama.

// Los cinco estantes de V2-B, en su orden. TIE-1b 1b-i abre «Reversos»; la 1b-ii,
// «Avatares»; la 1b-iii, «Premium» (sus planes dicen «Pronto» hasta PAS-1, el estante no).
export const ESTANTES = Object.freeze([
  Object.freeze({ id: 'monedas' }),
  Object.freeze({ id: 'tapetes' }),
  Object.freeze({ id: 'reversos' }),
  Object.freeze({ id: 'avatares' }),
  Object.freeze({ id: 'premium', pronto: false }),
])
export const ESTANTE_POR_DEFECTO = 'tapetes'

/** Un estante vivo que se puede abrir; cualquier otra cosa, el de por defecto. */
export function normalizarEstante(id) {
  return ESTANTES.some((e) => e.id === id && !e.pronto) ? id : ESTANTE_POR_DEFECTO
}

// ── La fila «Tapetes» del ⚙ (V6) ─────────────────────────────────────────────
// Lo que está en uso según la foto del canal (sin canal, el verde): el id que
// nombra la fila y pinta el disco, y su tono (`null` sin tonos: la fila dice
// sólo el nombre, «Verde clásico»).
export function enUsoFila(foto) {
  const id = normalizarTapete(foto?.enUso)
  return { id, tono: normalizarTono(id, foto?.tono) }
}

// MES-PvP 7a · INV-76 · qué hace la fila al tocarla. En la sala de espera la entrada ya está
// cobrada y el reloj corre (y con la mesa llena son 10 s): ir a la tienda desmontaba la sala y la
// mesa arrancaba sin el jugador. Ahí la fila se queda en su sitio, apagada, y avisa
// (`cuenta.tapetesApagados`, lo pone `SalaEspera`). Fuera, abre la tienda; sin la puerta, «Pronto».
//   { apagada, aviso }: `aviso` es la clave del toast, o `null` si abre la tienda.
export function filaTapetes(cuenta) {
  if (cuenta?.tapetesApagados) return { apagada: true, aviso: 'tie.cfg.fuera' }
  if (cuenta?.abrirTapetes) return { apagada: false, aviso: null }
  return { apagada: false, aviso: 'lob.toast.pronto' }
}

// ── La vista de un artículo (V4-A) ───────────────────────────────────────────
// `foto` es la del canal (`lib/controlTapetes`); `saldo`, el de la billetera
// (`null` mientras no se sabe); `previa`, el tono que el jugador tocó en un
// tapete que NO tiene (sólo vista previa: viaja en la compra).
//
//   comprado  lo tiene (el verde, siempre)
//   enUso     es el que lleva la mesa
//   tono      el que pinta la vitrina: el suyo si lo tiene, la previa si no;
//             `null` en los que no tienen tonos
//   cta       'en_uso' (sin botón) · 'usar' · 'comprar' · 'falta' (atenuado,
//             con «No te alcanza») · 'esperando' (aún no se sabe lo comprado o
//             el saldo: atenuado y sin nota)
//   falta     los HC que faltan en 'falta'; 0 en los demás
export function vistaArticulo({ id, foto, saldo, previa = null }) {
  const tap = tapetePorId(id)
  if (!tap) return null
  const comprados = foto?.comprados ?? {}
  const sabido = foto?.cargado === true
  const comprado = esGratuito(id) || (sabido && estaComprado(id, comprados))
  const enUso = (foto?.enUso ?? TAPETE_POR_DEFECTO) === id
  const tono = !conTonos(id) ? null
    : comprado ? normalizarTono(id, comprados[id]) : normalizarTono(id, previa)
  let cta
  let falta = 0
  if (enUso && (comprado || esGratuito(id))) cta = 'en_uso'
  else if (comprado) cta = 'usar'
  else if (!sabido || !Number.isFinite(saldo)) cta = 'esperando'
  else if (saldo < tap.precio) { cta = 'falta'; falta = tap.precio - saldo }
  else cta = 'comprar'
  return { tap, comprado, enUso, tono, cta, falta }
}

// ── Lo que hace la ventana de compra con cada respuesta (V5-A) ───────────────
//   'listo'       'ok': la vista pasa a «✓ En uso» y sale el aviso
//   'sin_saldo'   se cierra y la billetera se relee: la vista recalcula «No te alcanza»
//   'ya_comprado' se cierra sin error: el canal ya releyó el inventario
//   'error'       se queda abierta con «No se pudo comprar. Tu saldo no cambió.»
// `null` (no contestó, o el tope de 20 s) y cualquier otro motivo son 'error'.
export function trasCompra(motivo) {
  if (motivo === 'ok') return 'listo'
  if (motivo === 'sin_saldo') return 'sin_saldo'
  if (motivo === 'ya_comprado') return 'ya_comprado'
  return 'error'
}

/** Lo que te quedaría tras comprar: nunca negativo (con saldo de sobra, la resta). */
export const teQuedaran = (saldo, precio) => Math.max(0, (Number.isFinite(saldo) ? saldo : 0) - precio)

// El tope de la espera de una compra (molde de la 1c): pasado, la ventana dice
// error y deja volver a intentar. El servidor, si llegó, no cobra dos veces.
export const TOPE_COMPRA_MS = 20000

// ── TIE-1b 1b-i · La fila del estante y la vitrina (§4) ────────────────────────────────────
// Molde de `tiendaCore.vistaArticulo`, con el catálogo de reversos:
//   comprado  lo tiene (el oficial, siempre)
//   enUso     es el que lleva el jugador
//   tono      el que pinta la vitrina: el suyo si lo tiene, la previa si no; `null` sin tonos
//   cta       'en_uso' · 'usar' · 'comprar' · 'falta' · 'esperando'
//   falta     los HC que faltan en 'falta'; 0 en los demás
export function vistaReverso({ id, foto, saldo, previa = null }) {
  if (!esReversoValido(id)) return null
  const precio = REVERSOS[id].precio
  const gratis = precio === 0
  const comprados = foto?.comprados ?? {}
  const sabido = foto?.cargado === true
  const comprado = gratis || (sabido && Object.hasOwn(comprados, id))
  const enUso = (foto?.enUso ?? REVERSO_POR_DEFECTO) === id
  const tono = comprado && !gratis ? normalizarTonoReverso(id, comprados[id]) : normalizarTonoReverso(id, previa)
  let cta
  let falta = 0
  if (enUso && comprado) cta = 'en_uso'
  else if (comprado) cta = 'usar'
  else if (!sabido || !Number.isFinite(saldo)) cta = 'esperando'
  else if (saldo < precio) { cta = 'falta'; falta = precio - saldo }
  else cta = 'comprar'
  return { id, precio, gratis, comprado, enUso, tono, cta, falta }
}

/** Las filas del estante, en el orden del catálogo. */
export const filasReversos = (foto) => IDS_REVERSO.map((id) => vistaReverso({ id, foto, saldo: 0 }))

// ── TIE-1b 1b-ii · El estante «Avatares» y su vitrina (V2, V3) ─────────────────
// Dos artículos por personaje: `<base>` (estático, 12.000) y `<base>.animado` (30.000; la
// MEJORA desde el estático, 18.000 = la diferencia, la cobra el servidor). La vitrina enseña el nivel que
// el jugador eligió en el conmutador (siempre visible: decisión 9 del rector):
//   nivel     's' · 'a' (por defecto, el que tiene en uso; si no, el más alto que tiene)
//   articulo  el id de ese nivel (`f01` / `f01.animado`)
//   tono      su piel si tiene la base; si no, la previa
//   precio    lo que cobrará el servidor: 12.000, 30.000 o la mejora de 18.000
//   mejora    es la mejora (tiene el estático y no el animado)
//   pendiente el animado de ese tono no está en `avatares_hechos` (INV-95: se deriva)
//   pinta     lo que se pinta (`paraPintar`: el pendiente, estático)
//   cta       'en_uso' · 'usar' · 'comprar' · 'falta' · 'esperando' (como reversos)
//   venta     tramo A3-1, el texto de venta de la ficha (un precio, los cuatro tonos) mientras
//             no se tiene ese nivel: 'estatico' · 'animado' · 'mejora'; `null` ya comprado
//   nota72    la nota del tono que se mira: animado sin comprar y ese tono sin hacer
//   produccion  animado comprado y ese tono sin hacer («… en producción · lista/o …»)
//   sexo      'f' · 'm', el género de esos textos (`config/avatares.js`)
export function vistaAvatar({ id, foto, hechos = null, saldo, previa = null, nivel = null }) {
  if (!esAvatarValido(id)) return null
  const e = estadoBase(foto, id, hechos)
  const sabido = foto?.cargado === true
  const nv = nivel === 's' || nivel === 'a' ? nivel : e.nivelEnUso ?? (e.tieneAni ? 'a' : 's')
  const articulo = articuloDe(id, nv)
  const tieneAlgo = sabido && (e.tieneEst || e.tieneAni)
  const comprado = sabido && (nv === 'a' ? e.tieneAni : e.tieneEst)
  const enUso = foto?.enUso === articulo
  const tono = tieneAlgo ? normalizarTonoAvatar(e.tono) : normalizarTonoAvatar(previa)
  const mejora = nv === 'a' && sabido && e.tieneEst && !e.tieneAni
  const precio = nv === 'a' ? (mejora ? PRECIO_MEJORA : PRECIO_ANIMADO) : PRECIO_ESTATICO
  let cta
  let falta = 0
  if (enUso && comprado) cta = 'en_uso'
  else if (comprado) cta = 'usar'
  else if (!sabido || !Number.isFinite(saldo)) cta = 'esperando'
  else if (saldo < precio) { cta = 'falta'; falta = precio - saldo }
  else cta = 'comprar'
  const pendiente = nv === 'a' && !esHecho(hechos, id, tono)
  return {
    id, articulo, nivel: nv, tono, precio, comprado, enUso, tieneAlgo, mejora, cta, falta, pendiente,
    venta: comprado ? null : nv === 's' ? 'estatico' : mejora ? 'mejora' : 'animado',
    nota72: pendiente && !comprado,
    produccion: pendiente && comprado,
    sexo: AVATARES[id].sexo,
    pinta: paraPintar({ base: id, tono, nivel: nv }, hechos),
    // El artículo que lleva la piel (elegir tono es gratis y vale para los dos niveles).
    conPiel: e.tieneAni ? articuloDe(id, 'a') : e.tieneEst ? id : null,
  }
}

// ── TIE-1b 1b-ii · tramo A3 · el recibo de la compra de un avatar ──────────────
// El estado de éxito de la ventana de compra, inmediato al pago. Se toma de la vista DE
// ANTES de pagar (el nivel, la piel elegida y si era la mejora), porque al llegar el `'ok'`
// la vista ya es la del artículo comprado. Decisión de Victor del 4-dic: un animado comprado
// se produce en LOS CUATRO tonos, así que el recibo cuenta los hechos de la base, no del tono.
//   caso   'estatico' · 'animado' · 'mejora'
//   n      los tonos animados de esa base ya hechos (0–4); `null` en el estático
//   pinta  el avatar en la piel elegida: animado si ese tono está hecho, estático si no
//   sexo   'f' · 'm'

/** Cuántos de los cuatro tonos animados de una base están en `avatares_hechos` (0–4). */
export const hechosDeBase = (hechos, base) => TONOS_AVATAR.filter((tn) => esHecho(hechos, base, tn)).length

export function reciboAvatar(vista, hechos) {
  if (!vista || !esAvatarValido(vista.id)) return null
  const caso = vista.nivel !== 'a' ? 'estatico' : vista.mejora ? 'mejora' : 'animado'
  return {
    base: vista.id,
    tono: vista.tono,
    caso,
    n: caso === 'estatico' ? null : hechosDeBase(hechos, vista.id),
    sexo: AVATARES[vista.id].sexo,
    pinta: paraPintar({ base: vista.id, tono: vista.tono, nivel: vista.nivel === 'a' ? 'a' : 's' }, hechos),
  }
}

/** Las claves del texto del recibo, en orden (se juntan con un espacio): el titular y, en el animado y la mejora, la línea de los hechos. */
export function clavesRecibo(r) {
  if (!r) return []
  if (r.caso === 'estatico') return ['tie.ava.recibo.estatico']
  const n = Math.min(4, Math.max(0, Number.isInteger(r.n) ? r.n : 0))
  return [`tie.ava.recibo.${r.caso}.${r.sexo}`, `tie.ava.recibo.hechos.${n}`]
}

/** Las filas del estante, en el orden del catálogo: el estado de cada personaje y lo que pinta. */
export function filasAvatares(foto, hechos = null) {
  return IDS_AVATAR.map((base) => {
    const e = estadoBase(foto, base, hechos)
    return {
      ...e,
      // El que pone «Usar» desde la fila: el animado si lo tiene; si no, el estático.
      usar: e.tieneAni ? articuloDe(base, 'a') : base,
      pinta: paraPintar({ base, tono: e.tono ?? 't1', nivel: e.tieneAni ? 'a' : 's' }, hechos),
    }
  })
}

// ── TIE-2 · «Alcanza para…» del estante Monedas (sellado en la lámina 1L-c) ──
// Del catálogo real: el artículo de HC más caro que cabe en el pack (tapetes, reversos y el
// avatar estático; un empate de precio, para el tapete) y `mas` si lo que sobra llega al
// artículo de HC más barato. `null` si no cabe ninguno. El texto lo pone la pantalla.
const ORDEN_TIPO = Object.freeze({ tapete: 0, reverso: 1, avatar: 2 })
export function alcanzaDe(hc) {
  const arts = [
    ...TAPETES.filter((x) => x.precio > 0).map((x) => ({ tipo: 'tapete', id: x.id, precio: x.precio })),
    ...Object.entries(REVERSOS).filter(([, r]) => r.precio > 0).map(([id, r]) => ({ tipo: 'reverso', id, precio: r.precio })),
    { tipo: 'avatar', id: 'estatico', precio: PRECIO_ESTATICO },
  ]
  const [a] = arts.filter((x) => x.precio <= hc).sort((x, y) => y.precio - x.precio || ORDEN_TIPO[x.tipo] - ORDEN_TIPO[y.tipo])
  if (!a) return null
  return { ...a, mas: hc - a.precio >= Math.min(...arts.map((x) => x.precio)) }
}
