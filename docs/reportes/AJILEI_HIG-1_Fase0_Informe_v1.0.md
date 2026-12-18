# AJILEI · HIG-1 · Fase 0 · Informe v1.0 — Higiene del repo

- **Base:** `main = d576c61`, árbol limpio al empezar.
- **Modo:** solo lectura. **No se ha borrado, movido ni editado nada.** La única escritura es este informe, que no va en ningún commit.
- **Tiempo real:** unos 20 min de los 30 del tope, de 15:39 a 15:59 del 2026-12-18.
- **Lectores:** tres Explore en paralelo (andamios, scripts/ y docs/). El cruce de recursos lo hice yo. Las conclusiones de cada lector que pesan en el veredicto las comprobé después contra el árbol; se detallan en el §7.
- **Pruebas:** no se corrió eslint, vitest ni el arnés, porque esta Fase 0 no cambia código.
- **Aforo:** el plan no cortó la sesión antes del STOP.

---

## 0. Resumen

| Riesgo | Archivos | Bytes | ≈ |
|---|---|---|---|
| **Seguro** | 3 | 21 098 | 20,6 KiB |
| **Confirmar con Victor** | 147 | 14 397 659 | 13,73 MiB |
| **Total recuperable** (seguro + confirmar) | 150 | **14 418 757** | **13,75 MiB** |

El repo rastrea 1 714 archivos y 74,8 MiB. Lo recuperable es el 18 % de ese peso.

- **Seguro** son tres restos sin ninguna referencia en código: dos de la plantilla de arranque y un guion vestigial.
- **Casi todo el peso está en «confirmar»:** son láminas selladas y evidencias de campañas cerradas que ningún código ni vara lee.

**Lo más pesado del repo no es candidato.** Por orden de peso:
- Los 40 PNG maestros de la baraja: 24,3 MiB. Los conserva una decisión de CAR-1, ver §1.3.
- `maestras/portada`: 3,8 MiB. Lo compara la vara `diagPUE cap`.
- `scripts/oro`: 3,6 MiB. Es el oro de los tests de nivel.

> **Aviso de alcance.** Retirar archivos del árbol no adelgaza el historial de git: el clon sigue pesando lo mismo. Lo que se gana es un árbol de trabajo más limpio, que OneDrive sincroniza, y que nadie confunda un andamio con algo vivo. Reescribir el historial queda fuera de esta campaña y nadie lo ha pedido.

---

## 1. Inventario

### 1.1 Por tipo (`git ls-files`, bytes en disco)

| Tipo | Archivos | KiB |
|---|---|---|
| png | 126 | 37 596 |
| md | 334 | 9 176 |
| webp | 196 | 4 014 |
| txt | 10 | 3 670 |
| js | 349 | 3 184 |
| mp3 | 18 | 3 166 |
| mjs | 88 | 2 894 |
| html | 7 | 1 941 |
| sql | 87 | 1 781 |
| jpg | 11 | 1 770 |
| ogg | 7 | 1 619 |
| json | 24 | 1 090 |
| css | 63 | 1 066 |
| mp4 | 2 | 1 064 |
| jsx | 99 | 1 047 |
| avif | 12 | 571 |
| ttf | 1 | 363 |
| svg | 261 | 246 |
| py | 6 | 157 |
| resto (csv, webm, ts, config…) | 13 | ≈ 130 |
| **Total** | **1 714** | **≈ 76 600 (74,8 MiB)** |

### 1.2 Por carpeta (las más pesadas)

| Carpeta | Archivos | KiB | Nota |
|---|---|---|---|
| src/assets | 98 | 26 708 | 24 866 son los 40 PNG maestros de la baraja |
| docs/reportes | 244 | 6 521 | |
| public/sounds | 25 | 4 785 | |
| maestras/portada | 4 | 3 940 | |
| scripts/oro | 9 | 3 666 | |
| laminas/voz2 | 4 | 3 392 | |
| laminas/ajf1 | 4 | 3 120 | |
| docs (raíz) | 89 | 2 673 | |
| scripts (raíz) | 65 | 2 423 | |
| public/avatares | 144 | 2 250 | |
| raíz: PUE_* | 4 | 1 999 | |
| laminas/idx1 | 1 | 1 837 | |
| capturas-idn1/evidencia | 76 | 1 632 | |
| supabase/migrations | 36 | 1 081 | |
| src/styles | 62 | 1 066 | |
| public/sumamente | 2 | 1 064 | |

### 1.3 Protegidos

He contrastado la lista con `docs/AJILEI_Protegidos_v1.0.md`. Está en la v1.9 y tiene siete archivos. A ellos se suman los cuatro del cerrojo que nombra `.claude/hooks/protegidos.json`.

**Ningún candidato de este informe es protegido.** Hay una consecuencia indirecta:
- `src/engine/pozos.js` cita `AJILEI_APU-1_Reglas_v1.1.md`.
- `src/engine/aiPlayer.js` cita `AJILEI_Modos_y_Asistencia_v1.0.md`.
- `src/styles/gameTable.css` cita `Menu_Utilidades v1.1–1.3` y `Victory_Celebration_v1.0`.

