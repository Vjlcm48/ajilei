# AJILEI · NOC-1 · La Noche de AJILEI · Fase 0 · Informe v1.0

**Fecha:** 2026-11-28 · **Ejecutor:** Claude Code · **Base:** `main` = `origin/main` = `d0d13f6`, árbol limpio al empezar.
**Alcance:** solo lectura. Este archivo es lo único que crea la fase y queda **sin commit**. No hubo código, migraciones, deploy ni `db push`.
**Lectura previa hecha:** `AJILEI_Rankings_v1.3.md` (§2–§5, §6.7.1, §6.11, §7.4, §8, §10, §12, §13), `AJILEI_Invariantes_v1.0.md` (INV-65, 66, 67, 84, 91), `AJILEI_Protegidos_v1.0.md` (lista v1.9, `:95-103`) y los tres informes de RNK-2.

Abreviaturas de rutas:

| Abreviatura | Ruta |
|---|---|
| `mot1_dinero` | `supabase/migrations/20261104170000_mot1_dinero.sql` |
| `med1a` | `supabase/migrations/20261116120000_med1a_eventos.sql` |
| `rnk1a` | `supabase/migrations/20261024191731_rnk1a_libro_puntos.sql` |
| `rnk2` | `supabase/migrations/20261128150000_rnk2_semana.sql` |
| `eco1d` | `supabase/migrations/20261009105658_eco1d_constancia_limites_valvula.sql` |
| `v13r` | `supabase/migrations/20261108120000_mespvp_v13_recarga.sql` |

---

## Lo que más pesa

1. **Hoy no existe ningún sello del reparto en la base (H-1).** `libro_puntos.creado_en` es la hora de la transacción que **cierra** la mano, que es justo lo que prohíbe D-6. El árbitro sí sabe cuándo baraja (`empezarMano`), pero con el reloj de la función, no con el de la base, y no lo guarda. Cualquiera de los dos caminos de G obliga a escribir algo nuevo. **Recomiendo G-α** (P-1).
2. **Farmeo:** la mesa de 2 no tiene ninguna guarda de ritmo (H-6). Una pareja de cuentas puede cerrar una mano cada 9 a 11 s. En las 4 horas de una Noche eso da del orden de **14.000 puntos**, unas 7 veces lo que suma una mesa real de 5 entera (I.1).
3. **«Forzar Noche» escribe puntos reales e imborrables** en el libro de producción (H-17). Hay que decidir si fuerza para todos o solo para las salas de las cuentas de prueba (P-3).

---

## A · Dónde nace la línea de puntos contra personas

**H-0 · Las pistas de la ficha se confirman.**
- `anotar_puntos_humanos` está en `mot1_dinero:1145-1166`, con el `insert` en `:1159-1163`.
- La llamada desde `aplicar_efectos` está en `med1a:266-276`. Es la última versión: ninguna migración posterior la redefine (comprobado con grep sobre `supabase/migrations`).
- `aplicar_efectos` corre dentro de `guardar_jugada` (`mot1_dinero:1459`).

**H-1 · A.1: la base no sabe cuándo se repartió la mano.**
- La línea nace en el `insert` de `anotar_puntos_humanos`, con `creado_en default now()` (`rnk1a:115`). Ese `now()` es el de la transacción de `guardar_jugada` que lleva el efecto `mano_cerrada`: el **cierre** de la mano.
- El efecto es `{ tipo, mano, ganador, sentados, ajilei, pilas }` (`src/arbitro/partida.js:235-242`) y no lleva hora. **Discrepancia menor con la ficha:** el efecto lleva además `pilas`.
- `partidas` solo guarda `creada_en`, `actualizada_en` (que se pisa en cada jugada, `mot1_dinero:1426`) y `terminada_en` (`supabase/migrations/20261104150000_mot1_esquema.sql:61-69`).
- `partida_asientos` no tiene horas (`mot1_dinero:299-312`).
- **El primer instante fiable de «esta mano empezó»** es `empezarMano` (`partida.js:291-310`). Ahí se llama a `startHand`, que congela `handRules` (protegido, `src/engine/gameEngine.js`), y se abre `BARAJADO` (`:307`).
  - En la base, ese instante es la transacción de `guardar_jugada` en la que `p_estado.motor.handCount` sube en uno.
  - En el árbitro es el `ahora` de esa llamada. Viene de `Date.now()` de la función (`supabase/functions/partida/nucleo.js:329`, `:175`), no de la base.
  - La única marca temporal del estado es `vencimiento.hora`, y se pisa en cada fase.

**H-2 · A.2: no hay segunda calculadora.**
- Los datos salen así:
  - `sentados` = `motor.handRules.ruleN`, congelado en `startHand` (`partida.js:239`);
  - `ajilei` = `ajileiDe(cartas del ganador, handRules)` (`partida.js:240`);
  - `puntos_base` = `p_sentados + 3` (`mot1_dinero:1161`);
  - `extra` = `public.extra_ajilei(p_ajilei)` (`rnk1a:67`).
- El `check` `libro_puntos_base_chk` (`rnk1a:136-140`) y `libro_puntos_extra_chk` (`:133`) rechazan cualquier otra cifra. Si un `check` falla, la línea no entra y se avisa, pero la mano de dinero sigue (`mot1_dinero:1164-1165`).
- La única otra pieza que calcula es el **espejo del cliente**, `puntosDeMano` (`src/lib/puntos.js:57`), que INV-65 admite (B.4).

**H-3 · A.3: la idempotencia tiene dos cerrojos.**
1. `guardar_jugada` solo acepta la versión leída + 1 (`mot1_dinero:1418`, `:1431`). Un reintento con una versión vieja no aplica efectos.
2. El libro tiene `unique (origen, mesa_id, mano)` (`rnk1a:125`) y el `insert … on conflict do nothing` (`mot1_dinero:1163`).
- Una columna `noche` que viaje **en el mismo `insert`** no toca ninguno de los dos. Si llegara un `mano_cerrada` repetido con otro `noche`, gana el primero. Eso es correcto, porque el valor está congelado al reparto.

**H-4 · A.4: el camino PvP no tiene límite de ritmo.**
- Las IAS tienen 12 fines por minuto (`rnk1a:79`, `:288-289`, §10 del normativo).
- `anotar_puntos_humanos` no tiene ninguno, y la función `partida` tampoco: el único freno es el de los mensajes, de 10 s (Contrato §2).

**H-5 · Tiempo mínimo entre dos manos en la mesa de 2** (`src/arbitro/reloj.js`, `src/config/esperas.js`).
- Una mano en la que el primero se retira en el acto, sin revelación, pasa por:
  - `BARAJADO` 1950 ms (`esperas.js:18`);
  - el primer reparto: 120 + 4 cartas × 595 × factor + 400 (`reloj.js:39-41`), que da 2900 ms en ritmo normal o 1710 ms en rápido (`FACTOR_RAPIDA = 0,5`, `src/lib/partidaRapida.js:20`);
  - una acción;
  - `MANO_SIGUIENTE` 4000 ms (`esperas.js:51`).
- Cada vencimiento lo reclama un cliente, así que hay que sumar 3 o 4 viajes de ida y vuelta de unos 0,3–0,5 s.
- **Mínimo real: unos 9,5 s en rápido y unos 10,5 s en normal.**
- La pausa de anuncio (después de las manos 7, 15, 22…, `reloj.js:60`) se cierra en cuanto nadie sigue en anuncio (`partida.js:395-397`): no frena a una pareja que se pone de acuerdo.
- No hay en la base datos de ritmo medido entre personas. Los da N-3.

