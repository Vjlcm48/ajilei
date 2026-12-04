// ── TIE-1b 1b-ii · Dónde vive la imagen de un avatar ─────────────────────────
// Rector: AJILEI_TIE-1b_Fase1b-ii_Avatares_v1.1.md §3.1 y D-3 de la Fase 0. Una sola
// función: los 48 estáticos en `public/avatares/` (WebP 512 / 256 / 128, del script
// `scripts/avatares/exportar.mjs`); los animados en Supabase Storage (bucket público
// `avatares`, carpeta `animados/`), fuera del repo. Sin fetch: son `<img>`.
//
// `fijarFuenteAnimados` es la puerta del bypass: en desarrollo, sin bucket, el banco
// imitado los sirve desde `scripts/avatares/salida-storage/` (`dev/animadosLocales.js`).

export const TAMANOS_ARCHIVO = Object.freeze([128, 256, 512])
const STORAGE_ANIMADOS = '/storage/v1/object/public/avatares/animados/'

let fuenteAnimados = null
/** Sólo el bypass de desarrollo: `(base, tono) => url | null`. */
export function fijarFuenteAnimados(fn) { fuenteAnimados = typeof fn === 'function' ? fn : null }

/** La ruta de un avatar: estático `/avatares/<base>_<tono>_<px>.webp`; animado, su URL de Storage. */
export function urlAvatar(id, tono, nivel = 's', px = 256) {
  if (nivel === 'a') {
    return fuenteAnimados?.(id, tono) ?? `${import.meta.env.VITE_SUPABASE_URL ?? ''}${STORAGE_ANIMADOS}ava_${id}_${tono}_a.webp`
  }
  return `/avatares/${id}_${tono}_${px}.webp`
}

/** El `srcset` de un estático: los tres tamaños, con su ancho. */
export const srcsetAvatar = (id, tono) => TAMANOS_ARCHIVO.map((px) => `${urlAvatar(id, tono, 's', px)} ${px}w`).join(', ')
