# AJILEI · NOC-2 · Lámina corta · Informe v1.0

**Fecha:** 15-dic-2026 · **Base:** `main` = `67f65f4`, árbol limpio, un solo worktree · **Sin commits.**
**Inicio:** 14:12 · lectura 14:12–14:20 · lámina desde 14:21.

---

## §0 · Bloque de lectura (ficha §1)

**Protegidos (lista canónica v1.9, `docs/AJILEI_Protegidos_v1.0.md` §2):** `src/engine/gameEngine.js`,
`src/engine/aiPlayer.js`, `src/engine/deck.js`, `src/config/seatLayouts.js`,
`src/styles/opponentPanel.css`, `src/styles/gameTable.css`, `src/engine/pozos.js`. La lámina no
toca ninguno. `.claude/hooks/protegidos-abiertos.json` = `"archivos": []`.

**Dónde vive la frase.** No en `App.jsx` ni en un protegido:
- Componente: `src/components/NocheFranja.jsx:94-98` (`<p class="noc-franja" data-noc-tramo>` con
  `<span class="noc-franja-txt">`). Es el trozo `trozos.noche` (`src/lib/trozos.js:43`), que el lobby
  pide al montar (`src/screens/Lobby.jsx:117-126`) y pinta en la ranura
  (`src/screens/Lobby.jsx:268`, `<div class="noc-ranura">`, sin props).
- CSS: `src/styles/noche.css:12-45` (viaja con el trozo). En la entrada solo
  `src/styles/lobby.css:721` (`.lobby .noc-ranura { position: absolute; }`).
- Textos: `src/config/textos.noc.es.js:204-212`. El tramo lo elige `src/lib/nocheCore.js:301-357`
  (`tramoNoche`, `textoNoche`). Hoy dice:
  - antes, > 24 h: `La Noche · {dia} {hora} · en {n} días` (`noc.franja.lejos`)
  - antes, 1–24 h: `La Noche · {dia} {hora} · en {n} h` (`noc.franja.horas`)
  - antes, < 1 h: `La Noche · en {n} min` / `La Noche · en menos de 1 min`
  - encendida: `Noche ×2 · hasta las {hora}` (`noc.franja.dentro`); última hora:
    `Noche ×2 · cierra en {n} min` (`noc.franja.cierra`)
  - interruptor apagado o fila vacía: `null`, no se pinta (`NocheFranja.jsx:93`).

**Qué devuelve `noche_estado`.** Una fila `{ activa, desde, hasta, proxima_desde, ahora }`
(`src/lib/nocheApi.js:227-255`). **Sí trae la próxima ventana** (`proxima_desde`) **y la hora del
servidor** (`ahora`). No trae la hora de fin de la próxima (solo `hasta` de la vigente/última).
El cliente: `nocheApi.estado()` sin caché propia; la franja consulta al montar, al volver al primer
plano (`visibilitychange`) y al llegar al objetivo (`NocheFranja.jsx:45-58`, `:79-91`); entre medias
UN `setTimeout` hasta el próximo cambio de texto (`nocheCore.proximoCambio`, `:325-340`), corregido
por el desfase con el servidor (`desfaseDe`).

**Formato de hora hoy.** `Intl.DateTimeFormat(idioma, { hour: '2-digit', minute: '2-digit' })`
(`NocheFranja.jsx:61`) en la zona del aparato → **«16:00» / «20:00»**. La lámina pasa a «4 pm» /
«8 pm» (se anota en §3).

**Hoja corta existente.** La del ⚙: marco `src/components/HojaConfiguracion.jsx:87-172` (entrada,
CSS `src/styles/hojaMarco.css:36-105`) + filas `HojaContenido.jsx` (trozo `hoja`). **No sirve tal cual:**
su contenido está cableado (título `lob.cfg.titulo`, filas de ajustes) y **no se abre desde abajo**:
se ancla arriba a la derecha bajo el ⚙ y crece desde esa esquina (`hojaMarco.css:60-93`). Sí sirven
sus piezas: el velo `.lob-velo` (cierra al tocar fuera), la caja `.lob-hoja` (fondo, borde, radio,
techo de alto, `prefers-reduced-motion`) y `atributosHoja` (`hooks/lobbyCore`). No hay otra hoja
genérica desde abajo en la app (el panel de Mia sube desde abajo en vertical, pero es de Mia).

**Varas que miden la franja (solo listadas, no corridas):**
- `diagDSK noc` (`scripts/noc/noc.mjs`): `noc-franja` (8 celdas: lee `.lobby .noc-franja`,
  `.noc-franja-txt`, `data-noc-tramo`, `main.lobby > .noc-ranura`; `:82-94`) y `noc-temporizador`;
  tramos de `ESTADOS_NOC` (`:257-283`, `:346`); controles `NOC_CONTROL=`.
