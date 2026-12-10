# AJILEI · ASI-1 · Mia · Informe de la lámina 1L v1.0

**Fecha:** 7-dic-2026 · **Base:** `main` = `2d9ed68`, con los dos archivos sin commit de la Fase 0 · **Ficha:** `AJILEI_ASI-1_Fase1L_Lamina_v1.0.md` · **Normativo:** `AJILEI_ASI-1_Mia_v1.0.md`
**Alto:** STOP-L. **Sin commits.**

**Ajuste L-2** (`AJILEI_ASI-1_Fase1L_Ajuste2_v1.0.md`, alto STOP-L2): está en la **§9**. Manda sobre lo que dicen de lo mismo las §1–§6:
- D-14 = variante A; ya no hay `hoja-solape`;
- el índice ya tiene su hueco;
- los textos fijos están aprobados;
- fuera el saludo 4;
- la burbuja es cuadrada, se mueve y se esconde.

---

## 1 · Qué se construyó

Mia está dibujada en su formato final dentro de la app real, **sin servidor ni IA**.
- **Dónde aparece:** la burbuja vive en todas las pantallas con barra.
- **Qué hace:** la ventana se abre, despliega las ideas, envía y pinta la conversación.
- **De dónde salen las respuestas:**
  - en `npm run dev` con bypass, del mando `?mia=` (respuestas de muestra fijas);
  - fuera de él (la build), toda pregunta acaba en el texto fijo del fallo (desviación 9).

Componente, estilos, textos, núcleo y canal se escribieron **como los definitivos**. La tanda de código solo tiene que hacer tres cosas:
1. poner en `miaCanal.ponerResponder` la llamada a la función `mia`;
2. borrar `src/dev/miaMando.js` y las 3 líneas de `Mia.jsx` que lo piden;
3. traducir la referencia de `tut.puerta` (§5).

### 1.1 · Archivos nuevos

| Archivo | Qué es |
|---|---|
| `src/components/Mia.jsx` | La burbuja y la ventana: trozo diferido `mia` |
| `src/components/MiaRanura.jsx` | La ranura que viaja en la entrada: pide el trozo en un momento ocioso y monta `Mia` |
| `src/lib/miaCanal.js` | El estado de Mia **en memoria de módulo**: abierta, conversación, ideas usadas, etiqueta vista, variante D-14. Sin `localStorage` ni `sessionStorage` |
| `src/lib/miaCore.js` | Núcleo puro: banco por pantalla (D-3), tres ideas de elementos distintos sin repetir (§8.2), saludo (§8.1), `LARGO_MAX` 300 |
| `src/config/textos.mia.es.js` | Textos `mia.*`: la burbuja, la ventana, los 7 saludos, los 8 bancos con D-5 y los textos fijos del tope, del rechazo y del fallo |
| `src/styles/mia.css` | Hoja propia y aditiva, todo bajo `.mia-capa` |
| `src/assets/mia/mia-burbuja.webp` | 174 × 174 (58 px @3), **7.924 B** |
| `src/assets/mia/mia-cabecera.webp` | 228 × 228 (76 px @3), **11.022 B** |
| `src/dev/miaMando.js` | **El mando de muestras. Se borra en la tanda de código.** |

**Imagen:**
- Derivada con `sharp` de `laminas/asi1/Mia.png` (1254 × 1254, con alfa).
- Recorte cuadrado de 940 px en (157, 96): cabeza y hombros, centrado en la cara.
- WebP con calidad 86 y alfa 90.
- La derivó un guion efímero del scratchpad, fuera del repo.
- **Dónde viven:** `src/assets/mia/`. Las importa `Mia.jsx`, así que viajan con el trozo (no se precargan con la entrada).

### 1.2 · Archivos tocados

| Archivo | Cambio |
|---|---|
| `src/App.jsx` | `import MiaRanura` y `<MiaRanura key="mia" pantalla={screen} nombre={username} oculta={capitulo !== null} />` dentro de `conVideo` (+5 líneas, 3 de ellas de comentario). No cambia nada más |
| `src/lib/trozos.js` | `mia: trozo(() => import('../components/Mia'))` |
| `src/screens/ComoSeJuega.jsx` | D-4: la tarjeta «Pregúntale a Mia» llama a `miaCanal.abrir` y pierde el `<span class="csj-pronto">`. Fuera el `pronto` que ya no se usaba |
| `src/styles/tiendaEscaparate.css` | D-2 (autorizado): `::after` al final de `.tie-escaparate`, de `78px − 3u` (el `row-gap` pone el resto). Aditivo, al final del archivo |
| `src/styles/rankings.css` | D-2 (autorizado): `::after` de 78 px al final de `.rnk-lista`, **solo con filas** (`:not(:has(> .rnk-estado))`), para que «Cargando…» y «Sin red» sigan ocupando todo el alto (O1). Aditivo, al final del archivo |

**Lo que no se tocó:**
- protegidos: ninguno;
- `supabase/` y `scripts/`: nada;
- CSS existente: ninguna regla reescrita, sin `!important`.

### 1.3 · Cómo es

**La burbuja (normativo §2)**
- **Tamaño:** disco de **58 px** en teléfono y **64 px** en PC y tableta (≥ 600 × 600). En la PC lo decide la lámina; margen de 12 px en todos (D-1).
- **Aro:** tricolor con los colores de la bandera del tema (`--flag-yellow` / `--flag-blue` / `--flag-red`): amarillo arriba, azul al centro, rojo abajo.
- **Dentro:** Mia sobre verde suave.
- **Animación:**
  - un **brillo dorado** recorre el aro una vez cada **24 s** (una vuelta de ~1,7 s);
  - **inclinación de cabeza** de −8° cada **17 s** (con la imagen fija, un giro leve).
- **«¿Te ayudo?»:**
  - sale a su lado a los 1,5 s, dura 4,2 s y se va;
  - **una vez por sesión** (marca en el canal);
  - en capa flotante, así que no mueve nada.
- **Sin puntos rojos.**
- Con `prefers-reduced-motion`, todo quieto.

**La capa**
- `position: fixed`, `z-index: 890`:
  - por encima de las pantallas y del velo de la hoja del ⚙;
  - por debajo de la capa del video (900), de la ventana de compra (950) y de «Cargando» (1000).
- **No mueve un píxel de nada (O1).** No vive en la mesa, así que la regla de los paneles fijos de la mesa no aplica.

**Dónde se pone la burbuja (D-1)**
- `Mia.jsx` **mide** las piezas que pueden ocupar la esquina:
  - la `lob-nav` del lobby;
  - la banda `.rnk-tu`;
  - el botón anclado `.sal-cta` (desviación 2);
  - las **notas de texto** de la zona anclada (`.sal-caja`, `small`, `.sal-esp-espera`), medidas por su texto y no por su caja (desviación 2).
- Si alguna cruza la caja de la burbuja, la burbuja sube a **8 px por encima** (6 px sobre el botón y las notas).
- **La medida itera:** si al subir cruza otra pieza, vuelve a subir (hasta 4 vueltas).
- Si nada la cruza, se queda a **12 px + `env(safe-area-inset-bottom)`**.
- **Se vuelve a medir** al cambiar de pantalla, al abrir o cerrar la hoja, al cambiar el tamaño de la ventana y cuando cambia el DOM de `#root`. Así se cubren una pantalla diferida que llega o la vitrina que se abre (`MutationObserver` + un cuadro de `rAF`).
- Así se cumple «en teléfono vertical, sobre la barra del lobby y sobre la banda; en las demás, 12 px» **sin cifras fijas**, y en la PC la barra centrada no la mueve.

**La ventana (normativo §3)**

