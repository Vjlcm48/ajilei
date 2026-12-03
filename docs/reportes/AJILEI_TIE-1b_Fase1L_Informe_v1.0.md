# AJILEI · TIE-1b · Lámina 1b-L · Informe · v1.0

**Ficha:** `AJILEI_TIE-1b_Fase1L_Lamina_v1.0.md` · **Árbol:** `59d8b1d` + cambios sin commit · **Fecha:** 2026-12-02 · **Estado:** STOP-L, a la espera de que Victor selle T, D-9, las familias, la voladora y la vitrina.

---

## §1 · Lo construido (detrás del mando, sin commits)

**Archivos nuevos**
- `src/config/reversos.js`: los cinco reversos (`oficial`, `verde`, `negro`, `azul`, `tricolor`) con precio y, por tono, tres colores del campo: `campo`, `raya` y `halo`. Los valores salen de los tokens de la Fase 0 §2.2:
  - verde: abyss / darkest del verde;
  - negro: abyss / darkest del grafito medio;
  - azul: deep / base del azul medio;
  - tricolor: sus bandas;
  - halo: el campo con L ×1,32, que es la razón #531826 / #41101c del oficial;
  - claro / oscuro: L ×1,24 / ×0,80 sobre los tres colores, la fórmula de los tonos del tapete.

  Los valores están calculados; ninguno está puesto a ojo.
- `src/components/ReversoSvg.jsx` (**vía B**): lee `reverso_carta_mesa.svg?raw` y le cambia el texto en tres puntos:
  - los tres colores del campo pasan a ser variables (`--rev-campo`, `--rev-raya`, `--rev-halo`, más `--rev-fondo-raya`);
  - se añaden dos capas apagadas salvo en el tricolor: las bandas de `tapetes.css:216-226` y la viñeta de 0,26;
  - cada id lleva un sufijo por instancia (`useId`). Sin él, cinco cartas compartirían `url(#rvPin)` y todas tomarían los colores de la primera.

  El marco, la marca y las estrellas no cambian (oro único). `preserveAspectRatio="xMidYMid slice"` hace lo mismo que el `object-fit: cover` del `<img>`.
- `src/components/VitrinaReverso.jsx` y `src/styles/vitrinaReverso.css` (aditiva, sin `!important`), D-8:
  - la caja es `.vit.vit-grande` de `vitrina.css`, con los mismos tokens y la luz de `luz.css`;
  - va sobre el tapete en uso, con una carta boca abajo grande (82 % del alto del fieltro, 1005:1420) en el centro;
  - `SelectorTonoReverso` reutiliza los botones `.tie-tono` de la tienda, con una minicarta como disco.

  `Vitrina.jsx` no se toca (INV-77).
- `src/lib/reversoMando.js`: el mando, que **se borra en la 1b-i**. Ofrece `reversoDelJugador()`, `reversoDeRival(seat, contraPersonas)` y `useTapeteMando()`; este último escribe `data-tapete` / `data-tapete-tono` en `<body>` después de `useTapeteEnMesa`.

**Archivos tocados** (55 líneas añadidas y 8 quitadas; ninguno protegido, `gameTable.css` intacto)
- `src/components/PlayingCard.jsx:10-20` (D-7): las props `reverso = 'oficial'` y `reversoTono`.
  - El oficial sigue siendo el `<img>` de siempre, byte a byte.
  - Cualquier otro id, y `'oficial-b'` (el oficial reproducido en línea para medir D-9), sale por `ReversoSvg`.
- `src/components/GameTable.jsx`:
  - :45, el import;
  - :671, `useTapeteMando()`;
  - :2127-2149, `renderOpponentCard` pasa `{...dorso}` del asiento: contra las IAS siempre el oficial, en la PvP según `&riv=`;
  - :2157-2187, `renderPlayerCards` pasa el reverso del mando a las dos cartas boca abajo, la del reparto `DEAL_3` y la de la reposición.

  El mazo, la voladora y el abanico siguen en el vinotinto de `rev.css` (D-0.3).
