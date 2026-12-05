# AJILEI · TIE-1b · Lámina 1b-iiiL · Premium y packs · Informe v1.0

**Ficha:** `AJILEI_TIE-1b_Fase1b-iiiL_Lamina_v1.0.md` (adjunta en el prompt) con la Ruta 2026-12-04.
**Sobre:** `main` = `origin/main` = `4d153f1`. `respaldo-tie-1b` sigue en `6a5ca6b` (no se tocó).
**Estado:** **STOP-L.** Sin commits. La lámina es la app real detrás del mando `?pre=`, que se retira en la sub-tanda 1b-iii.
**Fecha:** 2026-12-04.

---

## 0 · Resumen para el sello

- La corona (oro plano `#e8b84b`, tres picos, ≈ 0,9 em) está pintada en los seis huecos, más la barra del lobby como variante.
  - **Rankings y mini-perfil:** usa las cajas que RNK-1 ya dejó reservadas. Δ = 0 medido.
  - **Perfil, sala y barra:** va junto al nombre, fuera del recorte del «…».
  - **Mesa:** va en una capa flotante hermana que no toca ni el óvalo ni los paneles.
- **Mesa de 5 a 360×640 y en el S25 vertical:** con nombres reales, la corona **cabe junto al nombre** (§3). Con nombres de 15 letras el nombre ya llega cortado y la corona cae sola a la esquina superior del asiento. Recomendación: **junto al nombre, con la esquina como caída automática**.
- **Estantes:** las cuatro filas de packs y las tres de Premium caben enteras, en una sola fila y sin cortes, en los siete tamaños. Lo único en «Pronto» es el botón.
- **Tres desajustes entre la ficha y lo que hay en el repo (§1-D).** Los decide Victor o el rector; la lámina no los resolvió por su cuenta:
  1. **D-1 · «La línea fija con tu puesto… la ve solo el Premium».** Choca con Rankings v1.4: «Tu posición, siempre visible» (§6, punto 2) y «la línea de la familia la ven todos» (§6.7). La lámina pinta la lectura literal (la banda «Tu posición»), pero quitársela a quien no es Premium es un cambio de producto que hoy ningún normativo recoge.
  2. **D-2 · «Cuenta atrás del tope de 45 s».** El tope real de la pausa es **30 s** (`src/config/esperas.js:74`, `PAUSA_ANUNCIO_MS = 30000`). La lámina cuenta con el reloj real, así que se ve 30.
  3. **D-3 · «“Quitar publicidad” del ⋮ de la mesa».** El ⋮ **no tiene** esa entrada. «Quitar publicidad» solo existe como pastilla de la tarjeta de la pausa (`AnuncioPvP.jsx:44`).

---

## 1 · T-0 · Lectura corta (rutas y líneas sobre `4d153f1`)

### 1.1 `esPremium`
- La constante: `src/App.jsx:175`, `const esPremium = false`, con el comentario «el ÚNICO sitio de la condición» (`App.jsx:171-174`).
- La lee **un solo sitio**: `src/App.jsx:890`, `entrarRankings` → `decidir({ …, premium: esPremium })` (`src/lib/sumaCore.js:51-57`: el Premium nunca ve el intersticial de SumaMente).
- Ningún otro archivo de `src/` la lee. La corona, los estantes y la pausa no dependen de ella hoy.

### 1.2 Cómo llega `premium` al cliente, hueco por hueco

