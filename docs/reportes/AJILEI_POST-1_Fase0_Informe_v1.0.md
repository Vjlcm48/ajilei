# AJILEI · POST-1 · Arreglos cortos · Informe de la Fase 0 v1.0 (solo lectura)

**Fecha:** 10-dic-2026 · **Ejecutor:** Claude Code · **Sobre:** `main` = `3498dd4` · **Ficha:** `AJILEI_POST-1_Fase0_v1.0.md`
**Alto:** STOP-0. Sin código y sin tanda. La única escritura en el repo es este informe, sin commit.
**Marcas:** ⟂ = dato de un lector `Explore` que no comprobé yo. Lo que no lleva ⟂ lo leí o lo ejecuté yo.

---

## §0 · Estado del árbol

```
$ git status --short
(vacío)
$ git rev-parse --short HEAD
3498dd4
$ git worktree list
C:/Users/victo/OneDrive/Documents/ajilei  3498dd4 [main]
```

Al cerrar la fase, `git status --short` solo muestra `?? docs/reportes/AJILEI_POST-1_Fase0_Informe_v1.0.md`. Las salidas de las corridas van a carpetas ignoradas (`dist/` y `capturas-sal/`, comprobado con `git check-ignore -v`). La sonda vive en el scratchpad.

---

## B1 · P0, la pauta de la mano 8 contra las IAS

### B1.1 · La condición

**No hay rutina de anuncio contra las IAS. Nunca se construyó.** La única pausa de anuncio del producto es la de la mesa entre personas, y la decide el árbitro:

- `src/arbitro/reloj.js:60`: `export const llevaAnuncio = (mano) => mano % 15 === 7 || mano % 15 === 0`. Se evalúa con la mano que acaba de cerrarse, así que la pausa sale después de las manos 7, 15, 22, 30… (antes de la 8, 16, 23…).
- `src/arbitro/partida.js:352-366` (`trasManoSiguiente`):
  - `hayPausa = llevaAnuncio(motor.handCount)`, y que haya al menos un asiento que `veAnuncio`;
  - `veAnuncio = sigue(estado, i) && !estado.asientos[i].sinAnuncio` (`:336`).
  - Si se cumple, abre el vencimiento `PAUSA_ANUNCIO` de 30 s (`src/config/esperas.js:74`).
- **Contador:** no hay uno propio. Es `motor.handCount` de la partida del árbitro, que vive en el servidor.
- **De qué depende:**
  - número de mano (`% 15`);
  - Premium congelado al arrancar (`sinAnuncio = premium`, `partida.js:881`);
  - que siga más de un asiento.
  - No depende del nivel, ni de la recarga, ni del día, ni de la pantalla completa. Solo existe en `PartidaPvP`.
- **En la mesa contra las IAS** (`GameTable` con el motor local) no hay nada equivalente. En `src/` busqué `anuncio`, `publicidad`, `intersticial` y `pauta`:
  - fuera del árbitro, `PartidaPvP`, `AnuncioPvP`, `entreManosCore` y `mesaPvPCore` (todo entre personas), solo aparece el intersticial de **SumaMente**;
  - ese intersticial sale al entrar en **Rankings** (`App.jsx:1205-1213`), no en la mesa.
- **Lo dicen también los normativos y la Fase 0 de MES-PvP:**
  - Tienda v1.7 §4, beneficio 4 (`docs/AJILEI_Tienda_v1.7.md:118`): «Contra las IAS no hay pausa: la partida sigue sin interrupción». La misma frase está en la v1.0 (`:85`).
  - `docs/reportes/AJILEI_MES-PvP_Fase0_Informe_v1.0.md:257`, §F.1: «Intersticial contra las IAS | **No existe.** Solo el de Rankings | Nada que heredar».
  - La frase de Tienda v1.7 §10.1 (`:214`), «Es una rutina propia, distinta de la de las IAS», **apunta a algo que no existe**. Viene sin cambios desde la v1.3 (`:201`). Ningún normativo define en qué manos saldría ni qué mostraría un anuncio contra las IAS.

### B1.2 · Historia de la condición

- `git log -L60,60:src/arbitro/reloj.js`:
  - `459e057` (MOT-1b-c, el árbitro sin red);
  - `a0b5443` (MES-PvP 1-ab, nace `llevaAnuncio` con `% 11`);
  - `da44d01` (MES-PvP 8-a, `% 15` con 7 y 0, y 30 s).
- `git log -G "veAnuncio|sinAnuncio|hayPausa" -- src/arbitro/partida.js`: `a0b5443`, `ad85b1f` (v1.3b, recarga), `fc1e50c` (MED-1a, efectos `anuncio_*`) y `79644c4` (TIE-1b 1b-0-b, `sinAnuncio = premium`).
- `git log -S` de `anuncioIA`, `AnuncioIA`, `intersticialIA`, `pausaAnuncio` y `PausaAnuncio` sobre `src`: **vacío**. Nunca existió y nunca se borró.
- `git log -G "anuncio|publicidad|intersticial"` sobre `GameTable.jsx` y el motor: solo `689e03c` y `9181404`, que son de MES-PvP 3 y L-M 3. Es el rótulo «En anuncio» del asiento rival, solo entre personas (`GameTable.jsx:2297-2299`).
- **ASI-1 no la rozó.**
  - El último commit sobre `src/arbitro` o `esperas.js` es `79644c4` (TIE-1b).
  - Además, Victor jugaba en producción sobre `2d9ed68`, que es anterior a todos los commits de ASI-1.
  - NOC-1 (`7fa15ce`) tocó el árbitro, pero no la pausa.

### B1.3 · Reproducción en 5173

- **Cómo:**
  - `npx vite --port 5173` (bypass por `VITE_AUTH_BYPASS` de `.env.local`).
  - Una sonda efímera en el scratchpad, `sondaPauta.mjs`. Usa `irALaMesa` (`scripts/rutaMesa.mjs`) y `jugarMano`/`siguienteMano` (`scripts/arnes/autojuego.mjs`), la ruta y el bucle del arnés, en Edge sin cabeza a 1920×1080, con la guía ya vista (`GUIA_VISTA`, como el arnés).
  - Tras cada «Siguiente mano» muestrea durante 6 s, cada 0,5 s:
    - el texto de la página (`anuncio|publicidad|intersticial|pauta|omitir`);
    - los selectores `[class*=anu|intersti|pauta|publi]`;
    - toda clase CSS que no estuviera al entrar en la mesa.
  - Guarda capturas tras las manos 6 a 9.
