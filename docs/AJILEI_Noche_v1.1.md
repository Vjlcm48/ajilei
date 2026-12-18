# AJILEI · La Noche de AJILEI · Normativo v1.1

**Estado:** v1.1, escrita en la tanda de NOC-2 el 2026-12-17 (ficha `AJILEI_NOC-2_Tanda_v1.0.md` §4) sobre la v1.0 de NOC-1 (2026-12-01; decisiones de Victor del 2026-11-29 y lámina 1-L: V1-A con A′, V2-A con «Noche ×2», V3-B). · **Decisor:** Victor · **Rector:** Claude (chat) · **Ejecutor:** Claude Code
**La v1.1 cambia solo esto:** `noche_estado()` da también `proxima_hasta` (§4); la franja del lobby pasa a ser la **frase tocable** de la lámina NOC-2, con sus cuatro momentos y la **hoja corta** (§6); y nace **INV-103** (§11). Lo demás es la v1.0, con su numeración.
**Destino en el repo:** `docs/AJILEI_Noche_v1.1.md`; sustituye a `docs/AJILEI_Noche_v1.0.md`. El puntero y la columna `noche` están en `AJILEI_Rankings_v1.4.md` (§2.6, §3); el contrato del árbitro, en el Contrato v1.7 (`AJILEI_MOT-1_Contrato_v1.0.md`).

Este documento dice **qué** es la Noche y con qué reglas se enciende, se cuenta y se ve. Si el código y este documento se contradicen, manda el documento hasta que Victor lo cambie.

---

## §1 · Qué es (lo sellado, D-1 a D-13)

**Los sábados de 16:00 a 20:00 de Chicago, las manos ganadas entre personas suman el doble de puntos de ranking.**

| # | Decisión |
|---|---|
| D-1 | Sábados 16:00–20:00 de Chicago, calculado por el servidor. Inicio, fin y día son parámetros (§3). |
| D-2 | Puntos dobles **solo entre personas**. «Doble» = la tabla más el extra del AJILEI, otra vez. Contra las IAS la Noche no existe. |
| D-3 | La columna `noche` del libro guarda lo que se suma de más: `noche = puntos_base + extra`. El total de la mano es `puntos_base + extra + noche`. |
| D-4 | Todas las mesas entre personas, con un mínimo de 2 sentados al barajar (`min_sentados`, parámetro). |
| D-5 | Cuenta en «De siempre» y en «Esta semana», en los dos rankings de puntos (Rankings v1.4 §4 y §5). |
| D-6 | **Se decide al barajar** (G-α): el árbitro congela `manoNoche` con la ventana que le da SQL. Una mano repartida a las 19:59 es de Noche aunque cierre a las 20:01; la repartida a las 20:00 ya no. |
| D-7 | **No toca los Heptacoins.** Solo puntos. |
| D-8 | Horario fijo en SQL + interruptor maestro + «forzar Noche» **solo en salas donde todos los asientos son cuentas de prueba** (`test1976`, `ticotest2022`). |
| D-9 | Franja del lobby **V1-A con A′** (§6). |
| D-10 | Pastilla de la mesa **V2-A**, «Noche ×2» (§7). |
| D-11 | Victoria **V3-B**: el sello «×2» junto a «Puntos obtenidos», que llega ya doblado (§8). |
| D-12 | **Fuera:** «Semana pasada» en pantalla, el doble de HC por video, la tarjeta de explicación y la guarda de ritmo (§10). |
| D-13 | Documentos: este, la v1.4 de Rankings y el Contrato v1.7. |

---

## §2 · Las horas locales

La Noche se fija en la hora de pared de Chicago. En las demás ciudades se mueve con los cambios de hora: Chicago cambia el 14-mar-2027 y el 7-nov-2027, España el 28-mar-2027 y el 31-oct-2027, y Venezuela y Colombia no cambian. Cada fila está calculada con `Intl` de Node para esos sábados.

| Sábados | Chicago | Caracas | Bogotá | Madrid |
|---|---|---|---|---|
| hasta el 13-mar-2027 (desde el 12-dic-2026) | 16:00–20:00 (CST) | 18:00–22:00 | 17:00–21:00 | 23:00–03:00 |
| 20-mar-2027 | 16:00–20:00 (CDT) | 17:00–21:00 | 16:00–20:00 | **22:00–02:00** |
| 27-mar-2027 | 16:00–20:00 (CDT) | 17:00–21:00 | 16:00–20:00 | **22:00–03:00** ¹ |
| del 3-abr al 23-oct-2027 | 16:00–20:00 (CDT) | 17:00–21:00 | 16:00–20:00 | 23:00–03:00 |
| 30-oct-2027 | 16:00–20:00 (CDT) | 17:00–21:00 | 16:00–20:00 | **23:00–02:00** ² |
| 6-nov-2027 | 16:00–20:00 (CDT) | 17:00–21:00 | 16:00–20:00 | **22:00–02:00** |
| desde el 13-nov-2027 | 16:00–20:00 (CST) | 18:00–22:00 | 17:00–21:00 | 23:00–03:00 |

