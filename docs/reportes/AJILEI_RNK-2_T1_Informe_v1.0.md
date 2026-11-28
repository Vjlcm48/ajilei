# AJILEI · RNK-2 · Tanda 1 · «Esta semana» en los dos rankings · Informe · v1.0

- **Ficha:** `AJILEI_RNK-2_T1_v1.0.md` (rector) · **Normativo:** `docs/AJILEI_Rankings_v1.3.md` (sustituye a la v1.2) · **Antes:** `docs/reportes/AJILEI_RNK-2_Fase0_Informe_v1.0.md` y `docs/reportes/AJILEI_RNK-2_Fase1L_Informe_v1.0.md`
- **Fecha:** 2026-11-28 · **Ejecutor:** Claude Code · **Base:** `7f8b150`
- **Escrito para:** el rector y Victor
- **Estado:** STOP-C. Túnel de Victor al 100 % (§6); cinco commits `rnk2-a…e` con sus aislados y el respaldo `respaldo-rnk-2` (§7). El push a `main` es de Victor.

---

## Resumen

Rankings abre ahora en «Esta semana» en las dos pestañas, con una segunda fila de chips, «De siempre» · «Esta semana», y «Cierra en…» dentro de la fila (V1 C). La semana vacía se ve como la de hoy (V2 A).

- **La base de datos:** la semana la calcula el servidor (`semana_chicago`) y la sirven dos RPC hermanas de nombre nuevo, `ranking_semana_top` y `ranking_semana_mio`, con sus dos índices. Las RPC de hoy no se tocaron. La migración la aplicó Victor (`db push`), y su guion dio 22/22 PASA.
- **El cliente:**
  - «De siempre» va por el mismo camino que antes.
  - «Esta semana» pasa por `src/lib/rankingVentanaApi.js`, que viaja en el trozo de Rankings.
  - «Cierra en…» usa el `hasta` del servidor y su hora (`ahora()`): el reloj del teléfono no cuenta, y la pantalla no tiene ningún reloj propio.
- **El peso:** `1.8b` queda en **180,2 KiB**, con el crudo idéntico (651,6).
- **El arnés:** `diagDSK rnk` pasa con **18/18** puertas más la consola. Son tres puertas nuevas, y cada una se puso en rojo una vez a propósito (§3). `diagDSK suma` pasa con 10/10, con el caso nuevo del cambio de ventana.
- **El mando `?rnk=` de la lámina se retiró**, junto con las variantes no elegidas (V1 A y B, V2 B) y la clave «1 día».

---

## §1 · La migración (tramo A)

`supabase/migrations/20261128150000_rnk2_semana.sql` es aditiva y no cambia ninguna función de las de hoy.

| Pieza | Qué hace |
|---|---|
| `semana_chicago(p_ts, p_atras smallint default 0)` | Devuelve `[desde, hasta)` de la semana de Chicago. Las semanas hacia atrás y los 7 días se suman sobre la hora local de Chicago, no sobre UTC. Es `immutable`, como `dia_chicago`. Interna |
| `semana_maestros`, `semana_fortunas` | Dan la cifra de cada jugador en una ventana y la hora de la última línea que contó. `semana_fortunas` es el **único sitio** con la lista de tipos (cierres, neto y sueltos), más el predicado del índice. Internas |
| `semana_puestos` | Ordena la semana una sola vez para el top y para «Tu posición»: cifra, quién llegó antes y `lower(username)`. Solo entra quien tiene cifra > 0. Interna |
| `ranking_semana_top` | Las 100 primeras filas, con exactamente las columnas de `ranking_top` |
| `ranking_semana_mio` | **Siempre una fila** `(puesto, total, franja, cifra, desde, hasta)`. Sin fila en la semana, las cuatro primeras van nulas. Sin sesión, con un ranking desconocido o con `p_atras` negativo, cero filas |
| Índices | `libro_puntos_creado_idx (creado_en)` y `movimientos_semana_idx (creado_en)`, limitado a los seis tipos que suman en la semana |
| Permisos | Las dos RPC, solo para `authenticated`; las cuatro internas, para nadie |

