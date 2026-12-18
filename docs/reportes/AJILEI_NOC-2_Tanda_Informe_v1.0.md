# AJILEI · NOC-2 · La Noche explicada en el lobby · Informe de la tanda v1.0

**Fecha:** 17-dic-2026 · **Base:** `main` = `67f65f4` con la lámina sellada en el árbol · **Seis commits `NOC-2 s…d` (§7), sin push.**
**Ficha:** `AJILEI_NOC-2_Tanda_v1.0.md` · **Altos:** STOP-A → STOP-T → STOP-C.
**Horas:** reloj del equipo, que está en hora de Chicago (el banco de guiones lo confirma: A8 midió «a las 15:52 de Chicago»).

---

## §0 · Constancia del árbol

- `git rev-parse HEAD` = `67f65f43b26e4129c15a38b1f83b1c3f73f95c45`. Al empezar (15:45), `git status --short`
  tenía los nueve de la lámina y nada más: ` M` `NocheFranja.jsx`, `textos.noc.es.js`, `billeteraFalsa.js`,
  `nocheImitada.js`, `nocheCore.js`, `noche.css`; `??` el informe de la lámina, `laminas/noc2/` y
  `NocheHoja.jsx`. No se deshizo nada.
- Base leída entera: `docs/reportes/AJILEI_NOC-2_Lamina_Informe_v1.0.md` §0–§9.
- **Protegidos** (contrastados con `docs/AJILEI_Protegidos_v1.0.md` v1.9, §2; siete archivos):
  `src/engine/gameEngine.js`, `src/engine/aiPlayer.js`, `src/engine/deck.js`,
  `src/config/seatLayouts.js`, `src/styles/opponentPanel.css`, `src/styles/gameTable.css`,
  `src/engine/pozos.js`. Ninguno se toca en esta tanda. `.claude/hooks/protegidos-abiertos.json` =
  `{ "campaña": null, "archivos": [], "hasta": null }`. `scripts/testProtegidos.test.js` en verde
  dentro de `npm test`.

## §1 · Tramo A · servidor (15:45–15:55) → STOP-A

### Lo hecho

| Archivo | Qué |
|---|---|
| `supabase/migrations/20261217160000_noc2_proxima_hasta.sql` (nuevo) | `drop` + `create` de `noche_estado()` (`:42-81`): el mismo cuerpo de NOC-1 con `proxima_hasta` **al final** (`:51`, `:78`). Permisos repuestos como en NOC-1 §9 (`:88-89`). Grupos A/B comentados al pie, con la copia entera del guion (comprobada idéntica con `diff`). |
| `supabase/pruebas/noc2_verificacion.sql` (nuevo) | «NOC-2 · verificación», 9 filas (A1–A8, B1). No deja rastro: no usa los mandos (no escribe en `noche_cambios`) y lo que toca de `ajustes_noche` se deshace con `noc2_deshacer`. |
| `supabase/pruebas/noc1_verificacion.sql` | A5 (`:121-125`): la forma esperada de `noche_estado` gana `proxima_hasta` al final. Referencia **traducida**, no resellada (ver D-A1). |
| `scripts/eco/guionesCore.mjs` | `noc2_verificacion.sql`, 9 filas, declarado vigente (`:61-63`). |
| `scripts/eco/guionesCore.test.js` | Las dos listas de vigentes (`:57`, `:62`) con `noc2_verificacion.sql`. |
| `src/dev/nocheImitada.js` | Imitado: todas las filas de `ESTADOS_NOC` y `ESCENAS_NOC2` traen `proxima_hasta` (`:19-22`, `:26`, `:35-36`, `:46-49`, `:58`); `respuestaNoche` lo devuelve (`:68-72`). |
| `src/dev/bancoImitado.js` | Imitado (el banco por contexto que usa el arnés y el bypass): `nocheEstado` devuelve `proxima_hasta` (`:1170-1183`). |
| `src/lib/nocheApi.js`, `src/lib/nocheApi.test.js` | **Tramo B escrito en local, solo su primera viñeta** (ver D-A3): `traducirNoche` lee `proxima_hasta` (`nocheApi.js:37`). Pruebas nuevas: lo lee, y con una base de antes del push llega `null` sin romper. |

**Qué devuelve ahora `noche_estado`:** `{ activa, desde, hasta, proxima_desde, ahora, proxima_hasta }`.
`proxima_hasta` sale de `noche_ventana`, que ya lo calculaba desde NOC-1 con los mismos `ajustes_noche` que
`proxima_desde` (`20261129160000_noc1_noche.sql:109`, `:136`, `:139`). Por eso no se calcula nada nuevo:
con la Noche encendida apunta a la siguiente; apagada, es nula; con el forzado de un probador, copia la
de la ventana, como ya hacía `proxima_desde`. El cliente publicado lee la fila por nombre, así que la
columna de más no le afecta y el push puede ir antes que el cliente.

### Las filas del guion

| Fila | Qué mide |
|---|---|
| A1 | La forma: una sola `noche_estado`, sin argumentos, los cinco campos de NOC-1 en su orden y `proxima_hasta` al final; stable, definer, `search_path` vacío; `authenticated` y `service_role` sí, `anon` no. |
| A2 | Apagada y sin forzar: una fila, todo nulo (también `proxima_hasta`) menos `ahora = now()`. |
| A3 | Encendida, sábado 16:00–20:00: `proxima_hasta − proxima_desde` = 4 h; las cuatro horas iguales a `noche_ventana(now())`; la próxima aún no empezó. |
| A4 | Miércoles 10:00–13:30: 3 h 30 min, un miércoles de 10:00 a 13:30 de pared. La duración sale de `ajustes_noche`, no de un 4 fijo. |
| A5 | Instantes fijos de `noche_ventana`: antes de la Noche, en curso, y las dos semanas del cambio de hora (13-mar-2027 → 20-mar 21:00Z–01:00Z; 6-nov-2027 → 13-nov 22:00Z–02:00Z). |
| A6 | Forzada: apagada → al probador activa con próximas nulas, y al que no lo es todo nulo; encendida → al probador, la próxima de la ventana (4 h). |
| A7 | `ahora` a ±5 s de `clock_timestamp()`. |
| A8 | La Noche **en curso** en `noche_estado`: ventana de 3 min alrededor de ahora, hoy. Activa, con las próximas de dentro de 7 días de pared (ver D-A2). |
| B1 | La Noche real, leída antes de tocar nada: encendida → `proxima_hasta − proxima_desde` = `hasta − desde` de `ajustes_noche` y la próxima aún no empezó; apagada → las dos nulas. |

### Varas y controles

