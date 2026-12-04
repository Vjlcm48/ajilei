# AJILEI · A2-1 · Dos arreglos cortos · Informe v1.0

**Ficha:** `AJILEI_A2-1_Arreglo_v1.0.md`. **Estado:** C.2 hecho (visto bueno de Victor al STOP-A y conforme al STOP-C). Los tres commits están en local; el push es de Victor (§9). Las secciones siguen el orden de §6 de la ficha.

---

## 1 · Base y alcance

- **Base:** `main` = `origin/main` = `b623c9e`, árbol limpio al arrancar, un solo worktree.
- **Lista sellada en el STOP-0:**
  - `src/components/GameTable.jsx`: solo la línea 2611.
  - `src/styles/vitrinaAvatar.css`: solo el selector de la línea 17.
  - `docs/reportes/AJILEI_A2-1_Informe_v1.0.md`.
- **Protegidos:** no se abrió ninguno. `protegidos-abiertos.json` siguió en `"archivos": []` toda la tanda.
- **Decisiones del rector, por escrito en el «procede» del STOP-0:**
  - **(1-b)** La X se ata a `salir` en las dos ramas de la pantalla final: la sobria (`.game-over-screen`) y `PantallaVictoria`.
  - **(4)** Sin mando nuevo ni sembrado. La prueba de Victor es el camino de dos toques desde `?pvp=turno-propio&n=3&asiento=1`.
  - **(7)** Sin prueba unitaria.
  - **Fuera de alcance:** la ventana de espera con `fin` nulo (ver el final de §3).
- **Desviaciones:** ninguna.

## 2 · T-0 (resumen del STOP-0)

1. **La pantalla final.** La pinta `GameTable.jsx:2622-2683`, con dos ramas.
   - **Sobria** (`.game-over-screen`): la frase `finPvP.frase` y su cifra, y un solo botón, «Salir de la mesa» → `salir` (`:2680`).
   - **Victoria** (`PantallaVictoria`, cuando `finPvP.tono === 'celebracion'`): «Salir de la mesa» → `onLeave={salir}` (`Celebracion.jsx:415`), más el botón de ranking (`Celebracion.jsx:421-427`), que no saca de la mesa.
   - **Los casos** los fija `finDePartida` (`vozHumanos.js:141-166`): 1 «Saliste de la mesa», 2 «Te quedaste sin fichas», 3 y 4 «Te quedaste solo en la mesa», 5 victoria.
   - El caso 1 puede caer en la rama de victoria: quien abandona yendo ganando la ve.
   - `salir` = `() => onLeave?.(human.chips)` (`:577`). En PvP, `onLeave` es `onLobby` (`PartidaPvP.jsx:216`).
2. **La X y el diálogo.**
   - La X es `.btn-leave` en `:2611`, con `onClick={() => setConfirmLeave(true)}`. Está en la cabecera, que existe también con la pantalla final.
   - El diálogo está en `:3200-3225`: «¿Dejar la mesa?», y su botón rojo «Dejar la mesa» llama a `partida.enviar('abandonar')`.
3. **La bandera.** `isGameOver = phase === PHASES.GAME_OVER` (`:807`), la misma que elige la rama en `:2622`. En PvP coincide con `finPvP = partida.fin` (`:1041`), que solo vale algo en la escena `'final'` (`mesaPvPCore.js:171-174`).
4. **Mandos.** No hay mando directo para «Saliste de la mesa»: `?pvp=final-fuera` manda al lobby (`PartidaPvP.jsx:132-139`, quien vuelve tras abandonar). Se llega en dos toques desde `?pvp=turno-propio`. La mesa viva sale con `?pvp=turno-propio&n=3`.
5. **Arnés.** `diagDSK pvp mesa` tiene la puerta `abandonar-en-vivo` (`scripts/pvp/pvp.mjs:252-277`): X en la mesa viva → «Dejar la mesa» → caso 1. Las escenas `final-*` solo comprueban que la pantalla monta. Ninguna puerta toca la X sobre la pantalla final.
6. **A2-1b.**
   - `vitrinaAvatar.css:17` `.tie-ava-art` (0,1,0) empata con `.tie-art` de `tienda.css:130` (0,1,0) en `min-height`.
   - El elemento (`Tienda.jsx:259`) lleva las dos clases.
   - Ningún otro selector del archivo cuelga de `.tie-ava-art`.
