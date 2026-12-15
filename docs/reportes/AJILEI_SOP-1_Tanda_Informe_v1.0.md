# AJILEI · SOP-1 · El ticket desde Mia · Informe de la tanda v1.0

**Ficha:** `AJILEI_SOP-1_Tanda_v1.0.md` · **Base:** `main` = `2a717bc`, con la lámina sellada sin commit.
**Estado:** STOP-C, 14-dic-2026. «STOP-S conforme», «STOP-T conforme» y mapa archivo → commit autorizado por Victor (§3.4). El servidor y el corpus v1.10 están desplegados. Seis commits en `main` local; el push es de Victor.

---

## 1 · Tramo S · servidor (STOP-S, 14-dic-2026)

### 1.1 El árbol al empezar

```
 M src/components/Mia.jsx
 M src/config/textos.mia.es.js
 M src/lib/miaCanal.js
 M src/styles/mia.css
?? docs/reportes/AJILEI_SOP-1_Fase0_Informe_v1.0.md
?? docs/reportes/AJILEI_SOP-1_Lamina_Informe_v1.0.md
```

Nada más: se siguió.

### 1.2 Qué se hizo

| Pieza | Archivo |
|---|---|
| Migración: `tickets_soporte`, `soporte_ofrecer`, `soporte_guardar`, `soporte_aviso` | `supabase/migrations/20261214153000_sop1_tickets.sql` |
| Guion de Victor (10 filas, no escribe) | `supabase/pruebas/sop1_verificacion.sql` |
| Guion de datos (11 filas, solo `npm run guiones`) | `supabase/pruebas/sop1_datos_verificacion.sql` |
| Consulta «SOP · 01 · Tickets» | `supabase/consultas/sop_01_tickets.sql` |
| «MED · 13» vigila los tres `soporte_*`; README de la carpeta | `supabase/consultas/` |
| Las dos listas del corredor y sus pruebas | `scripts/eco/guionesCore.mjs`, `consultasCore.mjs` y sus `.test.js` |
| La marca, la acción `ticket` y el aviso por Resend | `supabase/functions/mia/nucleo.js`, `index.ts` |
| Pruebas de la función | `scripts/testFuncionMia.test.js` |

`registrar_evento` no se tocó. El corpus sigue siendo la v1.9: con este primer deploy la marca no sale y el jugador no nota nada.

### 1.3 Donde la ficha y el repo no coincidían

- **Los guiones están en `supabase/pruebas/`**, no en `supabase/guiones/`, que no existe. `npm run guiones` solo lee la primera: en la otra carpeta no se habrían corrido.
- **`scripts/eco/guionesCore.test.js` también se recableó.** La ficha no lo nombra; lleva su propia lista fija de guiones.

### 1.4 Lo que la ficha dejaba abierto

- **Dos toques a la vez:** `soporte_guardar` bloquea la fila del perfil y hace cola por jugador. El banco en memoria es de una sola conexión, así que esa carrera no está probada, solo razonada.
- **Los 30 avisos del día** pueden pasarse por unos pocos si llegan varios tickets a la vez. Es un freno, no un libro.
- **Si Auth no da el correo en 3 s,** el aviso sale sin `Reply-To`.
- **Un ticket mal formado** se rechaza en la función (400) y no deja `soporte_fallo`. El evento lo escriben los rechazos de la base: `sin_oferta`, `forma` y `tope_dia`.
- **El error de Resend** deja en el registro solo el estado o el nombre del fallo. Su respuesta repite direcciones, y un fallo del motor podría enseñar la clave.
- **Los rechazos no tienen freno propio.** Quien insista con un token válido deja una fila `soporte_fallo` por llamada, igual que hoy `mia_tope`.

### 1.5 Pruebas

- `npx eslint .` **0** · `npm test` **139 archivos, 3594 pruebas** (eran 3567)
- `npm run guiones` **VERDE**: 35 migraciones, 29 guiones en dos pasadas, 20 consultas de 20
- **¿Miden lo que dicen?** En una copia fuera del repo quité o torcí 21 piezas de `nucleo.js`, una a una: las 21 hacen caer alguna prueba. La primera vuelta cazó un verde falso, el de «repetido», que pasaba por el tope de 30 y no por la regla; se corrigió.
- **Sin probar:** la función en Deno, la clave y el dominio de Resend, y la lectura del correo en Auth. El correo de verdad se prueba en el STOP-T.

### 1.6 Tiempo