Retirar cualquiera de esos documentos dejaría una cita rota dentro de un protegido, y esa cita no se puede corregir sin abrirlo. Por eso los cinco documentos citados van a **no tocar**, aunque hayan quedado superados.

---

## 2. Recursos: imágenes, sonidos y fuentes de `public/` y `src/`

Crucé los 543 archivos de medios de `public/` y `src/` contra un corpus formado por:
- `src/`, separando la app de `src/dev/` y los tests;
- `index.html`, `public/manifest.webmanifest`, `public/_headers` y `vite.config.js`;
- los CSS, `scripts/` y `supabase/`.

Primero busqué el nombre con extensión y después la raíz sin ella.

### 2.1 Carpetas dinámicas: cargadas por nombre armado, no se proponen

| Carpeta | Archivos | Patrón que las carga |
|---|---|---|
| `public/avatares/` | 144 | `` `/avatares/${id}_${tono}_${px}.webp` `` en `src/lib/avatarUrl.js:22`; el `srcset` sale de `:26` |
| `public/banderas/3x2/` | 244 | `` `${BASE_URL}banderas/3x2/${pais}.svg` `` en `src/components/Bandera.jsx:25` |
| `public/emoji/` | 24 (12 avif + 12 svg) | `` `/emoji/${codepointDe(frase)}.${ext}` `` en `src/config/reacciones.js:64`; lo usa `Reacciones.jsx:60,308-309` |
| `public/sounds/celebracion-*-01.{mp3,ogg}` | 14 | `` [`/sounds/${nombre}.mp3`, `/sounds/${nombre}.ogg`] `` en `src/config/melodiasCelebracion.js:49`; los nombres están en `:20-26` |
| `src/assets/cards/webp/` | 40 | `import.meta.glob('../assets/cards/webp/*.webp')` en `src/lib/carasBaraja.js:5` |
| Avatares animados | — | Storage, en `avatarUrl.js:20`. En local, `import.meta.glob` sobre `scripts/avatares/salida-storage/animados/*.webp` (`src/dev/animadosLocales.js:7`). Esa carpeta **no está rastreada** (`.gitignore:167`) |
| Tapetes | — | No tienen carpeta de imágenes: son CSS por `data-tapete` en `body` (`styles/tapetes.css`, a través de `useTapeteEnMesa`) |

### 2.2 Recursos con referencia literal viva: no son candidatos

- **Sonidos de la mesa:** `src/hooks/useSounds.js:24-…`.
- **Iconos del manifiesto** (`public/icons/*`): `manifest.webmanifest`, `index.html`.
- **Portada:** `heptacoin.webp`, 1,0 MiB, importado en `Portada.jsx:26`, y `portada/*.webp`.
- **SumaMente:** `sumamente_512.png` y `_64.webp` en `src/lib/sumaIconos.js:8-9`, y `public/sumamente/*.mp4`.
- **Mia:** `mia/*.webp`.
- **SVG:** el isotipo y el heptacoin.
- **og-image vigente:** `og-image-v2.jpg`, en `index.html:65,75`.
- **Los 40 PNG maestros de `src/assets/cards/`** (24,3 MiB): no los importa la app, pero los lee `scripts/gen-cards.mjs:47,55,96`. Su cabecera, en `:4-8`, fija que «se quedan donde están, en el repo y bajo git». Es la decisión de CAR-1 (opción A). → **no tocar**.

### 2.3 Candidatos

| Ruta | Bytes | Último commit | Referencias | Riesgo |
|---|---|---|---|---|
| `src/assets/hero.png` | 13 057 | 819e276 2026-06-12 | **0** en código. Solo cuatro informes, que lo llaman resto de la plantilla de Vite (`IDX-1_Fase1b:115`, `Diseno_Landscape:139`) | **seguro** |
| `public/icons.svg` | 5 031 | 819e276 2026-06-12 | **0** en código. Solo un comentario de `public/_headers:12` que lo enumera. `LOB1_Fase0:339-342` ya lo declaró huérfano (sprite de iconos sociales de la plantilla) | **seguro** (la línea del comentario de `_headers` quedaría desfasada) |
| `public/og-image.jpg` | 109 974 | 3b8c55e 2026-09-03 | **0** usos. `index.html:53` dice que «se conserva en `public/` una campaña» para las tarjetas cacheadas; `_headers:23` cubre `/og-image*` | **confirmar con Victor**. Lleva tres meses y muchas campañas; si se retira, habría que actualizar el comentario de `index.html:52-55` |

---

## 3. Andamios

### 3.1 `src/dev/`: no tocar (22 archivos, 369 945 B)

Los 22 tienen un consumidor vivo. Se cargan de dos formas:
- con imports de `App.jsx` (`:14,31,54,72,126`), cortados dentro por `import.meta.env.DEV`;
- con `import()` tras la puerta `DEV && VITE_AUTH_BYPASS`: `PartidaPvP.jsx:43,270` y `NocheFranja.jsx:40-41`.

Además los usan el arnés (`arnes/nucleo.mjs`, `cfg`, `noc`, `rnk`, `suma`, `tie`, `eco`, `lle`, `diagSAL.mjs:1223`) y unos 15 tests. `testDistSinMoldes.test.js` y `testEntradaLigera.test.js` vigilan que nada de esto llegue a `dist/`. Ninguno está huérfano.