---

## B · El libro y los totales

**H-6 · B.1: el esquema real del libro** (`rnk1a:112-142`).
- Columnas: `id`, `jugador_id`, `creado_en`, `origen`, `nivel`, `sentados`, `puntos_base`, `ajilei`, `extra`, `mesa_id`, `mano`.
- Diez `check`: `origen`, `nivel`, `nivel_ias`, `sentados` 2–5, `base_rango` 1–8, `ajilei`, `ajilei52`, `extra`, `base` y `mano ≥ 1`.
- Índices:
  - `unique (origen, mesa_id, mano)`;
  - `(jugador_id, creado_en)` (`rnk1a:144`);
  - `(creado_en)` (`rnk2:86`).
- Disparadores:
  - `libro_puntos_inmutable_trg`, `before update or delete` (`rnk1a:170`);
  - `libro_puntos_sin_truncate_trg` (`:175`);
  - `libro_puntos_suma_total_trg`, `after insert` (`:272`).
- **La regla del rector se puede expresar tal cual** como un `check` de fila, sin tocar `libro_puntos_base_chk`:
  ```sql
  alter table public.libro_puntos add column noche smallint not null default 0;
  alter table public.libro_puntos add constraint libro_puntos_noche_chk
    check (noche = 0 or (origen = 'humanos' and noche = puntos_base + extra));
  ```
  - El caso «`noche >= 0`» ya queda incluido, porque `puntos_base + extra ≥ 3`.
  - El tope real es 10 (8 + 2), así que `smallint` basta.

**H-7 · B.2: solo dos sitios del SQL suman la mano.**
1. **El disparador del total:** `values (…, new.puntos_base + new.extra, …)` (`rnk1a:259`). Pasa a `+ new.noche`.
2. **`semana_maestros`:** `sum(l.puntos_base + l.extra)` (`rnk2:112`). Pasa a `+ l.noche`.
- Todo lo demás lee `puntos_totales` o `semana_maestros`, y hereda la Noche sin tocarse:
  - `ranking_top`, `ranking_mio`, `mini_perfil` y `puesto_maestros` (`rnk1a:477-700`);
  - `semana_puestos`, `ranking_semana_top` y `ranking_semana_mio` (`rnk2:192-281`).
- **Ninguna RPC suma `puntos_base + extra` por su cuenta.**
- Opcional: `puntos_totales` podría ganar `noches integer` (cuántas manos de Noche) para el mini-perfil. No es necesario.

**H-8 · B.3: el relleno no rompe nada.**
- `add column … default 0` con una constante no reescribe filas ni dispara `libro_puntos_inmutable_trg`, que es `before update` de fila.
- El `check` nuevo se valida contra filas con `noche = 0` y pasa.
- Las 13 líneas de la ola 0 quedan con `noche = 0`, y `puntos_totales` no cambia.

**H-9 · B.3: tres pruebas y un espejo suman a mano y se pondrían rojos (o mentirían) en cuanto exista la primera línea de Noche.**
- `supabase/pruebas/rnk1a_verificacion.sql:687-699` (B25, «el libro cuadra»: `sum(puntos_base + extra)`, `:691`).
- `supabase/pruebas/rnk2_verificacion.sql:228`.
- `src/dev/bancoImitado.js:405` (el total) y `:535` (la semana).
- Los tres tienen que pasar a `+ noche` en la misma tanda.

**H-10 · B.4: el espejo del cliente.**
- `puntosDeMano({ origen, nivel, sentados, ajilei })` (`src/lib/puntos.js:57`) da la base más el extra.
- `puntosDelFin({ fin, nivel, contraHumanos })` (`:68`) la envuelve con `fin.vivos` (= `handRules.ruleN`) y `fin.ajilei`.
- El `fin` sale de `finDeMano(state)` (`src/lib/mesaIACore.js:186-195`), memorizado por `handCount` (`GameTable.jsx:558-563`). `useSesion` suma `puntos` si se ganó (`sesionCore.js:31-42`).
- Para D-11, sin segunda calculadora:
  - `finDeMano` añade `noche` leído del estado de la mesa;
  - `puntosDeMano` recibe `noche` y devuelve `(base + extra) × (noche ? 2 : 1)`;
  - `sesionCore` cuenta `manosNoche` para la nota.
- La regla queda en una función y espeja el `check` del SQL. Ninguno de estos archivos está protegido.

---

## C · El tiempo

**H-11 · C.1: las funciones de tiempo que ya hay.**
- `dia_chicago(ts)` = `(ts at time zone 'America/Chicago')::date`, `immutable` (`supabase/migrations/20261007144943_eco1a_libro.sql:342-347`).
- `semana_chicago(ts, atras)` suma sobre la hora de pared (`rnk2:71-79`).
- `ahora()` = `now()`, `stable`, para `authenticated` (`supabase/migrations/20260905203158_sal_a_salas.sql:300-305`, `:818`).
- Las dos RPC de la semana usan `now()` (`rnk2:236`, `:270`).
- **«¿Es Noche en t?»** se resuelve sobre la hora de pared de Chicago, igual que la semana:
  ```sql
  pared := t at time zone 'America/Chicago';
  sab   := date_trunc('week', pared) + (dia - 1) * interval '1 day';   -- ISO: 1 = lunes … 6 = sábado
  desde := (sab + hora_desde) at time zone 'America/Chicago';
  hasta := (sab + hora_hasta) at time zone 'America/Chicago';
  activa := t >= desde and t < hasta;
  ```

**H-12 · C.1: el cambio de hora nunca toca un sábado de 16:00 a 20:00.**
- El cambio es el domingo a las 02:00 de Chicago: el 14-mar-2027 y el 7-nov-2027 (comprobado con `Intl` de Node):

  | Sábado | 16:00 Chicago en UTC | 20:00 Chicago en UTC |
  |---|---|---|
  | 12-dic-2026 | 22:00Z | 02:00Z del 13 |
  | 13-mar-2027 | 22:00Z | 02:00Z del 14 (el cambio llega a las 08:00Z del 14) |
  | 20-mar-2027 | 21:00Z | 01:00Z |
  | 6-nov-2027 | 21:00Z | 01:00Z (el cambio llega a las 07:00Z del 7) |
  | 13-nov-2027 | 22:00Z | 02:00Z |

- La Noche siempre cae dentro de una sola semana de RNK-2, de lunes a domingo, y nunca la cruza.
- **Ojo:** en UTC la Noche ocupa dos fechas. El «sábado» se decide **sobre la hora de Chicago**, nunca sobre la UTC.
- Hay una trampa futura: si un día se ensancha a un domingo a la 01:00–03:00, la hora es ambigua. El `check` de parámetros debe impedirlo (P-3).
- El 12-dic-2026 es sábado.

**H-13 · C.2: la función de ventana y la invariante.**
- La función se propone en P-4.
- INV-91 cubre solo la semana: «el cliente nunca calcula la semana».
- **Hace falta una invariante hermana, INV-92** (el número siguiente libre; la última es INV-91, `docs/AJILEI_Invariantes_v1.0.md:131`): «la Noche la calcula el servidor».
- Debe dejar escrita la excepción de D-9: **un solo temporizador** de cambio de grano en la franja, frente al «sin reloj» de §8.2 de Rankings.

