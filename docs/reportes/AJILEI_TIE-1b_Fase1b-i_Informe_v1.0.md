# AJILEI · TIE-1b · Sub-tanda 1b-i · Los reversos, en la tienda y en la mesa · Informe v1.0

- **Ficha:** `AJILEI_TIE-1b_Fase1b-i_Reversos_v1.0.md`.
- **Base:** `main` = `origin/main` = `6abaf58`, con la lámina 1b-L sin commit en el árbol (`AJILEI_TIE-1b_Fase1L_Informe_v1.0.md` §1). Las citas `archivo:línea` son del árbol del STOP-R1.
- **Fecha:** 2026-12-03. **Estado:** STOP-C1 (mapa de commits), sin commits todavía. Las pruebas A/B/C de Victor salieron al 100 % (STOP-R2).
- **Solo cliente.** El servidor (migración `tie1b`, árbitro v1.8, Contrato v1.8) es de la 1b-0 y no se toca. Los siete protegidos, `gameTable.css`, `opponentPanel.css` y `rev.css` tampoco se tocan.

---

## 1 · Lo recogido de la lámina y lo que Victor borra

| De la lámina | Qué pasó |
|---|---|
| `src/components/ReversoSvg.jsx` | Se queda, sin `'oficial-b'`. Entra `Dorso` (:81): el oficial, o un id desconocido, es el `<img>` de `reverso_carta_mesa.svg?no-inline` de siempre; los demás son `ReversoSvg`. Lo usan la mesa y la vitrina (INV-94) |
| `src/config/reversos.js` | Cinco ids, con su precio y si tienen tonos (48 líneas). Es la lista de la entrada. Los colores se van a `src/config/reversosColores.js` (§2) |
| `src/components/VitrinaReverso.jsx` + `src/styles/vitrinaReverso.css` | Se quedan. El selector de tonos usa las clases de la tienda (`.tie-tonos`/`.tie-tono`), y la minicarta del estante añade `.tie-minicarta` al CSS, que es aditivo y no lleva `!important` |
| `src/components/PlayingCard.jsx` | Las props `reverso`/`reversoTono` se quedan (D-7) y `'oficial-b'` sale. El boca abajo es `<Dorso>` (:17) |
| `src/components/GameTable.jsx` | Deja de leer el mando: los tres usos de `reversoMando` salen. Lee el canal contra las IAS o la vista entre personas (§3) |
| `src/screens/Tienda.jsx` | Salen `LaminaReversos` y `?tie=reversos`; entra el estante real (§4) |

**Victor borró a mano (por OneDrive), antes del STOP-C1:**

1. `src/lib/reversoMando.js`. Ningún archivo del árbol lo importaba ya. **Borrado.**
2. `laminas/tie1b/`, entera. Los 5 errores de `eslint .` del STOP-R1 estaban todos en `laminas/tie1b/hojas.jsx`. **Borrada:** `eslint .` da cero.

Después del STOP-C1, también la unión que quedó en el scratchpad de la sesión: `…\scratchpad\base\node_modules` (con `rmdir`, nunca recursivo).

El mando `?rev=` desapareció del código: la mesa pinta lo que diga el canal o la vista, nunca la URL.

## 2 · Núcleo: el canal y la API (→ commit a)

