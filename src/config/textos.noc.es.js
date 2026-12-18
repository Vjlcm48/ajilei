// ── NOC-1 · Los textos de la Noche ──────────────────────────────────────────
// Rector: AJILEI_NOC-1_T1_v1.0.md §C (la lámina 1-L §4; sellado D-9, D-10 y D-11).
// Viajan con su trozo, no en la entrada (INV-84, molde de `textos.rnk.es.js`): la franja,
// la pastilla de la mesa y el sello de la victoria los suman con `textos.sumarTextos`.
//
// Mismas reglas que `textos.es.js`: prefijo `noc.`, claves en minúscula, ninguna vacía.
// El momento lo elige `lib/nocheCore.momentoNoche`. `{hora}` y `{dia}` los pone el componente
// con `Intl.DateTimeFormat` sobre el instante del servidor: es la hora del aparato. Ninguna
// cadena nombra una ciudad (INV-103; lo mide `nocheCore.test.js`).
// NOC-2 (tanda) retira las de la franja de NOC-1 (`noc.franja.*`, `noc.dia.manana`).
export const TEXTOS_NOC_ES = /* @__PURE__ */ Object.freeze({
  // El día de la frase cuando la Noche es hoy.
  'noc.dia.hoy':        'hoy',

  // NOC-2 · lámina (AJILEI_NOC-2_Lamina_v1.0.md §2) · la frase en tres momentos. `{resto}`
  // lo pinta el componente en negrita y con su ancho reservado (parte la cadena por él).
  'noc.frase.semana':    'La Noche · {dia} {hora} · en {n} días',
  'noc.frase.manana':    'La Noche · {dia} {hora} · mañana',
  'noc.frase.sabado':    'La Noche · {dia} {hora} · faltan {resto}',
  'noc.frase.encendida': 'La Noche está encendida · hasta las {hora}',
  // «hasta la 1 pm» (Sídney, Tokio…): la variante `.1` cuando la hora es la una.
  'noc.frase.encendida.1': 'La Noche está encendida · hasta la {hora}',
  'noc.resto.hmin':      '{h} h {m} min',
  'noc.resto.h':         '{h} h',
  'noc.resto.min':       '{m} min',
  // La hora corta, «4 pm» / «11 pm».
  'noc.hora':            '{num} {p}',
  'noc.hora.am':         'am',
  'noc.hora.pm':         'pm',
  // La hoja corta, toda en la hora del aparato. `{dias}`: el día de la semana en que
  // empieza la ventana aquí, en plural (domingo primero, como `Date.getDay`).
  // `{inicio}` sin periodo si comparte el de `{fin}`: «de 6 a 10 pm», «de 11 pm a 3 am».
  'noc.hoja.titulo':     'La Noche de AJILEI',
  'noc.hoja.sub':        'Todos los {dias}',
  'noc.hoja.dias':       'L,M,M,J,V,S,D',
  'noc.hoja.dias.plural': 'domingos,lunes,martes,miércoles,jueves,viernes,sábados',
  // `{tablero}`: el nombre del tablero tal como sale en Rankings (`rnk.pestana.maestros`).
  'noc.hoja.l1':         'Los {dias} de {inicio} a {fin}, cada mano entre personas suma el doble de puntos en {tablero}.',
  'noc.hoja.cerrar':     'Cerrar',
  'noc.hoja.l2':         'Privada o abierta, con quien quieras.',
  'noc.hoja.proxima':    'Próxima: {fecha}',
  // …y con la Noche encendida. `{resto}` va en negrita y con su ancho reservado.
  'noc.hoja.enc.titulo': '¡Es la Noche de AJILEI!',
  'noc.hoja.enc.sub':    'Hoy, hasta las {fin}',
  'noc.hoja.enc.sub.1':  'Hoy, hasta la {fin}',
  'noc.hoja.enc.l1':     'Ahora mismo, cada mano entre personas suma el doble de puntos en {tablero}.',
  'noc.hoja.enc.l3':     'Quedan {resto}',

  // La marca de la mesa, solo en las manos de Noche. La ficha decía «Noche · ×2»: en la mesa
  // de 2 en vertical el hueco de la cabecera mide 70 px y esa pastilla, 69,5 (lámina, §V2).
  'noc.pastilla':       'Noche ×2',
  // El sello junto a la cifra de «Puntos obtenidos» (V3-B).
  'noc.sello':          '×2',
})
