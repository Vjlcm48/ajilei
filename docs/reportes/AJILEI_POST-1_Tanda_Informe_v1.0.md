# AJILEI · POST-1 · Arreglos cortos · Informe de la tanda v1.0 (parcial: STOP-C)

**Ficha:** `AJILEI_POST-1_Tanda_v1.0.md` · **Base:** `main` = `3498dd4`, sin commits · **Diagnóstico:** `docs/reportes/AJILEI_POST-1_Fase0_Informe_v1.0.md` §B2.
**Estado:** tramo A hecho y aplicado por Victor (A.5-bis). Tramo B hecho → **STOP-T**. El primer pase paró por un rojo de `diagDSK pvp lm`: «Omitir» no tenía zona de 44 (B.3). El rector eligió el camino (a) y quedó resuelto (B.3-bis). Varas en verde salvo `tut temas`, que ya estaba en rojo antes de POST-1 y queda fuera de alcance. El primer revisor (B.5) dio 3 ROJO, que se resolvieron con las decisiones del rector (B.5-bis). La segunda revisión, solo sobre lo que cambió (B.5-ter), da 1 ROJO de texto del informe (#9), sin corregir. Las dos varas que señala se repitieron y salen en verde. **STOP-T conforme** (B.7-bis): las pruebas de Victor salen al 100 % y `mia` está desplegada con v1.7. Tramo C: el mapa definitivo (C.1) se pegó antes del primer `git add`, y el revisor lo revisó (C.3). **STOP-C conforme**: el mapa se aprobó tal cual y se autorizó corregir el #9. Los commits `s` a `d` están hechos y cada uno se probó aislado (C.6). Falta `c`, después de que Victor suba la CLI.

---

## Tramo A · SQL

### A.1 · Qué se hizo

| Archivo | Qué |
|---|---|
| `supabase/migrations/20261210230000_post1_semana.sql` (nuevo) | `movimientos_semana_idx` rehecho con 8 tipos (`drop index if exists` + `create index`). `semana_fortunas` con la misma firma: el cuerpo de TIE-1b D.3, con `'bono_bienvenida'` al final de los sueltos. Repite el `revoke`. Lleva la verificación comentada (los Grupos A/B, copia del guion) y «CORRIDA REAL · pendiente». |
| `supabase/pruebas/post1_verificacion.sql` (nuevo) | El guion de Victor: 5 filas con la forma de `tie1b_verificacion.sql`. |
| `scripts/eco/guionesCore.mjs` · `guionesCore.test.js` | El guion nuevo, declarado vigente (5 filas). Las dos listas fijas de la prueba lo nombran. Es el contrato del corredor, que deja en código 2 todo guion sin declarar. |
| `supabase/pruebas/rnk2_verificacion.sql` | **A7:** 8 tipos (con `pack` y la bienvenida), sin `ajuste_admin` ni `entrada_ia`. **B0:** la bienvenida abre semana. **B2:** G-3b con la bienvenida en los sueltos. La cabecera lo explica. |
| `supabase/pruebas/rnk2_datos_verificacion.sql` | **D6:** las F suben 2.500 (F1 y F2 3.800, F5 3.200, F6 3.000, F3 2.600) y debajo del 5.º no hay otra cifra que la bienvenida. **D7:** F2 es el puesto 2 de N, con N contado aparte (las bienvenidas de la semana). F4 tiene fila con 2.500, detrás de los cinco. |
| `supabase/pruebas/tie1b_datos_verificacion.sql` | **D8:** antes del pack, la cifra es la bienvenida (`bono_bienvenida_hc()`), no «sin fila»; después, esa cifra + 5.000. |

### A.2 · El guion nuevo, cómo prueba sin escribir

- **A1** lee la definición.
  - Las tres listas `m.tipo in (…)` del cuerpo desplegado: cierres, neto y sueltos.
  - El predicado del índice: debe ser exactamente cierres ∪ sueltos, 8 tipos, con `bono_bienvenida` y sin `ajuste_admin`.
  - La firma, `stable`, `invoker`, `search_path` vacío y sin `execute` para `anon` ni `authenticated`.
- **B1 a B4** prueban el cuerpo **desplegado**:
  - Copia el `prosrc` de `semana_fortunas` a una función de `pg_temp` que lee una tabla temporal en vez de `public.movimientos`. Antes de copiar, exige que lo lea exactamente 3 veces; si no, la fila X dice FALLA.
  - Le da filas fabricadas de una semana fija (lunes 7-dic, 00:00 de Chicago).
  - No toca el libro ni lee cuentas reales. La tabla y la copia se crean dentro de la función y se deshacen con ella (`post1_deshacer`), y todo va entre `begin;` … `rollback;`.
  - **B1:** la bienvenida dentro de la semana es una línea de 2.500 a su hora; la de antes del lunes no entra.
  - **B2:** `ajuste_admin` +5.000 no cuenta (con una constancia +100 la cifra es 100; solo con el ajuste no hay fila).
  - **B3:** la devolución de la garantía de sala no cuenta.
  - **B4:** la mesa perdida no resta, y la ganada con recarga cuenta su neto, 1.500 (no 1.000 ni 4.500).

### A.3 · Pruebas

| Prueba | Resultado |
|---|---|
| `npm run guiones`, **control antes de traducir** (con la migración y el guion nuevo, sin tocar los cuatro viejos) | **ROJO, código 1**, justo donde la regla cambia lo esperado: `rnk2` A7 (`sin bienvenida ni entrada=f`), `rnk2_datos` D6 y D7 (`F2 → 2/116`, `F4 → puesto=10`), `tie1b_datos` D8 (`antes del pack=2500`). `post1` 5/5. |
| `npm run guiones`, **tras traducir** | **VERDE, código 0**: 32 migraciones · 25 guiones × 2 pasadas, todos PASA y sin rastro · `med_consultas` 16/16 · 2,9 s. `post1` 5/5 · `rnk2` 22/22 · `rnk2_datos` 9/9 · `tie1b` 23/23 · `tie1b_datos` 12/12. |
| **Control rojo del guion nuevo** (sonda en el scratchpad: el mismo banco PGlite **sin** la migración de POST-1) | A1 FALLA (sueltos sin el bono, índice de 7) · B1 FALLA (`sin fila`) · B2 a B4 PASA (esas excepciones ya se cumplían antes). |
| **Control rojo de `rnk2_verificacion`** (la misma sonda) | Sin la migración: A7 FALLA (7 de 8) y B2 FALLA (RPC 0 filas · G-3b 4). Con ella: B0 mira la semana en curso, B2 compara 4 filas y B4 mira un «Tu posición» real (antes, en el banco, «sin jugadores»). |
| `npx vitest run scripts/eco/guionesCore.test.js` | 18/18. |

### A.4 · Desviaciones y observaciones

1. **`tie1b_verificacion.sql` A15 no se tocó.** La ficha lo nombra, pero su resultado esperado no cambia.
   - Su `like` busca la subcadena `'constancia', 'video', 'premio_guiada', 'pack'`, y la lista nueva la conserva: la bienvenida va al final.
   - Sigue 23/23, y su enunciado («nombran pack») sigue siendo verdad. La lista exacta la mide la A1 del guion nuevo.
   - El ⟂ del informe de la Fase 0 era una conjetura sin comprobar. No se tradujo lo que no cambia.
2. **`rnk2_datos_verificacion.sql` D6 ya no puede medir el desempate por llegada en Fortunas.**
   - La bienvenida de cada cuenta llega en `now()`, después de todas las líneas fabricadas, así que F1 y F2 empatan también en la hora y los separa el nombre.
   - Antes tampoco discriminaba: F1 llegaba antes **y** se llamaba antes.
   - El desempate por llegada lo sigue midiendo D1, en Maestros, que usa el mismo `semana_puestos`. El enunciado de D6 lo dice; no se cambió ningún dato fabricado.
3. **D7 ya no mira la forma «sin fila» de Fortunas.**
   - F4 tiene ahora la bienvenida, y en el banco toda cuenta la tiene, así que la regla nueva deja sin caso «sin fila» en Fortunas.
   - Esa forma (una fila con el puesto nulo) la sigue midiendo `rnk2_verificacion` B5 para Maestros, que es la misma RPC.
   - No añadí una cuenta sin correo para recuperarla: sería fabricar fuera de lo que pide la ficha. **Si el rector la quiere, es una fila más en el tramo B.**
4. **Hora de la migración:** `20261210230000`, posterior a `20261208150000_asi1_mia_eventos.sql`, la última.
5. **El informe de ANU-1 no está en el árbol.**

### A.5 · Lo que hace Victor en el STOP-A (de la ficha §2)

1. La consulta **B2.5** del informe de la Fase 0, en el SQL Editor, de solo lectura, para medir el impacto.
2. `npx supabase db push --remote --dry-run`: debe listar **solo** `20261210230000_post1_semana.sql`.
3. `npx supabase db push --remote`.
4. Pegar `supabase/pruebas/post1_verificacion.sql` entero en el Editor, guardarlo como **«POST-1 · verificación»**, correrlo una vez y pegar aquí las 5 filas.
5. Las copias viejas del Editor («RNK-2 · verificación», «TIE-1b · verificación») son histórico y no se vuelven a correr. Si se corriera la vieja de RNK-2, su A7 y su B2 saldrían FALLA, y eso sería lo esperado.

### A.5-bis · Resultado del STOP-A (Victor, 10-dic)

- `db push --remote --dry-run` listó solo `20261210230000_post1_semana.sql`. Después, `db push --remote` la aplicó.
- **«POST-1 · verificación» en el SQL Editor: 5/5 PASA.**
  - A1 · cierres = {abandono_ia, liberacion_pvp, salida_ia} · sueltos = {bono_bienvenida, constancia, pack, premio_guiada, video} · índice = los 8 · firma `TABLE(jugador_id uuid, cifra bigint, llego timestamp with time zone)` · interna y cerrada = t.
  - B1 · cifra = 2500, a su hora = t, la de la semana pasada con fila = 0.
  - B2 · cifra = 100, solo ajuste con fila = 0.
  - B3 · cifra = 200, solo la sala con fila = 0.
  - B4 · cifra = 1500, solo perdida con fila = 0.
- **Consulta B2.5:** cero filas. Esta semana no hay bonos ni ajustes, así que el cambio no mueve todavía a nadie del ranking en curso.
- **El rector acepta las tres desviaciones de A.4:** A15 sin tocar; D6 y D7 como quedaron; ninguna cuenta nueva para «sin fila» en Fortunas.

### A.6 · Tiempo y aforo

- 22:55 → 23:05, unos 10 minutos de los ≈ 45 del tramo A. Sin corte del plan.
- Sin lectores.
- Sonda efímera en el scratchpad (`sondaGuion.mjs`), fuera del repo.

---

## Tramo B · cliente, arnés, normativos y corpus

### B.1 · Qué se hizo, por punto

| # | Hecho | Archivos |
|---|---|---|
| P2 | `netasDeVictoria(finPvP, chips, entrada)` en `sesionCore.js` (`finPvP ? finPvP.neta : fichasNetas(chips, entrada)`). `GameTable.jsx` la usa en `netas=` y su comentario dice ahora la verdad para PvP. La rama de las IAS sigue siendo `fichasNetas(chips, entrada)`, igual al byte. Prueba nueva en `testCelebracion.test.js`: victoria PvP con entrada 1500, recarga 1500 y 4500 fichas → 1500. Control rojo: la fórmula vieja da 3000 | `src/hooks/sesionCore.js` · `src/components/GameTable.jsx` · `scripts/testCelebracion.test.js` |
| P3 | Prop opcional `onMas` en `BarraSuperior`: si viene, sustituye a `video?.abrirMonedas`. `SalaEspera` pasa `() => avisar('tie.cfg.fuera')`, y el `Traje` de `PartidaPvP` hace lo mismo mientras el asiento está vivo (con `libre` no pasa nada y el «+» abre Monedas como siempre). Sin CSS | `BarraSuperior.jsx` · `SalaEspera.jsx` · `PartidaPvP.jsx` |
| P4 | `AnuncioPvP`: estado `listo` con `setTimeout(OMITIR_MS)` desde que se monta (5 s, de `sumaCore.js`). Hasta entonces el botón lleva `is-espera`, `data-listo="0"` y no tiene `onClick`. La caja siempre está (O1). El tope de 30 s y el árbitro no cambian | `src/screens/AnuncioPvP.jsx` · `src/styles/pvp.css` (`.pvp-anu-omitir.is-espera { visibility: hidden; }`) |
| P5 | `sal.espera.consejo.3` → «Para sentarte, tu saldo tiene que cubrir la entrada de la mesa» (D-5, sin cifra) | `textos.es.js` |
| P6 | `tut.cap1.p1` → «Esto es un AJILEI: 51 puntos. Casi nada le gana.»; `cap2.p6` y `cap4.p2` → «7 de Oros»; `cap9.p1` → «Tu saldo: las monedas que tienes.» (D-10) | `textos.tut.es.js` |
| P7 | Clave nueva `lob.nav.aria` = «Menú principal», en el `aria-label` del `<nav>` del lobby | `Lobby.jsx` · `textos.es.js` |
| P8 | Quitadas `video.hoja.paquetes`, `mia.quedan` y `tut.indice.guiada` (y el comentario que la nombraba), el bloque `.csj-pronto` (D-6) y las dos entradas de `lec.mjs` (`.tie-estante .tie-pronto` y `.vid-pastilla`) | `textos.es.js` · `textos.mia.es.js` · `textos.tut.es.js` · `comoSeJuega.css` · `scripts/lec/lec.mjs` |
| Banco | `SUELTOS` = `constancia`, `video`, `premio_guiada`, `pack` y `bono_bienvenida`, con un comentario que nombra la migración post1. Dos pruebas:<br>· **la guarda de D-2:** un `ajuste_admin` positivo no da fila en la semana (`[puesto, cifra]` = `[null, null]`); pasa también en `3498dd4` y no mide la ampliación;<br>· **(B.5-bis) la que la mide:** un `bono_bienvenida` dentro de la semana da fila `[1, 1, 2500]`, y la clave se repite: un segundo bono no suma. Su control rojo es la lista sin `bono_bienvenida`, que da `[null, null, null]`.<br>Para la segunda, el banco gana el mando `bonoBienvenida(monto)`, junto a `ajusteAdmin` | `src/dev/bancoImitado.js` (+ test) |
| Arnés | `diagSAL sal`: en `espera-nombres`, `esp.perfil` toca también el «+» y exige el aviso y `sigueEnSala`. `esp.sillas` está recableado: avatar **o** inicial esperada por silla (se traduce la referencia, no se resella). `diagDSK pvp lm`: celdas nuevas `lm·omi m2/m5` en las 5 pantallas, con su control (sin el retraso) | `scripts/diagSAL.mjs` · `scripts/pvp/entreManosLM.mjs` |
| Normativos | **Rankings v1.5**: cabecera, §5 (la regla unificada D-2 con sus excepciones, `pack` nombrado y la lista en dos sitios), §8.1 (ocho tipos y la firma con 7 columnas), §12 (la hora del servidor sigue pendiente, D-3), §13 (`pack` nació en TIE-1b) y §15. La v1.4 queda marcada «Sustituido por v1.5». **Tienda v1.8**: cabecera, §10.1 (solo confirma «Omitir» a los 5 s; **nada sobre las IAS**, D-1), §13.1 (el «+» avisa en la sala y en la partida viva; deshace el choque con «Tampoco desde la sala de espera…») y §12. La v1.7 queda marcada. **Invariantes**: filas de los normativos a v1.5 y v1.8, INV-66 (texto POST-1, la migración y los vigilantes), INV-76 (el «+» con `onMas`, vigilado por `diagSAL sal`) y la línea «Actualizado» | `docs/AJILEI_Rankings_v1.5.md` (nuevo) · `docs/AJILEI_Rankings_v1.4.md` · `docs/AJILEI_Tienda_v1.8.md` (nuevo) · `docs/AJILEI_Tienda_v1.7.md` · `docs/AJILEI_Invariantes_v1.0.md` |
| Corpus | **Corpus de Mia v1.7**: el «+» de la sala (B.2 y la sala), «Casi nada le gana», «Omitir» a los 5 s y la regla nueva de Fortunas, con el bono de bienvenida incluido y la devolución de la sala fuera. Copia `docs/AJILEI_ASI-1_Corpus_v1.7.md`, idéntica al byte desde «# PARTE A» (`cmp`); su cabecera lleva el «qué cambió». `testFuncionMia.test.js` está traducido a la regla nueva y a la copia v1.7 | `supabase/functions/mia/corpus.md` · `docs/AJILEI_ASI-1_Corpus_v1.7.md` (nuevo) · `scripts/testFuncionMia.test.js` |

Las copias nuevas de los normativos y del corpus se hicieron primero literales (Read + Write) y se comprobaron con `diff --strip-trailing-cr` (IDÉNTICOS) antes de editarlas.

### B.2 · Varas (§3.4), en el orden de la ficha

| Vara | Resultado |
|---|---|
| `npx eslint .` | **código 0**, sin salida |
| `npm test` (`vitest run scripts/ src/`) | **134 archivos · 3502 pruebas**, código 0. **Tras B.5-bis (#6): 134 · 3503** |
| `npm run guiones` | **VERDE** · 32 migraciones · 25 guiones × 2 pasadas · `med_consultas` 16/16 · código 0 |
| `1.8b` (`peso.mjs --sin-build` tras `npm run build`) | **VERDE** · 184,6 KiB en el cable (techo 200) · JS 155,7 · CSS 22,0 · HTML 2,3 · resto 4,6. **Repetido sobre el árbol final** (tras B.3-bis y B.5-bis, con `npm run build` nuevo): igual, VERDE, 184,6 KiB (`v_peso2.log`) |
| `diagSAL sal` (los 19 estados) | **verde** · 114/114 celdas · aislamiento verde · código 0 · 173 s. Control rojo de P3 (sin `onMas` en `SalaEspera`): `sal.6` FALLA en los 6 tamaños de `espera-nombres`, código 1. **Repetido sobre el árbol final:** verde · 114/114 · aislamiento verde (120 contextos) · código 0 · 172 s (`v_sal2.log`) |
| `diagDSK pvp mesa` | **verde** · 103 OK · 0 FALLA · código 0 · 519 s. **Tras B.3-bis**, de nuevo: verde · 103 OK · 0 FALLA · aislamiento verde (158 contextos) · código 0 · 520 s |
| `diagDSK pvp lm` | Primer pase: **ROJO** · código 1, con las 10 celdas `lm·omi` en FALLA (B.3). **Tras B.3-bis: verde** · 101 OK · 0 FALLA · aislamiento verde (410 contextos) · código 0 · 550 s. Los dos controles `omi` salen ROJO (mide) |
| `diagDSK rnk` | **verde** · 19 puntos, **68/68** (rnk-abre 2/2 · fila 3/3 · banda 6/6 · desplaza 2/2 · fin 2/2 · 2col 6/6 · oro 1/1 · vino 1/1 · perfil 3/3 · propio 2/2 · uuid 1/1 · escala 1/1 · nohay 1/1 · fresco 6/6 · bandera 5/5 · ventana 4/4 · semana-vacia 3/3 · cierra 5/5 · corona 14/14) · consola ✓ · 0 ✗ · código 0 · 39 s. **Tras B.5-bis**, con un build nuevo: igual, VERDE, código 0 |
| `diagDSK tut` | **verde** · T3, T6 y T1: Δ 0 sobre 120/122 en la capa y en la mesa · 0 ✗ · código 0 · 8 s |
| `diagDSK tut temas` | **rojo** · código 1: `tut.red` en T6, T3s, T3, T1 y S25 («llamadas en los capítulos: mi_premium, noche_estado»). **Anterior a POST-1:** sobre `3498dd4` limpio (worktree del scratchpad) sale igual, con los mismos cinco ✗ y código 1. Nada más falla en `temas`. Fuera de alcance (B.4) |
| `diagDSK tut puerta` | **verde** · T3, T6 y T1 · 3 ✓ · 0 ✗ · código 0 · 60 s |
| `diagDSK tut guiada` (`tut.lineas`) | **verde** · T6, T3 y T1, cada uno con 33 pasos y el AJILEI · 0 ✗ · código 0 · 99 s |
| `diagDSK lob` | **verde** · **11/11 celdas** (OK en 640×360, 360×640, 844×390, 1024×768, 1366×768, 1920×937 y cinco con nombre de 15) · 0 FALLA · código 0 · 44 s |
| `diagDSK tienda` | **verde** · este modo no imprime un resumen por puntos: su JSON da **234 `ok: true` y 0 `ok: false`** · código 0 · 330 s |
| `diagDSK lec` | **VERDE** · 33 pisos, **17** excepciones (19 en la base: las dos entradas quitadas) · **medidas iguales al byte** que en `3498dd4` limpio (JSON `medidas` comparado) |
| `diagDSK cfg` | **verde** · como `tienda`, sin resumen por puntos: su JSON da **426 `ok: true` y 0 `ok: false`** · código 0 · 745 s |

Todas las corridas con aislamiento verde y `3498dd4-dirty`. Sin control largo de las IAS (D-8).

`tut`, `puerta`, `guiada`, `lob`, `tienda`, `cfg` y `lec` corrieron antes de los cambios de B.3-bis y B.5-bis, y no se han repetido. Esos cambios no tocan sus rutas:
- `pvp.css` añade reglas solo para `.pvp-anu-omitir`;
- `bancoImitado.js` gana un mando, `bonoBienvenida`, al que solo llama la prueba nueva.

Sí se repitieron sobre el árbol final, y salieron igual:
- `rnk`, que lee la semana del banco imitado;
- `diagSAL sal` y `1.8b`, porque el #9 de la segunda revisión (B.5-ter) señaló que tampoco se habían repetido.

**#4 · Los dos caminos de render** (mesa 2 = `.ai-zone`; mesas 3–5 = `OpponentPanel`). La tanda toca la mesa en dos sitios: la cifra de la victoria (P2, `GameTable.jsx`) y la capa del anuncio (P4, `AnuncioPvP.jsx` y `pvp.css`). Lo que mide cada camino:

| Vara | Mesa 2 (`.ai-zone`) | Mesas 3–5 (`OpponentPanel`) |
|---|---|---|
| `pvp mesa`: celdas de geometría (`turno-propio` y `turno-ajeno`) en las 5 pantallas | 5 celdas, OK | 15 celdas, OK (5 de la mesa de 3, 5 de la de 4 y 5 de la de 5) |
| `pvp mesa`: escenas de pantalla (`anuncio-yo`, `anuncio-vuelta`, `anuncio-premium`, `anuncio-cierre`, `anuncio-vence`, `final-gana`, `final-todas` y el resto; 412×915, sin claves sueltas ni errores) | — | Mesa de 3: todas OK |
| `pvp mesa`: los finales (`fin·final-gana`, `final-todas`, `final-negativo`, `final-cero` y `final-pierde`; tono, frase, lluvia y signo y color de la cifra, en 412×915) | 5, OK | — |
| `pvp mesa`: corona y 15 «W» | corona, mesa de 2: 5 OK | corona, mesa de 5: 5 OK · 15 «W», mesa de 5: OK |
| `pvp lm`: `lm·omi` (P4: oculto con caja, 5 s ± 0,4, zona 44 tocada, Δ = 0) en las 5 pantallas | m2: 5 celdas, OK | m5: 5 celdas, OK |

Lo que se vio en cada camino:
- **Anuncio:** la misma pieza y el mismo botón en los dos caminos, con las mismas cajas. La capa flota sobre la mesa y no depende de cómo se pinten los rivales.
- **Victoria:** los finales se ven en la mesa de 2 y la escena en la de 3. **Ninguna vara comprueba el valor de la cifra de la victoria con recarga** (ver B.2-bis).

### B.2-bis · Lo que no prueba ninguna vara (#9) y verá Victor

1. **P2 en pantalla.**
   - La prueba de `testCelebracion.test.js` cubre el ayudante `netasDeVictoria`, no su uso en `GameTable.jsx` (`netas={netasDeVictoria(finPvP, human.chips, human.entrada)}`).
   - Los finales de `pvp mesa` miden tono, frase y lluvia de la victoria, no el valor de la cifra, y la partida imitada no tiene una victoria con recarga.
   - **Lo verá Victor en B.7-2:** mesa de 2, uno recarga y gana; la cifra grande debe ser lo cobrado − entrada − recarga, igual que el libro.
2. **El «+» del `Traje` de `PartidaPvP`** (la partida entre personas que arranca o sale, con el asiento vivo).
   - Ninguna vara lo toca: `diagSAL sal` toca solo el de la sala (`main.sal .lob-mas`), y `pvp` no pulsa el «+» de la barra.
   - INV-76 nombra como vigilante solo `diagSAL sal`, que cubre la sala.
   - El código es el mismo `onMas` que la sala, con `libre ? undefined : …`.
   - **Lo puede ver Victor en B.7-2:** en el S25, tocar el «+» mientras la mesa arranca, y debe salir el aviso. La ficha solo nombra la sala; lo añado como propuesta.
3. **El `aria-label` del `<nav>` del lobby** (P7): ningún modo lo lee. Es un texto de accesibilidad y no se ve.
4. **Los textos de P5, P6 y P8** se ven en `tut` (temas y guiada, con `tut.lineas` en verde) y en la sala. Que la frase sea la de D-5 o D-10 no lo comprueba ninguna vara: lo comprueba la lectura del diff.

### B.3 · El rojo: «Omitir» no tiene zona de 44 (STOP)

La ficha §3.2 pide en `anuncio-yo`: «antes de 5 s el botón oculto y con caja; a los 5 s ± 0,4 **visible y con zona de 44**». Las celdas `lm·omi` miden eso, y todo cumple salvo la zona:

| Pantalla | Caja de «Omitir» (ancho × alto) | ms hasta verse | Caja y pieza antes = después |
|---|---|---|---|
| 1920×1080 | 120 × **33** | 5023 (m2) · 5018 (m5) | sí |
| 412×915 | 120 × **28** | 5020 · 5016 | sí |
| 915×412 | 120 × **28** | 5026 · 5013 | sí |
| 390×844 | 120 × **28** | 5014 · 5014 | sí |
| 360×640 | 120 × **28** | 5009 · 5012 | sí |

- El control (sin el retraso) sale ROJO, como debe: el botón está visible desde el primer instante.
- El botón es `.btn.btn-pass.pvp-anu-omitir`, con `min-width: 120px`. **No tiene zona táctil ampliada**: ningún `::after` ni `min-height`. Ya no la tenía antes de POST-1; P4 no tocó su tamaño.
- La celda mide la caja del botón. Con una zona táctil hecha por pseudo, habría que medir esa zona; hoy no hay ninguna que medir.
- **No lo arreglo:** P4 solo autoriza el `visibility: hidden`, y la ficha dice «todo en verde o STOP con el rojo tal cual». El umbral de 44 no se ha tocado.
- **Para el rector, tres caminos posibles:**
  - **(a) Recomendado.** Zona táctil aditiva en `pvp.css`: `.pvp-anu-omitir { position: relative }` y un `::after` transparente que la lleve a 44 de alto, sin mover la geometría visible. El patrón ya está en la casa: BT-1 en `gameTable.css:3218` y `celebracion.css:492`. `lm·omi` mediría entonces la caja del pseudo, recableándola en la misma tanda.
  - **(b)** `min-height: 44px` en el botón. Mueve geometría de la pieza del anuncio y necesita autorización explícita.
  - **(c)** Que la ficha deje la zona de 44 para otra campaña. Eso lo decide el rector; yo no bajo el umbral.

### B.3-bis · Decisiones del rector sobre el STOP y su ejecución (11-dic)

El rector decidió cuatro cosas: (1) «Omitir» por el camino (a); (2) poner al día `docs/AJILEI_ASI-1_Mia_v1.1.md:371`, que va en el commit m; (3) aceptar las desviaciones del corpus y del banco imitado (B.4-1 y B.4-2); (4) anotar `tut temas` como anterior y dejarlo fuera de alcance.

- **`pvp.css` (aditivo, sin `!important`)**
  - `.pvp-anu-omitir { position: relative; }`.
  - `.pvp-anu-omitir::after`: transparente, `top: calc(50% - 22px)`, `height: 44px`, `left: 0` y `right: 0`. Es el patrón BT-1 de `gameTable.css:3218`, leído y sin tocar (es protegido).
  - La caja visible no se mueve: 120×28 en el teléfono y 120×33 en el PC, igual antes y después.
  - El pseudo sube como mucho 8 px dentro de los 18 de hueco con la pieza.
  - Con el botón oculto, el pseudo hereda `visibility: hidden` y no recibe toques.
- **`lm·omi` recableada** (`scripts/pvp/entreManosLM.mjs`)
  - Mide la **zona**: la caja del botón unida a la de su `::after`, leída del estilo calculado.
  - La confirma tocando: `elementFromPoint` a 1 px del borde de arriba y del de abajo, en el centro, tiene que caer en el botón.
  - Criterio nuevo: `zona ≥ 44 × 44` y `tocaZona`. Lo demás no cambia: 5 s ± 0,4, misma caja, misma pieza y TOL 0,5.
  - El control «sin el retraso» se queda y sale ROJO.
  - **Control nuevo «sin la zona táctil»:** inyecta `content: none` en el pseudo y debe dar `zona[1] < 44`. Sin él, el verde de la zona no demostraba que la mide.
- **Andamio que falló y se arregló:** en el primer pase, el control nuevo salió NO MIDE.
  - Mi hoja inyectada empataba en especificidad con la del producto, y Vite carga el CSS de la pantalla PvP después: ganaba por orden.
  - Se subió con `:not(html)`, como manda CLAUDE.md.
  - Las 10 celdas ya cumplían en ese pase (zona 120×44, `tocaZona` y 5009–5024 ms). Fallaron solo por arrastre del control.
- **Resultado:** `pvp lm` verde con 101 OK. Las celdas `omi` aparecen entre 5007 y 5024 ms, con zona 120×44 y `tocaZona` verdadero en los 5 tamaños y las mesas de 2 y de 5. Control «sin la zona», zona 120×28 → ROJO (mide). `pvp mesa` sigue verde (103 OK). `eslint` 0. `vitest` 134/3502.
- **`docs/AJILEI_ASI-1_Mia_v1.1.md:371`** → «**Vigente: v1.7.**», con la copia `docs/AJILEI_ASI-1_Corpus_v1.7.md`. Solo esa línea, como se autorizó. **Quedan sin tocar y anotadas:**
  - `:372`, la historia, que acaba en v1.6 y dice «En el repo queda solo la v1.6»;
  - `:3`, `:20` y `:252`, que son el estado del cierre de ASI-1 y su historia.

### B.4 · Desviaciones y observaciones

1. **«Omitir» en el corpus.** La lista de la ficha para el corpus no lo nombraba (`:483-484`, `:57`, `:333` y `:157`). Lo añadí en la pausa de anuncio, porque es algo que el jugador ve y cambió («actualizar el corpus de Mia», CLAUDE.md). Su copia en `docs/` lo lleva igual.
2. **El banco imitado sin prueba contra el SQL.** La ficha dejaba elegir: prueba contra la lista de la migración «si es viable sin leer SQL», y si no, la lista con un comentario que nombra la migración. Tomé la segunda. El patrón de la casa en `bancoImitado.test.js:402` sí lee SQL, y por eso no lo usé. Si el rector prefiere esa prueba, es corta. **Aceptado por el rector** (decisión 3 del 11-dic). Tras el ROJO #6, la ampliación de la lista ya tiene una prueba que la mide (B.5-bis).
3. **El traje PvP «libre».** Con el asiento ya liberado, `onMas` es `undefined`, y el «+» abre Monedas como en el resto de la app. Así lo dice D-4 («mientras el asiento está vivo»).
4. **`tut temas` rojo, anterior a POST-1** (el rector lo dejó anotado y fuera de alcance, decisión 4). `tut.red` ve `mi_premium` y `noche_estado` durante los capítulos, y también en `3498dd4`. Está en `completo`, no en `commit`. No se arregla aquí.
5. **El commit `c` (CLI de Supabase 3.6.0).** `package.json` sigue en `"supabase": "3.5.0"` y no tiene cambios. La ficha pone la subida «al cierre de campaña» (tramo C). **Decisión 4 del rector:** la sube Victor con npm en el STOP-C; yo no toco `package.json`.
6. **Para borrar (lo hace Victor):** `docs/AJILEI_ASI-1_Corpus_v1.6.md`. La ficha dice que la v1.6 sale del repo: solo viaja la vigente. **Hecho:** Victor lo borró y sale como `D`; su baja va en el commit m.
7. `docs/AJILEI_ASI-1_Mia_v1.1.md:371` decía «Vigente: v1.6». **Resuelto** con la decisión 2 del rector (B.3-bis).
8. **La v1.6 de Tienda nunca se marcó «Sustituido».** La v1.7 sí, porque lo pide la ficha. Lo dejo dicho por si el rector quiere uniformar.
9. **Worktrees de prueba** (Victor ya borró `.git/worktrees/wt_base` y `wt_lec`). Dos en el scratchpad: `tut temas` y `lec` sobre `3498dd4`, para separar lo anterior de lo nuevo. Los quité con `cmd /c rmdir` de la junction, `git worktree remove --force` y `prune` contestando `n`.
   - `git worktree list` da una sola línea.
   - `node_modules` cuenta 157 con ocultos: los 156 más `.vite-temp`, la caché que crean los servidores de Vite.
   - `.git/worktrees/wt_base` y `.git/worktrees/wt_lec` no se dejan borrar (OneDrive, «Permission denied»). Las borra Victor.
10. El informe de ANU-1 (`docs/reportes/AJILEI_ANU-1_Fase0_Informe_v1.0.md`) está en el árbol sin seguimiento. No es de esta tanda y no entra en el mapa.

### B.5 · Revisión fresca

`revisor-ajilei`, 11-dic. Recibió la ficha (copia literal), la base `3498dd4`, este informe con su mapa y las decisiones del rector. Su cuadro va íntegro. **Los tres ROJO no se han corregido** (regla: nada ROJO se corrige por cuenta propia) y quedan para el rector.

> **Veredicto global: no es VERDE.** Hay 3 ROJO: el 4 y el 9 son huecos del informe y el 6 es una prueba que pasa también en la base. El código, el CSS, el arnés, los protegidos y el mapa salen bien.
>
> No edité ni corrí nada. Solo leí con git, grep, cmp y Read. Uso las cuatro categorías de mi encargo y no ÁMBAR, que me pediste: los matices van en la columna de evidencia. Los ficheros `.png` de `capturas-dsk/` no los abrí; están ignorados por git.

| # | Punto | Veredicto | Evidencia |
|---|-------|-----------|-----------|
| 1 | Alcance | VERDE | **37 entradas en el diff** (29 modificadas, 7 nuevas y 1 borrada), sin contar el informe de ANU-1. Todas están en la ficha §2/§3 o en decisiones escritas: `Mia_v1.1.md:371` (decisión 2 del rector) y la baja de `Corpus_v1.6.md` (§3.3).<br>`scripts/testCelebracion.test.js` es donde ya viven las pruebas de `sesionCore`; cubre el «(+ test)» de P2.<br>`tie1b_verificacion.sql` no se tocó (A15, desviación aceptada).<br>Única salvedad: `scripts/eco/guionesCore.mjs` y `.test.js` no están nombrados literalmente. Los exige el guion nuevo de §2.2 más «`npm run guiones` en verde» de §2.4, porque el corredor da código 2 a un guion sin declarar (`guionesCore.mjs:12`). Se informaron en A.1 y pasaron el STOP-A; el título del commit `s` dice «(SQL y guiones)».<br>`docs/reportes/AJILEI_ANU-1_Fase0_Informe_v1.0.md` está sin seguimiento y fuera del mapa. |
| 2 | Protegidos | VERDE | Ninguno de los 11 de `.claude/hooks/protegidos.json` (los 7 canónicos de `docs/AJILEI_Protegidos_v1.0.md:97-103` más los 4 del cerrojo) aparece en `git diff --name-only 3498dd4`. `gameTable.css:3218` se leyó como patrón y no se tocó.<br>`protegidos-abiertos.json` = `{ "campaña": null, "archivos": [], "hasta": null }`. |
| 3 | CSS aditivo | VERDE | 0 `!important` en el diff de `src/styles/`.<br>`pvp.css:302-315` es aditivo y no mueve la geometría visible. El pseudo `::after` es transparente, de 44 px de alto y `top: calc(50% - 22px)`.<br>No hay competidor: `.btn` (`gameTable.css:487`) no fija `position`, y los `.btn::after` existentes solo valen bajo `.action-buttons`, `.cel-acciones` o `.game-over-screen` (`gameTable.css:3223`, `celebracion.css:492`). Tampoco gana por orden de carga.<br>`.is-espera` (0,2,0) usa `visibility: hidden` y deja la caja en su sitio (O1).<br>La retirada de `.csj-pronto` en `comoSeJuega.css` es la de D-6.<br>Los óvalos del teléfono no se tocan. |
| 4 | Dos caminos de render | **ROJO** | El diff toca la mesa: `GameTable.jsx:2636` (la cifra de `PantallaVictoria`) y la capa del anuncio sobre la mesa (`AnuncioPvP.jsx`).<br>El informe no dice qué pasa en mesas 5/4/3 (`OpponentPanel`) y en mesa 2 (`.ai-zone`). Solo da «las mesas de 2 y de 5» para `lm·omi` (informe:175) y «`pvp mesa` 103 OK» sin decir qué mesas cubre.<br>La cobertura existe en el arnés: `scripts/pvp/pvp.mjs:45` `MESAS = [2, 3, 4, 5]`. Lo que falta es decirlo. |
| 5 | Metros recableados | VERDE | **`diagSAL sal`:** `esp.perfil` mide el «+» nuevo (`diagSAL.mjs:1115-1135`). `esp.sillas` se tradujo a «avatar o inicial esperada» sin resellar (`:799-801`, `:899-907`); una silla sin ninguna de las dos sigue en rojo.<br>**`lm·omi`:** nueva, mide la zona del `::after` y confirma con `elementFromPoint` (`entreManosLM.mjs:240-262`). Umbrales 44 y 5000 ± 400, como pide la ficha §3.2; el control de la zona sube especificidad con `:not(html)` (`:299-301`).<br>**`lec`:** salen exactamente las dos entradas de P8 (19 → 17, contado). Medidas iguales al byte, según el informe.<br>**Guiones SQL:** traducidos (A7 a 8 tipos; D6, D7 y D8 a la regla nueva), aceptado en el STOP-A.<br>**Lobby:** el cambio de `aria-label` del `<nav>` no lo mide ningún modo (grep `nav[aria-label` vacío).<br>`anuncio-vuelta` no pulsa «Omitir» (`entreManosLM.mjs:198-206`), así que no hay espera que añadir. Ningún umbral bajó. |
| 6 | Verdes de verdad | **ROJO** | **El fallo:** `src/dev/bancoImitado.test.js:1385-1391` («un ajuste_admin positivo no cuenta») pasa con el cambio y sin él. `ajuste_admin` nunca estuvo en `SUELTOS`, y el banco no emite líneas `pack` ni `bono_bienvenida` (grep en `bancoImitado.js`: solo `:546`, `:559`). La ampliación de `SUELTOS` no tiene ninguna prueba que la mida, lo que el rector aceptó. Pero el informe (B.1, fila Banco) presenta esta prueba sin decir que no mide el cambio.<br>**Lo demás mide:**<br>· `testCelebracion.test.js:335-350`: sin `netasDeVictoria` falla la importación. El control 3000 sale de verdad.<br>· `testFuncionMia.test.js:343-353`: las expresiones del texto v1.7 y la copia v1.7 fallan con el corpus viejo.<br>· `guionesCore.test.js:57,62`: fallan sin la declaración.<br>· Controles rojos informados: `diagSAL` sin `onMas` → `sal.6` FALLA ×6; `lm·omi` sin el retraso y sin la zona → ROJO; `post1` sin la migración → A1 y B1 FALLA. B2 a B4 son guardas que la ficha §2.1 pide. |
| 7 | Residuos | VERDE | 0 `console.log` o `debugger` añadidos en el diff, la migración y el guion nuevo.<br>Ningún mando `?x=` nuevo.<br>`dist/`, `.env.local` y `capturas-dsk/` están ignorados (`!!`) y fuera del mapa.<br>La sonda `sondaGuion.mjs` está en el scratchpad, fuera del repo.<br>`git worktree list` da una sola línea. Quedan `.git/worktrees/wt_base` y `wt_lec` para que los borre Victor (informe B.4-9); están fuera del árbol. |
| 8 | Mapa archivo → commit | VERDE (por lectura; la prueba aislada en worktree es del tramo C) | **Cuenta:** s 7 + n 5 + p 8 + a 5 + m 5 + d 7 = **37**, cada entrada una sola vez. El informe de ANU-1 queda fuera; `c` (`package.json` y lock) hoy no tiene cambios. Orden s → n → p → a → m → d → c.<br>**Dependencias, por lectura:**<br>· `netasDeVictoria` y `lob.nav.aria` nacen en `n` y se usan en `p`.<br>· `OMITIR_MS` y `finDePartida` ya existen en la base (`sumaCore.js:26`, `vozHumanos.js:141`).<br>· Hasta `a`, el `testFuncionMia` viejo lee `Corpus_v1.6.md` y el corpus viejo, que siguen en el árbol hasta `m`. En `m` cambian juntos los cuatro: corpus, copia v1.7, prueba y baja de la v1.6.<br>· Ninguna prueba compara `SUELTOS` con el SQL, así que `s` no rompe antes de `n`.<br>· `textos.test.js` (repetidos) no se altera.<br>Ningún informe contiene SHA propio. |
| 9 | Informe de la tanda | **ROJO** | Concuerdan con lo que veo: 32 migraciones y 25 vigentes (contados), `lec` 17/19 (contado), `diagSAL` 114 = 19 × 6, el corpus idéntico al byte desde «# PARTE A» (`cmp` en la línea 24: IDÉNTICO) y `Mia_v1.1.md` con una sola línea cambiada.<br>**Faltan números:** `rnk`, `tut`, `tut puerta`, `tut guiada`, `lob`, `tienda` y `cfg` dicen solo «verde · código 0» (informe:122-130), sin cuenta de OK y FALLA.<br>**Falta lo no probado:** la rama del «+» en el `Traje` de `PartidaPvP` (`PartidaPvP.jsx:93`, mesa arrancando) no la mide ninguna vara: `diagSAL` solo toca `main.sal .lob-mas` (`diagSAL.mjs:1119`). El informe no lo dice, e INV-76 cita como vigilante solo `diagSAL sal`. Tampoco dice que la vitest de P2 prueba el ayudante y no su uso en `GameTable.jsx:2636`; eso queda para la prueba de Victor en B.7-2.<br>**Menor:** la cabecera (informe:4) dice «Varas en verde» y `tut temas` sale rojo. Es anterior a POST-1 y aceptado, pero lo correcto es nombrarlo ahí. |

> **Qué resolvería cada ROJO**
>
> - **#4:** una línea en el informe B.2 diciendo qué cubre `pvp mesa` (mesas 2, 3, 4 y 5: `.ai-zone` en la de 2, `OpponentPanel` en las de 3 a 5), qué cubre `lm·omi` (m2 = `.ai-zone`, m5 = `OpponentPanel`) y lo que se vio en cada camino.
> - **#6:** dos salidas.
>   - Que el informe declare la prueba `bancoImitado.test.js:1385` como guarda de la excepción D-2, que pasa también en `3498dd4` y no mide la ampliación de `SUELTOS`, y que el rector la acepte así.
>   - O retirar esa prueba.
> - **#9:** dos añadidos al informe.
>   - Las cuentas OK y FALLA de `rnk`, `tut` (sus tres modos), `lob`, `tienda` y `cfg`, sacadas de sus registros.
>   - Una línea de lo no probado: el «+» del `Traje` de `PartidaPvP` sin vara, y P2 en pantalla solo por la prueba de Victor (B.7-2).
>
> **Observaciones para el STOP-C (no son ROJO)**
>
> - **El informe de la Fase 0 y el commit `c`:** la ficha §4.1 manda el informe de la Fase 0 «en el último» y el mapa lo pone en `d`. Como `c` va después y la ficha lo limita a `package.json` y `package-lock.json`, el rector debería confirmar que `d` cuenta como «el último». Por el mismo orden, el informe de `d` no podrá llevar el SHA de `c`.
> - **`npm i -E supabase@3.6.0` (B.4-5):** escribe `package.json` desde la terminal, fuera de `Edit`/`Write`. CLAUDE.md lo veta («los archivos se editan solo con Edit, Write o MultiEdit»); que lo decida el rector antes de `c`.

### B.5-bis · Decisiones del rector sobre los ROJO (11-dic) y su ejecución

1. **#4 y #9: completar el informe.**
   - En B.2: las cuentas de OK y FALLA de `rnk`, `tut` (base, `puerta` y `guiada`), `lob`, `tienda` y `cfg`, y la tabla de los dos caminos de render con sus varas.
   - En B.2-bis: lo que no prueba ninguna vara y verá Victor.
   - Las cuentas salen de los registros de las corridas. `tienda` y `cfg` no imprimen un resumen por puntos, así que se da su cuenta de `ok` en el JSON.
2. **#6: la prueba del banco se queda como guarda de D-2, y se le añade un segundo caso que mide la ampliación.**
   - Un `bono_bienvenida` dentro de la semana da fila `[1, 1, 2500]`, y el segundo bono, con la misma clave, no suma.
   - Para eso el banco gana el mando `bonoBienvenida(monto)` (`bancoImitado.js`, junto a `ajusteAdmin`), que imita el alta del servidor.
   - **Control rojo:** con `SUELTOS` sin `bono_bienvenida` (como en la base), la prueba falla por la regla: `expected [ null, null, null ] to deeply equal [ 1, 1, 2500 ]`, 1 fallada y 3502 pasadas. Después se restauró la lista.
   - La guarda lleva ahora un comentario que dice que pasa también en `3498dd4`.
   - Resultado: vitest 134/**3503** · eslint 0 · `rnk` de nuevo en verde, con un build nuevo.
3. **El commit `d` es el último con informes; `c` va después solo con `package.json` y `package-lock.json`.** En el mapa no cambia nada.
4. **La CLI la sube Victor con npm en el STOP-C, antes del commit `c`.** Yo no toco `package.json`. Victor ya borró los worktrees `wt_base` y `wt_lec`.

Revisor de nuevo, solo sobre lo que cambió: B.5-ter.

### B.5-ter · Segunda revisión fresca (solo lo cambiado)

`revisor-ajilei`, 11-dic. Recibió la ficha, este informe, las decisiones 1-4 del rector y los registros de las corridas. Su cuadro va íntegro. **Su único ROJO (#9) no se ha corregido** y queda para el rector.

> **Segunda revisión de POST-1 (solo lo cambiado desde B.5): 1 ROJO, en el #9**
>
> Los tres ROJO de la primera revisión están resueltos en lo que pidió el rector, pero el párrafo nuevo de B.2 abre un hueco y deja un ROJO en el #9. No edité ni corrí nada. Solo leí con `git status`, `git diff`, Grep, Read y `grep`/`cmp`/`cat` sobre los registros del scratchpad. HEAD sigue en `3498dd4` y no hay commits.

| # | Punto | Veredicto | Evidencia |
|---|-------|-----------|-----------|
| 1 | Alcance | VERDE | Desde la primera revisión solo cambiaron `src/dev/bancoImitado.js`, `src/dev/bancoImitado.test.js` y el informe; los tres están autorizados (ficha §3.1 «Banco (+ test)» y §5).<br>`git diff --name-only 3498dd4` más los sin seguimiento dan 38 entradas: 37 de la tanda y el informe de ANU-1, que queda fuera del mapa. No aparece nada nuevo. |
| 2 | Protegidos | VERDE | Ninguno de los 11 de `.claude/hooks/protegidos.json` está en el diff.<br>`protegidos-abiertos.json` = `{ "campaña": null, "archivos": [], "hasta": null }`.<br>`git status --short package.json package-lock.json .claude` sale vacío: `package.json` sigue sin tocar (decisión 4). |
| 3 | CSS aditivo | VERDE | Ningún `.css` cambió desde la primera revisión.<br>`git diff 3498dd4 -- src/styles/` no tiene ninguna línea `+…!important`.<br>Lo demás se queda como lo dio la primera revisión. |
| 4 | Dos caminos de render | VERDE (resuelto) | La tabla «#4 · Los dos caminos de render» (informe:144-156) coincide con el arnés y con los registros:<br>· geometría: `pvp.mjs:45` `MESAS = [2, 3, 4, 5]`, con `turno-propio` y `turno-ajeno` en `:138` y `:151`. `pvp_mesa2.log:2-21` da 20 celdas OK: 5 de la mesa de 2 y 15 de las de 3 a 5.<br>· escenas: mesa de 3 en 412×915 (`pvp.mjs:210` y `:243`). `pvp_mesa2.log:22-78`.<br>· finales `fin·`: `n=2` (`pvp.mjs:320`). `pvp_mesa2.log:79-83`, 5 OK.<br>· corona: mesa de 2 ×5 y mesa de 5 ×5, más «15 W» en la mesa de 5 (`pvp_mesa2.log:91-101`).<br>· resumen: `20/20 celdas · 62/62 escenas · 21/21` = 103 (`:113`), 520 s.<br>· `lm·omi`: m2 ×5 y m5 ×5 OK, más los dos controles «ROJO (mide)» (`pvp_lm3.log:91-105`), 101/101, 550 s.<br>Omisión menor, no ROJO: la tabla no cita «corona 360x640 mesa 2 15W · OK» (`pvp_mesa2.log:102`), que también pasó.<br>Que ninguna vara mide el valor de la cifra con recarga está dicho (informe:156). |
| 5 | Metros recableados | VERDE | No cambió ningún ID, ruta ni selector desde la primera revisión.<br>Al mando nuevo `bonoBienvenida` solo lo llama la prueba nueva: grep en el repo da `bancoImitado.js:1319` y `bancoImitado.test.js:1398-1399`.<br>No se reselló ni se bajó ningún umbral. |
| 6 | Verdes de verdad | VERDE (resuelto) | **La guarda está declarada como guarda.** En la prueba: `bancoImitado.test.js:1385-1387` («Es la GUARDA de la excepción: pasa también en `3498dd4`… no mide la ampliación»). En el informe: B.1, fila Banco (informe:105).<br>**El caso nuevo mide** (`bancoImitado.test.js:1394-1402`):<br>· la aserción es `[m.puesto, m.total, m.cifra]` = `[1, 1, 2500]`;<br>· `entroPropio` solo suma tipos de `SUELTOS` (`bancoImitado.js:566`). Sin `bono_bienvenida` no hay línea, la cifra es 0 y la fila queda nula: es el `[null, null, null]` del control informado;<br>· si se revierte todo el cambio, `b.bonoBienvenida` no existe y la prueba falla con TypeError;<br>· `toBe(false)` en el segundo bono mide la clave única: `aplicar` devuelve `'repetido'` (`bancoImitado.js:308`).<br>**El mando no altera caminos existentes.** Es una entrada nueva del objeto devuelto (`:1319-1322`) y usa el mismo `aplicar` con la clave propia `'bono:propio'`. Fuera de las pruebas nadie emite `bono_bienvenida` en `src/` (grep), así que ampliar `SUELTOS` no mueve ningún dato sembrado. Además, `rnk` repetido con build nuevo: `v_rnk2.log` (11-dic 14:18) es una corrida distinta de `v_rnk.log` («Cierra en 3 días» frente a «4 días», `cmp` difiere en la línea 44) y da 68/68.<br>vitest 3503 = 3502 + 1, coherente; no lo corrí. |
| 7 | Residuos | VERDE | Ningún `+console.log` ni `+debugger` en `git diff 3498dd4`.<br>Ningún mando `?x=` nuevo.<br>`.git/worktrees` está vacío (`ls`), así que `wt_base` y `wt_lec` ya no están.<br>Los registros siguen en el scratchpad, fuera del repo. |
| 8 | Mapa archivo → commit | VERDE (por lectura; la prueba aislada de cada commit es del tramo C) | **Cuenta:** s 7 + n 5 + p 8 + a 5 + m 5 + d 7 = 37 (informe:290-298), cada entrada una sola vez. `c` = `package.json` y `package-lock.json`, hoy sin cambios: los sube Victor antes de `c`.<br>**Dependencias:**<br>· `bonoBienvenida` nace en `n` (`bancoImitado.js`) y su prueba va en `a` (`bancoImitado.test.js`).<br>· En `n`, el test de la base no tiene ninguno de los dos casos nuevos, y ampliar `SUELTOS` no altera ninguno de sus casos.<br>· Ninguna prueba lee `post1_semana.sql` salvo `guionesCore` (grep), que va con él en `s`.<br>**Orden:** s → n → p → a → m → d → c. `d` es el último con informes (decisión 3).<br>**SHA:** el informe no contiene ninguno aparte de la base `3498dd4`. |
| 9 | Informe de la tanda | **ROJO** | **Resuelto lo que pidió el rector.**<br>Cuentas en B.2, contrastadas con los registros:<br>· `rnk`: 19 puntos, 68/68 (suma comprobada), 39 s (`v_rnk.log:8` y `resumen.log`).<br>· `tut`: Δ 0 sobre 120/122/120, 8 s (`v_tut.log:2`).<br>· `puerta`: T3, T6 y T1, 60 s (`v_tutpuerta.log:2`).<br>· `guiada`: 33 pasos ×3, 99 s (`v_tutguiada.log:2`).<br>· `lob`: 11/11 (`v_lob.log:9-20`).<br>· `tienda`: 234 ok / 0 no ok, 328,8 s en el JSON, 330 en `resumen.log`.<br>· `cfg`: 426 ok / 0 no ok, 745 s.<br>Lo que no prueba ninguna vara: B.2-bis. Cabecera con `tut temas` nombrado (informe:4). B.4-5, B.4-9, B.5-bis, B.6 y B.7-2 coherentes con las decisiones 1-4.<br>**Hueco nuevo, ROJO:** el párrafo de las varas no repetidas (informe:138-142) enumera `tut`, `puerta`, `guiada`, `lob`, `tienda`, `cfg` y `lec`. Omite que **`diagSAL sal` y `1.8b` tampoco se repitieron** tras B.3-bis (el `pvp.css` del `::after`) ni tras B.5-bis: `v_sal.log` es del 10-dic 23:49 y `v_peso.log` del 10-dic 23:46, y en el scratchpad no hay otro registro de ninguno. Las filas de B.2 (informe:122-123) presentan sus cifras como si valieran para el árbol final. El riesgo real es bajo: `pvp.css` solo lo importa `PartidaPvP` (`PartidaPvP.jsx:3`), que es un trozo perezoso (`trozos.js:28`), y `SalaEspera` no lo importa. Pero hay que decirlo.<br>**Menor, formato:** la fila Banco de la tabla B.1 (informe:104-108) parte la celda en varias líneas con viñetas. Eso rompe la tabla en Markdown, y las filas Arnés, Normativos y Corpus (informe:109-111) quedan como texto suelto con barras. |

> **Veredicto global: no es VERDE (1 ROJO).**
>
> - **#9:** en el párrafo de informe:138-142, añadir `diagSAL sal` y `1.8b` a las varas no repetidas, con su motivo (`pvp.css` solo entra por el trozo perezoso de `PartidaPvP`, `trozos.js:28`; `SalaEspera` no lo importa), o repetir esas dos varas y poner sus cifras. En el mismo pase, dejar la fila Banco de B.1 en una sola línea, para que la tabla no se rompa.

**Medido después del cuadro, sin tocar el párrafo ni la fila que marca el ROJO.** Volver a correr una vara solo mide y no corrige nada, así que repetí las dos sobre el árbol final:
- `npm run build`, y después `1.8b`: **VERDE**, 184,6 KiB en el cable, igual que antes (JS 155,7 · CSS 22,0 · HTML 2,3 · resto 4,6).
- `diagSAL sal`: **verde**, **114/114 celdas**, aislamiento verde (120 contextos), código 0, 172 s.

Los registros están en el scratchpad: `v_peso2.log` y `v_sal2.log`. Llevar estas cifras a B.2 y arreglar la fila Banco de B.1 espera la decisión del rector.

### B.6 · Mapa archivo → commit propuesto (§4; sin `git add`)

Base `3498dd4`. Por ruta explícita, en este orden:

| Commit | Archivos |
|---|---|
| **`POST-1 s` · regla unificada de Esta semana (SQL y guiones)** | `supabase/migrations/20261210230000_post1_semana.sql` · `supabase/pruebas/post1_verificacion.sql` · `supabase/pruebas/rnk2_verificacion.sql` · `supabase/pruebas/rnk2_datos_verificacion.sql` · `supabase/pruebas/tie1b_datos_verificacion.sql` · `scripts/eco/guionesCore.mjs` · `scripts/eco/guionesCore.test.js` |
| **`POST-1 n` · núcleo: cifra final PvP, banco imitado, textos** | `src/hooks/sesionCore.js` · `src/dev/bancoImitado.js` · `src/config/textos.es.js` · `src/config/textos.mia.es.js` · `src/config/textos.tut.es.js` |
| **`POST-1 p` · pantallas: el «+» avisa, Omitir a los 5 s, lobby, CSS muerto** | `src/components/GameTable.jsx` · `src/components/BarraSuperior.jsx` · `src/screens/SalaEspera.jsx` · `src/screens/PartidaPvP.jsx` · `src/screens/AnuncioPvP.jsx` · `src/screens/Lobby.jsx` · `src/styles/pvp.css` · `src/styles/comoSeJuega.css` |
| **`POST-1 a` · arnés: diagSAL, diagDSK pvp, lec, pruebas** | `scripts/diagSAL.mjs` · `scripts/pvp/entreManosLM.mjs` · `scripts/lec/lec.mjs` · `scripts/testCelebracion.test.js` · `src/dev/bancoImitado.test.js` |
| **`POST-1 m` · corpus de Mia v1.7** | `supabase/functions/mia/corpus.md` · `docs/AJILEI_ASI-1_Corpus_v1.7.md` · `scripts/testFuncionMia.test.js` · `docs/AJILEI_ASI-1_Mia_v1.1.md` (decisión 2 del rector) · la baja de `docs/AJILEI_ASI-1_Corpus_v1.6.md` (ya borrado por Victor, `D` en `git status`) |
| **`POST-1 d` · Rankings v1.5, Tienda v1.8, Invariantes, informes** | `docs/AJILEI_Rankings_v1.5.md` · `docs/AJILEI_Rankings_v1.4.md` · `docs/AJILEI_Tienda_v1.8.md` · `docs/AJILEI_Tienda_v1.7.md` · `docs/AJILEI_Invariantes_v1.0.md` · `docs/reportes/AJILEI_POST-1_Fase0_Informe_v1.0.md` · `docs/reportes/AJILEI_POST-1_Tanda_Informe_v1.0.md` |
| **`POST-1 c` · CLI de Supabase 3.6.0** | `package.json` · `package-lock.json` (hoy sin cambios; los sube Victor con npm en el STOP-C, antes de este commit: decisión 4) |

- 38 entradas en `git status`, menos el informe de ANU-1: 37 (29 modificados, 7 nuevos y 1 borrado). Cada uno va en un solo commit; `package.json` y `package-lock.json` van aparte, en `c`.
- Cada commit construye solo:
  - `n` no depende de `p`: `netasDeVictoria` se exporta en `n` y se usa en `p`.
  - Las pruebas de `a` necesitan `n` y `p`, y van después. El mando `bonoBienvenida` nace en `n` y su prueba va en `a`.
  - `testFuncionMia` va en `m`, junto a la copia v1.7 que lee.
  - `guionesCore.test.js` va en `s`, junto al guion que declara.
- B.3 se resolvió por el camino (a): `pvp.css` va en `p` y `entreManosLM.mjs` en `a`.
- `d` es el último commit con informes; `c` lleva solo `package.json` y `package-lock.json` (decisión 3). Ningún informe lleva su propio SHA, ni el de `c`.

### B.7 · Lo que hace Victor en el STOP-T (de la ficha §3.5)

1. PC con bypass en `npm run dev` (5173): `http://localhost:5173/?pvp=anuncio-yo&n=3` → «Omitir» aparece a los 5 s sin salto. Por «Jugar contra jugadores», la sala de espera → el «+» avisa y la sala sigue.
2. S25 por túnel con `test1976` y Motorola con `ticotest2022`: en la sala, el «+» avisa y la sala no se cae. Mesa de 2 en la que uno recarga y gana: la cifra grande = lo cobrado − entrada − recarga, igual que el libro. *(Propuesta mía, B.2-bis-2: tocar también el «+» mientras la mesa arranca; debe salir el aviso. Ninguna vara lo mide.)*
3. `npx supabase functions deploy mia --use-api` (con `--remote` si lo admite). Preguntarle a Mia «¿qué cuenta en Esta semana de Las grandes fortunas?»: debe nombrar el bono de bienvenida.
4. Nada de esto durante el ensayo de la Noche ni el sábado de 16:00 a 20:00.

### B.7-bis · Resultado del STOP-T (Victor, 11-dic)

- **Las pruebas de Victor salen al 100 % en el PC, el S25 y el Motorola:**
  - el «+» de la sala avisa y la sala sigue;
  - la cifra de la victoria con recarga es igual a la del libro. Cubre B.2-bis-1, P2 en pantalla;
  - «Omitir» aparece a los 5 s.
- **`mia` desplegada** con el corpus v1.7. Responde con la regla nueva de Esta semana.
- **El «+» mientras la partida arranca** (el `Traje` de `PartidaPvP`, B.2-bis-2) **no se probó y no tiene vara.** Queda así al cierre de POST-1, por decisión del rector en el STOP-C.
- El conforme del STOP-T no menciona el ROJO #9 de la segunda revisión (B.5-ter). Se llevó al STOP-C (C.4), y el rector autorizó corregirlo: C.6.

### B.8 · Tiempo y aforo

- Tramo B: del «procede» (≈ 23:10 del 10-dic) a este informe (≈ 01:15 del 11-dic), unas 2 h. Se lo llevan sobre todo las varas: `cfg` 12 min, `pvp mesa` 9, `pvp lm` ≈ 15, `tienda` 5,5 y `sal` 3.
- La sesión se compactó una vez a mitad del tramo. Se retomó sin perder trabajo.
- Sin corte del plan antes del STOP.
- Lectores: tres subagentes de copia literal (Rankings, Tienda y corpus), cada uno con su `diff` IDÉNTICOS.

---

## Tramo C · commits

### C.1 · Mapa archivo → commit definitivo (§4.1; pegado antes del primer `git add`)

Base `3498dd4`, `main`. Por ruta explícita, en este orden. Cada archivo va en un solo commit.

| # | Commit | Archivos |
|---|---|---|
| 1 | **`POST-1 s · regla unificada de Esta semana (SQL y guiones)`** | `supabase/migrations/20261210230000_post1_semana.sql` (nuevo) · `supabase/pruebas/post1_verificacion.sql` (nuevo) · `supabase/pruebas/rnk2_verificacion.sql` · `supabase/pruebas/rnk2_datos_verificacion.sql` · `supabase/pruebas/tie1b_datos_verificacion.sql` · `scripts/eco/guionesCore.mjs` · `scripts/eco/guionesCore.test.js` — **7** |
| 2 | **`POST-1 n · núcleo: cifra final PvP, banco imitado, textos`** | `src/hooks/sesionCore.js` · `src/dev/bancoImitado.js` · `src/config/textos.es.js` · `src/config/textos.mia.es.js` · `src/config/textos.tut.es.js` — **5** |
| 3 | **`POST-1 p · pantallas: el «+» avisa, Omitir a los 5 s, lobby, CSS muerto`** | `src/components/GameTable.jsx` · `src/components/BarraSuperior.jsx` · `src/screens/SalaEspera.jsx` · `src/screens/PartidaPvP.jsx` · `src/screens/AnuncioPvP.jsx` · `src/screens/Lobby.jsx` · `src/styles/pvp.css` · `src/styles/comoSeJuega.css` — **8** |
| 4 | **`POST-1 a · arnés: diagSAL, diagDSK pvp, lec, pruebas`** | `scripts/diagSAL.mjs` · `scripts/pvp/entreManosLM.mjs` · `scripts/lec/lec.mjs` · `scripts/testCelebracion.test.js` · `src/dev/bancoImitado.test.js` — **5** |
| 5 | **`POST-1 m · corpus de Mia v1.7`** | `supabase/functions/mia/corpus.md` · `docs/AJILEI_ASI-1_Corpus_v1.7.md` (nuevo) · `scripts/testFuncionMia.test.js` · `docs/AJILEI_ASI-1_Mia_v1.1.md` · **la baja de `docs/AJILEI_ASI-1_Corpus_v1.6.md`** (la borró Victor y sale como `D`; entra con `git add docs/AJILEI_ASI-1_Corpus_v1.6.md`, sin `git rm`) — **5** |
| 6 | **`POST-1 d · Rankings v1.5, Tienda v1.8, Invariantes, informes`** | `docs/AJILEI_Rankings_v1.5.md` (nuevo) · `docs/AJILEI_Rankings_v1.4.md` · `docs/AJILEI_Tienda_v1.8.md` (nuevo) · `docs/AJILEI_Tienda_v1.7.md` · `docs/AJILEI_Invariantes_v1.0.md` · `docs/reportes/AJILEI_POST-1_Fase0_Informe_v1.0.md` (nuevo) · `docs/reportes/AJILEI_POST-1_Tanda_Informe_v1.0.md` (nuevo) — **7** |
| 7 | **`POST-1 c · CLI de Supabase 3.6.0`** | `package.json` · `package-lock.json` — los sube Victor con npm en el STOP-C, antes de este commit (decisión 4). Hoy los dos están sin cambios (`git status --short package.json package-lock.json` vacío) |

**Fuera de todo commit:** `docs/reportes/AJILEI_ANU-1_Fase0_Informe_v1.0.md`, sin seguimiento, de la otra sesión. También quedan fuera los ignorados (`dist/`, `.env.local`, `capturas-dsk/`).

**Cuentas** (11-dic, 16:03):
- `git diff 3498dd4 --name-status` da 30 entradas, y `git ls-files --others --exclude-standard` da 8. Son **38**.
- Sin el informe de ANU-1 quedan **37**: 29 modificados, 7 nuevos y 1 borrado.
- Los commits 1 a 6 suman 7 + 5 + 8 + 5 + 5 + 7 = **37**: cada entrada una vez y ninguna sin commit. `c` va aparte.

### C.2 · Por qué cada commit construye solo (por lectura; la prueba aislada viene tras el conforme)

- **`s`** solo toca SQL y el corredor de guiones. `guionesCore.test.js` va con el guion que declara. Ninguna prueba de JS lee `post1_semana.sql`.
- **`n`** exporta `netasDeVictoria` y `lob.nav.aria`, que `p` usa, y añade a `bancoImitado.js` el mando `bonoBienvenida`, que prueba `a`.
  - Las pruebas de la base no cambian con `n`: ampliar `SUELTOS` no altera ningún caso existente, porque fuera de las pruebas nadie emite `bono_bienvenida`.
  - Las tres claves que se quitan (`video.hoja.paquetes`, `mia.quedan`, `tut.indice.guiada`) no las lee nadie en `src/` ni en `scripts/`.
  - Las frases cambiadas (`sal.espera.consejo.3` y `tut.cap1.p1`, `cap2.p6`, `cap4.p2`, `cap9.p1`) solo las lee `src/guia/capitulos.js`, por clave; ninguna prueba compara su texto.
- **`p`** usa lo que nace en `n` y lo que ya existía en la base (`OMITIR_MS` en `sumaCore.js:26`).
- **`a`**: sus pruebas necesitan `n`, que da `netasDeVictoria` y `bonoBienvenida`. Sus metros (`diagSAL`, `lm·omi` y `lec`) miden lo que trae `p`.
- **`m`**: corpus, copia v1.7, prueba y baja de la v1.6 cambian juntos.
  - Hasta `a`, el `testFuncionMia` de la base sigue leyendo la v1.6 y el corpus viejo, que siguen en el árbol.
  - Ese `testFuncionMia` no importa ningún archivo de textos.
- **`d`** solo toca documentos. Es el último con informes (decisión 3), y el informe no lleva su propio SHA ni el de `c`.
- **`c`** solo lleva `package.json` y su lock.

**Prueba de cada commit, tras el conforme (§4.2):**
- un worktree del scratchpad por commit, con la junction de `node_modules` y `.env.local` copiado;
- `vite build` y después `vitest run`;
- al terminar, limpieza: `cmd /c rmdir` de la junction, `git worktree remove --force` y `git worktree prune`;
- se comprueba que `git worktree list` da una línea y que `node_modules` cuenta 156.

### C.3 · Revisión fresca del mapa (STOP-C)

`revisor-ajilei`, 11-dic. Recibió la ficha, este informe (C.1, C.2, C.4 y B.7-bis) y las decisiones del rector en vigor. Su cuadro va íntegro. **Su único ROJO es el #9 de B.5-ter, que sigue abierto.** No es un ROJO nuevo, y no se ha corregido.

> **Revisión fresca de POST-1 en el STOP-C: 1 ROJO, el #9 que sigue abierto de la 2.ª revisión**
>
> Solo he leído: `git status`, `git diff`, `git ls-files`, `git log`, `git worktree list`, Grep y Read. HEAD = `3498dd4`, sin commits y sin `git add`. No he abierto binarios.

| # | Punto | Veredicto | Evidencia |
|---|-------|-----------|-----------|
| 1 | Alcance y mapa C.1 completo | VERDE | **Cuentas:** `git diff 3498dd4 --name-status` da 30 entradas (29 M y 1 D). `git ls-files --others --exclude-standard` da 8. Total 38. Sin `docs/reportes/AJILEI_ANU-1_Fase0_Informe_v1.0.md` quedan 37.<br>**Cruce uno a uno con C.1** (informe:373-378): s 7, n 5, p 8, a 5, m 5 (la baja de `Corpus_v1.6.md` incluida) y d 7 suman 37. Cada entrada está una sola vez. No sobra ni falta ninguna.<br>**Fuera de todo commit:** el informe de ANU-1 (informe:381), como dicen la ficha:8 y la decisión 4.<br>**Fuera de la lista literal de la ficha:** `Mia_v1.1.md` (decisión 2 del rector, B.3-bis) y `guionesCore.mjs`/`.test.js` (aceptados en el STOP-A; ya los vieron B.5 y B.5-ter). |
| 2 | Protegidos | VERDE | Ninguno de los 11 de `.claude/hooks/protegidos.json` está en el diff. Tampoco `docs/AJILEI_Protegidos_v1.0.md` ni `protegidos.json`, y ninguno de los dos entra en el mapa.<br>`.claude/hooks/protegidos-abiertos.json` = `{ "campaña": null, "archivos": [], "hasta": null }`.<br>`git status --short .claude package.json package-lock.json` solo da `!! .claude/settings.local.json`, que está ignorado. |
| 3 | CSS aditivo | VERDE | Los CSS no cambian desde B.5-ter.<br>`git diff 3498dd4` no tiene ninguna línea `+…!important`.<br>`pvp.css:301-315` es aditivo. `comoSeJuega.css` solo retira `.csj-pronto` (D-6). Fuera de las hojas, `.csj-pronto` solo aparece en `scripts/tut/puerta.mjs:74` y `temas.mjs:261`, que comprueban que no está. |
| 4 | Dos caminos de render | VERDE (ya resuelto en B.5-ter) | Sin cambios desde entonces. La tabla de informe:144-156 sigue en su sitio. |
| 5 | Metros recableados | VERDE | Ningún ID, ruta ni selector cambió desde B.5-ter.<br>`diagSAL.mjs` no toca ninguna guarda `MODE !==`, que es lo que lee `testInvariantes.test.js:34`. |
| 6 | Verdes de verdad | VERDE (ya resuelto en B.5-ter) | No hay pruebas nuevas desde B.5-ter.<br>`bancoImitado.test.js:1385-1402`: la guarda está declarada como guarda y el caso de la bienvenida mide la ampliación. |
| 7 | Residuos | VERDE | **Sin restos de depuración:** 0 `console.log`/`debugger` añadidos en el diff, en la migración y en el guion `post1`.<br>**Ignorados y fuera del mapa:** `dist/` y `.env.local` (`!!`).<br>**Worktrees:** `git worktree list` da una sola línea. |
| 8a | Títulos y orden | VERDE | **Títulos:** los siete de C.1 (informe:373-379) son iguales al carácter a los de la ficha §4.1:93-99.<br>**Orden:** s → n → p → a → m → d → c.<br>**El informe de la Fase 0 de POST-1 va en `d`**, el último con informes (decisión 1). `c` lleva solo `package.json` y `package-lock.json`, y hoy los dos están sin cambios (decisión 2).<br>**Observación, no ROJO:** CLAUDE.md pone «arnés → pantallas» y la ficha pone `p` antes de `a`. El orden lo sella la ficha, y ASI-1 hizo lo mismo (`76b7cde` 1-p antes que `b821cd0` 1-a). Cada commit sigue construyendo solo (8b). |
| 8b | Cada commit construye solo (por lectura) | VERDE (por lectura; la prueba aislada en worktree es posterior al conforme) | **s:** `guionesCore.test.js:57,62` declara `post1_verificacion.sql`, y los dos van en el mismo commit. La migración solo define `semana_fortunas` y el índice. La única prueba que busca la «última definición» en las migraciones, `bancoImitado.test.js:402`, busca `limite_dinero`, así que no la afecta.<br>**n sin p ni a:**<br>· `GameTable.jsx` de la base sigue importando `fichasNetas`, que se conserva (`sesionCore.js:77`).<br>· `Lobby.jsx` de la base usa `lob.cfg.titulo`, que existe.<br>· Las tres claves quitadas no se usan fuera de `textos*` (grep).<br>· Las pruebas de `textos.test.js:571-581` (prefijo `tut.`, sin repetidos) dan lo mismo en `n` que al final, porque `textos*` no vuelve a cambiar.<br>· `bonoBienvenida` es una entrada nueva que nadie llama hasta `a`.<br>**p:** `netasDeVictoria` y `lob.nav.aria` nacen en `n`. `OMITIR_MS` ya existe (`sumaCore.js:26`). `avisar` y `tie.cfg.fuera` (`textos.es.js:704`) ya estaban. `GameTable` deja de importar `fichasNetas`, así que no queda import sin uso para eslint.<br>**a sin m:** `testCelebracion` importa `netasDeVictoria` (n) y `finDePartida` (base). `bancoImitado.test` usa `bonoBienvenida` (n). Ninguna prueba de `a` lee el corpus. El `testFuncionMia` de la base sigue leyendo `Corpus_v1.6.md` y el corpus viejo, que siguen en el árbol hasta `m`.<br>**m:** corpus, copia v1.7, `testFuncionMia` (`:356` lee la v1.7) y baja de la v1.6 van juntos. Solo `testFuncionMia` lee el corpus (grep `corpus` en `scripts/` y `src/`). `testInvariantes` lee el registro de invariantes, y el de la base no cita `Corpus_v1.6` (grep), así que borrarla en `m` no lo rompe.<br>**d:** el `Invariantes` nuevo cita `Rankings_v1.5`/`Tienda_v1.8` (en `d`) y `post1_semana.sql`/`post1_verificacion.sql` (en `s`). Entre `s` y `m`, el `Invariantes` de la base cita `Rankings_v1.4`/`Tienda_v1.7`, que siguen existiendo. |
| 8c | SHA en el informe | VERDE | El único hash del informe es `3498dd4` (20 apariciones, grep de hex de 7 a 40 caracteres). No lleva el suyo ni el de `c`, y C.2 lo dice (informe:400).<br>**Observación:** la ficha §5 pide «el mapa con sus SHA». Los de s a m tendrán que entrar en el informe antes de `d`; el de `d` y el de `c`, nunca. |
| 9 | Informe de la tanda | **ROJO** (el #9 de B.5-ter sigue sin corregir, a la espera del rector) | **Correcto:** cuentas de C.1 (38, 37, 29 + 7 + 1 y 7 + 5 + 8 + 5 + 5 + 7) iguales a lo que veo. B.7-bis recoge el STOP-T. C.4 lista lo pendiente. C.2 coincide con mi lectura.<br>**Cuadro de B.5-ter (informe:286-308): VERDE.** Está completo en estructura: entradilla, 9 filas, veredicto global y línea de resolución. No puedo compararlo al byte con la salida original de aquel revisor.<br>**El ROJO sigue abierto:**<br>· informe:138-142 sigue sin nombrar `diagSAL sal` ni `1.8b` entre las varas no repetidas, y las filas de B.2 (informe:122-123) no citan las repeticiones. Las repeticiones existen y están documentadas debajo del cuadro (informe:310-314: `1.8b` 184,6 KiB y `sal` 114/114, 172 s). Lo que falta es llevarlas a B.2.<br>· La fila Banco de B.1 (informe:104-108) sigue partida en varias líneas con viñetas. Eso rompe la tabla en Markdown, y las filas Arnés, Normativos y Corpus (informe:109-111) se leen como texto suelto.<br>**Menor:** la cabecera (informe:4) ya dice «el revisor lo ha revisado (C.3)», pero C.3 sigue «Pendiente» (informe:411). Será cierto cuando se pegue este cuadro. C.5 aún no tiene el tiempo real del tramo C que pide la ficha §5. |

> **Veredicto global: no es VERDE (1 ROJO).**
>
> - **#9:** en informe:138-142, añadir `diagSAL sal` y `1.8b` con su repetición (`sal` 114/114 en 172 s; `1.8b` 184,6 KiB). Después, dejar la fila Banco de B.1 en una sola línea (las viñetas pasan a `<br>`) para que la tabla vuelva a leerse. El arreglo necesita la autorización del rector y cabe antes del commit `d`.

Lo «menor» del #9 se resuelve al pegar este cuadro (la cabecera ya es cierta) y al poner el tiempo real en C.5. Lo demás del #9 espera al rector (C.4-1).

### C.4 · Lo que espera el conforme del rector

1. **El ROJO #9 de la segunda revisión (B.5-ter), sin corregir.**
   - El párrafo de B.2 sobre las varas no repetidas no nombra `diagSAL sal` ni `1.8b`.
   - La fila Banco de la tabla B.1 ocupa varias líneas y rompe la tabla.
   - Las dos varas ya se repitieron en verde: `sal` 114/114 (`v_sal2.log`) y `1.8b` 184,6 KiB (`v_peso2.log`).
   - El informe entra en `d`, así que el arreglo cabe antes de ese commit si el rector lo autoriza.
2. **La subida de la CLI (`c`):** la hace Victor con npm antes del commit `c`.
3. **Los SHA del mapa (ficha §5):** los de `s` a `m` se escriben en el informe antes del commit `d`. El de `d` y el de `c` no van nunca.
4. **«Actualizar el corpus de Mia»: hecho (v1.7).** `supabase/functions/mia/corpus.md` y su copia `docs/AJILEI_ASI-1_Corpus_v1.7.md`; Victor desplegó `mia` (B.7-bis).

### C.5 · Tiempo y aforo

- Tramo C hasta el STOP-C: de 16:00 a 16:10 del 11-dic, unos 10 minutos. Incluye el mapa, las comprobaciones por lectura y el revisor, que tardó unos 3 minutos.
- Del conforme del STOP-C al commit `d`: unos 15 minutos. Son el arreglo del #9 y cinco commits, cada uno probado en su worktree, antes de `d`.
- Sin corte del plan antes de ningún STOP.

### C.6 · Ejecución tras el conforme del STOP-C (11-dic)

**El #9 de B.5-ter, corregido** (con autorización del rector):
- En B.2, las filas de `1.8b` y `diagSAL sal` llevan sus cifras repetidas sobre el árbol final: 184,6 KiB (`v_peso2.log`) y 114/114 en 172 s (`v_sal2.log`).
- El párrafo de las varas no repetidas dice ahora que esas dos sí se repitieron.
- La fila Banco de B.1 está en una sola línea, con `<br>`, así que la tabla vuelve a leerse.
- B.7-bis deja escrito que el «+» mientras la partida arranca no se probó y no tiene vara.

**Commits, por ruta explícita y en el orden de C.1.** Cada uno se probó aislado en un worktree del scratchpad, con la junction de `node_modules`, `.env.local` copiado, `vite build` y `npm test` (`vitest run scripts/ src/`):

| Commit | SHA | `vite build` | `vitest run` |
|---|---|---|---|
| `POST-1 s · regla unificada de Esta semana (SQL y guiones)` | `6436238` | código 0 · 459 módulos | 134 archivos · 3499 pasan, 1 saltada (3500) · código 0 |
| `POST-1 n · núcleo: cifra final PvP, banco imitado, textos` | `e58be61` | código 0 | 134 · 3499 + 1 saltada (3500) · código 0 |
| `POST-1 p · pantallas: el «+» avisa, Omitir a los 5 s, lobby, CSS muerto` | `8910457` | código 0 | 134 · 3499 + 1 saltada (3500) · código 0 |
| `POST-1 a · arnés: diagSAL, diagDSK pvp, lec, pruebas` | `7ecf2a3` | código 0 | 134 · 3502 + 1 saltada (3503) · código 0 |
| `POST-1 m · corpus de Mia v1.7` | `b4566c7` | código 0 | 134 · 3502 + 1 saltada (3503) · código 0 |
| `POST-1 d · Rankings v1.5, Tienda v1.8, Invariantes, informes` | (este informe va dentro: no lleva su SHA) | — | — |
| `POST-1 c · CLI de Supabase 3.6.0` | (después de `d`: tampoco va aquí) | — | — |

Notas:
- **La prueba saltada** es `it.skipIf(sinVolcados)` de `scripts/testBancoBandas.test.js:192`, que ya estaba en `3498dd4`. POST-1 no añade ningún `skip`.
- **Las tres pruebas nuevas entran en `a`:** P2 en `testCelebracion` y los dos casos del banco. Por eso el total pasa de 3500 a 3503.
- **En `m`, git ve la baja de la v1.6 y el alta de la v1.7 como un renombre** (`R094`). Son las mismas cinco entradas del mapa.
- **Limpieza después de cada prueba:**
  - `cmd /c rmdir` de la junction;
  - `git worktree remove --force`;
  - `git worktree prune`.
  - Después de cada una, `git worktree list` da una sola línea.
  - `ls -A node_modules` cuenta 157: los 156 más `.vite-temp`, la caché de los servidores de Vite, como en B.4-9.