- `lec` (`scripts/lec/lec.mjs:68`): piso `'.lobby .noc-franja': { T1: 11, T2: 11, T3: 11 }` y la
  captura `?noc=dentro` (`:152`).
- `lob` y `completo` (por `diagDSK`, `MODOS_PREVIEW`, `scripts/diagDSK.mjs:527`).
- Guardia `scripts/testDistSinMoldes.test.js:96-101` (huellas de la lámina NOC-1).

## §1 · Archivos autorizados (fijados antes de editar)

| Archivo | Qué | Por qué |
|---|---|---|
| `src/components/NocheFranja.jsx` | editar | pinta la frase (trozo `noche`) |
| `src/components/NocheHoja.jsx` | **nuevo** | la hoja corta, importada solo por la franja: viaja en el trozo `noche` |
| `src/styles/noche.css` | editar (aditivo) | CSS del trozo |
| `src/config/textos.noc.es.js` | editar (claves nuevas) | textos del trozo |
| `src/lib/nocheCore.js` | editar (funciones nuevas; las de hoy intactas) | elige el tramo de la frase |
| `src/dev/nocheImitada.js` | editar | estados del mando (mecanismo de `?noc=`) |
| `src/dev/billeteraFalsa.js` | editar | puerta del mando en el bypass (lee `?noc=` hoy) |

No se tocan: `App.jsx`, `Lobby.jsx`, `lobby.css`, `HojaConfiguracion.jsx`, `hojaMarco.css`,
`nocheApi.js` (el mando no lo necesita), servidor, migraciones, arnés, guardias, documentos.
`laminas/noc2/` (capturas) fuera de git.

**Inicio de la edición:** 14:21. La lista se cumplió: `git status --short` al cierre (§6) no
tiene ningún otro archivo.

---

## §2 · Qué se tocó

- **`nocheCore.js`** · funciones nuevas, puras: `diaCivil` (día civil en una zona),
  `horaCorta` («4», «4:30» + am/pm), `momentoNoche` (`semana` / `manana` / `sabado` / `encendida`
  / `null`), `restoNoche` y `proximoCambioNoche`. `tramoNoche`, `proximoCambio` y `textoNoche`
  de NOC-1 **quedan intactas** (sus pruebas siguen verdes); la franja ya no usa `textoNoche`.
- **`NocheFranja.jsx`** · la `<p>` pasa a `<button class="noc-franja noc2-toque">` con
  `data-noc-tramo` (el de NOC-1, para que la vara `noc` siga leyendo algo con sentido) y
  `data-noc-momento` (el nuevo). Pastilla «×2» delante (`noc.sello`, la misma cadena del
  sello), frase por `t()`, chevron «›» detrás. Un solo `setTimeout` como hoy: el sábado
  despierta en cada cambio de minuto del contador; al llegar al objetivo vuelve a consultar.
  Horas en «4 pm» en la zona del aparato. Monta la hoja al primer toque.
- **`NocheHoja.jsx`** (nuevo, trozo `noche`) · la hoja corta (§4, D-2).
- **`noche.css`** · solo reglas nuevas, debajo de las de NOC-1 (ninguna regla existente
  cambia). Sin `!important`. Latido, fundido y retardo de la S se apagan con
  `prefers-reduced-motion` (y la caja de la hoja hereda el `transition: none` de `hojaMarco.css`).
- **`textos.noc.es.js`** · claves nuevas (§5); las de NOC-1 se quedan.
- **`nocheImitada.js`** · `ESCENAS_NOC2` (semana del 15 al 19-dic-2026) y **`billeteraFalsa.js`** ·
  `?noc2=` manda sobre `?noc=`; `laminaNoc2()` da `{ hoja, zona }`. Todo detrás de
  `import.meta.env.DEV` + bypass, como `?noc=`.

**1.8b:** nada nuevo entra en la entrada. Medido con un `vite build` (sin arnés): 0 apariciones de
`noc2`, `NocheHoja`, `horaCorta` o `momentoNoche` en `dist/assets/index-*.js` y `index-*.css`; el
trozo `NocheFranja` pasa a 7,27 kB JS (2,92 gzip) y 4,62 kB CSS (1,45 gzip). El mando no llega a
`dist/` (0 apariciones de `ESCENAS_NOC2`, `laminaNoc2`, `noc2=`). Los bytes exactos de 1.8b
contra la base los mide la vara en la tanda.

## §3 · Medidas (Edge headless contra 5173 con bypass, `laminas/noc2/medidas.json`)

Referencia del alto «de hoy»: una `<p class="noc-franja">` con el texto de NOC-1
(«La Noche · sáb 16:00 · en 4 días») inyectada en la misma ranura con las mismas reglas.

