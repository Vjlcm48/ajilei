// ── GEN-1 · El interruptor de «Entrar con Google» ───────────────────────────
// Rector: AJILEI_GEN-1_Tanda1bc_v1.0.md §0 regla 5, con el cambio de Victor (18-dic): el botón
// «Entrar con Google» SÍ se publica, visible; mientras esto sea `false`, tocarlo enseña el toast
// `por.google.pronto` y, al cerrarse, enfoca el campo del correo. No llama a ningún proveedor.
// El lema sigue siendo «Gratis · Sin descargas · Solo tu correo»; el de Google (`por.lema`, V1-b)
// y el flujo de Supabase (`useAuth.entrarConGoogle`) se quedan en el código para la 1a, que es
// quien enciende esto (con el trámite de Google hecho, D-9).
export const GOOGLE_ACTIVO = false

/** Lo que dura el toast de «llega pronto» antes de cerrarse y enfocar el correo (ms). */
export const TOAST_GOOGLE_MS = 4000
