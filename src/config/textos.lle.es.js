// ── LLE-1 · Los textos de La llegada y del recordatorio de la constancia ────
// Rector: AJILEI_LLE-1_Tanda_v1.0.md §1 (D-1 y D-2); las claves, B8.1 de la Fase 0.
// Viajan con su trozo (`trozos.llegada`), no en la entrada (INV-84, molde de
// `textos.noc.es.js`). Mismas reglas que `textos.es.js`.
//
// `lob.llegada.aprende` dice lo mismo que `tut.oferta.titulo` a propósito: la llegada y la
// tarjeta de la guiada ofrecen lo mismo. El par está declarado en `textos.test.js`.
export const TEXTOS_LLE_ES = /* @__PURE__ */ Object.freeze({
  'lob.llegada.aria':         'Tu regalo de bienvenida',
  'lob.llegada.titulo':       '¡Te damos la bienvenida, {nombre}!',
  'lob.llegada.moneda':       'Toca para recibir tu regalo',
  'lob.llegada.aprende':      'Aprende en dos minutos',
  'lob.llegada.lobby':        'Ir al lobby',
  'lob.llegada.mesa':         'Ir a tu mesa',
  'lob.llegada.constancia':   'Entra cada día: cada 3 días seguidos te espera otro regalo',
  'aviso.saldo.bienvenida':   '+{hc} HC de bienvenida.',
  // GEN-1 · el segundo tramo de La llegada del invitado (2.500 → 3.500), con el nombre de quien
  // invitó; sin nombre si el invitador ya borró su cuenta (`mi_llegada().invitador` nulo).
  'lob.llegada.invitado':     '+{hc} HC de {invitador}',
  'lob.llegada.invitacion':   '+{hc} HC por tu invitación',

  // El recordatorio y su variante de madrugada (ficha de la tanda, D-2): cuál sale lo decide
  // `hooks/constanciaCore.claveRecordatorio`.
  'lob.constancia.dia1':      'Día 1 de 3 · vuelve mañana',
  'lob.constancia.dia1.hoy':  'Día 1 de 3 · vuelve más tarde',
  'lob.constancia.nueva':     'Racha nueva: día 1 de 3 · vuelve mañana',
  'lob.constancia.nueva.hoy': 'Racha nueva: día 1 de 3 · vuelve más tarde',
  'lob.constancia.dia2':      'Día 2 de 3 · mañana cobras',
  'lob.constancia.dia2.hoy':  'Día 2 de 3 · vuelve más tarde y cobras',
})