| Tamaño | Alto franja (semana / sábado / encendida) | Ref. NOC-1 | Δ | Zona táctil | `top` IAS / PvP (todas las escenas y `apagada`) |
|---|---|---|---|---|---|
| 1920×1080 | 22,5 / 22,5 / 22,5 | 22,5 | 0 | 44 px | 644,5 / 729,69 |
| 390×844 | 14,63 / 14,63 / 14,63 | 14,63 | 0 | 44 px | 485,53 / 542 |
| 360×640 | 13,75 / 13,75 / 13,75 | 13,75 | 0 | 44 px | 333,11 / 384,3 |
| 640×360 | 13,75 / 13,75 / 13,75 | 13,75 | 0 | 44 px | 120,31 / 171,5 |
| 1024×768 | 13,75 / 13,75 / 13,75 | 13,75 | 0 | **16,5 px** | 489,95 / 575,14 |
| 1366×768 | 13,75 / 13,75 / 13,75 | 13,75 | 0 | **16,5 px** | 489,95 / 575,14 |

- **Los dos botones no se mueven:** mismo `top` de «Jugar contra las IAS» y «Jugar contra
  jugadores» en `semana`, `sabado`, `encendida`, `hoja` y `apagada` (sin franja), en los seis tamaños.
- **Zona táctil:** empieza 0,49 px bajo el borde de «Jugar contra jugadores» y baja 44 px. Toque en
  el borde inferior del CTA (1 px dentro) → lo recibe el CTA en los seis tamaños; toque en el
  centro de la frase → la franja. En los 768 de alto ver §4, N-1.
- **Contador:** caja reservada de 60,73 px (360×640) / 64,59 (390×844) / 99,39 (1920). Al
  cambiar el texto a «40 min» y a «2 h 59 min», la frase no se mueve (`left` 57,7 en los tres).
- **Hoja:** cabe sin desplazar en todos los tamaños (`scrollHeight` = `clientHeight`). Alto 251,95 px
  en 360×640 (268,66 en 390×844, 267,75 con «En tu hora», 404,56 en 1920 y 1366); el botón
  queda a 28 px del borde inferior en 360×640 y en 640×360 (no hizo falta desplazar ni en
  acostado). Los toques al 10 %, 50 % y 90 % del botón los recibe el botón.
- **`encender`:** «faltan 1 min» → a los 3 s «La Noche está encendida · hasta las 8 pm», sin
  cambio de alto ni de botones. Al tocar la frase abre la hoja («Hoy, hasta las 8 pm»); el botón
  de la hoja lleva a la misma pantalla que el del lobby (`.sal`, «Jugar contra jugadores»).
- **Zonas:** Caracas → frase «sáb 6 pm», hoja «En tu hora: 6 a 10 pm · Próxima: sábado 19 de
  diciembre»; Madrid → «sáb 11 pm», «En tu hora: 11 pm a 3 am · …»; Chicago → solo «Próxima: …».

**Capturas** (35 archivos en `laminas/noc2/`): `semana`, `sabado`, `encendida`, `hoja` × 1920×1080,
390×844, 360×640, 640×360, 1024×768 y 1366×768; `apagada_360x640`, `viernes_360x640`,
`hoja_360x640_caracas`, `hoja_360x640_madrid`, `semana_360x640_caracas`,
`encender_390x844_antes/_despues`, `hoja_encendida_390x844`, `tras_jugar_390x844`.
El latido no se ve en una captura: se sella en la mano.

## §4 · Lo que no cupo, decisiones de la lámina y preguntas para el sello

- **N-1 · Zona táctil en 1024/1366×768: 16,5 px, no 44.** Entre «Jugar contra jugadores» y el
  filete de la barra quedan 17,5 px (A′ de NOC-1); 44 px pisarían la barra (Tienda está justo
  debajo). Es escritorio con ratón. **Propuesta:** dejarla así. Alternativa si se quiere 44: dejar
  que siga bajo la barra (la barra es z 1 y ganaría los toques), sin beneficio real.
- **D-1 · Colores.** La ficha dice «gris» / «negro»; el lobby es oscuro. Leído como tono
  apagado (`--text-muted`) entre semana y tono pleno (`--text-primary`) el sábado y encendida,
  negrita en el contador y en la frase encendida. Pastilla clara = filete de oro (como el sello de
  la victoria); sólida = oro lleno con letra `--green-abyss`. Hoy la franja es dorada.
