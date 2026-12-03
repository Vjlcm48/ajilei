# AJILEI · TIE-1b · Fase 0 · Informe v1.0

**Fecha:** 2026-12-01 · **Ejecuta:** Claude Code · **Rector:** Claude (chat) · **Decide:** Victor
**Árbol:** `59d8b1d` (main limpio). Solo lectura: sin migraciones, sin `db push`, sin commits. El único archivo nuevo del repo es este informe. La medición de §2.1 se hizo con una sonda en el scratchpad de la sesión, fuera del repo (vite dev con bypass en el puerto 5187, el Chromium del arnés).

---

## §1 · Lo que hay

### 1.1 · Lo que dejó TIE-1 1a

**Servidor** (`supabase/migrations/20261031150000_tie1a_inventario.sql`):

| Pieza | Líneas | Firma y devolución |
|---|---|---|
| Tabla `inventario` | :50-60 | `(jugador_id uuid → auth.users on delete cascade, tipo text, articulo text, tono text null, en_uso bool, adquirido_en timestamptz)`, PK `(jugador_id, tipo, articulo)`. **CHECK `inventario_tono_chk`** (:59): `tono in ('claro','actual','oscuro')` |
| Índice «uno en uso por tipo» | :63-64 | `unique (jugador_id, tipo) where en_uso` |
| RLS | :355-363 | lectura propia (`inventario_propio_select`); sin políticas de escritura; `grant select` a `authenticated` |
| `inventario_tipo_valido(p_tipo text) → boolean` | :78-83 | `p_tipo in ('tapete')` |
| `precio_articulo(p_tipo, p_articulo) → integer` | :89-104 | `case p_tipo when 'tapete' then case p_articulo …`; `null` = no se vende |
| `articulo_con_tonos(p_tipo, p_articulo) → boolean` | :109-114 | solo `tapete` grafito/azul/vinotinto |
| `articulo_gratis(p_tipo, p_articulo) → boolean` | :120-125 | solo `tapete` verde |
| `comprar_articulo(p_tipo text, p_articulo text, p_tono text default null) → text` | :143-229; **cuerpo vigente** en `20261104170000_mot1_dinero.sql:174-260` | cobra con `aplicar_movimiento(uid, 'compra', -precio, 'compra:<uid>:<tipo>:<articulo>', 'inventario', …)` (:232-235 de ese archivo) |
| `usar_articulo(p_tipo text, p_articulo text) → text` | :238-276 | |
| `elegir_tono(p_tipo text, p_articulo text, p_tono text) → text` | :285-323 | |
| `mi_inventario(p_tipo text default null) → setof public.inventario` | :333-346 | `security invoker` |
| Permisos | :366-379 | las cuatro de catálogo, sin `execute` para nadie; las cuatro del cliente, a `authenticated` y `service_role` |

- **¿Un `tipo` nuevo sin cambiar las RPC?** Sí en la lógica: las tres que escriben solo consultan las cuatro funciones de catálogo, y `mi_inventario` filtra por texto. Pero entrar un tipo exige `create or replace` de **las cuatro funciones de catálogo** (son `case` cerrados) y, para avatares, **cambiar el CHECK de :59** (los tonos de piel no son `claro/actual/oscuro`).
- **El tope literal de `comprar_articulo`: la ficha lo da por pendiente de ARN-4 y ya no existe.** MOT-1 1d-ii lo movió a `limite_dinero('comprar_articulo')` = 30 (`20261104170000_mot1_dinero.sql:76`, uso en :193); la versión vigente de `limite_dinero` es la de `20261121150000_tut1_guiada.sql:110-127` (:124).
- El tipo de libro `compra` existe desde ECO-1 1a; la lista vigente de `movimientos_tipo_chk` es `20261121150000_tut1_guiada.sql:48-56`.

**Cliente:**

