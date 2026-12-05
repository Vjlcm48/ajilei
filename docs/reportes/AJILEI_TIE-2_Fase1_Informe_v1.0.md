# AJILEI · TIE-2 · Escaparate de la tienda
## Fase 1 · Tanda única de código · Informe del STOP-A · v1.0

**Ejecutor:** Claude Code · 5-dic-2026 · sobre `3f2f2b1`, con la lámina sin commits (1L, 1L-b, 1L-c).
**Ficha:** `AJILEI_TIE-2_Fase1_Codigo_v1.0.md`. Sello de Victor: D-13 aprobado, D-14 = (a).
**Resultado:** el escaparate es la tienda real, para todos y sin mando. Sin commits, sin push, sin servidor, sin protegidos, sin `!important`; ediciones solo con `Edit`/`Write`.
**Tiempo real:** de las 12:32 a las 13:50 (≈ 1 h 18 min de un tope de 2 h). El plan no cortó la sesión.

---

## 1 · T-0

1. **Árbol.** Sobre `3f2f2b1`, limpio salvo la lámina: `M src/screens/Tienda.jsx` (las dos líneas del enganche) y, sin seguimiento, `src/dev/escaparate.jsx`, `src/dev/escaparate.css`, `src/dev/escaparateMando.js`, `laminas/tie2/` y `docs/reportes/AJILEI_TIE-2_Fase1L_Informe_v1.0.md`.
2. **Varas que tocan la tienda y lo que leen.**

   | Vara | Lo que lee de la tienda | ¿Recablear? |
   |---|---|---|
   | `diagDSK tienda` (`scripts/tie/tienda.mjs`) | `.tie-estantes`, `.tie-estante` + `data-accion="tie-estante-<id>"` + `aria-pressed`; `.tie-art` + `data-tap`/`data-rev`; `tie-art`, `tie-usar`, `tie-enuso`, `tie-precio`; packs y planes (`pack`, `plan`, `tie-pronto`), `tie-monedas`, `tie-premium` + `data-premium`, `tie-premium-eres`, `tie-prueba`, `tie-impuestos`, `.tie-benef li`; la fila de videos | sí |
   | `diagDSK video` (`scripts/eco/video.mjs`) | la fila de videos de Monedas (`video-pedir`, la línea del premio, `.vid-fila`), los packs; video.8 cuenta las filas de video en la hoja | sí (video.8) |
   | `diagDSK ava` (`scripts/tie/ava.mjs`) | `[data-tienda="avatares"] .tie-ava-art`, `.tie-ava-chip`, `.tie-ava-muestra`, la vitrina | no (la cuadrícula conserva `.tie-ava-art`) |
   | `diagDSK rev` | la vitrina del reverso (`data-rev`, `tie-art`) | no |
   | `diagDSK tapetes`, `diagDSK` (mesa) | `tie-art`, `tie-ventana`, `tie-compra-si/no`, `tie-listo`, `tie-cargado`, `tie-tono-claro` | no (IDs conservados) |
   | `diagDSK cfg` | `tie-enuso` en la fila «Tapetes» del ⚙ | no |
   | `diagDSK lob`, `u1`, `menu-movil` | la puerta (el «+» y `lob-nav [data-accion="tienda"]`) | no |
   | `diagPUE` (espera de trozos) | `listo: '.tie-estantes'` | no (la barra conserva la clase) |
   | `lec` (`scripts/lec/lec.mjs`) | tabla de letra: `.tie-estante .tie-pronto`, `.vid-pastilla`, `.vid-quedan`, `.sal-chip:not(.tie-estante)` | no; ver §5 (dos entradas muertas) |