### 3.2 Mandos `?x=` sin vara que los use: confirmar con Victor (código, no archivos)

Cada uno son unas pocas líneas. Puede que Victor los use a mano en 5173. No suman peso de archivo, así que no entran en el total.

| Mando | Dónde se lee | Uso encontrado |
|---|---|---|
| `?medir=arranque` | `src/dev/medirArranque.js:31` (con `PanelArranque`) | Solo guardas negativas: `testDistSinMoldes.test.js:74`, `testClavesAlmacen.test.js:18,56,124` |
| `?suma` | `src/dev/siembraSuma.js:25,31` | Solo la guarda `testDistSinMoldes.test.js:54`. `suma/suma.mjs` entra por `goto(base)` |
| `?sop=` | `src/lib/miaCanal.js:192` (`mandoSop`) | Solo la guarda `testDistSinMoldes.test.js:111`. `sop/sop.mjs` usa `?apu=saldo:…,video:…` |
| `&zona=` (con `?noc2=hoja`) | `src/dev/billeteraFalsa.js:220` | 0 |
| `&melodia=` | `src/dev/siembraCEL.js:100,114` | 0 |
| `&momento=`, `&msjms=`, `&saldo=`, `&descyo=` (bajo `?pvp`) | `src/dev/partidaImitada.js:1040,1044,1050,1061` | 0 |
| `&corte=0` (bajo `?pvp`) | `partidaImitada.js:1039` | Solo un comentario de `pvp/varasLM.mjs:12`, que dice que «ya no» hace falta |

Los demás mandos de desarrollo los usa al menos un guion enganchado al arnés:
- de `?pvp` y sus sub-mandos: `&n`, `&asiento`, `&nombres`, `&ver`, `&msj`, `&abierta`, `&premium`, `&lento`, `&ritmo`, `&desc`, `&tarde`, `&retira`, `&noc`, `&revs`;
- `?lobby`, `?noc2`, `?cfg`, `?tie`, `?guia`, `?lle`, `?anu`, `?sal`, `?apu`, `?cel` y `&frase`.

`?sala=` y `utm_*` son de producción.

### 3.3 `montarLamina*`

Ya no existe ningún archivo ni función con ese nombre: `montarLaminaNoc.jsx` y `montarLaminaTut.js` se retiraron en NOC-1 y TUT-1. Solo quedan sus marcas en la guarda negativa `scripts/testDistSinMoldes.test.js:83-87,96`. → **no tocar**: es una guarda viva.

### 3.4 `salida-storage/`

- No existe en la raíz.
- La real es `scripts/avatares/salida-storage/`: no está rastreada y la ignora `.gitignore:167`.
- La escribe `exportar.mjs:292` y la leen `src/dev/animadosLocales.js:7`, `cap/capMesa.mjs:290` y `testAvatares.test.js:426`.

**No es candidata.**

### 3.5 Láminas, maestras, evidencias y la raíz

| Ruta | Archivos | Bytes | Último commit | Referencias ejecutables | Riesgo |
|---|---|---|---|---|---|
| `maestras/portada/` (mesah, mesav, mesapc, cap.json) | 4 | 4 034 252 | b5d997a 2026-11-20 | La compara `diagPUE.mjs:2317-2320` (modo `cap`) y la sella en `:2333,2347`. La leen `gen-portada-assets.mjs:81,109`, `cap/capMesa.mjs:67-69` y `dis1/gen_dispositivos.py:706,762` | **no tocar** |
| `maestras/dis1/` | 4 | 9 627 | 0691dcd 2026-09-30 | La leen `diagPUE.mjs:145,1727` y `dis1/geometria_dis.mjs:29-30` | **no tocar** |
| `laminas/mon1/`, `laminas/mon2/` (pipeline Blender del heptacoin) | 5 | 123 083 | 27784d3 / 3ea2e27 2026-09-03 | 0. `.gitignore:84-88` los declara «la fuente de verdad del asset publicado» | **no tocar** |
| `capturas-dsk/evidencia/` niv1_avanzado, nivB0_base, nivCAL_bandas | 3 | 187 010 | 92774ee / 9910c3b / e65377d | Los lee `scripts/bancoNiveles.mjs:315,325,1776,2459,2602` (`npm run banco:verificar`) | **no tocar** |
| `laminas/voz2/` | 4 | 3 473 147 | 67175f7 2026-10-01 | 0. Solo el comentario `scripts/voz2/voz2Mesa.mjs:6`, que la cita como molde | **confirmar** |
| `laminas/ajf1/` | 4 | 3 194 354 | aabaeed 2026-10-01 | 0. Su `capturar.mjs` no lo llama nadie | **confirmar** |
| `PUE_lamina_v1.7.html` + `PUE_mesah_demo.jpg`, `PUE_mesav_demo.jpg`, `PUE_mesapc_demo.png` | 4 | 2 046 463 | 3ea2e27 2026-09-03 | 0. Los comentarios de `Portada.jsx:30`, `portada.css:2,248` y `diagPUE.mjs:969` llaman a la lámina «contrato visual sellado». `gen-portada-assets.mjs:17-19` dice que las demos «se quedan donde están» (DOC-1b) | **confirmar** (inclinación: no tocar) |
| `laminas/idx1/AJILEI_IDX1_lamina_v1.2.html` | 1 | 1 880 895 | 0b6ae1e 2026-09-25 | 0. Los comentarios de `gen-idx.mjs:3` e `idx/idxCore.mjs:3` la llaman «lámina sellada» | **confirmar** |
| `capturas-idn1/evidencia/` | 76 | 1 671 503 | 4bfd593 2026-08-20 | 0. `verifyIDN1.mjs` ya no existe. `.gitignore:38-50` manda conservarla: el «antes» no se regenera | **confirmar** (inclinación: no tocar) |
| `laminas/bie1/` | 4 | 337 121 | 422f83b 2026-10-01 | 0 | **confirmar** |
| `capturas-dsk/evidencia/` mobile_base, niv2_pro, u3mob_base_l3, u3mob_base_p4 | 4 | 189 445 | df5270f / 92774ee 2026-08-14/15 | 0. Solo el comentario `bancoNiveles.mjs:99`. `.gitignore:31-33` dice que la evidencia sostiene el «byte-idéntico» de 8da6a89 | **confirmar** |

