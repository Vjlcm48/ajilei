# AJILEI · TIE-2 · Escaparate de la tienda
## Fase 1L · Informe del STOP-L · v1.0

**Ejecutor:** Claude Code · 5-dic-2026 · sobre `3f2f2b1` (árbol limpio al empezar).
**Ficha:** `AJILEI_TIE-2_Fase1L_Lamina_v1.0.md`.
**Resultado:** lámina construida detrás de `?esc=`. Sin commits, sin push, sin servidor y sin protegidos.
**Tiempo real:** de las 07:07 a las 07:22 (unos 15 min de reloj de 60). El plan no cortó la sesión.

---

## 1 · T-0 (lectura)

1. **Barra y estante Tapetes de hoy.**
   - La barra es `Estantes` (`src/screens/Tienda.jsx:76-105`). Es una fila `sal-chips tie-estantes` que se desplaza en teléfono (`src/styles/tienda.css:92-119`).
   - Lo seleccionado lleva borde y tinta de oro (`src/styles/salas.css:588`).
   - El orden sale de `ESTANTES` (`src/hooks/tiendaCore.js:14-20`): monedas · tapetes · reversos · avatares · premium.
   - El estante inicial es `ESTANTE_POR_DEFECTO = 'tapetes'` (`tiendaCore.js:21`), normalizado en `Tienda.jsx:443`. `App.jsx:368-370` abre en `'tapetes'` y el «+» abre en `'monedas'` (`App.jsx:1030`).
   - El estante Tapetes es `ListaTapetes` (`Tienda.jsx:216-246`, CSS en `tienda.css:128-172`).
2. **Catálogo de tapetes y sus tokens.**
   - El catálogo está en `src/config/tapetes.js:19-55`: id, nombre, descripción, precio y tonos. Los ids son contrato.
   - Los tokens de color están en `src/styles/tapetes.css`: grafito `:129`, azul `:148`, vinotinto `:167` y tricolor `:197-227`, cuyas bandas son `--tap-tri-*` (`:216-226`).
   - Los tonos claro y oscuro están en `:297-358`. El verde son los tokens por defecto de `src/styles/theme.css:42-51`.
   - Todos se declaran con `:is(body, .vit)[data-tapete=…]`. Por eso cualquier `.vit` con `data-tapete` lee los nueve valores. «Medio» es el tono `actual`, que va sin atributo.
3. **Muestra, precio, «Usar» y «✓ En uso» de hoy.**
   - La muestra es `Pastilla` (`Tienda.jsx:206-214`), que usa `Vitrina tamano="muestra"` (`src/components/Vitrina.jsx:36-38`, `src/styles/vitrina.css:116-125`).
   - El precio es `span.tie-precio` (`Tienda.jsx:240`), «Usar» es `button.sal-chip.tie-usar` (`:236-238`) y «✓ En uso» es `span.tie-enuso` en oro (`:233`, `tienda.css:168`).
4. **Corona y moneda.**
   - La corona es `src/components/Corona.jsx:17-25` (con `corona.css`).
   - La moneda es `src/components/ChipToken.jsx` (`size="icon"`).
   - Las dos se reutilizan tal cual, sin copiarlas.
5. **`letra.css` y la tienda.**
   - Solo hay una regla que toque la tienda: `:is(.lobby, .sal) .lob-fila .tie-cfg-txt small` (`src/styles/letra.css:12`), que es la fila del ⚙ y no el estante.
   - La barra y las filas de hoy toman su letra de `salas.css:574-586` y `tienda.css:155`.
   - Las clases `esc-*` no chocan con ninguna.
6. **El ojito.** Tienda lo lee de `lib/saldoOculto` (`Tienda.jsx:453`) y lo pasa a la píldora (`:587-588`). La ventana de compra enseña siempre el saldo (`Tienda.jsx:69-72`, INV-69).
7. **Modos del arnés que miden la tienda.** No se tocan; esto es lo que habrá que recablear en la tanda de código:
   - `scripts/tie/tienda.mjs` (`diagDSK tienda`):
     - `ESTANTES` (`:228-243`) lee `.tie-estantes`, `.tie-estante`, `data-accion="tie-estante-<id>"`, el orden de ids, `aria-pressed`, `desplaza` y `activoEntero`.
     - Las zonas táctiles (`:192-195`) son `.tie-estante`, `.tie-art-abre` y `.tie-usar`.
     - La lista de tapetes (`:714-715`) se lee con `.tie-art`, `data-tap`, `tie-enuso` y `tie-usar`. Hay clics en `[data-tap=…] [data-accion="tie-art"]` (`:354`, `:780`) y en `tie-estante-premium` / `tie-estante-tapetes` (`:757-778`).
   - `scripts/diagDSK.mjs:11663` y `:12399` hacen clic en `[data-tap="grafito"] [data-accion="tie-art"]`. Los usan el barrido `msg` (`tienda:tapetes`) y otro modo.
   - `scripts/cfg/cfg.mjs:1201` lee `[data-tap="grafito"] [data-accion="tie-enuso"]`.
   - `scripts/diagPUE.mjs:1313` usa `listo: '.tie-estantes'`.
   - `scripts/lec/lec.mjs:79` y `:93` tienen los pisos `.tie-estante .tie-pronto` y `.sal-chip:not(.tie-estante)`.
   - Ojo en la tanda: `ESTANTES().ids` comprueba el orden. La barra 3 + 2 cambia ese orden (monedas, premium, avatares, tapetes, reversos), y `desplaza` deja de tener sentido.
8. **Carga diferida.** Tienda va en carga diferida (`App.jsx:98`, `lazy(trozos.tienda.fabrica)`). Lo esperado en `1.8b` es 0. Lo medido está en §3.6.

**STOP-0:** no salta. El árbol estaba limpio, no hace falta tocar ningún protegido, y el orden y los ids de los estantes son del cliente (`tiendaCore.js`), no del servidor. El arnés solo los mide sin el mando.

---

## 2 · Lo construido

| Ruta | Qué es |
|---|---|
| `src/dev/escaparateMando.js` | Lee `?esc=1 \| nuevo \| falta \| ojito \| todo`, con `&sel=a\|b`, `&hero=a\|b` y `&brillo=0\|1`. Cada estado imitado trae comprados, en uso, saldo y ojito. |
| `src/dev/escaparate.jsx` | `Escaparate`, que devuelve `null` sin el mando, más `BarraEstantes` (3 + 2), `MesaMini`, `Accion` y `EstanteTapetes` (1 + 2 + 2, en orden fijo por precio). |
| `src/dev/escaparate.css` | Todo con clases `esc-*`, aditivo y sin marca de importancia. La barra y la lista de hoy se esconden con `.sal-cuerpo:has(> .esc-raiz) > …` y siguen en el DOM. |
| **Enganche** `src/screens/Tienda.jsx:29` (import) y `:602` (una línea JSX) | Monta `Escaparate` con lo que Tienda ya tiene: `estante`, `irAEstante`, `foto`, `saldo`, `oculto`, `ocupado`, `abrirDe('tapete')`, `usarDe(control)` y `avisar`. Se retira en la tanda de código. |
| `laminas/tie2/` (sin seguimiento de git) | `capturas.mjs` (capturas y medidas), `toque.mjs` (comprueba el toque), `medidas.json` y 27 PNG. |

**Detalles de diseño:**
- **Barra.**
  - Rejilla de 6 columnas: cada pastilla ocupa 2, y la cuarta empieza en la columna 2, así que las de abajo miden lo mismo que las de arriba y quedan centradas. Alto 46 px.
  - Premium lleva la corona, un filo de oro de 1,5 px, un degradado de oro suave, la tinta `--gold-hover` y un halo.
  - Seleccionado S-a: `#2e8b55` con texto blanco. S-b: `#f3ead6` con texto `--green-abyss`.
  - Premium seleccionado: el relleno de la variante, más un filo interior de 2 px de oro y la corona. En S-b la corona pasa a `--gold-brand-deep` para no perderse sobre el marfil.
- **Mesa en miniatura.**
  - Es una raíz `.vit` con `data-tapete` (lee los tokens en tono «Medio»), dentro una baranda ovalada (cuero oscuro con filete de oro) y el fieltro (radial `--green-bright → base → deep`).
  - En el Tricolor, el fieltro lleva sus bandas `--tap-tri-*` sin la viñeta de la mesa, levantadas con `saturate(2.2) brightness(2.1)`, solo en la miniatura y en una capa propia, para que el filtro no toque las cartas.
  - No usa `gameTable.css`, `opponentPanel.css` ni la geometría del óvalo.
- **Pieza estrella.**
  - H-a lleva tres cartas boca abajo con el reverso oficial (`MiniReverso reverso="oficial"`); H-b va sin cartas.
  - La cinta diagonal «Edición Especial» va en oro, en la esquina superior derecha.
  - Borde N2: 2 px `--gold-brand` con un halo de 18 px.
  - El reflejo es una franja diagonal que tarda unos 2,4 s en cruzar y se repite cada 6 s. Con `prefers-reduced-motion: reduce` no se mueve. `&brillo=0` lo apaga.
- **Tarjetas pequeñas.** Borde N1 de 1,5 px en oro al 0,62, la miniatura 16:9, el nombre y la acción. Ninguna lleva descripción.
- **Acción.** Misma caja en los cuatro estados (alto 44):
  - el precio, como pastilla dorada con la moneda a 1,45 em;
  - «Usar», con contorno marfil;
  - «✓ En uso», en blanco con la marca en verde claro, sin oro.
- **«Te faltan X».** La línea tiene su sitio reservado siempre (O1, `visibility`) y no se ve con el ojito.
- **El toque.**
  - Con `?esc=1`, tocar una tarjeta o su precio llama al `abrirDe('tapete')` de hoy. Comprobado: la vitrina de Azul se abre y no sale ningún pedido nuevo.
  - En los estados imitados, el toque solo avisa con «Lámina: estado imitado, sin servidor» (comprobado: 0 pedidos).

---

## 3 · Medidas (§5)

Instrumento: `laminas/tie2/capturas.mjs`, Edge 158.0.4370.61 sin cabeza, DPR 2, `reducedMotion: reduce`, contra `npm run dev` (5173, bypass).

### 3.1 Letra

| Viewport | Pastillas (hoy) | Nombre pequeño (hoy) | Nombre Tricolor | Precio / Usar |
|---|---|---|---|---|
| 360×640 | **18 px** (12,96) | **16 px** (12,96) | 19,44 px | 16,56 px |
| 390×844 | **19,5 px** (14,04) | **17,16 px** (14,04) | 21,06 px | 17,94 px |
| 1920×1080 | **23 px** (21,6) | **23 px** (21,6) | 28 px | 20 px |

- Fórmulas:
  - pastillas: `clamp(18px, 5u, 23px)`;
  - nombres: `clamp(16px, 4,4u, 23px)`;
  - Tricolor: `clamp(19px, 5,4u, 28px)`;
  - acción: `clamp(16px, 4,6u, 20px)`.
- Ninguna pastilla ni ningún nombre se corta ni se encoge (`scrollWidth ≤ clientWidth` en todas).
- **Aire interior de cada pastilla**, en px por lado:

| Viewport | Monedas | Premium | Avatares | Tapetes | Reversos |
|---|---|---|---|---|---|
| 360 | 16,1 | **4,8** | 19,1 | 21,8 | 17,9 |
| 390 | 17,5 | 5,2 | 20,6 | 23,6 | 19,4 |

  Premium, con la corona, es la pastilla que más se acerca al filo. Ya va con la corona reducida a 0,96 em y el hueco entre pastillas a 1,6u. Es la cota de D-4.
- Zona táctil: pastillas de 46 px de alto, y acciones de 44 px como mínimo.

### 3.2 Qué se ve sin desplazar

- **360×640:** la barra, el Tricolor y la **primera fila de dos entera**.
  - La fila termina en 611,0 px. La zona anclada del pie empieza en 618,8 y el cuerpo visible acaba en 627,4. Sobran 7,8 px.
  - Para conseguirlo, el Tricolor va a 2,65:1 en pantallas de menos de 700 px de alto (2,3:1 en las demás). Con 2,3:1 se pasaba 10,1 px.
  - Por debajo asoma el borde superior de la segunda fila.