1. La Noche cierra a la 01:00Z del domingo 28, el instante exacto en que España pasa de las 02:00 a las 03:00. Dura sus 4 horas.
2. España atrasa de las 03:00 a las 02:00 en la madrugada del 31, justo al cerrar la Noche.

Las cuatro filas en negrita corrigen la tabla de Madrid de la ficha de la Fase 0, que daba 23:00–03:00 para todo el año. El 27-mar corrige además el informe de la Fase 0, que lo daba como 22:00–02:00.

En UTC la Noche ocupa dos fechas. El «sábado» se decide siempre sobre la hora de Chicago. El cambio de hora de Chicago (domingo a las 02:00) nunca toca un sábado de 16:00 a 20:00.

---

## §3 · Parámetros y mandos (SQL Editor)

Todo vive en **una fila**, `public.ajustes_noche`, de la migración `20261129160000_noc1_noche.sql`. Solo la escriben los cinco mandos. Cada mando deja su línea en `public.noche_cambios` (qué campo, antes, después, quién y cuándo) y devuelve qué hizo (`sin_cambio`, `encendida`, `cambiado`…). Ningún mando tiene `execute` para el cliente. Los `smallint` se escriben con `::smallint`.

| Campo | De partida | Qué es |
|---|---|---|
| `encendida` | `false` | El interruptor maestro. **Nace apagado.** Apagada, no hay Noche ni franja |
| `dia` | 6 | Día ISO (1 = lunes … 7 = domingo) |
| `desde`, `hasta` | 16:00, 20:00 | Hora de pared de Chicago. El `check` exige `desde < hasta` y `desde ≥ 04:00`: no cruza la medianoche ni la franja del cambio de hora |
| `min_sentados` | 2 | De 2 a 5: los sentados al barajar que hacen falta para que la mano sea de Noche |
| `forzada_hasta` | nulo | El ensayo forzado, de como mucho 4 h. **No enciende la Noche** (§4) |
| `probadores` | vacío | Las cuentas de prueba para el forzado |

```sql
-- Ver cómo está
select * from public.ajustes_noche;
select * from public.noche_ventana();                         -- la ventana que ve el servidor ahora
select * from public.noche_cambios order by en desc limit 20;  -- el rastro

-- El interruptor maestro (nace apagado)
select public.noche_interruptor(true);
select public.noche_interruptor(false);

-- El horario: día ISO (6 = sábado) y horas de pared de Chicago
select public.noche_horario(6::smallint, '16:00', '20:00');

-- El mínimo de sentados al barajar (2–5)
select public.noche_min_sentados(2::smallint);

-- Las cuentas de prueba
select public.noche_probadores(array(select id from public.profiles where username in ('test1976', 'ticotest2022')));

-- El ensayo forzado: hasta 4 h desde ahora; null lo quita
select public.noche_forzar(now() + interval '3 hours');
select public.noche_forzar(null);
```

**El calendario de encendido** (ficha T1, «Después del push»):
1. El sábado 5-dic-2026 **no** es Noche: el interruptor sigue apagado.
2. En la semana del 7-dic se hace el ensayo forzado con los dos teléfonos sobre ajilei.io, y después `noche_forzar(null)`.
3. Si el ensayo está bien, `noche_interruptor(true)`. Desde ese momento la franja aparece en producción y el sábado 12-dic, a las 16:00 de Chicago, la Noche se enciende sola.
4. El domingo 13-dic: la auditoría (§9), el cuadre del libro y MED · 13.

---

## §4 · La ventana (INV-92: la Noche la calcula el servidor)