7. **Dónde cabe la prueba.** Solo en el JSX: ningún núcleo con pruebas contiene la decisión de la X.

## 3 · A2-1a · La X con la pantalla final

- **Cambio:** `GameTable.jsx:2611`, una línea:
  `onClick={() => setConfirmLeave(true)}` → `onClick={partida && isGameOver ? salir : () => setConfirmLeave(true)}`.
- **Qué hace la X:**
  - **Con la pantalla final de personas a la vista**, en las dos ramas: la X llama al mismo `salir` que «Salir de la mesa». No hay diálogo.
  - **Con la mesa viva** (`isGameOver` falso) y **en las mesas contra la IA** (`partida` nulo): sigue igual. «¿Dejar la mesa?» / «¿Abandonar la mesa?» se abre como antes.
  - **Dos caminos de render:** la X está en la cabecera, común a mesas 5/4/3 (`OpponentPanel`) y mesa 2 (`.ai-zone`). Con `partida && isGameOver`, la rama de fin sustituye a los dos caminos, así que el cambio solo actúa ahí. En la mesa viva de los dos caminos no cambia nada. La puerta `abandonar-en-vivo` lo comprueba en mesa 3, y las celdas `pvp` en 2, 3, 4 y 5.
- **Por qué el botón rojo no hacía nada:**
  - `partida.enviar('abandonar')` lo rechaza el árbitro: `ASIENTO_ABANDONADO` con el asiento ya abandonado, o `PARTIDA_TERMINADA` con la partida cerrada (`arbitro/partida.js:829-830`).
  - Aunque lo aceptara, la escena `'final'` no cambia una vez puesta (`mesaPvPCore.js:228`).
  - En PvP ese botón nunca llama a `salir()`: el diálogo se cerraba y el jugador se quedaba en la pantalla final.
- **Prueba unitaria:** ninguna (decisión 7). La prueba es la de Victor (§3.1).
- **Fuera de alcance, anotado y sin tocar.** Quien se queda cuando un rival abandona ve primero el pago y luego la pantalla final (`espera`, `mesaPvPCore.js:229-236`; dura como mucho `MANO_SIGUIENTE_MS`). En esa ventana `fin` es nulo y `isGameOver` es falso, así que la X todavía abre «¿Dejar la mesa?», y su botón rojo tampoco hace nada (`PARTIDA_TERMINADA`).

### 3.1 · La prueba de Victor (5173, con bypass)

Una sola prueba. Victor dio el visto bueno al STOP-A.

`npm run dev` y abrir:

```
http://localhost:5173/?pvp=turno-propio&n=3&asiento=1
```

Tocar la **X** → «Dejar la mesa». Sale la pantalla final **«Saliste de la mesa»**, sobria, con su cifra en rojo. Tocar la **X** de arriba otra vez: **sin diálogo**, debe salir al mismo sitio que el botón «Salir de la mesa» (el lobby).

## 4 · A2-1b · Especificidad de `.tie-ava-art`

- **Antes:** `.tie-ava-art { min-height: max(64px, calc(var(--u) * 16)); }`, con especificidad 0,1,0.
- **Después:** `.tie-art.tie-ava-art { … }`, con especificidad 0,2,0. Las declaraciones no cambian.
- **El elemento lleva las dos clases:** `Tienda.jsx:259`, `` className={`tie-art tie-ava-art${enUso ? ' is-enuso' : ''}`} ``.
- **Por qué no cambia nada en pantalla:**
  - En el bundle de esta tanda (`dist/assets/Tienda-*.css`), `.tie-art{…min-height:max(56px…)}` va en el byte 3005 y `.tie-art.tie-ava-art{min-height:max(64px…)}` en el 9009.
  - Antes del cambio, la regla de `vitrinaAvatar.css` ya iba detrás y ganaba por orden de carga. Ahora gana el mismo valor, por especificidad.
  - No hay una puerta que compare la altura de esta fila antes y después: lo dicho se sostiene en el orden del bundle y en las puertas en verde de §5.

## 5 · Varas con números