- **390×844:** la barra, el Tricolor y la primera fila (termina en 669,0). La segunda fila se ve hasta unos 150 px de sus ~197, y su botón queda bajo el pliegue.
- **1920×1080:** todo, porque las cuatro pequeñas van en una fila. La fila termina en 879,5 y la zona anclada empieza en 1044,6.

### 3.3 Contraste de los bordes

Píxel del borde contra el fondo de la tienda, a 4–6 px por fuera.

| | 360×640 | 390×844 | 1920×1080 |
|---|---|---|---|
| **N1** (oro al 0,62, 1,5 px) | **4,23:1** | **4,39:1** | **3,95:1** |
| **N2** (oro pleno, 2 px) | 9,99:1 | 9,90:1 | 7,48:1 |

N1 supera el objetivo de 3:1 en los tres viewports. En escritorio el fondo es más claro, porque es el centro del degradado de `.sal`.

### 3.4 Alto de la barra

| Viewport | Barra nueva (2 filas) | Barra de hoy | Diferencia |
|---|---|---|---|
| 360×640 | 99,2 px | 44 px (1 fila que se desplaza) | **+55,2 px** |
| 390×844 | 99,8 px | 44 px | **+55,8 px** |
| 1920×1080 | 104,0 px | 97,6 px (ya parte en 2 filas) | **+6,4 px** |

### 3.5 Sin el mando

- `diagDSK tienda`: **VERDE**, código 0. 234/234 comprobaciones con `ok`, ruido de fotos 0 de 24 y aislamiento verde (54 contextos, 0 escapadas). 173,5 s.
- `diagDSK lob`: **VERDE**, código 0. 159/159 con `ok` y aislamiento verde (11 contextos).
- Las dos corrieron sobre el `vite build` de este árbol, con la lámina dentro, en el preview 4173 que levanta el arnés. No se tocaron.
- Sin `?esc=`, `Escaparate` devuelve `null`. Así lo deja ver la captura `*_hoy.png` (`escMontada: false`), y el DOM de la tienda queda como hoy.

### 3.6 `1.8b`

- VERDE con **183,9 KiB** en el cable, igual que la línea base de `HEAD` medida en una copia `git archive HEAD` con la unión de `node_modules`.
- **En bytes, la diferencia no es exactamente 0:**

| Recurso | Crudo | gzip |
|---|---|---|
| `index-*.js` | +3 B (536.700 frente a 536.697) | +2 B |
| `index.html` | igual | +1 B |
| `index-*.css` | igual | igual |

- Hay **0 rastros de la lámina en la entrada** (ni `esc-` ni `escaparate`). Los bytes salen de los nombres con hash de los trozos, que cambian todos: el mapa de dependencias de la entrada los enumera, y el +3 cambia con el reparto de esos nombres.
- La lámina va entera en el trozo `Tienda-*`.

### 3.7 Capturas en `laminas/tie2/`

- 27 PNG en total: 9 por cada viewport (`360x640`, `390x844`, `1920x1080`):
  - `_hoy`, la tienda de hoy sin el mando;
  - `_falta_sela_heroa`;
  - `_falta_selb_herob`;
  - `_nuevo_sela_heroa`;
  - `_ojito_sela_heroa`;
  - `_todo_sela_heroa`;
  - `_1_sela_heroa`, con los datos del bypass: saldo 5.000 y solo el verde;
  - `_premium_sela` y `_premium_selb`, solo la barra, con Premium seleccionado (para D-1).
- El reflejo no sale en las capturas, que se toman con movimiento reducido. Victor lo ve en vivo.

### 3.8 Luminancia del fieltro

Media del centro del óvalo, en 360×640 con H-b.

| Tricolor | Verde | Vinotinto | Azul | Grafito |
|---|---|---|---|---|
| **0,130** | 0,065 | 0,036 | 0,035 | 0,030 |

El Tricolor es el más luminoso de la lista, con el doble que el verde (§0.1.13 ✓).

### 3.9 Pruebas y estado del árbol

- `npx eslint .` 0.
- `vitest` no se corrió: no hay lógica nueva de producción.
- `git status --short` al final:
  ```
   M src/screens/Tienda.jsx
  ?? laminas/tie2/
  ?? src/dev/escaparate.css
  ?? src/dev/escaparate.jsx
  ?? src/dev/escaparateMando.js
  ```
  Además está este informe (`docs/reportes/…`). Todo entra en §1.

---

## 4 · Desviaciones (con su porqué)

1. **El enganche son dos líneas, no una:** el import (`Tienda.jsx:29`) y el montaje (`:602`). En JSX no se puede importar en la misma línea. La parte funcional sí es una sola línea.
2. **La barra y la lista de hoy siguen montadas, aunque escondidas, cuando el mando está activo.** Así el enganche cabe en una línea y no se toca ninguna línea existente de `Tienda.jsx`.
3. **En los estados imitados el toque no abre la vitrina: avisa.** La vitrina de hoy compraría con la foto y el saldo reales, y la ficha pide que en esos estados nada llame al servidor. Con `?esc=1` sí abre la vitrina de hoy (comprobado).
4. **`?esc=ojito` solo tapa la línea «Te faltan».** La cifra de la píldora de la barra sigue el ojito real de Tienda: la píldora es de la carcasa y la lámina no la toca. Para ver la píldora tapada, se pulsa el ojo.
5. **Los textos nuevos de la lámina** («Edición Especial», «Te faltan {n}» y el aviso de lámina) van en `sumarTextos` dentro del propio andamio. En la tanda de código pasan a `textos.tie.es.js`.
6. **El Tricolor va a 2,65:1 cuando el alto es menor de 700 px**, para que la primera fila entre en 360×640 (§3.2). También hay una regla de 3,4:1 para el teléfono acostado (alto ≤ 600) que **no se ha medido**: el S25 en horizontal lo prueba Victor.
7. **Contraste del seleccionado S-a:** blanco sobre `#2e8b55` da **4,25:1**.
   - En 390 (19,5 px en negrita) es letra grande y basta con 3:1.
   - En 360 (18 px en negrita, por debajo de 18,67) se queda corto del 4,5 que pide la letra normal.
   - S-b (`--green-abyss` sobre marfil) da unos 15:1.
   - Si Victor elige S-a, en la tanda se oscurece el verde a 4,5 o más.
8. **Capturas en Edge 158** (no en el Chromium sellado del arnés): `playwright-core` no tiene un Chromium suelto en este equipo. Las varas `diagDSK` usaron su navegador de siempre.

**Fuera de alcance, anotado y sin arreglar:**
- La cinta pisa la esquina de la baranda del Tricolor en 360 y 390. Es aceptable en lámina: si Victor la quiere fuera del óvalo, se encoge la mesa.
- Por pedir: Victor borra `laminas/tie2/` cuando ya no lo necesite, y en la tanda de código los tres `src/dev/escaparate*` y las dos líneas de `Tienda.jsx`.
- Queda en el scratchpad la copia de `HEAD` sin unión (`…\scratchpad\head`). No está en el repo.

---

## 5 · Cómo verlo

Igual que en la §7 de la ficha:
- **PC:** `npm run dev` y abrir `localhost:5173/?esc=falta&sel=a&hero=a`, cambiando los valores.
- **S25:** `npm run build`, después `npx vite preview --host`, después el túnel, y en el teléfono `<url>/?esc=1`.
- Desde el lobby se entra en la tienda: el mando se lee al abrirla.

---

## 6 · STOP-L · Decisiones para Victor

| # | Decisión | Opciones | Lo que dejó la lámina |
|---|---|---|---|
| D-1 | Estado seleccionado de las pastillas | S-a · S-b | S-a verde `#2e8b55` (4,25:1, se corrige si se elige) · S-b marfil (≈ 15:1) |
| D-2 | Pieza estrella | H-a (con cartas) · H-b (sin cartas) | Las dos en `&hero=` |
| D-3 | Reflejo de luz del Tricolor | se queda · fuera (y la velocidad) | Cruza en unos 2,4 s y se repite cada 6 s; `&brillo=0` lo apaga |
| D-4 | Letra de pastillas y nombres | la medida · más grande · más chica | 18 / 19,5 / 23 px en pastillas, 16 / 17,2 / 23 px en nombres. Más grande no cabe con la corona de Premium en 360 (4,8 px de aire) |
| D-5 | Cuadrícula de escritorio | la propuesta · otra | Tricolor a todo el ancho y las cuatro en una fila (≥ 760 px de ancho) |
| D-6 | Línea «Te faltan X» | se queda · fuera | Reservada siempre; no sale con el ojito |
| D-7 | Borde N1 | bien · más fuerte · más suave | Oro al 0,62, 1,5 px: 3,95–4,39:1 |

**STOP-L.** Espero el sello de D-1…D-7.

---

## 7 · Ajuste L-1 (5-dic-2026, tras la revisión de Victor en la PC)

Con la misma lámina, los mismos archivos autorizados y el mismo mando. **D-2 queda sellado = H-b.** Las demás decisiones se sellan después de las pruebas completas. Lo de esta sección **sustituye** a las cifras de §3 donde chocan: letra de los nombres, luminancia, alto de las tarjetas y lo que se ve sin desplazar.

### 7.1 Lo cambiado

| Punto | Cambio | Dónde |
|---|---|---|
| D-2 | H-b (sin cartas) por defecto; `&hero=a` sigue existiendo | `escaparateMando.js` (`hero: … === 'a' ? 'a' : 'b'`) |
| 1 y 2 · Centrado | **La causa:** la tarjeta y su botón eran rejillas con columna implícita `auto`. Un nombre más ancho que la tarjeta (23 px en escritorio) ensanchaba la pista, y óvalo, nombre y precio se salían del centro. **El arreglo:** `grid-template-columns: minmax(0, 1fr)` en la tarjeta, en el botón que la abre y en la caja de la acción. Ahora el centro es el de la tarjeta, sea cual sea el texto | `escaparate.css` (`.esc-tarjeta`, `.esc-abre`, `.esc-accion`) |
| 3 · Nombres | La tarjeta es contenedor (`container-type: inline-size`) y el nombre de las cuatro pequeñas mide `min(26px, 100cqi / 7,6)`, es decir, sale de la caja de contenido de su tarjeta. El nombre del Tricolor no cambia | `.esc-rejilla .esc-tarjeta .esc-nombre` |
| 4 · Fidelidad | Fuera el fieltro propio, el radial propio, el filtro `saturate`/`brightness` del Tricolor y el fondo verde de detrás. Ver §7.3 | `escaparate.jsx` (`MesaMini`) + `escaparate.css` |
| 4 · Halo | Solo en la estrella, **por fuera** del tapete: radial cálido `rgba(oro, 0,30 → 0,10 → 0)` en la raíz de la miniatura, detrás del óvalo. No toca el tapete | `.esc-hero .esc-mini.vit` |
| 5 · Un solo borde | Fuera la baranda marrón y las dos líneas interiores (la mía y la línea de oro al 0,10 de la `.vit-mesa`). Queda **un aro dorado** de `--gold-brand`: **2 px** en las cuatro pequeñas y **3 px** en la estrella (medido con `getComputedStyle`) | `.esc-mini .esc-mini-ovalo` |

### 7.2 Medidas

Instrumento: `laminas/tie2/capturas.mjs`, ampliado. Edge 158, DPR 2, movimiento reducido, contra 5173 con bypass.

**Nombres de las cuatro pequeñas.** Margen medido sobre el texto (Range) contra el borde interior de la tarjeta.

| Viewport | Letra (antes) | Líneas | Margen mínimo a cada lado («Azul profundo») | Los otros tres |
|---|---|---|---|---|
| 360×640 | **19,04 px** (16) | 1 | **18,4 px** | grafito 21,5 · verde 24,3 · vinotinto 40,0 |
| 390×844 | **20,83 px** (17,16) | 1 | **19,4 px** | 22,7 · 25,8 · 43,0 |
| 1920×1080 | **17,80 px** (23, desbordaba) | 1 | **17,7 px** | 20,6 · 23,2 · 37,9 |

- Los márgenes son simétricos: izquierda = derecha en todas.
- En teléfono la letra **sube** respecto a la lámina anterior (no encoge).
- En escritorio **baja** de 23 a 17,8 px: con 23 no cabía, porque la tarjeta mide unos 152 px.
- Hay margen de sobra sobre los 8 px. Si Victor quiere más letra (D-4), el divisor puede bajar hasta unos 6,8 antes de acercarse a 8 px en escritorio. En 360 eso empujaría la primera fila fuera de la pantalla (§7.2, «sin desplazar»).