---

## D · Parámetros e interruptores (el molde)

**H-14 · D.1: el molde que existe.**
- `ajustes_economia` es una tabla de una sola fila: `id boolean primary key default true`, con `check (id)` (`eco1d:241-248`).
- Columnas: `tope_diario_ia`, `actualizada_en` y, desde MOT-1, `puntos_humanos` (`mot1_dinero:1093-1094`).
- RLS activo, cero políticas y `revoke all` para el cliente (`eco1d:740-746`).
- Dos rastros, cada uno de un tipo fijo:
  - `valvula_cambios (tope_antes bigint, tope_despues bigint, quien, en)` (`eco1d:260-266`);
  - `interruptor_cambios (interruptor text, antes boolean, despues boolean, quien default current_user, en default now())` (`mot1_dinero:1099-1106`).
- Los mandos son funciones `security definer` sin `execute` para `anon` ni `authenticated`: `interruptor_puntos_humanos` (`mot1_dinero:1118-1140`) y `valvula_ia`. Se corren solo en el SQL Editor.

**H-15 · D.2: los rastros de hoy no admiten horas.**
- `interruptor_cambios` solo guarda booleanos.
- Las horas (`time`), el día y `noche_min_sentados` no caben en ese molde sin ensuciarlo.
- La Noche no toca monedas (D-7), así que tampoco es «economía».
- **Lo coherente es una tabla propia de una fila con su rastro**, con el mismo molde: P-3.

**H-16 · D.3: no hay noción de administrador en la app.**
- «Solo Victor» quiere decir hoy **solo el SQL Editor**: la función se revoca a `public`, `anon` y `authenticated`, como `ajuste_admin` (`supabase/migrations/20261007144943_eco1a_libro.sql:740`, `:796`).
- `quien` queda como `current_user` (`postgres` en el Editor).
- La lectura del cliente necesita una RPC propia con `grant execute … to authenticated` que devuelva solo lo justo.

**H-17 · D.3: «forzar Noche» no es una prueba aislada.**
- Con la base real, una mano forzada escribe una línea `noche > 0` **imborrable** (`libro_puntos_inmutable`, `rnk1a:155-176`) y sube el ranking de quien juegue en ese momento.
- Si se fuerza para todos, cualquier tester sentado a esa hora cobra doble de verdad.
- Decisión para el rector: P-3.

**H-18 · D.4: el «ahora» se puede inyectar.**
- `semana_chicago` ya recibe el instante por argumento, y PGlite lo prueba con fechas fijas (`supabase/pruebas/rnk2_verificacion.sql`, A8–A13).
- La función de ventana debe recibir `p_ahora timestamptz`. Las RPC la llaman con `now()`, y los guiones con 2026-12-12 15:59/16:00/19:59/20:00 Chicago y con las semanas de 167 y 169 h.

---

## E · El lobby

**H-19 · E.1: la disposición del lobby.**
- El lobby es `src/screens/Lobby.jsx` con `src/styles/lobby.css`.
- `main.lobby` es una rejilla `auto 1fr auto` con `height: 100dvh` y `overflow: hidden` (`lobby.css:124-143`). **Un cuarto hijo directo caería en una fila implícita.**
- Orden en vertical:
  1. `BarraSuperior` (`Lobby.jsx:182-204`);
  2. `.lob-centro`, con la marca y `.lob-accion` (los CTA de IAS y de jugadores, `max(44px, 11u)`);
  3. `.lob-nav` (Rankings, Tienda, Cómo se juega).
- Holgura medida entre el fondo del CTA de jugadores y la nav (`docs/reportes/AJILEI_AJF-1_Informe_v1.0.md:170-181`):
  - 360×640: **136,4 px**;
  - 640×360: **69,2**;
  - 844×390: 79,7;
  - **1024×768 y 1366×768: solo 17,5 px.**
- **Una franja de 24–28 px en flujo no cabe a 1024/1366×768 sin compactar algo.** La lámina tiene que medirlo, y es el riesgo de D-9.
- En apaisado (≤ 520 de alto) `.lob-centro` pasa a fila (`lobby.css:687-697`). Ahí la franja tendría que ir dentro de `.lob-accion`, que es grid.
- En esa zona vive el toast, `fixed` a `bottom: 22u` y `z-index: 5` (`lobby.css:566-582`).
- El lobby no usa `escala.css` (`src/styles/escala.css:6-11`).

**H-20 · E.2: el núcleo de «Cierra en…» no sirve tal cual.**
- `desfaseDe(servidorMs, localMs)` (`src/screens/rankingsVentanaCore.js:49-51`) **sí** se reutiliza.
- `textoCierra` (`:64-70`) no:
  - sus claves `rnk.cierra.*` están fijas;
  - no tiene grano de minutos;
  - su mínimo de 2 días es deliberado.
- Además, importar `rankingsVentanaCore` desde el lobby lo metería en la entrada (`:7-10`).
- **Propuesta:** un núcleo hermano, `src/lib/nocheCore.js`, puro y probado en vitest:
  - `desfase`;
  - `textoNoche(estado, ahoraMs)`, con el grano días → horas → minutos, sin segundos, y los textos «La Noche: sáb 18:00», «En 2 días», «En 5 h», «En 25 min», «Ahora · ×2 hasta las 22:00»;
  - `proximoCambio(estado, ahoraMs)`, el instante en que el texto cambia, para el único temporizador.
- La hora local se pinta con `Intl.DateTimeFormat` **desde el instante del servidor** y solo se muestra: nunca decide nada.

**H-21 · E.3: temporizadores del lobby hoy.**
- **Ningún `setInterval`** y **ningún `visibilitychange`** propio del lobby. Los que hay son de `App.jsx:621` y `useBilletera.js:125`.
- `setTimeout`:
  - el toast (`Lobby.jsx:144`);
  - el toast de la hoja (`HojaConfiguracion.jsx:133`);
  - los fundidos de sonido (`useSounds.js:190-279`).
- `requestAnimationFrame` de `useAvisoSaldo` (`:64-89`), solo con aviso, y de la hoja (`HojaConfiguracion.jsx:99`).
- `requestIdleCallback` de las precargas (`cargarMesa.js:118-122`).
- La franja añadiría **un** `setTimeout` (P-5).

**H-22 · E.4: el peso.**
- El lobby **va en la entrada** (`App.jsx:5`; `scripts/testEntradaLigera.test.js:105`).
- `1.8b` = 180,2 KiB (`docs/reportes/AJILEI_RNK-2_T1_Informe_v1.0.md:19`), con un techo de 200 (`scripts/arnes/pesoCore.mjs:21`).
- Hay un molde de pieza diferida montada desde el lobby: `PuertaGuiada` (`Lobby.jsx:117-122`). Sus textos van en su diccionario (`textos.rnk.es.js`, `textos.tut.es.js`; `sumarTextos`, `src/config/textos.js:46-57`, INV-84).

---

## F · La mesa

**H-23 · Los 7 protegidos** (`docs/AJILEI_Protegidos_v1.0.md:95-103`):
- `gameEngine.js`, `aiPlayer.js`, `deck.js` y `pozos.js` (en `src/engine/`);
- `src/config/seatLayouts.js`;
- `opponentPanel.css` y `gameTable.css` (en `src/styles/`).
- `GameTable.jsx`, `PartidaPvP.jsx`, `pvp.css`, `transicion.css` y `src/arbitro/*` **no** están protegidos.