| Vara | Resultado |
|---|---|
| `npx eslint .` | 0 problemas (código 0) |
| `npm test` (vitest; `npx vitest run` da error de instrumento por la unidad `c:` en minúscula) | **3.395 / 3.395** pasadas, 129 archivos, 0 fallidas |
| `npm run varas -- --solo tienda,ava,cfg,pvp.mesa` | código 0 en las cuatro, con build propio de esta tanda |
| `diagDSK tienda` (4173) | **180/180** casos en 6 celdas · `tie.ava` 17/17, `tie.zona` 48/48, `tie.solape` 48/48, `tie.contraste` 24/24 · ruido de fotos 0 de 18 · 2 min 28 s |
| `diagDSK ava` (5173) | **79/79** casos en 4 celdas · `ava.caja` 60/60 (Δ = 0 entre con avatar y con inicial), `ava.dpr` 8/8, `ava.perfil` 8/8, `ava.pendiente` 1/1, `ava.mesa` 2/2 · 2 min 56 s |
| `diagDSK cfg` (4173 + 5173) | **415/415** casos en 5 celdas, 24 puertas en verde (`cfg.correo` 99/99, `cfg.contraste` 50/50…) · ruido de fotos 0 de 50 · 7 min 53 s |
| `diagDSK pvp mesa` (5173) | **20/20** celdas · **62/62** escenas (incl. `abandonar-en-vivo` OK y los cinco `fin·final-*`) · **7/7** varas LM con sus controles rojos en rojo · 7 min 42 s |

En `pvp` hay 8 `"rojo": true`, y son todos controles negativos que deben salir rojos. Aislamiento D6 en verde en las cuatro: 0 escapadas.

`git status --short -uall` tras el tramo B: solo `M src/components/GameTable.jsx` y `M src/styles/vitrinaAvatar.css`. Este informe se añade después.

## 6 · Fe de erratas del informe de la 1b-ii (H-2)

Los informes publicados no se reescriben; las correcciones quedan aquí:

1. El informe de la 1b-ii no trae los números de `ava`, `tienda` y `cfg` tras el A3. Los vigentes son los de la §5 de este informe, medidos sobre `b623c9e`, que contiene la 1b-ii entera.
2. Victor sí probó A3, A3-1 y A3-2 en el S25 por red local, aunque el informe no lo consigna.
3. Donde dice «40 pruebas» debe decir **43**.
4. «Óvalos intactos» afirma más de lo que mide la puerta `ava.mesa`, que solo cuenta tres. Se deja dicho así.

## 7 · Revisión fresca

### 7.1 · Revisión fresca · STOP-A

Cuadro íntegro devuelto por `revisor-ajilei`:

> ## Revisión fresca · STOP-A de A2-1 (tanda abierta, base b623c9e, sin SHA final)
>
> No hay ningún ROJO. Quedan dos puntos sin poder verificar, porque el informe todavía no existe.
>
> | # | Punto | Veredicto | Evidencia |
> |---|-------|-----------|-----------|
> | 1 | Alcance | VERDE | `git status --short -uall` muestra solo ` M src/components/GameTable.jsx` y ` M src/styles/vitrinaAvatar.css`, sin archivos sin seguimiento. `git diff --stat b623c9e`: 2 archivos, +2/−2. GameTable.jsx:2611 cambia solo el `onClick` de la ✕, y el texto coincide con la lista sellada. vitrinaAvatar.css:17 cambia solo el selector; las declaraciones son las mismas. El informe A2-1 aún no existe, lo cual cuadra con lo previsto. |
> | 2 | Protegidos | VERDE | Ningún archivo de `.claude/hooks/protegidos.json` aparece en el diff (gameTable.css, opponentPanel.css, motor y cerrojo están intactos). `.claude/hooks/protegidos-abiertos.json` = `{ "campaña": null, "archivos": [], "hasta": null }`. |
> | 3 | CSS aditivo | VERDE | El diff no tiene `!important`. vitrinaAvatar.css:17: `.tie-art.tie-ava-art` tiene especificidad 0,2,0 y gana a `.tie-art` (tienda.css:130, 0,1,0) por especificidad, no por orden de carga. El elemento lleva las dos clases (src/screens/Tienda.jsx:259, `className={\`tie-art tie-ava-art…\`}`). No toca la mesa ni los óvalos. |
> | 4 | Dos caminos de render | NO PUDE VERIFICAR | El diff toca la mesa (GameTable.jsx), pero el informe aún no está escrito y no puedo comprobar que diga qué pasa en 5/4/3 y en 2. Lo que se ve en el código: la ✕ (2611) está en la cabecera, que comparten los dos caminos. El cambio solo actúa con `partida && isGameOver`, y en ese caso la rama de fin (2622–2682, `PantallaVictoria` o `.game-over-screen`) sustituye a `OpponentPanel` y a `.ai-zone`. En la mesa viva y en las mesas de IA (`partida` nulo) la ✕ sigue en `setConfirmLeave(true)`. El informe tiene que decirlo. |
> | 5 | Metros recableados | VERDE | No cambia ningún ID, ruta ni clase del DOM. `.btn-leave` y `.tie-ava-art` siguen en el marcado (scripts/tie/ava.mjs:339 consulta `.tie-ava-art` como clase del DOM, y esa clase no cambia). scripts/pvp/pvp.mjs:259-262 pulsa la ✕ con la mesa viva (`turno-propio`), un caso al que el cambio no afecta. No se tocó ninguna referencia ni ningún umbral (el diff no tiene archivos de `scripts/`). |
> | 6 | Verdes de verdad | NO APLICA | No hay pruebas nuevas. El rector aceptó por escrito el punto (7), sin prueba unitaria porque la decisión solo cabe en el JSX. |
> | 7 | Residuos | VERDE | El diff no tiene `console.log` ni `debugger` (grep sin coincidencias). No hay mandos `?x=` nuevos, ni `dist/`, ni `.env.local`, ni capturas, ni archivos sin seguimiento. |
> | 8 | Mapa archivo → commit | NO APLICA | Esto es el STOP-A de una tanda abierta: todavía no hay commits ni mapa. |
> | 9 | Informe de la tanda | NO PUDE VERIFICAR | `docs/reportes/AJILEI_A2-1_Informe_v1.0.md` aún no existe. Las varas que se citan (eslint 0, vitest 3395/3395, tienda 180/180, ava 79/79, cfg 415/415, pvp 20/20 + 62/62 + 7/7) llegan solo en el mensaje y no las he vuelto a correr. Cuando exista el informe hay que comprobar que las recoge, que dice lo que no se probó (sin prueba unitaria; prueba de Victor en 5173) y que anota fuera de alcance la ventana de espera con fin nulo (mesaPvPCore.js:229-236). |
>
> Veredicto global: VERDE
>
> Comprobaciones hechas en el código:
> - La ✕ con la pantalla final llama al mismo `salir` (GameTable.jsx:577, `onLeave?.(human.chips)`) que el botón «Salir de la mesa» (GameTable.jsx:2680) y que `PantallaVictoria` (`onLeave={salir}`, GameTable.jsx:2637). Esto cumple la decisión (1-b).
> - El diálogo «¿Dejar la mesa?» (GameTable.jsx:3200-3225) no cambia.
>
> Archivos revisados:
> - c:\Users\victo\OneDrive\Documents\ajilei\src\components\GameTable.jsx
> - c:\Users\victo\OneDrive\Documents\ajilei\src\styles\vitrinaAvatar.css
> - c:\Users\victo\OneDrive\Documents\ajilei\src\styles\tienda.css
> - c:\Users\victo\OneDrive\Documents\ajilei\src\screens\Tienda.jsx
> - c:\Users\victo\OneDrive\Documents\ajilei\scripts\pvp\pvp.mjs
> - c:\Users\victo\OneDrive\Documents\ajilei\.claude\hooks\protegidos.json
> - c:\Users\victo\OneDrive\Documents\ajilei\.claude\hooks\protegidos-abiertos.json

Los dos NO PUDE VERIFICAR (4 y 9) se deben a que el informe no existía. Este informe los cubre en §3 (dos caminos), en §3 y §3.1 (lo que queda fuera de alcance y la prueba de Victor), en §5 (varas) y en §11 (lo que no se probó).

### 7.2 · Revisión fresca · STOP-C

Cuadro íntegro devuelto por `revisor-ajilei`:

> ## Revisión fresca · STOP-C de A2-1 (tanda abierta, base b623c9e, sin commits)
>
> | # | Punto | Veredicto | Evidencia |
> |---|-------|-----------|-----------|
> | 1 | Alcance | VERDE | `git status --short -uall` muestra solo ` M src/components/GameTable.jsx`, ` M src/styles/vitrinaAvatar.css` y `?? docs/reportes/AJILEI_A2-1_Informe_v1.0.md`. `git diff --stat b623c9e` da 2 archivos con +2/−2. En GameTable.jsx:2611 solo cambia el `onClick` de la ✕, con el texto exacto de la lista sellada. En vitrinaAvatar.css:17 solo cambia el selector, a `.tie-art.tie-ava-art`, y las declaraciones son las mismas. El informe es el tercer archivo autorizado. |
> | 2 | Protegidos | VERDE | Ningún archivo de `.claude/hooks/protegidos.json` aparece en el diff (los 7 de la lista y los 4 del cerrojo). `.claude/hooks/protegidos-abiertos.json` vale `{ "campaña": null, "archivos": [], "hasta": null }`. |
> | 3 | CSS aditivo | VERDE | El diff no tiene `!important`. `.tie-art.tie-ava-art` tiene especificidad (0,2,0) y gana a `.tie-art` (tienda.css:130-137, `min-height: max(56px…)`, especificidad (0,1,0)) por especificidad, no por orden de carga. El elemento lleva las dos clases (src/screens/Tienda.jsx:259). El cambio no toca la mesa, los óvalos ni gameTable.css. |
> | 4 | Dos caminos de render | VERDE | El diff toca la mesa. El informe lo cubre en §3 (línea 49). La ✕ está en la cabecera, que comparten 5/4/3 (`OpponentPanel`) y 2 (`.ai-zone`). Con `partida && isGameOver`, la rama de fin (GameTable.jsx:2622-2682) sustituye a los dos caminos. Con la mesa viva, o con `partida` nulo (mesas contra la IA), la ✕ sigue en `setConfirmLeave(true)`. Lo he comprobado en el código. |
> | 5 | Metros recableados | VERDE | No cambia ningún ID, ruta ni clase del DOM: `.btn-leave` y `.tie-ava-art` siguen en el marcado. El diff no toca nada de `scripts/`, ni referencias ni umbrales. |
> | 6 | Verdes de verdad | NO APLICA | No hay pruebas nuevas. El rector aceptó por escrito la decisión (7), sin prueba unitaria, y el informe lo dice en §3 y §11. |
> | 7 | Residuos | VERDE | El diff no tiene `console.log` ni `debugger`. No hay mandos `?x=` nuevos ni archivos sin seguimiento aparte del informe: ni `dist/`, ni `.env.local`, ni capturas, ni sondas. |
> | 8 | Mapa archivo → commit | VERDE | Cada archivo del diff está en exactamente un commit: A2-1a lleva GameTable.jsx, A2-1b vitrinaAvatar.css y A2-1c el informe. El orden es pantalla → estilo → informe, el mismo que prescribe la ficha en §5 C.1. El argumento de construcción aislada se sostiene: vitrinaAvatar.css solo la importa src/components/VitrinaAvatar.jsx:2, GameTable.jsx no la importa y el informe no es código. No he construido cada commit; me baso en esos imports. El informe no contiene su propio SHA: los SHA de A2-1a y A2-1b están como «—» en §9 y solo aparecen b623c9e (la base) y 6a5ca6b (`respaldo-tie-1b`). |
> | 9 | Informe de la tanda | VERDE | Las secciones siguen el orden de §6 de la ficha (1 a 10, más §11). Las varas de §5 traen números y coinciden con las que me pasaste: eslint 0, vitest 3395/3395, tienda 180/180, ava 79/79, cfg 415/415, pvp 20/20 + 62/62 + 7/7. No las he vuelto a correr. Lo dicho sobre el código coincide con lo que veo: `salir` en :577, `isGameOver` en :807, `onLeave={salir}` en :2637 y el botón «Salir de la mesa» en :2680. Lo que no se probó está dicho en §11: la ✕ en la rama `PantallaVictoria` no se probó en el navegador y A2-1b no tiene comparación antes/después. La ventana de espera con `fin` nulo queda anotada fuera de alcance en §3. La §8 recoge 0 bloqueos del cerrojo y 0 ROJO en el STOP-A, como pidió el rector. La §7.2 está pendiente de este cuadro, como corresponde. |
>
> Veredicto global: VERDE
>
> Archivos revisados:
> - c:\Users\victo\OneDrive\Documents\ajilei\src\components\GameTable.jsx
> - c:\Users\victo\OneDrive\Documents\ajilei\src\styles\vitrinaAvatar.css
> - c:\Users\victo\OneDrive\Documents\ajilei\src\styles\tienda.css
> - c:\Users\victo\OneDrive\Documents\ajilei\src\screens\Tienda.jsx
> - c:\Users\victo\OneDrive\Documents\ajilei\docs\reportes\AJILEI_A2-1_Informe_v1.0.md
> - c:\Users\victo\OneDrive\Documents\ajilei\.claude\hooks\protegidos.json
> - c:\Users\victo\OneDrive\Documents\ajilei\.claude\hooks\protegidos-abiertos.json
> - C:\Users\victo\.claude\uploads\c16b31c6-074b-4cac-b224-05c3b7dc30b7\f76a1ed2-AJILEI_A2-1_Arreglo_v1.0.md