**Las pruebas:**
- **`supabase/pruebas/rnk2_verificacion.sql`** es el guion que pega Victor: 22 filas, sin escrituras.
  - Grupo A: firmas, permisos, índices y seis casos de la semana, entre ellos la de 167 h y la de 169 h.
  - Grupo B: las dos RPC contra G-3a y G-3b del informe de la Fase 0, con la semana escrita a mano.
- **`supabase/pruebas/rnk2_datos_verificacion.sql`** crea cuentas, así que solo corre en el banco en memoria: 9 filas. Comprueba con cifras exactas:
  - el neto de cada mesa, incluida una cuya entrada cayó la semana anterior;
  - lo que no cuenta: bienvenida, ajuste del administrador, «Mano actual», compra y devolución de la sala de espera;
  - los dos desempates, el corte en 100 filas (105 jugadores con fila) y `p_atras` = 1.
- **`npm run guiones`:** verde, 14 guiones × 2 pasadas, sin rastro.
- **El rojo provocado:**
  - sumar los 7 días sobre UTC → caen A9, A10 y A12;
  - contar la bienvenida → caen D6 y D7.
- **La corrida real** (Victor, 2026-11-28, después del `db push`): **22/22 PASA**, consulta guardada como «RNK-2 · verificación». Las filas, tal como las pegó Victor (sin la columna `prueba` larga):

| Prueba | Resultado | Detalle |
|---|---|---|
| A1 · existen las cuatro internas y las dos RPC | PASA | 6 de 6 |
| A2 · `ranking_semana_top` con las columnas de `ranking_top` | PASA | `TABLE(puesto integer, username text, cifra bigint, es_tu boolean, pais text, estado text)` |
| A3 · `ranking_semana_mio` devuelve `(puesto, total, franja, cifra, desde, hasta)` | PASA | `TABLE(puesto integer, total integer, franja smallint, cifra bigint, desde timestamptz, hasta timestamptz)` |
| A4 · `ranking_top`, `ranking_mio` y `mini_perfil` con su forma de CFG-1b | PASA | top=t · mio=t · mini_perfil=t |
| A5 · RPC definer, internas invoker, `search_path` vacío, `semana_chicago` immutable | PASA | definer 2 de 2 · invoker 4 de 4 · `i` |
| A6 · las RPC solo para `authenticated`; las internas para nadie | PASA | authenticated=t · anon fuera=t · internas abiertas=0 |
| A7 · los dos índices, con los seis tipos en el predicado | PASA | libro=t · movimientos=t · 6 de 6 · sin bienvenida ni entrada=t |
| A8 · miércoles 25-nov-2026 | PASA | 2026-11-23 06:00 → 2026-11-30 06:00 · 168 h |
| A9 · miércoles 10-mar-2027 | PASA | 2027-03-08 06:00 → 2027-03-15 05:00 · 167 h |
| A10 · miércoles 3-nov-2027 | PASA | 2027-11-01 05:00 → 2027-11-08 06:00 · 169 h |
| A11 · el borde del lunes 00:00:00 | PASA | lunes 30 → desde 2026-11-30 06:00 · domingo 29 → hasta 2026-11-30 06:00 · lunes 15-mar-2027 → desde 2027-03-15 05:00 |
| A12 · `p_atras` = 1, hoy y a través del cambio de hora | PASA | pasada 2026-11-16 06:00 → 2026-11-23 06:00 · la de 167 h por atrás: 2027-03-08 06:00 → 2027-03-15 05:00 |
| A13 · la semana en curso contiene `now()` | PASA | 2026-11-23 06:00 → 2026-11-30 06:00 |
| B0 · la semana que mira el Grupo B | PASA | `p_atras`=0 · 2026-11-23 06:00 → 2026-11-30 06:00 |
| B1 · Maestros = G-3a fila a fila | PASA | 5 filas y 5 · cifra del 1.º = 24 |
| B2 · Fortunas = G-3b fila a fila, sin la bienvenida | PASA | 6 filas y 6 · cifra del 1.º = 4800 |
| B3 · Maestros: «Tu posición» del último = su fila del top | PASA | puesto 5/5 · total 5/5 · franja 100 · cifra 14/14 |
| B4 · Fortunas: «Tu posición» del último = su fila del top | PASA | puesto 6/6 · total 6/6 · franja 100 · cifra 500/500 |
| B5 · sin fila: una fila con nulos y la ventana llena | PASA | filas=1 · puesto nulo · ventana=t · es_tu en el top=0 |
| B6 · ranking «otra» o nulo: cero filas | PASA | 0 · 0 · 0 · 0 |
| B7 · `p_atras` = 1 en las dos pestañas, pegada a la de hoy | PASA | maestros 4 · fortunas 4 · hasta pasada = desde en curso = 2026-11-23 06:00 |
| B8 · sin sesión o `p_atras` negativo: cero filas | PASA | −1: 0 y 0 · sin sesión: 0 y 0 |