**H-24 · F.1: las capas flotantes de hoy** (las monta `PartidaPvP.jsx:202-231`).

| Capa | Montaje | z |
|---|---|---|
| Sorteo (`SorteoMesa.jsx:196`) | `fixed`, hermana de la mesa | 150 (`pvp.css:56-59`) |
| «Mano N · Es Mano X» (`TransicionMano.jsx:97-105`) | Portal a `.game-table-screen` | 140 (`transicion.css:6-8`) |
| Espera de anuncio (`AnuncioPvP.jsx:37-56`) | Portal | 130 (`pvp.css:303-306`) |
| Recarga PvP (`RecargaPvP.jsx:94-191`) | Portal | 120/121 (`pvp.css:227-268`) |
| Anuncio propio | Sin portal | 60 (`pvp.css:8-11`) |
| Burbujas de mensajes (`MensajesMesa.jsx:189-232`) | Portal, con el ancla en `.opp-panel, .ai-zone` (`:103`) | 25 (`gameTable.css:5806`) |
| `.voz2-capa` | — | 20 (`voz2.css:147-149`) |
| Crónica (`.game-message`) | Dentro del óvalo | No sirve |

- Las dos vías de render:
  - mesas de 5/4/3: `<OpponentPanel>` (`GameTable.jsx:2314`);
  - mesa de 2: `<section className="ai-zone">` (`:2208`).
- **El sitio sin tocar protegidos:** un componente nuevo, `NochePastilla`, montado en `PartidaPvP.jsx` junto a `MensajesMesa` y con portal a `.game-table-screen` (el patrón de `TransicionMano`).
  - Usaría las coordenadas de `getBoundingClientRect` corregidas con `aPropios(…, escalaActual())`, como `RecargaPvP.jsx:44-47`, por el `zoom` sobre `#root` (`escala.css:15,32`).
  - Su CSS iría en `pvp.css`.
  - Su **z, entre 21 y 24**: por encima de `.voz2-capa` y **por debajo** de las burbujas de mensajes, la recarga, el anuncio, la transición y el sorteo. Así nunca tapa nada que pida un gesto.

**H-25 · F.2: no hay medida de 360×640 para la mesa PvP.**
- `diagDSK pvp` solo mide 412×915, 915×412, 1366×768, 1920×1080 y 1024×768 (`scripts/pvp/pvp.mjs:37-43`).
- Lo que hay de 360×640 viene de PAN-1 (`docs/reportes/AJILEI_PAN-1_Fase0_Informe_v1.0.md:193-214`):
  - en la mesa de 5, la cabecera ⋮ y ✕ ocupa y 12..44, los rivales llegan hasta 114+114 y el óvalo mide 96 px;
  - en la mesa de 2, la cabecera mide 32 (14..46) con `.table-title` y `.hand-badge` a la izquierda y `.header-right` a la derecha (`gameTable.css:3929-3932`).
  - entre el óvalo y el área humana hay 2 px.
- En 640×360 quedan unos 24 px bajo los multiplicadores (PAN-1 `:586`).
- **El único hueco plausible es la banda de la cabecera, entre ⋮ y ✕.** Hace falta una sonda nueva en la lámina, en las cuatro celdas: 5 y 2, vertical y horizontal.

**H-26 · F.3: cómo se entera la mesa.**
- El cliente no recibe `mano_cerrada`, que es un efecto para la base (`nucleo.js:231-239`).
- Lee su fila de `partida_vistas` con RLS, por la política `partida_vistas_select_propia` (`supabase/migrations/20261104150000_mot1_esquema.sql:96-99`).
- Esa fila la arma `vistaDe` (`src/arbitro/vista.js:100-127`), que ya lleva `handRules` entero (`:116`) y `handCount`. En el cliente la consumen `mesaPvPCore` y `vistaAMesa` (`vistaAMesa.js:64`, `:131`).
- **La marca tiene que viajar en la vista.** Una consulta aparte no serviría: tendría que decidir con otro reloj y podría discrepar de la mano.

**H-27 · F.4: la victoria.**
- `PantallaVictoria puntos={sesion.puntos}` (`GameTable.jsx:2611-2620`) llega a `TarjetaResumen`: `<dt>Puntos obtenidos</dt>` (`Celebracion.jsx:302`, `:395`).
- La cifra es la suma de `puntosDelFin` mano a mano (H-10). Con `noche` en el `fin` llega ya doblada, y la nota «Noche ×2» sale si `sesion.manosNoche > 0`.
- La cifra pintada sigue siendo el espejo y no una lectura del libro, como hoy.

---

## G · El contrato del árbitro (la decisión grande)

**H-28 · El árbitro y la función comparten código.** `supabase/functions/partida/nucleo.js:19-22` importa `src/arbitro/index.js`. El Contrato vigente es la **v1.6** (`docs/AJILEI_MOT-1_Contrato_v1.0.md:1`, `:18`; el archivo se llama v1.0). No hay una cadena de versión en el código.

### G-α · El árbitro congela el indicador al barajar

- **Qué cambia:**
  - `leer_partida` devuelve además `noche_min smallint`: nulo si en el `now()` de la base no es Noche (o el interruptor está apagado), o el mínimo de sentados si lo es. Es un `drop` y `create` (`v13r:208-234`) con los permisos vueltos a dar.
  - `nucleo.js` lo pasa con la hora (`{ ahora, saldos, nocheMin }`, `:175`).
  - `empezarMano` (`partida.js:291`), tras `startHand`, congela `estado.manoNoche = nocheMin != null && motor.handRules.ruleN >= nocheMin`.
  - `vistaDe` publica `noche: !!estado.manoNoche`.
  - `cerrarMano` añade `noche` a `mano_cerrada`.
  - `aplicar_efectos` pasa `coalesce((v_e->>'noche')::boolean, false)` a `anotar_puntos_humanos`, que pasa de cinco a seis argumentos con `drop` y `create`, y escribe `noche = case when p_noche then base + extra else 0 end`.
- **Archivos:**
  - `src/arbitro/partida.js`, `vista.js` y `arbitro.test.js`;
  - `supabase/functions/partida/nucleo.js` y `scripts/testFuncionPartida.test.js`;
  - el Contrato, que pasa a v1.7 (§4 la vista, §7 el efecto);
  - la migración.
- **Deploy:** primero la migración y después la función `partida`.
  - Con la migración puesta y la función vieja, la columna nueva de `leer_partida` se ignora y `mano_cerrada` llega sin `noche`, que el `coalesce` convierte en `false`. Es coherente.
  - Una mano en vuelo durante el deploy tiene un estado sin `manoNoche` y queda en `false`, en la mesa y en el libro a la vez.
- **Reconexión:** el valor está en `estado`, que se guarda, y la vista se rehace desde él. No hay forma de que la marca y el libro discrepen, porque los dos salen del mismo campo.
- **Lo que decide la ventana:** SQL, con el `now()` de la base (INV-92). El árbitro solo congela.
- **Prueba:** vitest del árbitro (una mano repartida a las 19:59 conserva `noche` aunque cierre a las 20:01; una repartida a las 20:00 no la tiene; la vista la refleja; con 1 sentado no aplica), el guion de PGlite y el túnel con 2 o 3 aparatos y «forzar Noche».
- **Costo:** unos 45–60 min más que G-β, por el árbitro, la función y el Contrato. El túnel hace falta igual por la pastilla.