- `src/screens/Tienda.jsx:182-205` y :381-382: con `?tie=reversos`, `LaminaReversos` sustituye a los estantes. Muestra la vitrina del reverso sobre el tapete en uso (o el de `&tap=`), un selector con los cinco reversos y el de tonos.

**El mando**

`?rev=<verde|negro|azul|tricolor|oficial|oficial-b>&revtono=<claro|medio|oscuro>&tap=<…>&taptono=<…>&riv=<r2>,<r3>,<r4>,<r5>`

`riv` admite `reverso:tono` en cada asiento.

**Comprobado en vivo** (dev con bypass, 412×915):
- Mesa 2 con `?rev=azul`: las cartas boca abajo del jugador salen en azul (hasta 3 a la vez) y las de la IA en el `<img>` oficial (4). Captura en `laminas/tie1b/vivo_mesa2_azul.png`.
- Mesa 5 con `?tap=azul&taptono=oscuro`: `<body>` lleva `azul/oscuro`. En 30 s el muestreo no llegó a ver la carta boca abajo del jugador: no se comprobó la mesa 5 con el reverso puesto.
- `?tie=reversos`: la vitrina pinta el reverso elegido sobre el tapete del mando, a 412×915 y a 915×412. Capturas en `laminas/tie1b/vivo_tienda_reversos_*.png`.

**Hoja de prueba** (fuera de git): `laminas/tie1b/hojas.html` y `hojas.jsx`, una raíz propia servida por vite con `PlayingCard`, `ReversoSvg`, `VitrinaReverso` y las hojas reales. El fieltro de cada celda es `.vit.vit-muestra` con `data-tapete` / `data-tapete-tono`: los nueve valores de la mesa (tapetes.css §1b).

## §2 · Las hojas de contacto (`laminas/tie1b/`, PNG a DPR 3)

Columnas en H1–H3: el oficial (como referencia), verde ×3, negro ×3, azul ×3 y tricolor. Filas: los 11 casos de tapete. Cada celda tiene 12 px de fieltro alrededor.

| Hoja | Archivo |
|---|---|
| **H1** rival pequeño (con verde-b ×3 desde el ajuste L-1; también H2 y H4) | `H1_rival_34x51.png` (34×51) |
| **H2** jugador vertical | `H2_jugador_58x90.png` y `H2_jugador_68x105.png` |
| **H3** horizontal y escritorio | `H3_jugador_99x141.png` y `H3_jugador_115x163.png` |
| **H4** tonos juntos | `H4_tonos.png`: claro · medio · oscuro a 34×51 y 68×105, sobre el verde y sobre el tapete de su familia (verde/verde, negro/grafito medio, azul/azul medio, tricolor/tricolor) |
| **H5** vitrina | `H5_vitrina_360.png`, `_412.png` y `_1920.png`: el azul medio sobre los 11 tapetes |
| Voladora (R-1) | `voladora.gif`: 34 fotogramas del reparto en la mesa 2 con `?rev=azul`. La carta vuela en vinotinto y aterriza en azul |

**Lo que se ve en las hojas** (es una nota; el sello es de Victor):
- **Verde y negro apenas se distinguen entre sí ni entre sus tonos.** Medido como contraste de campo:
  - verde: claro:oscuro 1,09;
  - negro: claro:oscuro 1,04;
  - verde medio : negro medio: 1,05.

  A 34×51 los dos se leen como «carta oscura con oro».
