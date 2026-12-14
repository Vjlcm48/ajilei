// ── ASI-1 · Los textos de Mia ───────────────────────────────────────────────
// Rector: AJILEI_ASI-1_Fase1L_Lamina_v1.0.md §2.3; normativo AJILEI_ASI-1_Mia_v1.0.md
// §3 (la ventana), §7.2 (el tope), §8.1 (los saludos) y §8.2 (las ideas), con los
// cambios D-5 del rector.
// Viajan con su trozo (`trozos.mia`), no en la entrada (INV-84, molde de
// `textos.noc.es.js`): `components/Mia.jsx` los suma con `textos.sumarTextos`.
//
// Mismas reglas que `textos.es.js`: prefijo `mia.`, claves en minúscula, ninguna vacía.
// `{nombre}` lo pone la app con el nombre de usuario; `{correo}` sale de
// `config/soporte.CORREO_SOPORTE` (una dirección no se traduce).
//
// D-10 · los saludos y los textos fijos (tope, rechazo, fallo) los pinta LA APP, no la IA.
export const TEXTOS_MIA_ES = /* @__PURE__ */ Object.freeze({
  // La burbuja (Mia cerrada).
  'mia.burbuja.aria':   'Abrir a Mia, la asistente',
  'mia.etiqueta':       '¿Te ayudo?',
  // Ajuste L-2 §3 · moverla y esconderla. El arrastre se describe en la burbuja; la X es
  // su propio botón. El aviso sale CADA vez que se esconde.
  'mia.burbuja.mover':  'Arrástrala para moverla. Lánzala hacia un borde para ocultarla.',
  'mia.ocultar':        'Ocultar a Mia',
  'mia.aviso.oculta':   'Mia se ocultó. Puedes volver a verla en Configuración.',
  // Ajuste L-2 §4 · la barrita de la ventana en el teléfono vertical.
  'mia.asa':            'Cambiar el tamaño de la ventana',
  // La ventana (Mia abierta).
  'mia.titulo':         'Mia · Asistente de AJILEI',
  'mia.ideas':          'Ideas para preguntar',
  'mia.cerrar':         'Cerrar',
  'mia.campo':          'Pregúntale a Mia lo que quieras',
  'mia.enviar':         'Enviar',
  'mia.escribiendo':    'Mia está escribiendo',

  // §8.1 · El saludo de la primera respuesta de cada conversación. Ajuste L-2 (S-5): el 4
  // («¡Hola de nuevo, {nombre}!») sale; los demás guardan su número del normativo.
  // Ajuste A-3 (L-2): el banco es NEUTRO. Solo el saludo con el nombre: sin verbo de ayuda
  // ni mención a una pregunta, porque lo que sigue lo pone Mia («¿Cómo puedo ayudarte?»)
  // y el jugador que solo saluda lee una sola línea.
  'mia.saludo.1':       '¡Hola, {nombre}!',
  'mia.saludo.2':       'Hola, {nombre}.',
  'mia.saludo.3':       '¡Buenas, {nombre}!',
  'mia.saludo.5':       '¡Qué tal, {nombre}!',
  'mia.saludo.6':       'Buenas, {nombre}.',
  'mia.saludo.7':       '¡Saludos, {nombre}!',

  // §7.2 · Textos fijos. El del tope es el del normativo, tal cual. El del rechazo y el
  // del fallo del servicio (D-12) los propuso la lámina y Victor los aprobó (S-4). El del
  // ritmo (7 mensajes en un minuto) lo selló Victor en el Ajuste A-2 (J-6); `tope_dia` y
  // `techo` siguen con el del tope.
  'mia.fijo.tope':      'Por hoy hemos conversado bastante; mañana seguimos. Si es urgente, escribe a {correo}',
  'mia.fijo.ritmo':     'Vamos con calma: dame un momento y seguimos.',
  'mia.fijo.rechazo':   'Con eso no te puedo ayudar. Si es algo de tu cuenta o de un pago, escribe a {correo} y cuéntanos qué pasó.',
  'mia.fijo.fallo':     'Ahora mismo no puedo responderte. Inténtalo de nuevo en un momento.',

  // SOP-1 · el bloque de soporte, bajo la respuesta que lo merece (AJILEI_SOP-1_Lamina_v1.0.md §1).
  'mia.sop.boton':      'Enviar a soporte',
  'mia.sop.privacidad': 'Se envía a soporte tu nombre de usuario, tu correo, la pantalla, la fecha y tu mensaje; nada más.',
  'mia.sop.enviando':   'Enviando…',
  'mia.sop.listo':      'Listo, soporte lo recibió',
  'mia.sop.error':      'No se pudo enviar; escribe a {correo}',

  // §8.2 · Ideas para preguntar. Lobby (se mezcla con «Reglas y mesa»).
  'mia.idea.lobby.ias':        '¿Cómo se juega contra las IAS?',
  'mia.idea.lobby.amigos':     '¿Cómo juego con mis amigos?',
  'mia.idea.lobby.guiada':     '¿Qué es la partida guiada?',
  'mia.idea.lobby.hc':         '¿Qué son los HC?',
  'mia.idea.lobby.gratis':     '¿Cómo consigo HC gratis?',
  'mia.idea.lobby.config':     '¿Qué hay en Configuración?',
  'mia.idea.lobby.tienda':     '¿Qué puedo comprar en la tienda?',
  'mia.idea.lobby.noche':      '¿Qué es La Noche?',
  'mia.idea.lobby.circulos':   '¿Qué significan los tres círculos de arriba?',
  'mia.idea.lobby.rankings':   '¿Cómo funcionan los rankings?',
  // Reglas y mesa (Mia no vive en la mesa: se ofrece desde fuera).
  'mia.idea.reglas.gana':      '¿Cómo se gana una mano?',
  'mia.idea.reglas.mano':      '¿Qué es «Mano actual»?',
  'mia.idea.reglas.rapida':    '¿Para qué sirve «Partida rápida»?',
  'mia.idea.reglas.tiempo':    '¿Qué pasa si se me acaba el tiempo del turno?',
  'mia.idea.reglas.letras':    '¿Qué significan las letras M, P y T?',
  'mia.idea.reglas.reacciones': '¿Para qué sirven las reacciones en la mesa?',
  'mia.idea.reglas.signo':     '¿Para qué sirve el signo de interrogación del menú de la mesa?',
  // Tienda.
  'mia.idea.tienda.estantes':  '¿Qué estantes tiene la tienda?',
  'mia.idea.tienda.videos':    '¿Cómo funcionan los videos gratis?',
  'mia.idea.tienda.tono':      '¿Cómo cambio el tono de un tapete?',
  'mia.idea.tienda.avatar':    '¿Qué diferencia hay entre un avatar estático y uno animado?',
  'mia.idea.tienda.premium':   '¿Qué incluye Premium?',
  'mia.idea.tienda.packs':     '¿Cómo puedo pagar los packs de monedas?',
  'mia.idea.tienda.comprado':  '¿Dónde veo lo que ya compré?',
  // Rankings.
  'mia.idea.rnk.como':         '¿Cómo funcionan los rankings?',
  'mia.idea.rnk.semana':       '¿Qué diferencia hay entre «De siempre» y «Esta semana»?',
  'mia.idea.rnk.maestros':     '¿Qué son los grandes maestros y las grandes fortunas?',
  'mia.idea.rnk.subir':        '¿Cómo subo de posición?',
  'mia.idea.rnk.corona':       '¿Qué significa la corona junto a un nombre?',
  // Perfil.
  'mia.idea.perfil.nombre':    '¿Cómo cambio mi nombre de usuario?',
  'mia.idea.perfil.avatar':    '¿Cómo cambio mi avatar?',
  'mia.idea.perfil.correo':    '¿Cómo cambio mi correo?',
  'mia.idea.perfil.pais':      '¿Para qué sirve el país en mi perfil?',
  // Sala de espera.
  'mia.idea.sala.invitar':     '¿Cómo invito a alguien a mi mesa?',
  'mia.idea.sala.empieza':     '¿Cuándo empieza la partida?',
  'mia.idea.sala.sevan':       '¿Qué pasa si alguien se va de la mesa?',
  'mia.idea.sala.privada':     '¿Qué diferencia hay entre una mesa abierta y una privada?',
  // Configuraciones (la hoja del ⚙ abierta).
  'mia.idea.cfg.idiomas':      '¿En cuántos y cuáles idiomas está el juego?',
  'mia.idea.cfg.sonido':       '¿Cómo apago el sonido?',
  'mia.idea.cfg.perfil':       '¿Cómo edito mi perfil?',
  'mia.idea.cfg.tapete':       '¿Cómo cambio el tapete de la mesa?',
  'mia.idea.cfg.sugerencia':   '¿Cómo envío una sugerencia?',
  'mia.idea.cfg.version':      '¿Dónde veo la versión del juego?',
  'mia.idea.cfg.sesion':       '¿Cómo cierro sesión?',
  'mia.idea.cfg.eliminar':     '¿Cómo elimino mi cuenta?',
})
