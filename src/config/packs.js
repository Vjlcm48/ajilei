// ── TIE-1b 1b-iii · Los packs de monedas (Tienda v1.6) ──────────────────────
// Rector: AJILEI_TIE-1b_Fase1b-iii_Premium_v1.0.md §2.3, cifras selladas. Lo que el
// estante Monedas enseña; hasta PAS-1 nada se vende (el botón dice «Pronto»). Nada de
// esto vive en SQL: los precios en dólares los tendrá Stripe en PAS-1 y una prueba los
// comparará entonces. `packs.test.js` fija las cifras.
export const PACKS = Object.freeze([
  Object.freeze({ id: 'p5k', usd: 1.99, hc: 5000 }),
  Object.freeze({ id: 'p12k', usd: 3.99, hc: 12000 }),
  Object.freeze({ id: 'p20k', usd: 5.99, hc: 20000 }),
  Object.freeze({ id: 'p50k', usd: 9.99, hc: 50000, mejorValor: true }),
])

/** Un precio en dólares como lo pinta la tienda: «$1,99». */
export function usdTexto(usd) {
  return `$${Number(usd).toFixed(2).replace('.', ',')}`
}