---

## 4. `scripts/` que nadie nombra

**De los 164 archivos rastreados, 145 están vivos.** Llegan a ellos por estas vías:
- **60 `*.test.js`**, por `npm test` (`node scripts/arnes/vitest.mjs run scripts/ src/`, con el `include` por defecto de vitest).
- **9 `scripts/oro/*.txt`** (3 753 807 B): son instantáneas `toMatchFileSnapshot` de `testNivel1.test.js:317,448` y `testNivel2.test.js:471`.
- **76 más**, por alguna de estas vías:
  - `package.json`;
  - `arnes/orquestaCore.mjs:72,118-119`;
  - los imports de `diagDSK.mjs:349-425` y de `diagPUE.mjs:57,2410`;
  - los imports entre guiones;
  - `page.evaluate(import(...))`;
  - datos que lee un guion vivo: `tab/ref/*`, `arnes/fixtures/sumamente_prueba.webm` y `apu1_bandas*.json`.

Los otros 19 no los alcanza ningún punto de entrada:

| Ruta | Bytes | Último commit | Referencias | Riesgo |
|---|---|---|---|---|
| `scripts/process_rey_cards.py` | 3 010 | 819e276 2026-06-12 | **0** en código. Procesa `rey_*.jpg` y no queda ninguno. `IDX-1_Fase0:55` lo llama «vestigio… ninguna ruta lo usa» | **seguro** |
| `scripts/fetchEmoji.mjs` | 3 417 | 8da6a89 2026-08-14 | Comentario `src/config/reacciones.js:63` («los baja desde aquí mismo»). AGE-1 tiene su permiso `--check` | **confirmar** (re-descarga y verifica los glifos de `public/emoji/`) |
| `scripts/audioCEL.mjs` | 10 449 | 2aa28fc 2026-08-24 | Comentario `.gitignore:77-79`. `AJILEI_Fuentes_Audio_Celebracion_v1.0.md:59` lo da como receta reproducible | **confirmar** |
| `scripts/dis1/contrato_lamina.mjs` | 2 851 | 0691dcd 2026-09-30 | Escribe `maestras/dis1/contrato.json`, que lee `diagPUE.mjs:1727`. Lo cita el comentario `diagPUE.mjs:1715` y `maestras/dis1/LEEME.md` | **confirmar** |
| `gen-cards`, `gen-portada-assets`, `gen-idx`, `gen-reverso-mesa`, `gen-icons`, `gen-paises` (`.mjs`) | 53 013 | 2026-08-26 … 11-04 | Generadores que se vuelven a ejecutar, prescritos por `Sistema_Diseno_v1.2.md:325-369,481`, `AJILEI_Icono_v1.0.md:31,89` e INV-73. Las cabeceras «GENERADO por» de `src/config/paises.js:1` y otras apuntan a ellos | **no tocar** |
| `scripts/idx/idxNavegador.mjs`, `idxPagina.mjs`, `pagina.html` | 20 436 | 0e44393 2026-09-25 | Dependencias de los generadores: los importan `gen-cards:41`, `gen-idx:34` y `gen-portada-assets:56` | **no tocar** |
| `scripts/fonts/RobotoCondensed-wght.ttf` + `OFL.txt` | 376 009 | 03cd060 2026-09-25 | Es la letra que `idxNavegador.mjs:25` sirve a los generadores. La OFL tiene que viajar con la fuente | **no tocar** |
| `scripts/dis1/gen_dispositivos.py`, `geometria_dis.mjs` | 51 550 | 0691dcd 2026-09-30 | Procedimiento `--reencajar` / `--escribir` (`Sistema_Diseno_v1.2.md:566-580`); cabecera «GENERADO por» en `portada.css:561` | **no tocar** |
| `scripts/guia/buscarOrdenes.mjs` | 14 929 | a2dd147 2026-11-24 | Escribe los órdenes de `src/lib/guiaManos.js:5,68,70` (INV-02) | **no tocar** |
| `scripts/avatares/README.md` | 3 332 | c1ebb4f 2026-12-04 | Documenta `avatares/exportar.mjs`, que está vivo | **no tocar** |