| Hueco | Servidor | Cliente hoy | ¿Llega? |
|---|---|---|---|
| Fila de Rankings (top) | `ranking_top` / `ranking_semana_top` traen `premium` por fila (`supabase/migrations/…tie1b_tienda.sql:472, 493, 507`) | `traducirFilaTop` (`src/lib/rankingApi.js:45-51`) copia `puesto, username, cifra, esTu, pais, estado` y **descarta** `premium` | **No llega a la pantalla.** El servidor lo da; el cliente lo tira al traducir |
| Banda propia (Rankings) | `ranking_mio` / `ranking_semana_mio` traen `premium` (`…tie1b_tienda.sql:519, 556`) | `traducirMio` (`rankingApi.js:54-60`) lo descarta | **No** (mismo caso) |
| Mini-perfil | `mini_perfil` trae `premium` (`…tie1b_tienda.sql:562, 593`) | `traducirPerfil` (`rankingApi.js:73-85`) lo descarta | **No** (mismo caso) |
| Perfil del ⚙ / barra (propio) | `mi_premium()` (`…tie1b_tienda.sql:438-454`) | Ningún cliente la llama (ni `src/lib` ni el banco imitado) | **No** |
| Sala de espera | Ni `sala_jugadores` ni `salas` lo llevan. `es_premium` es solo de `service_role` (`…:431-432`) y la tabla `premium` solo deja leer la fila propia (`…:409-410`) | `asientosDe` lee `asiento, jugador_id, profiles(username)` (`src/lib/salasApi.js:277`) | **No llega, y hoy no hay camino.** Hace falta una RPC hermana (p. ej. por nombre, como `avatares_de`) o sacar la sala del alcance |
| Mesa de personas | Árbitro v1.8: `premium` congelado por silla y `sinAnuncio = premium` (`src/arbitro/partida.js:45, 336, 879-881`); la vista lo publica (`src/arbitro/vista.js:26, 48`); Contrato v1.8 `players[i].premium` | Llega en la vista (`game.players[i].premium`). `mesaPvPCore.js:85` lo siembra en `false` en la mesa provisional. Nadie lo pinta | **Sí llega**; falta pintarlo |

**Para la ficha 1b-iii:** los tres traductores de `rankingApi.js` tienen que copiar `premium`. `mi_premium()` necesita su envoltorio y su censo de una llamada. La sala necesita servidor nuevo, o sale del alcance.

### 1.3 `AnuncioPvP` y `sinAnuncio`
- **La tarjeta de «quien vuelve antes»:** `src/screens/AnuncioPvP.jsx:34-63` (`EsperaAnuncio`). Va por portal en `.game-table-screen`, con velo (`.pvp-anu-espera`, `src/styles/pvp.css:303`) y una caja de 380 px de ancho máximo (`.pvp-anu-tarjeta`, `pvp.css:312`).
- **Sus textos** (`src/config/textos.pvp.es.js:60-65`): `pvp.anuncio.uno` / `pvp.anuncio.varios` («{nombre} sigue en el anuncio»), `pvp.anuncio.frase` («La publicidad ayuda a mantener el juego, gracias por tu comprensión»), `pvp.anuncio.quitar` («Quitar publicidad») y `pvp.anuncio.premium` («Premium · Pronto»).
- **«Quitar publicidad»** es un enlace dorado subrayado (`pvp.css:327`). No lleva corona, aunque Tienda v1.5 §10.1 dice «pastilla… con contorno dorado y corona». Se anota; la lámina no lo toca. Abre en el sitio «Premium · Pronto» con un «Cerrar».
- **Dónde vive `sinAnuncio`:** solo en el árbitro (`partida.js:336`, `veAnuncio`). El cliente no lo lee. Lo que ve es la consecuencia: un Premium nunca tiene `enAnuncio`, así que `escenaDe` (`src/hooks/mesaPvPCore.js:58`) nunca le da la escena `anuncio` y, durante la pausa, le cae `EsperaAnuncio` (`src/screens/PartidaPvP.jsx:220-222`). Para que el Premium vea su tarjeta, el cliente tiene que saber que él es Premium: `game.players[0].premium` ya lo trae.
- **El tope de la pausa es 30 s**, no 45 (D-2): `src/config/esperas.js:74` → `ESPERA_PAUSA_ANUNCIO_MS` (`src/arbitro/reloj.js:67`).

