# AJILEI · RNK-2 · Fase 1-L · Lámina de «Esta semana» · Informe · v1.0

- **Ficha:** `AJILEI_RNK-2_Fase1L_Lamina_v1.0.md` (rector) · **Normativo:** `docs/AJILEI_Rankings_v1.2.md` · **Fase 0:** `docs/reportes/AJILEI_RNK-2_Fase0_Informe_v1.0.md`
- **Fecha:** 2026-11-28 · **Ejecutor:** Claude Code · **Tiempo:** unos 75 min de los 90
- **Base:** `7f8b150` (`main` = `origin/main`), sin commits
- **Escrito para:** el rector y Victor
- **Qué es:** el STOP-L tal como se reportó, con las elecciones de Victor al final. El código de la lámina sigue en el árbol y entra en la Tanda 1 (`AJILEI_RNK-2_T1_v1.0.md`), limpio de las variantes no elegidas.

---

## Resumen

La lámina corre en el servidor de desarrollo detrás del mando `?rnk=`, sobre la app real y contra el banco imitado. No usa SQL ni toca `rankingApi.js`.

- **Sin mando, la pantalla es la de hoy al byte.** El HTML de Rankings y la geometría de todos sus elementos (1.369 y 1.470 cajas) coinciden con `7f8b150` en 360×640 y 832×384, en las dos pestañas.
- **`1.8b` no se mueve:** 180,2 → 180,2 KiB, crudo 651,6 = 651,6. En `dist/` no hay marcas del mando ni de los sembrados.
- **`dist/` solo cambia en el trozo de Rankings:**
  - JS: de 6.323 a 8.920 B crudos (gzip de 2.400 a 3.238).
  - CSS: de 9.277 a 11.467 B (gzip de 2.228 a 2.463).
  - Los demás trozos cambian solo de nombre, porque llevan el hash de la entrada.
- **Pruebas y lint:** eslint limpio. Pasan 714 pruebas (`src/screens`, `src/dev`, `src/config` y la guardia de `dist/`), con las de `textoCierra` y las de la semana de Chicago, incluidas las de 167 h y 169 h.
- No hay ningún `setInterval` en Rankings y ningún error de página.

---

## §1 · Lo construido

| | Variante | Cómo se ve | Mando |
|---|---|---|---|
| V1 A | «Cierra en…» en la línea del subtítulo | «Quién sumó más esta semana · Cierra en 3 días» | por defecto |
| V1 B | Línea propia, tenue, a la derecha, bajo la fila | reservada también en «De siempre» (O1) | `&v=1b` |
| V1 C | Dentro de la fila de chips, a la derecha | rejilla `auto auto minmax(0,1fr)` | `&v=1c` |
| V2 A | Semana vacía como hoy: cabecera sola y frase en la banda | | por defecto |
| V2 B | Además, una frase dentro de la lista | «Nadie ha ganado una mano esta semana» | `&v=2b` |
| V3 | Dos columnas: la fila de chips a la izquierda, bajo las pestañas | | CSS de dos columnas |

**Los estados** (`?rnk=`):

| Estado | Ventana | Qué muestra |
|---|---|---|
| `sem` | cierra en 3 días | Maestros con 9 filas y la banda «Puesto 6»; Fortunas con 11 filas y «Puesto 7» |
| `fuera` | cierra en 3 días | Las mismas filas; la cuenta del bypass sin fila en la semana: banda «Gana una mano esta semana para entrar» / «Aún no sumaste esta semana» |
| `sem0` | cierra en 3 días | Las dos pestañas vacías |
| `hora` | cierra en 5 h | «Cierra en 5 h» |
| `hora40` | cierra en 40 min | «Cierra en menos de 1 h» |

**Los sembrados de la semana:**
- **Maestros:** 24 · 21 · 20 · 16 · 14 · 8 (el bypass, puesto 6) · 7 · 5 · 2.
- **Fortunas:**
  - un empate a 4.800, que Pana_Jose gana a Yulimar77 por llegar antes;
  - jugadores que solo sumaron videos (1.500) o una mesa (200);
  - el bypass en el puesto 7, con 1.700.
- Los demás sembrados tienen fila en «De siempre» y ninguna en la semana.

**Las capturas** están en `laminas/rnk2/`, que no lleva seguimiento de git. Son 38 PNG:
- 360×640 y 412×915, con todos los estados y las variantes;
- 832×384, con V1 A, B y C.

---

## §2 · Medidas (Chromium, la app real)

Alturas en px. «Lista» y «Filas a la vista» van en tres valores: sin el control → con V1 A o C → con V1 B.