**Desvío de centrado en 1920×1080**, en px (centro del elemento − centro de la tarjeta):

| Tarjeta | Óvalo | Precio / Usar / En uso | Nombre | «Te faltan» |
|---|---|---|---|---|
| Vinotinto | 0 | 0 | 0 | 0 |
| Azul profundo | 0 | 0 | 0 | 0 |
| Negro grafito | 0 | 0 | 0 | 0 |
| Verde clásico | 0 | 0 (✓ En uso) | −0,01 | 0 |
| Tricolor (estrella) | **0** | +252 (a la derecha, por diseño) | −269,7 (a la izquierda, por diseño) | +252 |

- El 0 ± 0,5 se cumple en las cuatro pequeñas y en el óvalo de la estrella. Comprobado en `falta` y en `todo` (con «Usar»), y lo mismo en 360 y 390.
- En la estrella, el nombre y el precio van en la fila de abajo, con el nombre a la izquierda y el precio a la derecha. Es el diseño de §3 V2, y no se tocó.

**Qué se ve sin desplazar:**
- **360×640:** la barra, el Tricolor y la primera fila de dos entera. La fila termina en 614,5 px y la zona anclada empieza en 618,8: sobran **4,3 px** (antes 7,8). Las tarjetas pequeñas pasan de 187,1 a 190,6 px de alto por la letra mayor.
- **390×844:** igual que antes. La fila termina en 673,2 y la segunda fila asoma.
- **1920×1080:** todo. La fila termina en 865,4.

**Luminancia del fieltro**, media del centro del óvalo:

| Viewport | Verde | Vinotinto | Azul | Grafito | Tricolor |
|---|---|---|---|---|---|
| 360 | 0,0594 | 0,0346 | 0,0348 | 0,0315 | **0,0305** |
| 390 | 0,0594 | 0,0347 | 0,0349 | 0,0316 | **0,0305** |
| 1920 | 0,0594 | 0,0347 | 0,0348 | 0,0316 | **0,0308** |

**Con la receta real, el Tricolor ya no es el más luminoso de la lista: es el menos luminoso** (0,0305, por debajo del grafito, 0,0315). No se corrige, tal como pide el ajuste. Antes daba 0,130 por el avivado, que ya no está. El halo cálido de la estrella está **fuera** del óvalo y no entra en esta cifra.

**Varas sin el mando**, sobre el `npm run build` nuevo:
- `diagDSK tienda`: **VERDE**, código 0, 234/234 con `ok`, ruido de fotos 0 de 24, aislamiento verde.
- `diagDSK lob`: **VERDE**, código 0, 159/159, aislamiento verde.
- `1.8b`: VERDE, 183,9 KiB (sin cambio).
- `eslint` de `src/dev` y `laminas/tie2`: 0.

**Build para el túnel:** `npm run build` hecho. `dist/assets/Tienda-*.css` ya lleva la miniatura nueva (`esc-mini-ovalo`).

### 7.3 Cómo se garantiza la fidelidad

- La miniatura **no pinta ningún color propio**. Su raíz es `.vit` con `data-tapete` y sin `data-tapete-tono` (es decir, el tono «Medio»). Dentro del aro monta **las mismas dos capas que la vitrina**: `<span class="vit-fondo"><span class="vit-mesa"/></span>`.
- El color y la luz salen de las mismas reglas que pintan la vitrina:

| Regla | Qué pone |
|---|---|
| `tapetes.css §1` · `:is(body, .vit)[data-tapete=…]` | `--green-abyss/darkest/deep/base/bright`, `--surface-game`, `--surface-area*` y, en el Tricolor, `--tap-tri-amarillo/azul/rojo`, `--tap-tri-p1…p4` y `--tap-tri-vineta-mesa/fondo` |
| `vitrina.css` · `.vit .vit-fondo` | Su fondo: `--filigrana` + radial `--green-base → deep → darkest` |
| `tapetes.css:259-273` · `.vit[data-tapete="tricolor"] .vit-fondo` | Las bandas del Tricolor con `--tap-tri-vineta-fondo` |
| `vitrina.css` · `.vit-mesa` | `background-color: var(--surface-game)` y `background-image: var(--luz-capa-a)` |
| `luz.css:52-79` · `.vit .vit-fondo` | `--luz-k`, `--luz-foco: 9cqw` (a escala de la raíz) y `--luz-capa-a`: cuatro focos, la luz central y la viñeta |
| `luz.css:158-172` · `.vit[data-tapete="tricolor"] .vit-mesa` | La luz, la viñeta `--tap-tri-vineta-mesa` y las bandas del Tricolor |

- `escaparate.css` solo toca la **geometría** de esas dos capas, con especificidad 0,3,0: posición, tamaño, `padding: 0`, radio 0 y `border: 0`.
- La única declaración copiada es la viñeta interior de la `.vit-mesa` (`box-shadow: inset 0 0 8cqw rgba(0,0,0,0.35)`). Hubo que copiarla para quitar la línea de oro interior que va en la misma propiedad. Va con su comentario de procedencia.
- **Medida, en 390×844.** Es el color medio de la misma zona relativa de la `.vit-mesa` (x 42–58 %, y 8–24 %; en la vitrina, el fieltro libre entre los asientos de arriba), en la miniatura y en la vitrina que abre su tarjeta:

| Tapete | Miniatura | Vitrina | Δ RGB |
|---|---|---|---|
| Tricolor | 48, 46, 36 | 48, 46, 35 | 0, 0, +1 |
| Vinotinto | 89, 24, 39 | 87, 25, 38 | +2, −1, +1 |
| Azul | 31, 49, 71 | 31, 48, 69 | 0, +1, +2 |
| Grafito | 43, 46, 48 | 42, 44, 46 | +1, +2, +2 |
| Verde | 31, 73, 46 | 31, 70, 44 | 0, +3, +2 |

  En los cinco, la miniatura y la vitrina llevan los mismos atributos (`data-tapete` igual y sin tono). La diferencia de ≤ 3 niveles viene de la proporción: la miniatura es un óvalo más apaisado, y la viñeta y los focos son relativos a la caja.
- **Capturas lado a lado** en `laminas/tie2/fidelidad/`: `tricolor.png`, `vinotinto.png`, `azul.png`, `grafito.png` y `verde.png`, con la miniatura a la izquierda y la vitrina a la derecha.

### 7.4 Desviaciones del ajuste

1. **El nombre de escritorio baja de 23 a 17,8 px.** Es lo que pide «sale del ancho de la tarjeta, cabe en una línea». El 23 era lo que desbordaba.
2. **La viñeta interior de la `.vit-mesa`** se declara copiada (una línea, §7.3) para poder quitar su línea de oro interior.
3. **Las capturas de §3.7 se rehicieron** con el ajuste, con los mismos nombres de archivo. Los `*_hero a` siguen pidiendo `&hero=a` explícito.
4. **El Vite de desarrollo de la tanda anterior** sobrevivió al cierre de su tarea. Siguió sirviendo los archivos del disco, así que las medidas valen. Al final lo cerré por PID, y el 5173 queda libre.

**STOP-L2.**

## 8 · Ajuste L-2 (5-dic-2026, tras las pruebas de Victor en la PC y el S25)

Sellado: **D-1 = S-a** (con el verde oscurecido hasta ≥ 4,5:1), D-2 = H-b, D-3 el reflejo se queda, D-4 la letra medida, D-5 la cuadrícula de escritorio, D-6 «Te faltan» se queda y D-7 el borde N1 al 0,62. Hora: 08:32–08:55 (≈ 23 min). Mismos archivos: `src/dev/escaparate.css`, `escaparate.jsx` (un atributo) y `escaparateMando.js`. `Tienda.jsx` no se tocó. Sin commits, sin push, sin protegidos, sin arnés, sin `!important`.

### 8.1 Lo cambiado

1. **S-a por defecto, más oscuro.** El verde pasa de `#2e8b55` a `#2c8552` (cada canal ×0,96, el mínimo: con ×0,97 queda por debajo de 4,5). `sel=a` ya era el valor por defecto; `&sel=b` sigue en el mando.
2. **Contención de la pastilla, en todos los tamaños y en las dos versiones.**
   - La pastilla lleva `max-width: 100%` dentro de la caja de contenido de su tarjeta. Por eso el relleno de 8 px (10 px en la estrella) y el filo quedan siempre fuera de ella.
   - La moneda no encoge (`flex: none`).
   - La cifra y «Te faltan» llevan `white-space: nowrap`.
   - La letra baja con el ancho de la tarjeta (`cqi` del contenedor `.esc-tarjeta`): la cifra discreta usa `min(15px, 100cqi/9)`, la dorada `min(clamp(…), 100cqi/8,4)` y «Te faltan» `min(clamp(12–14px), 100cqi/9,4)`.
   - Nada se recorta.
3. **La pastilla discreta, por defecto.**
   - Fondo `rgba(0,0,0,0,42)` y filo dorado de 1,5 px.
   - La cifra va en crema (`--text-primary`), en negrita 700. Mide 15 px en las pequeñas y 17 px en la estrella; como el divisor de la cifra es 9 y el del nombre 7,6, siempre queda más pequeña que el nombre.
   - La moneda mide `1cap`, la altura de la cifra; donde la unidad no existe, 0,75 em.
   - El alto es de 2,15 em: 32,3 px en las pequeñas y 36,5 px en la estrella, contra los 44 de la dorada.
   - «Usar» lleva la misma caja con filo crema al 50 %. «✓ En uso», la misma caja con filo verde al 45 % y un velo verde del 16 %.
4. **`&precio=actual`** deja la dorada del STOP-L2 para comparar, ya con la contención del punto 2. El mando la lleva en `data-esc-precio` sobre `.esc-raiz`.

### 8.2 Contraste del blanco sobre S-a

| | Fondo | Contraste |
|---|---|---|
| Antes (`#2e8b55`) | 46, 139, 85 | 4,25:1 |
| **Ahora (`#2c8552`)** | 44, 133, 82 | **4,58:1** por fórmula y por píxel, igual en los cinco tamaños |

### 8.3 La pastilla contra su tarjeta (`?esc=falta`)

Margen = desde el filo interior de la tarjeta hasta la pastilla, en el lado más estrecho. «Te faltan 45.000» se escribe en cada tarjeta durante la medida, con la cifra más larga.

**Discreta (por defecto):**

| Viewport | Tarjeta pequeña | Pastilla | Margen mínimo | Letra cifra / nombre | Moneda / alto del «0» | «Te faltan 45.000» |
|---|---|---|---|---|---|---|
| 360×640 | 162,7 | 96 × 32,3 | 32,4 | 15 / 19,0 | 10,5 / 11 | 1 línea, 12,2 px, margen 35 |
| 390×844 | 176,3 | 96 × 32,3 | 39,1 | 15 / 20,8 | 10,5 / 11 | 1 línea, 13,3 px, margen 38,2 |
| 780×360 | 92,0 | 52,6 × 17,7 | 18,7 | 8,2 / 9,7 | 5,7 / 6 | 1 línea, 7,9 px, margen 15,3 |
| 844×390 | 99,7 | 58,1 × 19,5 | 19,8 | 9,1 / 10,7 | 6,3 / 7 | 1 línea, 8,7 px, margen 16,3 |
| 1920×1080 | 153,3 | 96 × 32,3 | 27,6 | 15 / 17,8 | 10,5 / 11 | 1 línea, 14 px, margen 24 |

**La estrella (Tricolor):** pastilla de 102 × 36,5 a 17 px, moneda de 11,9 sobre un «0» de 12. Margen derecho de 10 px en los cinco tamaños (su relleno). «Te faltan 45.000» va en 1 línea, con margen mínimo de 15,7 / 12 / 15,7 / 12 / 10 px.

**Dorada (`&precio=actual`), con la contención:** la pastilla ocupa toda la caja, así que el margen es de 8 px exactos en las cuatro pequeñas de los cinco tamaños.