- **`noche_ventana(p_ahora)`** es la única fuente de la ventana. Es interna: no tiene `execute` para el cliente. Trabaja sobre la hora de pared de Chicago, como `semana_chicago`: el lunes de la semana ISO más `dia − 1` días, más `desde` y `hasta`. Devuelve `activa`, `desde` y `hasta` (la Noche en curso o la siguiente), `proxima_desde` y `proxima_hasta` (la siguiente que aún no empezó), `forzada` y `min_sentados`. Apagada, las cuatro horas son nulas.
- **`noche_estado()`** es lo que lee la franja, para `authenticated`. Da una fila: `activa`, `desde`, `hasta`, `proxima_desde`, `ahora`, que es la hora del servidor, y (NOC-2, migración `20261217160000_noc2_proxima_hasta.sql`) `proxima_hasta`, el fin de la próxima: la hoja ya no supone «inicio + 4 h» (D-6 de la lámina NOC-2). Lo vigila `supabase/pruebas/noc2_verificacion.sql`. Nunca da una cuenta ni un uuid. Con el forzado, y solo para un probador, devuelve `activa` con `desde = ahora` y `hasta = forzada_hasta`.
- **`leer_partida`** da al árbitro `noche_min`. Es el mínimo de sentados si la Noche está activa, o si está forzada y **todos** los asientos de la sala son probadores; si no, es nulo. Forzar nunca cobra doble a una cuenta de verdad.
- **El cliente nunca decide con su reloj.** La pastilla solo lee `vista.noche`. La franja pinta la fila del servidor con el `ahora` de esa fila; el reloj del aparato solo hace pasar el tiempo entre dos consultas, corregido por el desfase.

---

## §5 · La mano de Noche (árbitro y libro)

La fuente es el **Contrato v1.7** (§4, §7 y §9).
- La función `partida` pasa al árbitro `{ ahora, saldos, nocheMin }`, y `nocheMin` no se guarda en el estado.
- `empezarMano` congela `estado.manoNoche`, que es verdad si los sentados de la mano llegan a `noche_min`. Ya no cambia hasta el barajado siguiente.
- La vista publica `noche` siempre, nunca nula.
- `mano_cerrada` lleva `noche`. `aplicar_efectos` lo lee como booleano JSON (sin la clave, o mal formado, es `false`) y lo pasa a `anotar_puntos_humanos(…, p_noche)`. Esta anota `noche = puntos_base + extra`, o 0.
- El `check` `libro_puntos_noche_chk` lo escribe en la base: `noche` vale 0 o, solo en las líneas de humanos, exactamente la tabla más el extra.
- Las dos sumas vivas incluyen `noche`: el disparador del total (`libro_puntos_suma_total`) y la semana (`semana_maestros`).

En la mesa de 2, una mano ganada vale 5 + 5 = 10. Con AJILEI de 51, vale (5 + 1) × 2 = 12.

---

## §6 · La franja del lobby (D-9, V1-A con A′; NOC-2: la frase tocable)