- **Traje de Victor:** reto **Pro**, **4 jugadores**, apuesta 200 (la primera), entrada **media**. El techo (10.000) estaba apagado por el saldo del bypass; la entrada no toca la pauta.
  - **Resultado: 11 manos cerradas, 0 errores de página.** Tras ninguna mano apareció palabra ni selector de anuncio. Las únicas clases nuevas, en todas las manos, son las del reparto: `shuffle-fan-card`, `seat-badge-neutral`, `thinking`, `tm-pastilla`, `flying-card` y `card-back`.
  - La captura tras la mano 7 enseña «Mano #8» repartiendo directamente, y la de tras la 8, «Mano #9».
  - **El hueco no sale en la mano 8 ni en ninguna, igual que en producción.**
- **Control, Básico de 2 jugadores** (apuesta 50, entrada media):
  - 9 manos cerradas, 0 errores, 0 selectores ni palabras de anuncio.
  - Las clases nuevas son las del reparto y las del turno de la mesa de 2 (`.ai-zone`).
  - **Mismo resultado: no hay pauta en ningún traje.**
- La sonda no se queda en el repo. Las capturas (`pro4_tras_mano6…9.png`, `bas2_*`) están en el scratchpad.

### B1.4 · ¿Hay una vara?

- **Contra las IAS, no:** no hay nada que medir.
- **Entre personas:** `diagDSK pvp` (`scripts/pvp/pvp.mjs:215, :224, :234`) mide las escenas `anuncio-yo`, `anuncio-vuelta`, `anuncio-premium`, `anuncio-cierre` y `anuncio-vence`, sobre estados simulados `?pvp=`.
  - No vio nada raro porque no hay nada raro: no es un verde falso.
  - No mide en qué mano sale la pausa. Eso lo cubre `src/arbitro/esperas.test.js:122`, la serie de `llevaAnuncio` hasta la 60.

### B1.5 · Causa, arreglo, vara y riesgo

- **Causa (comprobada en código, normativos e historia; la sonda, en B1.3):** el hueco no salió porque contra las IAS no existe ni la rutina ni el hueco. No es una regresión ni un fallo del contador.
- **Lo más probable es que se confundieran las dos rutinas.**
  - La pausa entre personas cae justo antes de la mano 8: después de la 7.
  - Una partida contra las IAS que llega a la mano 11 no pasa por ningún anuncio, por diseño (Tienda §4).
  - La frase de §10.1, «distinta de la de las IAS», hace pensar que la otra existe.
- **Arreglo propuesto (dentro de POST-1, sin código):**
  1. Corregir la frase de Tienda §10.1 a «Contra las IAS no hay anuncio» (o a lo que Victor decida, pregunta Q1).
  2. Si Victor **quiere** un intersticial contra las IAS, es una rutina nueva: decidir manos y pieza, lámina, código en `GameTable` y su vara. Eso **no es un arreglo corto**; va a una campaña propia.
- **Vara:** ninguna nueva en POST-1. Si nace la rutina, su campaña lleva la puerta (por ejemplo `diagDSK` «la pauta sale tras la mano N contra las IAS», con su control rojo).
- **Riesgo para la rutina entre personas:** nulo. No se toca el árbitro.
- **Minutos:** 5 (la frase del normativo), dentro del tramo B.

---

## B2 · P1 + P9, la regla unificada de «Esta semana»

### B2.1 · `semana_fortunas` hoy

- **Vigente:** `supabase/migrations/20261203150000_tie1b_tienda.sql:726-763`, D.3 de TIE-1b. Leída por mí. Antes estaba en `20261128150000_rnk2_semana.sql:146-183`, sin `pack`. Ninguna migración posterior la redefine ⟂.
- **Resumen del cuerpo:**
  - **`cierres`:** mesas con un cierre dentro de `[desde, hasta)`. Cuentan como cierre:
    - `salida_ia`;
    - `abandono_ia`;
    - `liberacion_pvp` cuya `clave_idem` acaba en `:salida` (la devolución de la sala, `…:devolucion:n`, no cierra).
  - **`mesas`:** el neto de **todos** los movimientos de mesa de esa mesa, sin filtrar por fecha: `entrada_ia`, `recarga_ia`, `salida_ia`, `abandono_ia`, `garantia_pvp`, `recarga_pvp` y `liberacion_pvp`.
  - **`lineas`:**
    - de las mesas, solo las de `neto > 0`, con hora = cierre;
    - más los **sueltos** `('constancia', 'video', 'premio_guiada', 'pack')` con `monto > 0` (`:757-758`, leído).
- **Dónde vive la lista.** El «sitio único» son de hecho **dos** sitios en la misma migración:
  1. el cuerpo de la función (`:736`, `:745-746` y `:757`);
  2. el predicado del índice parcial `movimientos_semana_idx` (`:716-721`, leído). Son 7 tipos: `salida_ia, abandono_ia, liberacion_pvp, constancia, video, premio_guiada, pack`.
- **Espejo del cliente:** `src/dev/bancoImitado.js:554-556` tiene `SUELTOS = ['constancia', 'video', 'premio_guiada']` ⟂.
  - **Ya está desalineado hoy: le falta `pack`.**
  - Su comentario de `:544-545` dice que una prueba lo caza, pero no hay ninguna que compare las listas ⟂.
- **La parte de mesa:** «la parte positiva del neto de cada mesa cerrada en la semana» (`rnk2_semana.sql:119-129`). Una mesa perdida no resta. Una mesa abierta la semana pasada cuenta entera en la semana en que se cierra.

### B2.2 · Inventario de tipos (check vigente, `tie1b_tienda.sql:705-714`, 16 tipos ⟂)

