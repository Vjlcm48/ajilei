// ── NOC-1 · Los textos de la Noche ──────────────────────────────────────────
// Rector: AJILEI_NOC-1_T1_v1.0.md §C (la lámina 1-L §4; sellado D-9, D-10 y D-11).
// Viajan con su trozo, no en la entrada (INV-84, molde de `textos.rnk.es.js`): la franja,
// la pastilla de la mesa y el sello de la victoria los suman con `textos.sumarTextos`.
//
// Mismas reglas que `textos.es.js`: prefijo `noc.`, claves en minúscula, ninguna vacía.
// El tramo lo elige `lib/nocheCore.textoNoche`. `{hora}` y `{dia}` los pone el componente
// con `Intl.DateTimeFormat` sobre el instante del servidor: es la hora del aparato.
export const TEXTOS_NOC_ES = /* @__PURE__ */ Object.freeze({
  // La franja del lobby: antes de la Noche…
  'noc.franja.lejos':   'La Noche · {dia} {hora} · en {n} días',
  'noc.franja.horas':   'La Noche · {dia} {hora} · en {n} h',
  'noc.franja.minutos': 'La Noche · en {n} min',
  'noc.franja.ya':      'La Noche · en menos de 1 min',
  // …y durante.
  'noc.franja.dentro':  'Noche ×2 · hasta las {hora}',
  'noc.franja.cierra':  'Noche ×2 · cierra en {n} min',
  'noc.dia.hoy':        'hoy',
  'noc.dia.manana':     'mañana',

  // La marca de la mesa, solo en las manos de Noche. La ficha decía «Noche · ×2»: en la mesa
  // de 2 en vertical el hueco de la cabecera mide 70 px y esa pastilla, 69,5 (lámina, §V2).
  'noc.pastilla':       'Noche ×2',
  // El sello junto a la cifra de «Puntos obtenidos» (V3-B).
  'noc.sello':          '×2',
})
