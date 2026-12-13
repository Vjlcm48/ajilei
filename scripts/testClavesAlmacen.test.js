// ── ARN-3e · el almacenamiento del navegador, censado (INV-12) ──────────────
// Doctrina: nada se guarda en el navegador sin decirlo. Lo que es de la
// economía nace en Supabase (Tapetes_v1.0 §5: «una billetera `localStorage` es
// falsificable con F12»), y lo que es de una partida no persiste
// (Victory_Celebration_v1.0, «Sin persistencia, deliberado»). Lo que SÍ se
// guarda son comodidades del dedo, con la convención `ajilei.<cosa>`.
//
// Tres cosas salen rojas:
//   · una clave `ajilei.*` en el código que no esté en CLAVES;
//   · un archivo que toque `localStorage`/`sessionStorage` y no esté en
//     ACCESORES (todo acceso pasa por los módulos que ya lo hacen);
//   · una entrada de CLAVES que ya no aparezca en el código (la lista no envejece).
// Los comentarios no cuentan. Censo de ARN-3e (2026-10-03): 12 claves; IOS-1c añade `ajilei.saldoVisto`; RNK-1 1e, `ajilei.sumamente`.
// CFG-1 1e retira `ajilei.consultas` (el contador de Mano actual vive en el servidor, INV-75) y
// añade `ajilei.partidaRapida` (local) y `ajilei.consultaConfirmada` (sesión): 17 claves, 14 accesores.
// TIE-1 1a añade `ajilei.tapete.tono` (la copia del tono en uso) y deja `ajilei.tapetes.comprados`
// como LEGADO: lo comprado vive en el servidor (INV-76) y la clave sólo se nombra para borrarla: 18 claves.
// MES-PvP 5a añade `ajilei.medir` (sesión), el mando `?medir=arranque`, solo de desarrollo: 19 claves.
// MED-1a T2 añade `ajilei.origen` (local), de dónde vino la cuenta, hasta el Bautizo: 20 claves, 16 accesores.
// TUT-1 tanda 1 añade `ajilei.guia` (local), las marcas del tutorial en el aparato: 21 claves, 17 accesores.
// TIE-1b 1b-i añade `ajilei.reverso` y `ajilei.reverso.tono` (local), la copia del reverso en uso,
// molde de las del tapete (manda el servidor, INV-76): 23 claves, 18 accesores.
// TIE-1b 1b-ii añade `ajilei.avatar` y `ajilei.avatar.tono` (local), la copia del avatar en uso,
// con el mismo molde: 25 claves, 19 accesores.
// ASI-1 Ajuste L-2 (lámina, sin commit) añade `ajilei.mia` (local), el interruptor de Mia:
// 26 claves, 20 accesores.
// LLE-1 añade `ajilei.llegada` (local), la marca que el Bautizo deja para La llegada: 27
// claves, 21 accesores.
// Fuera de alcance: la sesión de Supabase (`sb-…-auth-token`), que la escribe
// la biblioteca y no el código de `src/`.
import { describe, it, expect } from 'vitest'
import { archivos, codigo, lineaDe } from './arnes/fuente.mjs'