| Tipo | Signo | Cuenta hoy | Con la regla nueva (literal) |
|---|---|---|---|
| `bono_bienvenida` | + (2.500, al crear el perfil) | **No** | **Sí** (cambio) |
| `constancia` | + | Sí (suelto) | Sí |
| `video` | + | Sí (suelto) | Sí |
| `premio_guiada` | + | Sí (suelto) | Sí |
| `pack` | + (aún no lo escribe nadie; PAS-1) | Sí (suelto) | Sí |
| `ajuste_admin` | ± | **No** | **Sí si es positivo** (pregunta Q2) |
| `entrada_ia`, `recarga_ia`, `garantia_pvp`, `recarga_pvp` | − | Dentro del neto de mesa | Igual |
| `salida_ia`, `abandono_ia`, `liberacion_pvp :salida` | + | Cierre y neto | Igual con la lectura «neto» (pregunta Q3) |
| `liberacion_pvp :devolucion:n` | + (devuelve la garantía) | No (neto 0) | **No**: sería contar dos veces lo propio |
| `compra`, `consulta` | − | No | No |
| `resultado_pvp` | — (no lo escribe nadie) | No | No |

Las filas, los signos y los sitios de emisión son del lector ⟂. Yo comprobé `ajuste_admin`, los sueltos y el índice.

### B2.3 · Datos para que Victor decida

- **`ajuste_admin`:**
  - Lo corre Victor a mano en el SQL Editor (`eco1a_libro.sql:740-758`). No se concede a nadie y puede ser + o − ⟂.
  - Hoy se usa para cargar saldo a cuentas de prueba y en casi todos los guiones de verificación, casi siempre en positivo ⟂.
  - Con la regla literal, cada carga de prueba entraría en el ranking. **No le suma monedas el juego, sino Victor**: es una corrección.
  - **Recomendación (Q2): que no cuente.** Se pone por escrito como excepción de la regla.
- **Las mesas, ¿cobro bruto o neto positivo?**
  - **Ejemplo:** Ana entra con 1.500, recarga 1.500 y se va con 4.500. Beto entra con 1.500 y se va con 1.400.
    - **Neto (hoy):** Ana +1.500, Beto 0.
    - **Bruto (lo cobrado):** Ana +4.500, Beto +1.400.
  - Con el bruto, **sentarse y levantarse sube en el ranking sin ganar nada**: diez mesas con 1.500 de entrada, saliendo con lo mismo, suman 15.000.
  - El neto sí cumple «lo que te sumó monedas»: el cobro de una mesa no te suma lo que ya era tuyo.
  - **Recomendación (Q3): seguir con el neto positivo.**
- **El tipo de referidos (GEN-1 1c):**
  - Se añade sin tocar la lógica: un literal en los sueltos y otro en el predicado del índice, en la migración que estrene el tipo, con `create or replace` y la recreación del índice.
  - Tiene dos copias que acompañar: el espejo `bancoImitado.js` y los guiones de verificación que listan los tipos.
  - No es «sin tocar otra cosa», pero sí son cambios de lista, no de forma.
  - Si se quiere un solo sitio de verdad, una función `tipos_semana()` no sirve para el predicado del índice (tiene que ser literal). **No lo recomiendo** en POST-1.

### B2.4 · Forma de la migración

- **`create or replace function public.semana_fortunas(timestamptz, timestamptz)`**, misma firma. En los sueltos se añade `'bono_bienvenida'`; `ajuste_admin` no entra si Q2 = no.
- **Índice:** `drop index if exists public.movimientos_semana_idx` + `create index … where tipo in (…, 'bono_bienvenida')`, igual que hizo TIE-1b en `:716-721`.
- **No cambia ninguna firma.** `semana_puestos`, `ranking_semana_top` y `ranking_semana_mio` siguen igual.
- **La hora del servidor en `ranking_semana_mio`** (Rankings v1.4 §12):
  - Añadir una columna cambia los OUT params. Exige `drop function` + `create` + volver a dar los permisos (como `tie1b_tienda.sql:469, :623, :655, :660`), y cambia A3 de `rnk2_verificacion.sql` ⟂.
  - El cliente (`rankingVentanaApi.js:39-53`) lee por nombre, así que una columna de más no lo rompe ⟂. Pero dejar de pedir `ahora()` toca `Rankings.jsx:173`, el banco imitado y `diagDSK rnk`.
  - **Recomendación (Q4): fuera de POST-1.** No es corto, y sería mezclar un frente.
- **Guiones que cambian de resultado esperado:** se traducen las referencias, no se resellan. Es la decisión de Victor la que cambia lo esperado.
  - `supabase/pruebas/rnk2_verificacion.sql`:
    - **A7** (`:129-144`): `ok3` exige `not like '%bono_bienvenida%'` y cuenta 6 tipos. Pasa a 8 tipos con el bono.
    - **B0** (`:212`) y **B2** (`:247-275`): la lista manual de sueltos y el texto «sin el bono de bienvenida».
    - **B3/B4** por arrastre ⟂.
  - `supabase/pruebas/rnk2_datos_verificacion.sql`: **D6** (`:205-211`) y **D7** (`:213-225`). Las cuentas fabricadas reciben el bono dentro de la semana, y F4 pasa de «puesto nulo» a tener fila ⟂.
  - `supabase/pruebas/tie1b_datos_verificacion.sql` **D8** (`:196-203`): `s0 is null` deja de cumplirse por el bono ⟂.
  - `supabase/pruebas/tie1b_verificacion.sql` **A15** (`:287-295`): busca el literal de los sueltos en `prosrc` ⟂.
- **Verificación nueva en la migración** (Grupos A/B comentados): bienvenida dentro de la semana = una línea suelta; `ajuste_admin` positivo, no (si Q2); devolución de sala, no; mesa perdida, no resta.

### B2.5 · Consulta de solo lectura para el SQL Editor (no se corrió)

```sql
-- POST-1 B2.5 · SOLO LECTURA · semana en curso (Chicago). No escribe nada.
-- Cuántos jugadores y cuántas HC entrarían en «Esta semana» por el bono de
-- bienvenida y por ajuste_admin positivo, y cuántos de ellos no tienen hoy fila.
with s as (
  select desde, hasta from public.semana_chicago(now(), 0::smallint)
),
hoy as (
  select f.jugador_id
    from s, public.semana_fortunas(s.desde, s.hasta) f
   where f.cifra > 0
)
select m.tipo,
       count(distinct m.jugador_id)                                   as jugadores,
       count(distinct m.jugador_id) filter (where h.jugador_id is null) as entrarian_nuevos,
       count(*)                                                       as movimientos,
       sum(m.monto)                                                   as hc
  from public.movimientos m
  cross join s
  left join hoy h on h.jugador_id = m.jugador_id
 where m.creado_en >= s.desde and m.creado_en < s.hasta
   and m.tipo in ('bono_bienvenida', 'ajuste_admin')
   and m.monto > 0
 group by m.tipo
 order by m.tipo;
```

