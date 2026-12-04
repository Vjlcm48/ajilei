# AJILEI · AGE-1 · Tanda 1b · Informe v1.0
Fecha 2026-12-04 · SHA base `08bf096` (= `origin/main`) · Tope 60 min · Tiempo real 8,6 min en dos sesiones (1,6 hasta el STOP-H + 7,0 tras el reinicio) · Modelo de la sesión: Claude Opus 5.5 (`claude-opus-5-5`) en las dos · ¿Corte del plan? No

> **Estado: STOP-C1.** El revisor corrió una vez y devolvió el veredicto global **ROJO**, con dos puntos en rojo: el 3 (CSS aditivo) y el 9 (informe de la tanda). Victor y el rector dieron el veredicto del STOP-B (§7): los dos ROJO son reales, no hay ningún ROJO falso y el revisor entra tal como está. Nada se arregla en AGE-1.

---

## 1 · El archivo del revisor

- Ruta: `.claude/agents/revisor-ajilei.md`, con el texto de §2 de la ficha tal cual. Sin diferencias, y no se tocó tras el reinicio.
- No está ignorado: `git check-ignore .claude/agents/revisor-ajilei.md` → `exit=1`.
- **Primera sesión (STOP-H).** La invocación con `subagent_type: "revisor-ajilei"` se rechazó antes de lanzar nada:

```
Agent type 'revisor-ajilei' not found. Available agents: claude, claude-code-guide, Explore, general-purpose, Plan, statusline-setup, web-fetch
```

  La lista de subagentes se fija al arrancar la sesión. Como el revisor no llegó a arrancar, la invocación única quedó sin gastar.
- **Segunda sesión (tras el reinicio de Victor).** `revisor-ajilei` aparece en la lista de subagentes disponibles con su descripción y sus herramientas, `Read, Grep, Glob, Bash`. La invocación arrancó a la primera.

## 2 · Revisión fresca · 1b-ii

**Encargo.** Es el texto literal de §3 con la corrección de Victor en el prompt de esta sesión. Donde decía «sus secciones de desviaciones (§8, §8bis, §8ter) y los ajustes A3-1 y A3-2» pasó a decir «sus secciones §8, §8bis, §8ter y §9.1 (líneas 294–481: pruebas de Victor, ajustes A3-1 y A3-2 y «Desviaciones y decisiones»)». Detrás del encargo iba la ficha v1.1 íntegra.

Antes de lanzarlo comprobé el rango: §8 empieza en la línea 294 y §9.1 acaba en la 481, porque §9.2 empieza en la 482.

**Salida del revisor, íntegra, sin editar una palabra:**

Revisión de TIE-1b 1b-ii (Avatares), tanda ya commiteada: rango `05f41d1..c1ebb4f`, seis commits s/a/b/c/d/e. Cambian 198 rutas: 54 de código y documentos, y 144 `.webp` en `public/avatares/`. Los `.webp` los conté y no los leí; los 144 cumplen el patrón `{f|m}0[1-6]_t[1-4]_{128|256|512}.webp`. No construí ni corrí nada: la revisión es de solo lectura.