- `npm run guiones` → **VERDE**: 36 migraciones, 30 guiones × 2 pasadas, `med_consultas` 20/20, código 0.
  `noc2_verificacion` 9/9 PASA y `noc1_verificacion` 22/22 PASA, los dos sin rastro, con y sin
  `begin/rollback`.
- **Control 1 · sin la migración** (copia del banco en el scratchpad, sin el archivo nuevo) → **ROJO**,
  código 1. `noc2_verificacion` 0/8 (`42703 · record "v" has no field "proxima_hasta"`). La A5 de `noc1`
  traducida, FALLA. *(Corrido antes de añadir A8.)*
- **Control 2 · mutante** `proxima_hasta := v.hasta` (copia en el scratchpad) → **ROJO**, código 1.
  `noc2_verificacion` 8/9: solo A8 FALLA (`próxima 2026-12-24 21:51 → 2026-12-17 21:54`). Ese hueco
  es el que A8 vino a cerrar.
- `npx eslint .` → **0**. `npm test` → **139 archivos · 3614 en verde** (3612 de la lámina + 2 de
  `nocheApi`).
- La copia del banco vive en el scratchpad, fuera del repo. Su unión a `node_modules` se quitó con
  `cmd /c rmdir`, y el `node_modules` del repo está intacto.

### Decisiones y avisos del tramo

- **D-A1 · El metro de NOC-1.** La A5 de `noc1_verificacion` comparaba la forma exacta de
  `noche_estado`. Con una columna más **no puede** seguir en PASA sin traducirse. Se tradujo a la forma
  nueva en la misma tanda («quien mueve la ruta, recablea el metro», precedente POST-1 en
  `guionesCore.mjs:49-51`). La copia comentada dentro de la migración de NOC-1 **no se toca**:
  es una migración ya aplicada.
  **Consecuencia para Victor:** su consulta guardada «NOC-1 · verificación» tiene el texto viejo.
  Tras el push, su A5 diría FALLA. Hay que sustituirla por el texto nuevo (paso 3 del STOP-A).
- **D-A2 · A8 y la hora.** `noche_estado` usa `now()` y no acepta un instante, así que para tenerla
  en curso hay que poner la ventana alrededor de ahora. El `check` de `ajustes_noche` no deja que
  empiece antes de las 4:00 ni que cruce la medianoche. Por eso A8 solo mide de 4:02 a 23:57 de
  Chicago. Fuera de esa franja la fila **lo dice en el detalle** («NO MEDIDO a las …») y no mide. La
  corrida de Victor, de día, mide. En esta sesión midió.
- **D-A3 · Tramo B escrito en local, una viñeta.** Al dar `proxima_hasta` a los imitados, la prueba de
  ida y vuelta de `nocheApi.test.js:10` exige que `traducirNoche` lo lea. Se escribió eso, y nada más,
  para no dejar `npm test` en rojo en el STOP-A. La quita de «inicio + 4 h» en la hoja, el contador
  contra la hora del servidor y lo demás del tramo B esperan al «procede».
- **Imitados que quedan para el tramo C:** `scripts/noc/noc.mjs:312` arma una fila a mano sin
  `proxima_hasta`. El banco la devuelve `null` y no rompe; se recablea con la vara `noc`.

### STOP-A · lo que corre Victor, en este orden

**No el sábado 19 de 16:00 a 20:00 de Chicago.**

1. `npx supabase db push --remote`. Aplica `20261217160000_noc2_proxima_hasta.sql`, y solo esa.
2. En el SQL Editor: pegar **entero** `supabase/pruebas/noc2_verificacion.sql`, correrlo una vez, guardarlo
   como **«NOC-2 · verificación»** y pegar aquí el resultado. Deben salir **9 filas, todas PASA**. En A8 el
   detalle debe decir «medido a las …»; si dice «NO MEDIDO», se corrió entre las 23:57 y las 4:02 de
   Chicago.
3. En el SQL Editor: abrir la consulta guardada **«NOC-1 · verificación»**, sustituir su texto por el
   actual de `supabase/pruebas/noc1_verificacion.sql` (solo cambió la A5), guardarla y correrla. Deben
   salir **22 filas PASA** (D-A1).
4. «procede».

Hasta el «procede» no sigue el tramo B, fuera de la viñeta de D-A3.

`git status --short` al STOP-A: los nueve de la lámina más ` M` `scripts/eco/guionesCore.mjs`,
`scripts/eco/guionesCore.test.js`, `src/dev/bancoImitado.js`, `src/lib/nocheApi.js`,
`src/lib/nocheApi.test.js`, `supabase/pruebas/noc1_verificacion.sql` y `??`
`supabase/migrations/20261217160000_noc2_proxima_hasta.sql`, `supabase/pruebas/noc2_verificacion.sql`, y
este informe. Sin `git add`, commits, push, `db push` ni deploy.

**Tiempos:** lectura 15:45 · tramo A 15:46–15:55 · informe 15:55. El plan no cortó la sesión. **STOP-A.**

---

## §2 · Tramo B · cliente (15:56–16:11)

**«Procede» de Victor** recibido sin el resultado de «NOC-2 · verificación» pegado, y sin el de
«NOC-1 · verificación». Se siguió, porque el tramo B es local y no depende de la base. **Pendiente para
el STOP-T:** las 9 filas de NOC-2 y las 22 de NOC-1 contra la base real.

### Lo hecho

| Archivo | Qué |
|---|---|
| `src/lib/nocheApi.js` | Lee `proxima_hasta` (`:37`; escrito en el STOP-A, D-A3). |
| `src/lib/nocheCore.js` | **Reescrito sin lo viejo de NOC-1:** fuera `tramoNoche`, `proximoCambio`, `textoNoche` y `firma` (ya nadie los usaba: la franja solo usaba `tramoNoche` para `data-noc-tramo`, ver abajo). **Entran, puras,** las reglas de texto que vivían en los componentes, para que las pruebas midan las cadenas reales: `horaTexto` (`:58`), `claveUna` («hasta la 1», `:64`), `rangoTexto` (`:70`), `restoTexto` (`:96`). También `ventanaHoja` (D-6: la próxima es `proxima_desde`→`proxima_hasta`, sin «+ 4 h», `:106`) y `jugarDesdeHoja` (D-4: cierra y llama una vez a `onJugarPvP`, `:130`). `momentoNoche`, `restoNoche`, `proximoCambioNoche`, `diaCivil`, `diaSemana`, `horaCorta`, `minutosHasta` y `desfaseDe`, sin cambios. |
| `src/components/NocheFranja.jsx` | Recibe `onJugarPvP` (`:58`); `jugar = jugarDesdeHoja(cerrar, onJugarPvP)` (`:155`): fuera el `querySelector('[data-accion="jugar-pvp"]').click()`. Fuera `data-noc-tramo` (era de NOC-1; la vara `noc` pasa a `data-noc-momento` en el tramo C). `formatos` delega en `nocheCore` (`:95-113`). La cabecera dice lo que hace: la cuenta va contra `ahora` del servidor más lo que el aparato vio pasar; del aparato solo se toma la zona. |
| `src/components/NocheHoja.jsx` | La ventana sale de `ventanaHoja` (`:72`): fuera `CUATRO_H`. «Quedan…» por `formatos.resto`. El botón «Jugar contra jugadores» pasa a `SoundButton` (`:139`), como el del lobby: suena y llama a `onJugar`. `SoundButton` ya viaja en la entrada, así que el trozo no crece por ello. |
| `src/screens/Lobby.jsx` | **Una línea** (`:268`): `<Franja onJugarPvP={onJugarPvP} />`, el mismo manejador del botón del lobby. |
| `src/styles/noche.css` | **Aditivo:** con la hoja abierta, el aviso de la racha (`.lle-rec`) y su destello (`.lle-destello`) se esconden con `visibility` (`:105-112`), la técnica de Mia y de la hoja del ⚙ (`llegada.css:264`). No se toca `RecordatorioConstancia.jsx`. |
| `src/config/textos.noc.es.js` | Fuera `noc.franja.*` (seis claves) y `noc.dia.manana` (nadie la usaba). |
| `src/lib/nocheCore.test.js` | Reescrito para NOC-2 (26 pruebas; ver abajo). |