### B2.6 · Normativo de Rankings

- **La vigente ya es la v1.4**, no la v1.3: `docs/AJILEI_Rankings_v1.3.md:1` dice «Sustituido por v1.4 — 2026-12-01» ⟂. La subida de POST-1 es **v1.4 → v1.5**.
- Lo que cambia ⟂ (líneas de la v1.4):
  - **§5** `:210-218`. La regla nueva sustituye a la de «no cuentan: `bono_bienvenida`…» (`:216`). Además, **P9-a:** los sueltos nombran `pack` (`:215`). La fila de tipos futuros (`:218`) pasa a «el tipo nace en la migración que lo estrena».
  - **§8.1** `:346-347`. **P9-b:** «seis tipos» → ocho con el bono (siete hoy). La firma de `ranking_semana_mio` lleva 7 columnas (con `premium`), no 6.
  - **§13** `:420`. **P9-c:** `pack` lo estrenó TIE-1b; PAS-1 solo lo escribirá.
  - Cabecera de cambios y §15 (`:459`): la decisión del 10-dic sustituye la del 28-nov sobre la bienvenida.
- **Invariantes** (`docs/AJILEI_Invariantes_v1.0.md`):
  - INV-91 (`:131`) **no** nombra tipos ni el bono, y no cambia ⟂.
  - INV-66 (`:106`) cita en su columna de vigilancia «D1–D9 … el neto por mesa». El texto sigue valiendo; solo se actualiza la cita si cambian D6 y D7 ⟂.
  - Ninguna INV dice que la bienvenida quede fuera ⟂.
- **Otros:** `docs/AJILEI_Tienda_v1.7.md:99` («Las HC compradas suman… también en Esta semana») sigue siendo cierto.

### B2.7 · Corpus de Mia

- `supabase/functions/mia/corpus.md:483-484` ⟂:
  - `:483` «Cuenta lo que ganaste en cada mesa cerrada esa semana, si saliste ganando, más lo que entró por constancia, videos y partida guiada.»
  - `:484` «**No cuenta el bono de bienvenida, y una mesa en la que perdiste no resta.**»
- **La copia en docs no es idéntica entera.** `docs/AJILEI_ASI-1_Corpus_v1.6.md` lleva 15 líneas de cabecera y es idéntica al byte desde `# PARTE A` ⟂, así que las líneas van desplazadas +15.
- **La prueba que lo vigila:** `scripts/testFuncionMia.test.js`.
  - `:353-359` compara la copia con el corpus.
  - `:343-351` **fija el texto de hoy**: `:347` exige «No cuenta el bono de bienvenida…» y `:349` exige dos `pack` ⟂.
  - Cambia en la misma tanda, traducida a la regla nueva.
- **Hay que hacer corpus v1.7** (y su copia `AJILEI_ASI-1_Corpus_v1.7.md`), y Victor despliega `mia`.

### B2 · Cuadro

| | Causa | Archivos | Arreglo | Vara | Riesgo | Min |
|---|---|---|---|---|---|---|
| P1 | Decisión de Victor del 10-dic | migración nueva · 4 guiones de verificación · `bancoImitado.js` (+`pack`, +bono) | Bono en los sueltos y en el índice | Grupos A/B de la migración · `rnk2_verificacion.sql` · `vitest` (`bancoImitado.test.js`) · `diagDSK rnk` | Que se cuele `ajuste_admin` o la devolución de sala | 45 |
| P9 | Normativo sin poner al día con TIE-1b | `docs/AJILEI_Rankings_v1.5.md` | Los tres huecos + la regla nueva | Lectura | — | 15 |
| Corpus | Arrastre de P1 | corpus + copia v1.7 + `testFuncionMia.test.js` | `:483-484` | `vitest` | Deploy de `mia` | 10 |

---

## B3 · P2, la cifra final entre personas con recargas

- **Hay error, solo en la pantalla, solo cuando la persona gana y recargó.** Comprobado en el código; la prueba en `vitest` no hizo falta, porque las dos fórmulas se leen sin ambigüedad.
  - `GameTable.jsx:2633`: `netas={fichasNetas(human.chips, human.entrada)}` (leído).
  - `src/hooks/sesionCore.js:77-79`: `chips - entrada` (leído).
  - En PvP, `entrada` es la de la mesa, fija: `vistaAMesa.js:88`, `VECES_ENTRADA[sala?.entrada ?? 'corta'] * vista.unit` (leído).
  - Lo recargado va aparte: `recargas`, `vistaAMesa.js:100` ⟂.
  - El tono sí lo resta: `vozHumanos.js:145`, `neta = yo.chips - (yo.entrada + (yo.recargas ?? 0))` (leído).
- **Qué ve el jugador.** Ejemplo: entra con 1.500, recarga 1.500 y cobra 4.500.
  - El neto real es +1.500, con tono de celebración.
  - `PantallaVictoria` cuenta «+3.000 Heptacoins». **Sale de más justo en lo recargado.**
  - También arrastra el punto de arranque del conteo del saldo (`Celebracion.jsx:196`) y su duración ⟂.
- **No afecta a nada más** ⟂:
  - el saldo pintado es `billetera.saldo`;
  - el servidor asienta `garantia_pvp`, `recarga_pvp` y `liberacion_pvp`, y `neto_jugador_mesa` suma las tres (`mespvp_v13_recarga.sql:41-54`, con su verificación B4: entrada 1.500, recarga 800, cobra 3.800 → neto 1.500);
  - `semana_fortunas` y los puntos tampoco usan esta cifra.
