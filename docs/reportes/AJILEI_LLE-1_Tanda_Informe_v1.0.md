# AJILEI · LLE-1 · La llegada + recordatorio de la constancia · Informe de la tanda v1.0 (cierre)

**Ficha:** `AJILEI_LLE-1_Tanda_v1.0.md` · **Base:** `main` = `0c2c361` · **Diagnóstico:** `docs/reportes/AJILEI_LLE-1_Fase0_Informe_v1.0.md`.
**Estado (13-dic):** tramos A, B, C y D hechos. STOP-T aprobado por Victor: migración aplicada, guiones en PASA, pruebas en el S25 y el Motorola conformes y `mia` desplegada (§6). STOP-C con el conforme del rector y el visto bueno de Victor. Tramo E: los commits `s`, `n`, `p`, `a` y `m`, hechos y verdes en aislado (§4); `d`, el sexto, es el que lleva este informe. Ningún protegido abierto. `Mia.jsx`, `MiaRanura.jsx`, `PuertaGuiada.jsx`, `Lobby.jsx` y `lobby.css`, sin tocar. Ningún `git push`: es de Victor.

---

## 0 · Las decisiones del STOP-T

Las seis preguntas del primer STOP-T las contestó el rector, con el visto bueno de Victor (12-dic). **No queda ninguna abierta.**

| # | Decisión | Qué se hizo |
|---|---|---|
| 1 | Reforzar `lle.regalo` y `lle.vieja` (R-1 y R-2) y cerrar O-2 y O-3 | Hecho en `scripts/lle/lle.mjs`. `lle.regalo` exige 10 cifras intermedias o más; salen 83. `lle.vieja` exige que Mia nazca antes del tope de 6 s, que lee de `LlegadaRanura.jsx`; nace a los 126–142 ms. En 5173 se recogen también los `console.error`. El control `se-repite` solo cuenta si de verdad impidió el borrado |
| 2 | Arreglar la invitación que se perdía al recargar (P-2) | Hecho en `App.jsx`. El arranque solo mira el código; se gasta en cuanto toca pedir la unión, sin esperar la respuesta, como pedía SAL-B1. Si la pantalla de salas aún está bajando y se recarga justo ahí, se pierde, igual que antes. Se descarta si ya estabas en una mesa o si sales de la pantalla. El protocolo de salas no cambia. `lle.sala` recarga con La llegada delante y comprueba que la invitación sigue, y que una vez pedida no se repite |
| 3 | La línea de `callada` (P-1) | Hecho en `App.jsx`: guarda el día en que se cerró La llegada y solo calla ese día. Ninguna vara mide el día siguiente con la app abierta |
| 4 | Corregir el paso 3 del §6 de la ficha | Hecho en §6: con `prueba4` se sale por «Ir al lobby», y la tarjeta sale en la visita siguiente |
| 5 | Aceptado por escrito el `cp` de los cuatro documentos | Anotado como regla, abajo |
| 6 | Aceptado el cambio de `testInvariantes.test.js` | Admite ids de dos cifras, o de tres desde el 100. El revisor lo vio en el segundo pase: VERDE |

**Regla aceptada (rector y Victor, 12-dic):** una versión nueva de un documento **no protegido** puede nacer con `cp`, como copia literal de la anterior, si se comprueba byte a byte antes de editarla. Desde ahí, solo `Edit`, `Write` o `MultiEdit`. No vale para protegidos ni para código.

---

## 1 · Qué se hizo

### 1.1 · Tramo A · SQL

| Punto | Archivos | Qué |
|---|---|---|
| 1 | `supabase/migrations/20261212200000_lle1_eventos.sql` (nuevo) | `registrar_evento` con el mismo cuerpo y los cuatro `llegada_*` delante de `'pvp_reconexion'`. Exige una sola clave, `via`, con `lobby` o `sala`; lo demás devuelve `false` sin fila. Grupos A y B comentados dentro |
| 2 | `src/dev/bancoImitado.js` · `src/lib/anuncioIAMedir.test.js` | El espejo del cliente, en el mismo orden y con la misma validación |
| 3 | `supabase/pruebas/lle1_verificacion.sql` (nuevo) · `guionesCore` y su prueba | Siete filas, con la forma de `anu1_verificacion.sql`. No escribe nada |
| 4 | `med_16_llegada.sql` y `med_17_constancia.sql` (nuevos) · `med_13_vigilancia.sql` · `supabase/consultas/README.md` · `consultasCore` y su prueba | MED · 16 «La llegada» y MED · 17 «La constancia día a día»: de 15 a 17 consultas |

### 1.2 · Tramo B · cliente

| Punto | Archivos | Qué |
|---|---|---|
| B1 | `src/lib/llegada.js` · `src/lib/llegadaCore.js` · sus pruebas · `src/hooks/useAuth.js` | La marca `{ uid, origen }`, antes del `insert`. Dispara con marca de ese `uid` **y** saldo igual a `BONO_BIENVENIDA`. Con otro saldo se borra y Mia se suelta en el acto |
| B2 | `src/App.jsx` | La llegada se sabe en el primer pintado. Mientras está: Mia `oculta`, `intentar` de la sala en espera y la tarjeta de la guiada para la visita siguiente. «Aprende…» va por `antesDeJugar(() => setScreen('ruta'))` en la misma línea |
| B3 | `src/lib/llegadaMedir.js` y su prueba | Los cuatro eventos con su `via`, por el camino de siempre |
| B4 | `src/hooks/constanciaCore.js` y su prueba · `RecordatorioConstancia.jsx` | La ficha guarda `racha`. El recordatorio cuelga del `ok` de `marcar_ingreso` y compara el `dia` del servidor con la fecha del teléfono |
| B5 | `src/config/textos.lle.es.js` · `textos.test.js` | Los tres textos de madrugada de D-2. El par repetido con `tut.oferta.titulo`, declarado |
| B6 | `MarcoVideo.jsx` · `SalaOpciones.jsx` · `billeteraFalsa.js` · `salasFixtures.js` · `llegadaDev.js` | Se quedan los datos falsos que usa la vara: `?lle=llegada`, `?lle=sala` y los cuatro del recordatorio. El resto salió |

