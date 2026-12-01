# AJILEI · NOC-1 · Fase 1-L · Informe de la lámina · v1.0

**Fecha:** 2026-11-29 · **Ejecutor:** Claude Code (misma sesión de la Fase 0) · **Base:** `main` = `origin/main` = `d0d13f6`.
**Tiempo real:** de 13:29 a 14:04, unos 35 minutos de un tope de 90.
**Estado:** STOP-L. No hay commits.
- Sin seguimiento de git quedan este informe, el de la Fase 0 y `laminas/noc1/` (104 capturas).
- El servidor de desarrollo sigue corriendo en el 5173 con `--host` (PID 54460), para que Victor mire. Al terminar se para con `Stop-Process -Id 54460`.

---

## Lo que más pesa

1. **V2 · la pastilla de la mesa.** En el teléfono la cabecera de la mesa está llena.
   - Solo V2-A cabe en las siete celdas, y sin chocar con nada. Para lograrlo tuve que hacer dos cosas:
     - buscar el **hueco libre más ancho** de la banda de ✕. En 360×640 es el que queda entre la marca y «Mano #N», no el de «entre ⋮ y ✕», que están pegados;
     - acortar el rótulo a **«Noche ×2»** (sin el «·»). En la mesa de 2 en vertical el hueco mide 70 px, y «Noche · ×2» ocupaba 69,5.
   - En la mesa de 5 en apaisado los cuatro rivales llenan la banda. Allí la pastilla cae en la franja que queda sobre ellos, con 1 px de aire.
2. **V1 · la franja del lobby.**
   - **V1-A cabe en todas las celdas solo con el ajuste A′**: en la banda de 768 de alto en apaisado (1024×768, 1366×768) baja a 11 px y se ciñe a los 17,5 px del hueco, con 1,8 px por arriba y 1,9 por abajo.
   - No mueve nada sellado.
   - **No hace falta la caída de D-9** («desde 24 h antes y durante»): la franja puede estar siempre.
   - V1-B no sirve en el teléfono vertical.
3. **V3 · la nota de la victoria.**
   - **V3-B (el sello «×2» junto a la cifra) no mueve nada.**
   - V3-A (la línea bajo el rótulo) pisa la fila siguiente en vertical y empuja la tarjeta 10,8 px en apaisado.
   - Hay un matiz de medición: la escena imitada llega a la victoria sin vivir ningún pago, así que la sesión se sembró solo en desarrollo (§3).

---

## 1 · Qué se construyó y las reglas de §0

### Archivos nuevos

| Archivo | Qué es | ¿Se queda? |
|---|---|---|
| `src/lib/nocheCore.js` | El núcleo puro. Tramos días → horas → minutos sin segundos (`tramoNoche`), `textoNoche`, `proximoCambio` (el único temporizador) y `desfaseDe` | Sí |
| `src/lib/nocheCore.test.js` | 7 pruebas: el grano y sus bordes, una tarde entera sin saltarse ni repetir un cambio, y el reloj del aparato | Sí |
| `src/config/textos.noc.es.js` | Los textos, con `sumarTextos` (INV-84) | Sí |
| `src/components/NocheFranja.jsx` | La franja. Pregunta al montar, al volver al primer plano y al llegar al instante objetivo; entre medias usa **un solo** `setTimeout` | Sí (va en un trozo diferido en la tanda) |
| `src/styles/noche.css` | La franja: tres variantes y A′ | Sí, solo con la variante elegida |
| `src/components/NochePastilla.jsx` | La pastilla. Lee solo `vista.noche`, se monta por portal en `.game-table-screen` con z 22 y se coloca con `aPropios` | Sí, solo con la variante elegida |
| `src/dev/montarLaminaNoc.jsx` | El mando `?noc=`. Imita `noche_estado()` y monta la franja | **Se borra** |

### Archivos tocados