---

## 5. `docs/`

### 5.1 Lo que lee el código o el arnés: no tocar

- `scripts/testProtegidos.test.js:17` lee `AJILEI_Protegidos_v1.0.md`.
- `scripts/testFuncionMia.test.js:694-695` lee `AJILEI_ASI-1_Corpus_v1.11.md`.
- `scripts/testInvariantes.test.js:23,75-76` lee `AJILEI_Invariantes_v1.0.md`. Además **exige que exista, en `docs/` o en `docs/reportes/`, cada `AJILEI_*.md` citado en sus tablas** (lo comprobé en `:74-76`). Eso blinda unos 50 informes y varias versiones viejas:
  - APU-1_Reglas v1.3, v1.4 y v1.7;
  - Tapetes v1.0 y v1.2;
  - Modos_y_Asistencia v1.1;
  - Identidad_A v1.1;
  - Victory_Celebration v1.0 y v1.2.

  Si se retira uno de ellos, la vara se pone roja, y con razón.

### 5.2 Corpus de Mia

En `docs/` solo queda una copia, `AJILEI_ASI-1_Corpus_v1.11.md` (d223173 2026-12-18), que es la vigente. Desde su línea 49 es **idéntica byte a byte** a `supabase/functions/mia/corpus.md`: lo comprobé con `tail -n +49 | cmp`. Las 48 primeras líneas son su cabecera.

### 5.3 Duplicados

- **Ninguno byte a byte** entre los 333 archivos: comprobado por blob en `git ls-files -s`.
- **Ningún nombre** repetido entre `docs/` y `docs/reportes/`.
- **El único informe en dos versiones** es `AJILEI_DIS-1_Fase1a_Vuelta2_Informe_v1.0.md` frente a la `v1.1`. Responden a dos fichas distintas, comparten menos de la mitad de las líneas y la v1.1 dice «el informe v1.0 se conserva tal cual». No es un duplicado.
- **Los informes de campaña son historia y ninguno está repetido.**

### 5.4 Familias normativas: cuál rige

| Familia | Rige | Atrás (candidatos) |
|---|---|---|
| APU-1_Reglas | v1.13 | v1.0–v1.12 (v1.3, v1.4 y v1.7 los exige testInvariantes; v1.1 la cita el protegido `pozos.js`) |
| ASI-1_Mia | v1.3 | v1.0, v1.1 |
| Configuracion | v1.5 | v1.0–v1.4 |
| ECO-1_Reglas | v1.4 | v1.0–v1.3 |
| Rankings | v1.6 | v1.0–v1.5 |
| Tienda | v1.9 | v1.0–v1.8 |
| Noche | v1.1 | v1.0 |
| Tutorial | v1.6 | v1.5 |
| Victory_Celebration | v1.0 de base + v1.2 como delta | v1.1 |
| Menu_Utilidades, Tapetes, Identidad_A, Modos_y_Asistencia | **cadenas delta**: rigen todas sus versiones | ninguna. Ojo: Menu v1.0 y v1.5 llevan «Sustituido» en la cabecera, pero la v1.7 se declara delta |
| Protegidos_v1.0 (v1.9 por dentro), Sistema_Diseno_v1.2 (v1.3 por dentro) | vigentes | — |

**La marca «Sustituido» no se ha puesto de forma uniforme.** La llevan:
- APU v1.12; Mia v1.1; Config v1.0, v1.1, v1.3 y v1.4; ECO v1.3;
- Menu v1.0 y v1.5; Noche v1.0; Rankings v1.0–v1.5;
- Tienda v1.2, v1.4, v1.6, v1.7 y v1.8; Tutorial v1.5; Victory v1.1.

No la llevan otras versiones igual de superadas: APU v1.0–v1.11, Config v1.2, ECO v1.0–v1.2, Tienda v1.0, v1.1, v1.3 y v1.5, y Mia v1.0. Queda anotado; no se arregla aquí.

### 5.5 Candidatos de `docs/`

Las sucesoras dicen, en general, que la versión anterior «se conserva como historia». Por eso **ningún documento normativo va a «seguro»**, aunque tenga cero referencias.

| Grupo | Documentos | Bytes | Riesgo |
|---|---|---|---|
| Sin ninguna referencia fuera de su familia | APU-1 v1.6 (8d8b2ff 11-06), v1.8 (1c08d4e 11-07); Tienda v1.4 (2571c42 11-14) | 148 408 | **confirmar** (0 referencias, comprobado con `git grep`) |
| Superados que solo citan informes | Tienda v1.1, v1.3, v1.5–v1.8; APU-1 v1.5, v1.9–v1.12; Config v1.0, v1.1, v1.2, v1.4; ECO-1 v1.1; Rankings v1.1, v1.2, v1.5; Victory v1.1; Mia v1.1; DIS-1 Vuelta2 v1.0 | ≈ 840 000 | **confirmar** |
| Citados por un normativo vigente o una migración | Config v1.3 (la citan Tienda v1.9 y Menu v1.7), ECO-1 v1.0, v1.2 y v1.3 (migraciones eco1*), Rankings v1.0, v1.3 y v1.4, Tienda v1.0 y v1.2, Noche v1.0 (d576c61, recién superada) | ≈ 260 000 | **confirmar** (inclinación: no tocar) |
| Citados en comentarios de código no protegido | APU-1 v1.0 y v1.2 (diagDSK, apu.css, rec.css…), Mia v1.0 (Mia.jsx), Tutorial v1.5 (la citan **29** archivos como documento rector) | ≈ 106 000 | **confirmar** (inclinación: no tocar) |
| Evidencia de informe | `docs/reportes/dis1-fase0/*.jpg` (7, afac299 2026-09-30); los nombran DIS-1 Fase0 y Fase2 | 113 627 | **confirmar** |
| Citado por un protegido | APU-1_Reglas v1.1 (`pozos.js`) | 27 970 | **no tocar** |