---

## §2 · El cliente (tramo B)

| Archivo | Qué |
|---|---|
| `src/lib/rankingApi.js` | Dos añadidos mínimos: `top(ranking, nombre)`, para pasar el nombre de la RPC hermana, y `rpc`, la llamada cruda con el mismo tope y el mismo `sinred`. «De siempre» no cambia: `top(r)` y `mio(r)` piden lo mismo que antes, byte a byte |
| `src/lib/rankingVentanaApi.js` (nuevo) | `conVentana(api)` → `top(r, v)`, `mio(r, v)`, `ahora()`. Valida la ventana (otra no sale a la red) y traduce la ventana a ms. En la semana, `mio` es `{ ok, mio, semana: { desde, hasta } }` aunque no haya fila |
| `src/screens/rankingsVentanaCore.js` | `textoCierra` sin la clave «1 día», y `desfaseDe(servidor, local)` |
| `src/screens/Rankings.jsx` | Solo V1 C y V2 A. Pide `top`, `mio` y, en la semana, `ahora` a la vez. La clave de la petición y la frescura van por pestaña × ventana. Sin relojes |
| `src/styles/rankings.css` §11 | La fila `auto auto minmax(0,1fr)` con el rótulo a la derecha, y las dos columnas. Sin las reglas de V1 A y B ni de V2 B |
| `src/config/textos.rnk.es.js` | 12 claves, todas en uso: lo comprueba una prueba que compara la lista entera |
| `src/dev/bancoImitado.js` | El contrato de la migración: `total` nulo sin fila, `p_atras` y `ahora`. La Fortunas semanal propia sale de su libro de movimientos con la regla de `semana_fortunas`. Los demás jugadores siguen sembrados |
| `src/dev/billeteraFalsa.js` | Sin el mando `?rnk=`. El bypass siembra siempre la semana de la lámina, con DevLocal dentro |
| `src/dev/sembradosRanking.js` | Los diez sembrados de la semana la llevan en `semana`, y `crearBanco` la siembra sola. Así todo banco sembrado con `sembradosRanking()` abre «Esta semana» con filas: el bypass, `rnk`, `suma`, `cfg`, `vis1` y `diagCEL0` |

**Pruebas:** `npm test` completo en verde (ver §4). Son nuevas `src/lib/rankingVentanaApi.test.js` (contra `crearRankingApi` y el banco) y los casos de `rankingsVentanaCore.test.js` y `bancoImitado.test.js`.

---

## §3 · Lo medido

### 3.1 · La fila C en 360×640, con el texto más largo

Lo mide `rnk-cierra` en cada corrida. La ventana se fija a 40 min del cierre.

| | «Esta semana» | «De siempre» (rótulo vacío) |
|---|---|---|
| Rótulo | «Cierra en menos de 1 h», **sin cortar** | vacío |
| Celda del rótulo | 134,42 px | — |
| Chips | 90,06 / 95,95 px, alto 44 / 44 | 90,06 / 95,95 px, alto 44 / 44 |
| Fila | 44 px | 44 px |