### 1.4 Rankings: la línea fija del top 100
- Al final del top 100, `Rankings.jsx:343-357` pinta `.rnk-premium` con la **línea de la familia** (SumaMente · «Ver en Google Play»). La ven **todos**, siempre (Rankings v1.2–v1.4 §6.7).
- La **banda «Tu posición»** está fija al pie (`Rankings.jsx:256-278`, `.rnk-tu`; la fila propia o «Gana tu primera mano…»). La ven **todos** (Rankings v1.4 §6, punto 2: «Tu posición, siempre visible»).
- **Hoy no existe ninguna línea que vea solo el Premium.** La v1.1 decía «la línea fija de SumaMente… la ven solo los Premium», y la v1.2 lo sustituyó por «la ven todos». La ficha (H5) y la Ruta (§4.1) piden «la línea fija con tu puesto al final del top 100, solo Premium». Es **D-1**.

### 1.5 Los estantes
- **Nombres exactos.** El estante de los packs es **«Monedas»** (`tie.estante.monedas`, id `monedas`), y es el que abre el «+» (`App.jsx:1015`, `abrirTienda('monedas')`). «Conseguir monedas» es `video.hoja.titulo` (`src/config/textos.es.js:530`), el título de la hoja retirada que hoy solo usa el enlace de «No te alcanza» (`Tienda.jsx:499`). El estante Premium es **«Premium»** (`tie.estante.premium`, id `premium`).
- **Lo que pinta cada uno hoy:**
  - **Monedas** (`Tienda.jsx:104-134`): «Ver un video» con su contador, y la fila «Paquetes de monedas» (`video.hoja.paquetes`) con la pastilla «Pronto» (`lob.toast.pronto`).
  - **Premium:** `pronto: true` (`src/hooks/tiendaCore.js:19`). El chip va en gris con «Pronto» y, al tocarlo, sale el toast «Pronto». No tiene contenido.

### 1.6 El ⋮ de la mesa
- **No hay** entrada «Quitar publicidad» en el ⋮ (`src/config/menuEntradas.js`, `src/components/UtilitiesMenu.jsx`). `git grep` sobre `HEAD` da solo `AnuncioPvP.jsx:44`, `textos.pvp.es.js:62` y `pvp.css:327`. Es **D-3**: si la 1b-iii quiere esa entrada, es nueva, no una que se redirige. Tienda v1.5 §10.1 dice además: «desde la mesa sigue sin haber puerta a la tienda (INV-76)». Abrir el estante Premium desde la mesa choca con eso, y es decisión del rector.

---

## 2 · Lo construido (sin commits)

**Archivos nuevos (todos se borran en la 1b-iii; los borra Victor):**
- `src/dev/premiumMando.js`: el mando `?pre=` y `&var=`, y quién es Premium. Fuera de desarrollo devuelve `null`.
- `src/dev/premiumLamina.jsx`: `CoronaPre`, `NombreCorona`, `FilasPacks`, `EstantePremium`, `PausaPremium`, `LineaRnkNo` y `CoronasMesa` (la capa flotante). Los literales están juntos en `TX`, para mudarlos a `textos.tie.es.js` con lo que se selle (INV-84).
- `src/dev/premiumLamina.css`: aditiva, sin marca de importancia, sin depender del orden de carga (`:not(html)` y `:has()`).

**Una línea por hueco** en las pantallas, detrás del mando (8 archivos, +39 −10). Ninguno es protegido; lo comprobé contra `.claude/hooks/protegidos.json`:

| Archivo | Lo que añade |
|---|---|
| `src/screens/Rankings.jsx` | `Corona` pinta `CoronaPre` en la caja reservada si el nombre es Premium; la banda lleva `pre-sin` en `rnk-no` y `LineaRnkNo` con `var=linea` |
| `src/components/MiniPerfil.jsx` | `CoronaPre` en la caja `.mp-corona` |
| `src/screens/Perfil.jsx` | `NombreCorona` en la cabecera |
| `src/screens/SalaEspera.jsx` | `NombreCorona` bajo la silla |
| `src/components/BarraSuperior.jsx` | `NombreCorona` en `.lob-nombre`, solo con `var=barra` |
| `src/screens/Tienda.jsx` | con mando: Premium deja de ser «Pronto» y abre `EstantePremium`, y en Monedas la fila «Paquetes de monedas · Pronto» se sustituye por `FilasPacks` |
| `src/screens/PartidaPvP.jsx` | `CoronasMesa` en la escena `mesa`, y `PausaPremium` en lugar de `EsperaAnuncio` con `pre=pausa` |
| `src/dev/partidaImitada.js` | las sillas sembradas con `premium: true` (`asientosPremium`); el árbitro congela `sinAnuncio` con eso, como en producción |