| Archivo | Cambio | ¿Se queda? |
|---|---|---|
| `src/main.jsx` | El enganche `import()` del mando, tras la puerta doble DEV y bypass | **Se borra** |
| `src/screens/PartidaPvP.jsx` | Monta `<NochePastilla activa={escena === 'mesa' && !!foto.vista?.noche} />` junto a `MensajesMesa` | Sí |
| `src/styles/pvp.css` | El traje de la pastilla (z 22) | Sí, solo con la variante elegida |
| `src/lib/vistaAMesa.js` | `noche: true` en el estado de la mesa si la vista lo trae | Sí |
| `src/hooks/mesaIACore.js` | `finDeMano` lleva `noche: true` si la mano lo es | Sí |
| `src/lib/puntos.js` | `puntosDeMano({ …, noche })`: entre personas dobla la mano completa (`noche = base + extra`, espejo del `check` del libro) | Sí |
| `src/hooks/sesionCore.js` | `manosNoche`, solo si hay alguna | Sí |
| `src/hooks/useSesion.js` | `noche` pasa al anotar | Sí |
| `src/hooks/useSesion.js` | `sesionLaminaNoc` (siembra de la victoria, §3) | **Se borra** |
| `src/components/Celebracion.jsx` | La nota y el sello en «Puntos obtenidos», solo si `manosNoche > 0` | Sí, solo con la variante elegida |
| `src/styles/celebracion.css` | El traje de la nota y del sello | Sí, solo con la variante elegida |
| `src/dev/partidaImitada.js` | `?noc=mesa-noche\|vic-noche` pone `noche: true` en la vista imitada | **Se borra** (en la tanda la vista la da el árbitro v1.7) |
| `scripts/testDistSinMoldes.test.js` | Las huellas `ajilei:lamina-noc`, `vic-noche` y `mesa-noche`, prohibidas en `dist/` | Sí |

`Lobby.jsx` **no se tocó**. La franja se cuelga de su ancla (`.lob-accion`, `.lob-top` o el CTA) desde el módulo del mando, con un observador, como se hizo con la lámina de TUT-1. En la tanda la monta el lobby (§5).

### Las reglas de §0

1. **Sin el mando, el lobby y la mesa son los de hoy.**
   - El lobby con mando y sin franja es idéntico al de hoy en las 8 celdas: las 10 cajas de referencia son iguales. Solo se excluye el isotipo, que tiene una animación infinita.
   - La pastilla no existe con `noc=mesa-fuera` ni sin mando: medido en las 14 combinaciones de mesa y celda.
   - **`1.8b`:**

     | | Cable | Crudo |
     |---|---|---|
     | Base `d0d13f6` | 184.567 B | 667.250 B |
     | Con la lámina | 184.569 B | 667.250 B |

     - **El crudo es igual al byte.**
     - Los +2 B del cable son la entropía de los nombres con hash de los trozos que cambiaron (la mesa y PvP), que van escritos dentro de la entrada.
     - En pantalla sigue siendo **180,2 KiB**.
     - El camino crítico solo tiene `index-*.js` e `index-*.css`, y ninguno lleva código de la Noche (grep).
     - La base se midió aplicando el parche al revés, construyendo y volviéndolo a aplicar; las sumas md5 coinciden.
2. **El mando no llega a `dist/`.** La puerta es doble (DEV y bypass) y el `import()` es constante en el build. Tres huellas nuevas entran en `testDistSinMoldes`, que pasa. `NocheFranja` y `noche.css` no están en `dist/`: hoy nadie los importa en producción.
3. **Hora del servidor.** Con el reloj del aparato adelantado dos días, los textos de `lejos`, `horas`, `minutos`, `dentro` y `cierra` son idénticos (técnica de `rnk-cierra`). La hora local sale del mismo instante del servidor:

   | Zona | Antes | Durante |
   |---|---|---|
   | Chicago | «sáb 16:00» | «hasta las 20:00» |
   | Caracas | «sáb 18:00» | «hasta las 22:00» |
   | Bogotá | «sáb 17:00» | «hasta las 21:00» |
   | Madrid | «sáb 23:00» | «hasta las 03:00» |

4. **Un solo temporizador.**
   - Es un `setTimeout` hasta `proximoCambio`, y cuando llega al objetivo vuelve a preguntar.
   - No hay `setInterval` ni `requestAnimationFrame`.
   - La prueba «una tarde entera» comprueba que nunca se despierta cada segundo.
   - En el navegador no se instrumentó el conteo: eso queda para la vara de la tanda.
5. **Hojas, textos y pruebas.**
   - El CSS es aditivo y sin `!important`.
   - Los protegidos no se tocaron: `gameTable.css` ni `opponentPanel.css`.
   - Los textos van por `t()` en `textos.noc.es.js`.
   - eslint está limpio en los archivos tocados.
   - **vitest completo: 124 archivos y 3.258 pruebas en verde.**
6. **Candidatos a `LEC_PISOS`, sin sellar:**
   - `.noc-franja`: 11 px (y 10 px en V1-C);
   - `.noc-pastilla`: 10,5 px, como «Mano #N», que está en 10,9;
   - `.noc-sello`: 11 px.

---

## 2 · Las medidas por variante

