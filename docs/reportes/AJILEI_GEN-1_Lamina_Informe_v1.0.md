# AJILEI · GEN-1 · Informe de la lámina 1a–1b–1c v1.0

**Fecha:** 18-dic-2026 · **Base:** `main` = `2cca185` · **Ficha:** `AJILEI_GEN-1_Lamina_v1.0.md` · **Estado:** **STOP-L aprobado con ajustes; ajustes hechos (§8), a la espera del sello**, sin commits.

> **Nota de lectura.** Los §0–§7 son el STOP-L tal como se entregó. Las decisiones de Victor y los ajustes posteriores están en el **§8**, que manda sobre lo anterior: hoy las direcciones son las del §8.1, y las variantes `-a`/`-b` ya no existen.
**Tiempo real:** 18:59:08 → 19:49 (unos 50 min de los 120 del tope). El aforo no cortó la sesión.
**Servidor:** `npm run dev -- --host` levantado en 5173 (`Network: http://192.168.12.171:5173/`).

---

## 0 · Resumen

Las diez escenas de `?gen=` funcionan en 5173 con el banco imitado. Ninguna escena llama a Google ni a la base real, salvo la telemetría de La llegada, que viene de LLE-1 (§6.4). El bloque central del lobby queda con **Δ = 0** en las seis celdas, en las dos variantes y con la Noche encendida o apagada.

Varas: **eslint 0 · vitest 3.648/3.648** (3.636 + 12 nuevas) · **testDistSinMoldes 64/64** · **1.8b 185,86 → 187,39 KiB**. El 1.8b sigue en VERDE contra el techo de 200, pero queda **0,99 KiB por encima** de los 186,4 que esperaba la ficha (§5.6). Corrí además **`diagDSK lob`, que salió verde** (aislamiento verde, 11 contextos) contra `vite preview` y el build de la lámina.

Hay tres cosas que Victor tiene que decidir aparte de V1 y V2 (§7):
1. Google en el S25 acostado.
2. El respaldo de V2 a en A′.
3. Qué hacer con el +1 KiB de peso.

---

## 1 · Direcciones (en el orden de la ficha)

| Escena | PC | S25 (Wi-Fi) |
|---|---|---|
| portada-a | http://localhost:5173/?gen=portada-a | http://192.168.12.171:5173/?gen=portada-a |
| portada-b | http://localhost:5173/?gen=portada-b | http://192.168.12.171:5173/?gen=portada-b |
| lobby-a | http://localhost:5173/?gen=lobby-a | http://192.168.12.171:5173/?gen=lobby-a |
| lobby-b | http://localhost:5173/?gen=lobby-b | http://192.168.12.171:5173/?gen=lobby-b |
| enlace | http://localhost:5173/?gen=enlace | http://192.168.12.171:5173/?gen=enlace |
| enlace-tope | http://localhost:5173/?gen=enlace-tope | http://192.168.12.171:5173/?gen=enlace-tope |
| llegada | http://localhost:5173/?gen=llegada | http://192.168.12.171:5173/?gen=llegada |
| aviso-propio | http://localhost:5173/?gen=aviso-propio | http://192.168.12.171:5173/?gen=aviso-propio |
| aviso-cobrada | http://localhost:5173/?gen=aviso-cobrada | http://192.168.12.171:5173/?gen=aviso-cobrada |
| unintento | http://localhost:5173/?gen=unintento | http://192.168.12.171:5173/?gen=unintento |

- **La Noche encendida.** Para ver la fila de V2 a bajo la frase de la Noche, añade `?noc2=semana`; por ejemplo `?noc2=semana&gen=lobby-a`. Sin ese mando la Noche está apagada, como en producción al nacer, y la fila ocupa el sitio de la frase.
- **El lema de V1 solo se ve en el móvil.** La frase «Gratis · Sin descargas · …» vive únicamente en `.pue-cta-movil`, bajo el botón JUGAR. En el PC no aparece en ninguna de las dos variantes, así que V1 se juzga en el S25.

---

## 2 · Lo que se hizo

### 2.1 Producto (se queda, §4 de la ficha)

- **`src/lib/compartir.js`** (nuevo, con 8 pruebas).
  - Recorre `share` → `wa.me` → copiar y devuelve `'share' | 'wa' | 'copiar'`.
  - Si el usuario cancela el `share` (`AbortError`), cuenta como `'share'` y no cae a la siguiente vía.
- **`src/lib/origen.js`.**
  - Nuevos `FORMATO_INV` y `codigoInv()`.
  - `datos.inv` se guarda siempre, aunque haya un primer toque vigente; `origen` y `llegada` no se tocan.
  - Lo que no case con el formato se descarta.
  - 4 pruebas nuevas en `origen.test.js`.
- **Un intento por visita (D-7).**
  - `SalaOpciones` llama a `onIntentado?.()` tras `yaIntentado.current = true`.
  - En `App.jsx`, `apagarIntento` lo conecta con `setIntentarInvitacion(false)`.
- **El botón de Google** (`FormularioPuerta.jsx`).
  - Clase propia `puerta-google`, colocada después de «Enviar código» (por `diagPUE` 1.4f), con la «G» en SVG en línea y el separador «o».
  - `useAuth.entrarConGoogle()`: con el bypass devuelve `pronto` y no sale; sin bypass llama a `signInWithOAuth` con `redirectTo` igual al origen.
  - El CSS va en `entrada.css`.
- **La hoja «Tu enlace»** (`components/Invitar.jsx`).
  - Vive en el trozo nuevo `gen` de `trozos.js`, con `textos.gen.es.js` y `invitar.css`.
  - `invitarApi.js` aporta `miEnlace`, `misInvitaciones`, `miLlegada` y `apiInvitar`; con el bypass usa el banco imitado y si no, Supabase.