**El contador contra la hora del servidor** ya iba así desde la lámina, y se comprobó al leerlo:
- `vista.ahora` es `local + desfaseDe(servidor, local)` al consultar (`NocheFranja.jsx:80`);
- el único `setTimeout` lo avanza con `Date.now() + desfase` (`:131`);
- al abrir la hoja se pone al día igual (`:71`);
- `visibilitychange` vuelve a consultar (`:90`).

Lo que faltaba era medirlo: lo mide `nocheCore.test.js` («el reloj del aparato no cuenta…»), y la vara
`noc` del tramo C lo mide en la app.

### Pruebas de `nocheCore` (vitest, sin red)

- Los cuatro momentos y `null`; «mañana» el viernes y «en 7 días» el sábado tras las 8 pm, con las
  cadenas reales; el día civil es el del aparato.
- El contador: «2 h 10 min», «2 h», «40 min», «1 min».
- El aparato adelantado 2 días o atrasado 3 h no cambia el momento ni el «Quedan…»; sin el desfase, sí
  cambiaría (lo afirma la prueba).
- El temporizador único.
- `diaSemana`, la hora y el rango en Chicago, Caracas, Madrid, Sídney y Tokio. «hasta la 1» en Sídney
  (frase y hoja) y «hasta las 8» en Chicago; 10, 11 y 12 siguen en plural.
- **Los cambios de hora:**
  - Chicago, 13 y 20 de marzo de 2027: 167 h, siempre las 4 pm. Ese 20 de marzo Madrid dice «10 pm a
    2 am», porque aún no ha cambiado de hora.
  - Chicago, 6 y 13 de noviembre de 2027: 169 h.
  - Madrid, 30 de octubre de 2027: la Noche cruza su cambio, va «de 11 pm a 2 am» y dura 4 h.
- `ventanaHoja` con un `proxima_hasta` de 3 h 30 min: «de 4 a 7:30 pm». La suma «+ 4 h» habría dicho 8 pm.
- `jugarDesdeHoja`: cierra y llama una sola vez, en ese orden; sin manejador, no revienta.
- Ninguna cadena de `textos.noc.es.js` nombra una ciudad, y las claves `noc.franja.*` ya no están.

**Regla 6:**
- `ventanaHoja`, `jugarDesdeHoja`, `restoTexto`, `claveUna` y la retirada de `noc.franja.*` no existían
  antes: sin el cambio, esas pruebas fallan.
- Las de día, hora y cambio de hora miden comportamiento que ya existía y que la ficha pide sellar con
  pruebas. No dicen medir un cambio.

### En la app real (Edge contra el 5173 con bypass; andamio en el scratchpad)

| Qué | 390×844 | 1920×1080 |
|---|---|---|
| Frase `semana` / `viernes` / `sabado` / `encendida` | «La Noche · sáb 4 pm · en 4 días» / «… · mañana» / «La Noche · hoy 4 pm · faltan 2 h 10 min» / «La Noche está encendida · hasta las 8 pm» | igual |
| Alto de la franja (las cuatro) | 14,63 (Δ = 0) | 22,5 (Δ = 0) |
| `top` IAS / PvP (las cuatro y `apagada`) | 485,53 / 542 | 644,5 / 729,69 |
| `data-noc-tramo` | ya no está | ya no está |
| Botón de la hoja | cierra la hoja y abre «Jugar contra jugadores» (`.sal`) por `onJugarPvP` | igual |

- **Hoja (390×844):**

  | Zona | Línea 1 |
  |---|---|
  | aparato (Chicago) | «Los sábados de 4 a 8 pm, …» |
  | Caracas | «… de 6 a 10 pm» |
  | Madrid | «… de 11 pm a 3 am» |
  | Sídney | «Los domingos de 9 am a 1 pm», «Próxima: domingo 20 de diciembre» |
  | Tokio | «… de 7 a 11 am» |

  La hoja encendida dice «Quedan 2 h 30 min». Los altos, 287,61 y 268,66, son los mismos que en los
  ajustes 8–11.
- **Aviso de racha (640×360 y 390×844):** antes de abrir, `visible`; con la hoja, `hidden` (el aviso y su
  destello); al cerrar, `visible` otra vez.

### Hallazgo del tramo, no tocado

- **H-B1 · El color de la franja el sábado y encendida.** D-1 de la lámina dice «tono pleno
  (`--text-primary`) el sábado y encendida». Medido, la franja está en `--text-muted`
  (`rgba(245,237,216,0.65)`) en los cuatro momentos. La regla de base
  `.lobby .noc-ranura .noc-franja.noc2-toque` (`noche.css:54-69`, especificidad 0,4,0) gana a la del
  momento (`:93-94`, 0,3,0).
  - **Ya era así en la lámina** que Victor selló, y este tramo no lo cambia: quitar `data-noc-tramo`
    tampoco, porque su regla de NOC-1 (`:35-36`) también perdía.
  - El peso sí sale: 700 en encendida, 500 en lo demás.
  - **Pregunta para el STOP-T:** ¿se queda como se selló, o se sube el selector del momento (una línea,
    aditiva) para el tono pleno?
- **Regla muerta:** `noche.css:35-36` (`[data-noc-tramo="dentro"/"cierra"]`) ya no casa con nada. Se
  deja, por CSS aditivo. Victor decide si se quita.

eslint **0** · `npm test` **139 archivos · 3633 en verde**.