De 15:25 a 15:37, unos 12 minutos de los 75 previstos. El plan no cortó la sesión. El cerrojo no bloqueó nada. El revisor no corre en este STOP.

---

## 2 · Tramo A · cliente, corpus y arnés (STOP-T, 14-dic-2026)

### 2.1 Qué se hizo

| Pieza | Archivo |
|---|---|
| El envío de verdad: un toque, una petición, sin reintento, con 15 s de tope | `src/lib/miaApi.js`, `miaCanal.js` |
| La pantalla de cuando se **preguntó** viaja con el ticket; el turno de soporte va señalado en el historial | `miaCanal.js`, `miaCore.js` |
| Con «Listo» o el error, la privacidad se esconde y deja su hueco | `src/styles/mia.css` |
| Mia y el video: no está desde el toque hasta el fin de la celebración, y vuelve naciendo | `src/components/Mia.jsx` |
| Los tiempos: nace a los 1,4 s, en 0,65 s | `mia.css`, `Mia.jsx` |
| La ventana media: al achicarla, el bloque queda a la vista | `Mia.jsx` |
| Corpus v1.10 (nació con `cp` de la v1.9, comprobada con `cmp`) | `docs/AJILEI_ASI-1_Corpus_v1.10.md`, `supabase/functions/mia/corpus.md` |
| La función `mia` imitada y `diagDSK sop` | `scripts/arnes/nucleo.mjs`, `scripts/sop/sop.mjs` |

**La ventana media.** El ancla se soltaba porque el desplazamiento que provoca la barrita se leía como si fuera del jugador. Ahora, mientras el alto se anima, no se lee.

**Mia y el video con la ventana abierta.** Si el jugador la tenía abierta, vuelve abierta, entrando desde la burbuja, con la conversación al final y sin nacer: es la regla N-3, «con la ventana abierta la burbuja no nace».

### 2.2 Donde la ficha y el repo no coincidían

Archivos tocados que la ficha no nombra:

- **`src/lib/miaCore.js`:** ahí se arma el historial. Sin la señal, la segunda pregunta de soporte llegaría al modelo sin la marca repuesta.
- **`scripts/cap/capMesa.mjs` y `scripts/arnes/comun.mjs`:** son las dos rutas que imitan a Supabase, y las dos tienen que contestar por `mia`.
- **`scripts/arnes/nucleo.test.js` y `orquesta.test.js`:** prueban la ruta imitada y la lista fija del perfil `commit`.

### 2.3 Para que lo mires

- **La línea de privacidad termina en «nada más», y el correo lleva también la versión de la app.** El texto está sellado y no lo toqué. El corpus (B.23) sí nombra la versión.
- **Corpus: añadí «No discutas lo que le pasó».** Los paquetes están en «Pronto»; sin esa frase, Mia podía contestar a «No me llegaron las monedas que compré» que todavía no se venden, en vez de mandarlo a soporte.
- **Una duda que el corpus contesta no lleva botón,** aunque el jugador escriba «soporte».
- **Un tercer control rojo en la vara,** `ancla-suelta`, además de los dos de la ficha: sin él no había prueba de que `sop.media` midiera algo.

### 2.4 Pruebas

| Vara | Resultado | Tiempo |
|---|---|---|
| `npx eslint .` | 0 | |
| `npm test` | 139 archivos, 3611 pruebas | 7 s |
| `npm run guiones` | VERDE: 35 migraciones, 29 guiones × 2, consultas 20/20 | 3 s |
| `diagDSK sop` | VERDE, sus ocho puertas y la consola | 33 s |
| `SOP_CONTROL=boton-siempre` | ROJO en `sop.normal`, como debe | 4 s |
| `SOP_CONTROL=mia-con-video` | ROJO en `sop.video`, como debe | 9 s |
| `SOP_CONTROL=ancla-suelta` | ROJO en `sop.media`, como debe | 5 s |
| `diagDSK cfg` | verde | 673 s |
| `diagDSK lle` | VERDE | 60 s |
| `LLE_CONTROL=mia-antes` | ROJO en `lle.mia`, como debe | 10 s |
| `diagDSK tienda` | verde | 272 s |
| `diagDSK video` | VERDE | 109 s |
| `diagDSK tut puerta` | verde | 63 s |
| `diagDSK humo` | verde | 1362 s |
| `1.8b` (peso) | VERDE: 185,6 KiB, techo 200 | |