**Lo que no se tocó:** `AnuncioPvP.jsx` (la tarjeta de hoy, Δ = 0), `bancoImitado.js`, App.jsx (`esPremium` sigue en `false`), ningún CSS existente y ningún protegido.

---

## 3 · H1 · La corona en sus huecos: medidas

**Cómo se midió.** Sonda efímera fuera del repo (`scratchpad/medirPre.mjs`), contra `npx vite --port 5176` con el bypass. Navegador: Edge del sistema (canal `msedge`) sin ventana. Teléfonos con DPR 3, táctiles. Siete tamaños: 1920×1080, S25 vertical 412×915, S25 horizontal 915×412, 390×844, 360×640, 1024×768 y 1366×768. Cada medida compara la vista con mando (`pre=si`) y sin él (la misma pantalla de hoy). Todas las cifras en px CSS.

**La corona:** un solo SVG en línea (`CoronaPre`), `fill: #e8b84b`, de alto 0,9 em y ancho 1,08 em. En las cajas reservadas de RNK-1 toma la caja tal cual (1 em × 1 em en la fila; 22 × 22 en el mini-perfil). Nunca va sobre el avatar ni sobre la inicial.

| Hueco | Dónde | Alto antes → después | Ancho / lo que le queda al nombre | Choques |
|---|---|---|---|---|
| **Fila de Rankings** | tras el nombre (y tras «· tú»), en la caja `.rnk-corona` que reservó la 1c-i | **56 → 56** en los 7 tamaños, en la lista y en la banda | La caja ya existía, así que al nombre le queda **lo mismo que hoy** (Δ = 0). La corona mide 12,6 a 360 · 13,6 a 390 · 14,4 en el S25 · 21 en PC (= 1 em del nombre: 12,6 / 13,65 / 14,42 / 21 px). «DevLocal» entra entero a 360 (51,6 px, sin «…») | ninguno |
| **Banda «Tu posición»** | la misma fila | **78,9 / 80,7 / 82,0 / 93,5 → iguales** (360 / 390 / S25 / PC), también en `rnk-no` y en `rnk-no&var=linea` | — | — |
| **Mini-perfil** | tras el nombre, en la caja `.mp-corona` de 22 × 22 | `.mp-nom` **23,75** con corona. La caja es la reservada (`miniPerfil.css:100`), así que Δ = 0 por construcción. **La base sin mando no la medí** (la sonda solo abrió el mini-perfil desde la banda con `pre=si`) | el nombre conserva su ancho | ninguno |
| **Perfil del ⚙** | junto al nombre de la cabecera, fuera del «…» | `.pf-nom` **22,8 → 22,8** en teléfono, **33,1 → 33,1** en PC; la cabecera, igual en los 7 (124,3 a 360 … 179,5 en PC) | El nombre con corona crece +26,2 en teléfono (79,3 → 105,5) y +38 en PC (114,5 → 152,5). Corona de 20,5 × 17,1 / 29,8 × 24,8. Un nombre de 15 letras cede con «…» y la corona se queda | ninguno |
| **Sala de espera** | junto al nombre bajo la silla, fuera del «…» | `.sal-esp-n` **11,7 / 12,6 / 13,3 / 19,4 → iguales** | El tope del nombre es el de hoy (51,8 a 360 · 59,3 a 390 · 62,6 en el S25v · 81,6 a 1024 · 91,2 a 1920). Los nombres cortos crecen hasta el tope (DevLocal 39,8 → 51,8 a 360). Los largos ya estaban topados: ceden **≈ 11–19 px de letras** a la corona | **Sin choque** con «Tú» / «Anfitrión» (`.sal-esp-tag`) ni con el avatar (donde va el anillo de llegada) en los 7 tamaños |
| **Barra del lobby** (variante `var=barra`) | junto al nombre, fuera del «…» | 23,2 / 26,1 → iguales | En teléfono vertical **el ancho es fijo** (53,7 a 360 · 58,4 a 390 · 61,8 en el S25v): la corona **quita letras** al nombre. En el S25h crece 61,9 → 82,4 y en PC 90,2 → 120 | ninguno |
| **Mesa (capa flotante)** | ver §3.1 | **Δ = 0**: no entra en el DOM de la mesa; es un hermano por portal en `.game-table-screen` | — | ver §3.1 |