Las pantallas son `Llegada.jsx`, `LlegadaRanura.jsx`, `RecordatorioConstancia.jsx` y `src/styles/llegada.css`, en un trozo propio (`src/lib/trozos.js`). En la entrada solo viajan la ranura y la marca.

### 1.3 · Tramo C · arnés

- **Recordatorio apagado por defecto** (`comun.mjs`, `nucleo.mjs`): el banco nace con «hoy ya marcado», racha 1. `recordatorioReal()` lo enciende; lo piden `constancia` y `lle`. Lo comparten los bancos de `capMesa.mjs` y `bieRed.mjs`. Ninguna referencia resellada.
- **`diagDSK lle`** (`scripts/lle/lle.mjs`): nueve puertas más la consola, y los dos controles rojos. Tarda un minuto, así que entra en el perfil `commit`.
- **El Bautizo se recorre entero** en 4173: cuenta sin perfil, nombre tecleado, el `insert` de la app, La llegada. `perfilVacio` lo permite; nada pone la marca por la app.
- **Pruebas traducidas:** `testClavesAlmacen` (27), `testEntradaLigera`, `testDistSinMoldes`, `textos.test.js`, `constanciaCore.test.js`, `orquesta.test.js`. Nueva en `nucleo.test.js`: cuatro pruebas del banco marcado.

### 1.4 · Tramo D · documentos y corpus

| Documento | Qué cambió |
|---|---|
| `docs/AJILEI_ECO-1_Reglas_v1.4.md` (nuevo) | §12 «La llegada», el recordatorio en §7 y una remisión en §3. La v1.3, marcada «Sustituido» |
| `docs/AJILEI_Tutorial_v1.6.md` (nuevo) | Una viñeta en §1.2. La v1.5, marcada |
| `docs/AJILEI_ASI-1_Mia_v1.2.md` (nuevo) | Mia nace al cerrar La llegada (§1 y §11); corpus v1.9 en §9. La v1.1, marcada |
| `docs/AJILEI_Invariantes_v1.0.md` | INV-99, 100 y 101 nuevas; INV-12 (27 claves), INV-30 (185,6), INV-50 e INV-87 ampliadas; recuento a 101 filas; la fila de `diagDSK lle`; las citas a ECO-1 v1.4, Tutorial v1.6 y Mia v1.2 |
| `supabase/functions/mia/corpus.md` y `docs/AJILEI_ASI-1_Corpus_v1.9.md` (nuevo) | Corpus v1.9: la moneda grande, el día de la constancia, cuándo sale la oferta de la guiada y la corrección del cobro (vuelve a empezar la ficha; la racha sigue) |
| `scripts/testFuncionMia.test.js` | A la v1.9, con una prueba nueva |

Los cuatro documentos nuevos parten de una copia literal de su versión anterior, hecha con `cp` y comprobada byte a byte antes de editarla, como en ANU-1. Todo lo demás, con `Edit` o `Write`.

**«Actualizar el corpus de Mia»: hecho (v1.9).** Victor desplegó `mia` con él.

---

## 2 · Varas

Todas en verde. Hubo dos rondas: la de la ficha y, tras los ajustes de §0, la que pidió el rector, marcada con **(2)**. Las demás son de la primera; desde entonces, de `src/` solo cambiaron `App.jsx` (P-1 y P-2) y dos comentarios de `SalaOpciones.jsx`.

| Vara | Resultado |
|---|---|
| `npx eslint .` **(2)** | 0 |
| `npm test` (vitest) **(2)** | 139 archivos, 3567 pruebas, todas pasan |
| `npm run guiones` | **VERDE**, código 0: 34 migraciones · 27 guiones × 2 pasadas · `lle1` 7/7 · `anu1` 7/7 · `asi1_mia` 10/10 · `med_consultas` 19/19 |
| `1.8b` **(2)** | **VERDE**: 185,6 KiB (techo 200; la base, 184,6) |
| `diagDSK lle` **(2)** | **VERDE**, código 0, 58 s (§2.1) |
| Control `mia-antes` **(2)** | `lle.mia` **ROJO**, código 1: mide |
| Control `se-repite` **(2)** | `lle.bautizo` **ROJO**, código 1: «la marca sigue en el aparato», «al recargar, La llegada volvió»: mide |
| `diagDSK constancia` **(2)** | **VERDE**, código 0, 63 s |
| `diagDSK lob` **(2)** | **VERDE**, código 0, 42 s |
| `diagDSK tut puerta` **(2)** | **VERDE**, código 0, 62 s |
| `diagPUE espera` **(2)** | **VERDE**, código 0, 22 s, 15 mediciones. No la pedía nadie: abre un enlace de invitación, y P-2 cambia ese arranque |
| `diagDSK cfg` | **VERDE**, código 0, 743 s |
| `diagDSK noc` | **VERDE**, código 0, 102 s |
| `diagDSK lec` | **VERDE**, código 0, 60 s |
| `diagDSK anu` | **VERDE**, código 0, 606 s |
| `diagDSK humo` | **VERDE**, código 0, 1412 s: `gate`, `lob`, `retar`, `rnk`, `suma`, `cfg`, `tienda` y aislamiento (256 contextos) |