**No se corta ni empuja los chips:** no hay STOP.

### 3.2 · `1.8b`

| | Cable | Crudo |
|---|---|---|
| Base (`7f8b150` y la lámina) | 180,2 KiB | 651,6 KiB |
| Tanda | **180,2 KiB** (184.567 B) | **651,6 KiB** |

Llegar ahí costó tres intentos, todos medidos:
1. **La ventana dentro de `rankingApi.js`:** 180,4. Ese archivo viaja en la entrada, porque `App.jsx` lo importa.
2. **El trozo importando cuatro nombres de `rankingApi.js`:** 180,3 (184.583 B). Cada nombre que un trozo importa de un módulo de la entrada es una exportación más de la entrada.
3. **Lo que quedó:**
   - `top` con el nombre de la RPC y `rpc` expuesto;
   - en el trozo, copias de `RANKINGS`, `INVALIDO` y `traducirMio`, probadas contra las originales;
   - ninguna importación desde la entrada.

   Son 184.567 B, 9 B por debajo del redondeo a 180,3. La base exacta con el `rankingApi.js` de HEAD son 184.554 B: la tanda le suma 13 B.

### 3.3 · Las puertas nuevas, en verde y en rojo

`diagDSK rnk`: **VERDE**, 18 puertas más la consola. `rnk-fresco` pasa de 4 a 6 medidas.

| Puerta | Lo que mide (verde) |
|---|---|
| `rnk-ventana` (4) | Abre en la semana: 9 filas, «Puesto 6». Llamadas: `ranking_semana_top` 1, `ranking_semana_mio` 1, `ahora` 1, y ninguna de siempre. «De siempre» trae 100 filas con `ranking_top`/`ranking_mio`, y la lista mide 563,3 en semana, siempre y semana: no salta. La ventana se conserva al cambiar de pestaña (Fortunas semana: 11 filas, «Puesto 7»). Al salir en «De siempre» y volver, abre otra vez en la semana |
| `rnk-semana-vacia` (3) | Semana sin nadie, en las dos pestañas: estado `vacio`, la cabecera sola, nada en la lista, la banda con su frase y borde `dashed`, y «Cierra en…» igual. Con filas pero sin la tuya: 8 y 10 filas, ninguna «· tú», y la frase en la banda |
| `rnk-cierra` (5) | «Cierra en 3 días», «Cierra en 5 h» y «Cierra en menos de 1 h», vacío en «De siempre». El más largo, como en 3.1. Con el reloj del teléfono dos días adelantado dice «Cierra en 3 días»; sin el desfase diría «24 h». `Rankings.jsx` no tiene ningún reloj |
| `rnk-fresco` (+2) | En la semana, a 59 s no pide nada. A 61 s pide `ranking_semana_top`, `ranking_semana_mio` y `ahora` una vez cada una, y ninguna de siempre; sin «Cargando…» y con el rótulo repintado |

**En rojo a propósito** (una corrida con tres mutaciones a la vez; después, el código se restauró y se comparó byte a byte):

| Mutación | Cae | Medida en rojo |
|---|---|---|
| Al cambiar de pestaña, la ventana vuelve a la inicial | **rnk-ventana** (y solo ella) | «siempre→Maestros» abrió en `semana` con 9 filas |
| `estadoConVentana` deja vacía solo a Maestros | **rnk-semana-vacia** | Fortunas vacía en `listo` |
| «Cierra en…» con la hora local, sin el desfase | **rnk-cierra** | «Cierra en 24 h» con el reloj adelantado |

Las otras quince puertas y la consola siguieron en verde en esa corrida.

`diagDSK suma`: **VERDE**, 10/10. La celda nueva cambia de ventana tres veces con el contador en n = 7, y el contador no se mueve.

---

## §4 · Varas del STOP-T