- **D-2 · La hoja.** La del ⚙ no sirve tal cual (§0): se reutilizan sus piezas (`.lob-velo`,
  `.lob-hoja`, `atributosHoja`, foco, `Escape`) y solo se cambia el anclaje (abajo, centrada, sube
  12 px). No pone `lobby-hoja-abierta` en el `<body>`: esa clase le dice a Mia que está abierta
  la hoja del ⚙ y le cambia las ideas.
- **D-3 · Mia.** Su burbuja (z 890, fuera del contexto de `.lobby`) caía encima de la hoja y
  tapaba líneas o el botón. Mientras la hoja de la Noche está abierta se esconde con
  `visibility` (`body:has(.lobby .noc2-hoja.is-on) .mia-capa`, en `noche.css`); al cerrar vuelve.
  **Pregunta:** ¿conforme, o prefieres que Mia se quede (y la hoja deje hueco a la derecha)?
- **D-4 · El botón de la hoja** cierra la hoja y pulsa el botón del lobby
  (`[data-accion="jugar-pvp"]`): mismo sonido, mismo destino, sin tocar `Lobby.jsx`.
  **Para la tanda:** pasar `onJugarPvP` por props (exige abrir `Lobby.jsx`) o dejarlo así.
- **D-5 · Zonas.** La frase usa la hora del aparato, como hoy en NOC-1. La hoja habla en hora de
  Chicago («Hoy, hasta las 8 pm») y añade «En tu hora» si el aparato no comparte la hora de
  Chicago en esa ventana (se comparan las horas formateadas, no el nombre de la zona: México
  en invierno también calla). **Nota:** el ejemplo de la ficha «5 a 9 pm en Venezuela» vale en
  horario de verano de Chicago; el 19-dic Caracas da **6 a 10 pm**, que es lo que pinta la lámina.
- **D-6 · El fin de la próxima ventana** no viene en `noche_estado` cuando la Noche no está
  encendida (solo `proxima_desde`). La lámina usa `hasta` de la fila si es posterior al inicio
  y, si no, inicio + 4 h. **Para la tanda:** que el servidor devuelva `proxima_hasta` o que el
  cliente lo calcule con `ajustes_noche`.
- **D-7 · Viernes:** «La Noche · sáb 4 pm · mañana» (el día de la semana delante, «mañana» al
  final; sin «mañana 4 pm · mañana»). Sábado: «hoy 4 pm · faltan …».
- **D-8 · La última hora de la Noche** (NOC-1 decía «cierra en N min») ahora dice la frase
  encendida hasta el final, como pide la tabla de la ficha.
- **D-9 · El contador** con la hora en punto dice «2 h» (no «2 h 0 min»).
- **D-10 · Días civiles.** «En {n} días» cuenta días de calendario en la zona del aparato hasta
  el sábado (martes → 4); el sábado después de las 8 pm dice «en 7 días».

## §5 · Textos nuevos (`src/config/textos.noc.es.js`)

`noc.frase.semana` «La Noche · {dia} {hora} · en {n} días» · `noc.frase.manana` «La Noche · {dia}
{hora} · mañana» · `noc.frase.sabado` «La Noche · {dia} {hora} · faltan {resto}» ·
`noc.frase.encendida` «La Noche está encendida · hasta las {hora}» · `noc.resto.hmin` «{h} h {m}
min» · `noc.resto.h` «{h} h» · `noc.resto.min` «{m} min» · `noc.hora` «{num} {p}» · `noc.hora.am`
«am» · `noc.hora.pm` «pm» · `noc.rango` «{inicio} a {fin}» · `noc.hoja.titulo` «La Noche de
AJILEI» · `noc.hoja.sub` «Todos los sábados» · `noc.hoja.dias` «L,M,M,J,V,S,D» · `noc.hoja.l1`
«Los sábados de 4 a 8 pm de Chicago, cada mano entre personas vale el doble en los rankings.» ·
`noc.hoja.l2` «Privada o abierta, con quien quieras.» · `noc.hoja.tuhora` «En tu hora: {rango}» ·
`noc.hoja.proxima` «Próxima: {fecha}» · `noc.hoja.hoy` «Hoy, hasta las {hora}» · `noc.hoja.sep`
« · ». Reutilizadas: `noc.sello` («×2»), `noc.dia.hoy`, `lob.cta.pvp`.

## §6 · Pruebas y estado

- `npx eslint .` → **0**. `npm test` → **139 archivos · 3612 pruebas en verde**.
- Arnés: **no corrido** (ficha §0.4). Varas que la tanda debe recablear (§0): `diagDSK noc`
  (la franja es ahora `<button>`, `data-noc-momento` nuevo; los textos de NOC-1 ya no salen), `lec`
  (piso de `.lobby .noc-franja`; la pastilla va a 1 em, 11 px como la frase), `lob`/`completo`.
  `testDistSinMoldes` sin huella nueva: el mando `?noc2=` debe ganarla en la tanda si se queda.