### 2.1 · `diagDSK lle`, puerta por puerta

| Puerta | Resultado |
|---|---|
| `lle.bautizo` | 1/1. La marca está en el aparato antes de que conteste el `insert`; al recargar, La llegada no vuelve |
| `lle.regalo` | 3/3. Solo 0 hasta el toque; después sube sin bajar hasta 2.500, con 83 cifras intermedias. Con movimiento reducido, de 0 a 2.500 |
| `lle.botones` | 2/2. Los eventos, en orden y con `{ via: 'lobby' }` |
| `lle.mia` | 2/2. Ni un cuadro de Mia hasta cerrarla |
| `lle.tarjeta` | 2/2 |
| `lle.sala` | 2/2. `unirse_sala` no se pide hasta «Ir a tu mesa». Recargar con La llegada delante conserva la invitación; una vez pedida la unión, no queda en el aparato ni se repite. Eventos con `{ via: 'sala' }` |
| `lle.vieja` | 4/4: sin marca, saldo 0, saldo 5.000 y la marca de otra cuenta. Mia nace entre 126 y 142 ms |
| `lle.dia` | 10/10. A la vista, de 3.000 a 3.005 ms |
| `lle.o1` | 10/10. La llegada y el recordatorio en los cinco tamaños, con 15 «W»: Δ 0 |
| consola | Limpia en los dos servidores, con los `console.error` |

**Las comprobaciones nuevas, vistas en rojo.** En una copia fuera del repo rompí el producto de tres maneras y corrí la vara entera, una vez. Salieron rojas `regalo`, `vieja` y `sala`; las demás, verdes.

| Rotura | Resultado |
|---|---|
| La píldora salta de 0 a 2.500 sin contar | `lle.regalo`: «0 cifras entre 0 y 2500» |
| Un saldo que no es el bono no suelta a Mia | `lle.vieja`: «Mia nació a los 6076 ms (el tope: 6000)» |
| El código se gasta al arrancar, como antes de P-2 | `lle.sala`: se corta, porque al recargar ya no existe «Ir a tu mesa» |

### 2.2 · Un defecto que encontró la vara

La primera corrida de `lle` salió **roja** en `lle.vieja`: con la marca puesta y un saldo de 5.000, la píldora enseñaba un 0 falso un instante antes del 5.000. Era un defecto de `App.jsx`, de esta tanda. Ahora la píldora solo enseña 0 si el saldo, o el que el aparato recuerda, es el bono. La vara no se tocó por eso.

### 2.3 · Lo que el arnés no mide

El sonido, los teléfonos reales, un correo de verdad, el cambio de día de verdad y los eventos en la base real. Lo cubren las pruebas de Victor (§6), menos el cambio de día con la app abierta.

Tampoco mide dos casos de la invitación, comprobados solo por lectura: que el código se borre al salir de la pantalla antes de que conteste `mi_sala()`, y que se borre si ya estabas en una mesa.

---

## 3 · Desviaciones y observaciones

1. **`1.8b` mide 185,6 KiB:** 0,6 por encima de la meta de 185 y por debajo del techo de 200. En la base eran 184,6. INV-30 lo dice.
2. **Archivos que la ficha no nombra y salen de un punto suyo:** `llegada.js` (la marca; `llegadaCore.js` quedó para los tiempos), `trozos.js`, `capMesa.mjs` y `bieRed.mjs` (arman su propio banco).
3. **Cuando la marca está y el regalo no llega** (otro saldo, o 6 s sin respuesta), la tarjeta de la guiada puede esperar a la visita siguiente. `PuertaGuiada.jsx` decide al montarse y no se toca.
4. **Cuándo se gasta la invitación cambia para todos, no solo con La llegada** (P-2, §0). Antes se gastaba al arrancar; ahora, al pedir la unión, unos instantes después. Si la app se cierra antes de que conteste `mi_sala()`, la invitación sigue viva para la próxima vez.
5. **`npx vitest run` no arranca desde mi terminal** (código 2, sin correr nada). Usé `npm test`, que corre los mismos archivos.
6. **El 0 de la sala:** `SalaOpciones` recibe el aviso de saldo solo mientras La llegada está encima. Sin ella, la pantalla no cambia.

**Fuera de alcance, visto y no tocado:**

- **La unión por enlace se puede repetir sola al volver de la tienda.** Si la unión falla, por ejemplo por saldo, y el jugador toca el «+», va a la tienda y vuelve, la app la pide otra vez sin toque; si ya hay saldo, le cobraría la entrada. Es anterior a LLE-1 (`0c2c361` hace lo mismo). Deducido leyendo, no probado. **Anotada para GEN-1 1b** por decisión del rector; aquí no se toca.
- Varios comentarios de `src/` siguen citando el Tutorial v1.5; la numeración es la misma.
- La fila de `guiones` de Invariantes §6 no nombra los guiones posteriores a TIE-1 1a.

---

## 4 · Mapa archivo → commit definitivo

Seis commits sobre `0c2c361`, en este orden. Son 61 archivos (37 modificados, 23 nuevos y uno borrado), comparados con `git status`: cada uno, en exactamente un commit.

**Los commits, probados aislados.** Cada uno, nada más hacerlo y antes del siguiente, con `npm run aislado`: worktree en el scratchpad, unión de `node_modules`, `.env.local` copiado, `vite build`, vitest y eslint, y limpieza de la copia.

| Commit | SHA | Build | vitest | eslint |
|---|---|---|---|---|
| `s` | `c21694e` | 0 | 136 archivos, 3537 | 0 |
| `n` | `8814ee5` | 0 | 139 archivos, 3557 | 0 |
| `p` | `427c915` | 0 | 139 archivos, 3559 | 0 |
| `a` | `dfee45c` | 0 | 139 archivos, 3563 | 0 |
| `m` | `67ecd87` | 0 | 139 archivos, 3564 | 0 |
| `d` | El que lleva este informe: su SHA y su prueba van en el mensaje de cierre | — | — | — |

