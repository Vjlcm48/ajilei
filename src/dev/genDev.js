// ── GEN-1 · El mando `?gen=` de la lámina 1a–1b–1c ──────────────────────────
// Rector: AJILEI_GEN-1_Lamina_v1.0.md §2, con los ajustes del STOP-L (V1-b y V2-a; sin
// escalera; el aviso del amigo) y los de antes del sello (el aviso agrupado; «Ya juegan»).
// La app real con el banco imitado en el punto que cada escena necesita, en 5173. Molde de
// `llegadaDev.js` (`?lle=`).
//
//   ?gen=portada        la Portada (en 5173 el bypass entra sin ella): «Entrar con Google» y su
//                       toast «llega pronto»; el lema, el de hoy (GEN-1 1b+1c)
//   ?gen=lobby          «Invita y gana…» como fila bajo la frase de la Noche (en A′, la cabecera)
//   ?gen=enlace         la hoja «Tu enlace» abierta, 3 de 20, «Ya juegan: Carmen, Luis, Ana»
//   ?gen=enlace-tope    …con 20 de 20 y los cinco últimos con «…»
//   ?gen=llegada        La llegada del invitado: 0 → 2.500 → 3.500, «+1.000 HC de Carmen»
//   ?gen=aviso-propio   el `?inv=` de la visita es el propio: «Ese enlace es el tuyo» al entrar
//   ?gen=aviso-cobrada  el `?inv=` de otro, con una cuenta que ya existía: «Esta cuenta ya cobró…»
//   ?gen=aviso-amigo    un amigo jugó su primera mano (el banco ya le pagó): «+1.000 HC · Carmen
//                       ya jugó su primera mano», con la píldora contando de 5.000 a 6.000
//   ?gen=aviso-amigos   ocho amigos a la vez: UN aviso, «+8.000 HC · 8 amigos ya jugaron su
//                       primera mano», la píldora de 5.000 a 13.000 de una vez
//   ?gen=unintento      la unión por enlace falla por saldo; tienda; volver: no se repite
//
// El botón de Google nunca sale a ningún host (`GOOGLE_ACTIVO = false`, y con el bypass igual).
//
// LA PUERTA ES DOBLE, como la de `?lle=`: `DEV` y el bypass. En un build la función se queda en
// su primera línea y lo demás desaparece.

export const GEN_PARAM = 'gen'

// Lo que contesta el servidor (`mi_enlace_invitacion`, `mis_invitaciones`, `mi_llegada`) y aquí
// imita el banco (`crearBanco({ gen })`).
const CODIGO = 'K7Q2M9'
const NOMBRE = 'Maximilianoruiz'
// Los amigos que ya jugaron, del más reciente al más viejo. El cuarto es un nombre de usuario
// largo a propósito: en `enlace-tope` cae entre los cinco de «Ya juegan» (el peor caso del ancho).
const AMIGOS = ['Carmen', 'Luis', 'Ana', 'Andreinagonzalez', 'Josefina', 'Rafael', 'Mariela', 'Pedro',
  'Yusmary', 'Kervin', 'Daniela', 'Gustavo', 'Oriana', 'Jesús', 'Nathaly', 'Wilmer', 'Génesis',
  'Ronald', 'Isabel', 'Héctor']
const OCHO = ['Rafael', 'Mariela', 'Yusmary', 'Kervin', 'Daniela', 'Gustavo', 'Oriana', 'Wilmer']

/**
 * La escena pedida, o `null`.
 *   portada     la app nace fuera de la sesión (la Portada), con el botón de Google
 *   lobby       sin la oferta de la guiada encima (la fila de invitar sale siempre)
 *   hoja        la hoja «Tu enlace» nace abierta
 *   inv         el `?inv=` de la visita (sin `recogerOrigen`, que el bypass no corre)
 *   banco       lo que el banco imitado contesta (`gen` de `crearBanco`)
 *   llegada     La llegada del invitado (la lee `escenaLle`)
 *   unintento   la simulación de salas del recorrido saldo → tienda → volver
 */
export function escenaGen() {
  if (!import.meta.env.DEV) return null
  if (!import.meta.env.VITE_AUTH_BYPASS) return null
  let id
  try { id = new URLSearchParams(window.location.search).get(GEN_PARAM) } catch { return null }
  const banco = (n = 3, extra = {}) => ({ codigo: CODIGO, n, tope: 20, amigos: AMIGOS.slice(0, n), ...extra })
  const escenas = {
    portada: { portada: true },
    lobby: { lobby: true, banco: banco(3) },
    enlace: { lobby: true, hoja: true, banco: banco(3) },
    'enlace-tope': { lobby: true, hoja: true, banco: banco(20) },
    // La llegada del invitado: el libro dice bono y 1.000 de Carmen; el saldo, 3.500.
    llegada: {
      lobby: true,
      banco: banco(0, { llegada: { bono: true, invitacion: 1000, invitador: 'Carmen' } }),
      llegada: { llegada: true, sala: false, cuenta: { saldo: 3500, usuario: NOMBRE } },
    },
    // El `?inv=` de la visita: el propio código, o el de otro con una cuenta que ya existía.
    'aviso-propio': { lobby: true, inv: CODIGO, banco: banco(3) },
    'aviso-cobrada': { lobby: true, inv: 'M4X8P2', banco: banco(0) },
    // Carmen se suma a los tres que ya jugaban (Luis, Ana, Pedro): «Ya juegan: Carmen, Luis…».
    // El banco nace con su `premio_invitador` en el libro y sin ver (5.000 → 6.000).
    'aviso-amigo': { lobby: true, banco: banco(3, { amigos: ['Luis', 'Ana', 'Pedro'], pagos: ['Carmen'] }) },
    // Ocho de golpe: UN aviso, la píldora sube 8.000 de una vez (5.000 → 13.000); después, 11 de 20.
    'aviso-amigos': { lobby: true, banco: banco(3, { amigos: ['Luis', 'Ana', 'Pedro'], pagos: OCHO }) },
    unintento: { unintento: true, banco: banco(3) },
  }
  return Object.hasOwn(escenas, id ?? '') ? { id, ...escenas[id] } : null
}