Las capturas están en `laminas/noc1/`:
- `lob-v1{a,b,c}-{lejos,horas,dentro}-{360x640,640x360,1024x768,1366x768}.png` y `lob-hoy-*.png`;
- `mesa{5,2}-v2{a,b,c}[-grande|-chica]-<celda>.png`;
- `vic-vic-{normal,noche}-v3{a,b}-{360x640,640x360}.png`.

### V1 · La franja (estados `lejos`, `horas`, `dentro`, `apagada`; ocho celdas)

En **ninguna** de las 96 combinaciones se mueve nada: ni al llegar la respuesta (400 ms de red imitada), ni frente al lobby de hoy. La ranura es absoluta, así que vive dentro de un hueco y no en el flujo. `apagada` no monta nada.

**V1-A (bajo los CTA)** y **A′** (la banda de 750 a 900 de alto en apaisado):

| Celda | Alto | Aire con el CTA | Aire con la barra de abajo | Notas |
|---|---|---|---|---|
| 360×640 | 13,8 | 5,7 | 116,9 | — |
| 640×360 | 13,8 | 5,8 | 49,6 | — |
| 844×390 | 14,6 | 6,2 | 58,9 | — |
| 412×915 | 15,4 | 6,5 | 180,1 | — |
| 915×412 | 15,4 | 6,6 | 65,3 | — |
| **1024×768** (A′) | 13,8 | 1,8 | **1,9** | El toast de «Pronto» cruza la franja (†) |
| **1366×768** (A′) | 13,8 | 1,8 | **1,9** | El toast de «Pronto» cruza la franja (†) |
| 1920×1080 | 22,5 | 9,6 | 139,9 | — |

- Sin A′, a 1024 y 1366×768 la franja medía 22,5 de alto y **pisaba 14,6 px la barra de abajo**.
- Costo de A′: en esas dos celdas la letra baja a 11 px y el aire queda en 1,8 px. Es justo, pero no toca nada.

(†) **El choque con el toast es de hoy, no de la franja.** A 1024 y 1366×768 el toast ocupa y 599,6–644,0 y «Jugar contra jugadores» y 575,1–641,1: el aviso de 1,2 s ya cubre el CTA (medido sin mando).

**V1-B (píldora en la barra superior):** **choca con el nombre y con la píldora del saldo** en 360×640 y 412×915, y con la píldora en 640×360 (`lejos`) y en 1024×768. Solo cabe en 844×390, 915×412, 1366×768 y 1920×1080. **Descartable en el teléfono.**

**V1-C (segunda línea dentro de «Jugar contra jugadores»):**
- Cabe dentro de la caja del CTA en las ocho celdas, con 10 px en el teléfono y 17,1 de alto en el monitor. No cambia el tamaño del CTA.
- **Costo:** el rótulo y el icono del CTA suben 5,1 px (teléfono) y 8,4 px (monitor) dentro del botón. Cambia el aspecto de un CTA sellado (AJF-1), aunque no su caja.
- Toca la franja hace jugar contra jugadores: es su sitio natural.
- El toast la cruza a 768 por lo mismo de (†).

**Los textos en 360 de ancho, con 11 px:**
- Ninguno se corta.
- El más largo es «La Noche · mañana 16:00 · en 20 h»: 172,8 px.
- «despues» dice «en 7 días»: son 6 días y 19 horas redondeados hacia arriba, como «Cierra en…». La ficha decía «6».

### V2 · La pastilla (mesas de 5 y de 2; siete celdas; `turno-propio`)

Los choques se miden contra el óvalo (`.center-zone`), los rivales (`.opp-panel` y `.ai-zone`), ⋮, ✕, «Mano #N», la marca, el bote, la barra propia, la crónica y **todo lo que pida un gesto** (botones y cartas).

| Celda | 5 · A | 2 · A | 5 · B | 2 · B | 5 · C grande | 2 · C grande |
|---|---|---|---|---|---|---|
| 360×640 | ✓ (cabecera, x 86) | ✓ (x 81) | ✓ | ✓ | ✗ marca y «Mano» | ✗ marca y «Mano» |
| 360×740 (pantalla completa) | ✓ | ✓ | ✓ | ✓ | ✗ marca y «Mano» | ✗ marca y «Mano» |
| 640×360 | ✓ (sobre los rivales, y 1–17) | ✓ (cabecera, x 478) | **sin sitio** | **sin sitio** | ✗ rival, fuera de la pantalla | ✗ rival y ⋮ |
| 740×360 | ✓ (sobre los rivales) | ✓ | **sin sitio** | **sin sitio** | ✗ rival, fuera de la pantalla | ✓ |
| 412×915 | ✓ | ✓ | ✓ | ✓ | ✗ marca y «Mano» | ✗ marca y «Mano» |
| 1366×768 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 1920×1080 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