Las cifras de grupo marcadas con «≈» salen de las medidas por archivo del lector de docs.
- **Total exacto de «confirmar» en `docs/`:** 1 364 413 B en `.md` y 113 627 B en `.jpg`.
- **Peso de todo `docs/`:** 9 414 899 B.

---

## 6. Lista ordenada por riesgo y peso total

### Seguro — 21 098 B (20,6 KiB)

1. `src/assets/hero.png`: 13 057 B
2. `public/icons.svg`: 5 031 B (deja desfasado el comentario de `_headers:12`)
3. `scripts/process_rey_cards.py`: 3 010 B

### Confirmar con Victor — 14 397 659 B (13,73 MiB)

De más a menos peso:

| Candidato | Bytes | Inclinación |
|---|---|---|
| `laminas/voz2/` | 3 473 147 | |
| `laminas/ajf1/` | 3 194 354 | |
| `PUE_lamina_v1.7.html` + 3 demos (raíz) | 2 046 463 | no tocar (contrato sellado) |
| `laminas/idx1/` | 1 880 895 | |
| `capturas-idn1/evidencia/` | 1 671 503 | no tocar (`.gitignore` manda conservarla) |
| `docs/` normativos superados (39 `.md`) | 1 364 413 | por grupos, §5.5 |
| `laminas/bie1/` | 337 121 | |
| `capturas-dsk/evidencia/` sin lector (4) | 189 445 | |
| `docs/reportes/dis1-fase0/*.jpg` (7) | 113 627 | |
| `public/og-image.jpg` | 109 974 | retirar (lleva tres meses de margen); toca el comentario de `index.html` |
| `fetchEmoji.mjs`, `audioCEL.mjs`, `dis1/contrato_lamina.mjs` | 16 717 | no tocar (son recetas reproducibles) |

**Fuera del peso** van los mandos `?x=` sin vara del §3.2. Son líneas de código: `?medir`, `?suma`, `?sop`, `&zona`, `&melodia`, `&momento`, `&msjms`, `&saldo`, `&descyo` y `&corte`.

### No tocar

- **Protegidos:** los 7 y los 4 del cerrojo.
- **Los 40 PNG maestros de la baraja** (25 463 075 B): decisión de CAR-1.
- `src/dev/**` (369 945 B).
- Lo dinámico del §2.1.
- `maestras/portada` y `maestras/dis1`.
- `laminas/mon1` y `laminas/mon2`.
- Las 3 evidencias que lee `bancoNiveles`.
- `scripts/oro/**` (3 753 807 B).
- Los 60 tests.
- Los generadores con sus `idx/*` y `fonts/*`.
- `dis1/gen_dispositivos.py` y `dis1/geometria_dis.mjs`.
- `guia/buscarOrdenes.mjs` y `avatares/README.md`.
- **Lo que lee el arnés:** Protegidos, Invariantes, Corpus v1.11 y todo lo que exige testInvariantes.
- **Los normativos vigentes y las cadenas delta.**
- **Los cinco documentos que cita un protegido** (§1.3).
- **Todos los informes de campaña.**

### Total

**Seguro + confirmar = 14 418 757 B ≈ 13,75 MiB.** Solo «seguro» son 20,6 KiB.

---

## 7. Cómo se midió y qué comprobé de los lectores

- **Peso:** `stat -c %s` sobre cada ruta de `git ls-files`.
- **Último commit:** `git log -1 --format='%h %ad' --date=short -- <ruta>`.
- **Referencias de recursos:** `grep -F` por nombre con extensión y por raíz, en el corpus del §2. La app y el resto (arnés, `src/dev`, tests) se contaron por separado. Cada referencia única la miré a mano para distinguir uso real de comentario: así salieron `og-image.jpg` (`index.html:53`) e `icons.svg` (`_headers:12`).
- **Comprobaciones sobre los lectores:**
  - `process_rey_cards` tiene 0 referencias fuera de `docs/`.
  - Los tres `toMatchFileSnapshot` sobre `oro/` existen.
  - `contrato_lamina.mjs` solo lo nombran `diagPUE.mjs` y `LEEME.md`.
  - Las líneas de `.gitignore` sobre las evidencias y `mon1`/`mon2` dicen lo citado.
  - Ningún guion usa `?sop=`.
  - La regla de existencia está en `testInvariantes.test.js:74-76`.
  - APU v1.6, APU v1.8 y Tienda v1.4 tienen 0 referencias.
  - El `cmp` del corpus desde la línea 49 da igual.
  - Qué documentos citan los siete protegidos (§1.3).