| Viewport | Pastilla pequeña | Letra |
|---|---|---|
| 360×640 | 144,7 × 44 | 16,6 px |
| 390×844 | 158,3 × 44 | 17,9 px |
| 780×360 | 74 × 44 | 8,8 px |
| 844×390 | 81,7 × 44 | 9,7 px |
| 1920×1080 | 135,3 × 44 | 16,1 px |

En las 50 pastillas medidas (5 tarjetas × 5 tamaños × 2 versiones), la moneda y la cifra quedan dentro de la pastilla y nada se corta (`scrollWidth ≤ clientWidth`). En `?esc=todo`, «Usar» y «✓ En uso» miden lo mismo que el precio en cada tamaño (32,3 / 36,5 en teléfono vertical y en escritorio).

### 8.4 Contraste de la pastilla discreta

Medido por píxel en la primera pequeña con precio (Vinotinto) y en la estrella. Rango en los cinco tamaños:

| Medida | Pequeña | Estrella |
|---|---|---|
| Filo dorado contra la tarjeta, por fuera | 9,21–9,89:1 | 9,03–9,13:1 |
| Filo contra el fondo de la pastilla | 10,26–10,33:1 | 10,28–10,59:1 |
| Cifra crema (245, 237, 216) contra el fondo de la pastilla (≈ 8, 18, 12) | 16,2–16,3:1 | 16,2–16,7:1 |

La cifra se midió por fórmula y por el píxel más claro de su caja, con el mismo valor.

### 8.5 Sin desplazar (vertical)

| Viewport | Fila 1 de pequeñas termina en | Zona anclada empieza en | Resultado |
|---|---|---|---|
| 360×640 | 595,3 (antes 614,5) | 618,8 | Entra, sobran 23,5 px (antes 4,3) |
| 390×844 | 654,0 (antes 673,2) | 821 | Entra; la fila 2 termina en 853,9 (antes 884,9) y sigue sin entrar entera |

En 1920×1080 se ve todo: la fila de cuatro termina en 846,2.

### 8.6 Lo que el ajuste deja a la vista: teléfono acostado (D-8, propuesta)

En 780×360 y 844×390 la tienda va en una columna de ≈ 400 px. La regla de cuatro columnas (`min-width: 760px`) mira el viewport, no esa columna. Así quedan tarjetas de **92 / 99,7 px**, y la contención hace lo que pide la regla: todo cabe y nada se corta, pero la letra baja mucho.

| Viewport | Nombre | Cifra | «Te faltan» |
|---|---|---|---|
| 780×360 | 9,7 px | 8,2 px | 7,9 px |
| 844×390 | 10,7 px | 9,1 px | 8,7 px |

El nombre ya salía en 9,7 / 10,7 px desde el L-1. No lo medí entonces porque el L-1 no pedía horizontal.

No lo toqué (cambiar la cuadrícula en horizontal es una decisión, no un ajuste de la ficha).

**Propuesta D-8:** que la cuadrícula decida por el ancho de su columna, no del viewport. Con dos columnas en teléfono acostado, las tarjetas medirían ≈ 190 px, como en vertical, con la cifra a 15 px. En escritorio (columna de ≈ 660 px) quedan las cuatro de D-5.

### 8.7 Pruebas

- **eslint:** 0.
- **`npm run build`:** hecho. `dist/assets/Tienda-CmCvl9yL.css` lleva `data-esc-precio`.
- **`diagDSK tienda` sin el mando:** VERDE, 234/234, aislamiento verde, código 0.
- **`diagDSK lob` sin el mando:** VERDE, 159/159, aislamiento verde, código 0.
- Ambas varas corrieron con `--puerto=4174`, porque el 4173 lo ocupa la `vite preview --host` de Victor (PID 20576, la del túnel). No la toqué; como sirve `dist/` desde el disco, ya da la versión nueva. El 4174 quedó libre.
- **Medidas y capturas** en `laminas/tie2/l2/`, con el guion `laminas/tie2/l2.mjs`:
  - `medidas.json`;
  - por tamaño: `<vp>_<discreta|actual>_falta.png`, `_falta_estante.png` y `_falta45.png`, más `<vp>_discreta_todo.png` y `_todo_estante.png`.
- **El servidor de desarrollo** (5173) se cerró al terminar de medir, y el puerto quedó libre.
- **No se corrió:** vitest, `1.8b` (el cambio vive en el trozo diferido `Tienda-*`; la entrada no cambia) ni las corridas largas.

### 8.8 Desviaciones del ajuste

1. **Contención también en la dorada.** La regla es «para todos los tamaños», así que `&precio=actual` compara el aspecto, no el desborde. En horizontal, la dorada baja a 8,8 / 9,7 px.
2. **La moneda mide `1cap`** (≈ 0,7 em), la altura de la cifra tal como se pidió. Queda pequeña: 10,5 px en teléfono vertical.
3. **Se ve más sin desplazar** en vertical, porque la pastilla es más baja (§8.5). Va a favor; no se buscó.
4. **Horizontal (§8.6):** queda pendiente de la decisión D-8.

**STOP-L3.**

## 9 · Ajuste L-3 (5-dic-2026) · D-8: la cuadrícula decide por su columna

Victor aceptó la propuesta D-8. Hora: 09:05–09:15 (≈ 10 min). Mismos archivos de siempre; el cambio solo toca `src/dev/escaparate.css`. Sin commits, sin push, sin protegidos, sin arnés, sin `!important`.

### 9.1 Lo cambiado

`.esc-tapetes` pasa a ser un contenedor con nombre (`container: esc-columna / inline-size`). La regla de cuatro columnas deja de mirar el ancho de la pantalla (`@media (min-width: 760px)`) y mira el de esa columna (`@container esc-columna (min-width: 600px)`). El umbral de 600 px separa las dos columnas reales: unos 400 px en teléfono acostado y unos 660 en escritorio. Ninguna otra regla cambia. La letra, la pastilla y «Te faltan» siguen saliendo del ancho de la tarjeta (L-1 y L-2), así que crecen solas al ensancharse la tarjeta.

### 9.2 Medidas (`?esc=falta`, con «Te faltan 45.000» escrito en cada tarjeta)

| Viewport | Columna | Columnas | Tarjeta | Nombre (mín.) | Cifra | «Te faltan» | Margen mín. pastilla | «Te faltan» en 1 línea |
|---|---|---|---|---|---|---|---|---|
| 780×360 | 396 | **2** (antes 4) | 193,3 (antes 92) | 23,1 px (antes 9,7) | 15 px (antes 8,2) | 12,2 px (antes 7,9) | 47,7 | sí, margen 50,3 |
| 844×390 | 429 | **2** (antes 4) | 209,4 (antes 99,7) | 25,2 px (antes 10,7) | 15 px (antes 9,1) | 13,3 px (antes 8,7) | 55,7 | sí, margen 54,8 |
| 1920×1080 | 660 | 4 (igual) | 153,3 | 17,8 px | 15 px | 14 px | 27,6 | sí, margen 24 |

**Control en vertical (sin cambio):**

| Viewport | Columnas | Tarjeta | Nombre | Margen de la pastilla |
|---|---|---|---|---|
| 360×640 | 2 | 162,7 | 19,04 | 32,4 |
| 390×844 | 2 | 176,3 | 20,83 | 39,1 |

Son las mismas cifras que en el L-2. En ningún tamaño se corta nada.

### 9.3 Pruebas

- **eslint:** 0.
- **`npm run build`:** hecho. `dist/assets/Tienda-B5voaYVL.css` lleva `esc-columna`. El túnel ya lo sirve, porque la preview de Victor lee `dist/` del disco.
- **`diagDSK tienda --puerto=4174` sin el mando:** VERDE, 234/234, aislamiento verde, código 0.
- **`diagDSK lob --puerto=4174` sin el mando:** VERDE, 159/159, aislamiento verde, código 0.
- La preview de Victor sigue en el 4173 (PID 20576) y no la toqué. El 4174 y el 5173 quedaron libres.
- **Medidas y capturas** en `laminas/tie2/l3/`, con el guion `laminas/tie2/l3.mjs`: `medidas.json`, `<vp>_falta.png` y `<vp>_rejilla.png`.
- **No se corrió:** vitest, `1.8b` ni las corridas largas.

### 9.4 Desviaciones

Ninguna. En horizontal, la fila de dos tarjetas pequeñas queda bajo el pliegue, igual que antes la de cuatro: el Tricolor ocupa casi toda la pantalla. Esto se anota y no se toca.

**STOP-L4.**

## 10 · Fase 1L-b · Reversos y Avatares (5-dic-2026)

Ficha: `AJILEI_TIE-2_Fase1Lb_Lamina_v1.0.md`. Base: `3f2f2b1`, con la 1L sin commits. Hora: 09:34–10:17 (≈ 43 min, de un tope de 75). Archivos: `src/dev/escaparate.jsx`, `escaparate.css` y `escaparateMando.js`, la **misma línea 602** de `Tienda.jsx` (más props, sin líneas nuevas), `laminas/tie2/lb/` y el guion `laminas/tie2/lb.mjs`. Sin commits, sin push, sin servidor, sin Storage, sin protegidos, sin arnés, sin `!important`.

### 10.1 T-0 (lectura)

1. **Cómo se pintan hoy los dos estantes.**
   - Reversos: `ListaReversos` en `src/screens/Tienda.jsx:273`, con la minicarta `MiniReverso` (`src/components/VitrinaReverso.jsx:35`) y las filas de `filasReversos` (`src/hooks/tiendaCore.js:127`, en el orden del catálogo, `src/config/reversos.js:23`).
   - Avatares: `ListaAvatares` en `Tienda.jsx:311`, con el disco de 56 px `MiniAvatar` (`VitrinaAvatar.jsx:61`, `.tie-ava-mini` en `vitrinaAvatar.css:8`). La línea doble «Estático … · Animado …» está en `Tienda.jsx:320-322`.
   - Las dos se montan en `Tienda.jsx:611-617`.
   - **El reverso real de una carta** lo pinta `Dorso` (`src/components/ReversoSvg.jsx:81`). El oficial es el `<img>` de siempre; los demás, `ReversoSvg` con sus variables (`ReversoSvg.jsx:63`). La mesa lo monta a través de `PlayingCard` con `faceDown`, `reverso` y `reversoTono` (`PlayingCard.jsx:9-19`), y la vitrina con la misma rama (`VitrinaReverso.jsx:25-26`). **El abanico usa `PlayingCard` tal cual.**
2. **Orden, tono y archivo de cada avatar.**
   - Orden: `IDS_AVATAR`, el orden del catálogo (`src/config/avatares.js:38-45`: f01…f06, m01…m06), a través de `filasAvatares` (`tiendaCore.js:213`).
   - Tono: el de la piel comprada; si no hay, `t1` (`tiendaCore.js:220`). Nivel: el más alto que tiene, y el pendiente se pinta estático (`paraPintar`, `src/hooks/avataresCore.js:63`).
   - Archivo: `Avatar` (`src/components/Avatar.jsx:54-56`). El estático lleva `srcset` 128/256/512 (`src/lib/avatarUrl.js`) y `sizes` = el ancho real medido de la caja. El animado, un solo archivo y sin `srcset`.
3. **Carmen animada en la vitrina hoy.**
   - URL: `urlAvatar(base, tono, 'a')`, es decir `…/storage/v1/object/public/avatares/animados/ava_f01_t1_a.webp`. En desarrollo con bypass, `fijarFuenteAnimados` la sirve en local (`src/dev/billeteraFalsa.js:510`, `src/dev/animadosLocales.js`).
   - Archivo: **256 × 256 px**, 47 fotogramas (medido).
   - `ANIMADOS_512` está vacío (`avatares.js:55`), así que la vitrina la pinta a **102 px** dentro de su hueco de 160/200 (`VitrinaAvatar.jsx:21-31`, `.is-256` en `vitrinaAvatar.css:45`).
   - Caída: el `onError` de `Avatar.jsx:49-53` pasa al estático del mismo tono (A3-1) y avisa con `onCaida`.
   - Mejora: `vistaAvatar` (`tiendaCore.js:146-157`) cobra `PRECIO_MEJORA` = 30.000 − 12.000 = **18.000** (`avatares.js:22`) cuando tiene el estático y no el animado.
