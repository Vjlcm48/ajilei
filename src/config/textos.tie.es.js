// ── TIE-1b · Los textos de la tienda ────────────────────────────────────────
// Rector: AJILEI_TIE-1b_Fase1b-i_Reversos_v1.0.md §4. Viajan con su trozo, no en la
// entrada (INV-84, molde de `textos.rnk.es.js`): la tienda es un trozo diferido
// (`lib/trozos.js`) y `screens/Tienda.jsx` los suma con `textos.sumarTextos` al
// cargarse. Las 20 claves de TIE-1 1a que solo pinta la tienda se mudaron aquí; las
// seis que leen pantallas de la entrada (la fila del ⚙, el aviso de la sala) siguen
// en `textos.es.js`, y la tienda las reutiliza (los tonos: `tie.tono.*`).
//
// Mismas reglas que `textos.es.js`: prefijo `tie.`, claves en minúscula, ninguna
// vacía, ningún texto repetido con la entrada. Lo que ya existía se reutiliza:
// «Pronto» (`lob.toast.pronto`), «Tienda» (`lob.nav.tienda`), el estante Monedas
// (`video.hoja.*`), el enlace de «No te alcanza» (`video.hoja.titulo`) y el «No» de
// la ventana (`lob.cfg.no`). Los nombres y descripciones de los tapetes son los de
// `config/tapetes.js`; los de los reversos, `tie.rev.nombre.<id>`.
export const TEXTOS_TIE_ES = /* @__PURE__ */ Object.freeze({
  // ── TIE-1 1a (mudadas de `textos.es.js`) ───────────────────────────────────
  'tie.estante.monedas':    'Monedas',
  'tie.estante.reversos':   'Reversos',
  'tie.estante.avatares':   'Avatares',
  'tie.estante.premium':    'Premium',
  'tie.gratis':             'Gratis',
  'tie.en_uso':             'En uso',
  'tie.comprado':           'Comprado',
  'tie.usar':               'Usar',
  'tie.comprar':            'Comprar · {precio} HC',
  'tie.tono':               'Tono',
  'tie.compra.titulo':      '¿Comprar {nombre}?',
  'tie.compra.precio':      'Precio',
  'tie.compra.saldo':       'Tu saldo',
  'tie.compra.queda':       'Te quedarán',
  'tie.compra.si':          'Sí, comprar',
  'tie.compra.comprando':   'Comprando…',
  'tie.compra.error':       'No se pudo comprar. Tu saldo no cambió.',
  'tie.falta':              'No te alcanza: faltan {n} HC',
  'tie.listo':              '¡Listo! {nombre} es tu tapete',
  'tie.cambio.error':       'No se pudo cambiar. Inténtalo de nuevo.',

  // ── TIE-1b 1b-i · Los reversos ─────────────────────────────────────────────
  // Los nombres de pantalla (nunca «verde-b»: el id es `verde`).
  'tie.rev.nombre.oficial':  'Oficial',
  'tie.rev.nombre.verde':    'Verde',
  'tie.rev.nombre.negro':    'Negro',
  'tie.rev.nombre.azul':     'Azul',
  'tie.rev.nombre.tricolor': 'Tricolor',
  // El título de la vitrina y la línea bajo la carta grande.
  'tie.rev.titulo':          'Reverso {nombre}',
  'tie.rev.nota':            'Viste tus cartas boca abajo en la mesa',
  // El estado de la fila que aún no se tiene (abre la vitrina).
  'tie.rev.comprar':         'Comprar',
  'tie.rev.listo':           '¡Listo! {nombre} es tu reverso',
})
