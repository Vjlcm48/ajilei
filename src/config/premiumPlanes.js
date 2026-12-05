// ── TIE-1b 1b-iii · Los planes Premium (Tienda v1.6) ────────────────────────
// Rector: AJILEI_TIE-1b_Fase1b-iii_Premium_v1.0.md §2.3, cifras selladas. Lo que el
// estante Premium enseña; hasta PAS-1 nada se vende (el botón dice «Pronto»). El precio
// al mes se calcula (`usd / meses`, a dos decimales) y no se guarda; `total` es el bono
// de todo el plan (`bonoMes × meses`), y la prueba lo comprueba. Nada en SQL (ver `packs.js`).
export const PLANES_PREMIUM = Object.freeze([
  Object.freeze({ meses: 1, usd: 2.99, bonoMes: 2000, total: 2000 }),
  Object.freeze({ meses: 6, usd: 11.99, bonoMes: 2500, total: 15000 }),
  Object.freeze({ meses: 12, usd: 19.99, bonoMes: 5000, total: 60000 }),
])

/** El precio al mes de un plan, en dólares, redondeado a centavos. */
export const usdAlMes = (plan) => Math.round((plan.usd / plan.meses) * 100) / 100