const CLAVES = [
  { clave: 'ajilei.sound', almacen: 'local', fuente: 'Menu_Utilidades_v1.1 · SoundContext.jsx' },
  { clave: 'ajilei.idioma', almacen: 'local', fuente: 'IDI-0 (LOB1_Fase1) · textos.js' },
  { clave: 'ajilei.nivel', almacen: 'local', fuente: 'APU-1_Reglas_v1.0 · LOB1_Fase0:302 · hoy solo LEGADO: retarCore la absorbe y la borra' },
  { clave: 'ajilei.retoConfig', almacen: 'local', fuente: 'APU-1 Fase 1e · retarCore.js' },
  { clave: 'ajilei.tapete', almacen: 'local', fuente: 'Tapetes_v1.0:52-53 · LOB1_Fase0:302 · TIE-1 1a: copia del tapete en uso; manda el servidor' },
  { clave: 'ajilei.tapete.tono', almacen: 'local', fuente: 'TIE-1 Fase 1a · Tienda_v1.2 §13.6 · useTapetes.js · copia del tono en uso; manda el servidor (INV-77)' },
  { clave: 'ajilei.reverso', almacen: 'local', fuente: 'TIE-1b Fase 1b-i §2 · useReversos.js · copia del reverso en uso; manda el servidor (INV-76)' },
  { clave: 'ajilei.reverso.tono', almacen: 'local', fuente: 'TIE-1b Fase 1b-i §2 · useReversos.js · copia del tono del reverso en uso; manda el servidor (INV-76)' },
  { clave: 'ajilei.avatar', almacen: 'local', fuente: 'TIE-1b Fase 1b-ii §3.1 · useAvatares.js · copia del avatar en uso (la barra lo pinta antes del servidor); manda el servidor (INV-76)' },
  { clave: 'ajilei.avatar.tono', almacen: 'local', fuente: 'TIE-1b Fase 1b-ii §3.1 · useAvatares.js · copia de la piel del avatar en uso; manda el servidor (INV-76)' },
  { clave: 'ajilei.tapetes.comprados', almacen: 'local', fuente: 'Tapetes_v1.0:52-53 · hoy solo LEGADO: TIE-1 1a la borra al arrancar y no la lee (INV-76)' },
  { clave: 'ajilei.fraseVictoria', almacen: 'local', fuente: 'LOB1_Fase0:302 · frasesVictoria.js' },
  { clave: 'ajilei.melodiaCelebracion', almacen: 'local', fuente: 'LOB1_Fase0:302 · melodiasCelebracion.js' },
  { clave: 'ajilei.salaPendiente', almacen: 'local', fuente: 'SALA Fase 1 · SAL-B1 A3 · salaPendiente.js' },
  { clave: 'ajilei.salaConfig', almacen: 'local', fuente: 'SAL (APU-1_Fase0) · salas.js' },
  { clave: 'ajilei.recargaPorChunk', almacen: 'session', fuente: 'ARN-3d (D11) · main.jsx' },
  { clave: 'ajilei.dispositivo', almacen: 'local', fuente: 'ECO-1 Fase 1c (P-4) · dispositivo.js' },
  { clave: 'ajilei.saldoVisto', almacen: 'local', fuente: 'IOS-1 Fase 1c (S2) · saldoRecordado.js · solo para la vista, nadie juzga con ella' },
  { clave: 'ajilei.sumamente', almacen: 'local', fuente: 'RNK-1 Fase 1e · Rankings_v1.2 §6.7.1 · sumaContador.js · el contador del video de SumaMente, en el aparato' },
  { clave: 'ajilei.saldoOculto', almacen: 'local', fuente: 'CFG-1 Fase 1a · Configuracion_v1.1 §6 · saldoOculto.js · el ojito de la píldora del lobby, en el aparato' },
  { clave: 'ajilei.partidaRapida', almacen: 'local', fuente: 'CFG-1 Fase 1e · Menu_Utilidades_v1.6 §2 · partidaRapida.js · el ritmo de la mesa contra las IAS, en el aparato (INV-70)' },
  { clave: 'ajilei.medir', almacen: 'session', fuente: 'MES-PvP Sub5a §A3 · medirArranque.js · el mando `?medir=arranque` sobrevive al inicio de sesión; solo de desarrollo, no llega a dist/' },
  { clave: 'ajilei.consultaConfirmada', almacen: 'session', fuente: 'CFG-1 Fase 1e · Menu_Utilidades_v1.6 §3 · consultaConfirmada.js · el primer cobro de Mano actual ya se confirmó en esta sesión' },
  { clave: 'ajilei.origen', almacen: 'local', fuente: 'MED-1a T2 §2 · origen.js · de dónde vino, primer toque y 30 días; se borra tras el Bautizo (INV-87)' },
  { clave: 'ajilei.guia', almacen: 'local', fuente: 'TUT-1 T1 §1.4 y T3 §2.1 · Tutorial_v1.5 §1.2, §1.6 y §2.1 · guia.js · ofrecida, pendientePago, las señales y los capítulos vistos, en el aparato (la guiada hecha vive en el servidor)' },
  { clave: 'ajilei.mia', almacen: 'local', fuente: 'ASI-1 Fase1L Ajuste L-2 §3.3 · miaVisible.js · el interruptor Sí/No de Mia, en el aparato (la única verdad; se borra con «Eliminar cuenta»)' },
  { clave: 'ajilei.llegada', almacen: 'local', fuente: 'LLE-1 Tanda §1 (D-3) · llegada.js · { uid, origen }: la escribe el Bautizo antes de crear el perfil y se borra al salir de La llegada (INV-99)' },
]