- **O1:** Δ = 0 entre botón, enviando, listo y error en 1920×1080, 390×844, 360×640 (completa y media) y 640×360. Se miden todas las cajas de la ventana y el desplazamiento.
- **Los tiempos:** la animación lleva 1400 ms de espera y 650 de duración; de nacer a estar pasaron 2051 ms.
- **¿Miden lo que dicen?** En una copia fuera del repo quité o torcí 19 piezas del cliente y del corpus, una a una. La primera vuelta dejó escapar dos en vitest: el ticket con el primer mensaje de la conversación en vez del suyo, y una idea tocada sin su pantalla. Añadí la prueba que faltaba y ahora caen las 19.
- **Las varas largas corrieron antes de esa última prueba.** Desde entonces solo cambió `src/lib/miaApi.test.js`, que no va en el bundle.

**Sin probar:** que el modelo ponga la marca con las frases nuevas, el correo por Resend, el `Reply-To`, y Mia en un teléfono de verdad. Es lo que mide el STOP-T.

### 2.5 La lista de 10 (STOP-T)

Mia admite **6 mensajes por minuto**: más seguido contesta «Vamos con calma» y no cuenta como fallo. El botón admite **5 envíos al día**: en la lista basta con mirar si sale, sin tocarlo. Cada pregunta, en la misma conversación.

| # | Pregunta | ¿Botón? | Salió |
|---|---|---|---|
| 1 | No puedo entrar a mi cuenta con mi correo | Sí | |
| 2 | Me cobraron dos veces el mismo paquete | Sí | |
| 3 | Me faltan 500 Heptacoins y no sé por qué | Sí | |
| 4 | La pantalla se me quedó en negro a mitad de una mano | Sí | |
| 5 | I paid for coins and never got them | Sí | |
| 6 | ¿Cuántas cartas recibo? | No | |
| 7 | ¿Cómo consigo más monedas gratis? | No | |
| 8 | ¿Cuánto vale el comodín? | No | |
| 9 | Necesito soporte para una tarea | No | |
| 10 | Soporte para mi carro | No | |

**Salió 10 de 10** (Victor, 14-dic-2026).

### 2.6 Revisión fresca

`revisor-ajilei`, sobre el árbol sin commits contra `2a717bc`. Su cuadro, entero:

| # | Punto | Veredicto | Evidencia |
|---|-------|-----------|-----------|
| 1 | Alcance | **ROJO** | Hay cinco archivos tocados que la ficha no nombra (§3.1, §3.5, §4.2) y sin desviación aceptada por escrito: `src/lib/miaCore.js:126`, `scripts/cap/capMesa.mjs:30,181,276-282`, `scripts/arnes/comun.mjs:335`, `scripts/arnes/nucleo.test.js:225-240` y `scripts/arnes/orquesta.test.js:70-72`. El informe los declara en §2.2 (:84-90). Los cambios son mínimos y sirven a lo que la ficha pide: la señal en el historial (§3.1) y la ruta imitada (§3.5). `miaCore.js` figura además en el plan de la Fase 0 (:442), pero la ficha no lo recogió. **No cuentan como ROJO** `scripts/eco/guionesCore.test.js` ni `supabase/pruebas/` en vez de `supabase/guiones/`: se declararon en el STOP-S (informe :40-41), que está conforme. El resto del diff está autorizado. |
| 2 | Protegidos | VERDE | Ninguno de los 11 de `.claude/hooks/protegidos.json` está en el diff. `protegidos-abiertos.json` tiene `"archivos": []`. |
| 3 | CSS aditivo | VERDE | El único `.css` del diff es `src/styles/mia.css`. No hay `!important` ni se toca ningún óvalo. `:50-51` son los dos tiempos que la ficha autoriza. Las reglas nuevas (`:678-706`) ganan por especificidad: ocultar es (0,1,0) en `:680`; mostrar, (0,3,0) en `:681-684`; la privacidad escondida, (0,3,0) en `:705-706`. El hueco se guarda con `visibility: hidden` (O1). |
| 4 | Dos caminos de render | NO APLICA | El diff no toca la mesa. `capMesa.mjs` es arnés y solo añade la ruta de `mia`. |
| 5 | Metros recableados | VERDE | Tiempos: `scripts/testMia.test.js:118`, más los comentarios de `cfg.mjs:359,1119` y `tienda.mjs:143`. Dependencia `enPie`: `testMia.test.js:202`. Corpus v1.10: `testFuncionMia.test.js:674`. Perfil `commit`: `orquesta.test.js:72`. `cfg` y `tienda` esperan al estado `presente`, no al reloj (`cfg.mjs:369-371`, `tienda.mjs:153-155`). No vi ninguna referencia resellada ni umbral bajado. El literal de `App.jsx:1098` sigue intacto y `mia-antes` sale ROJO, como debe. |
| 6 | Verdes de verdad | VERDE (muestreo) | Leí las aserciones nuevas de `testFuncionMia`, `miaApi`, `testMia`, `nucleo`, `consultasCore` y los dos guiones SQL. No encontré ninguna prueba nueva que pase sin el cambio. «Repetido» se aísla del tope con `avisos_hoy: 0`. `sop.mjs` se protege de no medir: `delta` da Infinito sin cajas (:139), `desborda > 40` (:407), «antes del video Mia no estaba» (:422) y un control que no cambia nada es error (:484). No ejecuté `vitest`. Los guiones de mutación existen con 22 entradas (tramo S) y 19 mutaciones más la base (tramo A), pero no hay registro de su salida. |
| 7 | Residuos | VERDE | No hay `console.log` ni `debugger` temporales; los de `sop.mjs:494-496` son el veredicto del modo. `?sop=` se queda por decisión de la ficha (§1, :35), con su huella en `testDistSinMoldes.test.js:113`; comprobé que la frase no está en `dist/assets/*.js`. `capturas-dsk/sop` y `dist` están ignorados. `laminas/sop1/` ya no está. La sonda tiene nombre permanente (`diagDSK sop`). |
| 8 | Mapa archivo → commit | NO APLICA | No es STOP-C. Ver las observaciones: el orden de §4.2 no aguanta la prueba aislada. |
| 9a | Informe: lo contrastable | VERDE | **Coinciden con los registros:** cfg 673 s, lle 60 s, `mia-antes` ROJO 10 s, tienda 272 s, video 109 s, tut puerta 63 s, humo 1362 s, guiones 35 · 29×2 · 20/20. **`diag_sop.json`:** verde, 33 s, las ocho puertas y la consola, Δ = 0 en los cinco tamaños, 2051 ms. **Peso:** en el registro de la tanda esa corrida **falló** («ERROR DE INSTRUMENTO… modo desconocido: «1.8b»»). La repetí con `peso.mjs --sin-build` sobre el `dist/` de las 16:01: VERDE, 185,6 KiB. **Fechas de archivo:** después de las varas solo cambió `src/lib/miaApi.test.js` (16:46), como dice el informe. Lo no probado está dicho (:57, :124). **Corpus:** la copia es idéntica al byte (`cmp`). |
| 9b | Informe: sin registro crudo | **NO PUDE VERIFICAR** | `eslint` 0; `npm test` 139 archivos y 3611 pruebas; los tres `SOP_CONTROL` en ROJO (4, 9 y 5 s); «21 de 21» y «19 de 19» mutaciones. Los textos que sustituyen los controles existen en el código fuente, pero no hay salida guardada de esas corridas. |

**Veredicto global: ROJO** (uno, de autorización y no de código).

- **ROJO 1 · alcance.** Lo mínimo que lo resuelve: que el rector o Victor acepten por escrito los cinco archivos (`miaCore.js`, `capMesa.mjs`, `comun.mjs`, `nucleo.test.js`, `orquesta.test.js`). No hace falta tocar código.

Sus observaciones, que no son ROJO, en corto:

1. El orden de commits de §4.2 dejaría dos en rojo en la prueba aislada: el 2, porque `testFuncionMia` lee textos que llegan en el 3; y el 4, porque `testMia` no cambia hasta el 5. Se resuelve en el mapa archivo → commit.
2. «No discutas lo que le pasó» es una regla del corpus que la ficha no pide: necesita el visto bueno de Victor antes del segundo deploy.
3. La línea de privacidad dice «nada más» y el correo lleva también la versión.
4. Faltaba aquí el borrado de la v1.9 del corpus: está en §2.8.
5. La vara no abre `?sop=`: usa la función imitada.

**Nota del ejecutor.** El peso falló la primera vez porque lo llamé por un nombre que no existe; corrido con `scripts/arnes/peso.mjs`, VERDE. Lo que el revisor no pudo verificar lo corrí yo en esta sesión, sin guardar el registro.

### 2.7 Tiempo

De 15:48 a 16:52, unos 64 minutos, de los que 43 fueron de varas. El plan no cortó la sesión: compactó la conversación una vez y se siguió. El cerrojo no bloqueó nada.