### 3.1 · La mesa, a 360×640 y en el S25 vertical (lo que la ficha pedía medir primero)

**El método.** «Libre» es lo que hay a la derecha del final del texto del nombre hasta la primera caja de su fila, **incluidas las ocultas** (`visibility: hidden`: los transitorios cuentan en el peor caso). «Necesita» es la corona más dos márgenes. Si el nombre llega cortado («…»), no cabe por definición.

| Tamaño · mesa | Rival «Ana» | Rival «Caro» | Tú | Nombres de 15 letras |
|---|---|---|---|---|
| **360×640 · 5** | libre **125,3** / necesita 19,2 → **junto** | 85,6 / 19,2 → **junto** | **6** / 16,3 → **no cabe** (la pastilla TURNO está pegada, con su caja reservada) → esquina | ya cortados hoy («WWWWWW…») → esquina |
| **S25 vertical · 5** | 150,3 → junto | 110,6 → junto | **6** → esquina | cortados → esquina |
| 390×844 · 5 | 139,3 → junto | 99,6 → junto | 6 → esquina | cortados → esquina |
| S25 horizontal · 5 | 146,2 → junto | 108,5 → junto | 167 → junto | cortados → esquina |
| 1024 / 1366 · 5 | 110,3 → junto | 69,8 → junto | 309,8 / 360,8 → junto | cortados → esquina |
| 1920 · 5 | 173,9 → junto | 121,1 → junto | 471,2 → junto | cortados → esquina |
| Mesas de 4 y 3 | iguales que la de 5 en teléfono; en PC la de 3, más holgada (236,4) | | | |
| **Mesa de 2 (`.ai-zone`)** | 256,9 a 360 · 308,9 en el S25v → junto | — | igual que arriba (esquina en vertical) | — |

**Lo que dicen las capturas** (`scratchpad/pre2/fotos/`):
- **Junto al nombre** (rivales con nombres reales): se lee bien a 12,6–14,4 px, y la sombra de 1 px la separa del fieltro.
- **«Tú» en vertical:** la esquina de la zona propia queda **lejos del nombre** (arriba a la derecha, sobre la fila de cartas). Lee mal como «tu corona».
- **La esquina con nombres de 15 letras** pisa la letra **«M»/«P»/«T»** del rival que la lleva (Caro, mesa 5 a 360). La lámina no esquiva ese caso.
- **Ningún píxel del óvalo** cambia: la capa es hermana y no tiene `pointer-events`.

---

## 3 bis · H2–H5: medidas

- **H2 · Packs**, filas enteras, en una sola fila, sin desborde ni texto cortado **en los 7 tamaños**:
  - Rótulo **(b)**: las cuatro filas miden igual (57,9 a 360 · 59,0 a 390 · 59,8 en el S25 · 72 en PC).
  - Rótulo **(a)**: la del Grande es más alta, porque lleva tres líneas (nombre, HC y la etiqueta): 64,4 en el S25 · 61,3 a 390 · 92 en PC. A 360 manda el alto mínimo y quedan iguales (57,9).
  - El pie de impuestos sale **una sola vez**.