3. **El número de videos que quedan.** Lo calcula el servidor y llega en `foto.estado.quedan` (`src/hooks/useVideo.js`). `MarcoVideo.jsx:62-66` lo convierte en el texto del contador (`contadorDe`, `src/hooks/videoCore.js:103`) y fija el tope (`foto.estado?.tope ?? ESPEJO.maxVideosPerDay`). La lámina leía el texto.
4. **video.8 sobre `HEAD`.** Worktree del scratchpad en `3f2f2b1` limpio, `diagDSK video` → ROJO solo en video.8 (video.1–7, video.aux y consola verdes). video.8 contaba dos `.vid-fila` donde, desde la 1b-iii, solo había una (de ahí `filasDentro: false`). El rojo ya estaba: se sigue.
5. **Plan de archivos.** Nada en `src/dev/`. El escaparate vive en `src/screens/TiendaEscaparate.jsx` y `src/styles/tiendaEscaparate.css`; «Alcanza para…» en `src/hooks/tiendaCore.js`; los textos en `src/config/textos.tie.es.js`; el número de videos sale de `MarcoVideo.jsx`.

## 2 · Lo construido

- **`src/screens/TiendaEscaparate.jsx`** (nuevo). `Escaparate` pinta la barra 3 + 2 (`BarraEstantes`, con la corona en Premium) y el estante activo. Las piezas son las de la lámina, sin mando:
  - miniaturas con la receta real (`MesaMini` = `.vit` en miniatura sin cartas, `Abanico` con el reverso real, `Cara`/`EstrellaCarmen` con el avatar real a 102 y caída a la estática, `Pila` de monedas reales, `Medalla` con la corona);
  - `EstanteEstrella` (estrella a todo el ancho con cinta y cuadrícula), `Accion` (pastilla de precio discreta, «Usar», «✓ En uso» en la misma caja y «Te faltan X» con su sitio reservado), `AccionPronto` (dólares + «Pronto»);
  - `TarjetaVideo` (GRATIS, ▶ con pulso, «+500 HC», ocho puntitos y el contador) en Monedas.
- **`src/screens/Tienda.jsx`.** La barra y las listas de hoy se **sustituyen** (no se esconden): fuera `Estantes`, `ListaTapetes`, `ListaReversos`, `ListaAvatares`, `EstanteMonedas`, `EstantePremium`, `FilasPacks`, `Pronto` y `Pastilla`, y el enganche de la lámina. Quedan la carcasa, la vitrina, la ventana, `SelectorTono` y la misma lógica de compra, uso, ojito y «Pronto».
- **`src/styles/tiendaEscaparate.css`** (nuevo): el CSS de la lámina con clases `tie-*`, sin las variantes del mando. El seleccionado de la barra sube a (0,4,0) para ganar al Premium en reposo (0,3,0), sin depender del orden de carga.
- **`src/styles/tienda.css`, `vitrinaAvatar.css`, `vitrinaReverso.css`**: se retiran las reglas de la barra, las listas, las filas de video, packs y planes, `.tie-minicarta` y las pastillas de avatar, que no tienen ya quien las use.
- **`src/components/VitrinaAvatar.jsx`**: fuera `MiniAvatar` (sin llamadores).
- **`src/hooks/tiendaCore.js`**: `alcanzaDe(hc)`, «Alcanza para…» del catálogo real (prueba nueva en `scripts/testTapetes.test.js`).
- **`src/config/textos.tie.es.js`**: los textos sellados del escaparate (`tie.edicion`, `tie.te_faltan`, `tie.*.desc_estrella`, `tie.ava.cinta`, `tie.pack.cinta`, `tie.alcanza*`, `tie.premium.cinta`, `tie.video.cinta`).
- **Normativo:** `docs/AJILEI_Tienda_v1.7.md` (§15 «El escaparate», con el estándar de §0.1; notas «(v1.7)» en lo que §15 sustituye) y `docs/AJILEI_Invariantes_v1.0.md` (citas v1.6 → v1.7, filas de `tienda` y `video` con sus traducciones).

## 3 · Las dos deudas

1. **Los puntitos leen el número.** `MarcoVideo` añade `quedan` (el mismo `foto.estado.quedan`, `null` hasta que contesta el servidor) y `tope` al contexto (`MarcoVideo.jsx:80-84`); `TarjetaVideo` pinta `tope − quedan` puntos llenos. La regla de los 8 diarios no cambia. Documentado en `useVideo.js`.
2. **video.8.** Confirmado rojo antes (§1.4) y recableado: la vara cuenta ahora la tarjeta `video-pedir` del estante Monedas (una, ≥ 44, dentro de la vista) en lugar de las dos filas de antes (`scripts/eco/video.mjs`). `leerMonedas` lee el aria-label de la tarjeta, `.tie-video-premio`, los packs y su «Pronto».

