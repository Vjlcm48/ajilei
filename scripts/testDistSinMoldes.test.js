// ── ECO-1b · La guardia sobre `dist/`: ningún saldo falso llega a producción ──
// Rector: AJILEI_ECO-1_Fase1b_v1.0.md §2.4 y §3.5 (K-11 de la Fase 0).
//
// La billetera falsa (`src/dev/billeteraFalsa.js`), el molde `?apu=`
// (`src/dev/siembraAPU.js`) y los estados `?sal=` (`src/dev/salasFixtures.js`)
// se apagan con `import.meta.env.DEV`, que es `false` bajo `vite build`: el
// minificador se lleva sus archivos enteros. Hasta la 1b eso se comprobaba con
// un `grep` a mano (SAL-B1 §9.3); esta prueba lo hace en cada corrida.
//
// ── POR QUÉ COMPILA EN UN PROCESO HIJO ──────────────────────────────────────
// Vitest pone `NODE_ENV=test`, y Vite decide el modo de producción mirando
// `NODE_ENV`: compilar desde aquí dentro podría dar un build con `DEV` a
// `true`, que es justo lo que se quiere descartar (la trampa NODE_ENV de
// ARN-3a). El hijo compila con `NODE_ENV=production` y además con
// `VITE_AUTH_BYPASS=1`: el peor caso, el de un despiste que suba un `.env`
// de desarrollo. Compila a una carpeta temporal: `dist/` no se toca.
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import process from 'node:process'
import { RAIZ } from './arnes/fuente.mjs'