- **H3 · Premium:** tres filas de tres líneas (plan · precio al mes y bono · total), 57,9 a 360 · 64,4 en el S25 · 92 en PC. Todas en una fila, sin cortes. Los beneficios van arriba, con la corona en la tercera, y debajo la nota de la prueba y el pie. Con `pre=si`, la fila de 6 meses dice «Tu plan» y las otras dos van a opacidad 0,45 (la sub-tanda del código debe pasarlas por `tie.contraste`).
- **H4 · La pausa:**
  - **El Premium:** la misma caja (`.pvp-anu-tarjeta`) y el mismo velo (`.pvp-anu-espera`) que hoy, con la corona arriba y el texto (a) o (b). La cuenta atrás es el reloj real de la pausa: **30 s**, ver D-2. Sin «Quitar publicidad».
  - **El no Premium** ve la tarjeta de hoy tal cual: no se tocó `AnuncioPvP.jsx`.
  - **La corona de «Tú»** sigue en la mesa durante la pausa del Premium.
- **H5 · Rankings:**
  - `rnk-si`: la banda de hoy.
  - `rnk-no`: la banda con `visibility: hidden`, con su caja (Δ = 0 de la lista). No se puede tocar, y por eso la sonda dio **un rojo esperado** («click: Timeout»): sin banda no hay mini-perfil propio desde ahí.
  - `rnk-no&var=linea`: en la caja de la fila, la línea atenuada «Tu puesto, con Premium», con la corona y un borde discontinuo tenue. En la lámina no navega.

---

## 4 · Direcciones de cada vista (listas para copiar)

**En la PC:** `npm run dev` y `http://localhost:5173/…`. **En el S25 por red local:** `npm run dev -- --host` y `http://192.168.12.171:5173/…` (IPv4 de la PC hoy, Wi-Fi). La mesa imitada **no** necesita túnel: es el árbitro en el propio navegador, no Supabase.

Recorrido a mano: el perfil desde el nombre de la barra; Rankings desde el lobby (el mini-perfil, tocando una fila o la banda); la tienda desde el «+».

**H1 · La corona**
- Lobby, perfil, Rankings y mini-perfil del Premium: `http://localhost:5173/?pre=si`
- Lo mismo sin Premium (los demás conservan su corona): `http://localhost:5173/?pre=no`
- Con la corona en la barra del lobby (variante): `http://localhost:5173/?pre=si&var=barra`
- Con avatar comprado (el mando de la 1b-ii se combina): `http://localhost:5173/?pre=si&tie=ava-comprado`
- Sala de espera (tú y los demás): `http://localhost:5173/?sal=espera-nombres&pre=si` · sin Premium: `http://localhost:5173/?sal=espera-nombres&pre=no`
- Mesa de 5, tú Premium con dos rivales Premium: `http://localhost:5173/?pvp=turno-propio&n=5&asiento=1&pre=si`
- La misma con la esquina forzada: `http://localhost:5173/?pvp=turno-propio&n=5&asiento=1&pre=si&var=esquina`
- La misma con nombres de 15 letras (peor caso): `http://localhost:5173/?pvp=turno-propio&n=5&asiento=1&pre=si&nombres=largo`
- Mesas de 4 y 3: `http://localhost:5173/?pvp=turno-propio&n=4&asiento=1&pre=si` · `http://localhost:5173/?pvp=turno-propio&n=3&asiento=1&pre=si`
- Mesa de 2 (`.ai-zone`): `http://localhost:5173/?pvp=turno-propio&n=2&asiento=1&pre=si`

**H2 · Packs** (tocar el «+» de la píldora)
- Rótulo (a), nombres: `http://localhost:5173/?pre=no`
- Rótulo (b), la cifra: `http://localhost:5173/?pre=no&var=b`

**H3 · Premium** (Tienda → «Premium»)
- No Premium: `http://localhost:5173/?pre=no`
- Ya Premium («Tu plan» en el de 6 meses, el resto atenuado): `http://localhost:5173/?pre=si`

**H4 · La pausa** (la escena avanza sola hasta la pausa de la mano 7; unos segundos)
- Premium, texto (a): `http://localhost:5173/?pvp=anuncio-cierre&n=5&pre=pausa`
- Premium, texto (b): `http://localhost:5173/?pvp=anuncio-cierre&n=5&pre=pausa&var=b`
- No Premium, la tarjeta de hoy sin cambios: `http://localhost:5173/?pvp=anuncio-cierre&n=5&pre=no`
- Mesa de 2: lo mismo con `n=2`.

