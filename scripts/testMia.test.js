// ── ASI-1 · Los vigilantes de Mia en el cliente ─────────────────────────────
// Rector: AJILEI_ASI-1_Fase1_Codigo_v1.0.md §1 (K-8, K-9) y §4.2–§4.6.
//
// K-9 · MIA NO VIVE EN LA MESA (lámina 1L, desviación 10): en la sonda de la lámina la mesa
// contra las IAS no se pudo medir (en el bypass «Sentarme a la mesa» sale apagado). El 0 se
// sostiene por construcción, y aquí se afirma esa construcción sobre `App.jsx`:
//   · `MiaRanura` se pinta UNA vez, dentro de `conVideo` (el marco de las pantallas con barra);
//   · las ramas sin marco —la mesa contra las IAS, la partida PvP, SumaMente, la guiada, la
//     ruta, el capítulo (sobre la mesa guiada congelada), la Portada y el Bautizo— no pasan
//     por `conVideo` ni por `diferida`;
//   · nadie más importa `Mia` ni `MiaRanura`.
// K-8 · con el interruptor en No el trozo no se descarga: la ranura no importa `Mia` ni el
// interruptor de forma estática (los dos llegan por `trozos`).
// §4.2 · el mando de la lámina (`dev/miaMando`) no lo nombra ningún archivo de `src/`.
import { describe, it, expect, vi } from 'vitest'
import { RAIZ, archivos, codigo, sinComentarios } from './arnes/fuente.mjs'
import { antesDeJugar, registrarJugar, JUGAR_MAX_MS } from '../src/lib/miaJugar.js'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const leer = (r) => sinComentarios(readFileSync(join(RAIZ, r), 'utf8'))
const APP = leer('src/App.jsx')

/** El bloque `if (<cond>) { … }` de dos espacios que empieza en `inicio`. */
function bloque(fuente, inicio) {
  const i = fuente.indexOf(inicio)
  if (i < 0) return null
  const fin = fuente.indexOf('\n  }\n', i)
  return fin < 0 ? null : fuente.slice(i, fin + 4)
}