- **El lector de docs** lanzó dos tareas de solo lectura en segundo plano y las paró él mismo. No escribió ningún archivo.

## 8. Fuera de alcance (anotado, no arreglado)

- **Marca «Sustituido» irregular** en las cabeceras normativas (§5.4). Menu_Utilidades v1.0 y v1.5 la llevan siendo parte de una cadena delta vigente: es engañosa.
- **`src/index.css` es andamiaje de la plantilla de Vite** (lo dicen `Lobby.jsx:129` y `LOB1_Fase0`). Pero lo importa `main.jsx:4` y acota `#root` (`useTapetes.js:56`), así que está vivo y no es candidato. Retirarlo sería una campaña de CSS, no de higiene.
- **Comentarios que nombran archivos ya inexistentes:** `verifyIDN1.mjs` (en `embellecimiento.css`) y carpetas de `laminas/` no rastreadas (eco1c, eco1d, cfg1a, ios1c, tie1a, tab1, lm1, tie1b-ii). Son trazabilidad; no se tocan.

## 9. Preguntas para Victor

- **Q1.** ¿Se retiran los tres «seguro» del §6? Lo hace Victor, porque OneDrive bloquea el borrado. Si se retira `icons.svg`, ¿se corrige en la misma tanda la línea de `_headers:12`?
- **Q2.** ¿Ha vencido ya la «campaña» de margen de `public/og-image.jpg`? Si es así, se retira y se ajusta el comentario de `index.html:52-55`.
- **Q3.** Láminas selladas sin lector (`voz2`, `ajf1`, `idx1`, `bie1`, 8,9 MiB): ¿se conservan en el repo como historia o se retiran, dado que su informe ya las cita?
- **Q4.** `PUE_lamina_v1.7.html` y sus tres demos en la raíz: ¿se conservan (los comentarios de código la llaman contrato sellado) o se mueven a `laminas/pue/`? Moverlas exige recablear esos comentarios.
- **Q5.** Evidencias que el `.gitignore` manda conservar (`capturas-idn1`, 4 de `capturas-dsk`): ¿se mantiene ese mandato?
- **Q6.** Normativos superados de `docs/` (§5.5): ¿política general de conservar toda versión anterior como historia, o retirar los grupos sin referencias?
- **Q7.** Mandos `?x=` sin vara (§3.2): ¿se usan a mano, o entran en una tanda de limpieza de código?
- **Q8.** Si alguna de estas retiradas sigue adelante, ¿qué campaña actualiza el corpus de Mia? Ninguna de ellas cambia lo que ve el jugador, así que el cierre no tocaría el corpus.

**STOP-0.**

---

## 10. Mini tanda HIG-1: lo retirado (2026-12-18)

Decisiones de Victor sobre el §9, transmitidas por el rector:

| Pregunta | Decisión |
|---|---|
| Q1 | Retirar los tres «seguro» y corregir `_headers:12` |
| Q2 | Retirar `og-image.jpg` y corregir `index.html:52-55` |
| Q3 | Sacar del repo las láminas `voz2`, `ajf1`, `idx1` y `bie1` |
| Q4 | La lámina PUE y sus demos no se tocan |
| Q5 | Las evidencias se conservan |
| Q6 | Política: en el repo vive la versión vigente y toda versión que cite algo vivo (un protegido, Invariantes, una migración, un normativo vigente o el código). Salen los grupos 1 y 2 del §5.5. No sale ningún informe |
| Q7 | Los mandos `?x=` no se tocan; van al taller del arnés |
| Q8 | El corpus de Mia no cambia |

### 10.1 Corrección al §5.5: citas en prosa

Al aplicar la Q6 se buscaron también las citas en prosa: la familia más la versión, como «Reglas v1.11 §8.7» o «Tienda v1.5 §10.1». El §5.5 solo había buscado el nombre del archivo. **Su columna de «código» y sus grupos 1 y 2 estaban mal medidos: 20 de los 24 documentos que proponían sí los cita algo vivo**, y por la Q6 se quedan.

| Documento | Lo cita (ejemplos) |
|---|---|
| APU-1_Reglas v1.5 | Protegidos:63,318 y Contrato MOT-1:137,237 |
| APU-1_Reglas v1.8 | `src/lib/entreManosCore.js:18` y `sorteoMesaCore.js:52` |
| APU-1_Reglas v1.9 | `src/arbitro/partida.js:32,110`, `mensaje.js:35`, `src/config/esperas.js:31` y Contrato MOT-1 |
| APU-1_Reglas v1.10 | `src/hooks/vozHumanos.js:51` |
| APU-1_Reglas v1.11 | `src/components/GameTable.jsx:1722` y Contrato MOT-1:400 |
| APU-1_Reglas v1.12 | Contrato MOT-1:16,487, Tienda v1.9:304 y Tutorial v1.6:6,22 |
| Tienda v1.1 | Migración `20261012230807_eco1g_video.sql` |
| Tienda v1.3 | Contrato MOT-1:487 |
| Tienda v1.5 | `src/screens/AnuncioPvP.jsx:51` y `src/styles/corona.css:27` |
| Tienda v1.6 | Invariantes:268, `scripts/tie/tienda.mjs:86,235` y `eco/video.mjs:151` |
| Tienda v1.7 | Mia v1.3:393 |
| Tienda v1.8 | Corpus v1.11:38,41 |
| Configuración v1.0, v1.2 y v1.4 | Invariantes:5 |
| Configuración v1.1 | `src/lib/limpiarAparato.js:12`, `testClavesAlmacen.test.js:54` e Invariantes:5 |
| ECO-1_Reglas v1.1 | Migración `eco1c_mesas_ia.sql:5` |
| Rankings v1.5 | Corpus v1.11:42 |
| Victory_Celebration v1.1 | `scripts/diagCEL0.mjs:534` e Invariantes:5 |