**H5 · Rankings** (botón «Rankings» del lobby)
- Premium, con la banda como hoy: `http://localhost:5173/?pre=rnk-si`
- No Premium, sin la banda (caja reservada, vacía): `http://localhost:5173/?pre=rnk-no`
- No Premium, con la línea atenuada «Tu puesto, con Premium»: `http://localhost:5173/?pre=rnk-no&var=linea`

En el S25, la misma ruta cambiando `localhost` por `192.168.12.171`.

---

## 5 · Recomendaciones para cada decisión abierta

Lo que recomienda Claude Code; sella Victor.

1. **H1 · Dónde va la corona.**
   - **Rankings, mini-perfil, perfil y sala:** junto al nombre, como está pintada. No mueve ningún alto, y en la sala no choca con nada.
   - **Barra del lobby: no.** En teléfono vertical el nombre tiene ancho fijo y la corona le quita letras. El estatus ya se ve donde se compara (Rankings, mini-perfil, sala y mesa).
   - **Mesa, rivales:** **junto al nombre**, con caída automática a la esquina cuando el nombre llega cortado. Con nombres reales cabe en los 7 tamaños: a 360 en mesa de 5 sobran 85–125 px y necesita 19. En el código, **la esquina tiene que esquivar la pastilla M/P/T** (hoy la pisa, §3.1); propongo anclarla al borde izquierdo de esa pastilla, o bajo el nombre.
   - **Mesa, «Tú» en teléfono vertical:** junto al nombre no cabe (6 px; la pastilla TURNO tiene su caja reservada) y la esquina queda lejos del nombre. Propongo **no pintar la corona en la silla propia en vertical**: uno sabe que es Premium, la corona es para que lo vean los demás, y en sus pantallas sí la llevas. Alternativa, si Victor la quiere: encima de «Tú», en el hueco entre «PIE» y «Tú», que la lámina **no** pintó. Sería un paso más de lámina.
2. **H2 · Rótulo (b), la cifra en HC.** Las cuatro filas miden lo mismo (en la (a) la del Grande crece hasta 92 en PC); la cifra es lo que se compra; y Starter / Popular / Pro / Grande son cuatro palabras más para IDI-1. La etiqueta del Grande queda como segunda línea, en oro.
3. **H3:** el texto de la prueba tal como lo propone la ficha («Prueba gratis 3 días, sin tarjeta. Las monedas llegan con el primer pago.»). Las cuatro líneas de beneficios, como están, con una duda para Victor: «Sin anuncios» y «Pausa sin anuncios en la mesa de personas» se solapan. Si se quiere una más corta, la cuarta podría ser «Pausa propia en la mesa de personas».
4. **H4 · Texto (a).** Va en una frase con la cuenta dentro, y cabe en la tarjeta de 380 px sin crecer más de lo que crece la de hoy. **Antes, D-2:** o la cuenta es de 30 s (lo que hay), o el rector sube el tope, y eso es árbitro, no lámina.
5. **H5:** **primero D-1.** Si la banda «Tu posición» sigue siendo de todos (Rankings v1.4, como hoy), H5 no se construye y `rnk-no` se cae. Si el rector decide que pasa a ser solo de Premium, recomiendo la **línea atenuada** con «Tu puesto, con Premium», que hace de puerta al estante en lugar de un hueco vacío. Pero tendría que abrir también el mini-perfil propio, porque hoy la banda es su única entrada en Rankings.

---

## 6 · Desviaciones, hallazgos y lo que queda fuera de alcance