| Pieza | Ruta y líneas | Genérico o sabe que es un tapete |
|---|---|---|
| Estantes | `src/hooks/tiendaCore.js:10-16` (`ESTANTES`: monedas, tapetes, y reversos/avatares/premium con `pronto: true`); `normalizarEstante` :20-22 | genérico |
| Pintura de los estantes | `src/screens/Tienda.jsx:47-76` (`Estantes`; «Pronto» en :71 y toast en :352) | genérico |
| Estante Monedas | `Tienda.jsx:78-109`; la fila «Paquetes de monedas» en «Pronto» es :102-106 | genérico |
| Lista, pastilla, selector de tono | `Tienda.jsx:113-121`, `:123-153`, `:155-175` | **tapete**: `TAPETES`, `TONOS`, `conTonos` (:16), `estaComprado` (:14), `<Vitrina tapete=…>` |
| Ventana de compra | `Tienda.jsx:179-223` | genérica (lee `tap.nombre`, `tap.precio`) |
| Pantalla | `Tienda.jsx:225-374`; ramas por estante :351-371 (solo `monedas` y `tapetes`) | `articulo` es un id de tapete (:239, :360) |
| `vistaArticulo` | `tiendaCore.js:57-74` | **tapete** (`tapetePorId`, `esGratuito`, `conTonos`) |
| `trasCompra`, `teQuedaran`, `TOPE_COMPRA_MS` | `tiendaCore.js:82-94` | genéricos |
| Vitrina (props) | `src/components/Vitrina.jsx:31` `{ tapete, tono = null, tamano = 'grande', className = '', pozo = '1.200' }`; tres tamaños :24-26 | **tapete**. Pinta tres cartas **de cara** (:6-8, :47-51), ningún dorso |
| API | `src/lib/tiendaApi.js:34-51` | genérica por `tipo` (por defecto `'tapete'` en :44) |
| Canal | `src/lib/controlTapetes.js:26` `const TIPO = 'tapete'`; `crearControlTapetes` :28-89 | **tapete** (verde por defecto, `normalizarTapete`, `desdeInventario`, que descarta `tipo !== 'tapete'` en `src/hooks/tapetesCore.js:53`) |
| Hook | `src/hooks/useTapetes.js:49-52` (`useTapetes` = `useSyncExternalStore`); `useTapeteEnMesa` :67-76 pone `data-tapete`/`data-tapete-tono` en `<body>` | genérico en `useTapetes`; tapete en la mesa |
| Creación del canal | `src/App.jsx:395-398` (uno por carga, en la entrada); Tienda diferida `src/App.jsx:92` + `src/lib/trozos.js:21` | |
| Textos | `src/config/textos.es.js` (claves `tie.*`, 26, hasta :723) | **en la entrada**, no en archivo propio |
| `tapetes.css` / `luz.css` | 8 tokens por bloque `:is(body, .vit)[data-tapete=…]` (`tapetes.css:129-206`, tonos :297-355, `--luz-k` :357-358; base verde en `src/styles/theme.css:42-74`, `--luz-k: 1` en `luz.css:46`) | |
| Modo `diagDSK tienda` | `scripts/diagDSK.mjs:499` (en `MODOS_PREVIEW`) | |

**`ajilei.tapetes.comprados`:** nada lo lee. Se nombra en `src/config/tapetes.js:77` y solo se borra (`src/hooks/useTapetes.js:27`). **Un instrumento aún lo escribe:** `scripts/tab/tab.mjs:1062` siembra la clave con los cinco tapetes; es inerte (nadie la lee) y se borra al arrancar, pero es código muerto del arnés.

### 1.2 · Reversos (1b-i)

- **Dónde se pinta:** un solo componente, `src/components/PlayingCard.jsx:10-15`: con `faceDown` (o `card.dorso` en PvP, :6-10) pinta `<img src={reversoUrl}>` con `reverso_carta_mesa.svg?no-inline` (:3), `object-fit: cover` inline (:13). El respaldo `.card-back { background: #41101c; border: 2px solid rgba(gold, .45) }` vive en `src/styles/playingCard.css:56-59`. **Es un recurso SVG, no tokens, y en hojas NO protegidas.**
- **Los otros dorsos son la «baraja de la casa»:** mazo, voladora y abanico pintan `reverso_carta.svg` por `background` en `gameTable.css:642`, `:664`, `:1080` (**protegido**), y `src/styles/rev.css:21-24` les pisa la imagen con la copia de mesa. Por Tienda §8 se quedan en vinotinto: no hay que tocarlos. Fuera de la mesa, el original en `Portada.jsx:11`, `SalaEspera.jsx:3` y `:612-614`, y la copia de mesa en `SorteoMesa.jsx:10` y `:176`. Ficheros: `src/assets/cards/reverso_carta.svg` y `reverso_carta_mesa.svg`; no hay otro (`baraja.svg` no existe).
- **Los caminos de render** (`src/components/GameTable.jsx`):
  - jugador: `renderPlayerCards` :2149-2197. Boca abajo solo en dos ventanas: cartas 3-5 del reparto (`DEAL_3`, :2172-2179) y reposición tras el descarte hasta voltearse (:2162). El resto del tiempo, de cara.
  - rivales: `renderOpponentCard(seat, i)` :2123-2147, que va a `OpponentPanel` por `renderCard` (`GameTable.jsx:2343`; `OpponentPanel.jsx:113-118`) en las mesas 5/4/3 y en la 2 apaisada, y a `.ai-zone` (`GameTable.jsx:2246`) en la mesa 2 vertical.
- **El pendiente del 25-sep («las del humano difieren de las de las IAS»): ya no existe.** REV-1 lo midió (`docs/reportes/AJILEI_REV-1_Fase0_Informe_v1.0.md:15`, :24): era el encaje `cover` en la caja 0,70 del humano. Lo cerró la copia de mesa 1005×1420 (`rev.css:1-6`). Hoy **las dos rutas comparten componente y archivo**: no son distinguibles en el código. La única diferencia es la proporción de la caja (§2.1).
- **La mesa de personas.** La vista (Contrato v1.7 §4, `docs/AJILEI_MOT-1_Contrato_v1.0.md:271-302`) trae por asiento nombre y estado, no un cosmético. El árbitro ya lee los perfiles al cargar las sillas: `supabase/functions/partida/index.ts:66-69` (`sala_jugadores … profiles(username)`, con service role) → `sillaDeFila` (`supabase/functions/partida/nucleo.js:143-147`) → `name` en la vista (`src/arbitro/vista.js:29`). En el cliente, `asientosDe` (`src/lib/salasApi.js:274-293`) solo lo usa la Sala de espera (`SalaEspera.jsx:246`), y `profiles` es legible por todo autenticado (`0001_sup2a_identidad.sql:184-187`) **pero por columnas**: `grant select (id, username, pais, estado)` (`20261103150000_arn4c_profiles_columnas.sql:13-14`, INV-83). Las dos vías, en §3 D-1.
- **Pintar el reverso de un rival no toca un protegido:** la carta del rival la monta `PlayingCard` desde `renderOpponentCard`; `opponentPanel.css` solo da caja (`:114-118`, `:169-175`) y posición, ninguna imagen. Basta una prop en `PlayingCard`.
- **Tokens de los tapetes:** en §2.2.