- `git status --short`: ` M src/components/NocheFranja.jsx`, ` M src/config/textos.noc.es.js`,
  ` M src/dev/billeteraFalsa.js`, ` M src/dev/nocheImitada.js`, ` M src/lib/nocheCore.js`,
  ` M src/styles/noche.css`, `?? docs/reportes/AJILEI_NOC-2_Lamina_Informe_v1.0.md`,
  `?? laminas/noc2/`, `?? src/components/NocheHoja.jsx`. Sin `git add` ni commits.
  (`dist/` queda regenerado por el `vite build`; git lo ignora.)
- El guion de capturas es andamio de la sesión, en el scratchpad (no en el repo).

## §7 · Direcciones para Victor

- PC: `npm run dev` y luego `http://localhost:5173/?noc2=semana`, `?noc2=viernes`,
  `?noc2=sabado`, `?noc2=encender`, `?noc2=encendida`, `?noc2=hoja`, `?noc2=apagada`; con zona:
  `?noc2=hoja&zona=America/Caracas`, `?noc2=hoja&zona=Europe/Madrid`. Con un usuario nuevo sale
  primero la oferta de la guiada: «Ahora no».
- S25: túnel `https` a 5173, las mismas rutas (`vite.config.js` ya admite el host del túnel desde
  SOP-1; no se tocó).

## §8 · Fuera de alcance (anotado, no hecho)

Cálculo real de la próxima ventana y su fin (D-6); refresco del contador contra la hora del
servidor; retirar `textoNoche`/`proximoCambio` y sus claves; recablear las varas; huella del mando
en `testDistSinMoldes`; corpus de Mia v1.11; normativos.

**Tiempos (reloj del equipo):** lectura 14:12–14:20 · lámina, medidas y pruebas 14:21–14:28.
Tope de 60 min respetado; el plan no cortó la sesión. **STOP-L.**

---

## §9 · Ajustes del STOP-L (seis cambios pedidos por Victor tras verla en la PC)

Misma sesión, mismos archivos de §1, sin commits. Se editaron `NocheHoja.jsx`, `NocheFranja.jsx`,
`noche.css`, `textos.noc.es.js` y `nocheCore.js` (dos funciones nuevas: `diaSemana`,
`minutosHasta`). `nocheImitada.js` y `billeteraFalsa.js` no cambiaron.

1. **Hilo dorado.** No existe como clase ni como variable: es la misma declaración repetida en
   `miniPerfil.css:37`, `.cel-tarjeta` (`celebracion.css:107`), los popups del menú y la tienda
   (`border: 1px solid rgba(var(--gold-brand-rgb), 0.45)` + `box-shadow: 0 12px 32px rgba(0,0,0,0.45)`).
   La hoja toma ese mismo valor (`border-color` y `box-shadow` en `.lobby .lob-hoja.noc2-hoja`).
   Medido: `rgba(232, 184, 75, 0.45) 1px` y la sombra, en todos los tamaños.
2. **Botón de la hoja = el del lobby.** `class="lob-cta-jugadores noc2-cta"` con `IconoPersonas`
   (`IconosLobby`, ya en la entrada). Las reglas de `lobby.css` §3.1 se aplican tal cual; `noche.css`
   solo lo centra (`align-self`) y le da aire arriba. Medido en 390×844: hoja 249,59 × 44, radio 22,
   anillo `inset 0 0 0 2px` oro, fondo transparente, letra 17,16 px; el del lobby, **idéntico**
   (1920: 384 × 66). Sigue sin ser `SoundButton`: suena el del lobby al pulsarlo (D-4).
   En acostado bajo (≤ 520 de alto), si llegara a pegarse abajo, lleva detrás el fondo de la hoja.
3. **Hoja encendida.** Título «¡Es la Noche de AJILEI!», «Hoy, hasta las 8 pm», «Ahora mismo, cada
   mano entre personas vale el doble en los rankings.», «Privada o abierta, con quien quieras.»,
   gris «Quedan **2 h 30 min**» (`restoNoche` + `minutosHasta`, en la caja `.noc2-resto` de ancho
   reservado). **Refresco:** el único temporizador de la franja despierta en cada cambio de minuto
   mientras la hoja está abierta y la Noche encendida (cerrada, sigue a 10 min); al abrir, el
   «ahora» se pone al día. Medido: «2 h 30 min» → «2 h 29 min» al minuto, caja 69,73 px y línea
   321,7 px antes y después.