## §3 · Tramo C · arnés y mando (16:12–16:45)

### Lo hecho

- **Un solo mando en el lobby: `?noc2=`** (la ficha: «unifica si se puede»). Se pudo.
  - `src/dev/nocheImitada.js:36` `ESTADOS_NOC` pasa a los momentos de la NOC-2: `apagada`, `semana`,
    `viernes`, `sabado`, `encendida`, `forzada` y `despues`, todos con `proxima_hasta`. La semana imitada
    es la del sábado 19-dic (antes, 12-dic).
  - `ESCENAS_NOC2` (`:57`) se arma sobre ellos.
  - `MARCA_NOCHE_IMITADA` (`:21`) es la huella de `dist/`.
  - `src/dev/billeteraFalsa.js:196` `clienteNocheImitado` lee solo `?noc2=`; el `?noc=<tramo>` del
    lobby se retira. `?noc=mano` de la mesa (`partidaImitada.js`) es otro mando y sigue.
- **Huella en la guardia de `dist/`:** `scripts/testDistSinMoldes.test.js:116`, `'ajilei:noche-imitada'`.
  Tras el `vite build`, 0 apariciones en `dist/assets/*.js`.
- **`nocheApi.test.js`**, a los estados nuevos. La primera prueba recorre ahora los siete.
- **`diagDSK noc` recableado** (`scripts/noc/noc.mjs`, cabecera `:1-66`). Las puertas del lobby son cuatro:
  - **noc-franja**, en las 8 celdas:
    - el `<button>` con `data-noc-momento` en sus cuatro valores;
    - los cinco textos de `MOMENTOS` (`:92`), escritos a mano y no sacados del núcleo;
    - el mismo alto en los cinco;
    - cabe;
    - nada se mueve (las cajas del lobby, con el `top` de los dos botones);
    - el contador con su ancho (`CONTADOR`, `:101`: «2 h 10 min», «1 h», «9 min»);
    - la llegada, apagada, y la ranura en `.lob-accion`.
    - Aparte, en 360×640 y 1366×768: los cambios en vivo, 11 → 10 min y sábado → encendida con una
      fila que corre (`:543`). En 360×640: el reloj del aparato con 2 días de más (`:581`), texto y
      «Quedan…» iguales. En 360×640: la zona de Madrid (`:613`).
  - **noc-temporizador:**
    - como mucho un `setTimeout` vivo en todo momento (`maxVivos`), también con la hoja abierta;
    - 600 s en semana, mañana y encendida, y 59–60 s el sábado;
    - tres vueltas al primer plano, tres consultas a `noche_estado`;
    - ni `setInterval`; `requestAnimationFrame` solo el de nacer la hoja;
    - apagada, 0 vivos.
  - **noc-hoja:**
    - el toque la abre: es un diálogo, cabe, y nada del lobby se mueve;
    - la ✕, `Escape` y el velo la cierran y el foco vuelve a la franja (`FORMAS_DE_CERRAR`, `:347`);
    - encendida dice «Quedan 2 h 30 min»;
    - en 360×640 y 1366×768, su botón la cierra y lleva a `.sal`;
    - con Mia presente y el aviso de racha sembrado (`recordatorioReal()` y una racha de 2), los dos
      pasan a `hidden` con la hoja y vuelven al cerrar (`:637`).
  - **noc-anim:** el latido solo en sábado y encendida y el brillo solo con la hoja encendida (lo
    lee `ANIMS`, `:189`, con `getAnimations()`, también los `::before`). En 412×915 con
    `prefers-reduced-motion`, 0 animaciones y 0 transiciones al encender y al abrir la hoja (`:676`).
  - La mesa y la victoria (noc-pastilla, noc-victoria, noc-sin) no cambian.
  - El aparato va en la zona de Chicago por CDP (`Emulation.setTimezoneOverride`, como `lle`).
- **Dos defectos de la vara, no del producto, arreglados en la primera corrida:**
  - «se corta» medía el `scrollWidth` del botón, que ahora cuenta la zona táctil `::after` (±8 px).
    Ahora se mide en el texto con «…» (`:153`).
  - La fila de 11 → 10 min tenía mal la cuenta: 57,5 s en vez de 2,5 s.
  - Además, el control `hoja-sin-cerrar` no tenía efecto, porque el bundle escribe `` `Escape` `` con
    comillas invertidas. Se reemplazan las dos formas.
- **`lec`** (`scripts/lec/lec.mjs:71`): piso nuevo `.lobby .noc2-toque .noc2-pas` a 11 px (T1, T2 y T3),
  medido 11 · 11,7 · 11. La captura del lobby de noche pasa a `?noc2=encendida` (`:156`): la frase
  más larga y en negrita.
- **`lob` y `completo`:** no se regenera ninguna referencia. Esos modos abren el lobby con el banco por
  defecto, que tiene la Noche apagada (`noche_estado` sin fila): la franja no se monta y sus capturas
  no cambian. `lob` sale verde sin tocar nada. `completo` lo lanza Victor.
- **`scripts/diagDSK.mjs:89-93`:** la línea de ayuda de `noc`.

### Varas (contra `vite preview` tras `npm run build`; el 5173 de Victor no se toca, dev en 5176+)

| Vara | Veredicto | Números |
|---|---|---|
| `diagDSK noc` | **verde**, código 0, 178 s | las 7 puertas ✓; aislamiento verde (44 contextos, 0 a Supabase) |
| `diagDSK lec` | **verde**, código 0 | 34 pisos, 17 excepciones, 4 tamaños, 57 s |
| `diagDSK lob` | **verde**, código 0 | |
| `diagDSK tut puerta` | **verde**, código 0 | |
| `diagDSK cfg` | **verde**, código 0 | |
| `diagDSK lle` | **verde**, código 0 | |
| `diagDSK humo` | **verde**, código 0, 16:48–17:09 | gate, lob, retar, rnk, suma, cfg y tienda verdes; d1d2, d3, bug y shots informativos; aislamiento verde (256 contextos, 0 a Supabase) |
| `1.8b` | **verde** | 185,8 KiB en el cable (techo 200) |

**`noc` por celda** (360×640; las demás, iguales salvo el alto):
- **noc-franja:**
  - los textos: «La Noche · sáb 4 pm · en 4 días» · «… · mañana» · «La Noche · hoy 4 pm · faltan 2 h 10 min» ·
    «La Noche está encendida · hasta las 8 pm» · «La Noche · sáb 4 pm · en 7 días»;
  - el alto, 13,75 en los 5 (14,63 en 844×390; 15,44 en 412×915 y 915×412);
  - el contador, 60,7 px en los 3;
  - los botones (top), 333,11 y 384,3, quietos;
  - Madrid: «sáb 11 pm · en 4 días» · «sáb 11 pm · mañana» · «hoy 11 pm · faltan 2 h 10 min» ·
    «hasta las 3 am» · «sáb 11 pm · en 6 días».