### G-β · La base congela por un sello de reparto, sin tocar el árbitro

- **Qué cambia:**
  - No hay ningún sello que reutilizar (H-1).
  - `guardar_jugada` (`mot1_dinero:1397-1466`) tendría que comparar `p_estado->'motor'->>'handCount'` con el guardado y, cuando sube, insertar `partida_manos (sala_id, mano, repartida_en now(), sentados, noche)`.
  - `aplicar_efectos` leería `noche` de esa fila.
  - Para la pastilla, el propio SQL **reescribiría la vista** del árbitro: `vista || jsonb_build_object('noche', …)` en el `update` de `partida_vistas` (`mot1_dinero:1447-1451`).
- **Deploy:** solo la migración. El Contrato no cambia en código, aunque la vista ganaría un campo que el árbitro no escribe.
- **Riesgos:**
  1. La base pasa a leer la **forma interna del motor** (`motor.handCount`, `motor.handRules.ruleN`). Un cambio de nombre en el motor (protegido, pero vivo) rompería la Noche en silencio.
  2. Aparece un **segundo escritor de la vista**, contra «el árbitro arma la vista campo a campo» (`vista.js:2-3`).
  3. Se toca la función más caliente de la mesa (el cerrojo de versión) para un rasgo de puntos.
  4. La primera mano de la partida nace en la transacción del sorteo y hay que cuidarla aparte.
- Mano en vuelo y reconexión: bien si se hace bien (sin fila, `false`).

**Recomendación: G-α.**
- Mantiene una sola fuente del estado de la mano (el árbitro) y una sola fuente de la ventana (SQL).
- No acopla la base a la forma del motor ni crea un segundo escritor de la vista.
- El costo extra es pequeño, porque el túnel hace falta igual.

---

## H · Pruebas y arnés

**H-29 · H.1: lo que ya cubren las pruebas.**
- `diagDSK rnk` tiene las **18 puertas** que dice la ficha (`scripts/rnk/rnk.mjs`): `rnk-2col`, `abre`, `banda`, `bandera`, `cierra`, `desplaza`, `escala`, `fila`, `fin`, `fresco`, `nohay`, `oro`, `perfil`, `propio`, `semana-vacia`, `uuid`, `ventana` y `vino`. Cubren la pantalla, pero no la cifra de la Noche.
- `diagDSK suma` es el intersticial de SumaMente (`scripts/arnes/nucleo.mjs:213`). No toca la Noche.
- Los guiones de PGlite (`scripts/eco/guionesCore.mjs:20-31`) que tocan esto son `rnk1a` (37 filas, B25), `mespvp8` (14), `med1a` (36), `rnk2` (22) y `rnk2_datos` (9).
- **Ojo con `med1a_verificacion.sql:192` y `mespvp8_verificacion.sql:97`:** comprueban el cuerpo de `aplicar_efectos` con `prosrc like '%anotar_puntos_humanos%'`. Siguen en verde si se conserva el nombre.
- Faltan puertas nuevas: P-9.

**H-30 · H.2: cómo se finge el reloj.**
- En el cliente:
  - `rnk-cierra` ya adelanta el reloj del teléfono dos días y comprueba que nada se mueve;
  - el banco imitado sirve la semana con `?rnk=` (`src/dev/bancoImitado.js:161-183`);
  - para la Noche: `?noc=antes|dentro|despues|apagada` en el banco imitado, más la vista imitada de PvP con `noche` (`partidaImitada`).
- En SQL: `p_ahora`.
- En la base real: «forzar Noche».

**H-31 · H.3: lo que la Noche no puede romper.**
- Las consultas guardadas de MED no leen `libro_puntos` (grep sobre `supabase/consultas/`: ninguna lo nombra).
- El cuadre del dinero de MES-PvP (`neto_mesa` y `neto_jugador_mesa`, `v13r:41-71`) lee solo `movimientos`.
- **La Noche no escribe en `movimientos`:** `anotar_puntos_humanos` solo inserta en `libro_puntos`. Leído, no supuesto: no cambia monedas.
- Lo que mentiría está en H-9.

**H-32 · H.4: no hace falta un evento nuevo.**
- El libro ya dice qué manos fueron de Noche (`noche > 0`, con fecha, partida y mano).
- Un evento `noche_*` duplicaría el dato.
- Además, `med_13_vigilancia.sql:10-16` avisa «MIRAR» de todo tipo sin filas en 7 días, y un evento semanal saldría en falso casi todos los días.
- Si se quiere medir la franja, el evento más barato sería `noche_franja_toque` por `registrar_evento`, cuya lista blanca vive en `med1a:163`. **Recomiendo no hacerlo ahora.**

---

## I · Riesgo de farmeo

**I.1 · Estimación** (con H-5; sin datos reales de ritmo hasta N-3).

| Caso | Manos en 4 h | Puntos por mano | Total en la Noche |
|---|---|---|---|
| Pareja en mesa de 2, ritmo rápido, retiro en el acto (~9,5 s) | ~1.500 | 5 + 5 = 10 | **~15.000** (sin Noche, ~7.500) |
| Pareja en mesa de 2, ritmo normal (~10,5 s) | ~1.370 | 10 | **~13.700** |
| Mesa real de 5 (ola 0: 13 manos en ~25 min, ~1,9 min por mano) | ~125 | 8 + 8 = 16 | **~2.000** repartidos entre cinco (~400 cada uno) |

- **Conclusión:** una pareja que farmea saca unas 7 veces lo que suma una mesa real **entera**, y unas 35 veces lo de un jugador real.
- El riesgo existe ya sin la Noche (×1), y la Noche lo dobla.
- Los límites prácticos:
  - en la mesa de 2 el perdedor sangra el ante, así que la pareja tiene que alternar quién gana o recargar;
  - al quebrar uno, la partida termina y hay que volver a abrir sala;
  - `partida_asientos.manos` es `smallint` (`supabase/migrations/20261114120000_mespvp_sub8_consulta_pvp_manos.sql:34`) y aguanta.

**I.2 · La consulta de auditoría** (después de crear la columna `noche`; nombres verificados en `rnk1a:112-142`, `mot1_dinero:299-312` y `profiles.username`).
- `partida_asientos` no se borra nunca: ninguna migración hace `delete` de `salas`, `partidas` ni `partida_asientos`. Al borrar una cuenta, `uid` pasa a nulo.
- **Qué falta para auditar:** el libro no guarda **cómo** se ganó la mano (si el rival se retiró en el acto). Solo da el **ritmo** (la distancia entre las líneas de una partida). Con el ritmo y la pareja basta para detectar el patrón.