| Tamaño | Forma | Medida |
|---|---|---|
| Teléfono vertical | Sube desde abajo, a lo ancho | Alto `100dvh − 24 px − área segura`; esquinas de arriba de 22 px |
| Teléfono acostado | Entra desde la derecha, todo el alto | `min(460 px, 60vw)` |
| PC y tableta (propuesta) | Panel abajo a la derecha, a 12 px de los bordes | **400 × min(640, 100dvh − 24)** |

- **Marco y fondo:** marco vinotinto (`--vino` #7c1d30, 3 px) e interior claro (#fbf7ee).
- **Cabecera:**
  - degradado `--vino-bright` → `--vino-deep`;
  - Mia en su aro de **76 px**: al abrir, el aro llega desde 0,76 y la ventana crece desde la esquina de la burbuja;
  - «Mia · Asistente de AJILEI»;
  - «Ideas para preguntar ▾»: la flecha gira al abrir;
  - la X, con caja táctil de 44.
- **Ideas:**
  - tres del banco de la pantalla, de **elementos distintos** y **sin repetir en la sesión**;
  - al tocar una se envía y la lista se cierra;
  - con la hoja del ⚙ abierta, el banco es «Configuraciones» (D-15, `body.lobby-hoja-abierta`).
- **Conversación:**
  - Mia a la izquierda en **verde suave** (#dcefdd);
  - el jugador a la derecha en **crema** (#f6e6bf);
  - **tres puntitos** mientras «escribe»;
  - la primera respuesta lleva delante el **saludo** de §8.1, elegido por la app (D-10).
- **Campo:**
  - «Pregúntale a Mia lo que quieras», 300 caracteres como máximo;
  - Intro envía; Mayús+Intro, nueva línea.
- **Cursor:**
  - en la PC late al abrir (foco en el campo, con `hover: hover` y `pointer: fine`);
  - en el teléfono, el foco va a la ventana y el teclado solo sale al tocar.
- **Escape** cierra.
- **Letra** (criterio LEC-1, en píxeles fijos y sin depender de `--u`):
  - mensajes: 17 px en teléfono y 16 px en PC;
  - campo: 17 px (≥ 16, así iOS no acerca la página);
  - ideas: 16 px;
  - título: 18 px.
- **Al abrir, Mia no escribe nada.**

**Al cerrar (normativo §4)**
- **La X:** cierra y la conversación queda en el canal (en memoria).
- **Al entrar a una mesa:** `Mia` se desmonta con `conVideo` y su limpieza llama a `cerrar()`. Al volver, la ventana nace cerrada y la conversación sigue ahí.
- **Recargar** borra todo.

**Bancos por pantalla (D-3)**

| Pantalla | Banco |
|---|---|
| Lobby | Lobby + «Reglas y mesa» |
| Retar a las IAS, Cómo se juega y su índice | «Reglas y mesa» |
| Jugar contra jugadores, Armar una mesa y Sala de espera | «Sala de espera» |
| Tienda, Rankings y Perfil | el suyo |
| Hoja del ⚙ abierta (en cualquier pantalla) | «Configuraciones» |

**D-5:** «¿Qué es La Noche?», «¿Qué hay en Configuración?» y «¿Para qué sirve el signo de interrogación del menú de la mesa?».

### 1.4 · Carga (§2.4)
- **Trozo diferido `mia`** con la receta de la Noche: de la entrada solo viajan `MiaRanura` y el cargador.
- **Cuándo se pide:** `MiaRanura` lo pide en `ociosoDelNavegador` al montarse.
- **Sin el trozo** (sin red), no hay burbuja y nada más cambia.
- **Peso:** en §5.

---

## 2 · El mando de muestras (`?mia=`)

Va en `src/dev/miaMando.js`, solo en `npm run dev` (5173) con el bypass. La puerta es doble, `DEV && VITE_AUTH_BYPASS`, y constante en `vite build`. Se combina con los mandos que ya existen:
- `&guia=cobrado`: sin la oferta de la guiada que tapa el lobby;
- `&noc=dentro`: la franja de la Noche encendida.

| Estado | Qué enseña |
|---|---|
| `cerrada` | La burbuja; «¿Te ayudo?» a los 1,5 s |
| `abierta` | La ventana vacía |
| `ideas` | La ventana con las tres ideas desplegadas |
| `charla` | Conversación de muestra: la pregunta de las IAS, la respuesta con el saludo, una segunda pregunta y **los tres puntitos 8 s**; luego llega la respuesta genérica |
| `tope` | El texto fijo del tope (§7.2) |
| `rechazo` | El texto fijo del rechazo |
| `hoja` | La hoja del ⚙ abierta. **D-14 variante A:** en el teléfono acostado la burbuja pasa a la izquierda mientras la hoja está abierta |
| `hoja-solape` | La hoja del ⚙ abierta. **D-14 variante B:** la burbuja en su sitio, con solape |

- **Respuestas de muestra**, tomadas tal cual de la ficha y con una demora de 1,1 s:
  - a «¿Cómo se juega contra las IAS?», la respuesta fija de las IAS;
  - a cualquier otra, «Esta es una respuesta de muestra…».
- **La hoja del ⚙** el mando la abre pulsando el propio botón ⚙ (`[data-accion="ajustes"]`): ni la hoja ni las pantallas saben del mando.

---

## 3 · Medidas

### 3.1 · Cómo se midió
- **Sonda:** efímera, en el scratchpad (`…/scratchpad/l1/medir.mjs`, fuera del repo), con `playwright-core` y Edge.
- **Dónde:** `npm run dev` 5173 con bypass y `?guia=cobrado&noc=dentro`. La sala de espera, con `?sal=espera-anfitrion|invitado`.
- **Casos:** 15 casos × 6 tamaños = **90 corridas, 0 fallos**.
- **Qué se midió:**
  - la caja de la burbuja frente a **todo interactivo visible** fuera de Mia y frente a **todo texto visible** (nodos de texto; se añadió tras el rojo de `cfg`, §5);
  - lo mismo tras **desplazar al final** cada zona desplazable;
  - si el **último** elemento de la Tienda y de Rankings queda libre;
  - la **franja de la Noche encendida**;
  - los **toasts del pie** (`.sal-toast`, `.lob-toast`, `.cfg-toast`), forzados a `is-on` un instante;
  - si la ventana se abre desde la tarjeta de D-4.

### 3.2 · Resultado

Cada celda dice el `bottom` de la burbuja en px y si tapa algo:
- **12** = el de CSS más el área segura; en **negrita**, el que mide `Mia.jsx` al subir;
- **«n ✗»** = interactivos o textos bajo la burbuja;
- **«fin»** = tras desplazar al final.

Burbuja de 58 px en teléfono y de 64 px en PC. Medición final, con el arreglo de `cfg` (§5).

| Pantalla | 1920×1080 | 1366×768 | S25 vertical 412×915 | S25 horizontal 915×412 | 390×844 | 360×640 |
|---|---|---|---|---|---|---|
| Lobby (Noche encendida) | 12 · libre | 12 · libre | **91** · libre | 12 · libre | **88** · libre | **83** · libre |
| Hoja ⚙ · variante A | 12 · libre | 12 · libre | **91** · libre | **izq.** 12 · libre / fin libre | **88** · libre | **83** · libre |
| Hoja ⚙ · variante B | 12 · libre | 12 · libre | **91** · libre | 12 · 3 ✗ / fin **1 ✗** | **88** · libre | **83** · libre |
| Tienda (Tapetes) | 12 · libre | 12 · libre / fin libre | 12 · libre / fin libre | 12 · libre / fin libre | 12 · 3 ✗ / fin libre | 12 · 3 ✗ / fin libre |
| Tienda · vitrina («Comprar») | 12 · libre | 12 · libre | 12 · libre | 12 · libre / fin libre | 12 · libre | **63** · libre |
| Rankings | 12 · libre / fin libre | 12 · libre / fin libre | **104** · 2 ✗ / fin libre | 12 · 3 ✗ / fin libre | **102** · 4 ✗ / fin libre | **99** · 3 ✗ / fin libre |
| Perfil | 12 · libre | 12 · libre | 12 · libre | 12 · libre | 12 · libre | 12 · libre |
| Retar a las IAS | 12 · libre | 12 · libre | 12 · libre | 12 · libre / fin libre | 12 · libre | **63** · libre |
| Jugar contra jugadores | 12 · libre | 12 · libre | **88** · libre | 12 · libre | **85** · libre | **82** · libre |
| Armar una mesa | 12 · libre | 12 · libre | 12 · libre | 12 · libre / fin libre | 12 · libre | **63** · libre (a 1 px de «Abierta») |
| Cómo se juega | 12 · libre | 12 · libre | 12 · libre | 12 · libre | 12 · libre | 12 · libre |
| Cómo se juega · índice | 12 · libre | 12 · libre / fin libre | 12 · libre | 12 · 2 ✗ / fin **1 ✗** | 12 · **1 ✗** (no desplaza) | 12 · 2 ✗ / fin **1 ✗** |
| Sala de espera · anfitrión | 12 · libre | 12 · libre | 12 · libre | 12 · libre / fin libre | 12 · libre | 12 · libre |
| Sala de espera · invitado | 12 · libre | 12 · libre | 12 · libre | 12 · libre / fin libre | **85** · libre | **82** · libre |
| D-4: tocar «Pregúntale a Mia» | abre la ventana | abre la ventana | abre la ventana | abre la ventana | abre la ventana | abre la ventana |

**Por qué sube la burbuja fuera del lobby y de Rankings**
- **«Jugar contra jugadores»:** sube sobre la nota «Privada con código, o abierta a quien quiera».
- **Invitado de la sala de espera:** sube sobre la nota «Puedes salir cuando quieras; tu silla queda libre».
- Las dos tocaban la esquina; ahora quedan libres (desviación 2).

**Cómo se leen los ✗**
- **Contenido que se desplaza:**
  - En la **Tienda** y **Rankings**, los ✗ del principio son tarjetas y filas que **pasan por debajo** mientras se desplazan, con su texto: el precio, «En uso», los puntos de una fila.
  - Con el hueco D-2, **al final quedan todas libres**, y el último elemento también: comprobado en los 6 tamaños.
  - Es lo que D-2 resuelve: el hueco no impide que el contenido pase por debajo al desplazar.
- **Índice de temas:**
  - la última fila (`.tem-fila`) **queda debajo de la burbuja aun al final** a S25 horizontal y a 360×640;
  - a 390×844 la lista no desplaza y la última fila está siempre debajo;
  - la burbuja tapa el extremo derecho de la fila; el resto de la fila se puede tocar;
  - **es la desviación 1:** pide el mismo hueco D-2, que no está autorizado para esta pantalla.
- **Variante B de D-14:** con la hoja del ⚙ abierta en S25 horizontal, la burbuja pisa «Enviar sugerencia» y «Cerrar sesión» (y, al desplazar, «Eliminar cuenta»). Es el solape que esa variante acepta.

**Franja de la Noche encendida y toasts del pie**
- **Franja** («Noche ×2 · hasta las 20:00», `?noc=dentro`): **no choca en ningún tamaño**. Va centrada bajo los CTA.
- **Toasts del pie** (`.lob-toast`, `.sal-toast` y `.cfg-toast` de la hoja): **ninguno choca en ningún tamaño ni pantalla**.

**«Comprar» de la vitrina**
- Libre en los 6 tamaños.
- A 360×640 cruzaba la esquina a 12 px, así que la burbuja sube sola a 63 px, 6 px sobre el botón.

**La mesa (0 nodos de Mia)**
- Sonda `…/scratchpad/l1/mesa.mjs` con `?pvp=mano-reparto&n=2|3|4|5`:
  - **0** `.mia-capa` / `.mia-burbuja` / `.mia-ventana` en la mesa de 2 (vía `.ai-zone`);
  - **0** en las de 3, 4 y 5 (vía de los paneles).
- La vara `pvp.mesa` recorre la misma mesa: §5.
- **Mesa contra las IAS:** la sonda no pudo entrar. En el bypass, «Sentarme a la mesa» está desactivado (desviación 10). Allí queda fuera **por construcción**: la rama `table` de `App` no pasa por `conVideo`.

**Δ = 0 en lo demás**
- **La capa es `position: fixed`:** no ocupa sitio en ninguna pantalla.
- **Lo único que cambia de geometría** son los dos `::after` de D-2. Alargan lo desplazable de la Tienda (estantes) y de Rankings (lista con filas) y no mueven nada por encima.
- Lo vigilan las varas de §5.

---

## 4 · D-14: las dos variantes (hoja del ⚙ abierta en el teléfono acostado)

| | Variante A (`?mia=hoja`) | Variante B (`?mia=hoja-solape`) |
|---|---|---|
| Qué hace | Mientras la hoja está abierta, la burbuja pasa a la **esquina inferior izquierda**. Al cerrarla, vuelve | La burbuja se queda abajo a la derecha, sobre el velo y encima de las filas de la hoja |
| S25 horizontal 915×412 | **Libre** (x 12–70, y 342–400), también al desplazar la hoja | Pisa «Enviar sugerencia» (y 308–352) y «Cerrar sesión» (y 352–396); al desplazar, «Eliminar cuenta» |
| Otros tamaños | Igual que B: la condición es solo el teléfono acostado (`orientation: landscape` y alto < 600) | Libre en los otros 5 |
| Capturas | `C:\Users\victo\AppData\Local\Temp\claude\s\317384397400\scratchpad\l1\fotos\hoja-izq-s25h.png` | `C:\Users\victo\AppData\Local\Temp\claude\s\317384397400\scratchpad\l1\fotos\hoja-solape-s25h.png` |

**Recomendación:** la **A**. Es la única de las dos que no tapa una fila de la hoja, y el salto de esquina solo ocurre con la hoja abierta en el teléfono acostado.

**En el código:** el canal guarda `d14: 'izq' | 'solape'`. La que elija Victor queda fija y el campo se va con el mando.

---

## 5 · Varas, pruebas y peso

| Prueba | Resultado |
|---|---|
| `npx eslint .` | **0** problemas |
| `npm test` (vitest) | **3416 / 3416** · 131 archivos |
| `lob` | **verde** (43 s) |
| `tienda` | **rojo, por el hueco D-2** (ver abajo) |
| `rnk` | **verde** (39 s) |
| `cfg` | rojo en la 1.ª corrida, **verde tras el arreglo** (7 min 58 s, ver abajo) |
| `sal` | **rojo anterior a la lámina**: `espera-nombres` · `sal.6` (ver abajo) |
| `pue.espera` | **verde** (22 s) |
| `pvp.mesa` | **verde** (8 min 42 s) |
| `tut.puerta` | **rojo previsto por D-4** (ver abajo) |
| `1.8b` | **VERDE · 184,0 KiB** en el cable (183,9 en la Fase 0: **+0,1 KiB**, la ranura y el cargador). Techo 200. JS 155,4 · CSS 22,0 · HTML 2,1 · resto 4,6 |

Las varas corrieron con `npm run varas -- --solo …`, sobre `2d9ed68-dirty`, con el build delante. Después del arreglo de `cfg` se repitieron `cfg`, `tut.puerta` y `1.8b`.

**El trozo `mia` en `dist/`** (fuera de la entrada; en gzip, que no es la medida de `1.8b`):

| Archivo | Crudo | gzip |
|---|---|---|
| `Mia-*.js` | 10.264 B | 3.961 B |
| `Mia-*.css` | 8.314 B | 2.619 B |
| `miaCanal-*.js` (compartido con el trozo de la guiada, por D-4) | 3.284 B | 1.458 B |
| `mia-burbuja` | 7.924 B | — |
| `mia-cabecera` | 11.022 B | — |

`dist/` no contiene el mando: 0 archivos con «Esta es una respuesta de muestra».

**`cfg`: rojo verdadero, de Mia, y arreglado aquí**
- **Qué dijo la 1.ª corrida:** contraste a 360×640 en «salas», con el texto «Privada con código, o abierta a quien quiera» sobre fondo **#b71729**, que es el rojo del aro. La burbuja, subida sobre el botón anclado, tapaba la nota. Mi sonda solo miraba interactivos y no la vio.
- **Arreglo, dentro de la lámina:** `Mia.jsx` cuenta también las notas de la zona anclada (por su texto) e itera la subida. La sonda volvió a medir con texto e interactivos: todas las pantallas `.sal` quedan libres en los 6 tamaños (§3.2).
- **Hallazgo de la nueva sonda:** el mismo caso en la sala de espera del invitado («Puedes salir cuando quieras…», 390 y 360). Quedó cubierto por el mismo arreglo.
- **Resultado:** `cfg` **verde**.

**`tienda`: rojo por el hueco D-2 (autorizado). Se anota y se traduce en la tanda de código**
- **Punto:** `contraste` en 915×412, vista «premium-eres: las filas atenuadas, aparte», `apagados: 0`. La vara baja el cuerpo al final y cuenta las tres filas atenuadas de Premium siendo premium. Con el hueco al final, esas filas quedan fuera de la vista.
- **Atribución medida, en una worktree efímera de `2d9ed68` limpio** en el scratchpad (ya retirada):
  - **sin cambios**, el punto **pasa**;
  - **con solo el `::after` de D-2**, **cae** igual.
- **En esa worktree, ruido del instrumento que no es de la lámina:**
  - la vara dio otros rojos en `ava` (las imágenes de avatares no existen en la worktree);
  - un `zona` a 412×915 por tiempo de espera, que en el repo no sale.
- **Traducción propuesta para la tanda de código:** que esa vista mida las filas atenuadas al pie de la lista de Premium, no «al final del cuerpo». No se reselló nada.

**`sal`: rojo anterior a la lámina**
- **Punto:** `espera-nombres` · `sal.6` · `esp.sillas`. Espera las iniciales `D, M, C` y recibe `D, '', ''`: las dos invitadas salen con avatar.
- **En `2d9ed68` limpio** (misma worktree) da **el mismo rojo** en los 6 tamaños. No es de Mia. Va a §7.
- Los otros 18 estados de `sal` (108 celdas): verdes.

**Rojo previsto de `tut.puerta` (D-4, cambio sellado)**
- Comprueba que la tarjeta de Mia diga «Pronto» y que al tocarla salga el toast «Pronto» (`scripts/tut/puerta.mjs:237, 251-253`).
- Con D-4 la tarjeta abre la ventana y ya no dice «Pronto».
- **Arrastre en T1 y T3:** «"Aprender por tema" no abrió el índice» y, en T1, «la guiada no abrió la guiada».
  - **Por qué:** la vara toca después esas tarjetas con la ventana de Mia ya abierta encima (en el teléfono ocupa casi toda la pantalla).
  - **Traducción:** cerrar la ventana (la X) antes de seguir.
- **Se anota y se traduce en la tanda de código**: la referencia pasa a «la tarjeta no dice "Pronto" y abre `.mia-ventana`». Aquí no se resella nada.

---

## 6 · Desviaciones

1. **El índice de temas necesita el hueco D-2 y no está autorizado.**
   - **Qué pasa:** en «Cómo se juega» → «Aprender por tema», la última fila queda bajo la burbuja aun al final:
     - a S25 horizontal y a 360×640, tras desplazar;
     - a 390×844 la lista no desplaza y está debajo siempre.
   - **Propuesta:** el mismo `::after` de ≈ 78 px al final de `.sal-cuerpo.es-tem`, con CSS aditivo.
   - **Pide autorización de Victor.** No se aplicó.
2. **La burbuja también sube sobre la zona anclada de las pantallas `.sal`.** D-1 la sube sobre la barra del lobby y la banda de Rankings. La misma regla («si algo ocupa la esquina, por encima») hace falta en dos casos:
   - **El botón anclado.** Cruza la esquina por 5 px a 360×640 en cuatro sitios:
     - Retar a las IAS;
     - Jugar contra jugadores;
     - Armar una mesa;
     - la vitrina («Comprar»).
   - **Las notas de texto que van sobre él:**
     - «Privada con código, o abierta a quien quiera», en «Jugar contra jugadores», a S25 vertical, 390 y 360;
     - «Puedes salir cuando quieras; tu silla queda libre», del invitado en la sala de espera, a 390 y 360.

     Estas notas no son botones: mi sonda solo miraba interactivos y no las vio. **Las encontró la vara `cfg`**, que dio rojo de contraste (texto sobre el rojo del aro, §5). Ahora cuentan por su texto y la medida itera.

   Sobre el botón y las notas el aire es de **6 px, no de 8**: con 8, en «Armar una mesa» a 360 la burbuja pisaba 1 px la tarjeta «Abierta». Con 6 queda **a 1 px** de ella. Es justo: **lo decide Victor viéndolo** (alternativa: burbuja de 52 px solo a 360 de ancho).
3. **Contenido que se desplaza bajo la burbuja.** En la Tienda y en Rankings, las tarjetas y filas pasan por debajo mientras se desplazan (los ✗ del principio, §3.2). El hueco D-2 garantiza que al final todo queda libre; no evita el paso.
4. **El tamaño en la PC es 64 px.** Es propuesta de la lámina; el margen sigue en 12 (D-1). En las pantallas `.sal` a 1920, la burbuja va en la esquina de la **ventana del navegador**, fuera de la columna de 1126 px de la app, como la midió la Fase 0. Si Victor la prefiere pegada a la columna, es un cambio de una línea.
5. **Los textos del rechazo y del fallo son propuesta.**
   - **Por qué:** el normativo solo fija el del tope. Estos dos los pide la ficha (§2.3: «los textos fijos del tope y del rechazo») y D-12 (el fallo del servicio, que no gasta cupo).
   - **Rechazo:** «Con eso no te puedo ayudar. Si es algo de tu cuenta o de un pago, escribe a soporte@ajilei.io y cuéntanos qué pasó.»
   - **Fallo:** «Ahora mismo no puedo responderte. Inténtalo de nuevo en un momento.»
   - **Los sella el rector.**
6. **«¡Hola de nuevo, {nombre}!» (§8.1 n.º 4) nunca sale.**
   - **Por qué:** la conversación dura toda la sesión (§4: la X la conserva y recargar la borra). En la misma sesión no hay una «segunda conversación» en la que el jugador ya hubiera hablado con Mia.
   - **Hoy:** el núcleo lo admite (`claveSaludo(yaHablo)`), pero el canal nunca lo pide.
   - **Lo decide el rector:** quitarlo, o definir cuándo empieza una conversación nueva (p. ej., tras N minutos sin hablar).
7. **El estado `hoja` del mando se partió en dos** (`hoja` y `hoja-solape`), para enseñar las dos variantes de D-14 que pide la ficha.
8. **Reglas de las ideas que la ficha no fija:**
   - una idea cuenta como **usada al mostrarse**: abrir y cerrar la lista sin enviar enseña las mismas tres, y la siguiente tanda sale de las que quedan;
   - cuando un banco **se agota** en la sesión (Perfil tiene 4 ideas y Sala de espera 4), la lista se completa con las ya usadas en vez de quedarse corta;
   - al cambiar de pantalla o de hoja, salen tres del banco nuevo.
9. **Sin el mando** (la build, `vite preview`), toda pregunta acaba, tras los puntitos, en el **texto fijo del fallo**. Es el camino real de D-12 cuando el servicio no contesta, y la tanda de código lo conecta a la función `mia`.
10. **La mesa contra las IAS no se midió con la sonda.** En el bypass, «Sentarme a la mesa» sale desactivado. El 0 de Mia allí se sostiene por construcción, porque la rama `table` no pasa por `conVideo` (B6 de la Fase 0). El 0 de la mesa entre personas sí se midió (§3.2). Para la tanda de código: un vigilante vitest sobre `App.jsx` (B6) o un caso de la vara.
11. **Lo que la tanda de código debe recablear o anotar:**
    - `tut.puerta` (§5);
    - añadir `Mia.jsx`, `mia.css`, `textos.mia.es.js`, `miaCore.js` y las imágenes a `FUERA_DE_LA_ENTRADA` de `scripts/testEntradaLigera.test.js` (INV-84). No se tocó `scripts/` en la lámina;
    - la clave `tut.hub.pronto` ya no la usa la tarjeta de Mia, pero sigue viva en `src/guia/ListaTemas.jsx:55`: no se quitó.
12. **Animaciones con la imagen fija** (normativo §10: se enchufan después):
    - «la burbuja crece hasta la cabecera» se hace con la ventana creciendo desde la esquina de la burbuja y el aro llegando desde 0,76;
    - el **saludo con la mano** y el **parpadeo** esperan los WebP animados de Gemini.
13. **Cómo se vuelve a medir el sitio.** Se usa un `MutationObserver` sobre `#root` (hijos y clases), con un `rAF` por tanda, mientras Mia está montada. No está en la mesa. En la tanda de código conviene medir su costo en el lobby (CPU en reposo) o cambiarlo por observadores más estrechos.

---

## 7 · Fuera de alcance (anotado, no tocado)
- **`sal` · `espera-nombres` · `esp.sillas` rojo en `2d9ed68` limpio:**
  - pide las iniciales M y C de las invitadas, y el bypass ahora las pinta con avatar;
  - probablemente desde los avatares de TIE-1b/TIE-2: no investigado;
  - es para quien toque `sal`.
- **`.git/worktrees/` con carpetas que OneDrive no deja borrar.** `git worktree list` ya muestra solo `main`. **Victor las borra:**
  - `wt` (la worktree efímera de esta lámina, ya retirada);
  - `wt-1a`, `wt-1b`, `wt-1c` y `wt-1d`, de sesiones anteriores.
- **Las capturas** de la sonda quedan en `C:\Users\victo\AppData\Local\Temp\claude\s\317384397400\scratchpad\l1\fotos\` (90 + finales) y los datos en `…\l1\salida\`. Son de consulta y se borran solas con el scratchpad.

---

## 8 · Tiempos y aforo
- **Inicio:** 14:57:11 (comprobaciones de base: HEAD `2d9ed68`, una worktree, `Mia.png` 1254 × 1254 con alfa).
- **Código de la lámina y sonda a 360×640:** hasta 15:08.
- **Medidas en los 6 tamaños:** 15:09–15:12. **Mesa:** 15:13.
- **Cadena eslint → vitest → varas:** 15:14:44–15:40:37 (eslint y vitest en 11 s; varas, 25 min).
- **Atribución de los rojos y arreglo de `cfg`:** 15:41–15:56. Worktree de la base, nueva sonda con texto y nueva corrida de `cfg`, `tut.puerta` y `1.8b`.
- **Cierre:** 15:57.
- **Tope de la ficha:** 90 min de Claude Code sin contar las varas.
  - **Pared total:** unos 60 min.
  - **Sin la espera de las varas:** unos 35 min.
- **El plan no cortó la sesión.**
- **Estado del repo:**
  - sin commits;
  - `git status` = los dos archivos de la Fase 0 + `laminas/asi1/`;
  - los archivos de §1.1 y §1.2;
  - este informe.

---

## 9 · Ajuste L-2

**Ficha:** `AJILEI_ASI-1_Fase1L_Ajuste2_v1.0.md` (7-dic-2026). **Base:** `2d9ed68`, sin commits. **Un alto:** STOP-L2.
No se tocó `docs/AJILEI_ASI-1_Corpus_*` ni su informe (los escribe otra sesión).

### 9.1 · Qué se cambió

**Decisiones de Victor (S-1 a S-5)**

| # | Qué quedó |
|---|---|
| S-1 | **D-14 = variante A.** Con la hoja del ⚙ abierta en el teléfono acostado, la burbuja pasa a la izquierda (medido: S25 horizontal, `lado: izq`, x = 12). Fuera el campo `d14` del canal y el estado `hoja-solape` del mando. |
| S-2 | **Hueco D-2 en el índice de temas** (`temas.css`, aditivo): `.sal-cuerpo.es-tem::after`, ≈ 78 px. Lleva `flex: none`: el cuerpo es una columna flexible y, sin eso, lo encogía a **0 px a 360×640** y a 9,8 px a 390×844 (medido). Al final del índice la última fila queda libre en los 6 tamaños. |
| S-3 | **58 px también a 360.** Sin cambio de código: el aire de 6 px sobre la zona anclada se queda y, en «Armar una mesa» a 360×640, la burbuja queda a 1 px de «Abierta». La X nueva va a ras del borde de arriba para no romper eso (§9.6, 2). |
| S-4 | Textos del rechazo y del fallo **aprobados**: sin cambio de texto, solo el comentario. |
| S-5 | **Fuera «¡Hola de nuevo, {nombre}!».** Se quitan la clave `mia.saludo.4` y el parámetro `yaHablo`: `claveSaludo(azar)`. Quedan seis, **con su número del normativo** (1, 2, 3, 5, 6 y 7). |

**§1 · Cuadrado redondeado**
- **La burbuja y el aro de la cabecera:** radio del **26 % del lado**, en una variable (`--mia-radio`):
  - 58 → **15,1 px**;
  - 64 → **16,6 px**;
  - 76 → **19,8 px**.

  La cara interior lleva el radio menos el grosor del borde, para que las dos curvas vayan paralelas.
- **Tamaños:** sin cambio (58 / 64 / 76).
- **Imágenes reencuadradas:** el círculo cortaba la montura de las gafas por arriba, y el cuadrado la dejaba pegada al borde.
  - **Recorte nuevo** de `laminas/asi1/Mia.png`: `{left: 137, top: 50, lado: 980}`. Antes era `{157, 96, 940}`.
  - **Resultado:** aire sobre las gafas, cara centrada y el pelo entero a los lados.
  - **Pesos:** `mia-burbuja.webp` 8.026 B (antes 7.924) y `mia-cabecera.webp` 11.128 B (antes 11.022).
- **Al abrir, la ventana crece desde la burbuja, esté donde esté.** `Mia.jsx` pone el `transform-origin` con el sitio real de la burbuja. En el teléfono la ventana sigue subiendo, o entrando por el lado.

**§2 · El borde, a la mitad, en dos variantes**

| | Antes | Ahora |
|---|---|---|
| Burbuja 58 | 4 px | **2 px** |
| Burbuja 64 | 4,5 px | **2,25 px** |
| Cabecera 76 | 5 px | **2,5 px** |
| Cabecera compacta 44 (tamaño media, §4) | — | 2 px |

- **Variante T, por defecto (`data-mia-borde="t"`):** un `conic-gradient`.
  - **Tercios por longitud:** un cónico reparte por ángulo, no por longitud, así que medí el contorno del cuadrado redondeado (radio 0,2515 del lado en la línea media del borde; igual en los tres tamaños, que son semejantes). El tercio cae a **59,0°**, no a 60°.
  - **Las uniones:** cada una ocupa el 4 % del perímetro: de 52,3° a 65,7°, de 171,9° a 188,1° y de 294,3° a 307,7°.
  - **Colores medidos:** amarillo arriba, azul a la derecha y rojo a la izquierda. Abajo, en el centro, cae la unión azul-rojo, porque ahí está el límite del tercio.
- **Variante R (`data-mia-borde="r"`):** tres sombras `inset` que siguen el radio.
  - Rojo afuera, azul en medio y amarillo adentro.
  - Cada hilo mide un tercio del grosor: 0,67 px a 58, 0,75 px a 64 y 0,83 px a 76. El grosor total es el mismo que el de la T.
- **El brillo dorado:** sigue recorriendo el contorno cada 24 s, recortado por el radio.

**¿Se distinguen los tres hilos de la R?** Leí los píxeles del aparato a lo ancho del borde izquierdo, de fuera adentro:

| Vista | Píxeles del aparato por hilo | Lo que sale | ¿Se distinguen? |
|---|---|---|---|
| 360×640, 3× | 2 | `#cf142b #cf142b · #003893 #003893 · #ffcc00 #ffcc00` | **Sí, limpios** |
| S25, 2,625× | 1,75 | `#b71937 #71245a #244d7e #9c9239 #f4d231` | **A medias**: los tres tonos están, pero las uniones se mezclan (púrpura, verdoso) |
| PC, 1× | 0,75 | `#9b1d45 #7f8249` | **No**: se funden; no queda ni un píxel azul |

**Capturas:** `laminas/asi1/L2-bordes-T-R.png`, ampliadas sin suavizar.
- **Filas:** PC 1920 (1×), S25 vertical (2,625×) y 360×640 (3×).
- **Columnas:** T burbuja, T cabecera, R burbuja, R cabecera.

**Recomendación: T.** Se lee igual en los tres aparatos; la R solo se ve como tres aros a 3×.

**§3 · Mover, esconder y volver**

| Qué | Cómo quedó |
|---|---|
| **Tocar o arrastrar** | Por debajo de **8 px** es un toque y abre. Desde 8 px es un arrastre, y el clic que llega al soltar se descarta. El puntero se captura al apretar: sin eso, con el ratón, un primer movimiento rápido salía de la burbuja y el arrastre no arrancaba (lo encontró la sonda, §9.6, 3). |
| **Dónde se queda** | Donde se suelta, **siempre entera dentro de la pantalla**, a 8 px o más de cada borde seguro (`env(safe-area-inset-*)`, leído en px de un `span` oculto). Se guarda **en memoria**, en el canal, como fracción de la pantalla del centro de la burbuja. Al girar o cambiar el tamaño, se recoloca dentro. Recargar la devuelve a su esquina medida (D-1). |
| **Sin moverla** | Manda la colocación automática de la lámina (D-1 y S-1). **Movida**, manda el jugador: no se mide nada y la hoja abierta no la cambia de lado. «¿Te ayudo?» sale hacia el lado que tiene sitio. |
| **Lanzar** | Al soltar, **≥ 1,6 px/ms** medidos en los últimos 100 ms y **≥ 40 px** de recorrido. Sale deslizándose en la dirección del dedo, más allá del borde, en 0,28 s, y se esconde. Un arrastre normal se suelta casi parado (< 0,5 px/ms) y un lanzamiento va a 2–5 px/ms. Si el dedo se para más de 100 ms antes de soltar, la velocidad es 0: no se esconde. |
| **La X** | Caja táctil de **32 px**. Se ve un disco oscuro de 18 px con un aspa de 10, a ras del borde de arriba, que asoma 7 px por la derecha. Se oculta mientras se arrastra y con la ventana abierta. |
| **Al esconderla** (X o lanzamiento) | El interruptor pasa a **No**, la ventana se cierra y sale, **cada vez**, «Mia se ocultó. Puedes volver a verla en Configuración.». Es una capa flotante centrada a 108 px del pie, dura 4,2 s y no mueve nada. No se repite al volver de la mesa. Escondida, no sale «¿Te ayudo?». |
| **El interruptor** | `src/lib/miaVisible.js` (nuevo), con la clave **`ajilei.mia`** (`'si'` / `'no'`; sin nada guardado, se ve). Es el molde de `saldoOculto`. **Censada en INV-12:** `scripts/testClavesAlmacen.test.js`, 26 claves y 20 accesores. «Eliminar cuenta» la borra con las demás `ajilei.*`. Cerrar sesión no la toca. |
| **La fila «Mia»** | Va en la hoja del ⚙, **justo después de «Sonido»**, con su mismo componente (`SoundButton`, `lob-fila`) y la pastilla «Sí» / «No». Clave `lob.cfg.mia` en `textos.es.js`: la hoja no lleva los textos del trozo de Mia. El hueco gemelo va en `FilasReservadas` (`HojaConfiguracion.jsx`), para que la hoja no salte al llegar las filas (O1). |
| **En la mesa** (`PartidaPvP`) | La fila sale **apagada** (`aria-disabled`, opacidad 0,4, como «Tapetes»). Al tocarla avisa «Disponible fuera de la mesa» y no cambia nada. Va apagada siempre ahí, viva o muerta la mesa, porque Mia nunca está en la mesa (`cuenta.miaFuera`). |
| **«Pregúntale a Mia»** | Pone el interruptor en **Sí** y abre la ventana. |

**§4 · La ventana en el teléfono vertical**
- **Tres tamaños:**
  - **completa:** la de la lámina;
  - **media:** **55 % del alto** (`55dvh`);
  - **icono:** la ventana cerrada; la conversación se conserva.
- **La barrita:** un asa de 44 × 5 px sobre la franja de arriba de la cabecera.
  - **Caja táctil:** 32 px de alto, desde la izquierda hasta la X.
  - **Arrastrar:** 48 px hacia abajo pasa de completa a media y de media a icono. Hacia arriba, de media a completa.
  - **Tocarla** (o Intro/Espacio sobre ella) alterna completa ⇄ media.
  - **La cabecera completa** crece 6 px para dejarle sitio.
- **Tocar el campo** pasa la ventana sola a completa.
- **Al abrir:** siempre en completa.
- **Media, la cabecera compacta:**
  - Mia a 44 px, a la izquierda del título;
  - el título a 16 px;
  - la cabecera mide 83 px (completa: 106).
- **Media, la prioridad:** la conversación cede primero (`flex-basis: 0`), así que las ideas, abiertas, quedan enteras. Si un día no cupieran, se desplazarían ellas; el campo no se va nunca.
- **Teléfono acostado y PC:** sin tamaños ni barrita, como estaban, más la X de la burbuja.

**Un cambio que la ficha no pedía y la fila nueva hizo necesario (§9.6, 1):** con la hoja abierta, la burbuja baja a su esquina de 12 px.

### 9.2 · Archivos

**Nuevos**
- `src/lib/miaVisible.js`;
- `laminas/asi1/L2-bordes-T-R.png`.

**Del trozo de Mia, cambiados respecto de la 1L**
- `src/components/Mia.jsx`;
- `src/styles/mia.css`;
- `src/lib/miaCanal.js`;
- `src/lib/miaCore.js`;
- `src/config/textos.mia.es.js`;
- `src/dev/miaMando.js`;
- `src/assets/mia/mia-burbuja.webp` y `mia-cabecera.webp`.

**Del repo, tocados en el L-2**
- `src/components/HojaContenido.jsx`: la fila;
- `src/components/HojaConfiguracion.jsx`: el hueco gemelo de la fila;
- `src/styles/hojaConfiguracion.css`: la fila apagada, aditivo;
- `src/screens/PartidaPvP.jsx`: `miaFuera`;
- `src/screens/ComoSeJuega.jsx`: `mostrar()` y `abrir()`;
- `src/config/textos.es.js`: `lob.cfg.mia`;
- `src/styles/temas.css`: S-2;
- `scripts/testClavesAlmacen.test.js`: el censo de `ajilei.mia`.

**Para que lo borre Victor:** `src/assets/mia/vista.png` (106 KB). Lo dejó por error el script que derivó las imágenes; nada lo importa y no llega a `dist/`.

### 9.3 · Direcciones de la PC

Primero `npm run dev` en 5173, con el bypass. Todas valen con `&borde=t` (por defecto) o `&borde=r`.

| Estado | Dirección |
|---|---|
| Burbuja, borde T | `http://localhost:5173/?mia=cerrada&guia=cobrado&borde=t` |
| Burbuja, borde R | `http://localhost:5173/?mia=cerrada&guia=cobrado&borde=r` |
| Ventana media (en la PC, con ventana estrecha y alta) | `http://localhost:5173/?mia=media&guia=cobrado` |
| Interruptor en No y la hoja con la fila | `http://localhost:5173/?mia=oculta&guia=cobrado` |
| El aviso «Mia se ocultó…» (a los 1,5 s) | `http://localhost:5173/?mia=aviso&guia=cobrado` |
| Hoja abierta (D-14 A en el teléfono acostado) | `http://localhost:5173/?mia=hoja&guia=cobrado` |

`oculta` y `aviso` dejan `ajilei.mia` en **No** en el aparato. Cualquier otro estado del mando lo vuelve a **Sí**. Sin `?mia=`, se respeta lo guardado.

### 9.4 · Medidas

**Cómo se midió**
- **Sondas:** dos, en el scratchpad (`…\scratchpad\l2\medir.mjs` y `gestos.mjs`).
- **Navegador:** Playwright con Edge.
- **Servidor:** `npm run dev` en 5173, con el bypass. Era un servidor ya levantado de este repo; no se tocó.
- **Vistas:** los 6 tamaños de siempre.
- **La sonda de medida es la de la 1L**, más:
  - la X cuenta en los choques, por su disco visible;
  - el último elemento del índice de temas.

**La burbuja en su sitio** (14 casos × 6 tamaños, con la franja de la Noche encendida)
- **Igual que en la 1L, con el cuadrado:** la misma caja (58 / 64) y los mismos pies.
  - **Lobby:** 91 / 88 / 83 en S25 vertical / 390 / 360.
  - **Rankings:** 104 / 102 / 99.
  - **Vitrina, Retar y Armar:** 63 a 360.
  - **Jugar contra jugadores:** 88 / 85 / 82.
- **0 choques nuevos** con interactivos, texto, la franja de la Noche o los avisos.
- **El contenido que se desplaza** sigue pasando por debajo mientras se desplaza (desviación 3 de la 1L): Tienda, Rankings y, ahora, el índice. Al final, todo queda libre en los 6 tamaños.
- **El índice de temas, al final:** la última fila queda libre en los 6 tamaños; antes del S-2 no lo estaba a S25 horizontal, 390 ni 360.
- **La hoja del ⚙ abierta, en el teléfono vertical:** la burbuja baja a su esquina, sobre la barra del lobby. `elementFromPoint` sobre «Cómo se juega» devuelve `lob-velo is-on` a 360, 390 y 412: la barra está bajo el velo y no se puede tocar. La sonda lo cuenta como choque porque no ve el velo. Con la burbuja subida, como en la 1L, tapaba la fila «Eliminar cuenta», que sí se toca (§9.6, 1).
- **En el teléfono acostado con la hoja abierta:** a la izquierda (S-1).

**La fila «Mia» con «Acerca de» abierto**
- **En todas las vistas:**
  - la fila va justo después de «Sonido»;
  - todas las filas miden 44 px o más;
  - la hoja **cabe** en su techo.
- **A 360×640:**
  - hoja de 568 px, igual al techo;
  - el cuerpo se desplaza;
  - la fila mide 44,73 px.

| Vista | Alto de la hoja / techo | Lo que se desplaza |
|---|---|---|
| PC 1920 | 879 / 960 | nada |
| PC 1366 | 648 / 648 | el cuerpo |
| S25 vertical | 659 / 833 | nada |
| S25 horizontal | 330 / 330 | la hoja entera |
| 390×844 | 639 / 766 | nada |
| 360×640 | 568 / 568 | el cuerpo |

**Los gestos:** 6 vistas, 0 fallos (16 a 26 comprobaciones según la vista).

| Prueba | Resultado |
|---|---|
| Tocar abre; un temblor de 5 px es un toque | ✓ en las 6 |
| Arrastrar a 4 sitios y a uno fuera de la pantalla | Queda dentro y entera, con la X; no abre; recordada ✓ |
| Cambiar de pantalla | Sigue donde la dejó ✓ |
| Movida, tocar | Abre ✓ |
| Lanzar al borde derecho | Se esconde, aviso, `ajilei.mia = no` ✓. El aviso se va solo ✓ |
| ⚙ con No | La fila dice «No»; tocarla → «Sí» y vuelve la burbuja ✓ |
| La X | Se esconde, aviso, No ✓ |
| Recargar con No | Sigue escondida ✓ |
| «Pregúntale a Mia» con No | Sí y abre ✓ |
| PvP (el traje «arrancando», con el trozo de la mesa retenido) | Fila apagada, «Disponible fuera de la mesa», el interruptor no cambia, **0 nodos de Mia** ✓ |
| Ventana: completa → media → completa → media → icono, y reabrir | Completa, con la conversación ✓ (S25 vertical, 390, 360) |
| Media, tocar el campo | Completa ✓ |
| Tocar la barrita | Alterna ✓ |

**La ventana media, medida**

| Vista | Alto | Cabecera | Ideas (las 3 enteras, sin desplazarse) | Conversación | Campo |
|---|---|---|---|---|---|
| S25 vertical | 503 px (0,55) | 83 | 163 | 184 | 70, a la vista |
| 390×844 | 464 px (0,55) | 83 | 163 | 145 | 70, a la vista |
| 360×640 | 352 px (0,55) | 83 | 163 | 33 | 70, a la vista |

La sonda de gestos repitió una vez la PC 1366: con 12 navegadores a la vez, el soltar llegó más de 100 ms después del último movimiento y el lanzamiento contó como parado. Sola, pasó (16/16, antes de la prueba de PvP). Es carga de la máquina, no del producto.

### 9.5 · Varas, pruebas y peso

| Prueba | Resultado |
|---|---|
| `npx eslint .` | **0** problemas |
| `npm test` (vitest) | **3416 / 3416** · 131 archivos (con el censo de `ajilei.mia`) |
| `lob` | **verde** (43 s) |
| `tienda` | **rojo conocido, por el hueco D-2**: el mismo único punto de la 1L (`contraste`, 915×412, «premium-eres: las filas atenuadas, aparte», `apagados: 0`). Aislamiento verde |
| `rnk` | **verde** (40 s) |
| `cfg` | **rojo por la fila nueva (autorizado)**: 5 puntos, todos `tapetes` («entre Sonido e Idioma»), uno por tamaño, porque ahora va «Mia» entre «Sonido» y «Tapetes». Todo lo demás, verde, incluido el contraste con la X nueva. 8 min 04 s |
| `sal` | **rojo anterior a la lámina**: el mismo `espera-nombres` · `sal.6` en los 6 tamaños. Las otras **108** celdas, verdes |
| `pue.espera` | **verde** (22 s; incluye `espera.hoja`, la hoja con la fila nueva y su hueco gemelo) |
| `tut.puerta` | **rojo previsto por D-4**, el de la 1L: «Pronto» fuera de su sitio y la tarjeta de Mia sin «Pronto» (T1, T3 y T6), más el arrastre de T1 y T3 con la ventana abierta encima |
| `1.8b` | **VERDE · 184,1 KiB** en el cable (184,0 en la 1L: **+0,1 KiB**). Techo 200. JS 155,4 · CSS 22,0 · HTML 2,1 · resto 4,6 |

**Cómo corrieron las varas**
- **Orquestador:** `lob`, `tienda`, `rnk`, `pue.espera` y `1.8b` con `npm run varas -- --solo …`, sobre `2d9ed68-dirty`, con el build delante.
- **A mano, por el puerto:** `cfg`, `tut.puerta` y `sal` dieron **error de instrumento** (código 2) en el orquestador: piden el 5173 y estaba ocupado por un servidor de este repo que no levanté yo. El arnés no lo toca, y yo tampoco. Las corrí a mano con otro puerto, sobre el mismo `dist/`:
  - `node scripts/diagDSK.mjs cfg --puerto-aux=5181`;
  - `node scripts/diagDSK.mjs tut puerta --puerto=5180`;
  - `node scripts/diagSAL.mjs sal --puerto=5180`.
- **Al terminar:** ningún puerto de las varas quedó escuchando.

**`cfg`, para la tanda de código:** la referencia de `scripts/cfg/cfg.mjs:999` pasa a «Sonido → Mia → Tapetes → Idioma». Además conviene que `cfg` mida la fila «Mia»: Sí/No, `ajilei.mia`, y apagada en el traje de PvP. No se reselló nada.

**El trozo en `dist/`** (gzip, que no es la medida de `1.8b`):

| Archivo | Crudo | gzip |
|---|---|---|
| `Mia-*.js` | 15.165 B | 5.592 B |
| `Mia-*.css` | 12.377 B | 3.418 B |
| `miaCanal-*.js` | 3.639 B | 1.613 B |
| `miaVisible-*.js` (trozo propio, compartido por Mia, la hoja y la guiada) | 380 B | 286 B |
| `mia-burbuja` / `mia-cabecera` | 8.026 / 11.128 B | — |

La clave `ajilei.mia` no está en la entrada: la entrada nombra `miaVisible-*` solo en su lista de precarga. `dist/` no contiene el mando: 0 archivos con «Esta es una respuesta de muestra».

### 9.6 · Desviaciones del L-2

1. **Con la hoja del ⚙ abierta, la burbuja baja a su esquina (12 px).**
   - **Por qué:** con la fila «Mia» la hoja creció una fila y, a 360×640, la burbuja subida sobre la barra del lobby (pie 83) tapaba 9 px de «Eliminar cuenta».
   - **Por qué abajo:** la barra y la zona anclada quedan bajo el velo de la hoja (comprobado con `elementFromPoint`), así que ahí no hay nada que tocar.
   - **Dónde vive:** `medirPie` devuelve `null` con la hoja abierta.
   - **Lo que no fija la ficha.** Lo ve Victor.
2. **La X va a ras del borde de arriba de la burbuja y asoma solo por la derecha** (7 px).
   - **Por qué:** con la X asomando también 4 px por arriba, en «Armar una mesa» a 360×640 pisaba 3 px la tarjeta «Abierta», que S-3 deja a 1 px.
   - **Consecuencia:** el borde mínimo al arrastrar es 8 px.
3. **La captura del puntero va al apretar, no al pasar los 8 px.**
   - **Qué encontró la sonda:** con el ratón, un primer movimiento largo salía de la burbuja y el arrastre no arrancaba.
   - **Con el dedo** no pasaba: el navegador captura el toque solo.
4. **La variante R se funde en la PC** (§9.1). Recomiendo la **T**.
5. **El mando toca el interruptor de verdad:** `oculta` y `aviso` lo guardan en No, y cualquier otro estado lo devuelve a Sí. Sin `?mia=`, lo guardado manda: tras `?mia=oculta`, `http://localhost:5173/` abre sin burbuja hasta tocar la fila del ⚙.
6. **El trozo de Mia se carga también con el interruptor en No.**
   - **Qué hace hoy:** `MiaRanura` no lo mira. Así el mando funciona y el aviso puede vivir en el trozo.
   - **Costo:** con No, el jugador baja igual el trozo de Mia (≈ 9,0 KB en gzip: JS 5.592 B y CSS 3.418 B, más el `miaCanal` compartido), sin las imágenes, que solo se piden al pintarse.
   - **Para la tanda de código:** no pedirlo con No; la ranura lee `miaVisible` y lo pide cuando pase a Sí.
7. **`?mia=media`** enseña además una pregunta con su respuesta y las ideas abiertas, para ver de una vez que las ideas y el campo caben.
8. **`cfg` y la fila nueva.**
   - **Qué espera la vara hoy:** «Tapetes» justo después de «Sonido» e «Idioma» justo después de «Tapetes» (`scripts/cfg/cfg.mjs:999`).
   - **Qué cambia:** con «Mia» entre «Sonido» y «Tapetes», la primera condición cae. Es el cambio autorizado (§9.5).
   - **`espera.hoja` (`diagPUE`):** mide que las filas no muevan la caja de la hoja; por eso va el hueco gemelo en `FilasReservadas`.
9. **Los seis saludos guardan su número del normativo** (1, 2, 3, 5, 6 y 7): no se renumeró, para que cada clave siga apuntando a su línea del §8.1.
10. **Las imágenes se escribieron con un script** (`sharp`), como en la 1L: un binario no se escribe con `Edit` ni `Write`. Se le escapó `vista.png` (§9.2).
11. **Con el teclado, la burbuja no se mueve.** Se abre (Intro), se esconde (su X es un botón) y la barrita alterna los tamaños. Moverla es de puntero.
12. **INV-12 en el documento de Invariantes** no se tocó: el censo que manda es la prueba, y ya lleva `ajilei.mia`. Lo que queda para la tanda de código:
    - la fila del documento;
    - `miaVisible.js` en `FUERA_DE_LA_ENTRADA` de `scripts/testEntradaLigera.test.js`, junto con lo de la 1L (desviación 11).

### 9.7 · Tiempos y aforo

- **Llegó la ficha:** 19:17:45.
- **Lectura y código (S-1 a S-5, forma, borde, gestos, interruptor, fila, tamaños, mando):** 19:18–19:30.
- **Sondas, arreglos y repeticiones:** 19:30–19:38.
  - **Medida y gestos** en los 6 tamaños, tres pasadas.
  - **Arreglos que salieron de ellas:**
    - la burbuja con la hoja abierta;
    - la X a ras;
    - la captura del puntero;
    - `flex: none` en el índice;
    - la prioridad de las ideas en media.
- **eslint y vitest:** 19:38.
- **Varas:**
  - **orquestador:** 19:38:46–19:43:32;
  - **a mano** (`tut.puerta`, `sal`, `cfg`): 19:51–20:04.
- **Informe:** escrito mientras corrían las varas. **Cierre:** 20:05.
- **Tope de la ficha:** 75 min sin contar las varas.
  - **Pared total:** unos 47 min.
  - **Las varas:** unos 18 min de esa pared, con el informe escribiéndose en paralelo.
- **El plan no cortó la sesión.**
- **Estado del repo:**
  - sin commits; HEAD `2d9ed68`;
  - `git status`: lo de la 1L, más:
    - `src/lib/miaVisible.js`;
    - `laminas/asi1/L2-bordes-T-R.png`;
    - los archivos tocados de §9.2.
- **Las capturas y los datos de las sondas** quedan en `C:\Users\victo\AppData\Local\Temp\claude\s\317384397400\scratchpad\l2\`:
  - `fotos\` y `salida\`: la medida;
  - `gestos\`: los gestos, con sus capturas;
  - `bordes\`: el borde ampliado;
  - `varas\`: los registros de `cfg`, `tut.puerta` y `sal`.