| # | Punto | Veredicto | Evidencia |
|---|-------|-----------|-----------|
| 1 | Alcance | VERDE (con nota) | Los 54 archivos están todos en el mapa §10 del informe, y no hay ninguno fuera de él. Los que la ficha no nombra los cubren desviaciones escritas en el rango aceptado: `.gitignore` (4), `guionesCore.*` (9), `avataresApi.test.js` (10), `tie1b_verificacion.sql` (6), `tie1b_datos_verificacion.sql` (25), `capMesa.mjs`/`contextoCap` (22), `animadosLocales.js` (28), `tie_01_pedidos.sql` + `consultasCore.*` + `textos.test.js` (36), y la partición de `App.jsx`/`Perfil.jsx` (43). **Nota:** seis archivos no tienen una desviación con número y solo se apoyan en «el visto bueno al mapa» (informe:323) más §10:566. Son `src/lib/controlCosmetico.js`, `src/styles/avatar.css`, `scripts/testTapetes.test.js`, `scripts/arnes/nucleo.mjs`, `scripts/arnes/orquestaCore.mjs` y `supabase/migrations/20261204180000_tie1b_precios.sql`. Este último cambia precios que §0 de la ficha daba por sellados; lo respaldan el bloque «Tramo S2» de §9.1 (desv. 25–27) y la línea 313. |
| 2 | Protegidos | VERDE | Ninguno de los 11 de `.claude/hooks/protegidos.json` aparece en el diff. `protegidos-abiertos.json` = `{"campaña": null, "archivos": [], "hasta": null}`. |
| 3 | CSS aditivo | ROJO | No hay `!important` en el diff y no se toca ningún CSS de la mesa ni del óvalo. Pero `src/styles/vitrinaAvatar.css:17` `.tie-ava-art { min-height: max(64px, …) }` tiene la misma especificidad (0,1,0) que `.tie-art { min-height: max(56px, …) }` de `src/styles/tienda.css:130-137`, y los dos se aplican al mismo elemento (`Tienda.jsx:259`, `className="tie-art tie-ava-art"`). La regla nueva gana solo por el orden de carga. El resto de reglas nuevas ganan por especificidad (`.tie-ava-chip.sal-chip`, `.tie-ven.tie-ven-recibo`, `.tie-ven-btns.tie-ven-btns-recibo`, `.tie-ava-ficha > .tie-ava-venta`). |
| 4 | Dos caminos de render | VERDE (con nota) | La mesa se toca de forma indirecta: `GameTable.jsx:2645` pinta `MiniPerfil` (la victoria, en un portal sobre `body`), y `MiniPerfil.jsx:151` ahora usa `<Avatar>`. No cambia ningún archivo de la mesa. El informe cubre las dos rutas. El camino `OpponentPanel` lo mide la puerta `ava.mesa` con n=3 (informe:242; `scripts/tie/ava.mjs:353-362`); 5 y 4 no se nombran, pero van por la misma ruta. El camino `.ai-zone` (mesa 2) solo lo cubre la prueba C de Victor, a ojo y anterior al A3 (informe:307). |
| 5 | Metros recableados | VERDE | `tienda.mjs`: la puerta de estantes pasa de `'avatares,premium'` a `'premium'`, y tie.contraste solo añade el desplazamiento de la fila (`scrollLeft`), sin tocar el umbral (desv. 21). `testTapetes.test.js:279-284` se traduce al nuevo estado de «Pronto». El guion sellado `tie1b_verificacion.sql` (A3, A12, B3) se traduce a la nueva política de lectura y a los precios; no se relaja ninguna condición de escritura (desv. 6 y 25). `ava` queda registrado en `nucleo.mjs` y `orquestaCore.mjs`. La V4 (Δ = 0) se midió contra un worktree de `05f41d1`. |
| 6 | Verdes de verdad | VERDE (muestreo) | Muestreé `scripts/avatares/exportar.test.js` (medida, normalización, tamaños, idempotencia), `scripts/testAvatares.test.js` §1-§6 y §8, `src/lib/avataresApi.test.js` y el caso nuevo de `consultasCore.test.js:145-159`. Todos afirman sobre código nuevo y caerían si se revirtiera. Dos aserciones de `testAvatares` §7 son guardas que pasarían también en `05f41d1`: «la mesa no lo importa» y «lo que la lámina dejó no llega a la app». Son guardas de invariante y de residuo, no pruebas del cambio, y lo dicen así; como el archivo importa módulos nuevos, revertir el cambio lo hace caer entero. |
| 7 | Residuos | VERDE | No hay `debugger` ni `console.log` temporales: los de `scripts/avatares/exportar.mjs` son la salida de la orden. No queda ni rastro del mando `?ava=`, `avatarMando` ni `avaEnHueco` en el código; solo aparecen en el informe y en la guarda de `testAvatares` §7. No hay `dist/`, `.env.local`, capturas ni `laminas/`. Los mandos `?tie=ava-*` y los controles `AVA_CONTROL`/`TIE_CONTROL` son permanentes y tienen nombre. |
| 8 | Mapa archivo → commit | VERDE (con nota) | `git show --stat` de los seis commits coincide al archivo con §10, y cada archivo está en un solo commit salvo `App.jsx` y `Perfil.jsx`. Esos dos se parten en b y c, como acepta la desv. 43, y en `a93bef0` no queda ninguna referencia al gesto A3-2. El orden s→a→b→c→d→e es el que manda §6 de la ficha. No encontré dependencias rotas: `bancoImitado.js` (s) no importa nada, y (b) no importa nada de (c). Ningún informe contiene un SHA de la tanda. No reproduje el build de cada commit; esa garantía descansa en la tabla de §10:572-579, que se hizo copiando archivos sobre un worktree y no sobre los commits mismos. La línea 5 del informe dice todavía «sin commits todavía». |
| 9 | Informe de la tanda | ROJO | (1) Los resultados del arnés en §7.2:274-282 (`diagDSK ava`, `tienda`, `rnk`, `cfg` y `luz` en verde) son del A1 y del S2. Tras el A3, el A3-1 y el A3-2, que tocan `Tienda.jsx`, `VitrinaAvatar.jsx`, `Avatar.jsx`, `Perfil.jsx` y `App.jsx`, el informe solo da los rojos controlados (372, 392). No da el veredicto verde con números de `ava`, `tienda` ni `cfg` sobre el árbol final, y no dice que no se corrieran; §10 solo da eslint, build, test y guiones. (2) Las pruebas A, B y C de Victor (294-313) son anteriores al A3, y el informe no dice que el recibo, la venta, la caída y el gesto del perfil quedaron sin probar en el S25. (3) informe:242 dice que `ava.mesa` comprueba los óvalos «intactos», pero `ava.mjs:360-362` solo cuenta que haya `.opp-panel` + `.player-bar` === 3; no mide su geometría. (4) informe:262 dice «40 pruebas»; `testAvatares.test.js` tiene 43 `it(`. |

