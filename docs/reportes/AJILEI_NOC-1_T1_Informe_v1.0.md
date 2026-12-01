# AJILEI · NOC-1 · Tanda única (T1) · La Noche de AJILEI · Informe · v1.0

- **Ficha:** `AJILEI_NOC-1_T1_v1.0.md` (rector) · **Normativos:** `docs/AJILEI_Noche_v1.0.md` (nuevo) y `docs/AJILEI_Rankings_v1.4.md` (sustituye a la v1.3) · **Contrato:** v1.7 · **Antes:** `docs/reportes/AJILEI_NOC-1_Fase0_Informe_v1.0.md` y `docs/reportes/AJILEI_NOC-1_Fase1L_Informe_v1.0.md`
- **Fechas:** del 2026-11-29 al 2026-12-01 · **Ejecutor:** Claude Code · **Base:** `d0d13f6`
- **Escrito para:** el rector y Victor
- **Estado:** STOP-C. Migración aplicada (`db push` de Victor) y función `partida` desplegada (`--use-api`). Túnel T1–T7 conforme en el S25, el Motorola y el PC. Seis commits propuestos (§8), sin `git add` hasta que Victor revise el mapa. El push es de Victor. **El interruptor de la Noche sigue apagado**; nadie lo encendió.

---

## Resumen

Los sábados de 16:00 a 20:00 de Chicago, las manos ganadas entre personas suman el doble de puntos de ranking. La mano se decide al barajar.

- **El servidor:** la ventana sale de `noche_ventana` (INV-92) y vive en una fila de parámetros, `ajustes_noche`, con cinco mandos del SQL Editor que dejan rastro. Forzar la Noche solo vale en salas de probadores. El libro gana la columna `noche` (= `puntos_base + extra`), y las dos sumas vivas la incluyen.
- **El árbitro (v1.7):** congela `manoNoche` al barajar con el `noche_min` de `leer_partida`. La vista lo publica como `noche`, y `mano_cerrada` lo lleva al libro.
- **El cliente:**
  - la franja del lobby: V1-A con A′, en su propio trozo, con un solo temporizador y sin mover nada;
  - la pastilla «Noche ×2» en la mesa;
  - el sello «×2» junto a «Puntos obtenidos», que ya llega doblado.
- **El peso:** `1.8b` queda en **180,4 KiB** (184.738 B), 171 B más que la base. El techo de la tanda era 180,5.
- **El arnés:** `diagDSK noc` tiene cinco puertas nuevas, cada una puesta en rojo una vez con su control. `lec.mapa` gana tres pisos de letra, sellados después de su rojo con 99.
- **El túnel:** T1–T7 conformes. El libro cuadra (`noche = 5`, total 10 en la mesa de 2), `noche_forzar(null)` deja las manos siguientes en 0, `noc1_verificacion` da 22/22 y MED · 13 está limpio.

---

## §1 · Tiempos

| Tramo | Cuándo | Tiempo de Claude Code | Lo que pesó |
|---|---|---|---|
| A · migración y guiones → STOP-A | 2026-11-29, 15:31–15:41 | 10 min | La migración se apoyó entera en el diseño G-α de la Fase 0 |
| B · árbitro y Contrato v1.7 → STOP-D | 2026-11-30, 12:04–12:08 | 4 min | Las 6 pruebas del árbitro y las 2 de la función |
| C · cliente, arnés, pisos e invariantes → STOP-T | 2026-11-30, 14:25–16:03 | 1 h 38 min | `diagDSK noc` con sus cinco controles en rojo, y las varas largas (`tab.resto`, 20 min; `tab.frase`, 9 min 27 s; `pvp.lm`, 8 min 24 s; `celebracion`, 8 min 18 s; `pvp.mesa`, 7 min 36 s), siempre en serie |
| D · documentos, auditoría e informe → STOP-C | 2026-12-01, 10:32–10:46 | 14 min | `rnk` y `suma` de nuevo, la auditoría con filas fabricadas y el reparto en commits |
| **Total hasta el STOP-C** | | **2 h 6 min** | |

Lo de Victor (`db push`, guion, deploy, túnel) no cuenta. Quedan por hacer los seis commits con sus aislados, que la ficha pone después del STOP-C. Con ellos, la tanda sigue muy por debajo del tope de 8 h.