- **La llegada.**
  - `confirmaRegalo(saldo, premioInvitado)`.
  - El segundo aviso `lob.llegada.invitado` va de 2.500 a 3.500 con `{invitador}`.
  - La cifra fija a 0 del marco también cuenta el premio. Era la tercera llamada a `confirmaRegalo`; sin ella, la barra enseñaba 3.500 antes del toque.
- **Textos.**
  - `por.*` en `textos.es.js`; `por.` entra en `PREFIJOS` de `textos.test.js`.
  - `lob.invitar.*` e `inv.*` en `textos.gen.es.js`. `lob.invitar.*` empezó en la entrada; lo moví al trozo porque solo lo pinta el trozo (INV-84).
  - `lob.llegada.invitado` en `textos.lle.es.js`.
  - `BarraSuperior` pasa `params` al aviso.
- **`BarraSuperior.jsx`.** Nueva prop `antesDeAjustes`, que solo pasa el lobby: lo que se pinta delante del ⚙.
- **Banco imitado.**
  - RPC `mi_enlace_invitacion`, `mis_invitaciones` (con hitos 1·5·10·20) y `mi_llegada`.
  - Mandos `fijarInvitaciones`, `fijarLlegada` y `fijarInvitacionRecibida`.
  - `invitacion` (la de la guiada) pasa a parámetro de `crearBanco`.

### 2.2 Lámina (el mando `?gen=`)

- **`src/dev/genDev.js`.** `escenaGen()` lleva la doble puerta `DEV && VITE_AUTH_BYPASS`.
- **Quién lee `escenaGen`:**
  - `useAuth`, para abrir la Portada desde el bypass;
  - `Portada`, para el lema b y Google;
  - `Lobby`, para las variantes, la hoja, el aviso y apagar la oferta de la guiada mientras haya mando, como hace `?lle=`;
  - `llegadaDev`, `billeteraFalsa` y `salasFixtures`, este con `simulacionUnintento`, que cuenta en `window.__genUnirse` y escribe en la consola `[gen] unirse_sala ×n`.
- **Lo que la ficha manda retirar en la tanda:** la variante no elegida de V1 y de V2, y `?gen=` si no alimenta `diagDSK gen`.

### 2.3 Ajustes que salieron de medir (dentro de la lámina)

| Hallazgo | Arreglo |
|---|---|
| V2 b en 390 y 360: el bloque central bajaba 1,15 y 2,75 px (el `min-height: 44px` del acceso alargaba la barra) | Alto del acceso = `--ico-caja`, el mismo que el ⚙, y suelo de 44 en `::after` → Δ = 0 |
| V2 a en 1024×768 (A′): la fila pisaba la barra de abajo (−21,2 px) y el toque iba a `.lob-nav` | En A′ la fila se oculta y aparece el acceso de la cabecera como respaldo (§7.2) |
| El respaldo oculto le quitaba el `margin-left: auto` al ⚙ (1526 → 847 en 1920) | El `+ .lob-ajustes` solo aplica al acceso visible |
| Portada, O1: con Google el paso 1 mide más que la reserva del paso 2 (356,22 / 339,06 / 360,39 frente a 318 / 300) | `.entrada-cuerpo.con-google`: 357 (> 680), 340 (≤ 680) y 361 (≤ 340) |
| S25 acostado, Portada: +14 px de desplazamiento | Bloque de Google ceñido en `landscape ≤ 540` (márgenes 8, alto 44) → sin desplazamiento |
| S25 acostado, hoja: escalera 32 px por debajo y desplazamiento interno | Dos columnas en `landscape ≤ 520` → cabe entera |
| «Copiar enlace» descentrado por la caja de «Enlace copiado» (O1) | Rejilla `1fr auto 1fr`: el botón queda en el eje y el aviso vive a la derecha |
| La «o» con `--text-faint` (α 0,25) caería bajo 4,5 en `diagPUE contraste` | `--text-muted` (α 0,55); los filetes siguen en α 0,16 |

---

## 3 · Lo que no se hizo, y por qué

- **La regla gemela de `.portada-lienzo` (§3.4) NO se puso.**
  - La ficha la pide basándose en mi Fase 0, que se equivocó: `portada.css:912` no es la escena del portátil. Es `@media (orientation: landscape) and (max-height: 540px)`, o sea, **el teléfono acostado**.
  - La regla gemela escondería «Entrar con Google» en el S25 acostado.
  - En su lugar, Google queda visible y ceñido, y la Portada no desplaza (medido, §5.2).
  - Si Victor prefiere esconderlo, es una línea: `.portada-lienzo .puerta-o, .portada-lienzo .puerta-google { display: none; }` dentro de esa media. Decide él (§7.1).
- **La exención de `diagPUE contraste` NO se tradujo (§3.4, §4).**
  - Hoy, en preview (4173) y sin mando, la Portada sigue pintando `entrada-proximamente`. Si quitara su exención ahora, `diagPUE contraste` daría **rojo**.
  - Además, los elementos nuevos no necesitan exención:
    - la «o»: `rgba(245,237,216,0.55)` sobre la tarjeta da unos 5,2:1, **calculado y no medido por `diagPUE`**;
    - Google: `#E3E3E3` sobre `#131314`.
  - La traducción va en la tanda, el día que Google salga sin mando: retirar `entrada-proximamente` de `PUE_DECISIONES` si ya no se pinta. **`scripts/` queda sin tocar.**
- **El aviso del clic de Google** sale en la línea de avisos de la tarjeta (`FormularioPuerta`, rol `status`), no en un toast flotante: la Portada no tiene toast.