**Ensayado antes del STOP-C**, sin git y fuera del repo: sobre una copia de `0c2c361` se aplicaron los seis grupos en orden, con `vite build` y vitest en cada paso. Aquí sale una prueba menos en cada paso porque esta copia no llevaba los volcados de `capturas-dsk/`, y `npm run aislado` sí los copia.

| Paso | Build | vitest |
|---|---|---|
| Base `0c2c361` | 0 | 3532 pasan |
| `s` | 0 | 3536 |
| `n` | 0 | 3556 |
| `p` | 0 | 3558 |
| `a` | 0 | 3562 |
| `m` | 0 | 3563 |
| `d` | 0 | 3566 |

En todos se salta una prueba, la de los volcados de `capturas-dsk/`, que no se versionan: en un clon limpio es lo normal. En el árbol real pasan las 3567. El resultado del último paso es idéntico al árbol.

**1 · `LLE-1 s · medición: migración lle1_eventos, guion, MED-16 y MED-17`** (12)

- `supabase/migrations/20261212200000_lle1_eventos.sql`
- `supabase/pruebas/lle1_verificacion.sql`
- `supabase/consultas/med_13_vigilancia.sql`
- `supabase/consultas/med_16_llegada.sql`
- `supabase/consultas/med_17_constancia.sql`
- `supabase/consultas/README.md`
- `scripts/eco/consultasCore.mjs`
- `scripts/eco/consultasCore.test.js`
- `scripts/eco/guionesCore.mjs`
- `scripts/eco/guionesCore.test.js`
- `src/dev/bancoImitado.js`
- `src/lib/anuncioIAMedir.test.js`

**2 · `LLE-1 n · núcleo: llegadaCore, la marca del Bautizo, constancia con racha, textos, medir`** (12)

- `src/lib/llegada.js`
- `src/lib/llegada.test.js`
- `src/lib/llegadaCore.js`
- `src/lib/llegadaCore.test.js`
- `src/lib/llegadaMedir.js`
- `src/lib/llegadaMedir.test.js`
- `src/hooks/useAuth.js`
- `src/hooks/constanciaCore.js`
- `src/hooks/constanciaCore.test.js`
- `src/config/textos.lle.es.js`
- `src/config/textos.test.js`
- `scripts/testClavesAlmacen.test.js`

**3 · `LLE-1 p · pantallas: La llegada, el recordatorio, llegada.css, App, marco y sala`** (13)

- `src/components/Llegada.jsx`
- `src/components/LlegadaRanura.jsx`
- `src/components/RecordatorioConstancia.jsx`
- `src/styles/llegada.css`
- `src/App.jsx`
- `src/components/MarcoVideo.jsx`
- `src/screens/SalaOpciones.jsx`
- `src/lib/trozos.js`
- `src/dev/llegadaDev.js`
- `src/dev/billeteraFalsa.js`
- `src/dev/salasFixtures.js`
- `scripts/testEntradaLigera.test.js`
- `scripts/testDistSinMoldes.test.js`

**4 · `LLE-1 a · arnés: recordatorio apagado por defecto, diagDSK lle, pruebas`** (10)

- `scripts/arnes/comun.mjs`
- `scripts/arnes/nucleo.mjs`
- `scripts/arnes/nucleo.test.js`
- `scripts/arnes/orquestaCore.mjs`
- `scripts/arnes/orquesta.test.js`
- `scripts/cap/capMesa.mjs`
- `scripts/bie/bieRed.mjs`
- `scripts/eco/constancia.mjs`
- `scripts/lle/lle.mjs`
- `scripts/diagDSK.mjs`

**5 · `LLE-1 m · corpus de Mia v1.9`** (4, uno de ellos la baja de la v1.8)

- `supabase/functions/mia/corpus.md`
- `docs/AJILEI_ASI-1_Corpus_v1.9.md`
- `scripts/testFuncionMia.test.js`
- `docs/AJILEI_ASI-1_Corpus_v1.8.md`, borrado por Victor

**6 · `LLE-1 d · ECO-1 v1.4, Tutorial v1.6, Mia v1.2, Invariantes, informes`** (10)

- `docs/AJILEI_ECO-1_Reglas_v1.4.md`
- `docs/AJILEI_ECO-1_Reglas_v1.3.md`
- `docs/AJILEI_Tutorial_v1.6.md`
- `docs/AJILEI_Tutorial_v1.5.md`
- `docs/AJILEI_ASI-1_Mia_v1.2.md`
- `docs/AJILEI_ASI-1_Mia_v1.1.md`
- `docs/AJILEI_Invariantes_v1.0.md`
- `scripts/testInvariantes.test.js`
- `docs/reportes/AJILEI_LLE-1_Fase0_Informe_v1.0.md`
- `docs/reportes/AJILEI_LLE-1_Tanda_Informe_v1.0.md`

**Dos cosas del reparto:** `testEntradaLigera` va en `p`, porque exige que sus archivos existan. `billeteraFalsa.js` lleva cambios de pantallas y tres líneas del arnés en un solo archivo: va en `p`, y esas líneas no hacen nada hasta que `a` pone la bandera.

---

## 5 · Tiempos y aforo