| Qué | Regla |
|---|---|
| Dónde | Bajo «Jugar contra jugadores», en una ranura absoluta dentro de `.lob-accion`, a la misma distancia que separa los dos botones (el `gap` de `.lob-accion`: 3,2 u; 2 u hasta 660 de alto) en vertical y en apaisado desde 901 de alto (ajuste 12). En apaisado hasta 900 de alto, donde no cabe sin pisar la barra, se queda en 1,6 u (1,8 px en A′). **No mueve nada**: el lobby mide lo mismo con la franja y sin ella, en todos los momentos y con la hoja abierta (INV-103) |
| Cuándo | Siempre que el interruptor esté encendido. Apagada, no se monta nada |
| Qué es | Un `<button>` (`.noc-franja.noc2-toque`) con la pastilla «×2» delante y un chevron detrás; `data-noc-momento` dice el momento. **Mismo alto** en los cuatro: la pastilla mide la línea (su filete es una sombra) y la zona táctil es un `::after` absoluto de 44 px (16,5 en A′) que no ocupa sitio |
| Momentos | `semana`: «La Noche · sáb 4 pm · en 4 días». `manana` (el día civil anterior): «La Noche · sáb 4 pm · mañana». `sabado` (el mismo día civil, antes de empezar): «La Noche · hoy 4 pm · faltan 2 h 10 min», con el contador en negrita y en una caja de ancho reservado. `encendida`: «La Noche está encendida · hasta las 8 pm» («hasta la 1» en singular). El sábado ya cerrada vuelve a `semana`: «en 7 días». Lo decide `nocheCore.momentoNoche` |
| Hora y día | Siempre en la **hora y el día del aparato**, convertidos desde los instantes del servidor; el día civil, el de la zona del aparato (en Madrid la Noche es el sábado a las 11 pm; en Sídney, el domingo). **Ningún texto nombra una ciudad** (INV-103). Nunca segundos |
| Tono (decisión) | La frase va en **tono apagado** (`--text-muted`) en los cuatro momentos; el estado lo marcan la negrita (el contador del sábado; la frase entera, a 700, encendida) y la pastilla (late el sábado; oro sólido encendida). Así se selló en la lámina y Victor lo aprobó en el S25 (rector, STOP-T de NOC-2, 2026-12-17). Esta decisión sustituye el «tono pleno (`--text-primary`) el sábado y encendida» de la D-1 del informe de la lámina; el resto de la D-1 (negrita, pastilla clara y sólida) sigue |
| Movimiento | La pastilla **late** (`transform`, no maqueta) solo en `sabado` y `encendida`; encendida es oro sólido. Con `prefers-reduced-motion`, nada se anima |
| La hoja | Al tocar la frase se abre la **hoja corta** (`NocheHoja`, las piezas de la hoja del ⚙: velo, caja, `atributosHoja`), centrada, con la ✕ de las ventanas emergentes. Dice la próxima: «Todos los sábados», «Los sábados de 4 a 8 pm, cada mano entre personas suma el doble de puntos en Los grandes maestros.», «Privada o abierta, con quien quieras.», «Próxima: {fecha}» y el botón «Jugar contra jugadores», que la cierra y llama al **mismo manejador** que el del lobby. Encendida: «¡Es la Noche de AJILEI!», «Hoy, hasta las 8 pm», «Quedan 2 h 30 min» en oro y el brillo del hilo. La cierran la ✕, `Escape` y el velo; el foco vuelve a la franja. Mientras está abierta, Mia y el aviso de la racha (LLE-1) se esconden con `visibility` |
| Tiempo | **Un solo temporizador**, hasta el próximo cambio de texto (`proximoCambioNoche`: el cambio de minuto el sábado; si no, como mucho 10 min). Con la hoja encendida abierta, también cada cambio de minuto de su «Quedan…». Vuelve a consultar al llegar a su objetivo y al volver al primer plano. Cuenta con la **hora del servidor** (`desfaseDe`): adelantar el reloj del aparato no cambia ni la frase ni el «Quedan…». Ni `setInterval`; `requestAnimationFrame` solo el de nacer la hoja (el de la hoja del ⚙). Es la excepción escrita al «sin reloj» de INV-91, solo para ella |
| Tamaño | La letra a `max(11px, …)`; la pastilla, a 1 em. **A′:** en apaisado de 750 a 900 de alto (1024×768 y 1366×768), 11 px y 1,8 px de aire bajo el botón. Pisos en `LEC_PISOS` (`.lobby .noc-franja` y `.lobby .noc2-toque .noc2-pas`, 11 px) |
| Peso | Va en su propio trozo (`trozos.noche`, con la hoja, su núcleo y sus textos). En la entrada solo van el cargador, la ranura y el `onJugarPvP` que le pasa el lobby: `1.8b` = 185,8 KiB (la base de NOC-2, 185,6; techo 200) |
| Textos | En `src/config/textos.noc.es.js`, por `t()` (INV-84). Ningún texto en el JSX |
| Mando | En desarrollo con el bypass, `?noc2=<escena>` (semana, viernes, sabado, encendida, despues, hoja, apagada, encender; `&zona=` fija la zona). El `?noc=<tramo>` del lobby de NOC-1 se retiró; `?noc=mano` sigue en la mesa. No llega a `dist/` (`testDistSinMoldes`) |

---

## §7 · La pastilla de la mesa (D-10, V2-A)

- Dice «Noche ×2», solo cuando `vista.noche` es verdad: en las manos de Noche, y en ninguna mesa contra las IAS. La ficha decía «Noche · ×2», pero en la mesa de 2 en vertical el hueco mide 70 px y esa pastilla mediría 69,5.
- Va en el hueco libre **más ancho de la banda de ✕** (la cabecera). En la mesa de 5 apaisada, donde no hay hueco, va en la franja sobre los rivales.
- Va en portal a `.game-table-screen`, en z 22, por debajo de las burbujas (25). Nunca corta el óvalo, los rivales, la cabecera ni nada que pida un gesto.
- Letra de 10,5 px. Nada en los protegidos.

---

## §8 · La victoria (D-11, V3-B)

- «Puntos obtenidos» es la misma cifra única de siempre (Rankings §7.4), con la Noche **ya dentro**: la función que espeja al servidor (`puntosDeMano`) suma `noche`.
- Si alguna mano de la mesa fue de Noche, va el sello **«×2»** junto a la cifra: a su izquierda, fuera del flujo, en oro de marca y a 11 px. No mueve ninguna fila. No hay tarjeta de explicación.