### 1.3 · Avatares (1b-ii)

- **`profiles` no tiene columna de avatar** (columnas: `id, username, created_at, updated_at` en `0001_sup2a_identidad.sql:29-34`; `pais, estado, nombre_cambiado_en` en `20261030013000_cfg1b_perfil.sql:36-39`; `origen, origen_datos` en `20261116120000_med1a_eventos.sql:182-184`). `src/lib/perfilApi.js:16` lee `'id, username, pais, estado'`.
- **Ningún componente acepta una imagen;** solo `inicial` (prop en `MiniPerfil.jsx:86` y `Perfil.jsx:53`; en los demás, `inicialDe(username)`, `salaEsperaCore.js:37`). El único gancho preparado es CSS: `.sal-esp-av img { … } /* [AVA-1] */` (`src/styles/salas.css:956`).

| Sitio | JSX | Clase | Tamaño (CSS) |
|---|---|---|---|
| Perfil, cabecera | `Perfil.jsx:190` | `.pf-av-grande` | max(72px, 17u) = 72-102 px (`perfil.css:49`) |
| Perfil, fila «Avatar» | `Perfil.jsx:209` | `.pf-av-mini` | max(26px, 6,4u) = 26-38,4 px (`perfil.css:50`) |
| Perfil, rejilla de avatares | `Perfil.jsx:58`, :61-63 (7 huecos) | `.pf-av-celda .pf-av` | 82 % de una celda ≥ max(64px, 16u) (`perfil.css:103`, :119) |
| Barra superior (lobby, salas, sala de espera, PvP) y ⚙ | `BarraSuperior.jsx:162`; `HojaContenido.jsx:152` | `.lob-avatar` | 8,7u = 27,8-52,2 px (`lobby.css:195-197`, `salas.css:203-205`). **Pinta una silueta (`IconoUsuario`), no la inicial** |
| Sala de espera, sillas | `SalaEspera.jsx:652-653` | `.sal-esp-av` | 0,72 × `--silla`: 21,9-41 px (`salas.css:939-940`, :755; variantes :1212, :1234) |
| Rankings, fila | `Rankings.jsx:124` | `.rnk-av` | 34,72 px fijo (`rankings.css:21-22`, :156-158) |
| Mini-perfil y victoria | `MiniPerfil.jsx:146`; victoria `GameTable.jsx:2625-2632` | `.mp-av` | 72 px; 64 px apaisado ≤ 520 de alto (`miniPerfil.css:68`, :197, :207) |
| Mesa | — | — | no hay avatar (las letras M/P/T son insignias de Mano/Pie/Turno) |

`u = clamp(3.2px, 1vmin, 6px)` (`lobby.css:66`, `salas.css:56`, `miniPerfil.css:28`). **El tamaño máximo pintado es 102 px CSS** (cabecera del perfil); a DPR 3, 306 px de dispositivo: la vara 256/128/96/64/48 se queda corta en esa cabecera y en la victoria (72 px → 216).

- **Huecos de RNK-1:** avatar = el círculo con la inicial en fila y mini-perfil; no hay prop de imagen. Corona en §1.4.
- **Recursos (no están en el repo).** Estimación sin los archivos, que hay que confirmar con ellos: estático WebP 512 de ilustración ≈ 30-60 KB y 128 ≈ 5-10 KB → 48 × (512 + 128) ≈ 1,7-3,4 MB; animado WebP de 4 s a 512 ≈ 0,5-1,5 MB → 6 ≈ 3-9 MB (y hasta 48 con la producción bajo pedido). Ninguno entra en `1.8b` si se piden por URL, a demanda. **Lo que el script de exportación le pide a Victor:** una carpeta de PNG con nombre `<personaje>_<tono>.png` (12 × 4), lienzo cuadrado, la cara centrada en un margen común (el recorte es circular: lo que quede fuera del círculo inscrito se pierde), salida WebP 512 y 128 (y 256 si se acepta lo de arriba); los animados ya en WebP de 4 s, solo se renombran.
- **«Pendiente»:** `inventario` no tiene columna de estado (:50-60). Pero «pendiente» no es del jugador sino del catálogo: Tienda §6 (`docs/AJILEI_Tienda_v1.5.md:130-131`) dice que cada animado se produce una vez y queda para todos. Recomendación en D-4.
- **Animado = estático + diferencia:** `comprar_articulo` no lo expresa. `precio_articulo` es `immutable` y no puede mirar lo que el jugador ya tiene; la clave del libro es una por `(tipo, articulo)` y la PK impide dos filas del mismo personaje. Recomendación en D-5.