// Las huellas que NO pueden aparecer. Cada una es una cadena que sólo existe
// dentro de un archivo de `src/dev/` detrás de su puerta.
const PROHIBIDAS = [
  // la billetera falsa (`MARCA_BILLETERA_FALSA`)
  'ajilei:billetera-falsa',
  // ECO-1c · el banco imitado del bypass (`MARCA_BANCO_IMITADO`): el contrato
  // SQL de la 1c en JS, que sirve las mesas sin servidor en desarrollo
  'ajilei:banco-imitado',
  // la tabla de moldes de `siembraAPU`
  'allinHumano',
  // VOZ-3 · D13 · el molde de C3 (`?apu=allin-espejo`): nunca a producción
  'allin-espejo',
  // ECO-1c · el mando `?apu=bolsillo:<n>` (el literal de su expresión regular;
  // fuera de `src/dev/` «bolsillo» sólo vive en comentarios, que no llegan)
  'bolsillo:',
  // ECO-1d · los mandos nuevos del banco imitado: sembrar la racha (lo que
  // `constancia_admin` hace en el SQL Editor) y forzar un `limite`. P-5: no
  // hay mando de URL para la racha; éstos sólo los alcanza el arnés.
  'constanciaAdmin',
  'forzarLimite',
  // ECO-1g · los mandos del video de recompensa (`?apu=video:<ms>`,
  // `?apu=video:sin`, `?apu=video:cierra`). La huella es el LITERAL de su
  // expresión regular en `siembraAPU.videoSembradoAPU`, no `video:` a secas:
  // esa cadena la pueden traer las tablas de etiquetas de `react-dom`. Si
  // aparece, un video se podría acortar en producción. Y los dos mandos del
  // banco imitado que sólo alcanza el arnés.
  '|sin|cierra',
  'sembrarVideosCobrados',
  'envejecerBoleto',
  // RNK-1 1e · el mando `?suma` (`src/dev/siembraSuma.js`), que pone el
  // contador de SumaMente a una entrada del video. Su huella es el rótulo del
  // aviso de consola, que sólo vive detrás de la puerta.
  'molde-suma',
  // MES-PvP 2 · el árbitro imitado (`MARCA_PARTIDA_IMITADA`) y una escena del mando `?pvp=`
  'ajilei:partida-imitada',
  'sorteo-empate-2',
  // los estados de `?sal=`
  'opciones-fuera-alcance',
  'espera-fantasma',
  // ECO-1e · A-1 · el Postgres del corredor de guiones (`scripts/guiones.mjs`)
  // es una dependencia de DESARROLLO: 25 MB de WASM que nadie importa en `src/`.
  // Estas tres no son de `src/dev/`: son el nombre del paquete y el de su clase.
  '@electric-sql',
  'pglite',
  'PGlite',
  // ARN-4 B2 y B3b · el nombre de `PERFIL_DEV` (`useAuth.js`) y el primer jugador
  // de las tablas del banco imitado: ninguno de los dos llega a producción.
  'DevLocal',
  'Bachaquero_VE',
  // MES-PvP 5a · A3 · las marcas del arranque (`?medir=arranque`, `src/dev/medirArranque.js`)
  // y su panel: herramienta fija, solo de desarrollo.
  'ajilei.medir',
  'arranque:',
  'reclamo-enviado',
  // MES-PvP 7b · A2 · la puerta `?ritmo=rapido` de `salasApi.crearSala` (5b) se retiró: la
  // fila Ritmo de Armar mesa la sustituye y `p_ritmo` va ya de verdad (en OBLIGATORIAS).
  'ritmo=rapido',
  // TUT-1 tanda 1 · el mando `?tut=` de la lámina se retiró (`src/dev/laminaTut.js`,
  // `LaminaTut.jsx` y `montarLaminaTut.js`, con sus tres enganches): su marca, el id de su
  // raíz y sus funciones no vuelven a producción nunca.
  'TUT-1 · lámina',
  'tut-lamina',
  'montarLaminaTut',
  'relojQuietoTut',
  'mesaTut',
  // TUT-1 tanda 4 · «Aprendemos», el título de la oferta en la lámina: ya no existe en el
  // repo y se queda prohibido para que no vuelva (estaba en la lista de abajo).
  'Aprendemos',
  // TUT-1 tanda 6 · 6-b · la caja del registro de los capítulos (`VITE_TUT_DIAG`, del STOP-T de
  // la tanda 5 al de la 6) salió del código: su id no vuelve a producción.
  'tut-diag',
  // NOC-1 · Fase 1-L · el mando `?noc=` de la lámina (`src/dev/montarLaminaNoc.jsx`, su
  // enganche de `main.jsx` y la siembra de la victoria de `useSesion`). SE BORRA EN LA TANDA
  // con el mando; las huellas se quedan prohibidas para que no vuelva.
  'ajilei:lamina-noc',
  'vic-noche',
  'mesa-noche',
  // ANU-1 · la bandera con que el arnés apaga la pausa de anuncio y el literal de la expresión
  // regular de `?anu=cada:N` (`src/dev/pausaAnuncioDev.js`): en producción nadie se quita el
  // anuncio ni cambia su cadencia.
  '__arnesSinPausaIA',
  'cada:(',
  // LLE-1 · el mando `?lle=` (`src/dev/llegadaDev.js`), por el nombre de una escena, y la
  // sala que imita (`salasFixtures.simulacionLle`): en producción nadie fuerza La llegada.
  'dia2hoy',
  'lle-sala',
  // SOP-1 · el mando `?sop=` (`miaCanal.mandoSop`), por la respuesta de Mia de su escena normal:
  // en producción nadie siembra una conversación ni simula el envío del ticket.
  'Primero recibes dos cartas y llegan tres más',
  // NOC-2 · el mando `?noc2=` del lobby (`src/dev/nocheImitada.js`, `MARCA_NOCHE_IMITADA`, que
  // llevan todas sus escenas): en producción nadie fija la Noche ni abre la hoja por la URL.
  'ajilei:noche-imitada',
]

// TUT-1 tanda 1 · las otras seis marcas que la lámina buscó en `dist/`: las de la capa, la
// oferta y sus textos. NO son para siempre: la tanda que monte cada pieza saca su marca de
// aquí en el mismo commit (la capa y `unico`, la tanda 2; la oferta, la 3; el capítulo 5, la
// 4). Una que llegue antes es un montaje sin ficha.
// TUT-1 tanda 2 · salen `tut-capa` y `data-tut-unico`: la partida guiada monta la capa (su
// trozo, `screens/Guiada.jsx`), y entran en las que SÍ tienen que estar, abajo.
// TUT-1 tanda 3 · salen las de la oferta (`ofg-tarjeta`, `tut.oferta`): el lobby la monta
// (su trozo, `components/PuertaGuiada.jsx`). «Aprendemos» era su título de la lámina y ya no
// existe en el repo; se queda prohibida para que no vuelva. Queda el capítulo 5 (tanda 4).
// TUT-1 tanda 4 · sale `tut.cap5`: «Aprender por tema» monta sus capítulos (el trozo del
// tutorial, `guia/Capitulo.jsx`). «Aprendemos» pasa a las de siempre, arriba. La lista
// queda vacía de marcas del tutorial.
const PROHIBIDAS_HASTA_MONTAR = []