| Archivo | Líneas | Qué hace |
|---|---|---|
| `src/lib/controlCosmetico.js` (nuevo) | 86 | La fábrica `crearControlCosmetico({ tipo, catalogo, api, almacen })` (:23) hace lo que hacía `crearControlTapetes`: la foto `{ cargado, comprados, enUso, tono }`, la suscripción y `comprar`/`usar`/`elegirTono` contra la API por `tipo`. El `catalogo` lleva `porDefecto`, `conTonos`, `normalizar`, `normalizarTono` y `desdeInventario` |
| `src/lib/controlTapetes.js` | 19 | Ahora es una instancia (`tipo: 'tapete'`, `CATALOGO_TAPETES`). La foto y las claves del almacén no cambian |
| `src/lib/controlReversos.js` (nuevo) | 13 | La otra instancia: `tipo: 'reverso'`, `CATALOGO_REVERSOS` |
| `src/hooks/reversosCore.js` (nuevo, en la entrada) | 55 | `desdeInventarioReversos` (:14), `CATALOGO_REVERSOS` (:26), `dorso` (:37), `dorsoEnUso` (:44) y `dorsoDeAsiento` (:52) |
| `src/hooks/useReversos.js` (nuevo) | 38 | `crearAlmacenReversos` (:13) y `useReversos` (:35), molde de `useTapetes` (`useSyncExternalStore`) |
| `src/config/reversos.js` | 48 | `REVERSOS` (:23), las claves `ajilei.reverso` / `ajilei.reverso.tono` (:18) y los normalizadores. Un id desconocido se trata como oficial |
| `src/config/reversosColores.js` (nuevo, diferido) | 53 | `COLORES_REVERSO` (verde-b sellado, negro, azul, tricolor y oficial), `coloresReverso` y `conBandas`. Solo lo importan `ReversoSvg` y el arnés |
| `src/App.jsx` | :40-41, :397-408, :593, :1128, :1215 | El canal se crea una vez por carga, junto al de tapetes, con la misma API (`apiTienda`, el banco imitado cuando hay `?tie=`). Al completarse la sesión se refrescan los dos. `reversos` llega a la mesa contra las IAS y a la Tienda |
| `src/dev/bancoImitado.js` | — | Atiende `reverso`: los precios, los tonos de verde/azul y el oficial gratis, espejo de la migración `tie1b` |
| `scripts/testReversos.test.js` (nuevo) | 255 | 23 pruebas que cubren: el catálogo; el espejo con la migración y con el banco; el canal (comprar, usar, el tono, el oficial gratis); el almacén; `dorso`/`dorsoDeAsiento`; las filas de la tienda; los textos; y que nada lea `?rev=` |
| `scripts/testClavesAlmacen.test.js` | — | El censo pasa a 23 claves y 18 accesores (INV-12) |

**`tiendaApi.js` no cambia:** ya era genérico por `tipo`.

## 3 · La mesa (→ commit b)

- **Contra las IAS** (`GameTable.jsx:679-682`): el reverso del jugador sale de `useReversos(reversos)` y **se lee al empezar cada mano** (`game.handCount`). Es la opción de la ficha («se lee al barajar»): cambiar de reverso a mitad de mano no cambia las cartas que ya están en la mesa. `dorsoDeAsiento` viste solo el asiento 0. Los rivales, el mazo, la voladora y el abanico siguen en vinotinto.
- **Entre personas**: cada silla toma `players[i].reverso` y `reversoTono` de la vista (Contrato v1.8 §4), también la propia. `vistaAMesa` ya rota las sillas, así que `game.players[seat]` es la silla de esa posición. Una partida de antes, sin los campos, sale oficial.
- **Dónde se pinta**:
  - `renderOpponentCard`: `dorsoDe(seat)`, en :2139-2160;
  - `renderPlayerCards`: `dorsoDe(0)`, en :2169-2198;
  - `PlayingCard`: `<Dorso>`, en :17.

  `OpponentPanel.jsx` no se toca.
- **La mesa guiada del tutorial** no recibe el canal y pinta el oficial.

## 4 · La tienda (→ commit c)

- **El estante «Reversos»**: en `tiendaCore.js:15` ya no es `pronto`. `vistaReverso` (:105) y `filasReversos` (:125) dan el estado de cada fila.
- **`ListaReversos`** (`Tienda.jsx:194`) pinta las filas en el orden del catálogo:
  - la minicarta (`MiniReverso`, con el `<img>` para el oficial) y el nombre;
  - debajo, «Gratis», «Comprado» o el precio en HC;
  - a la derecha, «✓ En uso», «Usar» o «Comprar».
- **La vitrina**: tocar una fila, o «Comprar», abre `VitrinaReverso` sobre el tapete en uso (D-8), en `Tienda.jsx:434`, con `data-rev` y `data-rev-tono`.
  - Verde y azul llevan el selector de tonos. En vivo, `elegir_tono` es gratis si el reverso está comprado; si no, el tono viaja en `comprar_articulo`.
  - La ventana de compra es la genérica (`Ventana`, :232, ahora con la prop `art`): saldo visible (INV-69), «No te alcanza», Sí/No.
  - Al terminar dice «¡Listo! {nombre} es tu reverso».