4. **Pastilla encendida.** Oro sólido, sombra suave (`0 1px 3px` negra al 55 % + halo de oro de
   6 px) y el «×2» en bajorrelieve. **Nota:** `text-shadow` no tiene `inset`; se aproxima con dos
   filos de medio píxel, luz arriba a la izquierda y oscuro abajo a la derecha, tal como lo pide el
   ajuste. Si en el S25 se lee en relieve y no hundido, se invierten las dos sombras (una línea).
   Late (1,06, 2 s) durante toda la ventana encendida; antes de las 4 sigue el contorno latiendo.
   **Una sola regla** para `sabado` y `encendida`, así que la animación no se reinicia:
   en `encender`, el `startTime` del latido es el mismo antes y después del cambio
   (268,32 ms) y la escala pasa de 1,058 a 1,032 a 1,008 a 1,015 sin salto, mientras el
   fondo se funde a oro. Movimiento reducido → `animation: none` (medido).
5. **Sin anillo en el título.** `outline: none` en `.noc2-titulo:focus` y `:focus-visible`. El foco
   sigue entrando en el título (también abriendo con Enter, donde `:focus-visible` es verdadero y
   el anillo ya no sale). Medido: Escape cierra y devuelve el foco a la franja; tocar fuera (velo)
   cierra.
6. **Nada de Chicago.** Fuera la constante, la línea «En tu hora» y `noc.hoja.tuhora`/`hoy`/`sep`/
   `noc.rango`. Todo en la zona del aparato: el día en que empieza la ventana aquí da «Todos los
   {días}», «Los {días} de {inicio} a {fin}, …» y la casilla sólida de la tira; la línea gris es
   «Próxima: {fecha}». **Decisión:** el ajuste escribía «Los sábados» literal en la línea 1; se usa
   el mismo `{días}` que el subtítulo, porque en Sídney «Los sábados de 9 am a 1 pm» sería falso.

| `&zona=` | Subtítulo | Línea 1 | Casilla | Encendida |
|---|---|---|---|---|
| (aparato en Chicago) | Todos los sábados | Los sábados de 4 a 8 pm, … | S | Hoy, hasta las 8 pm |
| America/Caracas | Todos los sábados | Los sábados de **6 a 10 pm**, … | S | Hoy, hasta las 10 pm |
| Europe/Madrid | Todos los sábados | Los sábados de **11 pm a 3 am**, … | S | Hoy, hasta las 3 am |
| Australia/Sydney | Todos los domingos | Los domingos de 9 am a 1 pm, … | D | Hoy, hasta la 1 pm |
| Asia/Tokyo | Todos los domingos | Los domingos de 7 a 11 am, … | D | Hoy, hasta las 11 am |

La frase de la franja también sale en la zona: «dom 9 am» en Sídney, «dom 7 am» en Tokio.
**Arreglo encontrado al medir:** Sídney decía «hasta las 1 pm». Se añadieron
`noc.hoja.enc.sub.1` y `noc.frase.encendida.1` («hasta la {…}»), que se usan cuando la hora es la
una. Medido: «La Noche está encendida · hasta la 1 pm» y «Hoy, hasta la 1 pm».

**Medidas que no deben moverse** (`laminas/noc2/medidas_ajustes.json`):

| Tamaño | Alto franja semana / sábado / encendida | Ref. NOC-1 | Δ | `top` IAS / PvP (todas las escenas y `apagada`) |
|---|---|---|---|---|
| 390×844 | 14,63 / 14,63 / 14,63 | 14,63 | **0** | 485,53 / 542 |
| 1920×1080 | 22,5 / 22,5 / 22,5 | 22,5 | **0** | 644,5 / 729,69 |

Los `top` son los mismos que en §3. La pastilla mide 14,77–14,83 en sábado y encendida porque la
captura cae a mitad del latido (`transform`, no maqueta); la caja de la franja no cambia. La hoja
sigue cabiendo sin desplazar: 268,66 px en 390×844, 251,95 en 360×640 y 640×360, 410,56 en 1920,
en las dos versiones. El botón recibe los toques al 10/50/90 % en todos los casos, y Mia sigue
escondida con la hoja abierta.

**Claves** (`textos.noc.es.js`): nuevas `noc.hoja.dias.plural`, `noc.hoja.enc.titulo`, `.enc.sub`,
`.enc.sub.1`, `.enc.l1`, `.enc.l3`, `noc.frase.encendida.1`; cambiadas `noc.hoja.sub` («Todos los
{dias}») y `noc.hoja.l1` («Los {dias} de {inicio} a {fin}, …»); retiradas `noc.rango`,
`noc.hoja.tuhora`, `noc.hoja.hoy`, `noc.hoja.sep`. D-5 de §4 queda sustituida por el ajuste 6.