4. **Modos del arnés que miden estos estantes:**
   - `diagDSK tienda`, con `scripts/tie/tienda.mjs`: lista e inventario de reversos (`:360-399`), avatares (`:381`, `:515`) y la vitrina del reverso (INV-94).
   - `diagDSK rev`: el reverso en la mesa.
   - `diagDSK ava`, con `scripts/tie/ava.mjs`: los nueve huecos del avatar (INV-95), entre ellos el estante (`ava.mjs:339`).
   - Más `lob`. Los cuatro corren sin el mando al final (§10.6).

Nada exige un protegido, el servidor ni Storage: no hay STOP-0.

### 10.2 Lo construido

- **Un solo estante con estrella para los tres** (`EstanteEstrella` en `escaparate.jsx`). El estándar sellado de la 1L se aplica sin rediseñar:
  - la estrella a todo el ancho, con borde N2, halo por fuera y cinta;
  - la cuadrícula con borde N1, que decide sus columnas por el ancho del estante (`esc-columna`, L-3);
  - la pastilla discreta, «Usar» y «✓ En uso» en la misma caja;
  - «Te faltan» en una línea y con su sitio reservado, y oculto con el ojito.

  Tapetes pasa a montarse sobre ese estante, con las mismas medidas que en el L-3.
- **Reversos (§0.2.1–3):**
  - Estrella: el Tricolor (25.000), con la cinta «Edición Especial» y la descripción «Tus cartas vestidas de tricolor».
  - Cuadrícula: Azul (7.500) · Negro (5.000) / Verde (3.000) · Oficial al final. El Oficial nunca lleva precio; su estado sale de `vistaReverso`.
  - **El abanico** son tres `PlayingCard` con `faceDown`, `reverso` y `reversoTono` = `actual` donde hay tonos: la misma pieza que la mesa. La hoja solo las coloca: alto, giro de ±12° y aislamiento, para que la cinta quede encima. En la estrella las cartas van al 72 % del alto, para dejar aire a la cinta (§10.4).
- **Avatares (§0.2.4–6):**
  - La estrella es Carmen animada (`f01`, t1), sobre una escena 16:9 de hasta 300 px con halo, y lleva el disco de la vitrina (`.tie-ava-grande`) con `Avatar` dentro. Si el animado falla, cae a la estática (A3-1, `onCaida`) y la escena pasa a `data-anim="caido"`.
  - Cinta «Animada» y subtítulo «Incluye los cuatro tonos».
  - Precio: 30.000; o la mejora de 18.000, o «Usar» / «✓ En uso». El precio y el estado salen de `vistaAvatar(nivel 'a')`.
  - **La cuadrícula** tiene los 12, en el orden y el tono de hoy (`filasAvatares`). Cada cara es el disco de la fila (`.tie-ava-mini`) a `min(100 %, 168 px)`, unas tres veces sus 56 px, y lleva el `srcset` de la 1b-ii.
  - **Una sola pastilla** con el estático, 12.000; o «Usar» / «✓ En uso» si tiene alguno de los dos niveles. Desaparece la línea doble.
- **El mando (§4):**
  - `&estante=reversos|avatares` abre directo, una vez por carga.
  - `?esc=mejora`: Carmen estática comprada, con saldo 13.000. Tapetes y Reversos usan los datos reales, como `1`.
  - `&anim=102|grande`.
  - Cada estado imitado lleva la foto de los tres estantes.
  - Sin `&estante=`, la lámina abre en Tapetes, igual que la tienda.
- **Escondidas bajo la lámina:** las listas de hoy `tie-lista-reversos` y `tie-lista-avatares`. Siguen en el DOM. Monedas y Premium no cambian.
- **`Tienda.jsx:602`:** la misma línea, con las props que ya tenía la tienda: `fotoRev`, `fotoAva`, `hechos`, `abrirDe`, `usarDe(…)` de los tres canales e `irA = setEstante`. Sin el mando, `Escaparate` devuelve `null` antes de leerlas.

### 10.3 Avatares: caras y Carmen según el DPR (§3 A y B)

Caras de la cuadrícula: el navegador eligió el archivo con `srcset` + `sizes`, y **las 12 cumplen** «archivo ≥ hueco × DPR» en todos los casos.

| Caso | Cara (CSS) | Archivo elegido |
|---|---|---|
| 360×640 @3 | 144,7 px (2,6× los 56 de hoy) | 512 |
| 390×844 @3 | 158,3 px (2,8×) | 512 |
| 1920×1080 @1 | 135,3 px (2,4×) | 256 |
| 1920×1080 @2 | 135,3 px | 512 |
| 780×360 @3 (2 columnas) | 168 px (3×) | 512 |

**Carmen animada:** archivo de 256 px. Sin estirar, cabe hasta 256 ÷ DPR: **85,3 px a DPR 3**.

| Caso | `&anim=102` | `&anim=grande` |
|---|---|---|
| 360×640 @3 | 102 CSS = 306 px de pantalla → **×1,20** | 157,3 CSS = 472 → **×1,84** |
| **360×780 @3 (S25)** | 102 → **×1,20** | 157,3 → **×1,84** |
| 390×844 @3 | 102 → ×1,20 | 171,5 → ×2,01 |
| 1920×1080 @1 | 102 → ×0,40 | 270 → ×1,05 |
| 1920×1080 @2 | 102 → ×0,80 | 270 → ×2,11 |

**Hay que decirlo:** en el S25 (DPR 3), el tamaño «seguro» de hoy (102) ya estira el archivo un 20 %. Lo mismo pasa hoy en la vitrina, que pinta a 102. Solo es nítido sin estirar hasta DPR 2,5. Con «grande» el estirado llega a ×1,84 en el S25 y a ×2,01 en 390×844.

Capturas en `laminas/tie2/lb/`: `carmen_<102|grande>_<caso>.png`.

### 10.4 Reversos: el abanico y la fidelidad (§3 C)

**Fidelidad:** por cada reverso, la carta del abanico (la del medio, sola) contra una carta boca abajo **del jugador en la mesa real** contra las IAS, en 390×844.
- Para ponerlo en la mesa, el guion lo compra en la tienda de hoy contra el banco imitado (`?tie=vacia`), que lo deja en uso, y llega a la mesa por la ruta de verdad sin recargar. El Oficial es el de serie.
- En los cinco (Tricolor, Azul, Negro, Verde y Oficial) el abanico y la mesa usan la **misma vía y las mismas variables, atributo por atributo**: el `style` del `ReversoSvg` es idéntico, y en el Oficial, el mismo `<img>`.
- Capturas lado a lado en `laminas/tie2/lb/fidelidad/<reverso>.png`.

**El abanico contra la cinta y la pastilla.** Se mide con las esquinas reales de cada carta girada y contra la parte visible de la cinta. En la primera versión la carta de la derecha de la estrella quedaba a 2,5 px de la cinta en 360 y a 1,8 px en 390. Con las cartas de la estrella al 72 %:

| Viewport | Carta de la estrella | Holgura con la cinta | Carta pequeña |
|---|---|---|---|
| 360×640 | 60 × 84 | **10,4 px** | 46 × 65 |
| 390×844 | 75 × 106 | 12 px | 50 × 71 |
| 780×360 | 56 × 79 | 33,8 px | 56 × 79 |
| 1920×1080 | 141 × 199 | 80,3 px | 43 × 61 |

Ninguna carta toca la cinta ni la pastilla en ningún tamaño.

### 10.5 Medidas por estante (§5.1 y §5.2)

Estados medidos: `falta`, `nuevo`, `todo` y `ojito` en los dos estantes, más `mejora` en Avatares. Las cifras de abajo son de las cuatro tarjetas pequeñas (en Avatares, las doce) y salen iguales en todos los estados.

| Viewport | Columnas | Tarjeta | Nombre | Cifra | Margen mín. de la pastilla | «Te faltan» |
|---|---|---|---|---|---|---|
| 360×640 | 2 | 162,7 | 19,0 px | 15 px | 32,4 | 1 línea |
| 390×844 | 2 | 176,3 | 20,8 px | 15 px | 39,1 | 1 línea |
| 780×360 | 2 | 193,3 | 23,1 px | 15 px | 47,7 | 1 línea |
| 1920×1080 | 4 | 153,3 | 17,8 px | 15 px | 27,6 | 1 línea |

- **La estrella (los dos estantes):** cifra de 17 px y margen de 10 px. El nombre mide 19,4 / 21,1 / 19,4 / 28 px.
- **Nada se corta y todo va en una línea** en ningún estado ni tamaño: nombre, cifra y «Te faltan».
- **«Te faltan» sale donde dice la ficha:**
  - Reversos, `falta`: solo en el Tricolor, «12.000».
  - Avatares, `falta`: solo en la estrella, «17.000»; los 12.000 de la cuadrícula, sin línea.
  - Avatares, `mejora`: la estrella pide 18.000, así que «Te faltan 5.000».
  - `nuevo` (saldo 0): en todos los de pago.
  - `ojito` y `todo`: ninguno.
- Sin `&estante=`, la lámina abre en Tapetes en los cuatro tamaños.

**Sin desplazar (§5.2):**

| Viewport | Estante | La estrella termina en | Fila 1 de la cuadrícula termina en | Zona anclada | ¿Entra la fila 1? |
|---|---|---|---|---|---|
| 360×640 | Reversos | 407,1 | 595,3 | 618,8 | **Sí** (23,5 px de sobra; igual que Tapetes) |
| 360×640 | Avatares | 464,7 | 716,2 | 618,8 | **No**: se ven la estrella y la parte de arriba de las dos caras |
| 390×844 | Reversos | 454,1 | 654,0 | 821 | Sí |
| 390×844 | Avatares | 497,3 | 766,5 | 821 | Sí (54,5 px de sobra) |

En 360×640 Avatares no entra por las caras grandes (tarjetas de ≈ 250 px de alto) y la escena de Carmen (16:9). Es la consecuencia directa de «caras ~3×» y no la corregí; queda para D-10. En 1920×1080 se ve todo en los dos estantes.

### 10.6 Pruebas

- **eslint:** 0.
- **Sin el mando (ninguna vara toca la preview de Victor del 4173, PID 20576):**
  - `diagDSK tienda --puerto=4174`: VERDE, 234/234, código 0.
  - `diagDSK lob --puerto=4174`: VERDE, 159/159, código 0.
  - `diagDSK rev --puerto=5175 --puerto-aux=5176`: VERDE, 10 celdas, con p1_delta, p2_marco, p3a/b/c, p4_dibujo, p5_fuera y oclusión ✓. Código 0.
  - `diagDSK ava --puerto=5175`: VERDE, 79/79, código 0.
  - Todas con aislamiento verde. `rev` y `ava` levantan su propio servidor de desarrollo, así que fueron a puertos libres. Al terminar, 4174, 5175 y 5176 quedaron libres.
- **El 5173 lo ocupa otro `vite` de desarrollo** (PID 23548, arrancado a las 09:15, después de mi última sesión y sin mis argumentos). Lo tomé por el de Victor y no lo toqué. Las medidas de la lámina se tomaron contra él (sirve los archivos del disco).
- **`npm run build`:** hecho al final. `dist/assets/Tienda-oNAnwVnm.css` lleva `esc-abanico` y `Tienda-6Abu4ZYQ.js` lleva los textos nuevos. El túnel ya sirve esta versión.
- **Capturas y medidas** en `laminas/tie2/lb/`, con el guion `laminas/tie2/lb.mjs` (`LB_SOLO=medidas|abanico|dpr|fidelidad`):
  - por tamaño y estado: `<vp>_<estante>_<estado>.png` (y `_estante.png` en `falta`);
  - `<vp>_reversos_estrella.png`, `carmen_*.png` y `fidelidad/`;
  - `medidas_*.json`.
- **No se corrió:** vitest, `1.8b` (el cambio vive en el trozo diferido de la tienda) ni las corridas largas.

### 10.7 Desviaciones (con su porqué)