describe('ASI-1 K-9 · Mia solo dentro de `conVideo`', () => {
  it('`<MiaRanura` aparece una vez, y dentro de la definición de `conVideo`', () => {
    expect(APP.match(/<MiaRanura\b/g) ?? []).toHaveLength(1)
    const marco = APP.slice(APP.indexOf('const conVideo = '), APP.indexOf('const diferida = '))
    expect(marco).toMatch(/<MarcoVideo[\s\S]*<MiaRanura\b[\s\S]*<\/MarcoVideo>/)
  })

  const SIN_MARCO = [
    "if (screen === 'table' && mesa !== null) {",
    "if (screen === 'partida-pvp') {",
    "if (screen === 'sumamente') {",
    "if (screen === 'guiada') {",
    "if (screen === 'ruta') {",
    // El capítulo de «Aprender por tema», sobre la mesa de la guiada congelada.
    "if (screen === 'capitulo') {",
  ]
  for (const inicio of SIN_MARCO) {
    it(`${inicio.slice(4, -3)}: sin marco, sin Mia`, () => {
      const b = bloque(APP, inicio)
      expect(b, 'la rama existe').not.toBeNull()
      expect(b).not.toMatch(/\bconVideo\(|\bdiferida\(|MiaRanura|<Mia\b/)
    })
  }

  it('la Portada y el Bautizo vuelven antes de que exista el marco', () => {
    const marco = APP.indexOf('const conVideo = ')
    for (const p of ['<Portada ', '<Bautizo ']) {
      const i = APP.indexOf(p)
      expect(i, p).toBeGreaterThan(-1)
      expect(i, p).toBeLessThan(marco)
    }
  })

  it('nadie más importa `Mia` ni `MiaRanura`', () => {
    const fuentes = archivos('src', (n) => /\.(jsx?|mjs)$/.test(n) && !/\.test\./.test(n))
    const conMia = fuentes.filter((f) => /['"](?:\.{1,2}\/)+(?:components\/)?Mia(?:\.jsx)?['"]/.test(codigo(f)))
    const conRanura = fuentes.filter((f) => /['"](?:\.{1,2}\/)+(?:components\/)?MiaRanura(?:\.jsx)?['"]/.test(codigo(f)))
    expect(conMia).toEqual(['src/lib/trozos.js'])
    expect(conRanura).toEqual(['src/App.jsx'])
  })
})

describe('ASI-1 K-8 · la ranura no trae nada de Mia de forma estática', () => {
  const RANURA = leer('src/components/MiaRanura.jsx')
  it('no importa `Mia` ni `miaVisible`: llegan por `trozos`', () => {
    expect(RANURA).not.toMatch(/from\s+['"][./]*(?:components\/)?Mia['"]/)
    expect(RANURA).not.toMatch(/from\s+['"][./]*lib\/miaVisible['"]/)
    expect(RANURA).toMatch(/trozos\.miaVisible\.cargar\(\)/)
    expect(RANURA).toMatch(/trozos\.mia\.cargar\(\)/)
  })
  it('`mia` se pide solo con el interruptor en Sí', () => {
    expect(RANURA).toMatch(/const pedir = visible && !Mia/)
    expect(RANURA).toMatch(/if \(!pedir\) return/)
  })
})

// M-1 ter · los tiempos de Mia viven en un solo bloque de variables de `.mia-capa` (mia.css).
// A-5 · N-1 · sus valores, y uno más: el colapso.
const TIEMPOS = (() => {
  const css = readFileSync(join(RAIZ, 'src/styles/mia.css'), 'utf8')
  const leerVar = (n) => css.match(new RegExp(`--mia-${n}: ([\\d.]+)s?;`))?.[1]
  return {
    entrada: Number(leerVar('entrada-dur')), sobrepaso: Number(leerVar('sobrepaso')), salida: Number(leerVar('salida-dur')),
    espera: Number(leerVar('burbuja-espera')), burbuja: Number(leerVar('burbuja-dur')), colapso: Number(leerVar('colapso-dur')),
  }
})()

describe('Ajuste A-2 · J-9 · la salida de la ventana: el tiempo de Mia.jsx cubre el de mia.css', () => {
  it('la ventana sigue montada lo que dura su salida, leída de `--mia-salida-dur` (A-6: 0,45 s), más un margen', () => {
    const jsx = leer('src/components/Mia.jsx')
    const css = readFileSync(join(RAIZ, 'src/styles/mia.css'), 'utf8')
    expect(css).toMatch(/\.mia-ventana\[data-mia-saliendo\] \{\s*transform-origin: 50% 50%;\s*animation: mia-encoge var\(--mia-salida-dur\) /)
    expect(TIEMPOS.salida).toBe(0.45)
    // El JS no lleva la duración: la lee de la variable, y el margen no corta ni alarga de más.
    expect(jsx).toMatch(/segundosDe\(ventana\.current \?\? capa\.current, '--mia-salida-dur', SALIDA_POR_DEFECTO_S\) \* 1000 \+ SALIDA_MARGEN_MS/)
    const margen = Number(jsx.match(/const SALIDA_MARGEN_MS = (\d+)/)?.[1])
    expect(margen).toBeGreaterThan(0)
    expect(margen).toBeLessThanOrEqual(50)
    expect(Number(jsx.match(/const SALIDA_POR_DEFECTO_S = ([\d.]+)/)?.[1])).toBe(TIEMPOS.salida)
  })
})

describe('Ajuste A-4 · M-1 (bis y ter) · la ventana nace desde la burbuja con rebote', () => {
  const css = readFileSync(join(RAIZ, 'src/styles/mia.css'), 'utf8')
  const fotogramas = (k) => css.match(new RegExp(`@keyframes ${k} \\{([\\s\\S]*?)\\n\\}`))?.[1] ?? ''
  it('SOP-1 (b) y A-6 · O-2 · los tiempos, en un solo sitio: la burbuja a los 1,4 s en 0,65 s; la ventana entra en 0,45 s con un 7 % y sale en 0,45 s; colapso 0,45 s', () => {
    expect(TIEMPOS).toEqual({ entrada: 0.45, sobrepaso: 1.07, salida: 0.45, espera: 1.4, burbuja: 0.65, colapso: 0.45 })
    // O-2 · los tres movimientos de Mia (entrada y salida de la ventana, colapso de la burbuja), iguales.
    expect(new Set([TIEMPOS.entrada, TIEMPOS.salida, TIEMPOS.colapso]).size).toBe(1)
    // Cada variable se define una sola vez, y ninguna animación de la ventana ni de la burbuja
    // lleva un tiempo escrito a mano (salvo el fundido corto de movimiento reducido).
    for (const n of ['entrada-dur', 'sobrepaso', 'salida-dur', 'burbuja-espera', 'burbuja-dur', 'colapso-dur']) {
      expect(css.match(new RegExp(`--mia-${n}:`, 'g')), n).toHaveLength(1)
    }
    expect(css.match(/animation: mia-(?:nace|encoge|colapsa|anillo) [^;]+;/g)).toEqual([
      'animation: mia-nace var(--mia-burbuja-dur) ease-out var(--mia-nace-espera, 0s) backwards;',
      'animation: mia-colapsa var(--mia-colapso-dur) linear var(--mia-colapso-espera, 0s) forwards;',
      'animation: mia-anillo var(--mia-colapso-dur) ease-out var(--mia-colapso-espera, 0s) both;',
      'animation: mia-nace var(--mia-entrada-dur) ease-out backwards;',
      'animation: mia-encoge var(--mia-salida-dur) cubic-bezier(0.45, 0, 0.25, 1) forwards;',
    ])
    // Las esperas internas solo toman de las variables de arriba.
    expect(css).toMatch(/\.mia-capa\[data-mia-primera\] \{ --mia-nace-espera: var\(--mia-burbuja-espera\); \}/)
    expect(css).toMatch(/\.mia-capa\[data-mia-tras-ventana\] \{ --mia-colapso-espera: var\(--mia-salida-dur\); \}/)
    // `Mia.jsx` las lee para cerrar cada fase, y sus valores de respaldo son los mismos.
    const jsx = leer('src/components/Mia.jsx')
    for (const [n, k] of [['burbuja-espera', 'ESPERA'], ['burbuja-dur', 'NACER'], ['colapso-dur', 'COLAPSO'], ['salida-dur', 'SALIDA']]) {
      expect(jsx, n).toMatch(new RegExp(`segundosDe\\([^)]*'--mia-${n}', ${k}_POR_DEFECTO_S\\)`))
    }
    expect(Number(jsx.match(/const ESPERA_POR_DEFECTO_S = ([\d.]+)/)?.[1])).toBe(TIEMPOS.espera)
    expect(Number(jsx.match(/const NACER_POR_DEFECTO_S = ([\d.]+)/)?.[1])).toBe(TIEMPOS.burbuja)
    expect(Number(jsx.match(/const COLAPSO_POR_DEFECTO_S = ([\d.]+)/)?.[1])).toBe(TIEMPOS.colapso)
  })
  it('una sola entrada para todos los tamaños, desde el centro de la burbuja', () => {
    expect(css).toMatch(/transform-origin: var\(--mia-ox, 100%\) var\(--mia-oy, 100%\);\s*animation: mia-nace var\(--mia-entrada-dur\) ease-out backwards;/)
    // Ni el vertical ni el acostado la cambian: fuera las del A-2/A-3.
    expect(css).not.toMatch(/animation-name:/)
    expect(css).not.toMatch(/mia-(?:aparece|desaparece|sube|baja|entra|sale)\b/)
  })
  it('M-1 ter · arranca despacio (el 60 % del tiempo hasta la mitad del tamaño), se pasa (A-5: ~7 %) y vuelve: un solo rebote', () => {
    const nace = fotogramas('mia-nace')
    expect(nace).toMatch(/0% +\{ opacity: 0; transform: scale\(0\.02\); animation-timing-function: cubic-bezier\(0\.5, 0, /)
    expect(nace).toMatch(/60% +\{ transform: scale\(0\.5\);/)
    expect(nace).toMatch(/82% +\{ transform: scale\(var\(--mia-sobrepaso\)\);/)
    expect(nace).toMatch(/100% \{ opacity: 1; transform: none; \}/)
    // Un solo pico: las escalas suben (0,02 → 0,5 → sobrepaso) y la única por encima de 1 es él.
    expect(nace.match(/scale\((?:var\([^)]+\)|[^)]+)\)/g)).toEqual(['scale(0.02)', 'scale(0.5)', 'scale(var(--mia-sobrepaso))'])
    expect(TIEMPOS.sobrepaso).toBeGreaterThanOrEqual(1.06)
    expect(TIEMPOS.sobrepaso).toBeLessThanOrEqual(1.08)
    // El primer tramo sale de parado (y1 = 0): sin el tirón inicial.
    expect(nace).toMatch(/cubic-bezier\(0\.5, 0, 0\.8, 0\.41\)/)
  })
  it('A-6 · O-3 · al cerrarse llega hasta la burbuja: su caja exacta, sus esquinas, opaca hasta el 85 % y la burbuja aparece al llegar', () => {
    const encoge = fotogramas('mia-encoge')
    // Sale de su tamaño, opaca hasta el 85 %, y acaba en la caja de la burbuja: desplazada al
    // centro de la burbuja y escalada a su lado en cada eje, con el radio de la burbuja (26 %).
    expect(encoge).toMatch(/0% +\{ opacity: 1; transform: none; \}/)
    expect(encoge).toMatch(/85% +\{ opacity: 1; \}/)
    expect(encoge).toMatch(/100% \{ opacity: 0; transform: translate\(var\(--mia-fin-x, 0px\), var\(--mia-fin-y, 0px\)\) scale\(var\(--mia-fin-sx, [\d.]+\), var\(--mia-fin-sy, [\d.]+\)\); border-radius: 26%; \}/)
    // Ningún fundido antes del 85 %: el único fotograma con opacidad menor que 1 es el final.
    expect(encoge.match(/opacity: (?!1;)[\d.]+/g)).toEqual(['opacity: 0'])
    // Sin rebote: una sola escala, la final, y ninguna por encima de 1.
    expect(encoge.match(/scale\(/g)).toHaveLength(1)
    // El radio de la burbuja es el 26 % de su lado: el de la ventana al llegar es el mismo.
    expect(css).toMatch(/--mia-radio: calc\(var\(--mia-tam\) \* 0\.26\);/)
    // La burbuja aparece cuando la ventana llega: escondida hasta el 84 % de la salida y entera
    // al 85 %, debajo de la ventana aún opaca, que se apaga encima (nunca se ve a través de las dos).
    const llega = fotogramas('mia-llega')
    expect(llega).toMatch(/0%, 84% +\{ opacity: 0; \}/)
    expect(llega).toMatch(/85%, 100% \{ opacity: 1; \}/)
    expect(css).toMatch(/\.mia-capa\[data-mia-estado="presente"\]\[data-mia-cerrando\] \.mia-burbuja \{ animation: mia-llega var\(--mia-salida-dur\) linear both; \}/)
    expect(css).toMatch(/\.mia-capa\[data-mia-estado="colapsando"\]\[data-mia-tras-ventana\] \.mia-burbuja \{\s*animation: mia-llega var\(--mia-salida-dur\) linear both, mia-colapsa var\(--mia-colapso-dur\) linear var\(--mia-colapso-espera, 0s\) forwards;\s*\}/)
    // Sin la transición de la burbuja (0,16 s), que la haría aparecer antes.
    expect(css).toMatch(/\.mia-capa\[data-mia-estado="presente"\]\[data-mia-cerrando\] \.mia-burbuja,\n\.mia-capa\[data-mia-estado="colapsando"\]\[data-mia-tras-ventana\] \.mia-burbuja \{ transition: none; pointer-events: none; \}/)
    // `Mia.jsx` mide la caja de la burbuja al empezar la salida y marca la capa mientras sale.
    const jsx = leer('src/components/Mia.jsx')
    for (const n of ['fin-x', 'fin-y', 'fin-sx', 'fin-sy']) expect(jsx, n).toMatch(new RegExp(`v\\.style\\.setProperty\\('--mia-${n}', `))
    expect(jsx).toMatch(/'--mia-fin-sx', \(b\.width \/ ancho\)/)
    expect(jsx).toMatch(/'--mia-fin-sy', \(b\.height \/ alto\)/)
    expect(jsx).toMatch(/data-mia-cerrando=\{cerrando && !foto\.abierta \? '' : undefined\}/)
    // Mientras sale, la caja se vuelve a medir en cada cuadro (el teclado se va a la vez).
    expect(jsx).toMatch(/if \(!cerrando\) return undefined\n {4}let cuadro = 0\n {4}const paso = \(\) => \{\n {6}if \(ventana\.current && capa\.current\) medirHaciaBurbuja\(ventana\.current, capa\.current\)\n {6}cuadro = requestAnimationFrame\(paso\)/)
    // Y la X de la burbuja no asoma por el borde de la ventana mientras sale.
    expect(css).toMatch(/\.mia-capa\[data-mia-cerrando\] \.mia-quitar \{ visibility: hidden; \}/)
  })
  it('`Mia.jsx` pone el centro de la burbuja en `--mia-ox`/`--mia-oy` al abrir y al salir', () => {
    const jsx = leer('src/components/Mia.jsx')
    expect(jsx).toMatch(/v\.style\.setProperty\('--mia-ox', /)
    expect(jsx).toMatch(/v\.style\.setProperty\('--mia-oy', /)
    // SOP-1 · y al volver de un capítulo o del video (`enPie`): la ventana se montó de nuevo.
    expect(jsx).toMatch(/\}, \[foto\.abierta, cerrando, pie, sitio, enPie\]\)/)
  })
  it('con movimiento reducido, solo un fundido corto', () => {
    const reducido = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'))
    expect(reducido).toMatch(/\.mia-capa \.mia-ventana \{ animation: mia-funde 0\.15s ease-out backwards; \}/)
    expect(reducido).toMatch(/\.mia-capa \.mia-ventana\[data-mia-saliendo\] \{ animation: mia-desfunde 0\.15s ease-in forwards; \}/)
    // A-6 · O-3 · la burbuja aparece con un fundido igual al cerrarse la ventana (`:not(html)` gana a la base).
    expect(reducido).toMatch(/\.mia-capa\[data-mia-estado="presente"\]\[data-mia-cerrando\] \.mia-burbuja:not\(html\) \{ animation: mia-funde 0\.15s ease-out backwards; \}/)
    expect(reducido).toMatch(/\.mia-capa\[data-mia-estado="colapsando"\]\[data-mia-tras-ventana\] \.mia-burbuja:not\(html\) \{ animation: mia-funde 0\.15s ease-out backwards, mia-desfunde /)
    for (const k of ['mia-funde', 'mia-desfunde']) expect(css, k).toMatch(new RegExp(`@keyframes ${k} \\{ from \\{ opacity: [01]; \\} to \\{ opacity: [01]; \\} \\}`))
  })
  it('M-1 bis · crece como una sola pieza ya pintada: entrada en pausa hasta que el contenido pintó', () => {
    // La pausa gana también a la regla de movimiento reducido (especificidad, no orden).
    expect(css).toMatch(/\.mia-capa \.mia-ventana\[data-mia-preparando\] \{ animation-play-state: paused; \}/)
    // Ningún hijo de la ventana tiene animación propia de entrada (solo los puntitos, infinitos).
    expect(css).not.toMatch(/mia-aro-llega/)
    const dentro = css.slice(css.indexOf('/* La cabecera: Mia en su aro'), css.indexOf('@media (prefers-reduced-motion: reduce)'))
    expect(dentro.match(/animation: [^;]+;/g)).toEqual(['animation: mia-punto 1.1s ease-in-out infinite;'])
    const jsx = leer('src/components/Mia.jsx')
    // La cabecera se decodifica al cargar el trozo, y la marca se pone en el mismo render que abre.
    // ANI-1 · D-4 · con movimiento reducido, la que se prepara (y se pinta) es la quieta.
    expect(jsx).toMatch(/img\.src = leerReducido\(\) \? RUTAS_MIA\.quieta : imgCabecera/)
    expect(jsx).toMatch(/img\.decode \? img\.decode\(\)/)
    expect(jsx).toMatch(/src=\{fuente\(claveC, imgCabecera, saludoCab\)\}[^>]*decoding="sync"/)
    expect(jsx).toMatch(/setPreparando\(foto\.abierta\)/)
    expect(jsx).toMatch(/data-mia-preparando=\{foto\.abierta && preparando \? '' : undefined\}/)
    expect(jsx).toMatch(/const PREPARAR_MAX_MS = 250/)
  })
})

describe('Ajuste A-5 · el ciclo de vida de la burbuja', () => {
  const css = readFileSync(join(RAIZ, 'src/styles/mia.css'), 'utf8')
  const jsx = leer('src/components/Mia.jsx')
  const reducido = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'))
  const fotogramas = (k) => css.match(new RegExp(`@keyframes ${k} \\{([\\s\\S]*?)\\n\\}`))?.[1] ?? ''

  it('N-4 · montaje único: la ranura una vez en el marco, ninguna pantalla importa a Mia, y cambiar de pantalla no toca el ciclo', () => {
    expect(APP.match(/<MiaRanura key="mia" pantalla=\{screen\}/g) ?? []).toHaveLength(1)
    const pantallas = archivos('src/screens', (n) => /\.(jsx?|mjs)$/.test(n) && !/\.test\./.test(n))
    expect(pantallas.length).toBeGreaterThan(5)
    expect(pantallas.filter((f) => /['"](?:\.{1,2}\/)+(?:components\/)?Mia(?:Ranura)?(?:\.jsx)?['"]/.test(codigo(f)))).toEqual([])
    // Fuera la llegada por pantalla del M-1 ter: ni su memoria ni su marca.
    expect(jsx).not.toMatch(/llegoEn|llegando|alLlegar/)
    expect(css).not.toMatch(/data-mia-llegando/)
    // El ciclo no lee la pantalla: solo `enPie` (Sí y sin capítulo encima) y la ventana.
    const ciclo = jsx.slice(jsx.indexOf('const [ciclo, setCiclo]'), jsx.indexOf('const presente = '))
    expect(ciclo).not.toMatch(/pantalla/)
  })

  it('N-2 · un solo nacimiento, el mismo siempre que aparece; la espera, solo la primera vez al abrir la app', () => {
    expect(jsx.match(/fase: 'naciendo'/g)).toHaveLength(1)
    expect(jsx).toMatch(/const nacer = \(primera\) => \(\{ fase: 'naciendo', primera \}\)/)
    expect(jsx).toMatch(/foto\.abierta \? PRESENTE : nacer\(esperaInicial && !yaNacio\)/)
    expect(jsx).toMatch(/if \(enPie\) setCiclo\(foto\.abierta \? PRESENTE : nacer\(false\)\)/)
    expect(jsx).toMatch(/data-mia-estado=\{ciclo\.fase\}/)
    // La espera de abrir la app: solo si el interruptor ya estaba en Sí al leerlo la primera vez.
    const ranura = leer('src/components/MiaRanura.jsx')
    expect(ranura).toMatch(/if \(siAlAbrir === null\) siAlAbrir = m\.miaVisible\.leer\(\)/)
    expect(ranura).toMatch(/esperaInicial=\{siAlAbrir === true\}/)
    // Una sola regla de nacimiento en el CSS; mientras, ni se toca ni enseña su X.
    expect(css).toMatch(/\.mia-capa\[data-mia-estado="naciendo"\] \.mia-burbuja \{\s*animation: mia-nace [^;]+;\s*pointer-events: none;/)
    expect(css).toMatch(/\.mia-capa\[data-mia-estado="naciendo"\] \.mia-quitar,\s*\.mia-capa\[data-mia-estado="colapsando"\] \.mia-quitar \{ visibility: hidden; \}/)
    expect(reducido).toMatch(/\.mia-capa\[data-mia-estado="naciendo"\] \.mia-burbuja:not\(html\) \{ animation: mia-funde 0\.15s ease-out var\(--mia-nace-espera, 0s\) backwards; \}/)
    // «¿Te ayudo?» no sale antes de que haya nacido.
    expect(jsx).toMatch(/if \(canal\.leer\(\)\.etiquetaVista \|\| !enPie \|\| !presente\) return undefined/)
  })

  it('N-3 · con la ventana abierta («Pregúntale a Mia») la burbuja no nace: está', () => {
    expect(jsx).toMatch(/if \(enPie && foto\.abierta && ciclo\.fase !== 'presente'\) setCiclo\(PRESENTE\)/)
    expect(leer('src/screens/ComoSeJuega.jsx')).toMatch(/mostrarMia\('como'\); abrirVentanaMia\('como-se-juega'\)/)
  })

  it('N-5 · entrar a jugar pasa por `antesDeJugar` (la mesa, la partida PvP —también volver a una viva— y las dos puertas de la guiada)', () => {
    expect(APP).toMatch(/import \{ antesDeJugar \} from '\.\/lib\/miaJugar'/)
    expect(APP).toMatch(/const entrarAMesa = \(\) => antesDeJugar\(\(\) => \{/)
    expect(APP).toMatch(/onPartida=\{\(mesa\) => antesDeJugar\(\(\) => \{ if \(esMesa\(mesa\)\) setSala\(mesa\); setScreen\('partida-pvp'\) \}\)\}/)
    expect(APP).toMatch(/if \(mesa\.estado === 'activa'\) \{\s*antesDeJugar\(\(\) => \{ setSala\(mesa\); refrescarSaldo\?\.\(\); setScreen\('partida-pvp'\) \}\)/)
    expect(APP.match(/onGuiada=\{\(\) => antesDeJugar\(\(\) => setScreen\('ruta'\)\)\}/g)).toHaveLength(2)
    // Todo cambio a la partida PvP o a la ruta va DENTRO de `antesDeJugar` (en su misma línea),
    // y la mesa contra las IAS solo entra por `entrarAMesa`. (Escribir la pantalla con otra
    // forma —una variable, un ternario— haría fallar la primera cuenta: se revisa a mano.)
    const todas = APP.match(/'(?:partida-pvp|ruta)'/g).length
    const dentro = APP.match(/antesDeJugar\(\(\) => [^\n]*setScreen\('(?:partida-pvp|ruta)'\)/g).length
    expect(APP.match(/setScreen\('(?:partida-pvp|ruta)'\)/g)).toHaveLength(dentro)
    // Las demás menciones no cambian de pantalla: las que la leen (`screen === '…'`) y la
    // pantalla inicial de desarrollo con `?pvp=` (`return 'partida-pvp'`, solo con el bypass).
    expect(todas - dentro).toBe(APP.match(/screen === '(?:partida-pvp|ruta)'|return 'partida-pvp'/g).length)
    expect(APP.match(/setScreen\('table'\)/g)).toHaveLength(1)
    // Mia se apunta por la ranura (no importa el puente) y colapsa solo si está a la vista.
    expect(leer('src/components/MiaRanura.jsx')).toMatch(/registrarJugar=\{registrarJugar\}/)
    expect(jsx).toMatch(/if \(cicloVivo\.current\.fase !== 'presente'\) return 0/)
  })

  it('N-5 · `antesDeJugar`: espera al colapso, con tope; sin Mia o si falla, entra en el acto', () => {
    vi.useFakeTimers()
    try {
      const seguir = vi.fn()
      antesDeJugar(seguir)
      expect(seguir).toHaveBeenCalledTimes(1)
      const quitar = registrarJugar(() => 450)
      antesDeJugar(seguir)
      vi.advanceTimersByTime(449)
      expect(seguir).toHaveBeenCalledTimes(1)
      vi.advanceTimersByTime(1)
      expect(seguir).toHaveBeenCalledTimes(2)
      quitar()
      registrarJugar(() => 60000)
      antesDeJugar(seguir)
      vi.advanceTimersByTime(JUGAR_MAX_MS)
      expect(seguir).toHaveBeenCalledTimes(3)
      expect(JUGAR_MAX_MS).toBeLessThanOrEqual(1500)
      registrarJugar(() => { throw new Error('trozo roto') })
      antesDeJugar(seguir)
      expect(seguir).toHaveBeenCalledTimes(4)
      registrarJugar(() => 0)
      antesDeJugar(seguir)
      expect(seguir).toHaveBeenCalledTimes(5)
    } finally {
      registrarJugar(null)
      vi.useRealTimers()
    }
  })

  it('N-6 · el colapso: se encoge con un leve aplastamiento y deja un anillo fino; tras la ventana si estaba abierta; la lanzada no colapsa', () => {
    const colapsa = fotogramas('mia-colapsa')
    const aplasta = colapsa.match(/scale\((1\.\d+), (0\.\d+)\)/)
    expect(aplasta, 'el aplastamiento').not.toBeNull()
    expect(Number(aplasta[1])).toBeLessThanOrEqual(1.1)
    expect(Number(aplasta[2])).toBeGreaterThanOrEqual(0.85)
    expect(colapsa).toMatch(/100% \{ opacity: 0; transform: scale\(0\.02\); \}/)
    const anillo = fotogramas('mia-anillo')
    expect(anillo).toMatch(/0%, 60% \{ opacity: 0;/)
    expect(anillo).toMatch(/100% +\{ opacity: 0; transform: scale\(1\.\d+\); \}/)
    expect(css).toMatch(/\.mia-capa\[data-mia-estado="colapsando"\]::after \{[^}]*border: 1\.5px solid/)
    expect(reducido).toMatch(/\.mia-capa\[data-mia-estado="colapsando"\] \.mia-burbuja:not\(html\) \{ animation: mia-desfunde 0\.15s/)
    expect(reducido).toMatch(/\.mia-capa\[data-mia-estado="colapsando"\]:not\(html\)::after \{ display: none; \}/)
    // Colapsa solo la que estaba a la vista; la lanzada y el capítulo la quitan sin colapso.
    expect(jsx).toMatch(/else if \(oculta \|\| lanzada \|\| ciclo\.fase !== 'presente'\) setCiclo\(AUSENTE\)/)
    expect(jsx).toMatch(/else setCiclo\(\{ fase: 'colapsando', trasVentana: foto\.abierta \|\| cerrando \}\)/)
    expect(jsx).toMatch(/useEffect\(\(\) => \{ if \(ciclo\.fase === 'colapsando' && ciclo\.trasVentana\) canal\.cerrar\(\) \}, \[ciclo\]\)/)
    expect(jsx).toMatch(/setLanzada\(true\)\s*\n\s*setTimeout\(\(\) => canal\.ocultar\('lanzar'\), SALIDA_MS\)/)
    expect(css).toMatch(/\.mia-capa\[data-mia-lanzada\] \{\s*opacity: 0;\s*transition: transform 0\.28s/)
  })
})

describe('Ajuste A-4 · M-2 · el teclado estable, como en un chat', () => {
  const jsx = leer('src/components/Mia.jsx')
  const css = readFileSync(join(RAIZ, 'src/styles/mia.css'), 'utf8')
  it('(a) el botón de enviar no se lleva el foco, tampoco apagado (`aria-disabled`, no `disabled`)', () => {
    const boton = jsx.slice(jsx.indexOf('className="mia-enviar"'), jsx.indexOf('</button>', jsx.indexOf('className="mia-enviar"')))
    expect(boton).toMatch(/onPointerDown=\{\(e\) => e\.preventDefault\(\)\}/)
    expect(boton).toMatch(/aria-disabled=\{!borrador\.trim\(\) \|\| foto\.escribiendo\}/)
    expect(boton).not.toMatch(/\sdisabled=/)
    expect(css).toMatch(/\.mia-enviar\[aria-disabled="true"\] \{/)
    expect(css).not.toMatch(/\.mia-enviar:disabled/)
  })
  it('(b) en el teléfono vertical el alto no lleva transición; solo con la barrita (`data-mia-suave`)', () => {
    const vertical = css.slice(css.indexOf('@media (max-width: 599.98px) and (orientation: portrait)'), css.indexOf('@media (orientation: landscape) and (max-height: 599.98px)'))
    const transiciones = vertical.match(/transition: [^;]+;/g)
    expect(transiciones).toEqual(['transition: transform 0.18s ease;', 'transition: none;', 'transition: height 0.22s ease, transform 0.18s ease;'])
    expect(vertical).toMatch(/\.mia-ventana\[data-mia-suave\] \{ transition: height 0\.22s ease/)
    expect(jsx).toMatch(/const SUAVE_MS = 300/)
  })
  it('(c) la conversación queda anclada abajo cuando cambia de alto; (d) el foco vuelve con la app', () => {
    expect(jsx).toMatch(/new ResizeObserver\(\(\) => \{ if \(alFinal\) c\.scrollTop = c\.scrollHeight \}\)/)
    expect(jsx).toMatch(/document\.addEventListener\('visibilitychange', alCambiar\)/)
  })
})

describe('Ajuste A-3 · L-5 · el teclado: la vista se encoge, `visualViewport` de respaldo', () => {
  it('`index.html` pide `interactive-widget=resizes-content` en la meta del viewport', () => {
    const html = readFileSync(join(RAIZ, 'index.html'), 'utf8')
    const meta = html.match(/<meta name="viewport" content="([^"]+)"/)?.[1]
    expect(meta).toMatch(/^width=device-width, initial-scale=1\.0, interactive-widget=resizes-content$/)
  })
  it('`Mia.jsx` vuelve a medir el teclado al enfocar y al soltar el campo', () => {
    const jsx = leer('src/components/Mia.jsx')
    expect(jsx).toMatch(/const REVISAR_TECLADO_MS = \[150, 350, 700\]/)
    expect(jsx).toMatch(/onFocus=\{\(\) => \{[^}]*revisarTeclado\.current\?\.\(\)/)
    expect(jsx).toMatch(/onBlur=\{\(\) => revisarTeclado\.current\?\.\(\)\}/)
  })
})

describe('ASI-1 §4.2 · fuera el mando de la lámina', () => {
  it('ningún archivo de `src/` nombra `dev/miaMando`', () => {
    const fuentes = archivos('src', (n) => /\.(jsx?|mjs)$/.test(n)).filter((f) => !/miaMando\.js$/.test(f))
    expect(fuentes.filter((f) => /miaMando/.test(readFileSync(join(RAIZ, f), 'utf8')))).toEqual([])
  })
  it('`Mia.jsx` pone como respuesta la función `mia` del servidor', () => {
    expect(leer('src/components/Mia.jsx')).toMatch(/canal\.ponerResponder\(crearResponderMia\(supabase\)\)/)
  })
})

describe('SOP-1 · el bloque de soporte y el video', () => {
  const jsx = leer('src/components/Mia.jsx')
  const css = readFileSync(join(RAIZ, 'src/styles/mia.css'), 'utf8')
  it('el envío es el de verdad, puesto ANTES del mando (que en desarrollo lo sustituye)', () => {
    const envio = jsx.indexOf('canal.ponerSoporte(crearEnviarTicket(supabase))')
    expect(envio).toBeGreaterThan(-1)
    expect(jsx.indexOf('canal.mandoSop()')).toBeGreaterThan(envio)
  })
  it('los cinco textos salen del diccionario y el bloque solo va bajo una respuesta con `soporte`', async () => {
    const { TEXTOS_MIA_ES } = await import('../src/config/textos.mia.es.js')
    const claves = Object.keys(TEXTOS_MIA_ES).filter((k) => k.startsWith('mia.sop.'))
    expect(claves.sort()).toEqual(['mia.sop.boton', 'mia.sop.enviando', 'mia.sop.error', 'mia.sop.listo', 'mia.sop.privacidad'])
    for (const k of claves) {
      expect(jsx, k).toContain(`t('${k}'`)
      expect(jsx, k).not.toContain(TEXTOS_MIA_ES[k])
    }
    expect(jsx).toMatch(/\{m\.soporte && \(\s*<div className="mia-sop"/)
  })
  it('O1 · todo estado que se esconde guarda su hueco: en el bloque nada sale del flujo ni se anima', () => {
    const bloqueSop = css.slice(css.indexOf('.mia-sop {'), css.indexOf('/* Los tres puntitos'))
    expect(bloqueSop).toMatch(/\.mia-sop\[data-mia-soporte="listo"\] \.mia-sop-priv,\n\.mia-sop\[data-mia-soporte="error"\] \.mia-sop-priv \{ visibility: hidden; \}/)
    expect(bloqueSop).not.toMatch(/display: none|position: absolute|animation|transition/)
  })
  it('(a) Mia lee `ocupado` del video por su cuenta y lo suma a `oculta`; `App` no cambia', () => {
    expect(jsx).toMatch(/const conVideoAbierto = useVideo\(\)\?\.ocupado \?\? false\s+const oculta = ocultaApp \|\| conVideoAbierto/)
    // La ventana que estaba abierta vuelve como al abrirla: en pausa hasta que pintó, y al final.
    expect(jsx).toMatch(/if \(enPie\) setPreparando\(foto\.abierta\)/)
    expect(jsx).toMatch(/\[foto\.mensajes\.length, foto\.escribiendo, foto\.abierta, foto\.tamano, enPie\]/)
    expect(APP).toContain('oculta={capitulo !== null || llegadaAbierta}')
  })
  it('la ventana media: el ancla no se suelta con el desplazamiento de la barrita', () => {
    expect(jsx).toMatch(/const alDesplazar = \(\) => \{\s*if \(ventana\.current && 'miaSuave' in ventana\.current\.dataset\) return/)
  })
})

describe('ANI-1 · D-7 · las animaciones de Mia viven en `public/mia/`', () => {
  it('los tres archivos están, con los nombres de los materiales', async () => {
    const { RUTAS_MIA } = await import('../src/lib/miaAnim.js')
    const { existsSync } = await import('node:fs')
    for (const r of Object.values(RUTAS_MIA)) expect(existsSync(join(RAIZ, 'public', r)), r).toBe(true)
  })
})

describe('ANI-1 · A-1 · D-6 · el saludo cortado queda fuera (`Mia.jsx` usa `lib/miaAnim`)', () => {
  const jsx = leer('src/components/Mia.jsx')
  it('lo decodificado entra solo si se pidió en el corte vigente, y cortar sube el corte', () => {
    expect(jsx).toMatch(/const pedido = corte\.current/)
    expect(jsx).toMatch(/setEstado\(\(e\) => saludoListo\(e, pedido, \{ url, n \}\)\)/)
    expect(jsx).toMatch(/const cortar = useCallback\(\(\) => setEstado\(cortarSaludo\), \[\]\)/)
    expect(jsx).not.toMatch(/setSaludo\(\{ url, n \}\)/)
  })
})