```sql
-- NOC-1 · Auditoría de una Noche. Cambiar las dos fechas (hora de Chicago).
with ventana as (
  select timestamp '2026-12-12 16:00' at time zone 'America/Chicago' as desde,
         timestamp '2026-12-12 20:00' at time zone 'America/Chicago' + interval '2 hours' as hasta -- holgura: la mano repartida a las 19:59 cierra después
),
n as (
  select l.*
    from public.libro_puntos l, ventana v
   where l.origen = 'humanos' and l.noche > 0
     and l.creado_en >= v.desde and l.creado_en < v.hasta
),
mesa as (   -- quiénes estaban sentados en cada partida con manos de Noche
  select a.sala_id,
         array_agg(coalesce(p.username, '(borrada)') order by coalesce(p.username, '')) as sentados,
         count(*) as asientos
    from public.partida_asientos a
    left join public.profiles p on p.id = a.uid
   where a.sala_id in (select distinct mesa_id from n)
   group by a.sala_id
),
por_mesa as (  -- una fila por partida: manos, puntos y la mediana de segundos entre manos seguidas
  select r.mesa_id, count(*) as manos, sum(r.pts) as puntos,
         percentile_cont(0.5) within group (order by r.seg) filter (where r.seg is not null) as seg_mediana
    from (select n.mesa_id, n.puntos_base + n.extra + n.noche as pts,
                 extract(epoch from n.creado_en - lag(n.creado_en) over (partition by n.mesa_id order by n.mano)) as seg
            from n) r
   group by r.mesa_id
),
ganadores as (  -- quién ganó cuántas, por partida
  select x.mesa_id, string_agg(coalesce(p.username, '(borrada)') || ':' || x.c, ', ' order by x.c desc) as lista
    from (select mesa_id, jugador_id, count(*) as c from n group by mesa_id, jugador_id) x
    left join public.profiles p on p.id = x.jugador_id
   group by x.mesa_id
)
select m.sentados                     as grupo,
       m.asientos,
       count(*)                       as partidas,
       sum(pm.manos)                  as manos_noche,
       sum(pm.puntos)                 as puntos_totales,
       round(min(pm.seg_mediana)::numeric, 1) as seg_mediana_mas_rapida,
       string_agg(g.lista, ' | ')     as ganadores_por_partida
  from por_mesa pm
  join mesa m      on m.sala_id = pm.mesa_id
  left join ganadores g on g.mesa_id = pm.mesa_id
 group by m.sentados, m.asientos
 order by puntos_totales desc;
```

Señales de abuso: `asientos = 2`, `seg_mediana` por debajo de unos 20 s, y el mismo grupo en muchas partidas seguidas. La consulta se guardaría como `supabase/consultas/noc_01_auditoria.sql` en la tanda; aquí no se crea.

---

## N · Consultas para el SQL Editor de Victor (solo lectura)

Nombres verificados contra las migraciones. Nada de esto escribe. `explain analyze` ejecuta la consulta, pero solo lee.

**Comprobación:** N-0 a N-5 y la auditoría I.2 corrieron sin errores en PGlite, fuera del repo, en el scratchpad de la sesión, sobre un esquema mínimo copiado de las migraciones, con una pareja de 30 manos a 10 s. I.2 devolvió 2 asientos, 30 manos, 300 puntos y una mediana de 10 s. Las consultas de catálogo solo se comprobaron como sintaxis.

**N-0 · La hora del servidor y el próximo sábado a las 16:00 de Chicago**
```sql
select now()                                         as ahora_utc,
       current_setting('TimeZone')                   as zona_sesion,
       now() at time zone 'America/Chicago'          as pared_chicago,
       public.dia_chicago(now())                     as dia_chicago,
       s.desde                                       as lunes_semana,
       case when (s.desde at time zone 'America/Chicago' + interval '5 days 16 hours') at time zone 'America/Chicago' > now()
            then (s.desde at time zone 'America/Chicago' + interval '5 days 16 hours') at time zone 'America/Chicago'
            else (s.desde at time zone 'America/Chicago' + interval '12 days 16 hours') at time zone 'America/Chicago'
       end                                           as proximo_sabado_16_chicago,
       timestamp '2026-12-12 16:00' at time zone 'America/Chicago' as primera_noche_desde,
       timestamp '2026-12-12 20:00' at time zone 'America/Chicago' as primera_noche_hasta,
       timestamp '2027-03-13 20:00' at time zone 'America/Chicago' as cst_ultimo_sabado,
       timestamp '2027-03-20 16:00' at time zone 'America/Chicago' as cdt_primer_sabado
  from public.semana_chicago(now(), 0::smallint) s;
```

**N-1 · La estructura real de `libro_puntos`**
```sql
select column_name, data_type, is_nullable, column_default
  from information_schema.columns
 where table_schema = 'public' and table_name = 'libro_puntos'
 order by ordinal_position;

select conname, pg_get_constraintdef(oid) as definicion
  from pg_constraint where conrelid = 'public.libro_puntos'::regclass order by conname;

select indexname, indexdef from pg_indexes
 where schemaname = 'public' and tablename in ('libro_puntos', 'puntos_totales');

select tgrelid::regclass as tabla, tgname, pg_get_triggerdef(oid) as definicion
  from pg_trigger
 where tgrelid in ('public.libro_puntos'::regclass, 'public.puntos_totales'::regclass) and not tgisinternal;
```

**N-2 · Las definiciones vigentes.** `puntos_totales` es una tabla: lo que suma es la función del disparador, `libro_puntos_suma_total`.
```sql
select p.proname, pg_get_function_identity_arguments(p.oid) as args, pg_get_functiondef(p.oid) as definicion
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public'
   and p.proname in ('anotar_puntos_humanos', 'aplicar_efectos', 'libro_puntos_suma_total',
                     'semana_maestros', 'puntos_humanos_encendidos', 'leer_partida')
 order by p.proname;
```

**N-3 · Las líneas contra humanos y el ritmo real**
```sql
-- Resumen
select count(*) as lineas, count(distinct mesa_id) as partidas, count(distinct jugador_id) as ganadores,
       min(creado_en) as primera, max(creado_en) as ultima
  from public.libro_puntos where origen = 'humanos';

-- Segundos entre dos manos SEGUIDAS de una misma partida (solo mano n y n+1)
with l as (
  select mesa_id, mano, sentados, creado_en,
         lag(mano)      over (partition by mesa_id order by mano) as mano_ant,
         lag(creado_en) over (partition by mesa_id order by mano) as en_ant
    from public.libro_puntos where origen = 'humanos'
)
select sentados, count(*) as pares,
       round(min(extract(epoch from creado_en - en_ant))::numeric, 1)                                         as seg_min,
       round((percentile_cont(0.1) within group (order by extract(epoch from creado_en - en_ant)))::numeric, 1) as seg_p10,
       round((percentile_cont(0.5) within group (order by extract(epoch from creado_en - en_ant)))::numeric, 1) as seg_mediana,
       round(max(extract(epoch from creado_en - en_ant))::numeric, 1)                                         as seg_max
  from l where mano_ant = mano - 1
 group by sentados order by sentados;

-- Cuándo se juega entre personas (día ISO y hora de Chicago): ¿hay vida el sábado 16–20?
select extract(isodow from creado_en at time zone 'America/Chicago') as dia,
       extract(hour   from creado_en at time zone 'America/Chicago') as hora, count(*) as manos
  from public.libro_puntos where origen = 'humanos'
 group by 1, 2 order by 1, 2;
```

**N-4 · El molde con sus datos**
```sql
select * from public.ajustes_economia;
select * from public.interruptor_cambios order by en desc limit 10;
select * from public.valvula_cambios     order by en desc limit 10;
```

**N-5 · El peso de la semana hoy.** `ranking_semana_*` devuelve cero filas en el Editor (`auth.uid()` es nulo), así que se mide la pieza que suma:
```sql
select count(*) as lineas_libro, count(*) filter (where creado_en >= (select desde from public.semana_chicago(now(), 0::smallint))) as lineas_semana
  from public.libro_puntos;

explain (analyze, buffers)
select * from public.semana_puestos('maestros',
  (select desde from public.semana_chicago(now(), 0::smallint)),
  (select hasta from public.semana_chicago(now(), 0::smallint)));
```
`+ noche` no añade ningún `join`: es una columna más de la misma fila. N-5 da la línea base para compararla después.