| Tamaño | Pestañas | Fila de chips | Subtítulo | Banda | Hueco de la familia | Lista | Filas a la vista | Hueco izquierdo (dos columnas) |
|---|---|---|---|---|---|---|---|---|
| 360×640 | 44 | 44 | 13,4 (1 línea) | 78,9 | 64 | 370 → 319 → 299 | 6,2 → 5,2 → 4,9 | — |
| 390×844 | 44 | 44 | 14,5 (1) | 80,7 | 66,3 | 554 → 502 → 481 | 9,4 → 8,5 → 8,1 | — |
| 412×915 | 44 | 44 | 15,3 (1) | 82,0 | 70 | 615 → 562 → 540 | 10,5 → 9,5 → 9,1 | — |
| 832×384 | 44 | 44 | 14,3 (1) | 80,3 | 65,3 | 279, no cambia | 4,5, no cambia | 134 → 82 → 61 |
| 915×412 | 44 | 44 | 15,3 (1) | 82,0 | 70 | 300, no cambia | 4,8, no cambia | 151 → 99 → 77 |
| 744×1100 | 57 | 57 | 22,3 (1) | 93,5 | 102 | 696 → 627 → 594 | 11,7 → 10,4 → 9,9 | — |
| 1366×623 | 61,3 (2 líneas) | 57 | 22,3 (1) | 93,5 | 102 | 460, no cambia | 7,5, no cambia | 272 → 203 → 170 |
| 1920×1080 | 57 | 57 | 22,3 (1) | 93,5 | 102 | 676 → 607 → 574 | 11,3 → 10,1 → 9,5 | — |

- **Lo que cuesta la segunda fila:** 51–52 px en el teléfono vertical, que es una fila menos de lista, y 69 en tableta y monitor. Es lo que predijo la Fase 0 (D.3).
- **Lo que no cambia:**
  - la banda y el hueco de la familia miden igual con y sin control;
  - «De siempre» con el control mide lo mismo que la semana, así que cambiar de ventana no hace saltar la lista.
- **En dos columnas (V3):** la lista no pierde nada. El hueco libre de la columna izquierda es de 82 px o más con A y C, y de 61 o más con B; siempre por encima de 51 px. No hace falta salida de emergencia.
- **V1 A en 360:** el texto más largo, «Quién sumó más esta semana · Cierra en menos de 1 h», cabe en una línea sin cortarse.
- **V1 C en 360, con «Cierra en 3 días»:**
  - los chips miden 90 y 96 px de ancho;
  - la celda del rótulo mide 134 px;
  - no se corta nada.

  Con «Cierra en menos de 1 h» no se midió en la lámina. Lo mide la Tanda 1 (B.3).
- Ningún tamaño desplaza la página: 0 px de scroll.

---

## §3 · Desviaciones y dudas (tal como se reportaron)

1. **«Cierra en 1 día» nunca sale.** Con la regla «más de 24 h → días hacia arriba», 25 h ya son 2 días, y 24 h justas son «24 h». La clave quedó por si se elegía otra regla.
2. **Los textos van en `src/config/textos.rnk.es.js`, no en `textos.es.js`** (INV-84). Rankings es un trozo diferido y los suma al cargarse con `sumarTextos`. Sumarlos a `textos.es.js` habría subido `1.8b`.
3. **`dist/` no queda idéntico:** el trozo de Rankings crece, porque ese código se queda en la tanda. La entrada sí queda idéntica.
4. **La lógica de la ventana va en `src/screens/rankingsVentanaCore.js`**, no en `rankingsCore.js`. `rankingsCore.js` viaja en la entrada, porque lo importa `MiniPerfil`, y sumarle esto subía `1.8b` en 0,5 KiB (medido). Por la misma razón, el mando copia la lista de ventanas en vez de importarla: importarla metía el módulo entero en la entrada.
5. **En dos columnas, la fila de chips va justo bajo las pestañas**, en el mismo orden que en vertical, y no entre el subtítulo y la banda como sugería V3.
6. **Los chips de la ventana miden lo mismo que las pestañas** (57 en tableta y monitor). Fijarlos en 44 devolvería 13 px allí.
7. **En V2, la banda sin fila usa el recuadro discontinuo** de «Gana tu primera mano», con la frase de la semana.
8. **Dos tropiezos del andamio, resueltos y contados:**
   - Los sembrados se partían solo por `|` y perdían dos filas. Ahora se parten por `/[|\n]/`, con su prueba, y se volvió a medir.
   - Un `git stash -u` no pudo limpiar `laminas/rnk2/` por OneDrive. Se comprobó con sha1 que el árbol coincidía con el stash, se soltó el stash y la comparación con la base se hizo en un worktree aparte, en el puerto 5181.
9. **Pendiente para Victor:** borrar `.git/worktrees/wt-rnk2-base`, que OneDrive no dejó quitar, y `laminas/rnk2/` al cerrar la campaña.

---

## §4 · Lo que eligió Victor (2026-11-28)

| | Elección |
|---|---|
| V1 | **C**: «Cierra en…» tenue, a la derecha de los dos chips, dentro de la fila. **Se retira la clave «1 día»** (duda 1). Si en 360 no cabe el texto más largo, STOP |
| V2 | **A**: la semana vacía como hoy, con la lista y su cabecera solas y la frase en la banda. Sin frase dentro de la lista |
| Ventana inicial | Abre en **«Esta semana»** |
| Lo demás | Las desviaciones 2, 4, 5 y 6 se aceptan tal cual: los chips con la misma altura que las pestañas y, en dos columnas, la fila bajo las pestañas |

**Lo que se retira en la Tanda 1:**
- el mando `?rnk=`, salvo que `diagDSK rnk` lo necesite para llegar a los estados;
- V1 A y B y V2 B, con su código y su CSS;
- `api.lamina`.