### 2.8 Lo que borra Victor

- `docs/AJILEI_ASI-1_Corpus_v1.9.md`, sustituido por la v1.10. **Ya borrado.**

---

## 3 · Cierre (14-dic-2026)

### 3.1 Lo que aceptó Victor

- **Los cinco archivos fuera de la ficha** (§2.2), por escrito: `src/lib/miaCore.js`, `scripts/cap/capMesa.mjs`, `scripts/arnes/comun.mjs`, `scripts/arnes/nucleo.test.js` y `scripts/arnes/orquesta.test.js`. Con eso se resuelve el ROJO del revisor en el STOP-T.
- **La regla «No discutas lo que le pasó»** del corpus v1.10.
- **La línea de privacidad** se queda como está.
- **El orden de los commits** se cambia para que cada uno construya solo.

**Las pruebas del STOP-S,** hechas por Victor con el primer deploy:

| Prueba | Resultado |
|---|---|
| Guion «SOP-1 · verificación» | 10 de 10 PASA |
| La llamada sin token | 401, motivo `sin_sesion` |
| Una conversación normal en ajilei.io, con `test1976` | Contestó como siempre y sin botón |

**Las pruebas del STOP-T,** hechas por Victor con el segundo deploy:

| Prueba | Resultado |
|---|---|
| Cerrar y abrir la ventana después de enviar | El botón seguía en «Listo» |
| La segunda pregunta de soporte en la misma conversación | Volvió a sacar el botón |
| Mia y el video, en el S25 | Desapareció al tocar y volvió naciendo tras la celebración |
| «SOP-1 · verificación», repetido tras las pruebas | `tickets=1`, sin correo = 0, y 8 eventos `soporte_*` |
| «SOP · 01 · Tickets» | Enseña el ticket 1 con `aviso = true` |
| El PC a 1920×1080, una pregunta de soporte y el botón | **No consta:** no se probó |
| La lista de 10 (§2.5) | **10 de 10** |
| El correo | Llegó a `soporte@ajilei.io` desde `avisos@ajilei.io`, con asunto, fecha, usuario, pantalla, versión, ticket y mensaje |
| El `Reply-To` | Es el correo de la cuenta de prueba, `test1976` |
| Los tiempos de Mia (nace a los 1,4 s, en 0,65 s) | Sellados a ojo en el S25 |

**Lo que no se probó en toda la tanda:**

- El PC a 1920×1080 con la cuenta de Victor y la función de verdad. El arnés sí midió ahí la caja del bloque, con la función imitada.
- Dos toques a la vez desde dos aparatos (§1.4).
- El tope de 5 tickets y el de 30 avisos al día, en producción. Los cubren los guiones y `vitest`.
- Nada propio de iOS.

### 3.2 Documentos

| Documento | Qué cambió |
|---|---|
| `docs/AJILEI_ASI-1_Mia_v1.3.md` | Nace con `cp` de la v1.2, comprobada con `cmp`. Recoge el bloque de soporte, Mia y el video, los tiempos, la marca, los eventos y el corpus v1.10 |
| `docs/AJILEI_ASI-1_Mia_v1.2.md` | Sustituido por la v1.3 y borrado por Victor |
| `docs/AJILEI_Invariantes_v1.0.md` | INV-87 ampliada, INV-102 nueva, INV-12 e INV-100 citan la v1.3, fila `diagDSK sop` en §6. `testInvariantes` no cuenta filas: no hubo que recablearlo |
| `CLAUDE.md` | La regla del `cp` para la versión nueva de un documento no protegido |

- **Cerrojo:** se abrió solo para `CLAUDE.md`, se hizo esa edición y volvió a `"archivos": []`. `.claude/` no tiene cambios.
- **Corpus de Mia:** actualizado en esta tanda, v1.10.
- **iOS (INV-41):** no se midió nada propio de iOS.

### 3.3 Pruebas con los documentos puestos

- `npx eslint .` **0** · `npm test` **139 archivos, 3612 pruebas** · `npm run guiones` **VERDE** (35 migraciones, 29 guiones × 2, consultas 20/20).
- Las varas de `diagDSK` no se repitieron: desde §2.4 solo cambiaron una prueba y documentos, que no van en el bundle.

### 3.4 Mapa archivo → commit