**Capturas nuevas** (`laminas/noc2/aj_*`): `aj_hoja_semana`, `aj_hoja_encendida`, `aj_encendida`
y `aj_sabado` en 390×844 y 1920×1080, `aj_semana_*`, `aj_hoja_390x844_sydney`,
`aj_encender_390x844_despues` y `aj_pastilla_encendida_zoom` (la pastilla de cerca).
Las anteriores siguen ahí; las de la hoja ya no son las vigentes.

**Pruebas:** `npx eslint .` → **0** · `npm test` → **139 archivos · 3612 pruebas en verde**. Arnés no
corrido. Servidor: el 5173 ya estaba ocupado por un servidor que no arranqué yo (PID 30564,
probablemente el de Victor). Lo usé tal cual, comprobando que servía el código editado, y no lo
paré. `git status --short`: los mismos nueve que en §6. Sin `git add` ni commits.

**Tiempos (reloj del equipo):** 15:05–15:16. Tope de 30 min respetado. **STOP-L.**

### Ajuste 7 · la pastilla grande de la hoja encendida

Victor la pidió al ver los ajustes 1–6. Sin archivos nuevos: un solo selector en `noche.css`. La
regla de la pastilla encendida de la franja pasa de `.lobby [data-noc-momento="encendida"]
.noc2-pas` a `.lobby :is([data-noc-momento="encendida"], [data-noc-hoja="encendida"]) .noc2-pas`.
Ahora es la misma regla, que alcanza también la pastilla grande (la hoja ya lleva
`data-noc-hoja`). El latido sigue atado a `.noc2-toque`, así que en la hoja no late.

| Escena | Tamaño | Alto hoja | Pastilla grande | Fondo | Animación |
|---|---|---|---|---|---|
| encendida | 390×844 | 268,66 | 46,81 × 30,53 | oro sólido, sombra y bajorrelieve | ninguna |
| hoja (semana) | 390×844 | 268,66 | 46,81 × 30,53 | contorno (filete al 70 %) | ninguna |
| sábado | 390×844 | 268,66 | 46,81 × 30,53 | contorno | ninguna |
| encendida | 1920×1080 | 410,56 | 71,84 × 46,97 | oro sólido, sombra y bajorrelieve | ninguna |
| hoja (semana) / sábado | 1920×1080 | 410,56 | 71,84 × 46,97 | contorno | ninguna |

La hoja no cambia de alto ni de `top` (561,7 / 648,44) y la pastilla no cambia de caja.
Capturas rehechas: `aj_hoja_encendida_390x844` y `aj_hoja_encendida_1920x1080`.
`npx eslint .` → **0** · `npm test` → **139 archivos · 3612 en verde**. Arnés no corrido. `git
status --short`: los mismos nueve. Sin `git add` ni commits. **Tiempo:** 15:19–15:21. **STOP-L.**

### Ajustes 8–11 · lo que Victor vio en el S25 por red local (17-dic)

Mismos archivos, sin commits. Se editaron `NocheHoja.jsx`, `noche.css` y `textos.noc.es.js`.

- **8 · Centrada.** `top: 50%` con `translate(-50%, -50%)`; sigue subiendo 12 px al abrir. El
  techo de alto es el del ⚙ (`100dvh − 20 u`). En el apaisado bajo (≤ 520 de alto),
  `hojaMarco.css` pasa la del ⚙ a `display: block`; ésta sigue en columna para que el botón
  quede centrado. **Arreglo encontrado al medir:** desde el ajuste 2, en 640×360 el botón
  quedaba 33 px a la izquierda del centro por ese `display: block`. Ahora el descentrado es
  de 0,01 px.
- **9 · La ✕.** Es `.mp-cerrar`, la del mini-perfil, igual a `.elc-cerrar` de Eliminar cuenta:
  44 × 44, `absolute` a 4 px de la esquina, glifo de 22 px y anillo de oro al foco. Su regla
  vive en `miniPerfil.css`, que viaja en el trozo del mini-perfil; se **copió** a `noche.css`
  con la misma clase. Importarla habría movido el reparto de trozos (mesa, Rankings, Sala).
  La cabecera deja sitio a su derecha para que el título no pase por debajo. Cierra y
  devuelve el foco a la franja; Escape y el velo siguen cerrando (medido). Clave nueva:
  `noc.hoja.cerrar` («Cerrar»).
  *Probé antes una ✕ `sticky` para que no se fuera al desplazar la hoja, pero el navegador la
  ciñe al relleno (quedaba a 20 px de la esquina) y se descartó.*
- **10 · Textos.** «… suma el doble de puntos en {tablero}.» en las dos líneas 1. `{tablero}`
  es `t('rnk.pestana.maestros')`, la pestaña de Rankings («Los grandes maestros»), así que si
  cambia allí cambia aquí.