### 1.4 · Premium y packs (1b-iii)

- **`esPremium = false`** vive en `src/App.jsx:166-170` y **tiene un solo lector:** `entrarRankings` → `decidir({ … premium: esPremium })` (`App.jsx:864`, `src/lib/sumaCore.js:51-57`). Contra la ficha:
  - **La línea fija del top 100 no lo lee:** la ven todos (Rankings v1.2 §6.7; `Rankings.jsx:336`, `.rnk-premium` es solo el nombre del hueco).
  - **No hay «Quitar publicidad» en el ⋮ de la mesa** (`src/config/menuEntradas.js`, `UtilitiesMenu.jsx`: ninguna entrada). Solo existe en la pausa de anuncios de PvP, `src/screens/AnuncioPvP.jsx:44-55`, que abre «Premium · Pronto» con estado local y **no lee `esPremium`**.
  - **La pausa de PvP la decide el servidor:** `asientos[i].sinAnuncio` (`src/arbitro/partida.js:332`), que hoy se crea siempre en `false` (`partida.js:875`); Contrato §6 «Publicidad» (`docs/AJILEI_MOT-1_Contrato_v1.0.md:477-489`). Es un segundo lector, en el árbitro.
- **No existe ninguna columna Premium** (§1.3).
- **Corona:** dos huecos reservados e invisibles. Rankings: `Corona()` en `Rankings.jsx:85-91`, usada en :128; CSS `rankings.css:211` (1em de una fila de 3,5u = 11,2-21 px, `visibility: hidden`). Mini-perfil: `MiniPerfil.jsx:77-83`, usada en :149; CSS `miniPerfil.css:100` (22 × 22 px). **Faltan** en perfil, lobby/barra, sala de espera y mesa. En la mesa, el nombre del rival vive en `OpponentPanel` (CSS protegido): la corona tiene que ir en capa flotante anclada al panel, o en `.ai-zone` por una hoja no protegida; Tienda §5.3 (`Tienda_v1.5.md:110`) pide medir antes el nombre a 360 px en mesa de 5.
- **Packs:** `movimientos_tipo_chk` vigente (`20261121150000_tut1_guiada.sql:49-56`) tiene 15 tipos; **`compra` ya existe y es el gasto de la tienda** (negativo, `mot1_dinero.sql:233`). Un pack necesita un tipo nuevo de abono (p. ej. `pack`).
- **Contra la ficha: un tipo nuevo NO entra en «entró en bruto» sin tocar la semana.** La lista de abonos sueltos está escrita en dos sitios: el predicado del índice `movimientos_semana_idx` (`20261128150000_rnk2_semana.sql:94-98`) y la función `semana_fortunas` (:143-144 y :177). Rankings v1.4 §5 (`docs/AJILEI_Rankings_v1.4.md:216`) lo dice igual: el pack entra en los dos sitios cuando nazca su tipo. Además, **es una decisión, no un detalle**: ¿un pack comprado cuenta como «entró» en la semana de «Las grandes fortunas»? Rankings v1.4 §5 ya lo da por sí.
- **El estante Monedas** es la hoja de antes (`Tienda.jsx:35-38`, :78-109): fila de video (:88-101) y fila de paquetes en «Pronto» (:102-106). Los packs entran sustituyendo :102-106 por cuatro filas (precio en dólares, HC, pie de impuestos), con el botón en «Pronto».
- **Pasarela:** la ficha dice Stripe; `docs/AJILEI_Tienda_v1.5.md` §4 (:84-94), §5 (:100-102) y §9 (:178-188) dicen **Paddle y cripto (USDT)**, y `docs/AJILEI_Pasarelas_v1.0.md` **no existe** en `docs/`. Nada de lo de esta campaña depende de cuál sea, pero el pie de impuestos y el «neto» sí.

### 1.5 · Peso y arnés

- **`1.8b` = 180,4 KiB** (184.738 B), dato de `docs/reportes/AJILEI_NOC-1_T1_Informe_v1.0.md:20` y :136; techo 200 (`scripts/arnes/pesoCore.mjs:21`). No se re-midió (no se construyó).
- **Lo diferido de la tienda:** la pantalla (`trozos.js:21`; precargada desde el lobby, `trozos.js:51`). **En la entrada:** el canal (`controlTapetes.js`), la API (`tiendaApi.js`), el almacén (`useTapetes.js`), `config/tapetes.js` y los 26 textos `tie.*` (`textos.es.js`). La Vitrina entra por la hoja ⚙ (`HojaContenido.jsx:8`), que va en su trozo.
- **Estimación** (hay que pesarla en la tanda con la vara `peso`): generalizar el canal a «cosmético» o añadir uno de reversos en la entrada, +0,3 a 0,8 KiB; la lista de reversos (ids, precio de exhibición) en la entrada, +0,2 KiB; todo lo demás (estantes, vitrinas, textos nuevos en `textos.tie.es.js` por INV-84) en el trozo de la tienda, 0 en la entrada. Los SVG de reverso, como `?no-inline` (como hoy), 0.
- **Modos que tocarán las tandas:** `tienda`, `tapetes`, `luz` (D-21), `lob`, `cfg`, `rnk`, `pvp`, `celebracion`, `humo` (lista en `scripts/arnes/nucleo.mjs:232-234`). **Mide cartas boca abajo un solo modo: `rev`**, y su puerta (3) **exige** que las cartas lleven `reverso_carta_mesa` (`scripts/diagDSK.mjs:13613`, :13719): con un reverso comprado en la mano del jugador, `rev` sale rojo. La 1b-i no necesita estrenar modo, pero sí recablear `rev` (regla ARN-1: en la misma tanda).