- **Los tapetes no cambian**: `ListaTapetes` y su vitrina pintan lo mismo que antes (INV-77, la vara `tapetes` sigue verde).
- **Textos**: `src/config/textos.tie.es.js` (nuevo, 29 claves), que la Tienda suma al cargar su trozo con `sumarTextos('es', TEXTOS_TIE_ES)` (:25; INV-84).
  - De las 26 claves `tie.*` de `textos.es.js`, **20 se mudan** y **6 se quedan**, porque las leen pantallas de fuera de la tienda:
    - `tie.estante.tapetes`, `tie.cfg.valor` y `tie.tono.claro|actual|oscuro`, en `HojaContenido.jsx:193-197`;
    - `tie.cfg.fuera`, en `SalaEspera.jsx` y `PartidaPvP.jsx`.
  - Entran 9 claves nuevas: los cinco nombres (`tie.rev.nombre.<id>`), `tie.rev.titulo`, `tie.rev.nota`, `tie.rev.comprar` y `tie.rev.listo`.
  - Los nombres en pantalla son «Oficial», «Verde», «Negro», «Azul» y «Tricolor». «verde-b» no aparece en ningún sitio.

## 5 · Arnés y varas (→ commit d)

### 5.1 · Las puertas nuevas y su rojo controlado

| Modo | Puerta | Qué mide | Control rojo |
|---|---|---|---|
| `diagDSK rev` | **p3a_jugador** | Mesa contra las IAS con `?tie=rev-en-uso`, de 2 (s25v) y de 5 (pc): las cartas boca abajo del jugador en azul claro y las de los rivales y el mazo en el `<img>` oficial | `REV_CONTROL=sin-reverso` (sin el sembrado) → p3a ✗, código 1 |
| `diagDSK rev` | **p3b_oficial** | Sin reverso comprado, las diez celdas tienen todas las cartas en el `<img>` oficial, al byte | `REV_CONTROL=sembrado` (`rev 2 s25v`, con el azul en uso) → p3b ✗, código 1 |
| `diagDSK rev` | **p3c_sillas** | En la PvP imitada `?pvp=turno-ajeno&n=5&revs=1`, cada silla pinta lo que trae su vista (`REVERSOS_SEMBRADOS`, `partidaImitada.js:64`) | `REV_CONTROL=sin-sembrado` (sin `revs=1`) → p3c ✗ |
| `diagDSK tienda` | **tie.rev** | Siete casos del estante: `vacia`, `comprado`, `en-uso`, `sin-saldo`, `tonos` (verde y azul, los tres), `error` y `ojito` | Cada caso con su aserto (`tienda.mjs:578-690`) |
| `diagDSK tienda` | **tie.rev-vitrina** Δ = 0 (INV-94) | La carta de la vitrina, la minicarta de la fila y la tabla `COLORES_REVERSO` dan las mismas `--rev-campo/raya/halo` en los 9 casos (reverso × tono) a 1366, y el azul en los seis tamaños | `TIE_CONTROL=rev-vitrina` (una regla con `!important` pisa el campo) → ✗, código 1 |

- `revDibujo`: una fuente que no es http, como un `<img>` sin SVG en el control, sale como fila roja en vez de tumbar el modo.
- `REV_SOLO=sembrados` corre solo p3a y p3c; los controles se lanzan así.
- `revs=1` sustituye al `&riv=` de la lámina. Es un sembrado de la partida imitada, como lo leería la función, y no un mando de la mesa.

### 5.2 · Resultados