**Criterio.** Cuentan como cita las que vienen de código, migraciones, Invariantes, protegidos, el corpus o un normativo vigente de otra familia. No cuenta la historia dentro de la propia familia: la cabecera «sustituye a…, que se conserva como historia» y los registros de cambios. Es el criterio con el que el §5.5 dejó al grupo 1 «sin referencias», y la Q6 lo aceptó.

Los cuatro que salen solo los menciona esa historia de su familia:
- APU-1 v1.6, en el registro de cambios de la v1.13.
- Tienda v1.4, en el «hasta la v1.4» de la v1.9.
- Rankings v1.1, en la cabecera y el registro de cambios de la v1.6.
- Mia v1.1, en la cabecera de la v1.3, que es completa (500 líneas).

`AJILEI_DIS-1_Fase1a_Vuelta2_Informe_v1.0.md` se queda, como manda la Q6.

### 10.2 Lista final: 21 archivos, 9 158 980 B

| Bloque | Archivos | Bytes |
|---|---|---|
| A · restos de la plantilla y og-image v1: `src/assets/hero.png`, `public/icons.svg`, `scripts/process_rey_cards.py`, `public/og-image.jpg` | 4 | 131 072 |
| B · láminas: `laminas/ajf1/` (4), `laminas/bie1/` (4), `laminas/idx1/AJILEI_IDX1_lamina_v1.2.html`, `laminas/voz2/` (4) | 13 | 8 885 517 |
| C · normativos superados: `docs/AJILEI_APU-1_Reglas_v1.6.md`, `docs/AJILEI_Tienda_v1.4.md`, `docs/AJILEI_Rankings_v1.1.md`, `docs/AJILEI_ASI-1_Mia_v1.1.md` | 4 | 142 391 |

El árbol rastreado pesaba 78 383 627 B en `d576c61`. Los 21 archivos son el 11,7 % de ese peso.

### 10.3 Cómo se hizo

1. **Prueba previa en un worktree.** Worktree del scratchpad montado sin los 21 archivos: `read-tree` más `checkout-index` del resto, sin borrar nada. Después `vite build` y las cuatro varas (testInvariantes, testProtegidos, testFuncionMia y testDistSinMoldes): **4 archivos, 259 pruebas, verdes**. El verde mide el worktree porque `RAIZ` sale de `arnes/fuente.mjs:17`. Al limpiar el worktree, OneDrive no dejó borrar `.git/worktrees/wt-hig1`; lo borra Victor.
2. **Archivado y borrado.** Victor ejecutó `hig1_copiar.ps1` (copia a `C:\Users\victo\Downloads\AJILEI\HIG-1\`, verificada por SHA-256) y `hig1_borrar.ps1`. Este último no borra nada sin copia idéntica, y además quitó las carpetas de las láminas, que quedaron vacías.
3. **Comprobación tras el borrado.** `git status` muestra las 21 bajas (` D`) y nada más. Las 21 copias de Downloads dan el mismo `git hash-object` que su blob en `d576c61`.
4. **Comentarios corregidos (los dos autorizados):**
   - `public/_headers:12`: sale `icons.svg` de la enumeración.
   - `index.html:52-55`: la og-image v1 «se conservó en `public/` hasta HIG-1, que la retiró».

### 10.4 Veredictos

- **Varas:** eslint 0 · `npm test` 139 archivos y 3 636 pruebas · testDistSinMoldes 64/64 · diagDSK humo → código 0: gate, lob, retar, rnk, suma, cfg, tienda y aislamiento en verde; d1d2, d3, bug y shots, informativos; 0 de 80 fotos con ruido; aislamiento con 256 contextos y 0 escapadas.
- **Corpus de Mia:** sin cambios (Q8). Nada de lo retirado lo ve el jugador.

### 10.5 Fuera de alcance (anotado, sin tocar)

Quedan comentarios que nombran archivos retirados. La ficha no los autoriza:
- `scripts/voz2/voz2Mesa.mjs:6` cita `laminas/voz2` como molde.
- `scripts/gen-idx.mjs:3` y `scripts/idx/idxCore.mjs:3` citan la lámina sellada de IDX-1.
- `scripts/gen-portada-assets.mjs:88` repite que `og-image.jpg` «se conserva en `public/` una campaña»; es el gemelo del comentario de `index.html`.
- Los informes históricos que nombran estos archivos no se tocan: son historia.