---

## §2 · Tablas para la lámina

### 2.1 · Carta boca abajo: camino × celda (px CSS, ancho × alto de la caja)

Medido en vivo en `59d8b1d` (bypass, nivel básico, primera apuesta, tras el reparto): `offsetWidth × offsetHeight` de `.playing-card`, o sea la caja sin el giro del abanico, a DPR 1 y escala real (`#root` con zoom 1 en todas las celdas). Las de 1024 y 1366 se midieron como escritorio (sin táctil).

| Camino | 360×640 | 390×844 | 412×915 (= S25 vertical) | S25 horizontal 915×412 | 1024×768 | 1366×768 | 1920×1080 |
|---|---|---|---|---|---|---|---|
| **Jugador, mesa 2** (`renderPlayerCards`) | 58×90 · 60×92 | 64×99 · 66×101 | 68×105 · 70×107 | 99×141 | 94×133 | 94×133 | 101×142 |
| **Jugador, mesa 3** | 58×90 · 60×92 | 64×99 · 66×101 | 68×105 · 70×107 | 99×141 | 94×133 | 94×133 | 101×142 |
| **Jugador, mesas 4 y 5** | 58×90 · 60×92 | 64×99 · 66×101 | 68×105 · 70×107 | 99×141 | 94×133 | 94×133 | **115×163** |
| **Rival, mesa 2** | `.ai-zone` 55×84 | `.ai-zone` 65×99 | `.ai-zone` 65×99 | **`opp-panel` 103×145** | `.ai-zone` 80×122 | `.ai-zone` 80×122 | `.ai-zone` 95×146 |
| **Rival, mesas 3, 4 y 5** (`OpponentPanel`) | 34×51 | 37×56 | 40×60 | 49×75 | 46×69 | 46×69 | 54×82 |
| *Mazo (la casa, vinotinto), mesa 2* | 31×46 | 31×46 | 31×46 | 31×46 | 40×61 | 40×61 | 48×73 |
| *Mazo, mesas 3 y 4* | 25×36 | 27×39 | 29×42 | 31×46 | 46×69 | 46×69 | 54×82 |
| *Mazo, mesa 5* | 25×36 | 27×39 | 29×42 | 31×46 | 40×59 | 40×59 | 47×70 |

- **En vertical el jugador tiene dos tamaños en la misma mano** (p. ej. 58×90 en 3-4 cartas y 60×92 en 1-2): son estados de la carta (seleccionable o resaltada), no dos rutas. La lámina debe pintar los dos.
- **Proporciones:** el rival, 0,64-0,67 en todas las celdas salvo la mesa 2 en S25 horizontal (0,71); el jugador, 0,64-0,65 en vertical y **0,70-0,71 en horizontal y escritorio**. La copia de mesa del reverso es 1005×1420 = 0,708 (REV-1): cada reverso nuevo necesita su copia de mesa con la misma tela ensanchada, o el marco se recorta en la caja de 0,70.
- **Lo más pequeño que tiene que leerse:** el rival de las mesas 3 a 5 a 360×640, **34×51 px**; ahí las estrellas del arco del oficial ya miden 1,5-2 px (REV-1 §C). Un reverso con detalle fino se pierde a ese tamaño.
- **La mínima pareja para la lámina** (mesa 2 y mesa 5, como pide la ficha §2.1): jugador 58×90 / 115×163, rival 55×84 / 34×51 / 103×145 / 95×146.

### 2.2 · Los tokens de los tapetes