- **La rama no ganadora** (`finPvP.cifra`, `GameTable.jsx:2665-2670`) está bien ⟂.
- **Contra las IAS no pasa:** su motor sube `entrada` con cada recarga ⟂ (`scripts/testMesaAPU1.test.js:708-715`). El comentario de `GameTable.jsx:2624-2629` vale para las IAS, pero no para PvP.
- **Arreglo propuesto:**
  - En PvP, usar la neta que `finDePartida` ya calcula: `netas={finPvP ? finPvP.neta : fichasNetas(human.chips, human.entrada)}`. `finPvP.neta` existe (`vozHumanos.js:164`, leído).
  - La rama de las IAS queda igual al byte.
  - Corregir el comentario de `:2624-2629`.
- **Vara:**
  - Un caso de `vitest` con victoria entre personas y una recarga: neta = cobrado − entrada − recargas, y la pantalla recibe esa cifra. Hoy ninguna prueba cubre `netas` de `PantallaVictoria` en PvP ⟂.
  - Para que sea comprobable sin montar `GameTable`, la elección de la cifra va a un ayudante puro en `sesionCore.js`.
  - Control rojo: con la fórmula de hoy, el caso da 3.000.
- **Riesgo:** bajo. Toca una prop de `GameTable.jsx`, que no es protegido.
- **¿Hace falta una mesa real?** No para el diagnóstico. Para cerrar la validación visible, dos teléfonos: mesa de 2, uno recarga y gana la mesa; la cifra grande tiene que ser igual a la del libro.
- **Minutos:** 15.

---

## B4 · P3, el «+» de la Sala de espera

- **Normativa:**
  - **INV-76** (`docs/AJILEI_Invariantes_v1.0.md:116`) ⟂: «Desde MES-PvP 7a, tampoco desde la sala de espera, donde la entrada ya está cobrada y el reloj corre (ir a la tienda desmontaba la sala y la mesa arrancaba sin el jugador) …».
  - **Tienda v1.7 §13.1** (`:306-314`) ⟂:
    - `:309`: «Ninguna puerta desde la mesa … Tampoco desde la sala de espera ni desde la partida PvP mientras arranca o sale (INV-76)».
    - `:311`: el «+» «en todas las pantallas que lo pintan … abre Monedas».
    - **Las dos frases chocan.** Manda `:309`, que es la invariante.
  - **Qué debe hacer el «+» en la sala:** lo mismo que el avatar y la fila «Tapetes». Se queda en su sitio y, al tocarlo, avisa «Disponible fuera de la mesa» (`tie.cfg.fuera`).
- **Dónde se cablea hoy y por qué abre la Tienda** (leído):
  - `src/components/BarraSuperior.jsx:204-211`: `onClick={video?.abrirMonedas ?? undefined}`. La barra no tiene una prop para el «+».
  - `src/screens/SalaEspera.jsx:533-545` apaga el avatar (`onPerfil={() => avisar('tie.cfg.fuera')}`), pero el «+» no tiene cómo apagarse.
  - La sala va dentro de `conVideo` (`App.jsx:1052`, `:1098`), cuyo `MarcoVideo` da `abrirMonedas = () => abrirTienda('monedas')`.
  - `abrirTienda` (`App.jsx:371-374`) hace `setScreen('tienda')` y desmonta la sala con la entrada cobrada.
- **Caso hermano** ⟂: en el traje de `PartidaPvP` (arrancando, saliendo o muerta), la barra se pinta fuera de `conVideo`. El «+» queda **inerte**, sin aviso (`ASI-1_Corpus_Informe:165`). No desmonta nada, pero es mudo.
- **Arreglo propuesto:**
  - `BarraSuperior` acepta una prop opcional `onMas` que, si viene, sustituye a `video?.abrirMonedas`.
  - `SalaEspera` pasa `onMas={() => avisar('tie.cfg.fuera')}`.
  - En el traje de `PartidaPvP`, lo mismo mientras el asiento está vivo, si Victor lo quiere (Q5).
  - Sin CSS ni geometría.
- **Vara:**
  - Hoy **ninguna** cubre esto ⟂. `diagSAL sal` (`medirPerfil`, `:1069-1119`) toca el avatar y «Editar», no el «+». `diagDSK tienda` abre la tienda solo desde el lobby.
  - Propuesta: en `diagSAL sal`, estado `espera-nombres`, añadir a `esp.perfil` el toque del «+» con `sigueEnSala` + aviso.
  - Control rojo: sin la prop, la sala se desmonta.
  - `vitest` de `BarraSuperior`, si se quiere barato.
- **Normativos:** Tienda v1.8 deshace el choque de `:311` («salvo en la sala de espera y la partida PvP viva, donde avisa»), e INV-76 nombra el «+».
- **Corpus:** `corpus.md:57` y `:333` dicen que en la sala no se abre el Perfil ni «Tapetes»; se añade el «+».
- **Riesgo:** bajo. `BarraSuperior` está en nueve pantallas, pero la prop es opcional y sin ella el comportamiento es el de hoy.
- **Minutos:** 25 (código y vara) + 10 (normativos y corpus).

---

## B5 · P4 a P7

### P4 · «Omitir» del anuncio entre personas

- **Dónde:** `src/screens/AnuncioPvP.jsx:18-33` (leído). `AnuncioSimulado` pinta `.pvp-anu-omitir` siempre, sin estado ni temporizador. `pvp.css:300` no lo retrasa ⟂.
- **El árbitro no pone mínimo:** `volverAnuncio`, `partida.js:533-540`. Los tests aceptan `omite(e, 0, 3000)` ⟂.
- **Nunca tuvo el plazo** ⟂: la Fase 0 de MES-PvP lo propuso y la L-M 3 lo dejó sin él.
- **Norma:** Tienda v1.7 §10.1 `:215`, «con «Omitir» a los 5 s» (leído).
- **Contra las IAS no hay anuncio** (B1). El patrón bueno ya existe en el intersticial de SumaMente ⟂:
  - `IntersticialSumaMente.jsx:72`, `:103-110` y `:166-174`;
  - `OMITIR_MS = 5000` en `sumaCore.js:26`;
  - la caja de «Omitir» está siempre (O1) y el botón aparece a los 5 s.
- **Arreglo:**
  - En `AnuncioSimulado`, la caja del botón siempre reservada y el botón con `visibility: hidden` hasta los 5 s desde que se monta. Así no hay salto (O1).
  - Se reutiliza `OMITIR_MS` de `sumaCore.js`, sin cifra nueva.
  - Tope 30 s, igual que hoy.
  - El árbitro no cambia: el servidor no necesita el mínimo.