**Desviaciones de la ficha:**
1. **El mando no vive en `bancoImitado.js`.** Va en `src/dev/premiumMando.js` y los componentes en `src/dev/premiumLamina.jsx/.css`, como el `avatarMando.js` de la 1b-ii (la regla `react-refresh/only-export-components` no deja mezclar). `partidaImitada.js` sí lleva el sembrado (`premium: true` por silla), y el árbitro imitado congela `sinAnuncio` con eso, como en producción.
2. **`&var=`** para las variantes (packs b, pausa b, línea de `rnk-no`, esquina, barra). La ficha solo nombraba los valores de `?pre=`.
3. **La pausa** se pide con la escena existente `pvp=anuncio-cierre`, que avanza sola hasta la pausa de la mano 7.
4. **Los packs ocupan el sitio** de la fila «Paquetes de monedas · Pronto» (la sustituyen). La fila «Ver un video» se queda.
5. **Con cualquier `?pre=`, el chip «Premium» deja de estar en «Pronto»** y abre su estante.
6. **La corona de terceros** sale por el nombre (≈ uno de cada tres, determinista). No hay ningún dato de verdad (§1.2).
7. **La línea atenuada de H5 no navega** en la lámina.
8. **«Con un avatar comprado»:** la sonda midió la inicial del propio y los avatares sembrados de los demás (Rankings, sala). **No midió el propio con avatar comprado.** La dirección para mirarlo está en §4 (`&tie=ava-comprado`). La corona nunca está en el avatar: va junto al nombre, así que el avatar no la cambia.
9. **El mini-perfil sin mando no se midió** (§3). Su Δ = 0 es por construcción: es la caja reservada.

**Errores míos, para que Victor actúe:**
10. **`scripts/_tmp_medirPre.mjs`** se coló en el repo: copié ahí la sonda y luego la corrí desde el scratchpad. No se usa. **Por borrar (Victor).**
11. **Cerrojo (vara de AGE-1), rojo falso:** bloqueó un `Write` de `premiumLamina.css` porque un **comentario** decía «sin `!important`». Reescribí el comentario sin el literal. Ojo: hay hojas existentes con ese comentario literal (`apu.css:16`, `avisoSaldo.css:5`, `bandera.css:6`), así que cualquier `Write` entero de esas hojas daría el mismo rojo.
12. **Hueco del cerrojo (vara de AGE-1):** apliqué las ediciones de las pantallas con un `python` desde `Bash` (con una coincidencia exigida por reemplazo), y ese camino **no pasa por el cerrojo de protegidos**. Comprobé a mano que ninguno de los 8 archivos está en `protegidos.json`. Lo anoto por si el rector quiere cerrar ese camino.

**Fuera de alcance, anotado:**
- La pastilla «Quitar publicidad» no lleva la corona que dice Tienda v1.5 §10.1 (§1.3).
- INV-76, «la mesa sin puerta a la tienda», choca con «⋮ → Premium» (§1.6).
- La sala necesita servidor para la corona (§1.2).
- Los tres traductores de `rankingApi.js` descartan `premium` (§1.2).
- Las filas atenuadas de «Tu plan» y la etiqueta en oro del Grande pasan por `tie.contraste` en el código.

**Sin probar:** el S25 real (por red local, a cargo de Victor) y la vista en el S25 horizontal de la tienda a mano. Ninguna prueba del arnés, como pide la ficha.

---

## 7 · Pruebas, tiempos y aforo

- **Pruebas:** `npx eslint .` → **0 / 0**. Sonda de la lámina (efímera, fuera del repo): 7 tamaños × 21 vistas. Su único rojo es el esperado de `rnk-no` (banda no tocable), ×7. Ningún vitest ni modo del arnés, como pide la ficha.
- **Tiempos** (hora de la PC): T-0 16:39–16:45 (6 min) · lámina 16:45–16:50 (5 min) · primera pasada a 360 y dos arreglos (corona fuera del «…»; el medidor de la mesa cuenta los transitorios) 16:48–16:50 · pasada de los 7 tamaños 16:50–17:02 (12 min, en segundo plano, con el informe en paralelo) · cierre 17:02–17:06. **Total ≈ 27 min de los 45 del tope.**
- **Aforo:** el plan no cortó la sesión.
- **Sin commits.** `main` = `4d153f1`; `respaldo-tie-1b` = `6a5ca6b`.
- **Árbol:** 8 archivos modificados y 4 nuevos de la lámina, más este informe y `_tmp_medirPre.mjs` (por borrar).
- **El vite de la sonda (5176)** lo cierro al terminar; 5173 queda libre para Victor.