| Tramo | Ficha | Real (12-dic, hora de Chicago) |
|---|---|---|
| A · SQL | 30 min | 14:13–14:16 |
| B · cliente | 80 min | 14:16–14:24; partía de la lámina sellada, ya en el árbol |
| C · arnés | 60 min | 14:24–14:35 |
| D · documentos y corpus | 35 min | 14:35–14:40 |
| Varas, revisor e informe | — | 14:35–15:30, casi todo espera de las varas |
| Ajustes del STOP-T (§0) | — | 15:57–16:10 |
| E · hasta el STOP-C: mapa, ensayo y segundo pase | — | 13-dic, 15:01–15:08 |
| E · commits y pruebas aisladas | — | 13-dic, 15:23–15:30 |

Unos 110 minutos de trabajo de las 5 h. La sesión no se cortó; la conversación se resumió dos veces: a mitad del tramo D y al llegar al STOP-C. Durante el ensayo y la Noche solo corrieron varas locales con el servidor imitado: nada tocó la base ni el remoto.

Para el tramo E: `node_modules` cuenta hoy 157 entradas, no 156. Entre ellas está `.vite-temp`, una carpeta temporal de Vite.

---

## 6 · Lo que hizo Victor

Lo del §2 y el §6 de la ficha, según Victor en su aprobación del STOP-T:

| Qué | Resultado |
|---|---|
| `db push` de `20261212200000_lle1_eventos.sql` | Hecho |
| Guiones en el SQL Editor | «LLE-1 · verificación» 7/7 · «ANU-1 · verificación» 7/7 · «ASI-1 · verificación» 10/10 |
| La llegada en el S25, cuenta nueva `prueba5`, por el lobby | Conforme |
| La llegada en el Motorola, cuenta nueva `prueba6`, por un enlace a una mesa, recargando con ella delante | Conforme |
| Los tres recordatorios, en 4173 con `test1976` | Vistos |
| «MED · 16» | Aparecen las dos cuentas |
| Deploy de `mia` con el corpus v1.9 | Hecho |
| `docs/AJILEI_ASI-1_Corpus_v1.8.md` | Borrado |

Las cuentas fueron `prueba5` y `prueba6`; la ficha decía `prueba4` y `prueba5`. **El paso 3 de la ficha, corregido (§0, 4):** se sale por «Ir al lobby» y la tarjeta de la guiada sale en la visita siguiente; tras «Aprende en dos minutos» no saldría nunca (D-4).

**Queda:** el push (tres SHA) y la comprobación en ajilei.io del §7 de la ficha. Y «Eliminar cuenta» en las de prueba, si no está hecho.

---

## 7 · Revisión fresca

### 7.1 · Primer pase, antes del STOP-T

Agente `revisor-ajilei`, contra la ficha y `0c2c361`. Cuadro íntegro.

> **Base:** `0c2c361` (= HEAD). **Árbol:** 36 archivos modificados y 23 nuevos, sin commits. Solo lectura del código: no lancé varas, builds ni vitest. El informe parcial apareció en el árbol mientras revisaba, con las varas, los tiempos y esta sección sin rellenar. Lo leí tal como estaba.

**Cuadro por punto**

| # | Punto | Veredicto | Evidencia |
|---|---|---|---|
| 1 | Alcance | VERDE | Los 59 archivos salen de un punto de la ficha. Los que no nombra están declarados en el informe §3.2 (`llegada.js`, `trozos.js`, `capMesa.mjs`, `bieRed.mjs`). `Mia.jsx`, `MiaRanura.jsx`, `PuertaGuiada.jsx`, `Lobby.jsx` y `lobby.css` no están en el diff. |
| 2 | Protegidos | VERDE | Ninguno de los 11 de `protegidos.json` en el diff. `protegidos-abiertos.json` tiene `"archivos": []`. |
| 3 | CSS aditivo | VERDE | `src/styles/llegada.css`: solo clases nuevas `lle-*`, todo `fixed`, sin `!important` y sin tocar el óvalo. |
| 4 | Dos caminos de render | NO APLICA | No toca la mesa. |
| 5 | Metros recableados | VERDE | `lle` dado de alta en `nucleo.mjs`, `orquestaCore.mjs` (tope 8) y `diagDSK.mjs`. Recordatorio apagado en los tres sitios que crean banco y en el bypass. `constancia` lo pide real y no baja nada. Ninguna referencia resellada. `anuncioIAMedir.test.js:55` filtra los `llegada_*`; `llegadaMedir.test.js` compara la lista entera contra el SQL. |
| 6 | Verdes de verdad | **ROJO** | Dos puertas de `lle.mjs` dan verde sin medir lo que dicen: R-1 y R-2, abajo. |
| 7 | Residuos | VERDE, con un pendiente | Sin `debugger` ni `console.log` temporales, sin capturas ni `.env`. `?lle=` se queda (D-10), con su huella en `testDistSinMoldes`. Pendiente: `docs/AJILEI_ASI-1_Corpus_v1.8.md` sigue en el repo; lo borra Victor antes del commit `m`. |
| 8 | Mapa archivo → commit | NO APLICA todavía | Lectura previa del propuesto: 12+12+13+10+3+9 = 59, cada archivo una vez, y el orden es el de la ficha. No vi dependencias rotas. Que cada commit construya solo: NO PUDE VERIFICAR. |
| 9 | Informe | NO PUDE VERIFICAR | Parcial: las varas están sin cifras. Lo escrito coincide con el código, salvo O-2 y lo que señalan R-1 y R-2. |

**Cuadro por decisión de la ficha**