- La pastilla mide 62,7×16 (81,5×20,8 en 1920 por la escala) y su z es 22 en todas las celdas.
- La fase chica de C es la misma posición que A, sin choques.
- Las dos vías de render quedan cubiertas: las mesas de 5 van por `OpponentPanel` y las de 2 por `.ai-zone`.
- Con `mesa-fuera` no hay pastilla en ninguna celda.

### V3 · La nota de la victoria (`final-todas`, mesa de 2)

| Celda | Estado | «Puntos obtenidos» (cajas de dt y dd) | Lo que pasa |
|---|---|---|---|
| 360×640 | normal | 5 · dt y 377,8 · dd y 374,8 | — |
| 360×640 | Noche, A | 10 · iguales | La nota (y 402–414) **pisa la fila «Manos jugadas»** (y 406) |
| 360×640 | Noche, B | 10 · iguales | El sello, a la izquierda de la cifra, sin tocar nada |
| 640×360 | Noche, A | 10 · **dt baja 10,8 px** | La tarjeta de dos columnas crece |
| 640×360 | Noche, B | 10 · iguales | — |
| 1366×768 | Noche, A | 10 · iguales | La nota toca la fila siguiente (y 532,8 frente a 536,8) |
| 1366×768 | Noche, B | 10 · iguales | — |

La cifra solo se ensancha («5» → «10»). Eso pasa con cualquier cifra de dos dígitos y no es de la Noche.

---

## 3 · Desviaciones de la ficha

1. **El rótulo de la pastilla es «Noche ×2», no «Noche · ×2».** No cabía en la mesa de 2 en vertical: el hueco mide 70 px y la pastilla con «·» medía 69,5. Es el mismo texto que la nota de la victoria.
2. **V2-A no va «entre ⋮ y ✕»:** están pegados (260–300 y 308–339 en 360×640). Va en el **hueco libre más ancho de la banda de ✕**. Si no hay (mesa de 5 en apaisado), cae en la franja sobre los rivales, con 1 px de aire arriba y abajo.
3. **V2-B va pegada a «Mano #N» por la derecha o por la izquierda, nunca debajo:** debajo están los rivales.
4. **V3 se midió con la sesión sembrada.** La escena imitada (`final-todas`, también con `ver=vivo`) llega a la victoria sin que la mesa vea el pago de ninguna mano, así que «Puntos obtenidos» salía 0. `?noc=vic-noche` siembra una mano ganada entre dos (5 + 5) y `vic-normal`, la misma sin Noche, solo en desarrollo (`sesionLaminaNoc`).
   - La cadena real (`vista.noche` → `finDeMano` → `puntosDeMano` × 2 → `manosNoche` → la nota) está construida.
   - Queda cubierta por las pruebas de `puntosDeMano` y `sesionCore`, que siguen en verde.
   - Se verá en el túnel.
5. **El día de la franja dice «hoy», «mañana» o el día de la semana del aparato,** no «sáb» fijo. En otra zona la Noche puede caer en otro día local.
6. **«despues» dice «en 7 días»,** por el redondeo hacia arriba de «Cierra en…» (§2).
7. **La franja se montó sin tocar `Lobby.jsx`,** desde el módulo del mando. Fue lo que permitió dejar el crudo de `1.8b` igual al byte. En la tanda la monta el lobby: ver §5 y su peso.

---

## 4 · Lo que no cupo y la propuesta de menor costo

- **V1-B en el teléfono vertical:** no cabe sin quitar algo de la barra (el nombre o los puntos de la constancia). Propuesta: no usarla.
- **V2-B en apaisado:** no hay sitio junto a «Mano #N»: a su derecha empieza el óvalo o el rival. Propuesta: no usarla.
- **La entrada grande de V2-C:** a ×1,75 choca con la marca y «Mano #N» en vertical, y se sale de la pantalla en la mesa de 5 en apaisado. **Menor costo:** si Victor quiere el gesto, hacerlo con brillo u opacidad en el sitio de A, sin crecer.
- **I · La explicación al tocar la franja:** **no la construí.** No hay un molde de tarjeta ligero que se reutilice sin peso nuevo:
  - el único aviso ligero del lobby es el toast de «Pronto», que dura 1,2 s y está en la entrada;
  - `PuertaGuiada` es del trozo de la guiada.

  **Propuesta:** el mensaje ya va en la propia franja. Antes dice cuándo, en la hora del aparato («La Noche · sáb 18:00 · en 4 días»), y durante dice qué es («Noche ×2 · hasta las 22:00»). La frase larga («Sábados de {desde} a {hasta} (tu hora). Puntos dobles en las mesas entre personas.») iría en «Cómo se juega», o en el toast con 4 s y su propio texto, a +0,1/0,2 KiB de `1.8b`.