| Vara | Resultado |
|---|---|
| eslint (`npm run lint`) | limpio: 0 errores y 0 avisos, igual a la base |
| `npm test` | 123/123 archivos, 3.248 pruebas, 0 fallidas |
| `npm run guiones` | VERDE, 14 guiones × 2 pasadas, med_consultas 14/14 |
| `1.8b` | VERDE, 180,2 KiB (184.567 B), crudo 651,6 |
| `diagDSK rnk` | VERDE, 18/18 más la consola (23 s) |
| `diagDSK suma` | VERDE, 10/10 (57 s) |
| `diagDSK cfg` | VERDE (incluido `cfg.contraste`) |
| `npm run varas -- commit` | **código 0**, 11 varas: eslint, vitest, build, guiones, 1.8b, pue.espera, pvp.mesa (7 min 24 s), pvp.lm (7 min 37 s), lec.mapa (44 s), tut y humo (13 min 24 s) |
| `diagDSK msg` | código 1 **solo** por el barrido «Heptacoins» con 0 medidas: la excepción de INV-22, la misma de tandas anteriores. Compositor, jugado, fin, Δ larga y caza, en verde |

La primera corrida de `varas -- commit` salió con `lec.mapa` y `humo` (`cfg`) en rojo: eran arneses que daban por hecho «De siempre» al abrir (§5, punto 10). Arreglados, la segunda corrida da código 0.

---

## §5 · Desviaciones y decisiones de ejecución

1. **La API de la semana va en un archivo aparte**, `src/lib/rankingVentanaApi.js`, en vez de dentro de `rankingApi.js` (B.1). La razón es el peso (§3.2). En `rankingApi.js` solo entran `top(r, nombre)` y `rpc`. «De siempre» sigue sin cambiar ni un byte de su camino.
2. **El desfase de reloj viene de `ahora()`.** La ficha pedía «el desfase que ya usa `video_reinicio`», pero las RPC de la semana no devuelven la hora del servidor, y la migración ya estaba aplicada. `ahora()` existe desde SAL-A, así que la pantalla la pide a la vez que la semana: una llamada más por consulta semanal, sin migración. El banco imitado aprendió `ahora`.
3. **Cuatro funciones internas** en la migración, en vez de un `case` dentro de cada RPC, como se dijo en el STOP-A. Así la lista de tipos y el orden viven en un solo sitio.
4. **Dos guiones:** el de Victor no escribe y el de datos corre solo en PGlite. El molde vivo es `npm run guiones`, no vitest.
5. **En el SQL Editor, `p_atras` se escribe `1::smallint`.** Un `1` suelto es `integer` y no resuelve la función; PostgREST convierte solo.
6. **El mando `?rnk=` se retiró:** `diagDSK rnk` corre sobre la build (4173) con su propio banco y no lo necesita. El bypass de 5173 enseña siempre la semana sembrada, con DevLocal dentro: 6.º en Maestros y 7.º en Fortunas.
7. **La guardia de `dist/` de la lámina no existía como prueba:** fue una comprobación a mano en el STOP-L. No hay nada que retirar.
8. **`rnk-abre` mide además que abre en la semana.** Las puertas de RNK-1 tocan «De siempre» antes de medir, para seguir midiendo las 100 filas.
9. **El banco del bypass y de `rnk` siembra la semana con horas relativas a su nacimiento.** El lunes temprano algunas filas caen en la semana pasada: es lo esperado.
10. **La primera corrida de `npm run varas -- commit` salió roja por dos arneses viejos que daban por hecho «De siempre» al abrir**, no por el producto. Se arreglaron los dos y se volvió a correr todo (§4):
    - `lec.mapa` buscaba `.rnk-fin`, que solo existe con 100 filas. Ahora `scripts/lec/lec.mjs` mide la semana y además «De siempre».
    - El modo `cfg` de `humo` esperaba `listo` con un banco sin semana, que abre vacío. Ahora los sembrados llevan su semana (§2).

    En el STOP-T, «Cierra en…» no tenía piso propio en `LEC_PISOS`, porque los pisos los aprueba Victor, y pasaba el piso global de 9 px. **Tramo C:** el rector lo selló (punto 11).