Cinco tapetes en **11 casos** (verde y tricolor sin tonos; grafito, azul y vinotinto con claro · medio · oscuro). Cada caso son **9 valores**: los 8 tokens del fieltro y `--luz-k`. La ficha dice «cinco tapetes × nueve tonos»: los nueve son valores, no tonos. «Borde» y «luces» no tienen token por tapete: el riel es `--luz-riel` (`luz.css:71`, :84, :93) en negro con α × `--luz-k`, y el hilo dorado es `--gold-brand` (#e8b84b), común a todos.

| Caso | abyss | darkest | deep | base | bright | surface-game (α .88) | surface-area (α .45) | surface-area-light (α .30) | `--luz-k` |
|---|---|---|---|---|---|---|---|---|---|
| verde | #09170e | #0b1c11 | #153922 | #1b482c | #235c38 | rgb(27,72,44) | rgb(9,23,14) | rgb(9,23,14) | 1 |
| grafito claro | #101013 | #131416 | #282a2d | #323539 | #404449 | rgb(50,53,57) | rgb(16,16,19) | rgb(16,16,19) | 0,85 |
| grafito medio | #0d0d0f | #0f1012 | #202224 | #282b2e | #34373b | rgb(40,43,46) | rgb(13,13,15) | rgb(13,13,15) | 1 |
| grafito oscuro | #0a0a0c | #0c0d0e | #1a1b1d | #202225 | #2a2c2f | rgb(32,34,37) | rgb(10,10,12) | rgb(10,10,12) | 1,15 |
| azul claro | #0b131d | #0e1623 | #1a2e47 | #213a59 | #2b4a72 | rgb(33,58,89) | rgb(11,19,29) | rgb(11,19,29) | 0,85 |
| azul medio | #090f17 | #0b121c | #152539 | #1b2f48 | #233c5c | rgb(27,47,72) | rgb(9,15,23) | rgb(9,15,23) | 1 |
| azul oscuro | #070c12 | #090e16 | #111e2e | #16263a | #1c304a | rgb(22,38,58) | rgb(7,12,18) | rgb(7,12,18) | 1,15 |
| vinotinto claro | #210a10 | #290b14 | #581325 | #70192f | #8f1f3d | rgb(112,25,47) | rgb(33,10,16) | rgb(33,10,16) | 0,85 |
| vinotinto medio | #1b080d | #210910 | #470f1e | #5a1426 | #731931 | rgb(90,20,38) | rgb(27,8,13) | rgb(27,8,13) | 1 |
| vinotinto oscuro | #16060a | #1a070d | #390c18 | #48101e | #5c1427 | rgb(72,16,30) | rgb(22,6,10) | rgb(22,6,10) | 1,15 |
| tricolor | #0c131c | #0f1722 | #1e2f46 | #273c58 | #334d70 | rgb(39,60,88) | rgb(12,19,28) | rgb(12,19,28) | 1 |

Fuentes: verde `src/styles/theme.css:42-74`; grafito medio `tapetes.css:129-138`; azul medio :148-157; vinotinto medio :167-176; tricolor :197-206; tonos :297-355; `--luz-k` `luz.css:46` y `tapetes.css:357-358`. **El tricolor lleva además sus bandas** (`tapetes.css:216-226`): amarillo #3c331b, azul #1c2e45, rojo #3e191e; paradas 8 / 40 / 62 / 92 %; viñeta 0,26 en la mesa y 0,42 en el fondo.

**Para la lámina, del lado del reverso:** el campo del oficial es #41101c (`playingCard.css:57`, Identidad A v1.1 §6) y el borde de la caja `2px solid rgba(232,184,75,0.45)` (`playingCard.css:58`). Un reverso verde «el de la mesa, en su tono más oscuro» (Tienda §8, :157) sale de `--green-abyss`/`--green-darkest` del verde: #09170e / #0b1c11. El azul, del tapete azul (Tienda §8, :159).

---

## §3 · Decisiones, con recomendación

- **D-1 · El reverso de cada jugador en la mesa de personas → (b), por el árbitro.** El árbitro ya lee las sillas con service role (`partida/index.ts:66-69`); añadir el reverso en uso (de `inventario`, `tipo='reverso' and en_uso`) a `sillaDeFila` y a `players[i]` de `vista.js` es un campo más, congelado al arrancar la partida, como pide Tienda §8 («viaja con el jugador», :176). **Costo:** Contrato v1.8, ~15 líneas en `src/arbitro` + `supabase/functions/partida`, sus pruebas y un deploy de `partida`; sin migración. La (a) parece más barata y no lo es: columna en `profiles` + `grant select` de esa columna (INV-83) + cambiar las tres RPC que escriben (cuerpos vigentes en `mot1_dinero.sql`) + que `PartidaPvP` lea `sala_jugadores` y rehaga la compactación K-11 de asientos a índices en el cliente (el Contrato §4 dice que esa correspondencia no sale del servidor, :316) + **el agujero del alta** (ver §4, R-2).
- **D-2 · El canal → uno por tipo, con un núcleo común.** Extraer de `controlTapetes.js:28-89` una fábrica `crearControlCosmetico({ tipo, porDefecto, conTonos, normalizar })` y dejar `controlTapetes` y un `controlReversos` como instancias de una línea. Generalizar el canal a «cosmético con tonos» único obliga a tocar la foto `{ comprados, enUso, tono }` que leen la mesa, la fila del ⚙ y la tienda, y el almacén con sus dos claves (INV-12). **Costo:** +0,3-0,6 KiB en la entrada; las pruebas de `testTapetes.test.js` siguen sin cambio.
- **D-3 · Avatares → estáticos en `public/avatares/` del repo, animados en Supabase Storage (bucket público de lectura).** Los estáticos son un conjunto cerrado (48 × 2 tamaños), versionado y servido por la CDN con el sitio; los animados se producen bajo pedido y tienen que poder entregarse sin deploy. Formato WebP 512 y 128 (y 256 si Victor acepta la nota de §1.3); los animados, WebP de 4 s. Nada entra en `1.8b`. **Costo:** script de exportación + una política de Storage de solo lectura; ninguna en el repo.
- **D-4 · «Pendiente» → derivado, no guardado: tabla de catálogo `avatares_hechos (personaje, tono)` que escribe Victor; el aviso, una consulta guardada en `supabase/consultas/`.** Un animado comprado está «en producción» si tiene la fila en `inventario` y no existe su `(personaje, tono)` en el catálogo; así se cumple «se produce una vez y queda para todos» (Tienda §6, :130-131) y el cambio de tono gratis sale solo. El pedido se ve con una consulta de `med_consultas` (molde de MED-1a T3). **Costo:** una tabla, una consulta; sin Edge Function ni correo. El reembolso del tercer fallo (Tienda §6, :132) es un `ajuste_admin` a mano.
- **D-5 · Animado = estático + diferencia → dos artículos por personaje y una regla en `comprar_articulo`.** Artículos `<personaje>` (7.500) y `<personaje>.animado` (20.000); la rama nueva cobra 12.500 si ya existe la fila del estático y, al comprar el animado sin el estático, crea también la del estático. Claves de libro distintas (`compra:…:avatar:leon` y `…:leon.animado`), así que el doble cerrojo sigue valiendo. **Costo:** cambiar el CHECK de tono (:59) para los tonos de piel, o una columna aparte; `precio_articulo` sigue puro; el resto de la regla, en el cuerpo de `comprar_articulo` (que hoy vive en `mot1_dinero.sql:174-259`).
- **D-6 · Premium → tabla propia `premium (jugador_id pk, hasta timestamptz, plan text)`, no columna en `profiles`.** RLS de lectura propia, sin escritura de cliente (la escribe PAS-1 desde el webhook con service role); RPC `mi_premium()` → `hasta` y `ahora()`; `esPremium = hasta > ahora`. Corona de terceros: un booleano en las RPC que ya listan gente (rankings, mini-perfil) y en la vista del árbitro, que además pone `sinAnuncio` (`partida.js:875`). Cambian: `App.jsx:170` (de constante a lectura), `AnuncioPvP.jsx` (Premium no ve el anuncio; lo decide `sinAnuncio`), y los dos huecos de corona + los cuatro que faltan. **Costo:** una migración, Contrato v1.8 (con D-1, el mismo deploy).
- **D-7 · Recibe el reverso comprado la ruta de quien es dueño de la carta, y hoy no hay dos rutas.** `PlayingCard` gana una prop `reverso` (id del artículo, por defecto el oficial) que elige el SVG; `renderPlayerCards` (`GameTable.jsx:2162`, :2178) pasa el del jugador y `renderOpponentCard` (:2123-2147) pasa el del asiento: vinotinto contra las IAS, el de la vista en PvP. Sin CSS protegido. **Costo:** dos archivos no protegidos y los SVG; el modo `rev` se recablea (§1.5).
- **D-8 · El reverso comprado → solo en su vitrina propia.** La Vitrina de tapetes no pinta dorsos (`Vitrina.jsx:47-51`, tres cartas de cara) y su contrato es Δ = 0 del fieltro con la mesa (INV-77); meterle el reverso del jugador mezcla dos artículos en una prueba que hoy es limpia. La vitrina del reverso sí debe mostrarlo **sobre el tapete en uso del jugador**, que es como se verá en la mesa. **Costo:** 0 sobre la vitrina actual.

---

## §4 · Riesgos, con dato

- **R-1 · Ningún protegido en el camino del reverso.** La imagen del dorso de jugador y rivales está en `PlayingCard.jsx:13` y el respaldo en `playingCard.css:56-59`. `opponentPanel.css` solo da caja (`:114-118`, `:169-175`). Las tres reglas de `gameTable.css` con imagen (:642, :664, :1080) son la baraja de la casa y se quedan. **Riesgo real:** la voladora que llega a la mano del jugador es vinotinto (`rev.css:21-24`) y al posarse pasa a su reverso; Tienda §8 (:166) lo pide así, pero se verá el cambio en el aterrizaje. Que lo juzgue la lámina.
- **R-2 · El alta de `profiles` no está limitada por columnas.** `update` sí (`cfg1b_perfil.sql:215-216`) y `select` sí (`arn4c:13-14`), pero no hay `revoke insert`: con la política `profiles_insert_propio` (`0001_sup2a_identidad.sql:190-193`) y el privilegio por defecto de Supabase, un cliente podría crear su perfil con una columna nueva ya rellena (`reverso`, `premium_hasta`). Es la razón de fondo de D-1 (b) y D-6 (tabla propia). **Confirmar con T-1b.**
- **R-3 · Avatares en la mesa:** hoy no hay ninguno (§1.3); si alguna tanda quisiera ponerlos en los paneles, eso sí abre `opponentPanel.css`. La ficha no lo pide.
- **R-4 · Tonos de piel contra el CHECK** (`tie1a_inventario.sql:59`): sin migración, `comprar_articulo('avatar', …, 'piel3')` no se puede ni escribir. La 1b-ii abre migración sí o sí.
- **R-5 · El modo `rev` saldrá rojo** en cuanto el jugador pinte otro SVG (`diagDSK.mjs:13613`). Recablear en la misma tanda.
- **R-6 · Pasarela:** la ficha (Stripe) y la Tienda v1.5 (Paddle + USDT) no dicen lo mismo, y el normativo `AJILEI_Pasarelas_v1.0.md` no está en `docs/`. El pie de impuestos de los packs depende de eso.
- **R-7 · Presupuesto.** Las tres sub-tandas abren servidor: 1b-i (Contrato v1.8 + deploy, si D-1 b), 1b-ii (migración por R-4 y D-4/D-5, y el script de recursos de Victor), 1b-iii (migración de Premium y tipo de libro de packs, que toca índice y función de la semana: `rnk2_semana.sql:94-98`, :177). Con un deploy y dos migraciones, 7 días es justo; si D-1 y D-6 van juntos en un solo Contrato v1.8, se ahorra un deploy.
- **R-8 · `scripts/tab/tab.mjs:1062`** escribe una clave muerta (§1.1). Inerte; anotar para la higiene del arnés.

---

## §5 · Consultas para Victor (SQL Editor, una por una, sin guardar)

**T-0 · inventario por tipo, artículo y si está en uso** (la tabla no tiene `estado`; lo más cercano es `en_uso`):

```sql
select i.tipo, i.articulo, i.tono, i.en_uso, count(*) as filas,
       string_agg(distinct coalesce(p.username, i.jugador_id::text), ', ') as cuentas
  from public.inventario i
  left join public.profiles p on p.id = i.jugador_id
 group by i.tipo, i.articulo, i.tono, i.en_uso
 order by i.tipo, i.articulo, i.tono nulls first, i.en_uso;
```

**T-1 · columnas de `profiles`:**

```sql
select column_name, data_type, is_nullable, column_default
  from information_schema.columns
 where table_schema = 'public' and table_name = 'profiles'
 order by ordinal_position;
```

**T-1b · privilegios de `profiles` por columna y por tabla** (para R-2):

```sql
select 'tabla' as nivel, grantee, privilege_type, null as columna
  from information_schema.role_table_grants
 where table_schema = 'public' and table_name = 'profiles' and grantee in ('anon', 'authenticated')
union all
select 'columna', grantee, privilege_type, column_name
  from information_schema.column_privileges
 where table_schema = 'public' and table_name = 'profiles' and grantee in ('anon', 'authenticated')
 order by 1, 2, 3, 4;
```

**T-2 · tipos de movimiento del libro, con conteo:**

```sql
select m.tipo, count(*) as filas, sum(m.monto) as suma, min(m.creado_en) as primero, max(m.creado_en) as ultimo
  from public.movimientos m
 group by m.tipo
 order by m.tipo;
```

**T-3 · firmas de las cuatro RPC de la 1a:**

```sql
select p.proname, pg_get_function_arguments(p.oid) as argumentos,
       pg_get_function_result(p.oid) as devuelve,
       case when p.prosecdef then 'definer' else 'invoker' end as seguridad
  from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public'
   and p.proname in ('comprar_articulo', 'usar_articulo', 'elegir_tono', 'mi_inventario')
 order by p.proname;
```

---

## §6 · Tiempo y desviaciones

**Tiempo real:** de 13:45 a 14:10 según el reloj de la máquina, **unos 25 minutos**, dentro del tope de 45. De ellos, ~18 son de la medición de §2.1 en segundo plano: una primera pasada se paró a la tercera celda porque medía la caja girada del abanico y se colgaba esperando «Iniciar mano»; se corrigió y la segunda pasada midió las 28 celdas (4 mesas × 7 tamaños) sin errores. Un subagente de solo lectura barrió avatares y corona (§1.3, §1.4); sus líneas se cotejaron por muestreo.

**Desviaciones respecto de la ficha:**

1. **No recibí `AJILEI_Ruta_2026-12-01.md`.** En la conversación solo llegó la ficha, y en el repo no está. El alcance se tomó de la ficha y de los normativos.
2. **`docs/AJILEI_Pasarelas_v1.0.md` no existe.** Se usó la Tienda v1.5 (la última; la ficha cita la v1.0 «y v1.1/v1.2 si existen», y hay hasta la v1.5).
3. **Protegidos son siete, no seis:** la lista canónica v1.9 suma `src/engine/pozos.js` (`docs/AJILEI_Protegidos_v1.0.md:147`). La ficha §0 lista seis.
4. **El tope literal de `comprar_articulo` ya no está pendiente** (§1.1): lo resolvió MOT-1 1d-ii.
5. **`esPremium` tiene un lector, no cuatro** (§1.4); no existe «Quitar publicidad» en el ⋮ de la mesa.
6. **Un tipo nuevo de libro sí toca la semana de Rankings** (§1.4).
7. **«Cinco tapetes × nueve tonos» son once casos de nueve valores** (§2.2).
8. **El pendiente del 25-sep ya está cerrado** por REV-1 (§1.2).
9. **`inventario` no tiene `estado`**: T-0 agrupa por `en_uso`. Se añade **T-1b** (privilegios de `profiles`) para R-2.
10. **412×915 y «S25 vertical» son la misma celda** en el arnés (`diagDSK.mjs:12811`): la tabla de §2.1 las cuenta una vez.
11. **El tamaño de §2.1 se midió en vivo**, con una sonda propia en el scratchpad (no es un modo del arnés y no queda en el repo).