---

## 5 · Lo que se borra en la tanda

- `src/dev/montarLaminaNoc.jsx` y su enganche en `src/main.jsx`.
- `sesionLaminaNoc` y su uso en `src/hooks/useSesion.js` (vuelve a `useReducer(anotarMano, undefined, sesionInicial)`).
- En `src/dev/partidaImitada.js`, la lectura de `noc` y el `noche` de la vista. Con el árbitro v1.7 la vista ya trae `noche`.
- Los atributos `data-noc-v1`, `data-noc-v2` y `data-noc-v3`, y las variantes no elegidas en:
  - `noche.css` (las ranuras b y c, o la a y A′);
  - `NochePastilla` (la rama `b`, la rama `c`, `chica` y `GRANDE_MS`, y la lectura de `dataset.nocV2`);
  - `pvp.css` (las reglas de `c`);
  - `Celebracion.jsx` y `celebracion.css` (la nota o el sello, y la regla `html[data-noc-v3]`).
- Se queda en `testDistSinMoldes`: las tres huellas siguen prohibidas.
- **El montaje real de la franja en `Lobby.jsx`:**
  - un cargador del trozo (`trozos.noche`, molde de `PuertaGuiada` en `Lobby.jsx:117-122`) y la ranura en el ancla elegida;
  - es lo único que pesa en `1.8b`, del orden de +0,1 KiB, por la entrada nueva de `trozos` y el `import()`;
  - el trozo solo importa de la entrada `t` y `sumarTextos`, y `useIdioma`, que ya se exporta.

---

## 6 · Recomendación por variante (sin sellar)

| Variante | Recomiendo | Por qué |
|---|---|---|
| **V1** | **A con A′** | Cabe en las 8 celdas, siempre visible, sin mover nada sellado ni tocar el CTA; D-9 no necesita la caída. Alternativa: **C**, si Victor prefiere la franja pegada al botón donde se juega la Noche, a cambio de subir 5–8 px el rótulo del CTA y bajar la letra a 10 px. |
| **V2** | **A**, con el rótulo «Noche ×2» | La única que cabe en las 7 celdas y en las dos mesas sin tocar nada que pida un gesto. |
| **V3** | **B** (el sello «×2») | Cero movimiento en las tres celdas. A pisa la fila siguiente o empuja la tarjeta. |
| **I** | No construir ahora | Sin molde ligero; propuesta en §4. |

---

## 7 · Cómo lo mira Victor

Con el 5173 en marcha (`npx vite --port 5173 --host`, ya arrancado) y el bypass de `.env.local`. **La primera visita al lobby puede abrir la oferta de la guiada: «Ahora no» la cierra.**

**En la PC** la raíz es `http://localhost:5173/` y **en el S25**, en la misma wifi, `http://192.168.12.171:5173/`. A cada raíz se le añade:

| Qué | Lo que se añade a la raíz |
|---|---|
| Franja, un estado (V1-A) | `?noc=lejos&v1=a` · `?noc=manana&v1=a` · `?noc=horas&v1=a` · `?noc=minutos&v1=a` · `?noc=ya&v1=a` · `?noc=dentro&v1=a` · `?noc=cierra&v1=a` · `?noc=despues&v1=a` · `?noc=apagada` |
| Franja, las otras variantes | lo mismo con `&v1=b` o `&v1=c` (p. ej. `?noc=dentro&v1=c`) |
| Pastilla, mesa de 5 | `?pvp=turno-propio&n=5&noc=mesa-noche&v2=a` (y `v2=b`, `v2=c`) |
| Pastilla, mesa de 2 | `?pvp=turno-propio&n=2&noc=mesa-noche&v2=a` (y `v2=b`, `v2=c`) |
| Mesa fuera de la Noche | `?pvp=turno-propio&n=5&noc=mesa-fuera` |
| Victoria con Noche | `?pvp=final-todas&n=2&noc=vic-noche&v3=b` (y `v3=a`) |
| Victoria normal | `?pvp=final-todas&n=2&noc=vic-normal` |