| Punto | Veredicto | Evidencia |
|---|---|---|
| D-1 lámina sellada | NO PUDE VERIFICAR | No tengo la lámina con que comparar. En el código están los 3 s, el sonido con movimiento reducido, las dos columnas y los botones tras tocar. |
| D-2 textos de madrugada | VERDE | Los tres, letra por letra: `textos.lle.es.js:21,23,25`, con prueba en `constanciaCore.test.js`. |
| D-3 marca, disparo y borrado | VERDE | La marca va antes del `insert` en `useAuth.js`. Compara con `BONO_BIENVENIDA`. Con otro saldo suelta en el acto (`App.jsx:495-497`). «En el acto» es correcto en el código, pero la vara no lo mide (R-2). |
| D-4 sala, «Aprende», tarjeta | VERDE | `App.jsx:1108`, `:1109`, `:1143`, `:1424`. «Aprende» pone `ofrecida` en `Llegada.jsx:198`. Ver O-1. |
| D-5 recordatorio | VERDE | `App.jsx:651-654` y `:1110`. La espera tras la tarjeta o un aviso está en el código, pero ninguna puerta la mide. |
| D-6 eventos y migración | VERDE | El cuerpo es el de ANU-1 más la lista y un bloque de validación. Los cuatro van delante de `'pvp_reconexion'`. Leídos los patrones de «ANU-1» A2 y «ASI-1» A7, siguen casando. La copia comentada del guion es idéntica. Sin `constancia_recordatorio`. |
| D-7 arnés | VERDE | `comun.mjs` y `nucleo.hoyYaMarcado`, con cuatro pruebas. |
| D-8 normativos | VERDE | ECO-1 v1.4, Tutorial v1.6 y Mia v1.2, con las anteriores marcadas. INV-99 a 101 nuevas; INV-12, 50 y 87 al día. INV-30 dice 185,6: cifra NO PUDE VERIFICAR. |
| D-9 corpus v1.9 | VERDE | La copia es idéntica al byte desde «# PARTE A»; corregida la frase del cobro. |
| D-10 datos falsos | VERDE | Las seis escenas de `?lle=` las usa `lle.mjs`. |
| SQL: guion, MED-16, MED-17, MED-13 | VERDE por lectura | 34 migraciones. `npm run guiones`: NO PUDE VERIFICAR. |
| Varas del §4 y los dos controles en rojo | NO PUDE VERIFICAR | Por lectura, `mia-antes` y `se-repite` deben salir rojos por su motivo. |
| Reglas de Victor: protegidos, sin `db push` ni `git push` | Protegidos, VERDE. Sin push, NO PUDE VERIFICAR | HEAD sigue en `0c2c361`. No puedo ver el remoto ni la base. |
| Regla de Victor: solo `Edit`/`Write`/`MultiEdit` | Pendiente de aceptación escrita | El informe declara que los cuatro documentos nuevos nacieron con `cp` desde la terminal. La letra de la regla no lo permite. No toca protegidos ni editó nada existente, así que no lo cuento como ROJO. Que Victor o el rector lo acepten por escrito. |

**Los ROJO**

> Los dos son de la vara, no del producto.
>
> - **R-1 · `scripts/lle/lle.mjs:321-331` (`juzgaRegalo`).** La cabecera (`:16`) y la puerta dicen que la píldora «cuenta hasta 2.500». La aserción solo pide que no baje, que acabe en 2.500 y que salga el aviso. Un salto seco de 0 a 2.500 da verde. El número de cifras distintas (`cuadros`) se calcula y no se exige.
>   - Mínimo: exigir cifras intermedias cuando no hay movimiento reducido.
> - **R-2 · `scripts/lle/lle.mjs:476` y `:482` (`lle.vieja`).** D-3 pide que Mia se suelte «en el acto (nada de los 6 s de la lámina)», e INV-99 pone `lle.vieja` como vigilante. La puerta espera a Mia hasta 15 s (`TOPE_MIA`, `:67`) y no mira cuándo nació. Si `'sin-regalo'` siguiera contando como abierta, el tope de 6 s de `LlegadaRanura` la soltaría y la puerta seguiría verde.
>   - Mínimo: en los casos de saldo 0 y 5.000, exigir que Mia nazca antes de que ese tope pudiera soltarla.

**Defectos de producto**

> No encontré ninguno que impida el STOP-T. Dos menores, los dos deducidos leyendo:
>
> - **P-1 · `App.jsx:508` y `:651-654`.** `callada` solo se apaga con un `ok`. Si La llegada se cierra antes de que conteste `marcar_ingreso` y la respuesta es `ya_marcado` o un fallo sin reintento, la bandera se queda. Con la app abierta de un día para otro, el recordatorio del día siguiente se calla una vez. Es raro y recargar lo limpia.
> - **P-2 · `App.jsx:739`.** El código de la sala se consume al arrancar, y ahora la unión espera a «Ir a tu mesa». Quien recarga o cierra con La llegada delante pierde la invitación. El informe §3.4 dice que es «la conducta de antes», pero antes la unión salía enseguida y esa ventana era mínima. Conviene que Victor lo sepa antes de probar el enlace con `prueba5`.

**Observaciones**

> - **O-1 · La ficha se contradice, y afecta a la prueba de Victor.** El §6.3 pide pulsar «Aprende en dos minutos», reabrir la app y ver que «la tarjeta sí» sale. D-4 manda que «Aprende» ponga `ofrecida`, y con ella la tarjeta no sale nunca. El código y `lle.tarjeta` siguen D-4. Hay que corregir el paso 3, o parecerá un fallo.
> - **O-2 · «Consola limpia» no cubre igual los dos servidores.** En 4173 se recogen `pageerror` y `console.error`. En 5173 (`lle.mjs:295`), solo `pageerror`: un aviso de React en desarrollo no se vería.
> - **O-3 ·** El guarda «el control no cambió nada» no protege a `se-repite`: `cambios.push('removeItem')` (`lle.mjs:245`) corre siempre. Si el control no actuara, saldría verde y se vería igual.
> - **O-4 ·** Con marca y saldo 0, la tarjeta de la guiada puede esperar a la siguiente visita. Está declarado en el informe §3.3 y no contradice la ficha.
> - **Sin cobertura en ninguna vara:** el recordatorio con la tarjeta o un aviso de saldo delante, `callada`, la salida por el tope de 6 s y la variante «Ir a tu mesa» fuera de 360×640.
>
> **Una nota mía:** al leer el diff dejé una copia en `C:\Users\victo\AppData\Local\Temp\lle_s.txt`, fuera del repo. Se puede borrar.
>
> **Veredicto global: ROJO**, por el punto 6 (R-1 y R-2). Lo resuelven las dos aserciones de arriba y otra corrida de `diagDSK lle`, si el rector las autoriza.