- **Vara:** punto nuevo en `diagDSK pvp`, escena `anuncio-yo`. Antes de 5 s el botón está oculto y con caja; a los 5 s ± 0,4, visible y con zona de 44. Control rojo: sin el retraso.
- **Riesgo:**
  - Que la escena `anuncio-vuelta` de `diagDSK pvp` pulse «Omitir» antes de 5 s. Habría que esperar en la vara, sin bajar ningún umbral.
  - Si la página se recarga a mitad de la pausa, los 5 s vuelven a empezar. Es aceptable y lo anoto.
- **Minutos:** 25.

### P5 · Consejo de la sala «15 veces la apuesta»

- **Dónde:** `src/config/textos.es.js:219`, `'sal.espera.consejo.3': 'Para sentarte necesitas 15 veces la apuesta de la mesa'` (leído).
  - La «TES:216» de la lista es de antes de `76b7cde`, que metió 3 líneas de Mia ⟂.
- **Uso:** dinámico en `SalaEspera.jsx:698`, ``t(`sal.espera.consejo.${consejo + 1}`)`` ⟂.
- **La cifra:** `src/config/salas.js:61`, `ENTRADAS_PVP = { corta: 15, llena: 50 }` (leído). El texto lleva el 15 escrito a mano.
- **Propuestas:**
  - **(a, recomendada)** sin cifra: «Para sentarte, tu saldo tiene que cubrir la entrada de la mesa». No envejece si cambian las entradas.
  - **(b)** con las dos: «Para sentarte necesitas 15 veces la apuesta en la Corta y 50 en la Llena».
- **Vara:** `src/config/textos.test.js`, si fija claves. Y una captura de `diagSAL sal` del estado de espera con el consejo 3 en 360×640: que no pase de su caja.
  - No sé si `diagSAL` muestrea ese consejo en concreto (rota cada 7 s); lo anoto como riesgo y lo compruebo en la tanda.
- **Referencia sellada:** ninguna conocida.
- **Minutos:** 5.
- **Corpus:** `corpus.md:299` ya dice 15/50 y está bien.

### P6 · Tres textos del tutorial (`src/config/textos.tut.es.js`, leídos)

| Clave | Hoy | Propuesta |
|---|---|---|
| `tut.cap2.p6` (`:146`) | «…el 7 de Oro es comodín de cualquier palo.» | «…el **7 de Oros** es comodín de cualquier palo.» |
| `tut.cap4.p2` (`:162`) | «…As, tres de diez y el 7 de Oro suman **52**…» | «…el **7 de Oros** suman **52**…» |
| `tut.cap9.p1` (`:197`) | «Tu saldo. Toca para ver tus monedas.» | «Tu saldo: las monedas que tienes.» (la píldora no es botón; el «+» lo explica otro paso) |
| `tut.cap1.p1` (`:129`) | «Esto es un AJILEI: 51 puntos. La jugada que gana en seco.» | «Esto es un AJILEI: 51 puntos. Casi nada le gana.» |

- **Por qué cambia `cap1.p1`:** en mesas de 4 y 5, un 51 con comodín empata con el AJILEI natural y gana el más cercano a la Mano. En la de 5 el 52 lo supera (`tut.cap4.p2`).
- **Vara:** `tut.lineas` de `scripts/tut/tut.mjs:290-310`, con techo de dos líneas en 360×640 ⟂, y `scripts/tut/temas.mjs:422` para los capítulos ⟂.
  - Las cuatro propuestas son igual de largas o más cortas que el texto de hoy, así que no deberían romper el techo. Se mide en la tanda.
- **Referencia sellada:** ninguna. `tut.lineas` mide líneas, no texto.
- **Corpus:** `corpus.md:157` cita «La jugada que gana en seco»; cambia con la clave.
- **Minutos:** 10.

### P7 · `aria-label` de la barra inferior del lobby

- **Dónde:** `src/screens/Lobby.jsx:273`, `<nav className="lob-nav" aria-label={t('lob.cfg.titulo')}>` (leído). `lob.cfg.titulo` = «Configuración», el título de la hoja ⚙.
- **Qué contiene la barra** ⟂: «Rankings», «Tienda» y «Cómo se juega» (`:278-288`). Ningún ajuste.
- **Arreglo:** una clave nueva, `lob.nav.aria`: «Menú principal».
- **Vara:** `textos.test.js` (la clave existe y no está vacía). Ningún guion lee ese `aria-label` (grep en `scripts/`).
- **Minutos:** 5.

---

## B6 · P8, los «si caben»

| # | Hallazgo | Comprobación | Arreglo | Min |
|---|---|---|---|---|
| lec | Dos excepciones muertas en `scripts/lec/lec.mjs`: `:79` `'.tie-estante .tie-pronto'` y `:80` `'.vid-pastilla'` (leídas). Ninguna clase existe en `src/` ⟂. No dan rojo porque `runLec` solo marca «sin medir» los `pisos` (`:190`) ⟂. Ya anotadas en el informe de TIE-1b 1b-iii `:241` ⟂ | Leído | Quitar las dos entradas. No cambian ninguna medida. Vara: `diagDSK lec` sigue verde con las mismas cifras | 5 |
| claves | Tres claves con 0 usos fuera de su definición: `video.hoja.paquetes` (`textos.es.js:535`), `mia.quedan` (`textos.mia.es.js:31`) y `tut.indice.guiada` (`textos.tut.es.js:37`). Grep mío: 0 usos en `src/` y `scripts/` | Leído; que sean las **únicas** de 766 claves es del lector ⟂ | Quitarlas. Vara: `vitest` (`textos.test.js`, por si fija paridad o conteos) | 5 |
| `.csj-pronto` | Solo en `src/styles/comoSeJuega.css:51` (grep mío). Fuera de `src/`, solo la citan las guardas del arnés que exigen que **no** aparezca (`scripts/tut/puerta.mjs:74`, `temas.mjs:261`) ⟂ | Leído | Quitar la regla. Es retirar CSS muerto, no aditivo: **lo pregunto** (Q6) | 2 |
| `sal.6` | Corrí `node scripts/diagSAL.mjs sal espera-nombres --puerto=5176` una vez. **Rojo, código 1**, en los 6 tamaños, por un solo punto: `esp.sillas` espera las iniciales `['D','M','C']` y lee `['D','','']`. Lo demás de `sal.6`, en verde. Causa: la silla pinta `<Avatar … inicial={<span className="sal-esp-ini">…}>` (`SalaEspera.jsx:665`). Con avatar no hay `.sal-esp-ini`, y las dos invitadas sembradas tienen avatar en el bypass ⟂ (desde TIE-1b 1b-ii-b ⟂) | **Rojo falso de la vara**, no defecto de la pantalla. La silla muestra el avatar, que es lo correcto desde INV-95 | Recablear `esp.sillas` en `diagSAL.mjs:798, :885-893`: «por cada silla ocupada, su avatar **o** su inicial esperada». Se traduce la referencia, no se resella. Control rojo: una silla sin avatar ni inicial | 15 |