| # | Commit | Archivos |
|---|---|---|
| 1 | `SOP-1 s · base: tickets_soporte, funciones, guiones, SOP · 01, MED · 13` | `supabase/migrations/20261214153000_sop1_tickets.sql` · `supabase/pruebas/sop1_verificacion.sql`, `sop1_datos_verificacion.sql` · `supabase/consultas/sop_01_tickets.sql`, `med_13_vigilancia.sql`, `README.md` · `scripts/eco/guionesCore.mjs`, `guionesCore.test.js`, `consultasCore.mjs`, `consultasCore.test.js` |
| 2 | `SOP-1 f · función mia: marca, acción ticket, Resend; corpus v1.10; textos` | `supabase/functions/mia/nucleo.js`, `index.ts`, `corpus.md` · `docs/AJILEI_ASI-1_Corpus_v1.10.md`, `docs/AJILEI_ASI-1_Corpus_v1.9.md` (borrado) · `src/config/textos.mia.es.js` · `scripts/testFuncionMia.test.js` |
| 3 | `SOP-1 n · núcleo: miaCore, miaCanal, miaApi` | `src/lib/miaCore.js`, `miaCanal.js`, `miaApi.js`, `miaApi.test.js` |
| 4 | `SOP-1 p · pantallas: el bloque de soporte, Mia y el video, los tiempos` | `src/components/Mia.jsx` · `src/styles/mia.css` · `scripts/testMia.test.js` |
| 5 | `SOP-1 a · arnés: ruta imitada, diagDSK sop, pruebas` | `scripts/sop/sop.mjs` · `scripts/diagDSK.mjs` · `scripts/arnes/nucleo.mjs`, `nucleo.test.js`, `comun.mjs`, `orquestaCore.mjs`, `orquesta.test.js` · `scripts/cap/capMesa.mjs` · `scripts/cfg/cfg.mjs` · `scripts/tie/tienda.mjs` · `scripts/testDistSinMoldes.test.js` |
| 6 | `SOP-1 d · Mia v1.3, Invariantes, CLAUDE.md, informes` | `docs/AJILEI_ASI-1_Mia_v1.3.md`, `docs/AJILEI_ASI-1_Mia_v1.2.md` (borrado) · `docs/AJILEI_Invariantes_v1.0.md` · `CLAUDE.md` · los tres informes `docs/reportes/AJILEI_SOP-1_*` |

El orden de la ficha se conserva. Cambian de commit dos archivos:

- **`textos.mia.es.js`, del 3 al 2:** `testFuncionMia` lee de ahí los textos del bloque.
- **`testMia.test.js`, del 5 al 4:** fija los tiempos de `mia.css` y `Mia.jsx`.

**Ensayado sin commits,** en un worktree del scratchpad sobre `2a717bc`, copiando grupo a grupo:

| Paso | `vite build` | `npm test` | `eslint` |
|---|---|---|---|
| 1 s | bien | 3570 | 0 |
| 2 f | bien | 3594 | 0 |
| 3 n | bien | 3603 | 0 |
| 4 p | bien | 3608 | 0 |
| 5 a | bien | 3610 | 0 |
| 6 d | bien | 3611 | 0 |

- En el worktree se salta siempre una prueba, la de `testBancoBandas`, que pide volcados que no viajan con el repo. Por eso 3611 y no 3612.
- El paso 6 también pasa sin Mia v1.2 ni el corpus v1.9.
- La primera vuelta del ensayo dio un rojo en el paso 6: mi guion no copió `scripts/sop/sop.mjs`. Era del andamio; se copió, y los pasos 5 y 6 se repitieron.

**La prueba aislada de los commits 1 a 5,** ya hechos, en otro worktree limpio: los cinco construyen, con `eslint` 0 y los guiones en VERDE. `npm test` da 3570 · 3594 · 3603 · 3608 · 3610, lo mismo que el ensayo. El commit 6 lleva este informe dentro: su prueba va en el mensaje del STOP-C.

**`node_modules`: 153 y 157 son el mismo contenido, contado de dos maneras.**

| Comando | Cuenta | Qué cuenta |
|---|---|---|
| `ls node_modules` | 153 | Solo lo visible: los paquetes |
| `ls -A node_modules` | 157 | Además, cuatro entradas ocultas: `.bin`, `.package-lock.json`, `.vite` y `.vite-temp` |
| `(Get-ChildItem node_modules -Directory).Count` | 156 | Solo carpetas: las 157 menos `.package-lock.json`, que es un archivo |