// Los únicos módulos que tocan el almacenamiento del navegador.
const ACCESORES = [
  'src/config/memoriaChips.js',    // ajilei.retoConfig (y su legado ajilei.nivel), ajilei.salaConfig
  'src/config/salaPendiente.js',   // ajilei.salaPendiente
  'src/config/sinRepetir.js',      // ajilei.fraseVictoria, ajilei.melodiaCelebracion
  'src/context/SoundContext.jsx',  // ajilei.sound
  'src/hooks/useIdioma.js',        // ajilei.idioma
  'src/hooks/useTapetes.js',       // ajilei.tapete, ajilei.tapete.tono, y el legado ajilei.tapetes.comprados (sólo lo borra)
  'src/hooks/useReversos.js',      // ajilei.reverso, ajilei.reverso.tono (TIE-1b 1b-i)
  'src/hooks/useAvatares.js',      // ajilei.avatar, ajilei.avatar.tono (TIE-1b 1b-ii)
  'src/main.jsx',                  // ajilei.recargaPorChunk (sessionStorage)
  'src/lib/dispositivo.js',        // ajilei.dispositivo (ECO-1c, P-4)
  'src/lib/saldoRecordado.js',     // ajilei.saldoVisto (IOS-1c, S2)
  'src/lib/sumaContador.js',       // ajilei.sumamente (RNK-1 1e)
  'src/lib/saldoOculto.js',        // ajilei.saldoOculto (CFG-1 1a)
  'src/lib/partidaRapida.js',      // ajilei.partidaRapida (CFG-1 1e)
  'src/lib/consultaConfirmada.js', // ajilei.consultaConfirmada (CFG-1 1e, sessionStorage)
  'src/dev/medirArranque.js',      // ajilei.medir (MES-PvP 5a, sessionStorage, solo de desarrollo)
  'src/lib/origen.js',             // ajilei.origen (MED-1a T2)
  'src/lib/guia.js',               // ajilei.guia (TUT-1 tanda 1)
  'src/lib/miaVisible.js',         // ajilei.mia (ASI-1 Ajuste L-2)
  'src/lib/llegada.js',            // ajilei.llegada (LLE-1)
  'src/lib/limpiarAparato.js',     // CFG-1 1c: borra TODAS las ajilei.* y vacía sessionStorage al eliminar la cuenta (no escribe ninguna)
]

const fuentes = archivos('src', (n) => /\.(jsx?)$/.test(n) && !/\.test\.jsx?$/.test(n))
const textos = Object.fromEntries(fuentes.map((a) => [a, codigo(a)]))

describe('ARN-3e · el almacenamiento del navegador, censado', () => {
  it('ninguna clave `ajilei.*` fuera del censo', () => {
    const intrusas = []
    for (const [archivo, t] of Object.entries(textos)) {
      for (const m of t.matchAll(/(['"`])(ajilei\.[A-Za-z0-9_.-]+)\1/g)) {
        if (!CLAVES.some((c) => c.clave === m[2])) intrusas.push({ archivo, linea: lineaDe(t, m.index), clave: m[2] })
      }
    }
    expect(intrusas, 'una clave nueva entra en CLAVES con su fuente documental, o no entra').toEqual([])
  })

  it('solo los accesores censados tocan localStorage o sessionStorage', () => {
    const fuera = Object.entries(textos)
      .filter(([archivo, t]) => /\b(localStorage|sessionStorage)\b/.test(t) && !ACCESORES.includes(archivo))
      .map(([archivo, t]) => ({ archivo, linea: lineaDe(t, t.search(/\b(localStorage|sessionStorage)\b/)) }))
    expect(fuera, 'el acceso pasa por un accesor existente, o el archivo entra en ACCESORES con su porqué').toEqual([])
  })

  it('cada clave del censo sigue en el código', () => {
    const todo = Object.values(textos).join('\n')
    for (const c of CLAVES) expect(todo.includes(`'${c.clave}'`), c.clave).toBe(true)
  })

  it('cada accesor del censo sigue tocando el almacenamiento', () => {
    for (const a of ACCESORES) expect(/\b(localStorage|sessionStorage)\b/.test(textos[a] ?? ''), a).toBe(true)
  })

  it('la única clave de sesión vive donde dice el censo', () => {
    const conSesion = Object.entries(textos).filter(([, t]) => /\bsessionStorage\b/.test(t)).map(([a]) => a)
    // CFG-1 1c · `limpiarAparato` nombra `sessionStorage` sólo para vaciarlo
    // al eliminar la cuenta: no escribe ninguna clave.
    // CFG-1 1e · `consultaConfirmada` guarda una sola clave de sesión.
    // MES-PvP 5a · `medirArranque`, la del mando de desarrollo `?medir=arranque`.
    expect(conSesion).toEqual(['src/dev/medirArranque.js', 'src/lib/consultaConfirmada.js', 'src/lib/limpiarAparato.js', 'src/main.jsx'])
  })
})