- **noc-temporizador:** semana 600 s · viernes 600 · sábado 60 · encendida 600 · después 600; máx. 1
  vivo; 3 vueltas, 3 consultas; rAF 1 (la hoja); apagada 0.
- **noc-hoja:** ✕ ✓, Escape ✓, velo ✓; el foco vuelve a la franja; «Quedan 2 h 30 min»; nada se mueve;
  el botón lleva a `.sal`. Mia y el aviso: visibles → con la hoja, `hidden`/`hidden` → al cerrar, Mia
  visible (el aviso ya había cumplido su tiempo).
- **noc-anim:** latido 0/0/1/1/0 (semana, viernes, sábado, encendida, después); brillo 1 solo en la hoja
  encendida. Con movimiento reducido, 0 en todo.

**`1.8b` contra la base.** Se compiló `67f65f4` en un worktree del scratchpad, con la misma vara:
- la base mide **185,6** (JS 156,7) y hoy **185,8** (JS 157,0): +0,8 KB en crudo, +0,2 KiB en el cable;
- **en la entrada no entra nada nuevo.** Se compararon todos los literales de los dos `index-*.js`,
  quitando las huellas de los trozos. El único nuevo es `onJugarPvP:s`, la línea del tramo B en
  `Lobby.jsx`;
- lo demás es el renombrado del minificador y **dos exportaciones más** de la entrada hacia el trozo
  `noche`, que ahora toma prestadas más piezas de la entrada (la lámina le añadió `atributosHoja`,
  `IconoPersonas` y el portal; la tanda, `SoundButton`). No se midió cuál de ellas abre cada una de las dos.
- 0 apariciones de `noc2`, `NocheHoja`, `ventanaHoja` o `jugarDesdeHoja` en la entrada.
- Limpieza del worktree: la unión quitada con `cmd /c rmdir`, `git worktree remove --force` y
  `prune`; `git worktree list` muestra solo `main`; `node_modules`, 156. **`.git/worktrees/base67` no
  se dejó borrar** (OneDrive, «Permission denied»): queda para Victor.

### Controles rojos (la salida, tal cual; `--sin-build`, en paralelo)

```
franja-crece    noc · ROJO · noc-franja ✗ · noc-temporizador ✓ · noc-hoja ✓ · noc-anim ✓ · … · control franja-crece
    ✗ noc-franja 360x640: el alto cambia con el momento: semana 13.75, viernes 13.75, sabado 13.75, encendida 19.75, despues 13.75
    ✗ noc-franja 1024x768: encendida: pisa nav | el alto cambia con el momento: semana 13.75, …, encendida 19.75, …
latido-siempre  noc · ROJO · noc-franja ✓ · noc-temporizador ✓ · noc-hoja ✓ · noc-anim ✗ · … · control latido-siempre
    ✗ noc-anim 360x640: semana: 1 latido(s) | viernes: 1 latido(s) | despues: 1 latido(s)
hoja-sin-cerrar noc · ROJO · noc-franja ✓ · noc-temporizador ✓ · noc-hoja ✗ · noc-anim ✓ · … · control hoja-sin-cerrar
    ✗ noc-hoja 360x640: ✕ no la cierra (locator.click: Timeout 2500ms exceeded.) | Escape no la cierra | velo no la cierra (locator.click: Timeout 2500ms exceeded.)
ranura-en-flujo noc · ROJO · noc-franja ✗ · noc-temporizador ✓ · noc-hoja ✗ · …
    ✗ noc-franja 360x640: semana mueve: .lob-marca … · .lob-cta-ia: 64.8,333.11,… → 64.8,322.64,… · .lob-cta-jugadores: 64.8,384.3,… → 64.8,373.83,…
sin-limpiar     noc · ROJO · noc-franja ✓ · noc-temporizador ✗ · …
    ✗ noc-temporizador 360x640: 21 setTimeout vivos con la hoja abierta | 12 setTimeout vivos a la vez | apagada: 22 vivos
```

Cada control pone en rojo la puerta que nombra, y en las 8 celdas. `ranura-en-flujo` también pone en
rojo noc-hoja: la misma caída de los botones se mide con la hoja abierta. Los de la mesa
(`pastilla-encima`, `sello-en-flujo`, `noche-siempre`) no se corrieron: esa parte de la vara no cambia.

### Error del ejecutor, a la vista

- Se creó por error `scripts/noc/noc.mjs.nuevo-cabeza.txt` (una línea, «placeholder»). No se puede
  borrar desde aquí: **Victor lo borra**. No va en ningún commit.

## §4 · Tramo D · corpus de Mia v1.11 y normativos (16:35–16:47)

- **Corpus que viaja** (`supabase/functions/mia/corpus.md`):
  - **B.21** (`:587`) responde «¿Qué es La Noche de AJILEI?»:
    - todos los sábados, cuatro horas;
    - cada mano entre personas suma el doble de **puntos** en «Los grandes maestros», y las
      **monedas no cambian**;
    - la hora sale en la del teléfono del jugador;
    - la frase bajo «Jugar contra jugadores» se toca y abre la hoja con la próxima (sus textos, entre
      comillas, son los de `textos.noc.es.js`).
  - Salen «hora de Chicago», «19:59» (pasa a «un minuto antes del cierre») y las frases de NOC-1.
  - **B.3** (`:116`): «la frase de La Noche, con «×2» delante; se toca para ver la próxima».
  - **B.18** (`:529`): «el doble de puntos…; las monedas no cambian».
- **Copia `docs/AJILEI_ASI-1_Corpus_v1.11.md`:** nace por `cp` de la v1.10, `cmp` idéntico. Después,
  con Edit: la cabecera (v1.11, «Qué cambió frente a la v1.10») y las mismas tres ediciones. **La v1.10
  sale del repo: Victor borra `docs/AJILEI_ASI-1_Corpus_v1.10.md`.**
- **`scripts/testFuncionMia.test.js`** (la ruta se movió, el metro se recablea):
  - la copia que compara al byte pasa a la v1.11 (`:695`);
  - prueba nueva de la v1.11 (`:673`): las cuatro ideas de la ficha, ninguna ciudad en B.21, sin las
    frases de NOC-1, y las citas de la hoja iguales a `TEXTOS_NOC_ES`;
  - los títulos pasan a v1.11.
- **El normativo de Mia** (`docs/AJILEI_ASI-1_Mia_v1.3.md` §9): la cita pasa a v1.11, con una nota
  de que la cita se pone al día sin cambiar de versión el normativo. La historia gana «→ v1.11» y las
  fuentes, «Noche v1.1».