1. **`Tienda.jsx:602` lleva más props.** Es la misma línea, sin líneas nuevas. Reversos y Avatares necesitan sus fotos, `hechos` y sus canales, que solo tiene la tienda. Sin el mando no cambia nada: `Escaparate` devuelve `null`.
2. **`&estante=` usa `setEstante`, no `irAEstante`.** Así abre directo sin el sonido de clic y sin tocar el artículo abierto. Salta una sola vez por carga, para no devolver al usuario a ese estante cada vez que cierra una vitrina.
3. **Cartas de la estrella de Reversos al 72 %** (100 % = el alto de la caja del abanico; las pequeñas, al 80 %). Con el 80 % la holgura con la cinta era de 1,8–2,5 px (§10.4).
4. **La cara de la cuadrícula no llega a 3× en teléfono vertical ni en escritorio** (2,4–2,8×): `min(100 %, 168 px)` no deja que pase del ancho de la tarjeta. En horizontal sí da 3×.
5. **Carmen «102» estira ×1,20 en DPR 3** (§10.3). No es nuevo: la vitrina de hoy hace lo mismo. Lo digo como pide §3 A.
6. **`?esc=todo` en Avatares:** cada personaje va en un tono ya animado donde lo hay (los 6 de arranque). Los demás quedan «pendiente» y se pintan estáticos, como hoy.
7. **`?esc=mejora`** usa saldo 13.000, así que la estrella enseña también «Te faltan 5.000». La ficha no fija el saldo.
8. **Sin reflejo de luz** en las estrellas de Reversos y Avatares. D-3 lo selló para el Tricolor de Tapetes y la 1L-b no lo pide.
9. **La fidelidad pone el reverso en la mesa comprándolo** en la tienda de hoy contra el banco imitado de desarrollo (`?tie=vacia`). Solo lo hace el guion de la lámina; ni el servidor ni Storage intervienen.

### 10.8 STOP-Lb · Decisiones para Victor

| # | Decisión | Opciones | Lo que dice la medida |
|---|---|---|---|
| D-9 | Tamaño de Carmen animada en la estrella | `102` nítida · `grande` (exige reexportarla a 512 antes del código) | `102` estira ×1,20 en el S25; `grande` (157 px en el S25), ×1,84. Para `grande` sin estirar en DPR 3 hace falta el de 512: cubre hasta 170 px. |
| D-10 | Lo que Victor vea en las pruebas | aprobado · ajustes | A mirar: Avatares en 360×640 no enseña la primera fila entera sin desplazar (§10.5). |

Cómo verlo: `?esc=falta&estante=reversos`, `?esc=falta&estante=avatares`, `&anim=grande`, `?esc=mejora&estante=avatares`, `?esc=todo&estante=avatares`.

**STOP-Lb.**

## 11 · Ajuste Lb-1 (5-dic-2026)

Sellado: **D-9 = 102** (ya era el valor por defecto; `&anim=grande` queda en el mando) y **D-10 aprobado**. Hora: 10:36–10:52. Mismos archivos: `escaparate.css`, `escaparate.jsx` y `escaparateMando.js` (solo comentarios del mando). Guion de medida: `laminas/tie2/lb1.mjs`; capturas en `laminas/tie2/lb1/`. Para medir usé un servidor de desarrollo propio en el 5177. No toqué el 5173 ni el 4173 de Victor.

### 11.1 Lo cambiado

1. **La estrella de Avatares en pantallas bajas:** la misma regla que la de Tapetes. Con un alto menor de 700 px, la escena pasa de 16:9 a **2,65:1** (`@media (max-height: 700px)`). En horizontal sigue mandando la regla de 3,4:1, que va después y no cambia.
2. **El reflejo en la estrella de Reversos.**
   - La misma franja y la misma animación que el tapete Tricolor: `esc-reflejo`, 6 s, `ease-in-out`.
   - Va sobre cada una de las tres cartas y queda recortado por ella, porque la carta ya lleva `overflow: hidden`. Las tres van escalonadas 0 / 0,2 / 0,4 s, para que se lea como una sola luz que pasa.
   - Se apaga con `prefers-reduced-motion` y con `&brillo=0`. La estrella de Avatares sigue sin reflejo.

### 11.2 Medidas

**Avatares, sin desplazar** (`?esc=falta&estante=avatares`):

| Viewport | Escena | Carmen | La estrella termina en | Fila 1 termina en | Zona anclada | ¿Entra la fila 1? |
|---|---|---|---|---|---|---|
| 360×640 | 310,8 × **117,3** (2,65:1; antes 174,8) | 102, dentro | 407,1 (antes 464,7) | **658,7** (antes 716,2) | 618,8 | **No, faltan 39,9 px** |
| 390×844 | 338,7 × 190,5 (16:9, igual) | 102 | 497,3 (igual) | 766,5 (igual) | 821 | Sí, igual que antes |

**No cambiaron:**

| Viewport | Escena | La estrella termina en | Fila 1 termina en | Zona anclada | Comparación |
|---|---|---|---|---|---|
| 360×780 (S25 vertical) | 16:9 (310,8 × 174,8) | 470,1 | 721,6 | 758,8 | La regla no aplica (alto ≥ 700). Su fila 1 entra |
| 1920×1080 | 636 × 300 (el tope de 300) | 679,8 | 928,9 | — | Las mismas cifras que en el STOP-Lb |
| 780×360 | 3,4:1 | 385,6 | 665 | — | Igual que en el STOP-Lb |

**La regla de Tapetes no basta en 360×640.** En 360×640 se ve la estrella entera y, de la fila 1, las caras y los nombres; las dos pastillas quedan bajo la zona anclada. Con la escena a 2,65:1 se ganan 57,5 px de los 97,4 que hacían falta.

Aplanar más la escena tampoco llega: la más baja en la que cabe el disco de 102 (D-9) mide unos 102 px de alto (3,05:1), y la fila seguiría 24,6 px por debajo. No inventé otra regla: queda como D-11.

Para darle a Victor la cifra exacta, la página de medida inyectó un estilo (solo en esa página; la lámina no cambia): con la **cara de la cuadrícula a 104 px** cuando el alto es menor de 700, la fila 1 termina en **617,9**, justo dentro (0,9 px de sobra). Captura: `360x640_avatares_cara104_PRUEBA.png`.

**El reflejo** (estilo calculado del `::after` de cada carta de la estrella):

| Caso | Resultado |
|---|---|
| Por defecto | `esc-reflejo`, 6 s; retrasos 0 / 0,2 / 0,4 s |
| `&brillo=0` | Sin `::after` (`content: none`) |
| Movimiento reducido | `animation: none`, opacidad 0 |
| Tapetes (comparación) | `esc-reflejo`, 6 s |
| Avatares | Sin `::after` ni en la escena ni en el disco |

Capturas: `reversos_reflejo_0.png`, `_900.png` y `_1500.png`.

### 11.3 Pruebas

- **eslint:** 0.
- **Sin el mando:**
  - `diagDSK tienda --puerto=4174`: VERDE, 234/234.
  - `diagDSK lob --puerto=4174`: VERDE, 159/159.
  - `diagDSK rev --puerto=5175 --puerto-aux=5176`: VERDE, 10 celdas, todas las puertas ✓.
  - `diagDSK ava --puerto=5175`: VERDE, 79/79.
  - Las cuatro con aislamiento verde y código 0.
- **`npm run build`:** hecho. `dist/assets/Tienda-8WOn4UVb.css` lleva `con-brillo` en el abanico. El túnel ya sirve esta versión.
- **Puertos:** el 4173 (PID 20576) y el 5173 (PID 23548) de Victor siguen sin tocar. 4174, 5175, 5176 y 5177 quedaron libres.
- **No se corrió:** vitest, `1.8b` ni las corridas largas.

Hora de cierre: 10:52 (≈ 16 min).

### 11.4 STOP-Lb2 · Decisión para Victor

| # | Decisión | Opciones |
|---|---|---|
| D-11 | Avatares en 360×640: la fila 1 no entra con la regla de Tapetes (faltan 39,9 px) | **a)** dejarlo así: se ven las caras y los nombres, y las pastillas quedan bajo el pliegue · **b)** caras a ~104 px (1,9× los 56 de hoy) solo con alto < 700: entra con 0,9 px de sobra (un poco menos, p. ej. 100, para tener aire) · **c)** otra que diga el rector |

**STOP-Lb2.**

Cierre de Victor: D-11 = (a). Avatares en 360×640 se queda como está.

---

## 12 · Fase 1L-c · Monedas y Premium (STOP-Lc)

Ficha: `AJILEI_TIE-2_Fase1Lc_Lamina_v1.0.md`. Inicio a las 11:09. Sin commits, sin push, sin servidor y sin pasarela. Ningún botón compra.

### 12.1 T-0 (11:09–11:12)

1. **Cómo se pintan hoy.**
   - **Monedas:** `EstanteMonedas` (`src/screens/Tienda.jsx:175-203`) pinta primero la fila del video y debajo `FilasPacks` (`:122-139`).
     - Los packs salen de `PACKS` (`src/config/packs.js:6-11`): `hc`, `usd` y `mejorValor`, este solo en 50.000.
     - El precio en dólares sale de `usdTexto` (`packs.js:14-16`).
     - Cada fila lleva el botón `Pronto` (`Tienda.jsx:113-120`), que da el aviso `lob.toast.pronto`.
   - **Premium:** `EstantePremium` (`Tienda.jsx:145-173`) pinta los beneficios (`BENEFICIOS`, `:141`), «Eres Premium» y las tres filas de `PLANES_PREMIUM` (`src/config/premiumPlanes.js:6-10`: `meses`, `usd`, `bonoMes` y `total`), y debajo la prueba gratis y el pie de impuestos.
   - **Textos:** `tie.premium.*`, `tie.pack.mejor` y `tie.impuestos` (`src/config/textos.tie.es.js:110-126`); `sal.armar.entrada.monto` para «{hc} HC».
2. **El video.**
   - Es el primer hijo de `.tie-monedas` (`Tienda.jsx:185-198`). Se alimenta de `useVideo`, que pregunta cuántos videos quedan al montar el estante (`:178-182`).
   - Lo miden:
     - `diagDSK video` (`scripts/eco/video.mjs:127-150` y siguientes): abre Monedas y comprueba el contador, el rótulo y el video.
     - `diagDSK tienda` (`scripts/tie/tienda.mjs:193`): el selector `.tie-monedas [data-accion="video-pedir"]`.
3. **«Ya eres Premium».**
   - Existe. `premium` es el `esPremium` de `App` (`src/App.jsx:624`, de `mi_premium()`), y lo recibe la tienda (`Tienda.jsx:432`).
   - Pinta «Eres Premium» con corona y las tres filas `is-tenue` (0,45) (`Tienda.jsx:157-159`).
   - En la PC con bypass se activa con `?tie=premium` (`src/dev/billeteraFalsa.js:482-494`, por `simulacionPremium`, `App.jsx:396-397`).
4. **Modos del arnés que miden estos estantes:**
   - `tienda`: el contraste de las vistas `monedas`, `premium` y `premium-eres` en `tienda.mjs:749-771`, y el estado Premium en `:294-300`.
   - `video`.
   - `lob` lleva a la tienda.

No hizo falta STOP-0: nada exige un protegido, el servidor ni la pasarela.

### 12.2 Lo construido

Todo va en `src/dev/escaparate*`. En `Tienda.jsx:602`, la misma línea de enganche, solo se añadió la prop `premium={premium}`; no hay líneas nuevas.

- **El mando:**
  - `&estante=monedas|premium` abre directo en ese estante.
  - `?esc=premium` imita `esPremium = true` solo en Premium; los demás estantes muestran los datos reales.
  - Con `?esc=1` se ven los datos reales, incluido `?tie=premium`.
- **Monedas:** `EstanteMonedas` sobre el mismo `EstanteEstrella`.
  - **La estrella** es el pack con `mejorValor` del catálogo: 50.000 HC, $9,99. Lleva la cinta «Mejor valor» y el reflejo.
  - **La cuadrícula:** 20.000, 12.000 y 5.000, ordenados por HC del catálogo. Cada tarjeta mide lo mismo que una columna de la regla de siempre (dos columnas; cuatro desde 600 px), y la fila incompleta va centrada (`.esc-rejilla.es-centrada`, flex).
  - **El montón:** son `ChipToken` (el maestro `heptacoin.svg`, la misma moneda de la barra de saldo), cada una en su caja redonda. Crece con el puesto del pack en el catálogo: 3, 5, 6 y 10 monedas, en filas 1-2, 2-3, 1-2-3 y 1-2-3-4. El diámetro sale del alto de la escena (`cqh`).
  - **Las pastillas:** la discreta, con `usdTexto(p.usd)`. En el sitio de «Te faltan» dice «Pronto» (`lob.toast.pronto`).
  - **Al tocar** la tarjeta o la pastilla sale el aviso «Pronto» de hoy; nada llama al servidor.
  - **El pie de impuestos** (`tie.impuestos`) va bajo la cuadrícula.
  - **La sección de videos** es la de hoy, montada tal cual. `escaparate.css` solo esconde las filas de packs de hoy (`[data-accion="tie-monedas"] > [data-accion="paquetes"]`). Como la lámina va antes en `.sal-cuerpo`, el video queda debajo de los packs.