11. **Dos añadidos del rector en el tramo C**, antes de los commits:
    - **§12 del normativo v1.3**, fila nueva: «`ranking_semana_mio` devuelve la hora del servidor y la pantalla deja de pedir `ahora()` · con la próxima migración que toque Rankings». Cierra el coste del punto 2.
    - **`LEC_PISOS` gana `.rnk-cierra`**, junto a los demás pisos de Rankings, con su tamaño medido: **10,44 px en T1, 11,31 en T2 y 10,44 en T3**, sellado como 10,4 · 11,3 · 10,4 (la tabla va con un decimal y tolera 0,25). Se midió poniendo un piso de 99 que `lec.mapa` dio en rojo con la cifra real; sellado, `lec.mapa` volvió a VERDE con 30 pisos (42 s). Va en el commit del arnés (`rnk2-c`); la fila de `diagDSK lec` de Invariantes pasa a 30 pisos, en el de documentos (`rnk2-e`).

---

## §6 · El túnel (STOP-T, Victor)

Victor, 2026-11-28, sobre la build de la tanda (`npm run build` → `vite preview --host` → `cloudflared`), en el **S25** (`test1976`) y el **Motorola** (`ticotest2022`): **T1–T7 al 100 %**.

| Paso | Qué se miró | Resultado |
|---|---|---|
| T1 | Abre en «Esta semana» en Maestros con las cifras de G-3a; Fortunas-semana con el empate a 4.800 en el orden de G-3b | PASA |
| T2 | Cambiar de pestaña conserva la ventana; «De siempre» y vuelta sin saltos; «De siempre» es la de hoy | PASA |
| T3 | «Tu posición» en las cuatro combinaciones; los mini-perfiles propio y ajeno como antes | PASA |
| T4 | «Cierra en…» con el grano del día (sábado: días) | PASA; el rótulo se vio bien en el teléfono (de ahí su piso, §5 punto 11) |
| T5 | Bloqueo de más de un minuto: se repide sin saltar y el rótulo se repinta | PASA |
| T6 | La app instalada vieja del Motorola funcionó antes de cerrarla; tras cerrarla y abrirla, enseñó el control | PASA |
| T7 | 8 entradas en el S25: el intersticial de SumaMente en la 8.ª, y cambiar de ventana no lo adelanta | PASA |

---

## §7 · Mapa archivo → commit (tramo C)

| Commit | Archivos |
|---|---|
| **rnk2-a · SQL** | `supabase/migrations/20261128150000_rnk2_semana.sql` · `supabase/pruebas/rnk2_verificacion.sql` · `supabase/pruebas/rnk2_datos_verificacion.sql` · `scripts/eco/guionesCore.mjs` · `scripts/eco/guionesCore.test.js` |
| **rnk2-b · núcleo y API** | `src/screens/rankingsVentanaCore.js` · `src/screens/rankingsVentanaCore.test.js` · `src/lib/rankingApi.js` · `src/lib/rankingVentanaApi.js` · `src/lib/rankingVentanaApi.test.js` · `src/dev/bancoImitado.js` · `src/dev/bancoImitado.test.js` · `src/dev/sembradosRanking.js` · `src/dev/billeteraFalsa.js` · `src/config/textos.rnk.es.js` |
| **rnk2-c · arnés** | `scripts/rnk/rnk.mjs` · `scripts/suma/suma.mjs` · `scripts/lec/lec.mjs` |
| **rnk2-d · pantalla** | `src/screens/Rankings.jsx` · `src/styles/rankings.css` |
| **rnk2-e · documentos** | `docs/AJILEI_Rankings_v1.3.md` · `docs/AJILEI_Rankings_v1.2.md` (marcado «Sustituido») · `docs/AJILEI_Invariantes_v1.0.md` · `docs/reportes/AJILEI_RNK-2_Fase0_Informe_v1.0.md` · `docs/reportes/AJILEI_RNK-2_Fase1L_Informe_v1.0.md` · `docs/reportes/AJILEI_RNK-2_T1_Informe_v1.0.md` |

`laminas/rnk2/` no entra en ningún commit: lo borra Victor al cerrar.