- **`docs/AJILEI_Noche_v1.1.md`:** nace por `cp` de la v1.0, `cmp` idéntico. Con Edit:
  - la cabecera, con qué cambia la v1.1;
  - §4, `proxima_hasta`;
  - §6, reescrita: el botón, los momentos, la hora del aparato sin ciudad, el latido, la hoja, el
    temporizador, los pisos, el peso y el mando;
  - §11, INV-103 y las fuentes de NOC-2.

  `docs/AJILEI_Noche_v1.0.md` lleva arriba «> Sustituido por v1.1 — 2026-12-17», en la forma del repo.
- **`docs/AJILEI_Invariantes_v1.0.md`:**
  - **INV-103** (`:143`), nueva, con sus fuentes y vigilantes;
  - INV-92: su regla del temporizador, al día con la tanda (hasta el próximo cambio de texto; el rAF
    de la hoja), y sus vigilantes con `noc2_verificacion.sql`;
  - la fila de la Noche, a v1.1;
  - la fila de `diagDSK noc` (puertas y controles nuevos, 180 s);
  - la de `lec` (34 pisos);
  - el recuento (103 filas, 97 vigiladas);
  - la línea de «Actualizado».

  `testInvariantes` exige que en las columnas de vigilantes solo vayan entre comillas de código los
  modos, las rutas y los documentos. Se quitaron tres que no lo eran.
- **Decisión del ejecutor, para que Victor la vea (D-D1):** el corpus ya no da la hora de Chicago. Mia
  remite a la frase del lobby, que la da en la hora del jugador. La ficha pedía «the time shows in the
  player's own time», e INV-103 dice «ningún texto nombra una ciudad». Si Victor quiere que Mia diga
  «de 4 a 8 de la tarde, hora de Chicago», es una línea.

eslint **0** · `npm test` **139 archivos · 3636 en verde** (+1 la v1.11 de Mia; +1 INV-103 en
`testInvariantes`).

## §4b · El revisor (AGE-1) en el STOP-T

`revisor-ajilei` leyó el árbol entero sin conocer las conclusiones de esta tanda. Su veredicto global
fue **ROJO** por dos puntos:
1. el residuo `scripts/noc/noc.mjs.nuevo-cabeza.txt` (alcance y residuos);
2. la fila de `humo` del cuadro de varas, que entonces seguía sin resultado.

Lo demás salió en **VERDE**: protegidos, CSS aditivo, metros recableados y que los verdes sean de
verdad. Ninguna puerta de `noc.mjs` compara el núcleo consigo mismo.

**Respuesta a cada punto:**
- **El residuo:** no lo puedo borrar yo. Lo borra Victor y luego `git status --short` no debe
  mostrarlo.
- **`humo`:** su resultado está ahora en el cuadro de §3.
- **Dos comentarios desfasados, corregidos** (solo comentarios; `dist/` no cambia):
  - `src/lib/nocheApi.js:18`, donde decía `?noc=`, ahora dice `?noc2=`;
  - `src/components/NocheFranja.jsx:27` decía «ni requestAnimationFrame» y ahora nombra el rAF de la
    hoja.
- **La cabecera de `noc.mjs` (noc-hoja)** prometía que el aviso «vuelve al cerrar». Si el aviso ya
  cumplió su tiempo, eso no se mide, y la cabecera ahora lo dice. La ficha pide que se esconda con la
  hoja abierta, y eso sí se mide.
- **Anotado, no tocado:**
  - la fila de `lec` en Invariantes dice «19 excepciones» y la vara cuenta 17. Ese error es de antes de
    esta tanda;
  - `nocheCore.test.js:71-72` es casi tautológica. Lo que de verdad mide la hora del servidor es la
    celda «reloj +2 días» de `noc`;
  - la prueba de «ninguna ciudad» pasaría también con los textos de la base: es una guarda.
- **Riesgo de orden (pregunta Q-T2):** si el cliente sale antes del `db push`, `proxima_hasta` llega
  nulo. La hoja de la semana pintaría entonces el fin a partir del instante 0, con una hora falsa
  (`NocheHoja.jsx:72` y `:93`). El plan es push primero; las filas de «NOC-2 · verificación» que lo
  confirman siguen sin pegarse. ¿Basta el orden, o se quiere una guarda en la hoja (sin
  `proxima_hasta`, la línea de horas no sale)? La guarda sería código nuevo: no se hizo.

**Cierre del STOP-T (17:12):** eslint **0** · `npm test` **139 archivos · 3636** · `noc` 7/7 puertas ·
`lec` 34 pisos · `lob` · `tut puerta` · `cfg` · `lle` · `humo`, todos verdes · `1.8b` 185,8 KiB. Los
cinco controles rojos de `noc`, en rojo por lo que nombran. **Tiempo:** de 15:45 a 17:12 (≈ 1 h 27 min de
un tope de 5 h). El plan no cortó la sesión antes del STOP.

## §4c · Respuestas del rector al STOP-T (17-dic) y lo que se hizo

**«NOC-2 · verificación» contra la base real** (pegada por Victor tras el `db push` de hoy): **9/9 PASA**.
- A1: una sola versión, definer, search_path vacío, permisos; `proxima_hasta` al final.
- A2: apagada, una fila y `proxima_hasta` nula.
- A3: 04:00:00, igual a la ventana. A4: 03:30:00, miércoles 10:00–13:30.
- A5: antes, en curso, marzo 2027 (21:00Z → 01:00Z) y noviembre 2027 (22:00Z → 02:00Z).
- A6: forzada. A7: |ahora − reloj| = 0,034 s.
- A8: medido a las 16:01 de Chicago, la próxima a 7 días de pared.
- B1: la de hoy sin tocar, encendida, sáb 16:00–20:00; próxima 2026-12-19 22:00Z → 2026-12-20 02:00Z.

«NOC-1 · verificación» (22 filas) sigue sin pegarse.

**Lo que decidió el rector:**
- **Q-C1:** aceptada la propuesta B. Es el mapa del STOP-C.
- **Q-T2:** sin guarda y sin código nuevo. **Condición de publicación: `proxima_hasta` ya está en la base
  antes del cliente.** Se cumplió con el `db push` del 17-dic y las 9/9 de arriba.
- **D-D1:** se queda. Mia no nombra Chicago y remite a la frase del lobby (la misma decisión que la hoja).
- **H-B1:** se queda como se selló, con el tono apagado en los cuatro momentos. Victor lo vio en el S25.
  Anotado en `docs/AJILEI_Noche_v1.1.md` §6, fila «Tono (decisión)». La fila dice que sustituye el
  «tono pleno» de la D-1 de la lámina.
- **Regla muerta:** quitada `.lobby .noc-franja[data-noc-tramo="dentro"/"cierra"]` de `noche.css`. Viaja en
  `NOC-2 p`.