- **Los cierres de POST-1 y LLE-1 dieron 157** con las ocultas. En el mapa de SOP-1 se usó `ls` a secas, y salió 153.
- **No falta ningún paquete:** todos los obligatorios del `package-lock.json` están en disco. Los 61 que no están son opcionales, en su mayoría de otros sistemas.
- **Nada se instaló ni se quitó en la campaña:** `node_modules` y el `package-lock.json` son del 11-dic a las 16:37.
- Desde ahora el conteo del cierre es `ls -A`.

### 3.5 Revisión fresca

`revisor-ajilei`, con los commits 1 a 5 hechos y los siete archivos del 6 en el árbol, contra `2a717bc`. Corrió antes del commit 6 para que su cuadro entre en este informe. Su cuadro, entero, sin los SHA de los commits:

| # | Punto | Veredicto | Evidencia |
|---|-------|-----------|-----------|
| 1 | Alcance | VERDE | Todo el diff está en la ficha (§2, §3, §4.1, §4.2) o en lo que Victor aceptó. Los cinco archivos fuera de la ficha (`src/lib/miaCore.js`, `scripts/cap/capMesa.mjs`, `scripts/arnes/comun.mjs`, `nucleo.test.js`, `orquesta.test.js`) y la regla «No discutas lo que le pasó» (`supabase/functions/mia/corpus.md:37`) tienen su aceptación escrita del 14-dic. `supabase/pruebas/` en vez de `supabase/guiones/`, y `scripts/eco/guionesCore.test.js`, se declararon en el STOP-S (informe :40-41), que está conforme. `src/App.jsx` no se tocó. |
| 2 | Protegidos | VERDE | De `protegidos.json` solo aparece `CLAUDE.md`. La ficha lo autoriza (§1, fila Documentos; §4.1) y el cambio es solo la regla del `cp` (`CLAUDE.md:36-38`). Los siete canónicos no están en el diff. `.claude/` no tiene cambios y `protegidos-abiertos.json` tiene `"archivos": []`. |
| 3 | CSS aditivo | VERDE | El único `.css` es `src/styles/mia.css`. No hay `!important` ni se toca ningún óvalo. `:50-51` son los dos tiempos autorizados. Las reglas nuevas (`:675-706`) usan clases propias `.mia-sop*` y ganan por especificidad: ocultar es (0,1,0); mostrar y esconder la privacidad, (0,3,0). El hueco se guarda con `visibility: hidden`. |
| 4 | Dos caminos de render | NO APLICA | El diff no toca la mesa. `capMesa.mjs` es arnés y solo añade la ruta de `mia`. |
| 5 | Metros recableados | VERDE | Tiempos en `scripts/testMia.test.js:118`; dependencia `enPie` en `:202`; corpus v1.10 en `testFuncionMia.test.js`; perfil `commit` en `orquesta.test.js:72`; comentarios de `cfg.mjs:359,1119` y `tienda.mjs:143`. Invariantes: 102 filas contadas, y cuadran «vigilados (96)» y «Treinta son parciales». INV-12 e INV-100 citan la v1.3, que existe. `testInvariantes` no fija el número de filas, como dice el informe. No hay umbrales bajados ni referencias reselladas. |
| 6 | Verdes de verdad | VERDE (muestreo) | Leí las aserciones nuevas de `testFuncionMia`, `miaApi.test`, `testMia`, `nucleo.test`, `consultasCore.test`, las 11 filas de `sop1_datos_verificacion.sql` y `sop.mjs` entero. No vi ninguna que pase sin el cambio. `sop.mjs` se protege de no medir: `delta` da Infinito sin cajas, exige `desborda > 40` y «antes del video Mia no estaba: no se midió», y un control que no cambia nada es error. Las mutaciones (21 y 19) no dejaron registro de salida. |
| 7 | Residuos | VERDE | Los tres `console.log` nuevos son el veredicto de `sop.mjs`. No hay `debugger`, imágenes, `dist/`, `.env.local` ni claves en el diff. `?sop=` se queda por la ficha, con su huella en `testDistSinMoldes.test.js:111-113`. `laminas/sop1` no está. Queda fuera del repo el worktree `wtsop`, declarado. |
| 8 | Mapa archivo → commit | VERDE (commits 1 a 5) | Comparé las listas: cada archivo está en un solo commit, y los cinco más lo del árbol dan exactamente el diff. Coincide con el mapa §3.4 autorizado. Orden s → f → n → p → a. **Cada uno construye solo:** los registros de build acaban en «built» en los cinco; vitest 3570 · 3594 · 3603 · 3608 · 3610, sin fallos y una saltada; guiones VERDE, código 0, en los cinco; los registros de eslint están vacíos, lo que es compatible con 0. **El sexto** todavía no existe: solo lo respalda el ensayo (`ens_6d` y `ens_6d_sin_v12_ni_v19`, 3611). Ningún informe contiene los SHA de la tanda. |
| 9a | Informe: lo que afirma | VERDE | El ensayo y la prueba aislada coinciden con los registros. `diag_sop.json`: verde, 32.965 ms, las ocho puertas y la consola, Δ = 0 en los cinco tamaños, 1400/650 y 2051 ms. `cfg`, `lle`, `tienda`, `video`, `tut puerta` y `humo`, verdes en `v_*.log`. Tras las varas solo cambiaron `miaApi.test.js` (16:46) y documentos: confirmado por las fechas. El corpus de `docs/` se vigila por prueba. **`node_modules`:** la explicación es correcta y la repetí: 153 con `ls`, 157 con `ls -A`, 156 carpetas. Las cuatro ocultas son `.bin`, `.package-lock.json`, `.vite` y `.vite-temp`. Del `package-lock.json` faltan 61 paquetes, los 61 opcionales y ninguno obligatorio. Fechas del 11-dic a las 16:37. |
| 9b | Informe: lo que no se probó | **ROJO** | La ficha (§4.1) pide las pruebas de Victor con resultados y lo que no se probó. §3.1 (:195-202) recoge cuatro resultados, los que Victor dio, y calla los demás de las fichas §2.5 y §3.6. Faltan, sin resultado y sin decirlo: **(STOP-S)** el resultado del guion «SOP-1 · verificación» y el humo (401 sin token, y la conversación normal); **(STOP-T)** «Listo» tras cerrar y abrir la ventana, la segunda pregunta de soporte con botón, Mia y el video en el S25, «SOP · 01 · Tickets» con `aviso = true`, y el PC a 1920×1080. §2.4 (:124) decía que «Mia en un teléfono de verdad» lo mediría el STOP-T, y en §3 solo constan los tiempos. |
| 9c | Informe: sin registro crudo | NO PUDE VERIFICAR | `npm test` 3612 y eslint 0 en el árbol principal (cuadra con 3611 más la saltada); los tres `SOP_CONTROL` en ROJO; las mutaciones 21 y 19; los resultados de Victor, que constan solo por su palabra. |