---

## §2 · Lo hecho, por tramo

### Tramo A · `supabase/migrations/20261129160000_noc1_noche.sql`

| Pieza | Qué hace |
|---|---|
| `ajustes_noche` | Una fila: `encendida` (nace en `false`), `dia` (6), `desde` y `hasta` (16:00 y 20:00, hora de pared de Chicago, con `desde < hasta` y `desde ≥ 04:00`), `min_sentados` (2, de 2 a 5), `forzada_hasta` y `probadores` |
| `noche_cambios` | El rastro de cada mando |
| `noche_interruptor`, `noche_horario`, `noche_min_sentados`, `noche_forzar` (tope 4 h), `noche_probadores` | Los mandos del Editor, sin `execute` para el cliente |
| `noche_ventana(p_ahora)` | La única fuente de la ventana, interna |
| `noche_estado()` | La fila de la franja, para `authenticated`: `activa`, `desde`, `hasta`, `proxima_desde` y `ahora`. Con el forzado, solo para un probador |
| `leer_partida` | Gana `noche_min`: el mínimo si es Noche, o si está forzada y todos los asientos son probadores; nulo si no |
| `libro_puntos.noche` | `smallint not null default 0`, con el `check` `noche = 0 or (origen = 'humanos' and noche = puntos_base + extra)` |
| Las sumas | `libro_puntos_suma_total` y `semana_maestros` suman `+ noche`. `anotar_puntos_humanos` conserva el nombre y gana `p_noche`, y `aplicar_efectos` se lo pasa |

**Los guiones:**
- `supabase/pruebas/noc1_verificacion.sql`, el de Victor: 22 filas. El Grupo A cubre las definiciones, los permisos, la ventana con instantes fijos (los bordes de las 16:00 y las 20:00, las semanas de 167 y 169 h, apagada y forzada) y los mandos. El Grupo B cubre las sumas contra el libro real.
- `noc1_datos_verificacion.sql`: 9 filas, solo en PGlite.
- `rnk1a` B25 y `rnk2` suman ya `+ l.noche`.

### Tramo B · el árbitro v1.7

- `src/arbitro/partida.js`: `empezarMano` congela `estado.manoNoche`. `nocheMin` llega con la llamada, como el saldo, y no se guarda. La primera mano entra desde el sorteo por `trasVolteo`.
- `src/arbitro/vista.js`: publica `noche`, siempre booleano.
- `supabase/functions/partida/nucleo.js`: pasa `fila.noche_min ?? null`.
- El Contrato v1.7 toca §4, §7 y §9, más la cabecera y el historial.
- Las pruebas: 6 del árbitro (Noche con mínimo 2, la ventana que cierra o abre a mitad de mano, el mínimo 3, sin `nocheMin`, la reconexión) y 2 de la función.

### Tramo C · el cliente

- **C.1, lo borrado de la lámina** (informe 1-L §5):
  - el mando `src/dev/montarLaminaNoc.jsx` y su enganche de `main.jsx` (el archivo lo borró Victor, §5.2);
  - la siembra de la victoria de `useSesion`;
  - las variantes no elegidas y los atributos `data-noc-v*`;
  - la nota de la victoria.

  Las tres huellas de la lámina siguen prohibidas en `testDistSinMoldes`.
- **C.2, la franja:**
  - `src/components/NocheFranja.jsx` en `trozos.noche`, cargada en el mismo efecto que la guiada;
  - la ranura `.noc-ranura`, absoluta dentro de `.lob-accion`;
  - `src/lib/nocheApi.js`, que llama a `noche_estado()` y nunca rechaza;
  - el núcleo `src/lib/nocheCore.js`, que da el grano y el próximo cambio;
  - `src/styles/noche.css`, con A′.
- **C.3, la pastilla y la victoria:**
  - `src/components/NochePastilla.jsx` (solo la rama A, el hueco más ancho de la banda de ✕), traje en `pvp.css`;
  - el sello en `Celebracion.jsx` por `t('noc.sello')`, con la regla en `celebracion.css`;
  - `puntos.js`, `sesionCore` (`manosNoche`), `vistaAMesa` y `mesaIACore` llevan `noche` hasta la cifra.