---

## 4 · Fuera de alcance (anotado, no arreglado)

1. **La telemetría de La llegada sale al host real con el bypass.**
   - `medirLlegada` (`src/lib/llegadaMedir.js:25`) usa siempre `supabase`, y por eso `registrar_evento` va a `cbbnddlapolelbdsprjm.supabase.co` y vuelve **401**.
   - Ocurre igual con `?lle=llegada` (2 peticiones por toque en los dos mandos), así que es de LLE-1, no de GEN-1.
   - Es el único `cap.red` ≠ 0 de la lámina.
2. **V2 b en el teléfono: el nombre cede entero.** Con «Invitar» en la cabecera, en 412, 390 y 360 la caja del perfil se queda en el avatar:
   - 412: 14–131 → 14–41;
   - 390: 14–123 → 14–38;
   - 360: 13–114 → 13–33.

   La píldora y la constancia se corren hacia la izquierda; el ⚙ no se mueve. Es un coste de V2 b, no un fallo.
3. **El acostado de la Portada sigue sin reserva** (`portada.css`: `min-height: 0`). El salto entre los pasos 1 y 2 en esa celda ya existía antes de GEN-1; con Google crece, porque el paso 1 pasa de 222,89 a 295,38.
4. El aviso «Racha nueva: día 1 de 3» aparece en todas las escenas del lobby con el bypass. Es del banco, no de GEN-1.

---

## 5 · Medidas (§5 de la ficha)

**Cómo se midió.** Sondas `playwright-core` + Edge del sistema contra 5173, guardadas en el scratchpad y no en el repo. Celdas: 1920×1080 (dpr 1), 1024×768 (dpr 1), S25 vertical 412×915 y acostado 915×412 (dpr 2,625, táctil), 390×844 (dpr 3) y 360×640 (dpr 2).
- Capturas en `C:\Users\victo\AppData\Local\Temp\claude\s\796879501005\scratchpad\gen\capturas\`.
- Datos en `C:\Users\victo\AppData\Local\Temp\claude\s\796879501005\scratchpad\gen\medidas_lobby.json` y `C:\Users\victo\AppData\Local\Temp\claude\s\796879501005\scratchpad\gen\medidas.json`.

### 5.1 El bloque central del lobby: Δ = 0

La referencia es la misma celda sin mando, comparada con `lobby-a`, `lobby-b`, `aviso-propio` y `aviso-cobrada`. Se midió dos veces: con la Noche apagada y con `noc2=semana`. Elementos: `.lob-marca`, `.lob-iso`, `.lob-cta-ia`, `.lob-cta-jugadores`, `.noc-franja` y `.lob-nav`.

- **Δ `top` y Δ alto = 0,00** en marca, los dos CTA, la franja y la barra de abajo, en las 6 celdas × 4 escenas × 2 estados de la Noche.
- **`.lob-iso`** varía entre ±0,01 y ±0,05 px. Es ruido: entre tres cargas sin mando de la misma celda baila lo mismo (1920: 372,361–372,386 de `top`) y la variante cae dentro de esa franja.
- El alto de la barra (`.lob-top`) es el mismo con y sin V2 b: 64,19 · 44,06 · 41,70 · 38,50.

### 5.2 Portada (portada-a = portada-b salvo el lema)

| Celda | Cuerpo (reserva) | Enviar | Google (an × al) | Desplaza | Clic |
|---|---|---|---|---|---|
| 1920×1080 | 357 (357) | 418,41 × 49 | 418,41 × 48 | 0 | aviso «Google llega…», red 0, cuerpo 357 → 357 |
| 1024×768 | 357 (357) | 315,03 × 46 | 315,03 × 48 | 0 | igual |
| 412×915 (tras JUGAR) | 340 (340) | 366 × 46 | 366 × 48 | 0 | igual |
| 915×412 | 295,38 (0) | 378 × 46 | 378 × 44 | 0 | igual |
| 390×844 | 340 (340) | 344 × 46 | 344 × 48 | 0 | igual |
| 360×640 | 340 (340) | 314 × 46 | 314 × 48 | 0 | igual |
| 320×568 (extra) | 361 (361) | 274 × 46 | 274 × 48 | 0 | igual |

- **Colores computados.**
  - Google: texto `rgb(227, 227, 227)`, fondo `rgb(19, 19, 20)`, filete `rgb(142, 145, 143)`.
  - «o»: `rgba(245, 237, 216, 0.55)`, con filetes `rgba(245, 237, 216, 0.16)`.
  - Enviar: texto `rgb(26, 26, 14)` sobre el degradado de oro de siempre.
- **Zona táctil de Google:** 48 de alto, y 44 en el acostado, a todo el ancho.
- **Lema en el móvil:** a = «Gratis · Sin descargas · Solo tu correo»; b = «Gratis · Sin descargas · Tu correo o tu Google». En el escritorio no hay lema.
- **`cap.red` en el clic = 0** en las 14 cargas.

### 5.3 V2 a: la fila (`?gen=lobby-a`)

| Celda | Fila (alto) | Zona `::after` | Hasta la barra de abajo (sin / con Noche) | Franja → fila |
|---|---|---|---|---|
| 1920×1080 | 22,50 | 335 × 44 | 115,97 / 93,47 | 14,39 |
| 1024×768 | oculta (A′) | — | respaldo en la cabecera, 118 × 52,19 | — |
| 412×915 | 15,44 | 235 × 44 | 163,58 / 148,14 | 9,88 |
| 915×412 | 15,44 | 235 × 44 | 55,42 / 39,98 | 9,88 |
| 390×844 | 14,63 | 223 × 44 | 142,02 / 127,39 | 9,36 |
| 360×640 | 13,75 | 211 × 44 | 106,86 / 93,11 | 8,63 |

- **Color computado:** `rgba(232, 184, 75, 0.92)` sobre fondo transparente. Es la misma tinta que la frase de la Noche.
- **Quién recibe el toque** en el centro de la fila: la fila, en todas las celdas y con la Noche encendida.

### 5.4 V2 b: el acceso de la cabecera (`?gen=lobby-b`)

- **Color:** `rgb(232, 184, 75)`, filete `rgba(232, 184, 75, 0.45)`, fondo transparente.
- **Alto y zona táctil:**
  - 52,19 en 1920 y 1024 (zona 50,19);
  - 35,84 en 412 y 915 (zona 44);
  - 33,92 en 390 (zona 44);
  - 31,31 en 360 (zona 44).
- **El toque** en el centro lo recibe el acceso.
- Lo que cede el nombre en el teléfono está en §4.2.

### 5.5 La hoja (`enlace` / `enlace-tope`)

| Celda | Hoja (al × an) | Arriba / abajo | Desplaza | Escalera |
|---|---|---|---|---|
| 1920×1080 | 591,61 × 552 | 244,2 / 835,8 | no | entera, 4 columnas |
| 1024×768 | 591,61 × 552 | 88,2 / 679,8 | no | entera |
| 412×915 | 425,56 × 379,03 | 244,72 / 670,28 | no | entera |
| 915×412 | 271,94 × 720 (dos columnas) | 70,03 / 341,97 | no | entera |
| 390×844 | 407,30 × 358,80 | 218,35 / 625,65 | no | entera |
| **360×640** | **384,56 × 331,19** | **127,72 / 512,28** | **no** | **entera, sin plegar** |

- **Colores computados.**
  - «Invitar por WhatsApp»: texto `rgb(26, 26, 14)` sobre el degradado de oro del principal. El `background-color` computado es transparente porque el oro es `background-image`.
  - «Copiar enlace»: `rgb(232, 184, 75)`.
  - Hito cumplido: `rgba(232, 184, 75, 0.85)` sobre `rgba(232, 184, 75, 0.08)`.
  - Hito pendiente: `rgba(245, 237, 216, 0.65)`.
  - Barra: `rgb(232, 184, 75)`, de 6 px.
- **Zonas táctiles.**
  - «Invitar por WhatsApp»: 66 (1920 y 1024), 45,31 (412) y 44 en el resto.
  - «Copiar enlace»: 44.
- **Contenido.**
  - `enlace`: «3 de 20 amigos», 1 hito en oro y la regla de D-2 en gris.
  - `enlace-tope`: «20 de 20 amigos», los 4 hitos en oro, la barra llena y `inv.tope` en oro.
- **«Copiar enlace».**
  - Centrado en el eje de la hoja en 360, 412 y 1920; en el acostado, centrado en su columna.
  - El portapapeles recibe `https://ajilei.io/?inv=K7Q2M9`.
  - «Enlace copiado» queda dentro de la hoja y la fila no cambia de alto (44 → 44).