## 8 · Vara de AGE-1 (primera campaña)

| Qué | Dato |
|---|---|
| Bloqueos del cerrojo (`cerrojos.mjs`) en toda la tanda (T-0, A, B y C.1) | **0**: el cerrojo no bloqueó nada |
| Otros avisos | `npx vitest run` salió con «ERROR DE INSTRUMENTO (código 2): unidad en minúscula (c:)». Es la guarda del lanzador de vitest (ARN-4), no el cerrojo. Rojo verdadero del instrumento: se corrió `npm test`, como manda esa guarda. |
| ROJOs del revisor en el STOP-A | **0** (veredicto global VERDE; 2 NO PUDE VERIFICAR, por el informe que aún no existía) |
| ROJOs del revisor en el STOP-C | **0** (veredicto global VERDE; 7 VERDE, 1 NO APLICA) |
| ROJOs reales / falsos (los rellena el rector) | — |
| ¿El plan cortó la sesión antes de algún STOP? | No |

## 9 · Mapa archivo → commit y push

Tres atómicos sobre `b623c9e`, por ruta explícita y en este orden:

| Commit | Mensaje | Archivos |
|---|---|---|
| **A2-1a** | `A2-1a: la X con la pantalla final de la mesa de personas sale como «Salir de la mesa»` | `src/components/GameTable.jsx` |
| **A2-1b** | `A2-1b: .tie-art.tie-ava-art gana por especificidad, no por orden de carga (H-1)` | `src/styles/vitrinaAvatar.css` |
| **A2-1c** | `A2-1c: informe de A2-1` | `docs/reportes/AJILEI_A2-1_Informe_v1.0.md` |

**Cada commit construye por sí solo.** Los tres archivos son disjuntos y ninguno importa del otro: `GameTable.jsx` no importa `vitrinaAvatar.css` (la importa `VitrinaAvatar.jsx`), y el informe no es código. Por eso no hace falta worktree.

**SHA (C.2):** A2-1a `e17ce3c` · A2-1b `b5906aa`. A2-1c es el commit de este informe, que no lleva su propio SHA.

**El push lo hace Victor:**

```
git push origin main
git rev-parse main
git rev-parse origin/main
git ls-remote origin main
```

`respaldo-tie-1b` sigue en `6a5ca6b`, sin tocar.

## 10 · Tiempos (Claude Code)

| Tramo | Minutos |
|---|---|
| T-0 | ≈ 12 |
| A | ≈ 1 |
| B (varas ≈ 21 min de reloj, más el revisor ≈ 3) | ≈ 27 |
| C.1 (mapa, informe y revisor) | ≈ 6 |
| C.2 (tres commits) | ≈ 2 |
| **Total** | **≈ 48** |

## 11 · Lo que no se probó

- No hay prueba unitaria de la X (decisión 7). Que la X salga con la pantalla final no lo mide ninguna puerta: lo prueba Victor (§3.1).
- La rama `PantallaVictoria` con la X no se ha tocado en el navegador: se razona por el código, porque llama al mismo `salir`.
- La invisibilidad de A2-1b se sostiene en el orden del bundle y en las puertas `tienda`/`ava` en verde, no en una comparación de la fila antes y después.

## Push (lo hace Victor)

Claude Code no intentó el push. Ceremonia de tres SHA:

```
git push origin main
git rev-parse main
git rev-parse origin/main
git ls-remote origin main
```