- **C.4:**
  - `diagDSK noc` (`scripts/noc/noc.mjs`), en el perfil `completo`;
  - los tres `LEC_PISOS`;
  - INV-65, INV-66 e INV-67 ampliadas, INV-92 nueva y las filas de `diagDSK noc` y `diagDSK lec` en §6.
- **Los imitados:**
  - `?noc=<estado>` en el banco imitado (`noche_estado`, `fijarNoche`, `src/dev/nocheImitada.js`);
  - `?noc=mano` en la PvP imitada, que le da `nocheMin` 2 al árbitro real;
  - la escena nueva `final-paso`.

### Tramo D · documentos y auditoría

- `docs/AJILEI_Noche_v1.0.md`: D-1 a D-13, las horas locales, los mandos con su uso en el Editor y el calendario de encendido, la ventana, la mano de Noche, la franja, la pastilla, la victoria, la auditoría, lo que queda para después, INV-92 y las fuentes.
- `docs/AJILEI_Rankings_v1.4.md`: el bloque «Qué cambia respecto de la v1.3» y las marcas «v1.4:» en §2.6 (nuevo), §3, §4, §5, §7.4, §8.1, §10, §12, §13 y §15. La v1.3 lleva «Sustituido por v1.4» en la cabecera.
- `supabase/consultas/noc_01_auditoria.sql`: la consulta I.2 de la Fase 0, con las dos fechas en el CTE `parametros` arriba y su comentario de uso. Se declaró en `scripts/eco/consultasCore.mjs` (`CONSULTAS_NOC`) y en el README de la carpeta, porque `npm run guiones` rechaza un `.sql` sin declarar. Corre en la pasada `med_consultas` con filas fabricadas (§3).
- Invariantes: la fila de `AJILEI_Noche_v1.0.md` en §4; Rankings pasa a la v1.4 en §4 y en las citas de INV-65, INV-66, INV-67 e INV-91, e INV-92 cita además el normativo de la Noche.

---

## §3 · Las puertas en rojo a propósito

Cada puerta nueva se puso en rojo una vez antes de quedar en verde.

| Dónde | Cómo se rompió | Qué salió en rojo |
|---|---|---|
| Guiones (A) | `noche` forzado a 0 en `anotar` y `semana_maestros` sin `noche` | A9, D3, D5 y D6. La migración se restauró con el md5 idéntico |
| Árbitro (B) | `manoNoche = false` | 5 de las 6 pruebas nuevas |
| Función (B) | Sin `nocheMin` en el reloj | 1 de 101 |
| `diagDSK noc` · `noc-franja` (C) | `NOC_CONTROL=ranura-en-flujo` | Las 8 celdas: la llegada mueve los CTA entre 10,5 y 20,8 px |
| `noc-temporizador` (C) | `sin-limpiar` (`clearTimeout(` → `void(`) | Las 8 celdas: 7 temporizadores vivos |
| `noc-pastilla` (C) | `pastilla-encima` (z 30) | Las 14 celdas, por encima de las burbujas (25) |
| `noc-victoria` (C) | `sello-en-flujo` | 640×360. En 360 y 1366 el sello en línea no mueve la fila |
| `noc-sin` (C) | `noche-siempre` | `noc-sin`, y también `noc-victoria`, porque las dos comparan con la misma partida |
| `lec.mapa` (C) | Los tres pisos en 99 | Franja 11 / 11,7 / 11; pastilla 10,5 ×3 y 13,65 en T6; sello 11 ×3 y 14,3 en T6. Se sellaron con la cifra de la ficha: 11 / 10,5 / 11 |
| `noc_01_auditoria` (D) | `l.noche > 0` → `>= 0` | La mano sin Noche se cuela: 7 manos y 65 puntos, contra 6 y 60. El archivo se restauró |

**Las filas fabricadas de la auditoría:**
- la pareja A–B juega dos partidas (cuatro manos a 10 s y dos a 30 s);
- el trío A–B–C juega una partida (dos manos a 60 s);
- quedan fuera una mano con `noche = 0`, una a las 21:59Z (antes de la ventana) y otra a las 04:00Z (justo al cerrar la holgura).

La consulta devuelve dos filas: la pareja con 2 partidas, 6 manos, 60 puntos y 10 s, y el trío con 2 manos, 24 puntos y 60 s.

