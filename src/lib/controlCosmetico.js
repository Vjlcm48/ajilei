// ── TIE-1b · La fábrica de los canales de cosméticos (D-2) ───────────────────
// Rector: AJILEI_TIE-1b_Fase1b-i_Reversos_v1.0.md §2. Es lo que hacía
// `crearControlTapetes` (TIE-1 1a, `controlTapetes.js:28-89`), sacado tal cual y
// parametrizado por el tipo: `controlTapetes` y `controlReversos` son instancias.
// Molde de `lib/controlVideo`: cada canal se crea UNA vez en `App` y sobrevive a los
// cambios de pantalla; no es estado de React: quien pinta se suscribe.
//
// ── EL SERVIDOR MANDA (INV-76) ──────────────────────────────────────────────
// Lo comprado, lo puesto y su tono son lo que diga `mi_inventario(tipo)`. Comprar,
// usar y elegir tono llaman a su RPC y la foto cambia SÓLO con su `'ok'`.
//
// ── LA COPIA DEL APARATO ────────────────────────────────────────────────────
// `almacen` guarda el artículo y el tono EN USO para pintar antes de que conteste
// el servidor y sin red. Es una copia, no una fuente: lo comprado no se copia
// (`comprados` arranca vacío y `cargado` en falso).
//
// La foto: `{ cargado, comprados: { id: tono }, enUso, tono }` (la de los tapetes,
// sin cambio).
//
// `catalogo`: { porDefecto, conTonos(id), normalizar(id), normalizarTono(id, tono),
//               desdeInventario(filas), piel? } — las semánticas puras del tipo.
// TIE-1b 1b-ii · `piel(comprados, id, tono, accion)` (opcional, solo el avatar): lo que el
// servidor arrastra en la misma transacción — una piel por persona y base, y el animado
// que crea el estático —, para que la foto diga lo mismo sin releer. Sin ella, nada cambia.

export function crearControlCosmetico({ tipo, catalogo, api, almacen }) {
  const { porDefecto, conTonos, normalizar, normalizarTono, desdeInventario } = catalogo
  const piel = catalogo.piel ?? ((comprados) => comprados)
  const copia = almacen?.leer() ?? { enUso: porDefecto, tono: null }
  const enUsoCopia = normalizar(copia.enUso)
  let foto = Object.freeze({
    cargado: false,
    comprados: {},
    enUso: enUsoCopia,
    tono: normalizarTono(enUsoCopia, copia.tono),
  })
  const oyentes = new Set()

  function fija(cambio) {
    foto = Object.freeze({ ...foto, ...cambio })
    almacen?.guardar(foto.enUso, foto.tono)
    for (const f of oyentes) f()
  }

  async function refrescar() {
    const filas = await api.inventario(tipo)
    if (filas === null) return false
    fija({ ...desdeInventario(filas), cargado: true })
    return true
  }

  return {
    tipo,
    suscribir(fn) { oyentes.add(fn); return () => oyentes.delete(fn) },
    leer: () => foto,
    refrescar,

    /**
     * Compra el artículo y lo pone en uso. Devuelve el motivo del servidor, o
     * `null` si no contestó. Con 'ya_comprado' relee el inventario: el jugador
     * lo compró en otro aparato, y la vista tiene que pasar a «comprado».
     */
    async comprar(id, tono = null) {
      const t = conTonos(id) ? normalizarTono(id, tono) : null
      const motivo = await api.comprar(tipo, id, t)
      if (motivo === 'ok') fija({ comprados: piel({ ...foto.comprados, [id]: t }, id, t, 'comprar'), enUso: id, tono: t })
      else if (motivo === 'ya_comprado') await refrescar()
      return motivo
    },

    /** Pone en uso un artículo comprado (o el gratis). El motivo, o `null`. */
    async usar(id) {
      const motivo = await api.usar(tipo, id)
      if (motivo === 'ok') fija({ enUso: id, tono: id === porDefecto ? null : foto.comprados[id] ?? null })
      return motivo
    },

    /** Cambia el tono de un artículo comprado (gratis). El motivo, o `null`. */
    async elegirTono(id, tono) {
      const motivo = await api.elegirTono(tipo, id, tono)
      if (motivo === 'ok') {
        const comprados = piel({ ...foto.comprados, [id]: tono }, id, tono, 'tono')
        fija({
          comprados,
          // El tono en uso es el de lo comprado en uso (con la piel, también el del hermano).
          ...(Object.hasOwn(comprados, foto.enUso ?? '') ? { tono: comprados[foto.enUso] } : {}),
        })
      }
      return motivo
    },
  }
}
