// ── RNK-2 · Los textos de «Esta semana» ─────────────────────────────────────
// Rector: AJILEI_RNK-2_T1_v1.0.md §0 (normativo: Rankings v1.3 §6.11).
// Viajan con su trozo, no en la entrada (INV-84, molde de `textos.pvp.es.js`):
// Rankings es un trozo diferido (`lib/trozos.js`), y `screens/Rankings.jsx` los
// suma con `textos.sumarTextos` al cargarse. Así la ventana no pesa en `1.8b`.
//
// Mismas reglas que `textos.es.js`: prefijo `rnk.`, claves en minúscula, ninguna
// vacía. «Cierra en…» lo elige `rankingsVentanaCore.textoCierra`.
export const TEXTOS_RNK_ES = /* @__PURE__ */ Object.freeze({
  // El grupo de chips (su `h2` va oculto, como el de las pestañas).
  'rnk.ventana':                 'Período',
  'rnk.ventana.siempre':         'De siempre',
  'rnk.ventana.semana':          'Esta semana',

  // Los subtítulos de la semana. «De siempre» conserva los de `textos.es.js`.
  // El de Fortunas (ANU-1, D-16) es el más largo de los cuatro: él reserva la caja de todos
  // (`.rnk-sub`, `rankings.css`).
  'rnk.sub.maestros.semana':     'Manos ganadas esta semana',
  'rnk.sub.fortunas.semana':     'Todo lo que sumaste esta semana: videos, bonos, premios, compras y ganancias en la mesa. Lo que pierdes no resta.',

  // «Cierra en…» (V1 C): más de 24 h, días hacia arriba (mínimo 2); de 1 a 24 h,
  // horas hacia arriba; menos de 1 h, la última.
  'rnk.cierra.dias':             'Cierra en {n} días',
  'rnk.cierra.horas':            'Cierra en {n} h',
  'rnk.cierra.menos':            'Cierra en menos de 1 h',

  // La banda «Tu posición» sin fila propia en la semana.
  'rnk.tu.vacio.semana.maestros': 'Gana una mano esta semana para entrar',
  'rnk.tu.vacio.semana.fortunas': 'Aún no sumaste esta semana',
})