## 4 · Traducciones de las varas

No se bajó ningún umbral ni se reselló ninguna referencia. Lo que cambió a propósito se traduce:

- **`tie.estantes`**: ids `monedas,premium,avatares,tapetes,reversos` (barra 3 + 2) y `desplaza === false` (la barra ya no desplaza).
- **`tie.zona`**: «Pronto» deja de ser un botón aparte; se mide la pastilla de precio de cada tarjeta (`.tie-boton-precio`) y la tarjeta de videos. El criterio «a medias» del cuerpo desplazable se mide con la zona de 44 (caja + `::after`) y no con la caja: en la última fila a la vista, la franja baja de la pastilla cae bajo el borde hasta desplazar (rojo de la primera corrida, 390×844, 98×36).
- **`tie.contraste`**: en el escaparate lo tenue es `--text-secondary` (crema 0,72), no `--text-muted` (0,65): Monedas medía n = 0 y las filas atenuadas de «Eres Premium» 0. `medirAtenuados` (`scripts/arnes/tinta.mjs`) acepta `alfas` con el 0,65 de siempre por omisión; la tienda pide `[0.65, 0.72]` en Monedas, Premium y Premium-eres. El piso sigue en 4,5. La vitrina y las demás varas no cambian.
- **`tie.premium`**: filas → tarjetas. `dentro` = cada parte dentro de su tarjeta; `corte` = texto que no cabe (la vara dice ahora cuál, en `cortados`); `usd` desde `tie-pronto`; `pronto` desde `.tie-pronto-nota`; `oro` = la estrella con su cinta. Orden del escaparate: estrella y luego cuadrícula (packs de mayor a menor, planes de menor a mayor). Contenedores `tie-monedas` y `tie-premium`.
- **`tie.rev`**: el orden del escaparate y la cifra de la pastilla en lugar de la nota de la fila; caso vacía `tricolor,azul,negro,verde,oficial`.
- **video.8**: §3.2.
- **INV-95** (`scripts/testAvatares.test.js`): `TiendaEscaparate.jsx` entra en la lista de pantallas con `<Avatar>` (es la cara del estante, antes `MiniAvatar` en `VitrinaAvatar.jsx`).

Arreglo en el producto durante las varas: el `::after` de la zona de 44 sobresalía 1,5 px por cada lado y hacía desbordar 2–3 px la pastilla en dólares (`scrollWidth > clientWidth`). Ahora no sale de su caja a lo ancho; la zona sigue ≥ 44.

## 5 · Desviaciones y notas

- **video.8 reducido a la tarjeta.** Antes contaba dos filas; ahora una tarjeta. Lo que vigila (que se vea y se toque sin desplazar) es lo mismo.
- **Dos entradas muertas en `lec`.** `.tie-estante .tie-pronto` y `.vid-pastilla` ya no existen; `lec` salta lo que no encuentra. No se tocan (fuera de alcance); quitarlas es una línea en una tanda de LEC.
- **Claves de texto sin uso.** `tie.pack.mejor`, `tie.pack.al_mes`, `tie.pack.total` y vecinas se quedan: `textos.test` fija `tie.pack.mejor`.
- **`::after` de 44.** Las pastillas miden ≈ 32 a la vista; el `::after` completa la zona hacia abajo, sobre «Te faltan» (texto, no tocable).
- **`MiniAvatar` eliminado** de `VitrinaAvatar.jsx` (sin llamadores).
- **Normativo:** las citas v1.6 de Invariantes pasan a v1.7.
- **vitest en el árbol de trabajo:** un rojo, INV-95, por `src/dev/escaparate.jsx` (de la lámina, que usa `<Avatar>`). Desaparece cuando Victor borre la lámina; comprobado en un worktree sin ella (§6).

## 6 · Pruebas