---

## B7 · Plan de la tanda y riesgos

### B7.1 · Tramos

- **A · SQL** (P1). Migración `…_post1_semana.sql`: `create or replace semana_fortunas` + el índice, con los Grupos A/B comentados. Se traducen los cuatro guiones de verificación (B2.4).
  → **STOP-A**: `db push` de Victor y su corrida de `rnk2_verificacion.sql`. **45 min.**
- **B · cliente, textos, normativos, corpus y varas.**
  - Código: P2, P3, P4, P5, P6, P7, `bancoImitado.js` (`pack` + bono) y los «si caben» que elija el rector.
  - Normativos: Rankings v1.5 (P1 + P9), Tienda v1.8 (§10.1 de B1 y §13.1 de P3, más «Omitir»), INV-76 y, si Q1 lo pide, la nota de B1.
  - Corpus v1.7 y su copia, con `testFuncionMia.test.js`.
  → **STOP-T**: pruebas de Victor en PC y en el S25 por túnel (la sala con el «+», el «Omitir» a los 5 s, una victoria PvP con recarga) y el deploy de `mia`. **110 min.**
- **C · commits atómicos** en el orden núcleo → API → arnés → pantallas → informes, con el mapa archivo → commit antes del primer `git add`, la prueba de cada commit aislado en worktree y la limpieza.
  → **STOP-C.** **40 min.**
- **No pide lámina.** El único cambio visible de forma es el «Omitir» que aparece a los 5 s, y su caja ya está (O1). Si el rector lo quiere ver, basta una captura de `diagDSK pvp`.

### B7.2 · Archivos que tocaría

- **SQL y guiones:** migración nueva; `supabase/pruebas/rnk2_verificacion.sql`, `rnk2_datos_verificacion.sql`, `tie1b_datos_verificacion.sql` y `tie1b_verificacion.sql`.
- **Cliente:**
  - `src/components/GameTable.jsx` (P2, una prop y un comentario), `src/hooks/sesionCore.js` (+ test);
  - `src/components/BarraSuperior.jsx` y `src/screens/SalaEspera.jsx` (P3), y quizá `src/screens/PartidaPvP.jsx` (Q5);
  - `src/screens/AnuncioPvP.jsx` y `src/styles/pvp.css` (P4);
  - `src/config/textos.es.js` (P5, P7 y claves), `textos.tut.es.js` (P6 y clave), `textos.mia.es.js` (clave);
  - `src/screens/Lobby.jsx` (P7), `src/dev/bancoImitado.js` (+ test);
  - `src/styles/comoSeJuega.css` (si Q6).
- **Arnés:** `scripts/diagSAL.mjs` (vara del «+» y recableado de `esp.sillas`), `scripts/pvp/pvp.mjs` (vara del «Omitir»), `scripts/lec/lec.mjs` (dos entradas).
- **Docs:** `docs/AJILEI_Rankings_v1.5.md`, `docs/AJILEI_Tienda_v1.8.md`, `docs/AJILEI_Invariantes_v1.0.md` (INV-76 y las filas de los normativos), `supabase/functions/mia/corpus.md`, `docs/AJILEI_ASI-1_Corpus_v1.7.md`, `scripts/testFuncionMia.test.js` e informes.
- **Protegidos:** **ninguno** (lista canónica `docs/AJILEI_Protegidos_v1.0.md:95-103`, siete archivos, leída). `GameTable.jsx` no lo es; `gameTable.css` sí, y no hace falta.

### B7.3 · Varas antes del STOP-C

- `npx eslint .` → `npx vitest run` → `npm run guiones` → `1.8b`.
- `diagSAL sal` (los 19 estados, con el «+» y `esp.sillas` recableado).
- `diagDSK pvp` («Omitir»), `diagDSK rnk` (la semana con el banco imitado), `diagDSK tut` (temas, puerta y `tut.lineas`), `diagDSK lob`, `diagDSK tienda`, `diagDSK lec`.
- `diagDSK cfg`: la barra se pinta en el ⚙ y en el Perfil.
- **Control de las IAS:** `GameTable.jsx` está en el grafo y P2 lo toca. Victor decide si lanzar la corrida larga; la rama de las IAS queda igual al byte.

### B7.4 · Riesgos

- **El mayor del plan inicial (la rutina de anuncios contra las IAS) desaparece:** no existe y POST-1 no la crea.
- Quedan estos:
  1. Que se cuele `ajuste_admin` o la devolución de sala en la semana (B2.4, Grupos A/B).
  2. Que la vara del «Omitir» pida esperas en las escenas `anuncio-*` de `diagDSK pvp`.
  3. Que la prop `onMas` se olvide en el traje de PvP (Q5).
  4. El deploy de `mia` y el `db push` dependen de Victor y cortan los STOP.

---

## §R · Cuadro resumen