---

## §4 · `1.8b`

| | En el cable | En crudo |
|---|---|---|
| Base `d0d13f6` | 184.567 B | 667.250 B |
| T1 | **184.738 B (180,4 KiB)** | 667.752 B |
| Δ | +171 B | +502 B |

La entrada solo lleva el cargador `trozos.noche` y la ranura `noc-ranura` (JS y CSS). El trozo `NocheFranja` pesa 3,24 kB (1,50 kB comprimido), más 0,71 kB de CSS. Los textos de la Noche viajan en el trozo que comparten con la mesa. El tramo D no toca el bundle: solo documentos, la consulta y `scripts/`.

---

## §5 · Varas y comprobaciones

### 5.1 · Verdes

| Vara | Resultado |
|---|---|
| `diagDSK noc` | 5/5, en 97 s |
| `lec.mapa` | 33 pisos, en 51 s |
| `humo` (gate, lob, retar, rnk, suma, cfg, tienda) | verde |
| `pvp.mesa` | verde |
| `pvp.lm` | verde |
| `tab.frase` | verde |
| `tab.resto` | verde |
| `celebracion` | verde |
| `npm run guiones` | 25 migraciones, 16 guiones × 2 pasadas, `med_consultas` **15/15** (con la auditoría) |
| `testInvariantes` | 114/114 |
| vitest completo | 125 archivos, **3.282/3.282**: las 3.278 del STOP-T más 4 de la auditoría en `consultasCore` |
| eslint | limpio |

### 5.2 · Lo que pidió Victor al validar el STOP-T

- **`diagDSK rnk` y `diagDSK suma` corrieron enteros.**
  - En el humo del tramo C (2026-11-30, 14:55) corrieron las mismas funciones (`runRnk`, `runSuma`), con todas sus puertas: `rnk` 18/18 más la consola y `suma` 10/10.
  - Ese humo es anterior a los últimos cambios del tramo C, así que el 2026-12-01 se repitieron **sueltos** sobre el árbol final, cada uno con su propio `vite build`: `rnk` 18/18 más la consola (24 s) y `suma` 10/10 (58 s), los dos con el aislamiento en verde.
- **`src/dev/montarLaminaNoc.jsx`:** lo borró Victor. El permiso de borrado estaba denegado para Claude Code (`rm` y `Remove-Item`), y el tramo C solo había quitado su enganche de `main.jsx`.

---

## §6 · El túnel (STOP-T, Victor)

`npm run build` → `vite preview --host` → `cloudflared`. Antes, `noche_forzar(now() + interval '3 hours')`. Aparatos: el S25 con `test1976`, el Motorola con `ticotest2022` (PWA) y el PC con `test1976`.

| Prueba | Resultado |
|---|---|
| T1 · la franja «Noche ×2 · hasta las HH:MM» en los tres aparatos | conforme |
| T2 · el reloj del S25 dos días adelantado no cambia el texto | conforme |
| T3 · la mesa de 2 entre el S25 y el Motorola: la pastilla y la victoria doblada con el sello | conforme |
| T4 · el libro | conforme. Mesa `edb75560-3c6e-4aa1-a71f-c1c2d108fddf`: manos 1–6 con `noche = 5`, total 10, `noche_cuadra = true` |
| T5 · `noche_forzar(null)` | conforme. Mesa `6122f9d0-b30d-4980-a085-f362c7c88be3`: tres manos con `noche = 0`. La franja desaparece con el interruptor apagado (decisión del rector, §7) |
| T6 · el cuadre | conforme. `noc1_verificacion` 22/22 PASA después de las pruebas (B2: 6 líneas con `noche`, 0 de las IAS); `med_13_vigilancia` todo OK, con `medicion_invalida = 0` |
| T7 · la mesa contra las IAS | conforme: ni pastilla ni sello |

Al terminar, el interruptor está apagado y `forzada` es no.

---

## §7 · Desviaciones y decisiones de ejecución