En el orden de la ficha, en puertos libres (4174 preview; 5175 y 5176 desarrollo). No se tocaron el 4173 ni el 5173 de Victor.

| Prueba | Resultado |
|---|---|
| `npx eslint .` | 0 |
| `vitest run` (árbol de trabajo) | 130/131 archivos · 3415/3416: un rojo, INV-95, por `src/dev/escaparate.jsx` de la lámina (§5) |
| `vitest run` (worktree sin la lámina, tras `vite build`) | 131/131 archivos · 3415 pasadas + 1 omitida (`testBancoBandas`, sin volcados en un worktree nuevo) |
| `npm run build` | 0 |
| `diagDSK tienda` | VERDE 14/14 (zona, solape, estantes, puerta, ventana, falta, ojito, inventario, contraste, rev, rev-vitrina, ava, premium, consola) · aislamiento verde · ruido de fotos 0/24. Tercera corrida; las dos primeras, rojas por lo que cuenta §4 |
| `diagDSK video` | VERDE · video.1–8 ✓ (video.8 incluido) · video.aux ✓ · consola ✓ |
| `diagDSK lob` · `cfg` · `ava` · `tapetes` · `u1` · `menu-movil` | VERDE las seis, aislamiento verde |
| `diagDSK rev` | VERDE · 10 celdas · p1–p5 ✓ · oclusión ✓ |
| `npm run varas -- --solo 1.8b` | VERDE · 183,9 KiB en el cable (techo 200) |
| `diagDSK lec` (5175/5176; corrida tras el STOP-A, a raíz del punto 9 del revisor) | VERDE · código 0 · aislamiento verde · la tienda en 360×640, 390×844 y 640×360, ninguna letra bajo su piso |
| `diagPUE espera` (4174; ídem) | VERDE 15/15 · `espera.tienda`: fondo 5 ms, «Cargando» 305 ms, 0 fotogramas vacíos |

**Desviaciones del mapa de commits** (aprobadas por el rector y Victor en el STOP-C):
- **Las pruebas viajan con su código.** `scripts/testTapetes.test.js` va en 1-a, con `alcanzaDe`, y `scripts/testAvatares.test.js` en 1-b, con `TiendaEscaparate.jsx` (INV-95 lo exige en su lista). Así cada commit pasa vitest por sí solo: en 1-c, 1-b saldría rojo.
- **Los retiros de CSS van en 1-b, no en 1-a.** `tienda.css`, `vitrinaAvatar.css` y `vitrinaReverso.css` solo quitan las reglas de las filas que pintaba el `Tienda.jsx` de la base; van con la pantalla que deja de pintarlas, para que ningún commit intermedio la deje sin estilos. Por lo mismo, `VitrinaAvatar.jsx` (retira `MiniAvatar`, que usaba ese `Tienda.jsx`) va en 1-b.

**Sin probar aquí** (son las pruebas A y B de Victor): los cinco estantes a ojo en el PC y en el S25, el puntito que se llena tras un video real, el «+» del lobby y la fila «Tapetes» del ⚙ en el teléfono.

**Worktrees:** `wt-head` (T-0) y `wt-tanda` (vitest sin la lámina), en el scratchpad. Al terminar: unión quitada con `cmd /c rmdir`, `git worktree remove --force` y `git worktree prune`. `git worktree list` muestra solo `main 3f2f2b1`; `node_modules` tiene 156 carpetas. Quedan `.git/worktrees/wt-head` y `.git/worktrees/wt-tanda`, que OneDrive no deja borrar («Permission denied»); no los lista git.

## 7 · Para borrar (Victor)

- `src/dev/escaparate.jsx`
- `src/dev/escaparate.css`
- `src/dev/escaparateMando.js`
- `laminas/tie2/`, entera: `capturas.mjs`, `toque.mjs`, `l2.mjs`, `l3.mjs`, `lb.mjs`, `lb1.mjs`, `lc.mjs`, `lc1.mjs`, `medidas.json`, las 27 capturas `*.png` de la raíz y las carpetas `fidelidad/`, `l2/`, `l3/`, `lb/`, `lb1/`, `lc/` y `lc1/`
- `.git/worktrees/wt-head` y `.git/worktrees/wt-tanda` (restos de metadatos de los worktrees)