**Veredicto global: ROJO** (dos rojos, puntos 3 y 9).

Lo mínimo que resolvería cada rojo:
- **Punto 3:** subir lo mínimo la especificidad de la regla en `src/styles/vitrinaAvatar.css:17`, por ejemplo a `.tie-art.tie-ava-art`, para que no dependa del orden de carga.
- **Punto 9:** añadir al informe los resultados con números de `diagDSK ava`, `tienda` y `cfg` (más `rnk` y `luz` si se volvieron a correr) sobre el árbol final después del A3-2, o decir de forma expresa que no se corrieron. Añadir también:
  - qué del A3, el A3-1 y el A3-2 no probó Victor en el S25;
  - corregir «intactos» en la línea 242 por lo que la puerta mide de verdad (que los tres óvalos están, sin medir su geometría);
  - corregir el conteo de `testAvatares` a 43.

Todo lo revisado está en `c:\Users\victo\OneDrive\Documents\ajilei\`: el informe es `docs\reportes\AJILEI_TIE-1b_Fase1b-ii_Informe_v1.0.md`, y las hojas son `src\styles\vitrinaAvatar.css` y `src\styles\tienda.css`.

**Fin de la salida del revisor.**

**Datos de la corrida.**
- Una sola invocación.
- Salida completa, no marcada como parcial.
- 28 usos de herramientas, dentro del tope de 60 turnos. El número exacto de turnos no lo da la herramienta.
- Unos 120 000 tokens.
- 235,7 s de reloj (3,9 min).

## 3 · Lectura del ejecutor (opinión, no veredicto)

1. **El punto 3 me parece un ROJO real.** Comprobé las líneas que cita:
   - `.tie-ava-art` (`vitrinaAvatar.css:17`) y `.tie-art` (`tienda.css:130`) tienen la misma especificidad, 0,1,0.
   - Cada hoja la importa un componente distinto: `VitrinaAvatar.jsx:2` y `Tienda.jsx:3`. Que gane la regla nueva depende, por tanto, del orden en que el empaquetador junte las hojas, que es justo lo que prohíbe `CLAUDE.md`.
   - No encontré que §9.1 lo cubra, pero eso lo confirma el rector.
2. **El punto 9 me parece real en (3) y (4), y probablemente real en (1) y (2).**
   - (3) y (4) los comprobé y son errores de hecho del informe: `ava.mjs:360-362` solo cuenta `=== 3`, y `testAvatares.test.js` tiene 43 `it(`, no 40.
   - (1) y (2) son un hueco de constancia, no de código. No comprobé si §8bis y §8ter dan las varas en verde tras el A3.
3. **No veo ningún ROJO falso.**
   - Las notas de los puntos 1, 4 y 8 son observaciones razonables y no ROJO: seis archivos que solo se apoyan en el visto bueno al mapa, la mesa 2 cubierta solo a ojo, y la línea 5 del informe, que sigue diciendo «sin commits todavía».
4. **Comprobación pedida en el veredicto del STOP-B: ¿consta que Victor aprobara A3, A3-1 y A3-2 en la PC y en el S25?** Leí §8bis y §8ter del informe de la 1b-ii (líneas 321–393) y busqué «S25», «aprob», «visto bueno», «sell» y «valid» desde la línea 290. **No consta.**
   - Las pruebas A, B y C al 100 % de §8 (líneas 294–313) son anteriores al A3.
   - «Sellado por Victor tras el STOP-C1» (línea 321) se refiere a la entrada del tramo en el alcance, no a una prueba suya.
   - A3-1 es un «ajuste … de Victor» (línea 325) y A3-2 es lo que «Victor pidió» (línea 378), pero ninguna de las dos secciones registra que Victor probara o aprobara el resultado en la PC ni en el S25.
   - **Resultado: el subpunto 9(2) del revisor queda como hueco real.**

## 4 · `git status --short -uall`

```
?? .claude/agents/revisor-ajilei.md
?? docs/reportes/AJILEI_AGE-1_Fase1b_Informe_v1.0.md
```

## 5 · Desviaciones y fuera de alcance

1. **Corrección del encargo (de Victor, en el prompt de la segunda sesión).**
   - En la primera sesión, el encargo literal de §3 nombraba «§8, §8bis, §8ter» como desviaciones, pero en el informe de la 1b-ii las desviaciones propiamente dichas están en **§9.1**.
   - Victor corrigió el texto del encargo para incluir §9.1 con su rango de líneas, 294–481, y se lanzó con esa corrección.
   - La ficha v1.1 fue íntegra en el mensaje.
2. **Comprobaciones mías tras la corrida.** Hice tres lecturas solo para escribir §3: `vitrinaAvatar.css:15-19`, `tienda.css:128-138` y `ava.mjs:353-362`, el conteo de `it(`, las líneas 5, 242 y 262 del informe de la 1b-ii, y los `import` de las hojas. No escribí nada fuera de la lista cerrada.
3. **Fuera de alcance.** Los ROJO del cuadro, y las correcciones que propone el revisor para `vitrinaAvatar.css` y para el informe de la 1b-ii, **no se aplicaron**: son de TIE-1b y los decide el STOP-B.
4. Sin commits.

## 6 · Tiempos

| Tramo | Reloj | Minutos |
|---|---|---|
| **Sesión 1** · base y lectura de los encabezados de la 1b-ii | 15:04:11 – 15:04:20 | 0,2 |
| Sesión 1 · Tramo 1 · `revisor-ajilei.md` | 15:04:20 – 15:04:34 | 0,2 |
| Sesión 1 · Tramo 2 · invocación rechazada («not found») | 15:04:34 – 15:05:20 | 0,8 |
| Sesión 1 · informe parcial → STOP-H | 15:05:20 – 15:05:50 | 0,5 |
| **Sesión 2** · comprobación de que el revisor aparece, del informe parcial y de las líneas 294–481 | 15:18:13 – 15:18:40 | 0,5 |
| Sesión 2 · Tramo 2 · el revisor sobre la 1b-ii | 15:18:40 – 15:22:36 | 3,9 |
| Sesión 2 · comprobaciones para §3 | 15:22:36 – 15:23:40 | 1,1 |
| Sesión 2 · informe → STOP-B | 15:23:40 – 15:24:22 | 0,7 |
| Sesión 2 · tras el veredicto: comprobación de §8bis y §8ter, §3-4 y §7 | 15:26:06 – 15:26:42 | 0,6 |
| Sesión 2 · Tramo C.1 · mapa archivo → commit → STOP-C1 | 15:26:42 – 15:26:55 | 0,2 |
| **Total** | | **8,6** |

## 7 · Veredicto del STOP-B

Lo dieron Victor y el rector: **los dos ROJO son reales, no hay ningún ROJO falso y el revisor entra tal como está**, sin ajustes a `revisor-ajilei.md` y sin segunda pasada. Ninguno de los hallazgos se arregla en AGE-1.

| Punto del revisor | Veredicto | Destino |
|---|---|---|
| 3 · CSS aditivo | **Real** | **H-1.** La especificidad de `.tie-ava-art` (`vitrinaAvatar.css:17`) empata con `.tie-art` (`tienda.css:130`), así que gana solo por el orden de carga. Se arregla en **A2-1**. |
| 9 · Informe de la tanda | **Real** por (1), (2), (3) y (4). Según §3-4, el (2) es un hueco real porque no consta que Victor probara A3, A3-1 ni A3-2. | **H-2.** Erratas y huecos del informe de la 1b-ii: los fallos (1) a (4) del punto 9. Se anotan en el informe de **A2-1**, y allí se corren las varas `ava`, `tienda` y `cfg`, con sus números. |
| 1 · Alcance (nota) | Anotada | Seis archivos solo se apoyan en el visto bueno al mapa: `controlCosmetico.js`, `avatar.css`, `testTapetes.test.js`, `nucleo.mjs`, `orquestaCore.mjs` y la migración `20261204180000_tie1b_precios.sql`, que cambia precios que §0 daba por sellados y que respalda el Tramo S2 de §9.1. |
| 4 · Dos caminos de render (nota) | Anotada | La mesa 2 (`.ai-zone`) solo la cubre la prueba C, a ojo y antes del A3. Las mesas 5 y 4 no se nombran, aunque van por la misma ruta que la 3. |
| 8 · Mapa de commits (nota) | Anotada | El build de cada commit se probó copiando archivos sobre un worktree, no sobre los commits mismos. La línea 5 del informe de la 1b-ii sigue diciendo «sin commits todavía». |

Para la vara de §7 del normativo, el revisor cuenta **2 ROJO reales y 0 falsos** en su primera campaña.