- **Mia y el aviso de racha** quedan con `visibility: hidden` mientras la hoja está abierta.

### 5.6 La llegada (`?gen=llegada`)

Tras el toque se tomaron 25 muestras cada 0,35 s, durante 8,4 s.

- **El saldo de la barra:** 0 → 2.500 (≈ 2,1–2,8 s) → 3.500 (≈ 4,9–5,6 s), en las 6 celdas.
- **«+1.000 HC de Carmen»** aparece con el segundo tramo, en la captura del S25 a 4,9 s.
- **Botones** (`lle-grande`, «Aprende en dos minutos», «Ir al lobby») y bloque central: **0 muestras distintas de la primera** en las 6 celdas. O1 se cumple.

### 5.7 Un intento (`?gen=unintento`)

| Paso | `unirse_sala` | Campo |
|---|---|---|
| Carga («No te alcanza para sentarte a esa mesa.») | 1 | AJ-TEST |
| «+» → tienda | 1 | — |
| «Volver» → sala | **1** | **AJ-TEST**, escrito |

Igual en las 6 celdas. Consola: `[gen] unirse_sala ×1 {p_codigo: AJ-TEST, p_sala: null}`.

### 5.8 Avisos (`aviso-propio` / `aviso-cobrada`)

- **Color:** texto `rgb(245, 237, 216)` sobre `rgb(12, 29, 19)`, visibles.
- **«Ese enlace es el tuyo»:** una línea en todas las celdas.
- **«Esta cuenta ya cobró su bienvenida: la invitación no suma»:** dos líneas en 412, 390 y 360 (altos 49,44 · 46,91 · 43,44) y una en el resto. No pisa la barra de abajo: en 412 termina en 824,38 y la barra empieza en 832,33.
- **Duración:** 4 s. La caja se reserva con `visibility` (O1).

### 5.9 Varas

| Vara | Resultado |
|---|---|
| `npx eslint .` | **0** |
| `npx vitest run` | **140 archivos · 3.648/3.648** (3.636 + 8 de `compartir` + 4 de `origen`) |
| `testDistSinMoldes` | **64/64** |
| Huellas del molde en `dist/` (`K7Q2M9`, `gen-unintento`, `[gen] unirse_sala`, `Maximilianoruiz`, `Carmen`, `enlace-tope`, `aviso-cobrada`, `googlePronto`) | ninguna («lobby-a» solo casa con `lobby-activa`) |
| `1.8b` antes (`main` compilado en un worktree aparte) | **185,86 KiB** (JS 156,97 · CSS 21,98) |
| `1.8b` después (`npm run build`) | **187,39 KiB** (JS 158,28 · CSS 22,20) · VERDE contra el techo de 200 · **por encima de los ≤ 186,4 esperados** |
| `diagDSK lob --servidor=externo` (preview 4173) | **verde**, aislamiento verde |