| # | Causa | archivo:línea | Arreglo propuesto | Vara | Riesgo | Min |
|---|---|---|---|---|---|---|
| P0 | No existe pauta contra las IAS; la única es entre personas (`% 15` ∈ {7, 0}) | `src/arbitro/reloj.js:60` · `partida.js:352-366` · Tienda v1.7 `:118`, `:214` | Ningún código. Corregir la frase de Tienda §10.1. Si se quiere la pauta contra las IAS, campaña propia | (ninguna en POST-1) | Nulo para PvP | 5 |
| P1 | Decisión del 10-dic | `tie1b_tienda.sql:716-721, :757` | Bono en los sueltos y en el índice; `ajuste_admin` fuera (Q2); mesas por neto (Q3) | Grupos A/B · `rnk2_verificacion.sql` · `vitest` · `diagDSK rnk` | Colar tipos | 45 |
| P2 | `netas` no resta las recargas en PvP | `GameTable.jsx:2633` · `sesionCore.js:77-79` · `vistaAMesa.js:88` | `finPvP ? finPvP.neta : fichasNetas(…)` | `vitest` nuevo con control rojo | Bajo | 15 |
| P3 | El «+» de la barra no se puede apagar | `BarraSuperior.jsx:204-211` · `SalaEspera.jsx:533-545` · `App.jsx:371-374` | Prop `onMas`; en la sala, el aviso «Disponible fuera de la mesa» | `diagSAL sal` (`esp.perfil` + «+») | Bajo | 35 |
| P4 | «Omitir» sin plazo | `AnuncioPvP.jsx:18-33` | Oculto (con caja) hasta `OMITIR_MS` | `diagDSK pvp` punto nuevo | Esperas en la vara | 25 |
| P5 | 15 escrito a mano; la Llena es 50 | `textos.es.js:219` | Frase sin cifra | `textos.test.js` · captura `diagSAL` | Mínimo | 5 |
| P6 | Tres textos inexactos (+ el corpus) | `textos.tut.es.js:129, :146, :162, :197` | Tabla de B5 | `tut.lineas` (`tut.mjs`, `temas.mjs`) | Techo de 2 líneas | 10 |
| P7 | Clave reutilizada | `Lobby.jsx:273` | `lob.nav.aria` «Menú principal» | `textos.test.js` | — | 5 |
| P8 | Restos muertos y una vara vieja | `lec.mjs:79-80` · 3 claves · `comoSeJuega.css:51` · `diagSAL.mjs:798, :885-893` | Quitar · quitar · quitar (Q6) · recablear | `diagDSK lec` · `vitest` · `diagSAL sal` | Bajo | 27 |
| P9 | Rankings sin poner al día con TIE-1b | Rankings v1.4 `:215`, `:347`, `:420` | v1.5 | Lectura | — | 15 |

Total estimado de Claude Code: unos **195 min** en tres sesiones con STOP (A 45 · B 110 · C 40).

---

## §Q · Preguntas para Victor (una recomendación cada una)

1. **Q1 · ¿Quieres una pauta contra las IAS?** Hoy no existe y nunca existió (B1).
   - **Recomendación: no en POST-1.** Corregir la frase de Tienda §10.1 y, si la quieres, abrir una campaña propia con lámina.
   - Por qué: es una rutina nueva, no un arreglo. Tienda §4 dice hoy que contra las IAS no hay pausa.
2. **Q2 · ¿`ajuste_admin` positivo cuenta en «Esta semana»?**
   - **Recomendación: no.**
   - Por qué: no lo da el juego, lo das tú a mano (cuentas de prueba, correcciones). Con la regla literal, cada carga de prueba subiría el ranking. Va escrito como excepción en §5.
3. **Q3 · ¿Las mesas cuentan por su neto positivo (como hoy) o por lo cobrado?**
   - **Recomendación: neto positivo.**
   - Por qué: con lo cobrado, sentarse y levantarse sube puestos sin ganar (B2.3). La devolución de la sala, que es tuya, tampoco cuenta.
4. **Q4 · ¿Metemos ya la hora del servidor en `ranking_semana_mio`?**
   - **Recomendación: no, va con la próxima campaña de Rankings.**
   - Por qué: cambia la firma (drop/create y permisos), A3, el banco imitado y `Rankings.jsx`. No es corto.
5. **Q5 · ¿El «+» del traje de la partida PvP viva también avisa «Disponible fuera de la mesa»?** Hoy está mudo.
   - **Recomendación: sí, en la misma tanda.**
   - Por qué: es la misma prop y el mismo aviso. Un botón mudo parece roto.
6. **Q6 · ¿Se puede retirar el CSS muerto `.csj-pronto`?** La regla es «CSS aditivo estricto».
   - **Recomendación: sí, con autorización expresa en la ficha.**
   - Por qué: nadie la usa, y el arnés ya exige que no aparezca.
7. **Q7 · El consejo de la sala (P5): ¿sin cifra o con 15 y 50?**
   - **Recomendación: sin cifra.**
   - Por qué: no envejece si cambian las entradas, y no miente en ninguna mesa.

---

## §T · Tiempo, aforo y lectores

- **Tiempo real:** 18:36 → 18:51, unos **15 min** de los 60 del tope.
  - Las dos sondas (11 + 9 manos) y `diagSAL sal espera-nombres` corrieron en paralelo con la lectura.
  - El `npm run build` se lanzó para una corrida contra 4173 que no hizo falta: `diagSAL` levanta su propio servidor de desarrollo con bypass.
- **Aforo:** el plan no cortó la sesión antes del STOP-0.
- **Lectores:** tres `Explore` en paralelo (B2 · B3+B4 · B5+B6), de los cuatro permitidos. El B1 lo hice yo entero. Sus datos clave los comprobé en el código; lo que no, va con ⟂.
- **Pruebas corridas:**
  - sonda B1 Pro/4: 11/11 manos, sin pauta;
  - sonda B1 Básico/2: 9/9 manos, sin pauta;
  - `diagSAL sal espera-nombres`: rojo, código 1, solo `esp.sillas` en `sal.6` (B6);
  - `npm run build`: código 0.
  - No se corrió `eslint` ni `vitest`: en esta fase no hay cambios que medir.
- **Limpieza:**
  - Paré mis servidores (5173 y 4173); el de 5176 lo cerró el propio arnés. Los tres puertos quedaron libres.
  - Quedan fuera del repo: `sondaPauta.mjs`, los logs y las capturas, en el scratchpad.
  - Dentro del repo, en carpetas ignoradas: `dist/` y `capturas-sal/`.
- **Fuera de alcance, anotado y sin arreglar:**
  - `src/dev/bancoImitado.js` sin `pack` (B2.1), propuesto dentro de P1;
  - el comentario de `GameTable.jsx:2624-2629` (B3);
  - el «+» mudo del traje de `PartidaPvP` (Q5);
  - la cita de Rankings «v1.3» en la ficha: la vigente es la v1.4.
