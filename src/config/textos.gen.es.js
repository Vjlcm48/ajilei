// ── GEN-1 · Los textos de la invitación (la hoja «Tu enlace» y sus avisos) ──
// Rector: AJILEI_GEN-1_Lamina_v1.0.md §3.9; D-2 y D-11, con los ajustes del STOP-L (sin
// escalera de cosméticos por ahora: fuera `inv.hito.*`). Viajan con su trozo (`trozos.gen`),
// no en la entrada (INV-84, molde de `textos.noc.es.js`): el trozo los suma al cargarse.
// Mismas reglas que `textos.es.js`.
export const TEXTOS_GEN_ES = /* @__PURE__ */ Object.freeze({
  // La llamada a invitar del lobby (D-5, V2-a: la fila; en A′, su respaldo en la cabecera). La
  // pintan `FilaInvitar` y `BotonInvitar`, que viven en el trozo: sus textos, con él.
  'lob.invitar.fila':  'Invita y gana 1.000 HC por amigo',
  'lob.invitar.corto': 'Invitar',
  'lob.invitar.aria':  'Invitar amigos: tu enlace',
  'inv.hoja.titulo':  'Tu enlace',
  'inv.hoja.sub':     'Tus amigos entran con él y los dos ganan',
  'inv.cerrar':       'Cerrar',
  'inv.boton.wa':     'Invitar por WhatsApp',
  'inv.boton.copiar': 'Copiar enlace',
  'inv.copiado':      'Enlace copiado',
  'inv.progreso':     '{n} de 20 amigos',
  // Bajo el progreso, los últimos que jugaron (hasta 5, el más reciente primero). `{nombres}` es
  // la lista unida con `inv.yajuegan.sep`; `.mas` cuando hay más amigos que nombres.
  'inv.yajuegan.uno':    'Ya juega: {nombres}',
  'inv.yajuegan.varios': 'Ya juegan: {nombres}',
  'inv.yajuegan.mas':    'Ya juegan: {nombres}…',
  'inv.yajuegan.sep':    ', ',
  'inv.regla':        'Tu amigo cobra 1.000 HC al registrarse. Tú cobras 1.000 HC cuando juegue su primera mano. Hasta 20 amigos.',
  'inv.tope':         'Llegaste al tope: tus amigos siguen cobrando su bienvenida',
  // D-11 · el texto A. `{url}` es el enlace personal.
  'inv.mensaje':      '¿Echamos un Ajilei? Entra con mi enlace y empiezas con 3.500 HC en vez de 2.500: {url}',
  // Los avisos de la invitación recibida, en el toast del lobby.
  'inv.aviso.propio':  'Ese enlace es el tuyo',
  'inv.aviso.cobrada': 'Esta cuenta ya cobró su bienvenida: la invitación no suma',
  // El cobro del invitador (D-2), en el aviso de saldo de ECO-1c: `{hc}` es la cifra que pinta
  // la barra, `{amigo}` el nombre del amigo que jugó y `{n}` cuántos. Un solo aviso por entrada
  // al lobby: con varios amigos, agrupado.
  'inv.aviso.amigo':   '+{hc} HC · {amigo} ya jugó su primera mano',
  'inv.aviso.amigos':  '+{hc} HC · {n} amigos ya jugaron su primera mano',
})