- **Premium:** `EstantePremium`.
  - **La estrella** es el plan más largo del catálogo: «1 año», $19,99, «5.000 HC al mes» (`tie.premium.bono_mes`). Lleva la cinta «Más monedas al mes», la corona y el reflejo.
  - **La pieza** es la `Corona` de siempre, dentro de una medalla de fieltro oscuro con el aro dorado del óvalo: 2 px, o 3 px en la estrella.
  - **Debajo:** «1 mes» ($2,99, 2.000 HC al mes) y «6 meses» ($11,99, 2.500 HC al mes), centradas.
  - **Bajo los planes:** una tarjeta N1 con la lista de beneficios de hoy (`.tie-benef`, con la corona) y el texto de la prueba de 3 días, sellado. Después, el pie de impuestos.
  - **«Eres Premium»:** el aviso con corona va encima, y las tres tarjetas, atenuadas a 0,45, como las filas de hoy.
- **El reflejo:** es la franja `esc-reflejo` de 6 s del tapete.
  - En Monedas pasa por cada moneda del montón, escalonada por su posición: de 0 a 0,26 s.
  - En Premium pasa por la medalla.
  - Se apaga con `&brillo=0` y con movimiento reducido.
- **Textos nuevos** (los de §0.3, provisionales en `sumarTextos`): `esc.mon.cinta`, `esc.mon.alcanza`, `esc.mon.alcanza_mas`, `esc.mon.tapete`, `esc.mon.reverso`, `esc.mon.avatar` y `esc.pre.cinta`. Los demás son los sellados de TIE-1b.

### 12.3 «Alcanza para…» (§0.3.4), calculado del catálogo

La regla (`alcanzaDe`):
- Se elige el artículo de HC más caro que cabe en el pack, entre los tapetes, los reversos y el avatar estático; un empate de precio se resuelve a favor del tapete.
- Se añade «y más» si lo que sobra llega al más barato: el reverso Verde, 3.000.

| Pack | Artículo | Precio | Sobra | «y más» | Texto |
|---|---|---|---|---|---|
| 5.000 | reverso `negro` | 5.000 | 0 | no | Alcanza para el reverso Negro |
| 12.000 | avatar estático | 12.000 | 0 | no | Alcanza para un avatar |
| 20.000 | tapete `azul` | 15.000 | 5.000 | sí | **Alcanza para el tapete Azul profundo y más** |
| 50.000 | tapete `tricolor` | 50.000 | 0 | no | Alcanza para el tapete Tricolor |

**Diferencia con la ficha, sin forzar.** Para 20.000 la ficha espera «el tapete Azul y más». El artículo es el correcto, pero en el catálogo el tapete se llama «Azul profundo» (`src/config/tapetes.js:36`), y ese es el nombre que sale. Los otros tres coinciden.

### 12.4 Medidas

Servidor de desarrollo propio en el 5177. Guion `laminas/tie2/lc.mjs` y capturas en `laminas/tie2/lc/` (`medidas.json`). En la estrella, el margen de la pastilla se mide hasta el borde de la tarjeta.

**Monedas:**

| Medida | Cuadrícula | Ancho de tarjeta (px) | Nombre (px) | Cifra (px) | Margen de la pastilla (px) | «Alcanza…» | «Pronto» |
|---|---|---|---|---|---|---|---|
| 360×640 | 2 + 1 centrada (86 / 86) | estrella 334,8 · 162,7 | 19,4 · 19 | 17 · 15 | 10 · 32,4 | estrella 13 px en 1 línea · cuadrícula 13,2 px: 20.000 y 5.000 en **2 líneas**, 12.000 en 1 | 1 línea |
| 390×844 | 2 + 1 (93,2 / 93,2) | 362,7 · 176,3 | 21,1 · 20,8 | 17 · 15 | 10 · 39,1 | igual, 14,4 px | 1 línea |
| 360×780 (S25) | 2 + 1 | 334,8 · 162,7 | 19,4 · 19 | 17 · 15 | 10 · 32,4 | igual, 13,2 px | 1 línea |
| 780×360 | 2 + 1 (101,3 / 101,3) | 396 · 193,3 | 19,4 · 23,1 | 17 · 15 | 10 · 47,7 | igual, 15 px | 1 línea |
| 1920×1080 | 3 en una fila, centradas (84,5 / 84,5) | 660 · 153,3 | 28 · 17,8 | 17 · 15 | 10 · 27,6 | igual, 12,3 px | 1 línea |

**Premium:**

| Medida | Cuadrícula | Ancho de tarjeta (px) | Nombre (px) | Cifra (px) | Margen de la pastilla (px) | Bono al mes | «Pronto» |
|---|---|---|---|---|---|---|---|
| 360×640 | 2 | 334,8 · 162,7 | 19,4 · 19 | 17 · 15 | 10 · 32,4 | 1 línea | 1 línea |
| 390×844 | 2 | 362,7 · 176,3 | 21,1 · 20,8 | 17 · 15 | 10 · 39,1 | 1 línea | 1 línea |
| 360×780 (S25) | 2 | 334,8 · 162,7 | 19,4 · 19 | 17 · 15 | 10 · 32,4 | 1 línea | 1 línea |
| 780×360 | 2 | 396 · 193,3 | 19,4 · 23,1 | 17 · 15 | 10 · 47,7 | 1 línea | 1 línea |
| 1920×1080 | 2 centradas (168,9 / 168,9) | 660 · 153,3 | 28 · 17,8 | 17 · 15 | 10 · 27,6 | 1 línea | 1 línea |

- **Nada se corta.** En ningún nombre, «Alcanza…», bono, pastilla ni «Pronto» el `scrollWidth` supera al `clientWidth`. «Alcanza para el tapete Azul profundo y más» (y también «…el reverso Negro») no cabe en una línea en ninguna medida. Pasa a dos líneas, centradas y equilibradas, con la letra al tope de su `clamp`: 13,2 px en 360 y 12,3 px en 1920, la cuadrícula más estrecha. En la estrella, «Alcanza para el tapete Tricolor» va en una línea.
- **Escena de la estrella:** 310,8×117,3 en 360×640 (2,65:1), 338,7×147,3 en 390×844, 372×109,4 en 780×360 (3,4:1) y 636×276,5 en 1920. La moneda de la estrella mide 32,3 / 41,6 / 28,6 / 78,2 px.
- **La cinta:** «Más monedas al mes» (18 letras) se cortaba en la esquina de 140 px: faltaba la «M». La estrella de Premium lleva la misma cinta con más tramo (caja de 170 y cinta de 250). Ahora va entera en todas las medidas (capturas `*_premium.png`).

**Qué se ve sin desplazar (§4.2).** La zona anclada empieza en 618,8 (360×640) y en 821 (390×844).

| | 360×640 | 390×844 |
|---|---|---|
| Monedas | la barra, la estrella entera (hasta 407,1) y la fila 20.000 / 12.000 con sus pastillas; a esa fila le faltan **12,1 px** (termina en 630,9): el «Pronto» de 20.000 queda tocando el pliegue, porque su «Alcanza…» ocupa dos líneas | la barra, la estrella y la fila 1 entera (692,5); el 5.000 asoma; el pie (941) y el video (976) quedan debajo |
| Premium | la barra, la estrella y la fila 1 mes / 6 meses entera (615,1); los beneficios empiezan en 624,5 | la barra, la estrella, los dos planes (675,3) y casi toda la tarjeta de beneficios (hasta 827,5); el pie, en 837,6 |

En el S25 vertical (360×780) entra la fila 1 de los dos estantes: 654,1 y 638,4, contra 758,8.

**«Eres Premium»** (390×844). Con `?esc=premium` (imitado) y con `?esc=1&tie=premium` (el bypass de hoy, `mi_premium()` verdadero) da lo mismo: `data-premium="si"`, «Eres Premium» con corona y las tres tarjetas a 0,45. Capturas `390x844_premium_eres_imitado.png` y `_bypass.png`.

**El reflejo** (390×844):

| Estante | Por defecto | `&brillo=0` | Movimiento reducido |
|---|---|---|---|
| Monedas | las 10 monedas de la estrella con `esc-reflejo` 6 s, retrasos 0–0,26 s | `content: none` | `animation: none`, opacidad 0 |
| Premium | la medalla de la estrella con `esc-reflejo` 6 s | `content: none` | `animation: none`, opacidad 0 |

La cuadrícula no tiene reflejo. Capturas `monedas_reflejo_0/900/1500.png` y `premium_reflejo_*.png`.

**La sección de videos (§4.4)** (390×844, con el mando y sin él):
- Con el mando queda debajo de los packs (`debajoDeLosPacks: true`), y las filas de packs de hoy quedan con `display: none`.
- Dice lo mismo con y sin el mando: «Ver un video», «Te quedan 8 de 8 hoy» y «+500 HC».
- Al tocarla, en los dos casos se abre el mismo video (`[data-accion="video"]`, fase `corriendo`, «Video de prueba»).
- Capturas `390x844_video_con_mando.png` y `_sin_mando.png`.

### 12.5 Desviaciones

1. **«Azul profundo»** (§12.3): se usa el nombre del catálogo, no el de la ficha.
2. **La cinta de Premium, más larga** (§12.4): con la geometría de la 1L, «Más monedas al mes» se cortaba. Solo cambia la caja de esa estrella, no la letra ni el estilo.
3. **Monedas en 360×640:** a la fila 1 le faltan 12,1 px, por el «Alcanza…» en dos líneas. No inventé otra regla (como en D-11). Si Victor lo quiere, el ajuste natural es que la escena del montón de la cuadrícula sea más baja con alto < 700 (hoy es 16:9 y al montón de 20.000 le sobra aire arriba).
4. **«Eres Premium» encima de la estrella:** hoy va entre los beneficios y las filas. Como la ficha baja los beneficios debajo de los planes, el aviso queda al principio del estante.
5. **El montón:** las cantidades (3, 5, 6 y 10 monedas) y la medalla de la corona son mías. La ficha pide que el montón crezca y que la corona esté, pero no da cifras ni forma.

### 12.6 Pruebas

- **eslint:** 0.
- **Sin el mando:**
  - `diagDSK tienda --puerto=4174`: VERDE, 234/234.
  - `diagDSK lob --puerto=4174`: VERDE, 159/159.
  - Las dos con aislamiento verde y código 0.
- **`diagDSK video --puerto=4174 --puerto-aux=5176`: ROJO, código 1, solo en video.8.**
  - video.1–7, video.aux y consola: ✓. Aislamiento verde.
  - **El rojo es de antes de la TIE-2 y no lo causa esta lámina.** video.8 exige `filas.length === 2` filas `.vid-fila` dentro de `tie-monedas` (`scripts/eco/video.mjs:595,601`).
  - Desde la 1b-iii (`39f5e40`), los packs se pintan como `.tie-fila` (`Tienda.jsx:127`), y en el estante solo queda una `.vid-fila`, la del video. Por eso falla `filasDentro` en las siete vistas; lo demás de la celda está bien (fila mínima ≥ 44, no pisa la píldora y el contador dice «Te quedan 8 de 8 hoy»).
  - En HEAD (`3f2f2b1`) el estante tiene la misma estructura, y el diff de esta campaña en `Tienda.jsx` son solo las dos líneas del mando (sin `?esc=`, `Escaparate` devuelve `null`).
  - **No lo comprobé corriendo `video` sobre HEAD;** la conclusión sale de leer el código.
  - Es la referencia de la vara la que quedó vieja: hay que traducirla a «la fila del video + las filas de packs», sin resellarla. Toca el arnés, así que queda fuera de alcance. Se anota para la tanda de código.
  - **Dos intentos antes, ambos de instrumento (código 2), no rojos:**
    1. Sin `--puerto-aux`, `video` quiso levantar su servidor auxiliar en el 5173 de Victor y el arnés se negó a tocarlo.
    2. En el 5176, el servidor auxiliar no respondió a tiempo en el primer arranque. Al reintentarlo, sí.