// Y las que SÍ tienen que estar: la lectura de verdad y, desde ECO-1c, las
// funciones de mesa de verdad (la falsa no puede ser la única que llega).
// ECO-1d · y la constancia de verdad.
// ECO-1g · y el video de verdad: el contador, el boleto y su cobro.
// RNK-1 1e · y la ruta del video de SumaMente.
const OBLIGATORIAS = [
  'mi_billetera', 'sentarse_ia', 'informar_pila', 'recoger_mesa_ia', 'marcar_ingreso',
  'mi_video', 'pedir_boleto', 'cobrar_boleto',
  // RNK-1 1e · y el video de SumaMente de verdad (el mp4 de `public/`, no el
  // WebM de prueba del arnés).
  'sumamente_promo_es.mp4',
  // MES-PvP 7b · A2 · `crearSala` manda siempre el ritmo y la entrada.
  'p_ritmo', 'p_entrada',
  // TUT-1 tanda 2 · la capa de la partida guiada, montada (salen de «hasta montar»).
  'tut-capa', 'data-tut-unico',
  // TUT-1 tanda 3 · la oferta montada, y el premio de la guiada de verdad (las dos funciones).
  'ofg-tarjeta', 'tut.oferta', 'premio_guiada_estado', 'cobrar_guiada',
  // TUT-1 tanda 5 · los capítulos de la app (7 a 10) montados: un rótulo de la Pista C, la
  // escalera del 10 y el ancla del código de Salas.
  'tut.cap7.p1', 'tut.escalera.1.a', 'data-ancla="codigo"',
  // TUT-1 tanda 6 · la ruta de la primera vez montada: la intro, el puente y su encadenado.
  'tut.ruta.intro.titulo', 'tut.ruta.puente.titulo', 'ruta-empecemos',
]

let carpeta = null
let textos = []

function archivos(dir) {
  return readdirSync(dir).flatMap((n) => {
    const ruta = join(dir, n)
    return statSync(ruta).isDirectory() ? archivos(ruta) : [ruta]
  })
}

beforeAll(() => {
  carpeta = mkdtempSync(join(tmpdir(), 'ajilei-dist-'))
  const salida = join(carpeta, 'dist')
  execFileSync(process.execPath, [
    join(RAIZ, 'node_modules', 'vite', 'bin', 'vite.js'),
    'build', '--outDir', salida, '--emptyOutDir', '--logLevel', 'error',
  ], {
    cwd: RAIZ,
    env: { ...process.env, NODE_ENV: 'production', VITE_AUTH_BYPASS: '1' },
    stdio: 'pipe',
  })
  textos = archivos(salida)
    .filter((r) => /\.(js|html|css)$/.test(r))
    .map((r) => ({ ruta: r, texto: readFileSync(r, 'utf8') }))
}, 180000)

afterAll(() => {
  // La carpeta es nuestra y no enlaza nada: se borra entera.
  if (carpeta) rmSync(carpeta, { recursive: true, force: true })
})

describe('ECO-1b · la guardia sobre dist/', () => {
  it('el build de producción tiene código que mirar', () => {
    expect(textos.some((a) => a.ruta.endsWith('.js'))).toBe(true)
  })

  for (const huella of PROHIBIDAS) {
    it(`no aparece «${huella}»`, () => {
      const donde = textos.filter((a) => a.texto.includes(huella)).map((a) => a.ruta)
      expect(donde).toEqual([])
    })
  }

  for (const huella of PROHIBIDAS_HASTA_MONTAR) {
    it(`no aparece «${huella}» (TUT-1: hasta que una tanda la monte)`, () => {
      const donde = textos.filter((a) => a.texto.includes(huella)).map((a) => a.ruta)
      expect(donde).toEqual([])
    })
  }

  for (const huella of OBLIGATORIAS) {
    it(`aparece «${huella}» (la lectura real)`, () => {
      expect(textos.some((a) => a.texto.includes(huella))).toBe(true)
    })
  }
})