---

## Recomendaciones

**P-1 · El camino de G: G-α** (§G).
- El árbitro congela `manoNoche` al barajar, con la ventana decidida por SQL en `leer_partida`.
- La marca viaja en la vista y en `mano_cerrada`, y el Contrato pasa a la v1.7.
- *Riesgo:* el deploy en dos pasos (migración y después la función). Es bajo, porque el `coalesce` lo hace compatible en los dos sentidos.

**P-2 · La columna y sus efectos.**
- `noche smallint not null default 0` con `libro_puntos_noche_chk check (noche = 0 or (origen = 'humanos' and noche = puntos_base + extra))` (H-6).
- `libro_puntos_suma_total`: `puntos_base + extra + noche` (`rnk1a:259`).
- `semana_maestros`: `sum(puntos_base + extra + noche)` (`rnk2:112`).
- `anotar_puntos_humanos(…, p_noche boolean)` con `drop` y `create`, y los permisos vueltos a quitar (lista de `mot1_dinero:1616`).
- Nada más en las RPC (H-7).
- En la misma tanda, el espejo y las pruebas de H-9.
- *Riesgo:* bajo. El relleno es trivial (H-8).

**P-3 · Los parámetros.**
- Tabla propia de una fila, `ajustes_noche`, con:
  - `id boolean pk check (id)`;
  - `encendida boolean not null default false` (el interruptor maestro);
  - `dia smallint not null default 6` (ISO), `desde time default '16:00'`, `hasta time default '20:00'`, con `check (desde < hasta and desde >= '04:00')` para que no cruce la medianoche ni toque el cambio de hora;
  - `min_sentados smallint not null default 2` con `check between 2 and 5`;
  - `forzada_hasta timestamptz` (nulo = sin forzar);
  - `actualizada_en`.
- Rastro `noche_cambios (id, campo text, antes jsonb, despues jsonb, quien default current_user, en default now())`.
- Mandos solo para el Editor, revocados a `anon` y `authenticated`: `noche_interruptor(boolean)`, `noche_horario(dia, desde, hasta)`, `noche_min_sentados(n)` y `noche_forzar(p_hasta timestamptz)`, este último con un tope de unas 4 h para que no se olvide encendido.
- **Decisión que necesito del rector (H-17):** «forzar» **global** (más simple, pero cualquier tester sentado cobra doble de verdad) o **solo para las salas en las que todos los asientos son cuentas de prueba** (una columna `probadores uuid[]`, que `leer_partida` comprueba con `p_sala`).
- **Recomiendo la segunda.**
- *Riesgo:* medio si es global (puntos reales e imborrables), bajo si es por probadores.

**P-4 · La función de ventana y la RPC del cliente.**
- `public.noche_ventana(p_ahora timestamptz default now())`:
  - devuelve `(activa boolean, desde timestamptz, hasta timestamptz, proxima_desde timestamptz, proxima_hasta timestamptz, forzada boolean, min_sentados smallint)`;
  - es `stable` porque lee `ajustes_noche`, y es la única fuente de la ventana;
  - interna.
- `public.noche_estado()` para `authenticated` devuelve `(activa, desde, hasta, proxima_desde, ahora)`.
  - **Incluye la hora del servidor**, como pide §12 de la v1.3 para `ranking_semana_mio`, así que la franja no necesita llamar a `ahora()`.
  - Con el interruptor apagado devuelve `activa = false` y `proxima_desde` nulo, y la franja no se pinta.
- `leer_partida` llama a `noche_ventana(now())`, con el «forzar» por probadores si se elige.
- INV-92 (H-13).
- *Riesgo:* bajo.

**P-5 · La franja del lobby.**
- **Dónde:**
  - en vertical, el último hijo de `.lob-centro`, bajo los CTA;
  - en apaisado, dentro de `.lob-accion`;
  - **nunca** un cuarto hijo de `main.lobby` (H-19).
- La lámina mide el alto real. **El riesgo es 1024/1366×768, con 17,5 px de holgura.** Si no cabe, se aplica la caída de D-9 («desde 24 h antes y durante»), y además se mide si cabe así.
- **Peso:** un trozo diferido `noche` (molde `PuertaGuiada` y `creaCargador`) con `NocheFranja.jsx`, `nocheCore.js` y `textos.noc.es.js` (INV-84).
  - En la entrada solo van el cargador y el hueco reservado en `lobby.css`, que mide lo mismo con o sin datos para que llegar no mueva nada.
  - Estimación: **+0,1 a 0,3 KiB** sobre `1.8b` (el trozo no debe importar nombres de la entrada salvo `t` y `sumarTextos`, que ya se exportan). Si fuera en la entrada, entre +1 y 1,5 KiB.
- **Regla de repintado:**
  - se consulta `noche_estado()` al entrar al lobby y al volver al primer plano (`visibilitychange`, como `Rankings.jsx:183-197`);
  - con el desfase calculado se programa **un solo `setTimeout`** hasta `proximoCambio()`, el instante en que el texto cambia de grano o de cifra (en el último tramo, cada minuto; nunca segundos);
  - al dispararse, repinta el texto y reprograma;
  - al pasar `desde` o `hasta`, vuelve a consultar;
  - la caja tiene ancho fijo y no mueve nada.
- *Riesgo:* medio por el alto a 1024/1366×768.

**P-6 · La capa de la mesa.**
- `NochePastilla` (nuevo), montada en `PartidaPvP.jsx` con portal a `.game-table-screen`, CSS en `pvp.css` y **z 22**: por encima de `.voz2-capa` (20) y por debajo de las burbujas (25), la recarga (120/121), el anuncio (60/130), la transición (140) y el sorteo (150).
- Posición candidata: la banda de la cabecera, entre ⋮ y ✕, en las dos vías (`OpponentPanel` y `.ai-zone`).
- La lámina mide 360×640 en vertical y en horizontal con las mesas de 5 y de 2, más la pantalla completa (Δy +50, PAN-1 `:127`).
- Lee solo `vista.noche`, sin reloj. Aparece en el `BARAJADO` de una mano de Noche y se va en el reparto de la primera que no lo es.
- Cero protegidos.
- *Riesgo:* medio. No hay medida previa de las esquinas (H-25).

**P-7 · La victoria.**
- `finDeMano` lleva `noche`; `puntosDeMano` dobla (una sola regla, espejo del `check`); `sesionCore` cuenta `manosNoche`; `TarjetaResumen` pinta la nota «Noche ×2» bajo «Puntos obtenidos».
- Contra las IAS, `noche` siempre vale `false`.
- *Riesgo:* bajo.

**P-8 · Ritmo y farmeo.** Una guarda de ritmo no frena a una pareja (el mínimo real es de unos 10 s, H-5, y un tope de 12 por minuto no muerde). Por eso propongo:
- salir con la auditoría I.2 y el parámetro `min_sentados` (subir a 3 corta la mesa de 2 sin tocar código);
- añadir **ya** un parámetro nulo `tope_noche_por_jugador` (manos de Noche por jugador y por Noche). Es barato, nace apagado y se enciende si I.2 enseña abuso.
- Lo decide el rector después de N-3 y de la primera Noche.
- *Riesgo:* alto si no se audita, bajo con I.2 tras cada Noche.