- **11 · Encendida, más viva.** Solo con `data-noc-hoja="encendida"`; medido que entre semana
  y el sábado la hoja no cambia (pastilla en contorno, sin brillo, «Próxima» gris).
  (a) La pastilla grande y la casilla del día llevan la rampa de oro y la sombra de
  `.lob-cta-ia`. No hay variable que la nombre: se repite el valor. La casilla la lleva en un
  `::before`, porque un degradado no se funde y así sigue encendiéndose 0,25 s después de
  abrir. El «×2» conserva el bajorrelieve.
  (b) El brillo del hilo copia la regla `.mia-brillo` y sus fotogramas de `mia.css:254-270` a
  `noche.css`, como regla nueva `.noc2-brillo` con `@keyframes noc2-brillo`: mismo cónico,
  mismos fotogramas, misma vuelta de 24 s. **Cambio:** el reposo inicial baja de 4 s a 0,5 s
  para que la primera pasada se vea al abrir. Es un anillo de 1,5 px junto al hilo (la máscara
  vacía el centro), solo con la hoja abierta. Sin `!important`.
  (c) «Quedan …» en oro (`--gold-brand`) y en 700.
  Con movimiento reducido no hay brillo, ni latido, ni retardo de la casilla (medido:
  `animation: none`).

| Tamaño | Escena | Alto hoja | `top` | Centro hoja / vista | Cabe | ✕ (caja · a la esquina · toque) | Botón (descentrado · toque) |
|---|---|---|---|---|---|---|---|
| 390×844 | semana | 287,61 | 278,2 | 422 / 422 | sí | 44×44 · 5/5 · ✕ | 0 · botón |
| 390×844 | encendida | 268,66 | 287,67 | 422 / 422 | sí | 44×44 · 5/5 · ✕ | 0 · botón |
| 640×360 | semana | 269,5 | 45,25 | 180 / 180 | sí | 44×44 · 5/5 · ✕ | 0,01 · botón |
| 640×360 | encendida | 251,95 | 54,02 | 180 / 180 | sí | 44×44 · 5/5 · ✕ | 0,01 · botón |
| 1920×1080 | semana | 439,7 | 320,15 | 540 / 540 | sí | 44×44 · 5/5 · ✕ | 0 · botón |
| 1920×1080 | encendida | 410,56 | 334,72 | 540 / 540 | sí | 44×44 · 5/5 · ✕ | 0 · botón |

La ✕ queda a 5 px del borde de fuera: 1 px de hilo y 4 de esquina, como en el mini-perfil.
La hoja de semana crece 19 px en 390×844 y 640×360, y 29 en 1920, porque la línea 1 nueva
ocupa una línea más; la encendida no crece.

**Botones del lobby bajo el velo:** «Jugar contra las IAS» y «Jugar contra jugadores» quedan
**completos y en su sitio** en los tres tamaños, con el mismo `top` que sin la hoja (390×844:
485,53 / 542; 640×360: 120,31 / 171,5; 1920: 644,5 / 729,69) y dentro de la pantalla.
**Pero la hoja centrada los tapa en parte en los tres tamaños.** En 390×844 la hoja ocupa
278–566 y los botones 485–586. Si lo que querías es que se vean enteros al lado de la hoja,
centrada no cabe: habría que subirla. **Pregunta para el sello.**

**Si no cabe entera** (probado forzando 640×300, porque en 640×360 sí cabe): se desplaza por
dentro y el botón queda pegado abajo, entero y tocable. La ✕ es `absolute` como la del
mini-perfil, así que se va con el texto al desplazar (a −20 px al fondo del recorrido, que es
de 25 px). El brillo también se mueve con el contenido.

**Nuevo hallazgo, fuera de alcance:** en 640×360, durante los segundos en que está visible, el
recordatorio de la racha de LLE-1 (`.lle-rec`, «Racha nueva: día 1 de 3…», z 39, sin toques)
cae encima de la cabecera de la hoja centrada (se ve en `aj8_hoja_semana_640x360`). Antes, con
la hoja abajo, no chocaban. No lo toqué. **Pregunta:** ¿se esconde mientras la hoja está
abierta, como Mia?

**Capturas** (`laminas/noc2/aj8_*`): `aj8_hoja_semana` y `aj8_hoja_encendida` en 390×844,
640×360 y 1920×1080, más `aj8_hoja_*_640x300_desplazada`. Medidas en
`laminas/noc2/medidas_ajustes8.json`.

**Pruebas:** `npx eslint .` → **0** · `npm test` → **139 archivos · 3612 en verde**. Arnés no
corrido. Servidor: el mismo 5173 ajeno (no lo arranqué ni lo paré). `git status --short`: los
mismos nueve. Sin `git add` ni commits. **Tiempo (reloj del equipo):** 15:25–15:32. **STOP-L.**