- **Invariantes:** la fila de `diagDSK lec` (§6) pasa de «19 excepciones» a **17**, que es lo que cuenta
  `LEC_EXCEPCIONES`. Una cifra, sin más.

**Segunda ronda del rector (18-dic, «sí a las dos»):** las dos notas que siguen salieron del STOP-T como
«anotado, no tocado». Ya están hechas.
- **La fila INV-88 (§2 de Invariantes)** pasa de «29 pisos» a **34** y de «19 excepciones» a **17**. Son
  las cifras que cuenta el código: `LEC_PISOS` 34 y `LEC_EXCEPCIONES` 17. Viaja en `NOC-2 d`.
- **`noche.css`:** fuera las dos reglas del tono pleno (`[data-noc-momento="sabado"/"encendida"]`, color
  `--text-primary`). Casaban, pero nunca ganaban (0,3,0 frente a 0,4,0). Queda el peso 700 de
  encendida, que sí gana. Viaja en `NOC-2 p`.

**«NOC-1 · verificación» contra la base real** (pegada por Victor): **22/22 PASA**, A1–A19 y B1–B3. A5
reconoce `proxima_hasta`. A10: encendida, día 6 de 16:00 a 20:00, mínimo 2, sin forzar, 2 probadores y 9
cambios. B1: 8 totales sin descuadre. B2: 195 líneas, 32 con noche y bien formadas, 0 de las IAS.

**Pruebas tras los cambios (18:15–18:25):**
- eslint **0** · `npm test` **139 archivos · 3636**.
- `npm run build`: el trozo NocheFranja, JS 7,98 kB y CSS 7,10 kB.
- `noc` verde, 44 contextos aislados: los mismos textos, el alto 13,75 en los cinco momentos y los CTA
  quietos.
- `lec` verde, 34 pisos.
- Ningún servidor del arnés queda vivo: en 5173 solo el de Victor (PID 34580).
- `git status --short`: 32 entradas.

**Pruebas tras la segunda ronda (18-dic, 12:40–12:45):**
- eslint **0** · `npm test` **139 archivos · 3636**.
- `npm run build`: el CSS del trozo NocheFranja baja de 7,10 a 6,98 kB; el JS sigue en 7,98 kB.
- `noc` **verde**, 44 contextos aislados, 0 celdas en falso. En cada viewport, el alto de la franja es el
  mismo en los cinco momentos.
- Sin servidores del arnés vivos; `git status --short`: 32 entradas.

**Espera:** los resultados T1–T8 de Victor; después, el mapa definitivo y el STOP-C.

## §5 · Pruebas de Victor (las rellena el rector en el STOP-T)

| Prueba | Qué | Resultado |
|---|---|---|
| T1 | La frase real entre semana («sáb 4 pm · en N días», su hora) | **sí** («La Noche · sáb 4 pm · mañana») |
| T2 | Tocar la frase → hoja centrada, X, velo | **sí** |
| T3 | El botón de la hoja lleva a jugadores, con sonido | **sí** |
| T4 | Acostado | **sí** |
| T5 | Mia: «¿Qué es La Noche de AJILEI?» | **sí** (respuesta de Mia muy buena) |
| T6 | Mia escondida con la hoja abierta | **sí** |
| T7 | El aviso de racha, escondido con la hoja | **no aplica** (no salió el aviso de racha) |
| T8 | PC en 4173: lo mismo que T1–T3 | **sí, sí, sí** |

Victor, en el S25 por red local (4173, `test1976`), 17/18-dic; cierre del STOP-T por el rector. T7 queda
cubierta solo por la vara: la celda «Mia y racha» de `noc-hoja`, con el aviso forzado.

**El hueco que cubren (lo que el arnés no mide):**
- el teléfono de verdad en su zona;
- el sonido del botón de la hoja (T3);
- el aviso de racha y Mia en un aparato real (T6, T7);
- la respuesta de Mia con la función desplegada (T5);
- la sesión real contra la base con la migración ya empujada (T1, T8: `proxima_hasta` de verdad).

Con `test1976` y sin `noche_forzar`.

**Antes, lo que hace Victor:**
1. pegar aquí las salidas de «NOC-2 · verificación» y de «NOC-1 · verificación» del SQL Editor. Hecho:
   9/9 y 22/22 PASA (§4c);
2. `npx supabase functions deploy mia --use-api --remote`. Hecho: T5 contestó;
3. `npm run build`, `vite preview` y el túnel. Fuera del sábado 19, de 16:00 a 20:00 de Chicago.

Victor ya borró `docs/AJILEI_ASI-1_Corpus_v1.10.md` (sale ` D` en `git status`),
`scripts/noc/noc.mjs.nuevo-cabeza.txt` y `.git/worktrees/base67`.

## §5b · Ajuste 12 (18-dic, 13:50–14:15; viaja en `NOC-2 p`)

**Lo pedido.** La frase de la Noche, a la misma distancia de «Jugar contra jugadores» que la que separa
los dos botones, con el mismo valor para que escale. Sin tocar los botones ni el logo. Donde no quepa
sin pisar la barra (1024×768 y 1366×768) y acostado (640×360), se queda como hoy.

**Lo hecho** (`src/styles/noche.css`, aditivo). La regla base y la de A′ no cambian. Se añaden tres
medias disjuntas con el `gap` de `.lob-accion` de `lobby.css` (`:372` y `:682`), en `--u`:

| Media | Distancia botón-frase |
|---|---|
| vertical, desde 661 de alto | 3,2 u |
| vertical, hasta 660 de alto | 2 u |
| apaisado, desde 901 de alto | 3,2 u |

En `lobby.css` no se añade ninguna variable: habría tocado la entrada. La zona táctil (el `::after`)
no se toca, así que se desplaza con la frase.

**El apaisado hasta 900 de alto se queda en 1,6 u**, y A′ en 1,8 px. Dos lecturas del ejecutor, para que
el rector las vea:
- **Acostado:** «acostado 640×360» se leyó como todo el teléfono acostado. 844×390 y 915×412 tampoco
  cambian. Cabrían (+1,6 px sobre 58 y 65 de holgura). Si el rector los quiere con la distancia, es una
  media más.
- **La banda de 521 a 749 de alto**, que la ficha no nombra. Ahí **la frase ya pisa la barra hoy**:
  1024×600 da −16,7 px y 1024×661 da −12,7 px. 1280×720 da +16,8 y 1024×749 da +31,3. Es lo que encontró la sonda, con la letra a
  22,5 de alto (`--u` = 6). Con más distancia pisaría más, así que se queda como estaba. **Es un hallazgo
  previo y está fuera de alcance:** la vara `noc` no tiene celdas en esa banda. No se comparó con la
  base. Queda anotado para una campaña futura.