- **Con el mando:** el guion `laminas/tie2/lc.mjs` (§12.4).
- **`npm run build`:** hecho. El túnel ya sirve esta versión.
- **Puertos:** el 4173 (PID 20576) y el 5173 (PID 23548) de Victor siguen sin tocar. 4174, 5176 y 5177 quedaron libres.
- **No se corrió:** vitest, `1.8b` ni las corridas largas.

Hora de cierre: 11:26 (≈ 17 min de los 60).

### 12.7 STOP-Lc · Decisión para Victor

| # | Decisión | Opciones |
|---|---|---|
| D-12 | Lo que Victor vea en las pruebas | aprobado · ajustes |

Para mirar:
- `?esc=1&estante=monedas`
- `?esc=1&estante=premium`
- `?esc=premium&estante=premium`
- `…&brillo=0`

Puntos abiertos: «Azul profundo» (§12.3) y Monedas en 360×640, donde a la fila 1 le faltan 12,1 px (§12.5.3).

**STOP-Lc.**

Victor miró los dos estantes en PC y en el S25, y le gustan. Selló:
- el brillo se queda en las estrellas de Monedas y Premium;
- el «+» del lobby abre bien en Monedas;
- Monedas en 360×640 sigue la regla de D-11 (a) si a la primera fila le faltan unos px.

---

## 13 · Ajuste Lc-1 · La barra de desplazamiento y la tarjeta de videos «GRATIS» (STOP-Lc2)

Inicio a las 12:05. Mismos archivos (`src/dev/escaparate*`) y mismo mando. Sin commits ni push, sin servidor ni pasarela.

### 13.1 Lo cambiado

**1 · La barra de desplazamiento (los cinco estantes, solo con `?esc=`).**
- **Referencia:** la lista de Rankings (`src/screens/Rankings.jsx:306`, `.rnk-lista.sal-desplaza`). Lleva `scrollbar-width: thin` (`src/styles/salas.css:1739`) y `scrollbar-color: rgba(var(--text-primary-rgb), 0.25) transparent` (`src/styles/rankings.css:97`). La lista de Perfil usa lo mismo (`src/styles/perfil.css:203`).
- El cuerpo de la tienda ya era `thin` (`salas.css:1567`). Le faltaba el color: con el de sistema, el carril blanco y el pulgar gris opaco son los que se veían gruesos. La lámina le pone el `scrollbar-color` de Rankings.
- **Separación de 8 px, solo con puntero fino** (`@media (hover: hover) and (pointer: fine)`):
  - El cuerpo crece 8 px hacia la derecha y los devuelve como relleno. Así las tarjetas miden y se alinean igual que antes, y la barra queda 8 px más afuera.
  - Con puntero táctil (el S25) la barra flota sobre el contenido. Ahí solo cambia el color, nada más.
  - Si la ventana de PC es tan estrecha que la columna ya ocupa el 100 %, el cuerpo no puede crecer y las tarjetas pierden esos 8 px.

**2 · La tarjeta de videos «GRATIS» (`TarjetaVideo`), arriba de Monedas, antes de la estrella.**
- **Es la misma función de hoy:**
  - Usa el contexto del video (`useVideo`, el de `MarcoVideo`) y al tocarla llama a `pedir()`, con el mismo sonido.
  - Cuando no quedan videos, el botón se apaga y dice «Vuelven en…», lo mismo que hoy hace la fila en `tienda.css:56-60`.
  - La sección de abajo (`[data-accion="tie-monedas"]`) queda montada y escondida con el mando. Su `mirar()` al montar es el de hoy, y no se repite abajo.
- **Aspecto:**
  - Tarjeta a todo el ancho, con el borde N1.
  - Cinta en la esquina, con la forma de las estrellas, en el verde S-a (`#2c8552`, con luz arriba `#37985f`) y «GRATIS» en negro.
  - ▶ de 64 px (66 con el aro) con pulso suave: escala de 1 a 1,06 y un aro que se abre, 2,4 s. Sin reflejo dorado.
  - «+500 HC» (`video.premio.corto`) de 24 a 32 px, con la `ChipToken`.
  - Ocho puntitos: llenos los vistos y vacíos los que quedan. Debajo, el contador de hoy como texto.
- **Los puntitos salen del mismo dato que el contador.** El contexto solo expone su texto y `apagado`, no `quedan` ni `tope`, así que la lámina lee N y T del texto («Te quedan N de T hoy», «Te queda 1 de T hoy»). Agotado: 0 de 8. En la tanda de código, `MarcoVideo` debería dar `quedan` y `tope` sueltos.
- **Texto nuevo:** solo «GRATIS» (`esc.video.cinta`). El agotado no trae textos nuevos.
- **Mando `&videos=0..8`** (los que quedan hoy):
  - Siembra los vistos en el banco del bypass (`sembrarVideosCobrados`, el mando del arnés) antes de que el estante pregunte. El contador, los puntitos y el agotado salen del camino de hoy, con el servidor imitado.
  - Solo funciona en desarrollo con bypass (en el 5173 de Victor): `&videos=0` muestra el agotado y `&videos=3`, tres por ver. En el preview o con sesión real no hace nada.

### 13.2 Medidas

Guion `laminas/tie2/lc1.mjs`; capturas y `medidas.json` en `laminas/tie2/lc1/`. Edge sin cabeza, sin `--hide-scrollbars`, para que la barra se pinte y ocupe su sitio como en PC.

**La barra:**
- El grosor es `offsetWidth − clientWidth` del cuerpo.
- La separación va del borde derecho de la tarjeta más a la derecha al borde izquierdo de la barra.

| Medida | Con el mando (los cinco estantes) | Hoy, sin el mando |
|---|---|---|
| 1920×1080 | **10 px** de caja (`thin`), pulgar translúcido sin carril, **8 px** de separación. Tarjetas 630–1280 (650 px) cuando desplaza; 630–1290 (660) cuando no | 10 px, carril blanco y pulgar gris opaco, **0 px** de separación (Avatares: 630–1280) |
| 360×640, teléfono (táctil) | **0 px**: barra flotante, sin cambios en el ancho (12,6–347,4, igual que hoy). Solo cambia el color | 0 px |
| 360×640 con puntero fino (ventana de PC estrecha) | 10 px, 8 px de separación; tarjetas 316,8 px (hoy 324,8 cuando desplaza) | 10 px, 0 px |

Capturas `barra_1920x1080_*.png` (recorte del borde derecho) y `barra_1920x1080_hoy_sin_mando.png`. En ninguna medida hay desborde horizontal.

**La tarjeta de videos contra la estrella:**

| Medida | Tarjeta de videos (alto, px) | Estrella (alto, px) | Proporción |
|---|---|---|---|
| 360×640 | 94 | 197,1 | 0,48 |
| 390×844 | 97,2 | 228,4 | 0,43 |
| 360×780 (S25) | 94 | 215 | 0,44 |
| 780×360 | 94 | 189,3 | 0,50 |
| 1920×1080 | 106,4 | 354,2 | 0,30 |

En ninguna medida se corta el premio ni el contador, ni la cinta: «GRATIS» cabe entera.

**Qué se ve sin desplazar en Monedas:**

| Medida | Zona anclada | Lo que se ve |
|---|---|---|
| 360×640 | 618,8 | la barra, la tarjeta de videos (210–304) y la estrella entera (313–510,5); la fila 1 asoma con los montones y termina en 734,3: **le faltan 115,5 px** (sus pastillas, en 710) |
| 390×844 | 821 | la tarjeta de videos, la estrella y **la fila 1 entera** (799,8) |
| 360×780 (S25) | 758,8 | la tarjeta de videos, la estrella y **la fila 1 entera** (757,5: entra con 1,3 px de sobra) |

En 1920 la fila 1 termina en 994,5 y la zona anclada empieza en 1044,6.

**Contraste de «GRATIS»:** negro sobre `#2c8552` (el tramo más oscuro de la cinta, el 60 % de abajo) da **4,58:1**; sobre `#37985f` (arriba), 5,82:1. Objetivo ≥ 4,5: cumple.

**Los estados** (390×844):

| Estado | Contador | Puntitos llenos | Botón | Pulso |
|---|---|---|---|---|
| real | Te quedan 8 de 8 hoy | 0 de 8 | activo | `esc-pulso` 2,4 s |
| `&videos=3` | Te quedan 3 de 8 hoy | 5 de 8 | activo | sí |
| `&videos=1` | Te queda 1 de 8 hoy | 7 de 8 | activo | sí |
| `&videos=0` | Vuelven en 11 h 49 min | 8 de 8 (gris) | apagado | no |
| `&brillo=0` | Te quedan 8 de 8 hoy | 0 de 8 | activo | **no** (`none`) |
| movimiento reducido | Te quedan 8 de 8 hoy | 0 de 8 | activo | **no** (`none`) |

En ningún estado hay reflejo (`::after` vacío en la tarjeta y en el ▶). Capturas `video_real.png`, `video_videos3.png`, `video_videos0.png` y `pulso_0/1200.png`.

**Tocar ▶ (§4.4):**
- **Con el mando:** abre el video de hoy (`[data-accion="video"]`, fase `corriendo`, «Video de prueba»).
- **Sin el mando:** la fila de hoy está visible, no hay escaparate, y abre el mismo video.
- **Agotado (`&videos=0`):** no abre nada, porque el botón está apagado, igual que la fila de hoy.

Todas las medidas entran por el «+» de la píldora, que abre en Monedas.

### 13.3 Desviaciones y puntos abiertos

1. **Monedas en 360×640.** Con la tarjeta de videos encima (94 px más el hueco), a la fila 1 le faltan **115,5 px**, no «unos px» (antes eran 12,1). Se ven la tarjeta de videos y la estrella enteras, y la fila 1 solo con sus montones. No inventé otra regla. En 390×844 y en el S25 la fila 1 entra entera; en el S25, con 1,3 px de sobra.
2. **Los puntitos leen el texto del contador** (§13.1). Es el mismo dato, pero leído de su texto. En la tanda de código, `MarcoVideo` debería exponer `quedan` y `tope`.
3. **La separación, solo con puntero fino.** En el S25 la barra flota y no se toca nada. En una ventana de PC más estrecha que la columna, las tarjetas pierden 8 px.
4. **El grosor de la caja no cambia: 10 px antes y después, porque ya era `thin`.** Lo que cambia es el carril, ahora transparente; el pulgar, ahora translúcido como en Rankings; y la separación.
5. **`&videos`** solo funciona en desarrollo con bypass (§13.1).

### 13.4 Pruebas

- **eslint:** 0.
- **Sin el mando:**
  - `diagDSK tienda --puerto=4174`: VERDE, 234/234.
  - `diagDSK lob --puerto=4174`: VERDE, 159/159.
  - Las dos con aislamiento verde y código 0.
- **No se volvió a correr `video`.** Su rojo de video.8 es anterior a esta campaña (§12.6). La función del video, con el mando y sin él, se comprobó con el guion (§13.2).
- **`npm run build`:** hecho. El túnel ya sirve esta versión.
- **Puertos:** el 4173 (PID 20576) y el 5173 (PID 23548) de Victor siguen sin tocar. 4174 y 5177 quedaron libres.
- **No se corrió:** vitest, `1.8b` ni las corridas largas.

Hora de cierre: 12:20 (≈ 15 min).

### 13.5 STOP-Lc2 · Decisiones para Victor

| # | Decisión | Opciones |
|---|---|---|
| D-13 | Lo que Victor vea en las pruebas (la barra y la tarjeta de videos) | aprobado · ajustes |
| D-14 | Monedas en 360×640: con la tarjeta de videos, a la fila 1 le faltan 115,5 px (no «unos px») | **a)** dejarlo así: se ven la tarjeta de videos y la estrella enteras · **b)** con alto < 700, la tarjeta de videos más baja (▶ de 48 y una sola línea con los puntitos) · **c)** otra que diga el rector |

Para mirar:
- en PC: `?esc=1` en cualquier estante (la barra);
- en el 5173 con bypass: `?esc=1&estante=monedas`, más `&videos=3`, `&videos=0` y `&brillo=0`.

**STOP-Lc2.**