---

## §9 · La auditoría (el farmeo)

Una pareja en mesa de 2 que se retira en el acto puede sacar unas 1.500 manos en 4 h: unos 15.000 puntos, unas 7 veces lo que suma una mesa real de 5 entera (informe de la Fase 0, I.1). El riesgo existe sin la Noche y la Noche lo dobla. La campaña no pone guarda de ritmo (D-12): **audita**.

- **`supabase/consultas/noc_01_auditoria.sql`** («NOC · 01 · Auditoría de una Noche») se corre **el domingo tras cada Noche**, cambiando solo las dos fechas de `parametros`.
- Da una fila por grupo de sentados: partidas, manos y puntos de Noche, la mediana de segundos entre manos de la partida más rápida y quién ganó cuántas.
- **Señales:** `asientos = 2`, una mediana por debajo de unos 20 s y el mismo grupo en muchas partidas.
- El libro no guarda **cómo** se ganó la mano. Lo que delata a la pareja es el ritmo y que se repita.

Junto a ella, el cuadre del libro (`supabase/pruebas/noc1_verificacion.sql`, filas B1–B3) y MED · 13 con `medicion_invalida = 0`.

---

## §10 · Lo que queda para después

| Tema | Cuándo |
|---|---|
| El farmeo y el peso de la mesa de 2: guarda de ritmo, otro peso u otro mínimo (`min_sentados` ya es parámetro) | con los datos de las primeras Noches y la auditoría |
| «Semana pasada» en pantalla (en SQL ya existe: `p_atras` = 1). El primer podio se lee en Rankings «Esta semana» hasta el lunes 00:00, y en SQL | mini-tanda después de la primera Noche |
| La explicación larga, en «Cómo se juega» | otra tanda |
| El doble de HC por video | aparcado hasta tener la red de anuncios |
| Sugerencias de los jugadores sobre el horario | más adelante (el horario ya es parámetro) |

---

## §11 · Invariante y fuentes

- **INV-92** (`docs/AJILEI_Invariantes_v1.0.md`): la Noche la calcula el servidor. Un solo temporizador en la franja, como excepción escrita a INV-91. Vigilada por `diagDSK noc`, los guiones `noc1_*`, `arbitro.test.js` y `nocheCore.test.js`. Toca también INV-65 (la línea de humanos lleva `noche`), INV-66 (las sumas) e INV-67 (la franja llama a `noche_estado()`).
- **INV-103** (NOC-2): la franja no cambia de alto ni mueve los botones del lobby (en ningún momento, ni con la hoja abierta); la Noche se cuenta siempre en la hora y el día del aparato; ningún texto nombra una ciudad. Vigilada por `diagDSK noc` (noc-franja, noc-hoja, noc-anim) y `nocheCore.test.js`.
- **NOC-2:** la migración `supabase/migrations/20261217160000_noc2_proxima_hasta.sql` y su guion `supabase/pruebas/noc2_verificacion.sql`; la lámina (`docs/reportes/AJILEI_NOC-2_Lamina_Informe_v1.0.md`) y la tanda (`docs/reportes/AJILEI_NOC-2_Tanda_Informe_v1.0.md`).
- **El Contrato v1.7** (`docs/AJILEI_MOT-1_Contrato_v1.0.md`, §4, §7 y §9): `noche_min`, `manoNoche`, `noche` en la vista y en `mano_cerrada`.
- **La migración** `supabase/migrations/20261129160000_noc1_noche.sql` y sus guiones `supabase/pruebas/noc1_verificacion.sql` (el de Victor) y `noc1_datos_verificacion.sql` (el de `npm run guiones`).
- **Los informes de NOC-1** en `docs/reportes/`:
  - la Fase 0 (`AJILEI_NOC-1_Fase0_Informe_v1.0.md`): G-α, las horas y la auditoría I.2;
  - la lámina 1-L (`AJILEI_NOC-1_Fase1L_Informe_v1.0.md`);
  - la tanda T1 (`AJILEI_NOC-1_T1_Informe_v1.0.md`).
- **Las fichas** `AJILEI_NOC-1_Fase0_v1.0.md` y `AJILEI_NOC-1_T1_v1.0.md`, y las decisiones de Victor del 2026-11-29 y del 2026-11-30 (T5 vale si la franja desaparece con el interruptor apagado).