**Veredicto global: ROJO** (uno, del informe; no hay ninguno de código ni de commits).

- **ROJO 1 · punto 9b.** Lo mínimo: en §3.1 del informe, añadir esas pruebas con el resultado que dé Victor, o una línea que diga cuáles no constan. El informe aún está sin commit: no obliga a tocar los cinco hechos.

**Cómo se resolvió el ROJO:** el ejecutor paró antes del commit 6 y Victor pasó los resultados que faltaban. Están en §3.1, con «no consta» en el PC, como pidió. El revisor no volvió a correr.

Sus observaciones, que no son ROJO, y qué se hizo:

1. La cabecera de Mia v1.3 no nombraba el ancla de la conversación (§3) entre lo que cambia. Corregido.
2. §2.1 de este informe no decía que la ventana vuelve entrando desde la burbuja. Corregido.
3. «Las cinco primeras con botón…», en §2.5, era deducción del ejecutor. Queda solo el total que dio Victor.
4. Los commits 1 a 5 se probaron después de hacerlos todos, no uno a uno como en LLE-1. La ficha no exige lo segundo.

### 3.6 Datos para AGE-1

| Dato | Valor |
|---|---|
| ROJO del revisor en el STOP-T | 1, verdadero (alcance), aceptado por Victor |
| ROJO del revisor en el STOP-C | 1, verdadero (al informe le faltaban pruebas de Victor sin resultado) |
| Bloqueos del cerrojo | 0 |
| ¿Algún verde cazó algo antes del STOP-T? | Sí, las mutaciones: un verde falso en la función («repetido») y dos huecos en el cliente |
| Aciertos de la marca en las 10 | 10 |
| Minutos por tramo | S 12 · A 64 · cierre, unos 30 (de 17:33 a 18:03, con las esperas) |
| ¿El plan cortó la sesión? | No. La conversación se compactó dos veces |

### 3.7 Lo que borra Victor

- `docs/AJILEI_ASI-1_Mia_v1.2.md`, sustituido por la v1.3. **Ya borrado.**
- No queda nada más por borrar.