**P-9 · Las pruebas.**
- **Guion de PGlite `noc1_verificacion.sql`** («NOC-1 · verificación»):
  - el `check` acepta y rechaza;
  - el total y la semana suman `noche`;
  - el relleno en 0;
  - `noche_ventana` con `p_ahora` el 2026-12-12 a las 15:59:59, 16:00, 19:59:59 y 20:00, en los sábados del 13 y 20 de marzo y del 6 y 13 de noviembre de 2027, con el interruptor apagado y con «forzar» y su caducidad;
  - el rastro;
  - los privilegios (los mandos sin `execute` para el cliente; `noche_estado` sin uuid);
  - `mano_cerrada` repetido con otro `noche` escribe una sola línea;
  - `noche = true` contra las IAS rechazado.
- Actualizar `rnk1a` B25 y `rnk2:228`, y las filas en `guionesCore.mjs`.
- **vitest:** `nocheCore` (grano, desfase, `proximoCambio`), `puntosDeMano` con `noche`, `sesionCore` con `manosNoche`, el árbitro (congelado al reparto, 19:59 → cierra 20:01, vista, reconexión, mínimo) y `testFuncionPartida` (pasa `nocheMin`).
- **`diagDSK noc`** (modo nuevo, con banco imitado `?noc=` y partida imitada):
  - `noc-franja`: cabe en todas las celdas de `lob`, el grano no mueve ninguna caja, el reloj del teléfono adelantado no la cambia, y como mucho un temporizador;
  - `noc-pastilla`: mesas de 5 y 2 en 360×640 vertical y horizontal; no corta el óvalo ni los rivales; z por debajo de las burbujas;
  - `noc-victoria`: la cifra doblada y la nota;
  - `noc-sin`: fuera de la Noche no hay ni pastilla ni nota.
- Añadir 360×640 a `diagDSK pvp`, o a `noc` (H-25).
- **INV-92** «La Noche la calcula el servidor», con sus varas.
- *Riesgo:* bajo.

**P-10 · La secuencia, en minutos de Claude Code.** Hoy es 28-nov y la primera Noche es el 12-dic.

| Paso | Qué | Estimación | STOP |
|---|---|---|---|
| L | Lámina: franja (las alturas de `lob`, sobre todo 1024/1366×768), pastilla (las cuatro celdas) y nota de victoria | 75–100 | **STOP-L** (Victor sella) |
| T1 | Migración `noc1`: `ajustes_noche`, rastro y mandos, `noche_ventana`, `noche_estado`, la columna con su `check`, el disparador, `semana_maestros`, `anotar_puntos_humanos`, `aplicar_efectos` y `leer_partida`, más el guion, B25 y `rnk2` | 70–90 | **STOP-A** (`db push` de Victor y guion en el Editor) |
| T2 | Árbitro y Contrato v1.7, `nucleo.js` y vitest | 45–60 | **STOP-D** (deploy de `partida` **después** de T1) |
| T3 | Cliente: trozo `noche` (franja), `NochePastilla`, puntos y victoria, textos, banco y partida imitados, `diagDSK noc` | 100–130 | **STOP-T** (túnel con 2–3 aparatos, «forzar Noche» con probadores; teléfonos reales de Victor) → **STOP-C** |
| Cierre | `AJILEI_Noche_v1.0.md`, `AJILEI_Rankings_v1.4.md`, INV-92, `noc_01_auditoria.sql` | 30–40 | — |

- **Total: unas 5,5 a 7 h de Claude Code.**
- Meta: todo publicado antes del **sábado 5-dic**, para un ensayo forzado entre semana (7–11 dic) con los teléfonos de Victor y holgura para un arreglo corto antes del 12.

**P-11 · Los documentos.**
- **`AJILEI_Rankings_v1.4`:**
  - §2: un §2.6 puntero a la Noche («doble = tabla + extra, solo entre personas»);
  - §3: la fila `noche` en la tabla de campos y quién la escribe;
  - §4 y §5: la cifra de la semana incluye `noche`;
  - §7.4: la nota «Noche ×2»;
  - §8.1: `semana_maestros` con `+ noche`;
  - §10: el límite conocido, sin ritmo en PvP, con la auditoría;
  - §12: la fila `noche` cumplida y «Semana pasada» sigue pendiente;
  - §13: NOC-1 hecha.
- **`AJILEI_Noche_v1.0.md`** (corto):
  - D-1 a D-13;
  - la tabla de horas locales **corregida** (discrepancia 1);
  - los parámetros y los mandos (P-3);
  - la ventana (P-4);
  - la franja (P-5);
  - la pastilla (P-6);
  - la victoria (P-7);
  - la auditoría (I.2);
  - INV-92;
  - el Contrato v1.7 como fuente.

---

## Discrepancias entre la ficha o el normativo y el código

1. **La tabla de horas de Madrid de la ficha (§1) está mal en tres sábados de 2027.** España cambia de hora en otras fechas (28-mar y 31-oct):

   | Sábado | Madrid |
   |---|---|
   | 20-mar y 27-mar | **22:00–02:00** (no 23:00–03:00) |
   | 30-oct | 23:00–**02:00** |
   | 6-nov | **22:00–02:00** |

   Caracas y Bogotá están bien. Calculado con `Intl` de Node (H-12).
2. **La ficha (N-2) pide «la definición de `puntos_totales»`,** pero `puntos_totales` es una tabla (`rnk1a:185`). Lo que suma es la función `libro_puntos_suma_total` (`rnk1a:250`).
3. **«¿Cómo se hace hoy con `ajuste_admin`?» (D.3):** no hay noción de administrador. «Solo Victor» quiere decir hoy funciones revocadas que solo corren en el SQL Editor (H-16).
4. **`mano_cerrada` lleva también `pilas`** (`partida.js:241`), no solo `{ mano, ganador, sentados, ajilei }`. INV-65 y la ficha lo resumen.
5. **Los informes de MES-PvP dicen que «la noche se deriva de `creado_en`»** (`docs/reportes/AJILEI_MES-PvP_Sub8_Fase0_Informe_v1.0.md:77`, `AJILEI_MES-PvP_Cierre_v1.0.md:138`). Eso contradice D-6: `creado_en` es la hora del **cierre** de la mano (H-1). D-6 manda.
6. **El archivo del Contrato se llama `…_v1.0.md`, pero su contenido es la v1.6.** La próxima versión es la v1.7.
7. **§8.2 e INV-91 dicen «sin reloj»,** y D-9 pide un temporizador de grano en la franja. No es una contradicción, porque son pantallas distintas, pero la INV-92 tiene que escribir la excepción.
8. **`diagDSK pvp` no mide 360×640** (`scripts/pvp/pvp.mjs:37-43`). La ficha supone medidas de la mesa PvP en ese tamaño, y no existen (solo las de PAN-1 para las mesas de las IAS).
9. Lo que la ficha da y **se confirma**:
   - las líneas `mot1_dinero:1145-1165` y `med1a:267-276`;
   - `1.8b` = 180,2 KiB con techo de 200;
   - 18 puertas en `diagDSK rnk`;
   - el cambio de hora el 14-mar y el 7-nov-2027, siempre en domingo;
   - el 12-dic-2026 es sábado.
