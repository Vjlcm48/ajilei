// ── TIE-1b · Los avatares ────────────────────────────────────────────────────
// Rector: AJILEI_TIE-1b_Fase1b-ii_Avatares_v1.1.md §0 y §1.3.
// FUENTE ÚNICA del cliente: los ids son el CONTRATO con el servidor
// (`precio_articulo('avatar', …)`, `articulo_con_tonos`, `articulo_gratis` y
// `avatares_hechos` de la migración `tie1b`) y no se renombran nunca. Los nombres
// comerciales viven en `textos.tie.es.js` (`tie.ava.nombre.<id>`), nunca en el id ni
// en el nombre de archivo.
//
// Dos artículos por personaje: `<base>` (estático) y `<base>.animado`. La mejora de
// estático a animado la cobra `comprar_articulo` (animado − estático); el cliente
// solo enseña el precio que el servidor va a cobrar.
//
export const AVATAR_POR_DEFECTO = 'inicial' // el gratis: el círculo con la inicial (D-10)
export const TONOS_AVATAR = ['t1', 't2', 't3', 't4']
export const TONO_AVATAR_POR_DEFECTO = 't1' // `tono_por_defecto('avatar')`
export const SUFIJO_ANIMADO = '.animado'

// Los precios (1b-ii, tramo S2: decisión de Victor del 4-dic, sellada por el rector; migración
// `tie1b_precios`). Los cuatro tonos van incluidos en los dos niveles.
export const PRECIO_ESTATICO = 12000
export const PRECIO_ANIMADO = 30000
export const PRECIO_MEJORA = PRECIO_ANIMADO - PRECIO_ESTATICO // 18.000, la diferencia

// TIE-1b 1b-ii · la copia del aparato del avatar EN USO (`hooks/useAvatares.js`): el
// artículo (`f01`, `f01.animado` o `inicial`) y su piel. Manda el servidor (INV-76).
export const AVATAR_KEY = 'ajilei.avatar'
export const AVATAR_TONO_KEY = 'ajilei.avatar.tono'

// Las muestras del selector de tono: cuatro pieles por escala. La desplazada (f06,
// m06) tiene el maestro en T4 y sus variantes derivan hacia claro (catálogo de Victor).
export const PIEL = Object.freeze({
  normal: ['#F7B883', '#D59663', '#BE7B4E', '#A0623D'],
  desplazada: ['#D59663', '#BE7B4E', '#A0623D', '#6E4228'],
})

// En el orden del catálogo (el del estante): las seis femeninas y las seis masculinas.
const personaje = (sexo, escala = 'normal') => (id) => [id, { nombre: `tie.ava.nombre.${id}`, sexo, escala }]
export const AVATARES = Object.freeze(Object.fromEntries([
  ...['f01', 'f02', 'f03', 'f04', 'f05'].map(personaje('f')),
  personaje('f', 'desplazada')('f06'),
  ...['m01', 'm02', 'm03', 'm04', 'm05'].map(personaje('m')),
  personaje('m', 'desplazada')('m06'),
]))

export const IDS_AVATAR = Object.keys(AVATARES)

// Los animados hechos el día uno (`avatares_hechos` nivel 'a', migración `tie1b` C.2),
// como `<base>_<tono>`. RESPALDO DE ARRANQUE: la verdad de «hecho» la da el servidor.
export const ANIMADOS_HECHOS_ARRANQUE = Object.freeze(['f01_t1', 'f03_t2', 'f06_t4', 'm02_t2', 'm05_t3', 'm06_t3'])

// Ajuste L-1 (rector) · los animados que YA tienen archivo de 512 en Storage, como
// `<base>_<tono>`. Ésos se pintan en la vitrina a su tamaño (160 px en teléfono, 200 en PC);
// los demás miden 256 y se pintan a 102, para no estirarlos. Hoy, ninguno: cuando Victor
// suba un 512, lo añade aquí.
export const ANIMADOS_512 = Object.freeze([])

/** ¿Es una base del catálogo (`f01`…`m06`)? */
export const esAvatarValido = (id) => typeof id === 'string' && Object.hasOwn(AVATARES, id)

/** El artículo animado de una base. */
export const articuloAnimado = (base) => `${base}${SUFIJO_ANIMADO}`

/** `{ base, animado }` de un id de artículo (`f01` o `f01.animado`); `null` si no es del catálogo. */
export function leerArticuloAvatar(articulo) {
  if (typeof articulo !== 'string') return null
  const animado = articulo.endsWith(SUFIJO_ANIMADO)
  const base = animado ? articulo.slice(0, -SUFIJO_ANIMADO.length) : articulo
  return esAvatarValido(base) ? { base, animado } : null
}

/** Un id de artículo del catálogo (`f01`, `f01.animado`) o el gratis; lo desconocido, el gratis. */
export const normalizarArticuloAvatar = (id) => (id === AVATAR_POR_DEFECTO || leerArticuloAvatar(id) ? id : AVATAR_POR_DEFECTO)

/** El artículo de una base en un nivel (`'s'` estático, `'a'` animado). */
export const articuloDe = (base, nivel) => (nivel === 'a' ? articuloAnimado(base) : base)

/** El tono normalizado: uno de los cuatro (t1 si no llega uno válido). */
export const normalizarTonoAvatar = (tono) => (TONOS_AVATAR.includes(tono) ? tono : TONO_AVATAR_POR_DEFECTO)

/** Las cuatro muestras de piel de una base. */
export const pielDe = (base) => PIEL[AVATARES[base]?.escala ?? 'normal']