### 7.2 · Qué se hizo con él

- **R-1 y R-2:** el revisor tenía razón en los dos. No se corrigieron por cuenta propia; se corrigieron con la decisión 1 de §0, y las comprobaciones nuevas se vieron en rojo (§2.1).
- **P-1, P-2, O-2 y O-3:** corregidos con las decisiones 1, 2 y 3.
- **O-1:** el paso 3 de las pruebas, corregido en §6.
- **O-4** y lo que el revisor anota sin cobertura, salvo P-1 y P-2: sin tocar.
- **Lo que el revisor aún no ha visto**, porque cambió después de su pase: `scripts/lle/lle.mjs`, `src/App.jsx`, dos comentarios de `src/screens/SalaOpciones.jsx`, `scripts/testInvariantes.test.js`, una frase de ECO-1 v1.4 §12, y en Invariantes la fila INV-100 y la de `diagDSK lle`. Lo vio en el segundo pase.

### 7.3 · Segundo pase, antes del STOP-C

El mismo agente, en una conversación nueva, sobre lo que cambió tras el primer pase, el mapa y las cifras. Cuadro íntegro.

> **Segundo pase de LLE-1, antes del STOP-C.** Base `0c2c361` (= HEAD = `origin/main` en este repo). Índice vacío: sin ningún `git add`. Árbol: 37 modificados, 23 nuevos, 1 borrado = 61 archivos. Solo lectura: no lancé varas, builds, servidores ni vitest. Me apoyo en el código y en los registros del scratchpad.

**Cuadro por punto**

| # | Punto | Veredicto | Evidencia |
|---|---|---|---|
| 1 | Alcance | VERDE | Lo cambiado tras el primer pase está en las decisiones 1 a 6 del rector. Por fecha de archivo, desde entonces en `src/` solo cambiaron `App.jsx` y `SalaOpciones.jsx`, como dice el informe §2. `Mia.jsx`, `MiaRanura.jsx`, `PuertaGuiada.jsx`, `Lobby.jsx` y `lobby.css` no están en el diff. |
| 2 | Protegidos | VERDE | Ninguno de los 11 de `protegidos.json` en el diff. `protegidos-abiertos.json`: `"archivos": []`. |
| 3 | CSS aditivo | VERDE | `llegada.css` no cambió desde el primer pase. Sin `!important`. |
| 4 | Dos caminos de render | NO APLICA | No toca la mesa. |
| 5 | Metros recableados | VERDE | `lle.sala` mide la conducta nueva de P-2 (`lle.mjs:432-441`, `:456-460`). Ningún umbral bajado ni referencia resellada. `testInvariantes.test.js:104` admite dos cifras, o tres desde el 100, y sigue exigiendo que no se repitan; hay 101 filas. |
| 6 | Verdes de verdad | VERDE | R-1 y R-2, cerrados (abajo). Leí las dos líneas de `App.jsx` cambiadas en la copia rota; la tercera rotura está en `avisoSaldoCore.js`. `lle.mjs` es idéntico al del repo. `mut_lle.txt` da rojo en `regalo`, `vieja` y `sala` por su motivo, y verde en el resto. |
| 7 | Residuos | VERDE | Sin `debugger` ni `console.log` temporales. Un solo worktree. La copia rota sigue en el scratchpad (`mut`, con un `.env.local`), fuera del repo: conviene borrarla. |
| 8 | Mapa archivo → commit | VERDE el reparto · NO PUDE VERIFICAR que cada uno construya | 12+12+13+10+4+10 = 61. Comparada con git, la lista es la misma, sin faltas ni repetidos. El orden es el de la ficha. Dependencias, abajo. Ningún SHA propio en el informe. |
| 9 | Informe | **ROJO** (menor) | Informe §4, línea 144: «36 modificados, 24 nuevos y uno borrado». Git dice 37, 23 y 1. El total, 61, es correcto. |

**Lo que pediste mirar**

