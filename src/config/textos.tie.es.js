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

  // ── TIE-1b 1b-ii · Los avatares ────────────────────────────────────────────
  // Los nombres comerciales (nunca en el id ni en el archivo: `config/avatares.js`).
  'tie.ava.nombre.f01':      'Carmen',
  'tie.ava.nombre.f02':      'Jennifer',
  'tie.ava.nombre.f03':      'Marisela',
  'tie.ava.nombre.f04':      'Gabriela',
  'tie.ava.nombre.f05':      'Elena',
  'tie.ava.nombre.f06':      'María',
  'tie.ava.nombre.m01':      'Omar',
  'tie.ava.nombre.m02':      'Claudio',
  'tie.ava.nombre.m03':      'Sergio',
  'tie.ava.nombre.m04':      'Adrián',
  'tie.ava.nombre.m05':      'Alejandro',
  'tie.ava.nombre.m06':      'Wilmer',
  // El conmutador de la vitrina y la fila del estante.
  'tie.ava.estatico':        'Estático',
  'tie.ava.animado':         'Animado',
  'tie.ava.estatico.uso':    'Estático en uso',
  'tie.ava.estatico.tuyo':   'Estático comprado',
  'tie.ava.animado.uso':     'Animado en uso',
  'tie.ava.animado.tuyo':    'Animado comprado',
  // INV-95 · el animado comprado que aún no está en `avatares_hechos` (72 h, bajo pedido):
  // la fila del estante. La vitrina dice lo suyo (tramo A3, abajo).
  'tie.ava.pendiente':       'Animado en producción · hasta 72 h',
  'tie.ava.mejora':          'Mejorar a animado',
  'tie.ava.tono':            'Tono de piel',
  'tie.ava.tono.n':          'Piel {n}',
  // El título de la ventana de compra del animado («¿Comprar Carmen · Animado?»).
  'tie.ava.titulo.animado':  '{nombre} · Animado',

  // ── Tramo A3 · vender el animado ───────────────────────────────────────────
  // A3-1 · el texto de venta de la ficha (`vistaAvatar().venta`): un precio, los cuatro tonos.
  // El 72 h es solo la nota del tono que se mira (`nota72`). Después de comprar el animado,
  // un tono sin hacer dice «… en producción», por género (`config/avatares.js`).
  'tie.ava.venta.estatico':  'Llévate a {nombre} con sus cuatro tonos de piel.',
  'tie.ava.venta.animado.f': 'Llévate a {nombre} animada con sus cuatro tonos de piel.',
  'tie.ava.venta.animado.m': 'Llévate a {nombre} animado con sus cuatro tonos de piel.',
  'tie.ava.venta.mejora':    'Dale vida a {nombre}: sus cuatro tonos de piel, animados.',
  'tie.ava.nota72':          'Este tono aún no está animado: lo recibirás en un máximo de 72 horas.',
  'tie.ava.produccion.f':    'Animada en producción · lista en máximo 72 h',
  'tie.ava.produccion.m':    'Animado en producción · listo en máximo 72 h',
  // El recibo (el estado de éxito de la ventana de compra, `tiendaCore.clavesRecibo`): el
  // titular por caso y género y, en el animado y la mejora, la línea de los tonos ya hechos
  // de esa base (0–4; un animado comprado se produce en los cuatro tonos).
  'tie.ava.recibo.estatico':  '¡Listo! {nombre} es tu avatar. Disfruta desde ya de sus cuatro tonos de piel.',
  'tie.ava.recibo.animado.f': '¡Listo! {nombre} animada es tuya.',
  'tie.ava.recibo.animado.m': '¡Listo! {nombre} animado es tuyo.',
  'tie.ava.recibo.mejora.f':  '¡Listo! {nombre} ahora es animada.',
  'tie.ava.recibo.mejora.m':  '¡Listo! {nombre} ahora es animado.',
  'tie.ava.recibo.hechos.0':  'Disfruta desde ya de sus cuatro tonos de piel; sus cuatro animaciones las recibirás en un máximo de 72 horas.',
  'tie.ava.recibo.hechos.1':  'Disfruta desde ya de sus cuatro tonos de piel y de la animación que ya está lista; las otras tres las recibirás en un máximo de 72 horas.',
  'tie.ava.recibo.hechos.2':  'Disfruta desde ya de sus cuatro tonos de piel y de las dos animaciones que ya están listas; las otras dos las recibirás en un máximo de 72 horas.',
  'tie.ava.recibo.hechos.3':  'Disfruta desde ya de sus cuatro tonos de piel y de las tres animaciones que ya están listas; la otra la recibirás en un máximo de 72 horas.',
  'tie.ava.recibo.hechos.4':  'Disfruta desde ya de sus cuatro tonos de piel y de sus cuatro animaciones.',
  // ── TIE-1b 1b-iii · packs y Premium (sellados en el STOP-L) ─────────────────
  // El estante Monedas: las cuatro filas de packs con rótulo (b), la cifra en HC
  // (`config/packs.js`; el «{hc} HC» de la entrada, `sal.armar.entrada.monto`); el grande
  // lleva la etiqueta en oro. El pie, UNA vez bajo las filas.
  'tie.pack.mejor':           'Mejor valor · el doble por dólar',
  'tie.impuestos':            'Los precios no incluyen impuestos; se calculan en el pago según tu país',
  // El estante Premium: los cuatro beneficios, las tres filas (`config/premiumPlanes.js`),
  // la prueba gratis (solo su texto: el mecanismo es de PAS-1) y, si ya lo es, «Eres
  // Premium» (`mi_premium()` no devuelve el plan, así que no hay «Tu plan»).
  'tie.premium.sin_anuncios': 'Sin anuncios',
  'tie.premium.bono':         'Bono mensual en HC',
  'tie.premium.corona':       'Corona junto a tu nombre',
  'tie.premium.pausa':        'Pausa propia en la mesa de personas',
  'tie.premium.plan.1':       '1 mes',
  'tie.premium.plan.6':       '6 meses',
  'tie.premium.plan.12':      '1 año',
  'tie.premium.al_mes':       '{precio} al mes',
  'tie.premium.bono_mes':     '{hc} HC al mes',
  'tie.premium.total':        '{hc} HC en total',
  'tie.premium.prueba':       'Prueba gratis 3 días, sin tarjeta. Las monedas llegan con el primer pago.',
  'tie.premium.eres':         'Eres Premium',
  // ── TIE-2 · el escaparate (sellado en las láminas 1L, 1L-b, 1L-c y Lc-1) ─────
  // Las cintas de las estrellas, sus líneas, «Te faltan» bajo el precio (en una línea) y
  // «Alcanza para…» de los packs (`tiendaCore.alcanzaDe`).
  'tie.edicion':              'Edición Especial',
  'tie.te_faltan':            'Te faltan {n}',
  'tie.rev.desc_estrella':    'Tus cartas vestidas de tricolor',
  'tie.ava.cinta':            'Animada',
  'tie.ava.desc_estrella':    'Incluye los cuatro tonos',
  'tie.pack.cinta':           'Mejor valor',
  'tie.alcanza':              'Alcanza para {que}',
  'tie.alcanza.mas':          'Alcanza para {que} y más',
  'tie.alcanza.tapete':       'el tapete {nombre}',
  'tie.alcanza.reverso':      'el reverso {nombre}',
  'tie.alcanza.avatar':       'un avatar',
  'tie.premium.cinta':        'Más monedas al mes',
  'tie.video.cinta':          'GRATIS',
})

// ── TIE-1b 1b-iii · La corona (`components/Corona.jsx`) ─────────────────────
// Su nombre accesible. Aparte del diccionario de la tienda porque la corona se pinta en
// cinco trozos (Rankings, mini-perfil, perfil, sala y la mesa de personas): cada uno lo
// suma al importar `Corona` (INV-84), y el resto de la tienda no viaja con él.
export const TEXTOS_CORONA_ES = /* @__PURE__ */ Object.freeze({
  'tie.corona':               'Jugador Premium',
})