- **El azul es el único con tres tonos que se separan**: claro:medio 1,13, medio:oscuro 1,09, claro:oscuro 1,22.
- **El tricolor** se lee por sus bandas. Sobre el tapete tricolor el campo se confunde con el fieltro (1,11); el marco lo salva.
- **Ajuste L-1 · `verde-b`** (la receta del azul aplicada al verde: deep / base del verde #153922 / #1b482c, halo L ×1,32, tonos L ×1,24 / ×0,80). Va en H1, H2 y H4 como tres columnas más junto al verde actual. Funciona con `?rev=verde-b` en la mesa (comprobado en la mesa 2, `vivo_mesa2_verde-b.png`) y en `?tie=reversos` (`vivo_tienda_reversos_verde-b.png`).
  - verde-b medio : negro medio = **1,52** (el verde actual daba 1,05 contra el negro);
  - verde-b claro : oscuro = **1,38** (claro:medio 1,21, medio:oscuro 1,15); el verde actual daba 1,09;
  - verde-b medio : verde medio actual = 1,44; verde-b medio : azul medio = 1,21.
- **En todos manda el marco.** Lo que separa la carta del fieltro es el borde de 2 px dorado al 0,45 de `.card-back` y el marco del dibujo, no el campo.

## §3 · Tabla de contraste (campo del reverso : base del tapete, WCAG)

Piso de alarma: campo/fieltro < 1,2 se marca con ⚠. En el tricolor cuenta su banda más desfavorable. La última columna es el oro `#e8b84b` contra la base.

| Tapete (base) | oficial | verde claro | verde medio | verde oscuro | negro claro | negro medio | negro oscuro | azul claro | azul medio | azul oscuro | tricolor | oro |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| verde `#1b482c` | 1,53 | 1,68 | 1,76 | 1,83 | 1,82 | 1,86 | 1,89 | 1,32 | 1,48 | 1,61 | **1,20** ⚠ | 5,7 |
| grafito claro `#323539` | 1,30 | 1,42 | 1,49 | 1,55 | 1,54 | 1,58 | 1,61 | **1,12** ⚠ | 1,26 | 1,36 | **1,01** ⚠ | 6,7 |
| grafito medio `#282b2e` | **1,12** ⚠ | 1,23 | 1,29 | 1,34 | 1,33 | 1,36 | 1,39 | **1,03** ⚠ | **1,09** ⚠ | **1,18** ⚠ | **1,03** ⚠ | 7,7 |
| grafito oscuro `#202225` | **1,00** ⚠ | **1,10** ⚠ | **1,15** ⚠ | **1,20** ⚠ | **1,19** ⚠ | 1,22 | 1,24 | **1,16** ⚠ | **1,03** ⚠ | **1,05** ⚠ | **1,03** ⚠ | 8,6 |
| azul claro `#213a59` | 1,38 | 1,51 | 1,59 | 1,65 | 1,64 | 1,68 | 1,71 | **1,19** ⚠ | 1,34 | 1,45 | **1,08** ⚠ | 6,3 |
| azul medio `#1b2f48` | **1,18** ⚠ | 1,29 | 1,36 | 1,41 | 1,40 | 1,43 | 1,46 | **1,01** ⚠ | **1,14** ⚠ | 1,24 | **1,01** ⚠ | 7,4 |
| azul oscuro `#16263a` | **1,04** ⚠ | **1,15** ⚠ | 1,20 | 1,25 | 1,24 | 1,27 | 1,29 | **1,11** ⚠ | **1,01** ⚠ | **1,10** ⚠ | **1,01** ⚠ | 8,3 |
| vinotinto claro `#70192f` | 1,42 | 1,56 | 1,64 | 1,70 | 1,69 | 1,73 | 1,76 | 1,23 | 1,38 | 1,50 | **1,11** ⚠ | 6,1 |
| vinotinto medio `#5a1426` | **1,19** ⚠ | 1,30 | 1,37 | 1,42 | 1,41 | 1,44 | 1,47 | **1,02** ⚠ | **1,15** ⚠ | 1,25 | **1,02** ⚠ | 7,3 |
| vinotinto oscuro `#48101e` | **1,04** ⚠ | **1,14** ⚠ | **1,20** ⚠ | 1,24 | 1,24 | 1,27 | 1,29 | **1,11** ⚠ | **1,01** ⚠ | **1,10** ⚠ | **1,00** ⚠ | 8,3 |
| tricolor `#273c58` | 1,42 | 1,56 | 1,64 | 1,70 | 1,69 | 1,73 | 1,76 | 1,23 | 1,38 | 1,50 | **1,11** ⚠ | 6,1 |

**42 celdas marcadas de 121.** Por columna:

| Reverso | Celdas marcadas |
|---|---|
| tricolor | 11 de 11 |
| azul claro | 8 |
| azul medio | 6 |
| azul oscuro | 4 |
| verde claro | 3 |
| verde medio | 2 |
| verde oscuro | 1 |
| negro claro | 1 |
| negro medio y negro oscuro | 0 |
| **oficial (hoy)** | **6**: grafito medio y oscuro, azul medio y oscuro, vinotinto medio y oscuro; 1,00 sobre el grafito oscuro |

**Ajuste L-1 · `verde-b` contra los 11 tapetes** (misma regla; el oro no cambia, porque depende solo del tapete):

| Tapete (base) | verde-b claro | verde-b medio | verde-b oscuro |
|---|---|---|---|
| verde `#1b482c` | **1,02** ⚠ | 1,23 | 1,41 |
| grafito claro `#323539` | **1,16** ⚠ | **1,04** ⚠ | **1,19** ⚠ |
| grafito medio `#282b2e` | 1,34 | **1,11** ⚠ | **1,03** ⚠ |
| grafito oscuro `#202225` | 1,50 | 1,25 | **1,09** ⚠ |
| azul claro `#213a59` | **1,09** ⚠ | **1,11** ⚠ | 1,27 |
| azul medio `#1b2f48` | 1,28 | **1,06** ⚠ | **1,08** ⚠ |
| azul oscuro `#16263a` | 1,44 | **1,20** ⚠ | **1,04** ⚠ |
| vinotinto claro `#70192f` | **1,06** ⚠ | **1,14** ⚠ | 1,31 |
| vinotinto medio `#5a1426` | 1,27 | **1,05** ⚠ | **1,09** ⚠ |
| vinotinto oscuro `#48101e` | 1,45 | **1,20** ⚠ | **1,05** ⚠ |
| tricolor `#273c58` | **1,06** ⚠ | **1,14** ⚠ | 1,31 |

**21 celdas marcadas de 33** (claro 5, medio 9, oscuro 7), contra 6 de 33 del verde actual. Al subir a deep / base, el campo queda a la luz de los fieltros: verde-b claro sobre el tapete verde da 1,02, porque es casi el mismo color que la base del verde. Lo que gana en distinguirse del negro y entre tonos (§2) lo pierde contra el fieltro.

**El oro está entre 5,7 y 8,6 en todas las celdas (≥ 3 en todas): el dibujo no falla.** El piso de 1,2 marca hasta al reverso que se usa hoy. La familia oscura (verde y negro) es la que menos se marca porque es la que más se aleja del fieltro hacia el negro; el azul y el tricolor son de la misma luz que los tapetes fríos. Las cifras comparan contra el token `base`; el fieltro real lleva encima `surface-game` y la luz de LUZ-1, que lo aclaran en el centro.

## §4 · La medida de D-9 (§1.4)

**Cómo se midió.** En la hoja (`?h=d9`), con la misma caja y el mismo CSS (`PlayingCard` y `.card-back`), a DPR 3 sobre el verde, en las cinco cajas 34×51, 58×90, 68×105, 99×141 y 115×163, se capturaron dos pares:
- el oficial por `<img>` (vía A) contra el oficial en línea (`'oficial-b'`, vía B);
- el verde medio como **archivo** (`laminas/tie1b/reverso_verde_mesa.svg`, exportado; también `reverso_verde.svg` en la proporción original 910×1420) contra su gemelo en línea.

La diferencia de píxeles se sacó con canvas en el navegador; `medidas.json` y los mapas `D9_dif_*_mapa.png` están en la carpeta.

| Par | Píxeles distintos | > 8 niveles | > 32 niveles | Máx |
|---|---|---|---|---|
| oficial `<img>` / en línea | 23,7 % | 2,4 % | 1,2 % | 142–155 |
| verde archivo / en línea | 22,2 % | 2,5 % | 1,5 % | 156–207 |

**Dónde difieren** (mapa de calor): solo en dos sitios.
- **Los bordes** de los trazos del marco, la marca, los broches y las estrellas: antialias y posición subpíxel. El `<img>` rasteriza el SVG como imagen y lo escala; el SVG en línea se pinta como vector en la caja.
- **El tramado** de la raya diagonal y del degradado del halo.

En las cinco cajas el dibujo, la geometría, los colores planos y el oro son los mismos. A ojo, a tamaño real, no se distinguen (`D9_oficial_img_vs_linea.png`).

**Lectura:** la vía B reproduce el oficial con una diferencia que es solo antialias. Las dos vías dan el mismo resultado visual, así que D-9 se decide por costo:
- **Vía B:** un dibujo y valores. Un tono nuevo es una línea en `reversos.js`, y la copia de mesa no se duplica.
- **Vía A:** hasta 24 archivos. Mantiene el `<img>` que hoy cachea el navegador.

**Medida que falta:** la ficha pedía la captura dentro de la mesa (mesa 2, 412×915). Las cartas boca abajo del jugador solo existen durante el reparto, así que medí en la hoja con la misma caja. Desviación D3.

## §5 · Peso (vara `peso`, INV-30)

| Árbol | `1.8b` en el cable | crudo |
|---|---|---|
| `59d8b1d`, sin el mando (copia `git archive` en el scratchpad) | **180,4 KiB** (184.745 B) | 652,1 KiB |
| `59d8b1d` + la lámina (prop cableada, mando, vitrina) | **180,5 KiB** (184.783 B) | 652,2 KiB |

**+38 B en el cable.** La carta, `ReversoSvg`, la plantilla `?raw` (≈ 7,5 KB) y la vitrina se van a un trozo compartido nuevo (`ReversoSvg-*.js/.css`, cargado por `GameTable` y `Tienda`). Lo que sube en la entrada es solo el mapa de trozos y los hashes, por debajo de los 0,3 KiB esperados.

## §6 · Las direcciones para Victor (§3 de la ficha)

**PC** (`npm run dev`, con bypass). Desde el lobby se entra a la mesa; el mando viaja en la dirección.
- Mesa contra las IAS, jugador con cada reverso:
  - http://localhost:5173/?rev=verde&revtono=claro
  - http://localhost:5173/?rev=verde&revtono=medio
  - http://localhost:5173/?rev=verde&revtono=oscuro
  - http://localhost:5173/?rev=negro&revtono=claro · …&revtono=medio · …&revtono=oscuro
  - http://localhost:5173/?rev=azul&revtono=claro · …&revtono=medio · …&revtono=oscuro
  - http://localhost:5173/?rev=tricolor
- Con un tapete puesto:
  - http://localhost:5173/?rev=azul&revtono=medio&tap=azul&taptono=medio (azul sobre azul, el peor caso)
  - http://localhost:5173/?rev=negro&revtono=medio&tap=grafito&taptono=oscuro
  - http://localhost:5173/?rev=tricolor&tap=tricolor
- Vitrina (Tienda, botón «Tienda» del lobby):
  - http://localhost:5173/?tie=reversos (sobre el tapete en uso)
  - http://localhost:5173/?tie=reversos&rev=verde&revtono=oscuro&tap=grafito&taptono=medio
- Mesa de personas imitada, cada asiento con su reverso:
  - http://localhost:5173/?pvp=turno-ajeno&n=5&riv=verde,azul:claro,oficial,negro
  - Comprobado a 1366×768: verde, azul, `<img>` oficial y negro, dos cartas por asiento (`vivo_pvp5_riv.png`).
  - Para ver también el reverso del jugador: `?pvp=reposicion&n=5&rev=tricolor&riv=…`.
- Las hojas:
  - http://localhost:5173/laminas/tie1b/hojas.html?tam=34x51 (también `58x90`, `68x105`, `99x141`, `115x163`)
  - `?h=4`, `?h=5&ancho=412` y `?h=d9`

**S25 por túnel:**
1. `npm run build`
2. `npx vite preview --host`
3. `cloudflared tunnel --url http://localhost:4173`

Primero se entra con `test1976` en `https://<túnel>.trycloudflare.com/` y, ya con la sesión abierta, se pega cada dirección. Así el mando no se pierde en el correo de acceso. Mesa de 2 contra las IAS en Básico:
- https://<túnel>.trycloudflare.com/?rev=verde&revtono=oscuro
- https://<túnel>.trycloudflare.com/?rev=verde&revtono=claro
- https://<túnel>.trycloudflare.com/?rev=negro&revtono=oscuro
- https://<túnel>.trycloudflare.com/?rev=negro&revtono=claro
- https://<túnel>.trycloudflare.com/?rev=azul&revtono=oscuro
- https://<túnel>.trycloudflare.com/?rev=azul&revtono=claro
- https://<túnel>.trycloudflare.com/?rev=tricolor
- https://<túnel>.trycloudflare.com/?tie=reversos&rev=azul

En cada una conviene girar el teléfono a horizontal. El reverso solo se ve en las cartas 3 a 5 del reparto y en la reposición tras el descarte: en el resto de la mano el jugador ve sus cartas de cara.

## §7 · Arnés

- **`luz`: verde, código 0.** Las 20 celdas tienen Δmax 0 y contraste, rival, estados y token OK; las 6 fugas (lobby, sala de espera y Portada a 390 y 1920) dan 0 elementos distintos; ruido de fotos 0 de 108. Se corrió en dos tramos:
  - mesa 5 dentro de una corrida completa que mi tope de 10 min cortó (el «Page crashed» de m4_360 es de ese corte);
  - `luz 4,3,2` aparte, entera en verde.
- **`diagDSK rev`: verde, código 0** (10 celdas, 18 contextos, aislamiento verde). La ficha esperaba rojo con el mando puesto; el modo corre **sin** mando, y sin él el jugador sigue con el `<img>` oficial. Se pondrá rojo en la 1b-i, cuando el jugador lea su reverso comprado: entonces hay que recablearlo.
- `eslint` sobre los archivos tocados y los nuevos: limpio.
- `dist/` quedó compilado con la lámina, que es lo que necesita el preview del túnel.


## §8 · Tiempo y desviaciones

**Tiempo:** de 14:26 a 15:04, unos 38 min de los 60.

**Desviaciones**
- **D1 · El mando no depende del banco imitado.** La ficha (§1) lo quiere «solo en el banco imitado y la PvP imitada», pero también vivo en `vite preview` con una cuenta real (§3). Hice caso a §3: el mando es código del cliente, en `src/lib/reversoMando.js`, que solo importa la mesa. Contra las IAS los rivales nunca leen el mando; `riv` solo entra con `partida`.
- **D2 · Las hojas no son capturas de la mesa.** Son una raíz propia con los componentes, hojas y tokens reales. El fieltro de cada celda es `.vit-muestra`: el degradado del óvalo con los 9 valores del tapete, sin la caja de `OpponentPanel` que en la mesa queda detrás de la carta del rival. La mesa real está en `vivo_*.png`, y el veredicto final es el del S25.
- **D3 · D-9 medido en la hoja**, no en la mesa (§4).
- **D4 · La voladora** se grabó como fotogramas de pantalla (unos 60 ms) montados en GIF con PIL. Es un muestreo, no una grabación a 60 fps.
- **D5 · Tricolor:** «las tres bandas sobre el campo del tricolor» se interpretó así: las bandas como campo, la raya como sombra al 16 % y el halo en `deep` del tricolor.
- **D6 · No pude medir la línea base de `1.8b` devolviendo temporalmente los tres archivos a HEAD**: el clasificador de permisos lo denegó. La medí sobre una copia `git archive` en el scratchpad, con una unión a `node_modules`. **Esa unión sigue ahí**, porque el clasificador también me denegó quitarla:

  `C:\Users\victo\AppData\Local\Temp\claude\f255d810e3425bf1\5a441ccd-0a02-4898-81d5-cdf42992a006\scratchpad\head\node_modules`

  Se quita con `cmd /c rmdir "<ruta>"`, **nunca** con un borrado recursivo, que se llevaría el `node_modules` del repo.
- **D7 · `diagDSK rev` no salió rojo**, como preveía la ficha: el modo corre sin mando. Ver §7.

**Lo que se borra en la 1b-i, según lo que se selle:**
- `src/lib/reversoMando.js` y sus tres usos en `GameTable.jsx`;
- `LaminaReversos` de `Tienda.jsx`;
- `'oficial-b'` en `PlayingCard`;
- la vía y los tonos que no se elijan en `reversos.js`.