1. **(A) `noche` se lee como booleano JSON** (`= 'true'::jsonb`), no con `::boolean`. Un valor mal formado anota 0 en lugar de tumbar la jugada (D7). Aceptada por Victor.
2. **(A) Los mandos con `smallint` llevan `::smallint` en el Editor.** Aceptada por Victor.
3. **(A, decisión del rector) T5:** con el interruptor apagado, `noche_forzar(null)` deja la franja vacía y no vuelve a «La Noche · … · en N días». T5 se da por buena así, y §A.2 no cambia.
4. **(B) `src/hooks/mesaPvPCore.js` gana `noche: false`** en la vista provisional: una prueba la compara con la del árbitro. Va en el commit del árbitro.
5. **(C) La escena nueva `final-paso`** en `src/dev/partidaImitada.js`. Sin la sesión sembrada de la lámina, «Puntos obtenidos» salía en 0. `final-paso` juega la partida delante de la mesa, y así se mide la cadena real: `vista.noche` → `finDeMano` → `puntosDeMano` × 2 → `manosNoche` → el sello. En la mesa de 2 sale 10 con el sello, y 5 sin Noche.
6. **(C) `?noc=mano` ya no pinta `noche: true` encima de la vista:** el árbitro imitado recibe `nocheMin` 2 y congela las manos él mismo.
7. **(C) La clave del sello pasa de `noc.victoria` a `noc.sello` («×2»).**
8. **(C) El recuento de Invariantes decía 90 filas desde RNK-2, que no contó la 91.** Ahora son 92 filas y 86 vigiladas.
9. **(C) `diagDSK noc` va en el perfil `completo`** (`SUELTOS_DSK`, 10 min), no en `commit`.
10. **(D) La auditoría se declaró en `consultasCore`, con prefijo propio (`NOC · 01`) y una prueba con filas fabricadas.** La ficha pedía solo el archivo, pero sin declararlo `npm run guiones` da error de instrumento.
11. **(D) La tabla de horas de Madrid corrige también a la Fase 0.** El sábado 27-mar-2027 es **22:00–03:00**: la Noche cierra a la 01:00Z, el instante exacto en que España pasa de las 02:00 a las 03:00. La Fase 0 lo daba como 22:00–02:00. Son cuatro sábados distintos del resto en 2027 (20-mar, 27-mar, 30-oct y 6-nov), no tres. Está calculado con `Intl` (`AJILEI_Noche_v1.0.md` §2).

---

## §8 · Lecciones de la tanda

1. **La mesa entre personas no se prueba por la red local (`http://IP:4173`).** Fuera de un contexto seguro, el cliente no llega a crear la partida. Se prueba solo por el túnel `https` (cloudflared). Anotado por Victor en el STOP-T.
2. **Dos `vite` dev a la vez en el mismo árbol (5173 y 5176) se rompen entre sí.** Una corrida del control `ranura-en-flujo` y otra de `lec` salieron rojas por eso, y eran rojos de instrumento: se repitieron solas. Las varas van siempre en serie.
3. **La victoria sin audio no avanza su coreografía:** los rubros se quedan en opacidad 0. El arnés da un toque en (2,2) para llevarla a su final. Además siembra `Math.random`, porque la frase de victoria al azar cambia el alto (24 px en 360×640).
4. **El temporizador de la franja solo se puede medir contra el bundle de preview:** el instrumento filtra por el nombre del trozo (`NocheFranja-*.js`) en la pila.
5. **Un piso de letra nuevo se siembra con 99, se lee su rojo y se sella** con la cifra de la ficha (molde de RNK-2).
6. El heredoc de Bash no aguanta textos largos con comillas y acentos: los scripts de edición van a archivos del scratchpad.

---

## §9 · Mapa archivo → commit (propuesto, sin `git add`)

Orden núcleo → API → arnés → pantallas → informes. Cada commit se prueba aislado en un worktree del scratchpad (unión de `node_modules`, `.env.local` copiado, `vite build` antes de `vitest run`).