Desglose del +1,53 KiB en la entrada. El marginal se calculó con gzip quitando el trozo del bundle real:
- la «G» de Google en SVG: 0,28;
- los textos `por.*`: 0,06;
- `signInWithOAuth`: 0,01;
- el CSS de Google y la reserva: 0,22;
- el resto, ≈ 0,96, repartido entre el cableado del lobby (estado, carga del trozo, aviso), el segundo aviso de La llegada en `App`, `origen.js` y el manejador del botón.

Casi todo es producto que se queda; lo único de lámina es la lectura de `escenaGen`.

Peso del trozo `gen` (fuera del camino crítico): `Invitar-*.js` + `Invitar-*.css`.

---

## 6 · Archivos (sin commit)

**Modificados:**
- `src/App.jsx`
- `src/components/BarraSuperior.jsx`
- `src/components/FormularioPuerta.jsx`
- `src/config/textos.es.js`
- `src/config/textos.lle.es.js`
- `src/config/textos.test.js`
- `src/dev/bancoImitado.js`
- `src/dev/billeteraFalsa.js`
- `src/dev/llegadaDev.js`
- `src/dev/salasFixtures.js`
- `src/hooks/useAuth.js`
- `src/lib/llegada.js`
- `src/lib/origen.js`
- `src/lib/origen.test.js`
- `src/lib/trozos.js`
- `src/screens/Lobby.jsx`
- `src/screens/Portada.jsx`
- `src/screens/SalaOpciones.jsx`
- `src/styles/entrada.css`

**Nuevos:**
- `src/components/Invitar.jsx`
- `src/config/textos.gen.es.js`
- `src/dev/genDev.js`
- `src/lib/compartir.js`
- `src/lib/compartir.test.js`
- `src/lib/invitarApi.js`
- `src/styles/invitar.css`
- este informe

**Sin tocar:** `supabase/`, `scripts/`, los siete protegidos, `GameTable.jsx`, Rankings y la victoria. `dist/` es el build de la lámina, sin moldes.

---

## 7 · Para Victor

1. **V1 (el lema) y V2 (dónde vive la llamada).** Elige.
2. **Google en el S25 acostado.** Hoy está visible y ceñido, sin desplazamiento. La alternativa es la regla gemela de la ficha, que lo esconde (§3).
3. **V2 a en A′ (1024×768, 1366×768).** La fila no cabe bajo la frase sin mover el bloque. Propuesta: el acceso de la cabecera como respaldo solo en esa celda, que es lo que hay ahora. La otra salida es que en A′ no haya llamada.
4. **1.8b: 187,39 frente a los 186,4 esperados.** ¿Se acepta el +1 KiB, que es producto? Si hay que bajar, se puede:
   - servir la «G» como recurso, aunque cuenta igual si se pinta en la primera pantalla;
   - o sacar el cableado del lobby al trozo.

   Lo decide el rector para la tanda.
5. **La telemetría de La llegada con el bypass** (§4.1) es una ficha aparte, si se quiere.

---

## 8 · Ajustes del STOP-L (18-dic, 20:05 → 20:50, unos 45 min)

**Decisiones de Victor**
- Se queda **V1-b**: el lema «Gratis · Sin descargas · Tu correo o tu Google».
- Se queda **V2-a**: la fila bajo la frase de la Noche. En A′ (1024×768) la llamada pasa a la cabecera.
- Se retiran V2-b y el lema a.
- Google sigue visible en el S25 acostado.
- Se acepta el 1.8b en 187,4.
- La telemetría de La llegada en simulado queda fuera; va al taller del arnés.
- **No hay escalera de cosméticos por ahora.**
- Escena nueva: `aviso-amigo`.

### 8.1 Direcciones (nueve)

| Escena | PC | S25 (Wi-Fi) |
|---|---|---|
| portada | http://localhost:5173/?gen=portada | http://192.168.12.171:5173/?gen=portada |
| lobby | http://localhost:5173/?gen=lobby | http://192.168.12.171:5173/?gen=lobby |
| enlace | http://localhost:5173/?gen=enlace | http://192.168.12.171:5173/?gen=enlace |
| enlace-tope | http://localhost:5173/?gen=enlace-tope | http://192.168.12.171:5173/?gen=enlace-tope |
| llegada | http://localhost:5173/?gen=llegada | http://192.168.12.171:5173/?gen=llegada |
| aviso-propio | http://localhost:5173/?gen=aviso-propio | http://192.168.12.171:5173/?gen=aviso-propio |
| aviso-cobrada | http://localhost:5173/?gen=aviso-cobrada | http://192.168.12.171:5173/?gen=aviso-cobrada |
| **aviso-amigo** | http://localhost:5173/?gen=aviso-amigo | http://192.168.12.171:5173/?gen=aviso-amigo |
| unintento | http://localhost:5173/?gen=unintento | http://192.168.12.171:5173/?gen=unintento |

Con la Noche encendida, añade `noc2=semana&` delante; por ejemplo `?noc2=semana&gen=aviso-amigo`.

### 8.2 Qué cambió

**(1) V1-b y V2-a sellados**
- `textos.es.js`: `por.lema.a` y `por.lema.b` pasan a ser una sola clave, `por.lema`. En la Portada, la vacuna `gen?.portada ? t('por.lema') : <literal de hoy>` sigue igual. Tocar el literal es cosa de la tanda.
- `genDev.js`: `portada-a/b` y `lobby-a/b` pasan a ser `portada` y `lobby`, y se quita el campo `aviso`.
- **La fila (`.gen-fila`)** se pinta en la ranura bajo la frase de la Noche.
- **El acceso de la cabecera (`.gen-cab`)** existe solo como respaldo de A′: `display: none` fuera de la media A′, `inline-flex` dentro de ella, y allí la fila pasa a `none`.
- Ya no está la clase `--respaldo` ni la prop `respaldo`.