No queda nada más sin llamadores: `billeteraFalsa.bancoDelBypass` y `bancoImitado.sembrarVideosCobrados` los siguen usando `scripts/eco/video.mjs`, `correoFalso.js`, `guiadaFalsa.js` y sus pruebas. Fuera de `src/dev/` no hay rastro de `?esc=` ni de `esc-*`.

## 8 · Revisión fresca

`revisor-ajilei` se invocó con la ficha, la base `3f2f2b1`, los archivos autorizados y las desviaciones. Cuando revisó, §6 y §7 de este informe aún estaban sin rellenar. Su cuadro, íntegro:

> Revisión fresca · TIE-2 Fase 1 · tanda única de código · antes del STOP-A. Base `3f2f2b1`, sin commits: comparé el árbol de trabajo con la base y leí los archivos nuevos sin seguimiento. No edité nada.
>
> | # | Punto | Veredicto | Evidencia |
> |---|-------|-----------|-----------|
> | 1 | Alcance | VERDE | `git diff --stat 3f2f2b1` da 15 archivos con seguimiento, y los 15 están en la lista autorizada. Los 4 nuevos de la tanda también lo están: `src/screens/TiendaEscaparate.jsx`, `src/styles/tiendaEscaparate.css`, `docs/AJILEI_Tienda_v1.7.md` y el informe. El resto sin seguimiento es de la lámina y queda excluido por el encargo: `src/dev/escaparate*`, `laminas/tie2/` y el informe 1L. Ningún archivo de producción importa `src/dev/escaparate*`. |
> | 2 | Protegidos | VERDE | Ninguno de los 11 de `.claude/hooks/protegidos.json` está en el diff: los 7 de la lista v1.9 y los 4 del cerrojo. `protegidos-abiertos.json` = `{ "campaña": null, "archivos": [], "hasta": null }`. |
> | 3 | CSS aditivo | VERDE | No hay `!important` en `tiendaEscaparate.css`, `tienda.css`, `vitrinaAvatar.css` ni `vitrinaReverso.css`. No se toca `gameTable.css`, `opponentPanel.css` ni el óvalo de la mesa: `MesaMini` usa las capas `.vit` de la vitrina, y `tiendaEscaparate.css:117-133` solo cambia su geometría con (0,3,0). Los empates (0,3,0) con `tapetes.css:259-260` y `luz.css:159` tocan propiedades distintas, así que no hay conflicto. Los empates por orden quedan dentro del mismo archivo: los `@media` de `tiendaEscaparate.css:564-574`, declarados en `:4-6`. No dependen del orden de carga entre hojas. Las reglas retiradas de `tienda.css`, `vitrinaAvatar.css` y `vitrinaReverso.css` pintaban lo que la ficha §3.1 manda sustituir. |
> | 4 | Dos caminos de render | NO APLICA | El diff no toca la mesa: ni `GameTable`, ni `OpponentPanel`, ni `.ai-zone`, ni sus hojas. |
> | 5 | Metros recableados | VERDE | Umbrales sin cambio: `ZONA_GEO 43.5` y `ZONA_EFECTIVA 43` (`scripts/tie/tienda.mjs:129-131`), piso de contraste 4,5, y `medirAtenuados` conserva `[0.65]` por omisión (`scripts/arnes/tinta.mjs:195`). Cada selector movido se recableó en esta tanda: `video` (`tienda.mjs:209`), `precio` (`:221`), `FILAS_TIE` (`:297-313`), `LISTA_REV` (`:400-402`), `leerMonedas` y video.8 (`scripts/eco/video.mjs:146-155` y `:604-610`). No queda en `scripts/` ninguna referencia a clases retiradas, salvo las dos entradas muertas de `scripts/lec/lec.mjs:79` y `:93`, declaradas. Lo que cambió a propósito está traducido y dicho en el informe §4 y en Invariantes §6. Una nota: la desviación 2 (`tienda.mjs:183-190`) cambia qué entra en la medida después de una primera corrida roja (390×844, 98×36). Es coherente con la regla de la propia vara («a medias no se toca ahí»), pero el rector debe aceptarla expresamente. |
> | 6 | Verdes de verdad | VERDE | Pruebas nuevas o cambiadas: (a) `scripts/testTapetes.test.js:287-295`, sobre `alcanzaDe`; al revertir, la función no existe y falla. (b) INV-95 en `scripts/testAvatares.test.js:378-382`: la lista exige `TiendaEscaparate.jsx`; al revertir, falla. En las varas, `tie.estantes` (orden 3+2 y `desplaza === false`), `oro 'true,false,false,false'` y el orden de `rev` fallarían contra la estructura anterior. video.8 pasaría con las dos estructuras: mide una propiedad (la tarjeta se ve y mide 44 o más), no el cambio, y se recableó por mandato de §0.3.2. |
> | 7 | Residuos | VERDE | No hay `console.*` ni `debugger` en las líneas añadidas. En producción no queda rastro de `?esc=`, `leerEscaparate` ni `esc-`: solo aparecen en `src/dev/escaparate*` y en el informe 1L, que borrará Victor (§7 del informe, aún pendiente). `dist` y `.env.local` están ignorados (`.gitignore:22` y `:24`). No hay sondas ni guiones nuevos en `scripts/`. |
> | 8 | Mapa archivo → commit | NO APLICA | Es el STOP-A, sin commits. El mapa va al STOP-C. |
> | 9 | Informe de la tanda | ROJO | (a) §1.4 dice que en `3f2f2b1` «la fila de video quedaba fuera de la vista (`filasDentro: false`)». No coincide con lo que veo. En la base, video.8 exige `filas.length === 2` (`git show 3f2f2b1:scripts/eco/video.mjs:601`) y el estante solo tiene un `.vid-fila` (`3f2f2b1:src/screens/Tienda.jsx:186`; los packs son `.tie-fila`). Así que `filasDentro` sale falso por el conteo, no porque la fila quede fuera de la vista. Eso mismo dicen `scripts/eco/video.mjs:599-603` y la fila de Invariantes §6, que contradicen al informe. (b) Error menor en §2: dice que el seleccionado (0,4,0) gana a `salas.css`. La barra ya no lleva `.sal-chip`, y el comentario del CSS (`tiendaEscaparate.css:77-78`) dice que gana al Premium en reposo (0,3,0). (c) No pude verificar las cifras de las pruebas: §6 está pendiente y yo no corrí nada. |
>
> **Veredicto global: ROJO**
>
> - Punto 9: corregir la causa en el §1.4 del informe (`docs/reportes/AJILEI_TIE-2_Fase1_Informe_v1.0.md:29`). Debe decir que video.8 contaba dos `.vid-fila` donde, desde la 1b-iii, solo había una, como dicen `video.mjs:599-603` e Invariantes. De paso, corregir en §2 (`:39`) contra qué gana el (0,4,0). Las cifras de pruebas van en §6, como está previsto.

**Lo que no se corrigió.** La ficha prohíbe corregir por cuenta propia lo que salga ROJO, así que §1.4 y §2 se quedan como estaban. El revisor tiene razón en los dos puntos:
- **§1.4:** el `filasDentro: false` de T-0 sale de contar dos filas donde había una; no de una fila fuera de la vista.
- **§2:** el (0,4,0) gana al Premium en reposo (0,3,0), no a `salas.css`.

El arreglo son dos frases del informe y espera la orden de Victor. La nota del punto 5, la desviación 2, queda para que el rector la acepte expresamente.

**Después del STOP-A.** El rector aceptó expresamente la traducción de la zona de 44 (desviación 2, `scripts/tie/tienda.mjs:183-190`) y la de contraste (0,65 + 0,72, piso 4,5), y ordenó corregir las dos frases. Se corrigieron solo esas: §1.4 (video.8 contaba dos `.vid-fila` donde, desde la 1b-iii, había una) y §2 (el (0,4,0) gana al Premium en reposo, (0,3,0)). Nada más cambió.
