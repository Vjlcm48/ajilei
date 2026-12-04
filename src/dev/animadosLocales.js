// ── TIE-1b 1b-ii · Los 6 animados, servidos en local (sólo el bypass) ───────
// Ficha v1.1 §7.3: hasta que exista el bucket `avatares` de Storage, la prueba A (5173 con
// bypass) los pinta desde la salida del script (`npm run avatares:exportar` los copia a
// `scripts/avatares/salida-storage/animados/`, que no va al repo). La carga
// `simulacionAvatares` con `import()` detrás de la puerta doble: no existe en `dist/`.
// Sin la carpeta (un clon limpio) la lista sale vacía y manda la URL de Storage.
const LOCALES = import.meta.glob('../../scripts/avatares/salida-storage/animados/*.webp', { query: '?url', import: 'default', eager: true })

/** La URL local de `ava_<base>_<tono>_a.webp`, o `null`. */
export function urlLocal(base, tono) {
  const k = Object.keys(LOCALES).find((f) => f.endsWith(`/ava_${base}_${tono}_a.webp`))
  return k ? LOCALES[k] : null
}