**(2) Sin escalera**
- `Invitar.jsx`: se quitan el `<ol class="gen-escalera">` y el import de `HITOS_INV`.
- `textos.gen.es.js`: se quitan `inv.hito.1/5/10/20`, `inv.amigo`, `inv.amigos` e `inv.nocompra`.
- `invitarApi.js`: se quita `HITOS_INV`.
- `bancoImitado.js`: se quita `HITOS_GEN`; `mis_invitaciones` devuelve `{n, tope}`.
- `invitar.css`: se quita la CSS de la escalera, y en la rejilla del acostado `.gen-regla` ocupa las filas 3–4.
- **La hoja queda así:** el enlace, «Compartir» y «Copiar enlace», el progreso «n de 20 amigos» con su barra, y la regla `inv.regla`: «Tu amigo cobra 1.000 HC al registrarse. Tú cobras 1.000 HC cuando juegue su primera mano. Hasta 20 amigos.».
- `enlace-tope` sigue en 20 de 20, con `inv.tope`.

**(3) `?gen=aviso-amigo`. Usé el aviso de saldo de ECO-1 1c (`AvisoSaldo`, `.avs`), no el toast:** admite texto, porque pinta `t(clave, params)` con `{hc}` y cuenta en la píldora de `desde` a `hasta`.
- **Clave nueva:** `inv.aviso.amigo` = «+{hc} HC · {amigo} ya jugó su primera mano».
- **El molde es la recogida de la mesa de ECO-1c** (`tomarSaldo` + `encolarAvisoSaldo` en el mismo tick):
  - `AvisoInvitacion` llama a `cobrarInvitaciones()` al entrar al lobby;
  - `avisosDeCobro({cobros, saldo})` (puro, en `invitarApi.js`) arma la fila de avisos, encadenando `desde`/`hasta` hasta el saldo final;
  - `App.cobroInvitacion` (prop `onCobroInvitacion` del `Lobby`) toma el saldo y encola los avisos.
- **La RPC imitada `cobrar_invitaciones`** (`bancoImitado.js`):
  - por cada cobro pendiente, aplica en el libro `premio_invitacion` con referencia `inv:<amigo>`, y suma `n` con el tope de 20;
  - después vacía la lista y devuelve `{cobros, saldo}`.
- **Para la tanda:** el **tipo `premio_invitacion` es provisional**, y la RPC real (nombre, idempotencia, quién la llama) es del servidor.
- **Arreglo durante la medida:** en la primera corrida no salía el aviso.
  - **La causa:** la guarda `vivo` del efecto. Con el doble montaje de StrictMode, la primera pasada cobraba y, como ya estaba desmontada, tiraba el resultado; la segunda encontraba la lista vacía.
  - **El arreglo:** el cobro ya no pasa por la guarda. Quien lo recibe es `App`, que sigue montado, y el abono ya está en el libro. Sin él, en producción también se perdía el aviso si se salía del lobby a tiempo.
- `invitarApi.test.js` (nuevo, 2 pruebas): con dos amigos da 5.000→6.000→7.000 encadenados; sin cobros da `[]`.

### 8.3 Medidas