| Vara | Resultado |
|---|---|
| `diagDSK rev` completo | **VERDE**: 10 celdas, p1 · p2 · p3a · p3b · p3c · p4 · p5 ✓, oclusión ✓ |
| `diagDSK tienda` | **VERDE**, código 0: los 12 veredictos, entre ellos `tie.rev` (7 casos) y `tie.rev-vitrina` (9 casos + 6 tamaños) |
| `vitest` (`npm test`) | **3.326/3.326**, 126 archivos (`testInvariantes` 116/116) |
| `eslint .` | 5 errores, todos en `laminas/tie1b/hojas.jsx` (`react-refresh/only-export-components`); se van con el borrado de Victor. Fuera de la lámina, cero |
| Tanda de varas (`orquesta.mjs --solo 1.8b,humo,pvp.mesa,lec.mapa,celebracion,tapetes,luz`) | Código 0 en: build; `1.8b`; `humo` (con `lob`, `cfg` y `tienda` dentro); `pvp.mesa` (7 min 37 s); `lec.mapa` (48 s); `celebracion` (8 min 17 s); y `tapetes` (1 min 27 s, INV-77 sin cambio) |
| `luz` | Código 1 en la tanda (25 min 03 s): **una lectura** en rojo. Fue el «Pasó» atenuado del rival en `m3_pc` sobre vinotinto claro, con 3,97 (fondo #753431, α 0,61). Las otras 19 celdas dan ≥ 4,55 en el mismo caso. **Repetida sola** (`diagDSK luz 3 pc`): **verde**, 4,65, código 0. Es ruido de lectura: el texto del rival no pasa por los reversos, y contra las IAS sus cartas siguen en el `<img>` oficial al byte (p3b) |

### 5.3 · El peso (`1.8b`)

| | Bytes | KiB |
|---|---|---|
| `6abaf58` (medido sobre una copia limpia) | 184.739 | 180,4 |
| Árbol de la 1b-i | 185.257 | 180,9 |
| **Δ** | **+518** | **+0,5** |

La ficha partía de 184.745 B; la copia limpia da 184.739. En la entrada entran el canal (`controlCosmetico`, `controlReversos`, `useReversos`), `reversosCore` y la lista de ids. El primer intento daba +960 B; quedó en +518 B al sacar los colores a `reversosColores.js` (diferido) y llevar las funciones de la fila a `tiendaCore` (trozo de la tienda). No llega al STOP de +1 KiB. El techo es 200 KiB (INV-30).

## 6 · Pruebas de Victor

| Prueba | Dónde | Resultado |
|---|---|---|
| **A** · PC con bypass, banco imitado | `npm run dev` → 5173 | **100 %, sin fallos.** Probado: el estante; la vitrina con tonos; «No te alcanza»; comprar, usar y cambiar el tono; volver al oficial; las mesas de 2 y de 5 contra las IAS; y la PvP imitada con sillas distintas |
| **B** · S25 por túnel con `test1976`, sin comprar | `npm run build` → `npx vite preview --host` → `cloudflared tunnel --url http://localhost:4173` | **100 %, sin fallos.** En vertical y en horizontal |
| **C** · cuenta desechable `pruebareverso` con servidor real | el `ajuste_admin` de 30.000 HC, pegado en el STOP-R1 | **100 %, sin fallos** (detalle abajo) |

- **El ajuste de C** es el de la 1e y TIE-1 1a, con una guarda más («sin reversos previos») y tres de antes:
  - el correo tiene que ser `victorjlcm32+borrar…@gmail.com`;
  - el saldo tiene que ser 0;
  - el inventario tiene que estar vacío.

  Si una falla, el bloque para con «STOP» y no cambia nada.
- **Recorrido de C (Victor, 2026-12-03, en el S25):**
  1. Compró el azul claro y quedó en uso.
  2. Cambió a oscuro, gratis.
  3. En una mesa de 2 contra las IAS, sus cartas salieron en azul.
  4. Compró el verde y lo puso en uso.
  5. Jugó una mesa de 2 entre personas con `ticotest2022` (Motorola, Chrome por el túnel). El Motorola vio el verde en las cartas boca abajo de `pruebareverso`.
  6. Eliminó la cuenta.
- **El cuadre de C:** `MED · 13` (`med_13_vigilancia`) todo OK. El libro cuadró a 19.000 HC: 30.000 del ajuste, −7.500 y −3.000 de las dos `compra`.

## 7 · Desviaciones y decisiones

1. **`testTapetes.test.js` cambia en dos líneas** (la ficha decía «no cambia»):
   - la lista de estantes `pronto` pasa a `['avatares', 'premium']`, porque los reversos ya están abiertos;
   - el ejemplo de tipo inválido pasa de `reverso` a `sombrero`, porque `reverso` ahora es válido.

   Las pruebas de los tapetes no cambian.
2. **Los tonos se llaman `actual`, no `medio`**, como en la base y en los tapetes. «Medio» es solo el rótulo (`tie.tono.actual`).
3. **Los colores van en `reversosColores.js`**, separados de `reversos.js`, para que no entren en la entrada (§5.3). `reversos.js` queda como la lista de la entrada.
4. **La vista de las filas** (`vistaReverso`, `filasReversos`) vive en `tiendaCore.js` y no en `reversosCore.js`, por el mismo motivo.
5. **El reverso de la mesa se lee al empezar cada mano**, no al montar (la ficha admitía las dos opciones).
6. **De las 26 claves `tie.*`, se mudan 20 y se quedan 6**, porque las leen pantallas de fuera de la tienda (§4).
7. **La mesa guiada del tutorial pinta el oficial**: no recibe el canal.
8. **`revs=1` sustituye a `&riv=`**. Es un sembrado de la partida imitada, no un mando de la mesa.
9. **El banco imitado no devuelve `sin_sesion`**. Es de una sola cuenta con sesión siempre. Los otros cinco motivos (`ya_comprado`, `sin_saldo`, `no_existe`, `limite`, `sin_tono`) sí los da.
10. **El control de `rev-vitrina` necesita `!important`**, solo en el arnés. La variable va en el `style` del SVG, y una regla normal no la pisa. Eso prueba también que ninguna hoja de la app pisa los colores.
11. **El ajuste de C acepta cualquier alias `+borrar…`** (`like 'victorjlcm32+borrar%@gmail.com'`), porque el sufijo lo elige Victor al crear la cuenta.
12. **El corte de los commits se aparta de la ficha en dos puntos (§10):**
    - `scripts/testReversos.test.js` va en (d), no en (a). Importa la fila de la tienda (`tiendaCore`), los textos (`textos.tie.es.js`) y el sembrado de la PvP imitada (`partidaImitada.js`), y en (a) no construiría. El núcleo lo vigilan en (a) `testTapetes` (la fábrica, por la instancia de tapetes) y `testClavesAlmacen`.
    - `scripts/testTapetes.test.js` se parte en dos. En (a) va solo el cambio del banco (`reverso` → `sombrero`). En (c), el del estante «Reversos», que ya no está en «Pronto».
13. **`reversosColores.js` va en (b), con `ReversoSvg`**, que es lo único de la app que lo usa.
14. **Tras el borrado de Victor**, `testReversos` ya no excluye `src/lib/reversoMando.js` de sus barridos: solo se quitaron las dos exclusiones.

## 8 · Para la Tienda v1.6 (se escribe en la 1b-iii)

- **§8 Reversos, la receta sellada**: el verde es «verde-b», sobre `deep`/`base`, no sobre «el tono más oscuro de la mesa»:
  - medio: #153922 / #1b482c / #1c4b2d;
  - claro: #1a472a / #215937 / #235d38;
  - oscuro: #112e1b / #163a23 / #163c24.

  El negro y el azul, como en las hojas de la lámina. El tricolor, con sus bandas.
- **Tonos por reverso**: solo verde y azul (`claro · actual · oscuro`, «Medio»). Negro, tricolor y oficial no tienen tonos. Cambiar el tono es gratis.
- **Vía B**: `ReversoSvg` en línea con `--rev-campo/raya/halo`. El oficial es el `<img>` de siempre, y un id desconocido sale como oficial (`Dorso`).
- **La vitrina** muestra el reverso sobre el tapete en uso del jugador (D-8). La de tapetes no cambia (INV-77).
- **La voladora** vuela en vinotinto y aterriza con el reverso del jugador.
- **En la mesa**:
  - contra las IAS, solo las cartas del jugador, leídas al empezar cada mano;
  - entre personas, cada silla con el de su vista, también la propia (INV-93/94).

## 9 · Varas, pruebas y tiempo real

- **Arnés del STOP-R1:** todo verde (§5.2). El único rojo, la lectura suelta de `luz` en `m3_pc`, sale verde al repetirlo.
- **Tiempo real hasta el STOP-R1:** 1 h 30 min (15:32 → 17:02 del 2026-12-03, hora de Victor). La tanda de varas se llevó unos 57 min. El tope era de 3 h.
- **Del STOP-R2 al STOP-C1:** el §6, el mapa y la sonda de las cinco letras. Mi trabajo hasta el STOP-C1 suma unas 2 h; el resto del tiempo fueron tus pruebas.

## 10 · Mapa de commits (STOP-C1)

Son cinco commits atómicos sobre `6abaf58`. `respaldo-tie-1b` no se mueve (sigue en `6a5ca6b`) y el push es de Victor.

| Commit | Archivos |
|---|---|
| **(a) `TIE-1b 1b-i-a:`** núcleo | `src/lib/controlCosmetico.js` (nuevo) · `src/lib/controlTapetes.js` · `src/lib/controlReversos.js` (nuevo) · `src/hooks/useReversos.js` (nuevo) · `src/hooks/reversosCore.js` (nuevo) · `src/config/reversos.js` (nuevo) · `src/dev/bancoImitado.js` · `src/App.jsx` · `scripts/testClavesAlmacen.test.js` · `scripts/testTapetes.test.js` (solo el cambio del banco) |
| **(b) `-b:`** mesa | `src/config/reversosColores.js` (nuevo) · `src/components/ReversoSvg.jsx` (nuevo) · `src/components/PlayingCard.jsx` · `src/components/GameTable.jsx` |
| **(c) `-c:`** tienda | `src/hooks/tiendaCore.js` · `src/components/VitrinaReverso.jsx` (nuevo) · `src/styles/vitrinaReverso.css` (nuevo) · `src/screens/Tienda.jsx` · `src/config/textos.tie.es.js` (nuevo) · `src/config/textos.es.js` · `src/config/textos.test.js` · `scripts/testTapetes.test.js` (el resto) |
| **(d) `-d:`** arnés | `src/dev/billeteraFalsa.js` · `src/dev/partidaImitada.js` · `scripts/diagDSK.mjs` · `scripts/tie/tienda.mjs` · `scripts/testReversos.test.js` (nuevo) |
| **(e) `-e:`** documentos | `docs/AJILEI_Invariantes_v1.0.md` · `docs/reportes/AJILEI_TIE-1b_Fase1b-i_Informe_v1.0.md` (nuevo) |

**Dos desviaciones más del corte, declaradas en el STOP-C1** (además de las del §7, 12–13):

- **`src/dev/billeteraFalsa.js` pasa de (a) a (d).** La ficha ponía en (a) la API y el banco imitado. `bancoImitado.js` sí va en (a): es el contrato del banco y el que atiende `reverso`, y `testTapetes` lo prueba ahí. `billeteraFalsa.js`, en cambio, solo añade dos mandos de URL (`?tie=rev-comprado` y `?tie=rev-en-uso`), que siembran el banco para el arnés y las pruebas A. Nada de (a)–(c) los usa. Los leen `diagDSK rev` (p3a, p3b), `diagDSK tienda` (`tie.rev`) y la mesa sembrada. Precedente NOC-1: los imitados del arnés van con el arnés.
- **`src/dev/partidaImitada.js` pasa de (b) a (d).** Lleva `REVERSOS_SEMBRADOS` y el mando `revs=1`, que es lo que la función leería del inventario de cada silla. No es la mesa: la mesa (b) solo lee `players[i].reverso` de la vista, venga de donde venga. El sembrado lo consumen `diagDSK rev` (p3c) y `testReversos`, que también van en (d). Mismo precedente NOC-1.

**Cómo se probó, sin tocar el índice.** La sonda (`scratchpad/mapa.py`) es una copia de `6abaf58` (`git archive`), con una unión a `node_modules` y una copia de `.env.local`. Encima se copian las letras una a una y, tras cada letra acumulada, se corre `eslint .`, `vite build` y `npm test`.

| Árbol | eslint | build | npm test |
|---|---|---|---|
| (a) | 0 | 0 | 3.297 + 1 skipped |
| (b) | 0 | 0 | 3.297 + 1 skipped |
| (c) | 0 | 0 | 3.301 + 1 skipped |
| (d) | 0 | 0 | 3.324 + 1 skipped |
| (e) | 0 | 0 | 3.325 + 1 skipped |

- El «skipped» es `testBancoBandas`, que necesita los 75 volcados que están fuera de git. En el árbol de trabajo pasa: 3.326.
- Tras (e), la sonda es idéntica al árbol de trabajo en los 28 archivos, y no hay ningún archivo tocado fuera del mapa.
- El primer `npm test` de (a) dio rojo por falta de `.env.local` en la sonda. Fue un fallo del andamio: se copió el archivo y se repitió.