| Commit | Archivos |
|---|---|
| **noc1-a · La Noche en SQL** | `supabase/migrations/20261129160000_noc1_noche.sql` · `supabase/pruebas/noc1_verificacion.sql` · `supabase/pruebas/noc1_datos_verificacion.sql` · `supabase/pruebas/rnk1a_verificacion.sql` · `supabase/pruebas/rnk2_verificacion.sql` · `scripts/eco/guionesCore.mjs` · `scripts/eco/guionesCore.test.js` |
| **noc1-b · El árbitro v1.7** | `src/arbitro/partida.js` · `src/arbitro/vista.js` · `src/arbitro/arbitro.test.js` · `supabase/functions/partida/nucleo.js` · `scripts/testFuncionPartida.test.js` · `src/hooks/mesaPvPCore.js` · `docs/AJILEI_MOT-1_Contrato_v1.0.md` |
| **noc1-c · El núcleo del cliente** | `src/lib/nocheCore.js` · `src/lib/nocheCore.test.js` · `src/lib/nocheApi.js` · `src/lib/nocheApi.test.js` · `src/lib/puntos.js` · `src/lib/vistaAMesa.js` · `src/lib/vistaAMesa.test.js` · `src/hooks/sesionCore.js` · `src/hooks/useSesion.js` · `src/hooks/mesaIACore.js` · `src/config/textos.noc.es.js` · `src/dev/nocheImitada.js` · `src/dev/bancoImitado.js` · `src/dev/billeteraFalsa.js` |
| **noc1-d · El arnés** | `scripts/noc/noc.mjs` · `scripts/diagDSK.mjs` · `scripts/arnes/nucleo.mjs` · `scripts/arnes/orquestaCore.mjs` · `scripts/lec/lec.mjs` · `scripts/testDistSinMoldes.test.js` · `src/dev/partidaImitada.js` · `src/dev/partidaImitada.test.js` |
| **noc1-e · Las pantallas** | `src/components/NocheFranja.jsx` · `src/components/NochePastilla.jsx` · `src/components/Celebracion.jsx` · `src/screens/Lobby.jsx` · `src/screens/PartidaPvP.jsx` · `src/lib/trozos.js` · `src/styles/noche.css` · `src/styles/lobby.css` · `src/styles/pvp.css` · `src/styles/celebracion.css` |
| **noc1-f · Normativos, auditoría e informes** | `docs/AJILEI_Noche_v1.0.md` · `docs/AJILEI_Rankings_v1.4.md` · `docs/AJILEI_Rankings_v1.3.md` · `docs/AJILEI_Invariantes_v1.0.md` · `supabase/consultas/noc_01_auditoria.sql` · `supabase/consultas/README.md` · `scripts/eco/consultasCore.mjs` · `scripts/eco/consultasCore.test.js` · `docs/reportes/AJILEI_NOC-1_Fase0_Informe_v1.0.md` · `docs/reportes/AJILEI_NOC-1_Fase1L_Informe_v1.0.md` · `docs/reportes/AJILEI_NOC-1_T1_Informe_v1.0.md` |

**Fuera de los commits:** `laminas/noc1/` (lo borra Victor al publicar).

**Comprobado antes del STOP:**
- los 57 archivos del árbol están en el mapa, cada uno una sola vez;
- ningún archivo de un commit importa otro que llegue en un commit posterior. Las tres excepciones aparentes (`arbitro.test.js` y `mesaPvPCore.js` importan `puntos.js` y `vistaAMesa.js`) son archivos que ya existen en la base, y lo nuevo del árbitro no usa su parte nueva.

**Respecto de la propuesta de la ficha, cambian tres cosas:**
- `mesaPvPCore` va con el árbitro (§7.4);
- los imitados (`nocheImitada`, `bancoImitado`, `billeteraFalsa`) van con el núcleo, porque las pruebas de `nocheApi` los usan;
- `partidaImitada` y su prueba van con el arnés, porque `final-paso` es su escena.

---

## §10 · Lo que queda para Victor

1. Revisar este mapa y dar el «procede» a los commits. Después, Claude Code hace los seis commits con sus aislados y empuja el respaldo `git push origin main:respaldo-noc-1` tras el primero.
2. `git push`, la ceremonia de los tres SHA y «Acerca de» en ajilei.io. Después, borrar `respaldo-noc-1` y `laminas/noc1/`, y limpiar los metadatos de `.git\worktrees` con OneDrive en pausa, quitando antes la unión.
3. **No encender la Noche todavía.** Seguir el calendario de `AJILEI_Noche_v1.0.md` §3: el 5-dic no hay Noche; en la semana del 7, el ensayo forzado y `noche_forzar(null)`; si el ensayo está bien, `noche_interruptor(true)`; el sábado 12-dic, la primera Noche; el domingo 13, la auditoría.