Sonda Playwright con Edge, 6 celdas (1920×1080, 1024×768, S25 vertical y acostado, 390×844, 360×640), con la Noche apagada y encendida, en 5173. Las capturas están en el scratchpad (`gen\capturas2\`).

**Portada (`?gen=portada`):** el lema sale en las 6 celdas como «Gratis · Sin descargas · Tu correo o tu Google», y Google está presente en todas, también en el S25 acostado.

**Lobby (`?gen=lobby`)**
- La fila se ve (`flex`) y el acceso de la cabecera no (`none`) en 5 celdas. En 1024×768 es al revés: fila `none`, cabecera `flex`.
- El bloque central da **Δ = 0** contra el lobby sin mando, con la Noche apagada y encendida.

**Hoja (`enlace` / `enlace-tope`)**
- Cabe sin desplazamiento en las 6 celdas; en 360×640 mide 290,6 de alto (de 174,7 a 465,3).
- Progreso «3 de 20 amigos» con la barra al 15 %.
- La regla ocupa 2 líneas, en `rgba(245,237,216,0.65)`.
- El tope da «20 de 20 amigos», la barra al 100 % e `inv.tope` en `rgb(232,184,75)`.

**`aviso-amigo`.** La serie de la píldora se tomó con un observador `requestAnimationFrame` puesto antes de cargar. «Nada se mueve» compara cajas de maquetación (offset acumulado, ciego al `transform`) de 13 piezas en cada muestra con el aviso vivo, contra el estado final y contra el lobby sin mando y con `?gen=lobby`. Las piezas: perfil, píldora, ficha, ⚙, `gen-cab`, top, marca, isotipo, los dos CTA, franja, fila y nav.

| Celda | Píldora | Aviso | `.avs` (px) | ¿Se mueve algo? |
|---|---|---|---|---|
| 1920×1080 | 5.000 → 6.000 | «+1.000 HC · Carmen ya jugó su primera mano», 1 línea | fixed · 430–807 × 86–122 | nada (Noche apagada); ver nota |
| 1024×768 | 5.000 → 6.000 | ídem, 2 líneas | fixed · 122–474 × 87–141 | nada |
| S25 vertical | 5.000 → 6.000 | ídem, 1 línea | fixed · 47–361 × 63–92 | nada |
| S25 acostado | 5.000 → 6.000 | ídem, 1 línea | fixed · 66–380 × 63–92 | nada |
| 390×844 | 5.000 → 6.000 | ídem, 1 línea | fixed · 37–350 × 60–89 | nada |
| **360×640** | **5.000 → 6.000** | **ídem, 1 línea** | **fixed · 22–335 × 57–86, dentro del ancho** | **nada** |

- **En todas las celdas:** texto `rgb(245,237,216)`, fondo `rgba(9,23,14,0.95)` y borde dorado `rgba(232,184,75,0.75)`. El aviso sale **una sola vez**.
- **Comparación con el lobby:** contra el lobby sin mando y contra `?gen=lobby`, **Δ = 0 en las 6 celdas, con la Noche apagada y encendida.**
- **El libro imitado** después de la escena: `n` 3 → 4, cobros pendientes vacíos y saldo 6.000.
- **Nota de 1920 con la Noche encendida.** En esa sola corrida (1 de 12), la franja de la Noche llegó tarde, mientras el aviso seguía vivo, y bajó la fila 23 px. Es la llegada asíncrona de la franja (NOC-2), no el aviso: en las otras 11 corridas no se movió nada, y el estado final es idéntico al del lobby sin aviso. Queda anotado.
- **El `.lob-iso` que bailaba 0,5–1,7 px** en la primera sonda: con cajas de maquetación da Δ 0. No tiene `transform` ni animaciones al final, así que era la caja visual durante la entrada, no un movimiento.
- **`red` fuera de localhost: 0.**

### 8.4 Varas

**eslint 0 · vitest 3.650/3.650** (141 archivos; +2 de `invitarApi.test.js`) · **1.8b 187,4 KiB, VERDE** (JS 158,3, CSS 22,2; igual que en el STOP-L) · **testDistSinMoldes 64/64**.

En `dist/`, «Carmen» solo aparece en `Corona` como nombre de avatar de TIE-1b, de antes; ninguna escena de la lámina viaja en el build. El trozo `Invitar` lleva el nombre de la RPC `cobrar_invitaciones`: es producto, la llamada que la tanda tiene que respaldar en el servidor.

### 8.5 Archivos (sin commit)

A la lista del §6 se suma **`src/lib/invitarApi.test.js`** (nuevo). Los ajustes tocaron:
- `App.jsx`
- `BarraSuperior.jsx` (solo el comentario)
- `textos.es.js`
- `bancoImitado.js`
- `genDev.js`
- `Lobby.jsx`
- `Portada.jsx`
- `Invitar.jsx`
- `textos.gen.es.js`
- `invitarApi.js`
- `invitar.css`

Siguen sin tocarse `supabase/`, `scripts/`, los protegidos y `GameTable.jsx`. El servidor de 5173 sigue levantado con `--host`.

### 8.6 Pendiente

Pasa al §9.

---

## 9 · Segundo ajuste antes del sello (18-dic, 20:55 → 21:15, unos 20 min)

**El pedido de Victor**
- **(a) El aviso de los amigos va agrupado.**
  - `aviso-amigo` se queda con uno.
  - Nueva escena `aviso-amigos` con ocho: «+8.000 HC · 8 amigos ya jugaron su primera mano», y el saldo sube 8.000 de una vez.
  - Un solo aviso por entrada al lobby, nunca uno por amigo.
- **(b) La línea «Ya juegan: …» en la hoja**, bajo el progreso, con los últimos 5 nombres (claves `inv.yajuegan.*`).
  - La lista la da el banco imitado.
  - Se mide en 360×640, sin desplazar.

### 9.1 Qué cambió

**(a) Aviso agrupado**
- **`invitarApi.js`:** `avisosDeCobro` (fila, uno por amigo) pasa a ser **`avisoDeCobro`**, que devuelve **un objeto o `null`**:
  - con un amigo: `inv.aviso.amigo` y `{amigo}`;
  - con varios: `inv.aviso.amigos` y `{n}`;
  - `monto` es el total, `desde` el saldo de antes y `hasta` el nuevo.
- **`Invitar.jsx` y `App.jsx`:** `onCobro({ saldo, aviso })` encola un solo aviso.
- **`textos.gen.es.js`:** nueva `inv.aviso.amigos` = «+{hc} HC · {n} amigos ya jugaron su primera mano».

**(b) «Ya juegan»**
- **Claves nuevas** en `textos.gen.es.js`:
  - `inv.yajuegan.uno`: «Ya juega: {nombres}»;
  - `inv.yajuegan.varios`: «Ya juegan: {nombres}»;
  - `inv.yajuegan.mas`: «Ya juegan: {nombres}…», cuando hay más amigos que nombres;
  - `inv.yajuegan.sep`: «, ».
- **`invitarApi.js`:** `lineaYaJuegan(ultimos, n)`, pura, con `YA_JUEGAN = 5`.
- **La forma de `mis_invitaciones`** pasa a `{ n, tope, ultimos }`: los 5 más recientes primero. Es un contrato nuevo para la RPC de la tanda.
- **`bancoImitado.js`:**
  - `gen.amigos`, del más reciente al más viejo;
  - `cobrar_invitaciones` pone delante a cada amigo cobrado;
  - mando nuevo `fijarAmigosInvitacion`; el getter `gen` copia la lista.
- **`Invitar.jsx`:**
  - la línea va **dentro** de `.gen-progreso`, así la rejilla del acostado no cambia;
  - la caja existe siempre (O1): sin amigos, `visibility: hidden`;
  - **la hoja relee `mis_invitaciones` al abrirse**. Antes leía una sola vez al montarse y, tras el cobro de la entrada, habría enseñado el 3 de 20 de antes.
- **`invitar.css`:** `.gen-yajuegan` va en una línea (`nowrap`) y se corta con `text-overflow: ellipsis` si los nombres no caben. `.gen-progreso { min-width: 0 }` impide que el `nowrap` ensanche la columna del acostado.
- **`genDev.js`:**
  - 20 nombres de reparto: el cuarto, «Andreinagonzalez», es largo a propósito, para el peor caso de `enlace-tope`;
  - `aviso-amigo` parte de Luis, Ana y Pedro y suma a Carmen;
  - `aviso-amigos` parte de los mismos tres y suma ocho.
- **`invitarApi.test.js`** pasa de 2 a 5 pruebas: uno, ocho y ninguno; «Ya juegan» con 1, 3, 7 nombres y sin nombres.

**Direcciones nuevas:** http://localhost:5173/?gen=aviso-amigos · http://192.168.12.171:5173/?gen=aviso-amigos. Son diez escenas en total.

### 9.2 Medidas

Sonda Playwright con Edge, en las 6 celdas y con la Noche apagada. La comparación es contra `?gen=lobby` y usa cajas de maquetación. Capturas en el scratchpad (`gen\capturas3\`). Peticiones fuera de localhost: **0**.

**(a) Avisos.** Un observador `requestAnimationFrame` cuenta los `.avs` desde el primer pintado.

| Celda | `aviso-amigo` | `aviso-amigos` |
|---|---|---|
| todas | 5.000 → 6.000 · un aviso «+1.000 HC · Carmen ya jugó su primera mano» · máximo 1 aviso a la vez · **nada se mueve**, Δ 0 contra el lobby | 5.000 → 13.000 en **una** cuenta · **un** aviso «+8.000 HC · 8 amigos ya jugaron su primera mano» · máximo 1 a la vez |

- **En 360×640** el aviso de los ocho ocupa 2 líneas y sigue flotando. Debajo de la cabecera no se mueve nada: marca, isotipo, los dos botones, la fila y la navegación quedan con Δ 0 en las 6 celdas.
- **Lo único que se mueve, y no es el aviso.** Con ocho, la cifra gana un dígito (13.000) y la píldora se ensancha: +7 a +11 px según la celda. La fila de la cabecera se reacomoda en horizontal: en el teléfono el nombre del perfil se estrecha 7 px, y en el PC y el S25 acostado la ficha de la Noche se corre 8–10 px. El alto no cambia.
  - **Es de antes.** La píldora solo reserva cuatro dígitos mientras el saldo no ha llegado (`lobby.css`, ECO-1b `data-saldo-vacio`); con la cifra puesta, mide lo que mide el número. Pasa igual en cualquier cobro que cruce 10.000, por ejemplo en la recogida de la mesa.
  - **No lo arreglé** (§9.4).

**(b) La hoja con «Ya juegan»**

| Celda | Alto de la hoja | ¿Cabe? | `enlace` (3 de 20) | `enlace-tope` (20 de 20) | Tras el cobro de ocho (11 de 20) |
|---|---|---|---|---|---|
| 1920×1080 | 471,7 | sí, sin desplazar | «Ya juegan: Carmen, Luis, Ana» | «… Andreinagonzalez, Josefina…», cortada con «…» | «Ya juegan: Wilmer, Oriana, Gustavo, Daniela, Kervin…» |
| 1024×768 | 471,7 | sí | ídem | cortada | ídem |
| S25 vertical | 340,7 | sí | ídem | cortada | ídem |
| S25 acostado | 260,5 | sí | ídem | cortada | ídem |
| 390×844 | 326,5 | sí | ídem | cortada | ídem |
| **360×640** | **309,3** (de 165,4 a 474,6; antes 290,6, +18,7) | **sí: ni la hoja ni la página desplazan** | ídem | **cortada en «Josefi…»** | ídem |

- **La línea, en todas las celdas:** una línea, en `rgba(245,237,216,0.65)` (el tono de la regla), entre la barra y la regla, sin solaparse con ellas.
- **El lobby bajo la hoja abierta:** Δ 0 contra `?gen=lobby` en las 6 celdas.

### 9.3 Varas

**eslint 0 · vitest 3.653/3.653** (141 archivos; +3).

No volví a medir 1.8b ni a correr `testDistSinMoldes`: todo lo de este ajuste viaja en el trozo `gen` o en las escenas de desarrollo, salvo dos líneas de `App.jsx`. Si Victor lo quiere antes del sello, se corre.

### 9.4 Fuera de alcance (anotado)

- **La píldora se ensancha al ganar un dígito** y empuja la cabecera en horizontal (§9.2). Es de ECO-1b; si se quiere, va en una ficha.
- **Los nombres de «Ya juegan»** serán los nombres de usuario públicos de los amigos (los de Rankings). La tanda tiene que confirmar que `mis_invitaciones` solo devuelve eso, y nunca correos.
- **El aviso con la Noche encendida** no lo volví a medir: es el mismo componente que el §8.3, donde la Noche encendida dio Δ 0.

### 9.5 Archivos

Los toqué en esta vuelta:
- `App.jsx`
- `Invitar.jsx`
- `invitarApi.js`
- `invitarApi.test.js`
- `textos.gen.es.js`
- `bancoImitado.js`
- `genDev.js`
- `invitar.css`
- este informe

No hay archivos nuevos. Siguen sin tocarse `supabase/`, `scripts/`, los protegidos y `GameTable.jsx`. El servidor de 5173 sigue levantado con `--host`.

### 9.6 Pendiente

El sello de Victor. Sin commits.