| Asunto | Veredicto | Evidencia |
|---|---|---|
| P-2: ¿resucita en el arranque siguiente una invitación ya intentada? | VERDE, por lectura | Al encenderse `pedirUnion`, el código se borra sin esperar la respuesta (`App.jsx:758-759`). `lle.sala` lo mide con una unión que no sale bien: tras recargar, ni código ni segunda petición. |
| P-2: ¿y una abandonada? | VERDE, por lectura | Se borra al salir por el lobby, por «Armar una mesa» o al entrar en una sala (`:764`, `:1148-1150`), y si ya había mesa (`:742`). Solo sobrevive la que nunca se intentó: app cerrada antes de que conteste `mi_sala()` o con La llegada delante. Es lo autorizado y está dicho en el informe §3.4. |
| P-2: ¿se pierde? | VERDE, con O-1 | Recargar con La llegada delante la conserva (`lle.sala`). |
| P-2: ¿se une dos veces por este cambio? | VERDE, con O-2 | `SalaOpciones` conserva su guarda de un solo intento por montaje. Con un enlace y sin La llegada, la unión se pide como antes. |
| R-1 | Cerrado | `lle.mjs:341-342` exige 10 cifras intermedias sin movimiento reducido. `w_lle.txt` da 85 cuadros, o sea 83 intermedias. Sin contar: rojo, «0 cifras». |
| R-2 | Cerrado | `lle.mjs:513` exige que Mia nazca antes de `TOPE_MS`, leído de `LlegadaRanura.jsx:14`. El reloj corre desde que se abre la página, antes que el del tope: un arranque lento daría un rojo falso, nunca un verde falso. Medido: 126–142 ms. Roto: 6076 y 6080 ms, rojo. |
| O-2 y O-3 del primer pase | Cerradas | `console.error` también en 5173 (`:306`). `se-repite` solo cuenta si impidió el borrado (`:115`, `:320`). |
| P-1 (`callada`) | VERDE, por lectura | `App.jsx:509` y `:655` comparan el mismo formato de día. Ninguna vara lo mide; el informe lo dice. |
| ECO-1 §12, INV-100 y fila de `diagDSK lle` | VERDE | Coinciden con el código y con la vara. |
| Baja del corpus v1.8 | VERDE | Ninguna prueba la lee. Va en `m`, junto con la prueba que pasa a la v1.9. |

**Cifras del informe contra los registros**

| Cifra | Veredicto | Evidencia |
|---|---|---|
| `lle` y sus dos controles, `constancia`, `lob`, `tut puerta`, `espera`, vitest (139 / 3567) | VERDE | `w_*.txt` y `z_vitest.txt`. Los segundos cuadran con las horas. `w_lle` y sus controles corrieron después del último cambio de `App.jsx` y `lle.mjs`; `z_vitest`, después del de los documentos. |
| `cfg`, `noc`, `lec`, `anu`, `humo` | VERDE | `v_*.txt`; `humo`, 256 contextos. Son de la primera ronda, antes de P-1 y P-2; el informe lo dice. |
| `guiones` | VERDE | `f_guiones.txt`: 34 migraciones, `lle1` 7/7, `med_consultas` 19/19. |
| `eslint` 0 y `1.8b` 185,6 KiB | NO PUDE VERIFICAR | No hay registro de ninguno en el scratchpad. |
| Lo hecho por Victor (§6) | NO PUDE VERIFICAR | Solo consta su palabra en el informe. |

**Dependencias del mapa, por lectura**

> - No vi ningún commit que no construya o que rompa una prueba él solo.
> - `n` lee la migración y el banco imitado, que van en `s`. Sus pruebas no leen nada de `p`.
> - `nucleo.test.js` lee `lle.mjs`, en el mismo commit `a`.
> - Las filas INV-99 a 101 citan el modo `lle` y archivos que ya existen al llegar a `d`, y la prueba que admite tres cifras va con ellas.
> - Lo confirma la prueba aislada, pendiente.

**El ROJO y lo mínimo que lo resuelve**

> - **Punto 9 · `docs/reportes/AJILEI_LLE-1_Tanda_Informe_v1.0.md:144`:** cambiar «36 modificados, 24 nuevos» por «37 modificados, 23 nuevos». No toca código ni obliga a repetir varas.

**Observaciones (ninguna es ROJO)**

> - **O-1 · «En el mismo pintado» no es exacto siempre.** El código se gasta en `App`, aunque la pantalla de salas aún esté bajando (`App.jsx:759`). Si `mi_sala()` contesta antes que ese trozo y se recarga justo ahí, la invitación se pierde. En la base se perdía igual, porque se gastaba al arrancar. No es un retroceso.
> - **O-2 · Anterior a LLE-1 y fuera de alcance: la unión se puede repetir sola dentro de la misma visita.** Deducido leyendo, no probado.
>   - El camino: enlace, la unión falla (por ejemplo, por saldo), el jugador toca el «+» de la píldora, va a la tienda y vuelve.
>   - La tienda devuelve a `sala-opciones` (`App.jsx:1346`) sin olvidar la invitación. La pantalla se monta de nuevo y pide la unión otra vez, sin toque. Si ya hay saldo, cobra la entrada.
>   - Contradice «la invitación vive UNA visita» (A1 §4.2). La base hace lo mismo, y no sobrevive a una recarga. Para anotarlo, no para esta tanda.
> - **O-3 · Sin vara propia:** que el código se borre al salir de la pantalla antes de que conteste `mi_sala()`, y que se borre si ya había mesa. El informe §2.3 no lo nombra.
>
> **Veredicto global: ROJO**, solo por el recuento de la línea 144 del informe. En el código, las varas y el reparto del mapa no encontré ningún ROJO. Corregida esa línea, por mi parte no queda nada que frene el STOP-C; sigue pendiente la prueba aislada de cada commit.

### 7.4 · Qué se hizo con el segundo pase

- **El ROJO del recuento:** era una cuenta mal escrita en este informe. La corregí mientras el revisor aún leía, antes de recibir su cuadro; §4 ya dice 37, 23 y 1.
- **O-1:** §0, fila 2, matizada. **O-3:** anotada en §2.3.
- **O-2:** comprobada por lectura en `App.jsx` y en la base `0c2c361`, que hace lo mismo. No probada en la app. Anotada en §3, sin tocar: el rector la lleva a GEN-1 1b.
- **`eslint` y `1.8b`:** el revisor no encontró registro porque los corrí sin guardarlo. Las cifras son las que vi en pantalla.
- **Las copias `mut` y `ensayo`** del scratchpad, cada una con un `.env.local`, siguen ahí: yo no puedo borrarlas. Las borra Victor.