**Medido** con una sonda de andamio en el scratchpad (fuera del repo), contra el dev con `?noc2=`, en los
cuatro momentos (semana, viernes, sábado, encendida). Botón-botón, botón-frase y holgura hasta la barra:

| Viewport | Antes | Después |
|---|---|---|
| 390×844 | 12,47 · 6,23 · 157,6 | **12,47 · 12,47** · 151,4 |
| 360×640 | 7,19 · 5,75 · 116,9 | **7,19 · 7,18** · 115,5 |
| 1920×1080 | 19,19 · 9,59 · 140,0 | **19,19 · 19,19** · 130,4 |
| 412×915 | 13,17 · 6,57 · 180,1 | 13,17 · 13,17 · 173,5 |
| 640×360, 844×390, 915×412, 1024×768, 1366×768 | — | sin cambio |

- En 360×640, el 7,18 frente a 7,19 es redondeo de los decimales.
- El alto de la franja y sus distancias son **iguales en los cuatro momentos** (Δ = 0).
- El `top` de los dos botones y del logo es el mismo antes y después en las nueve celdas.

**Pruebas:**
- eslint **0** · `npm test` **139 archivos · 3636**.
- `npm run build`: el CSS del trozo NocheFranja, 7,29 kB; el JS, 7,98 kB. No toca la entrada.
- `noc` **verde**, 44 contextos aislados, 0 celdas en falso.
- `lec` **verde**.
- El dev de la sonda (5193) se paró. Sin servidores del arnés vivos.
- Noche v1.1 §6, fila «Dónde», dice la distancia nueva y dónde no se aplica.

## §6 · Mapa archivo → commit (DEFINITIVO, propuesta B aceptada; STOP-C antes del primer `git add`)

**Choque con el orden de la ficha (pregunta Q-C1).** La ficha pone en `NOC-2 n` `nocheCore` y
`textos`, y en `NOC-2 p` las pantallas. Pero el `NocheFranja.jsx` de `67f65f4` importa `proximoCambio`
y `textoNoche` de `nocheCore` (`git show 67f65f4:src/components/NocheFranja.jsx`, línea 6). Esas dos
funciones salen en la tanda. Así, `n` sin `p` no pasa `vite build`, y `p` sin `n` tampoco, porque el
`NocheFranja` nuevo importa lo nuevo. **Propuesta (B):** `nocheCore` y los textos viajan con las
pantallas, y los imitados con la API. Con eso cada commit construye solo, en el orden de la ficha.
**Aceptada por el rector en el STOP-T.** Las quitas de `noche.css` (`data-noc-tramo` y el tono pleno) y el
ajuste 12 viajan en `p`. Las cifras de Invariantes (INV-88 y la fila de `lec`) viajan en `d`.

| Commit | Archivos |
|---|---|
| `NOC-2 s · servidor: noche_estado con proxima_hasta, guion NOC-2, guionesCore` | `supabase/migrations/20261217160000_noc2_proxima_hasta.sql` · `supabase/pruebas/noc2_verificacion.sql` · `supabase/pruebas/noc1_verificacion.sql` · `scripts/eco/guionesCore.mjs` · `scripts/eco/guionesCore.test.js` |
| `NOC-2 n · API e imitados: proxima_hasta, los momentos, ?noc2= único` | `src/lib/nocheApi.js` · `src/lib/nocheApi.test.js` · `src/dev/bancoImitado.js` · `src/dev/nocheImitada.js` · `src/dev/billeteraFalsa.js` |
| `NOC-2 p · pantallas: la frase tocable, la hoja, el núcleo y sus textos` | `src/lib/nocheCore.js` · `src/lib/nocheCore.test.js` · `src/config/textos.noc.es.js` · `src/components/NocheFranja.jsx` · `src/components/NocheHoja.jsx` · `src/styles/noche.css` · `src/screens/Lobby.jsx` |
| `NOC-2 a · arnés: diagDSK noc, lec, la huella de dist` | `scripts/noc/noc.mjs` · `scripts/lec/lec.mjs` · `scripts/diagDSK.mjs` · `scripts/testDistSinMoldes.test.js` |
| `NOC-2 m · Mia: corpus v1.11` | `supabase/functions/mia/corpus.md` · `docs/AJILEI_ASI-1_Corpus_v1.11.md` · `docs/AJILEI_ASI-1_Corpus_v1.10.md` (el borrado, ya hecho por Victor) · `scripts/testFuncionMia.test.js` · `docs/AJILEI_ASI-1_Mia_v1.3.md` |
| `NOC-2 d · Noche v1.1, INV-103, informes` | `docs/AJILEI_Noche_v1.1.md` · `docs/AJILEI_Noche_v1.0.md` · `docs/AJILEI_Invariantes_v1.0.md` · `docs/reportes/AJILEI_NOC-2_Lamina_Informe_v1.0.md` · `docs/reportes/AJILEI_NOC-2_Tanda_Informe_v1.0.md` |

- **Fuera de todo commit:** `laminas/noc2/` (la ficha).
- **Los 32 de `git status --short`** caen así: `s` 5 · `n` 5 · `p` 7 · `a` 4 · `m` 5 · `d` 5, más
  `laminas/noc2/` fuera. Ninguno sobra y ninguno falta.
- Cada commit se prueba aislado en el tramo E: worktree en el scratchpad, `vite build` y después
  `npm test`.

## §7 · Tramo E · los commits (18-dic, desde las 14:25)

El rector aprobó el mapa tal cual. Seis commits por ruta explícita, sin `git add -A`, `.` ni `-u`. Cada uno
se probó solo en un worktree del scratchpad, con la junction a `node_modules` y `.env.local` copiado:
`vite build` y después `npm test`.

| Commit | SHA | `vite build` | `npm test` (139 archivos) |
|---|---|---|---|
| `NOC-2 s` | `e676636` | sí | 3611 · 1 saltada |
| `NOC-2 n` | `dde64af` | sí | 3613 · 1 saltada |
| `NOC-2 p` | `38a32d9` | sí | 3632 · 1 saltada |
| `NOC-2 a` | `dcd6ef0` | sí | 3633 · 1 saltada |
| `NOC-2 m` | `d223173` | sí | 3634 · 1 saltada |
| `NOC-2 d` | el que lleva este informe | se prueba después del commit | |

- **La saltada** es la de `testBancoBandas` («faltan los 75 volcados (clon limpio)»). Los volcados no viajan
  en el repo, así que en un clon limpio se salta por diseño. En el árbol de trabajo corre: 3636.
- **`testDistSinMoldes` no falló en `n`**: no hizo falta mover nada de `a` a `n`.
- **El borrado de la v1.10**: Git lo registra en `m` como renombre (`R095`, v1.10 → v1.11).
