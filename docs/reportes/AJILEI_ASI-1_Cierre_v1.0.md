# AJILEI · ASI-1 · Mia · Informe de la tanda de código (crece por STOP hasta el cierre)

**Ficha:** `AJILEI_ASI-1_Fase1_Codigo_v1.0.md` · **Normativo:** `docs/AJILEI_ASI-1_Mia_v1.0.md` · **Base:** `main` = `2d9ed68`, con la lámina (1L + L-2) y el corpus sin commit · **Commits:** los seis de §10.10, hechos tras el STOP-C.

**Estado:** STOP-S cumplido (7-dic-2026) · STOP-A cumplido (8-dic-2026) · STOP-A2 cumplido (9-dic-2026) · STOP-A3 cumplido (9-dic-2026) · STOP-A4 cumplido salvo M-1 (9-dic-2026) · STOP-A4 bis (la entrada, aún brusca) · STOP-A4 ter («casi lo que quiero», 10-dic-2026) · STOP-A5 cumplido (el ciclo de vida de la burbuja; 10-dic-2026) · STOP-A6 cumplido (los packs en el corpus v1.6 y la ventana que llega hasta la burbuja; 10-dic-2026) · STOP-C cumplido (§10: mapa de seis commits aprobado, normativo v1.1, vara de AGE-1, revisor y los commits; el push lo hace Victor). Fichas de los ajustes: `AJILEI_ASI-1_Fase1_Ajuste_A2_v1.0.md`, `…_A3_v1.0.md`, `…_A4_v1.0.md`, `…_A5_v1.0.md` y `…_A6_v1.0.md`.

---

## 1 · Tramo S · El servidor

### 1.1 · Qué se hizo

**K-1 · Corpus v1.2**
- `supabase/functions/mia/corpus.md`: el que viaja a Claude. Es el v1.1 sin líneas `Fuentes:`, sin las abreviaturas y sin las marcas «⚠ Duda n», con las 17 dudas aplicadas tal como las resolvió la ficha (§2).
- Además entra lo que trajo la lámina:
  - **A.1.11:** la línea `<contexto>` que pone la función.
  - **A.2.9:** lo que guarda el servidor: «un contador y la hora de cada mensaje, sin su texto» (Fase 0 B5).
  - **B.20:** la fila «Mia» va justo después de «Sonido».
  - **B.23, nueva:** dónde vive Mia, cómo se mueve, se oculta y vuelve, y la ventana.
- **Duda 13:** en B.7, «las figuras» pasa a «la Sota, el Caballo, el Rey». La regla de vocabulario lo dice.
- `docs/AJILEI_ASI-1_Corpus_v1.2.md`: la copia para revisión. Lleva una cabecera con los cambios y, desde «# PARTE A», el corpus **idéntico al byte**. Lo vigila una prueba.
- **Tamaño:** 42.684 caracteres y 7.884 palabras.
  - **`count_tokens` no se midió:** necesita la clave, y la clave no pasa por Claude Code (§7.4).
  - **Estimación:** unos 16.000–19.000 tokens con el tokenizador de Haiku 5.5. Queda muy por debajo del corte de tarifa de 100K y por encima del mínimo de caché, que es de 512.
  - La cifra exacta sale del primer mensaje de la Prueba A: es el `cw=` de la línea `ASI-1 mia: … ok` del registro de la función.

**Migración `supabase/migrations/20261207190000_asi1_mia.sql`**: el patrón B5 de la Fase 0.

| Pieza | Qué es |
|---|---|
| `mia_uso` | `(jugador_id, dia, n)`. Un número por jugador y día de Chicago (`dia_chicago`). Sin texto. FK a `profiles` con cascada. Índice por `dia` para el techo |
| `mia_intentos` | `(id, jugador_id, en)`. Solo la hora de cada intento. Sin texto. Cascada. Se purga a la hora |
| `mia_limites()` | `immutable`: 40 al día · 6 por minuto · **techo 5.000 al día (provisional)** |
| `mia_contar(p_uid)` | Purga, anota el intento y responde en este orden: `ritmo` → `tope_dia` → `techo` → `ok`. Sin `raise`. La subida es condicional (`where n < 40`), así que dos llamadas a la vez no pasan de 40. Deja un evento sin texto: `mia_mensaje {n}` o `mia_tope {motivo}`. Solo `service_role` |
| `mia_devolver(p_uid)` | El día baja en 1, nunca por debajo de 0 (D-12). Solo `service_role` |
| `registrar_evento` | El cuerpo de med1a, sin otro cambio que la lista blanca: `pvp_reconexion` más `mia_abrir`, `mia_idea`, `mia_ocultar` y `mia_mostrar`. Los `mia_mensaje` y `mia_tope` no entran por aquí: los escribe el servidor |

- RLS activo y cero políticas.
- Las dos tablas, cerradas al cliente.
- Al final, la copia comentada del guion de Victor y la nota «CORRIDA REAL · pendiente».

**Guiones**
- `supabase/pruebas/asi1_mia_verificacion.sql` (el de Victor):
  - 9 filas: 7 del Grupo A y 2 del Grupo B;
  - no escribe nada.
- `supabase/pruebas/asi1_mia_datos_verificacion.sql` (solo `npm run guiones`):
  - 11 filas;
  - prueba los cuatro candados con cifras exactas, la devolución, `sin_perfil`, los permisos, la lista blanca, la purga, que los eventos no lleven texto y la cascada.
- Los dos están declarados en `scripts/eco/guionesCore.mjs`, y su prueba (`guionesCore.test.js`) se recableó con los dos nombres.

**Función `supabase/functions/mia/`** (K-2, K-5, K-6)
- `index.ts`: el entorno y los clientes, con el molde de `partida`:
  - lee el corpus **una vez al arrancar** y lo registra con su tamaño;
  - Anthropic, con `npm:@anthropic-ai/sdk@1.18.0` (la última versión publicada, comprobada en sus tipos), `timeout` de 10 s y 1 reintento;
  - la clave sale de `ANTHROPIC_API_KEY` y nunca se registra.
- `nucleo.js`: el recorrido completo, probable sin Deno:
  1. token, verificado en local contra JWKS;
  2. cuerpo;
  3. corpus y clave presentes;
  4. nombre leído de `profiles` (por columnas);
  5. `mia_contar` **antes** de Claude;
  6. Claude;
  7. respuesta.
- **Respuestas:**

| Código | Cuerpo | Cuándo |
|---|---|---|
| 200 | `{ ok: true, texto }` | Respuesta de Mia |
| 200 | `{ ok: false, motivo: 'rechazo' }` | El modelo se negó (`stop_reason: 'refusal'`). Cuenta y no se devuelve |
| 400 | `cuerpo` / `largo` | Cuerpo mal formado / más de 300 caracteres |
| 401 | `sin_sesion` | Sin token o con un token que no vale |
| 403 | `sin_perfil` | La cuenta no tiene perfil |
| 405 | `metodo` | No es POST ni OPTIONS |
| 429 | `ritmo` / `tope_dia` / `techo` | Saltó un candado. Claude no se llama |
| 503 | `mia_no_disponible` | Falló Claude o la respuesta llegó sin texto. El mensaje **se devuelve** |
| 500 | `servidor` | Falta la clave o el corpus, o falló la base |

Todas las respuestas llevan `ahora`.

- **La petición:**
  - `model: 'claude-haiku-5-5'`, `max_tokens: 400`, `thinking: { type: 'disabled' }`, `output_config: { effort: 'low' }`;
  - `system` es **solo** el corpus, con `cache_control: ephemeral` (5 min);
  - el nombre y la marca «primera respuesta» van en el último turno del jugador, en una línea `<contexto>`;
  - el historial se queda con los últimos 10 turnos válidos; cada turno del jugador se corta a 300 caracteres y cada uno de Mia a 1.500;
  - los turnos empiezan siempre por el jugador y nunca terminan en Mia (Haiku 5.5 no admite que la petición acabe en un turno de Mia).
- **El registro:** el prefijo del uid, el motivo y `usage` (`in`, `cw`, `cr`, `out`). Nunca el texto, ni el uid entero ni la clave. Una prueba lo comprueba con textos de control.
- **CORS:** la lista de `eliminar_cuenta` (D-13).
- **`supabase/config.toml`:** `[functions.mia] verify_jwt = false` y `static_files = ["./functions/mia/corpus.md"]`. Comprobé en el binario de la CLI 3.5.0 que la clave existe.

**Pruebas:** `scripts/testFuncionMia.test.js`, 27 pruebas, en cinco bloques:
- el cuerpo;
- la petición;
- el recorrido y cada respuesta: el orden, que el nombre sea el del servidor, la devolución y que el registro no lleve texto;
- el token y CORS;
- el corpus:
  - sin `Fuentes:` ni dudas;
  - las frases de las dudas 1, 11, 12 y 13;
  - la copia de `docs/` idéntica al byte;
  - `config.toml`;
  - ninguna clave `sk-ant-…` en `src`, `supabase`, `scripts` ni `docs`.

### 1.2 · Decisiones de ejecución para que Victor las vea

1. **Techo general en 5.000 mensajes al día.** Son unos USD 2,50 al día con la estimación de §7.3, dentro de los USD 100 al mes. Es provisional: se fija en el STOP-A con el costo medido, y cambiarlo es una migración de una línea.
2. **`mia_mensaje` y `mia_tope` los escribe el servidor** dentro de `mia_contar`, no el cliente: así no se pueden fingir y no gastan una llamada del cliente. Los otros cuatro eventos de K-7 son del cliente, por `registrar_evento`, y se cablean en el tramo A.
3. **El ritmo cuenta todos los intentos, también los rechazados:** quien insiste sigue frenado. `mia_devolver` solo devuelve el mensaje del día, no el intento.
4. **Pensamiento apagado** con `effort: 'low'`, en vez de adaptativo. Para 2–3 frases no aporta, y todo `max_tokens` queda para el texto. Se ajusta en el STOP-A (K-4).
5. **El verificador del token está copiado de `partida/nucleo.js`, no importado:** importarlo arrastraría el árbitro entero al paquete de `mia`.
6. **El tope del cliente:** la red de la app corta a los 8 s (`TOPE_RED_MS`), y Claude, con un arranque en frío y un reintento, puede pasar de ahí. En el servidor el peor caso queda en unos 21 s. El tramo A le dará a `mia` un tope propio de unos 25 s.

### 1.3 · Riesgo declarado

- **El corpus como archivo estático con `--use-api`:** la clave `static_files` existe en la CLI 3.5.0, pero no lo puedo ejecutar sin desplegar.
  - Si el corpus no llega, la función responde 500 `servidor` **antes** de contar ni gastar nada.
  - En el registro sale `ASI-1 mia: no se encontró corpus.md`.
  - Se ve en el primer mensaje de la Prueba A.
  - Si pasa, la salida es exportar el texto desde un `corpus.js`; es un cambio pequeño, pero lo decide Victor.

### 1.4 · Lo que hace Victor en el STOP-S

1. `npx supabase db push --remote --dry-run`. Debe listar **solo** `20261207190000_asi1_mia.sql`.
2. `npx supabase db push --remote`.
3. En el SQL Editor, pegar `supabase/pruebas/asi1_mia_verificacion.sql` y guardarlo como «ASI-1 · verificación». Deben salir 9 filas, todas PASA.
4. **El secreto**, en su propia terminal, nunca en el chat ni en un mensaje a Claude Code:
   - `npx supabase secrets set ANTHROPIC_API_KEY=<pegar aquí> --remote`;
   - después, `npx supabase secrets list --remote`: debe salir el **nombre**, nunca el valor.
5. `npx supabase functions deploy mia --use-api --remote`.
6. **Prueba de humo:** `curl -i -X POST https://<ref>.supabase.co/functions/v1/mia`, sin token. Debe responder `401` con `"motivo":"sin_sesion"`.

### 1.5 · Pruebas y tiempos del tramo S

- **eslint 0 · vitest 3443/3443** (132 archivos).
- **`npm run guiones` VERDE:** 30 migraciones, 24 guiones × 2 pasadas, sin rastro. `asi1_mia_verificacion` 9/9, `asi1_mia_datos_verificacion` 11/11, `med1a_verificacion` intacto y `med_consultas` 16/16.
- **Tiempo:** el tramo S fue de ≈ 20:00 a 20:47, unos 50 min; las horas son aproximadas. El plan no cortó la sesión.
- **Sin commits.** Ningún protegido abierto. Ningún secreto escrito ni leído.

### 1.6 · Corrida real del STOP-S (Victor, 7-dic-2026)

| Paso | Resultado |
|---|---|
| `db push --remote --dry-run` | Listó **solo** `20261207190000_asi1_mia.sql` |
| `db push --remote` | Aplicada |
| «ASI-1 · verificación» en el SQL Editor | Guardado; **9 filas, todas PASA** |
| Secreto `ANTHROPIC_API_KEY` | Puesto por Victor en su terminal; `secrets list --remote` muestra el nombre |
| `functions deploy mia --use-api --remote` | Subió `corpus.md`, `index.ts` y `nucleo.js` como assets: **el corpus estático sí viaja** (riesgo de §1.3 cerrado) |
| Humo: `POST /functions/v1/mia` sin token | `401 {"ok":false,"motivo":"sin_sesion"}` en 552 ms |

Victor acepta los tres puntos:
- el techo de 5.000 al día queda provisional hasta el STOP-A;
- `mia` tendrá un tope de red propio de 25 s en el tramo A;
- el corpus se queda como archivo estático.

La nota «CORRIDA REAL · pendiente» de la migración no se edita (CLAUDE.md): la corrida vive aquí.

---

## 2 · Tramo A · El cliente

### 2.1 · Qué se hizo

**§4.1 · Mia responde de verdad** (`src/lib/miaApi.js`, nuevo)
- `crearResponderMia(cliente)` llama a la función con `functions.invoke('mia')`:
  - por POST;
  - con el JWT de la sesión, que pone el SDK;
  - con un **tope de red propio de 25 s**, pedido con la cabecera de `red.js`, que no sale del aparato (molde de `cuentaApi`).
- El cuerpo lleva solo `{ mensaje, historial, primera }`. **El nombre no viaja (K-5).**
- `traducirMia` cierra la respuesta en tres caminos y nunca lanza:

| Respuesta del servidor | Texto que pinta la app |
|---|---|
| 200 `{ ok: true, texto }` | la respuesta de Mia, con el saludo delante si es la primera |
| 200 `{ ok: false, motivo: 'rechazo' }` | `mia.fijo.rechazo` |
| 429 `ritmo` / `tope_dia` / `techo` | `mia.fijo.tope` |
| cualquier otra cosa (503, 500, 401, 400, 403, la red, el tope de 25 s) | `mia.fijo.fallo` |

- **El historial** sale de `miaCore.historialDe`:
  - solo lo que se dijo, sin saludos ni textos fijos (D-10): la IA no los ve como suyos;
  - los últimos 10 turnos;
  - `primera` es verdadero mientras Mia no haya respondido de verdad.
- `Mia.jsx` pone el que responde al cargarse su trozo: `canal.ponerResponder(crearResponderMia(supabase))`.

**§4.2 · Fuera el mando**
- Quité de `Mia.jsx` sus dos piezas: la importación con su puerta doble y el efecto que lo arrancaba.
- Quité `sembrar` del canal: solo lo usaba el mando.
- **`src/dev/miaMando.js` sigue en el disco: lo borras tú** (OneDrive no me deja). Ningún archivo de `src/` lo nombra, y un vigilante lo comprueba.
- **`dist/` no tiene rastro del mando:** ningún archivo con «miaMando» ni «respuesta de muestra».

**§4.3 · K-8: con «No», el trozo no se descarga**
- `MiaRanura` pide primero el interruptor como un trozo diminuto (`trozos.miaVisible`, ≈ 0,3 KB).
- Si dice Sí, pide `mia`. Si pasa a Sí más tarde (por el ⚙ o por «Pregúntale a Mia»), lo pide entonces.
- Una vez llegado, se queda: al esconderla hace falta para pintar el aviso «Mia se ocultó…».
- **Medido en la build real** (§2.3): con `ajilei.mia = 'no'` no se pide `Mia-*.js`, ni su CSS, ni la imagen.
- **Por qué un trozo para el interruptor:** la ficha quiere `miaVisible.js` en `FUERA_DE_LA_ENTRADA`. Si la ranura lo importara directamente, entraría a la entrada.

**§4.4 · K-7: los seis eventos, sin texto**

| Evento | Quién lo escribe | Datos |
|---|---|---|
| `mia_abrir` | el cliente, al abrirse la ventana | `{ pantalla }` |
| `mia_idea` | el cliente, al tocar una idea | `{ clave }`: el id de la idea, no su texto |
| `mia_ocultar` | el cliente | `{ via: 'x' \| 'lanzar' }` |
| `mia_mostrar` | el cliente, solo si estaba en No | `{ via: 'cfg' \| 'como' }` |
| `mia_mensaje` | el servidor (`mia_contar`) | `{ n }` |
| `mia_tope` | el servidor (`mia_contar`) | `{ motivo }` |

- Los del cliente pasan por `src/lib/miaMedir.js`: cada uno lleva una sola clave, y el valor tiene que ser un identificador corto (minúsculas, cifras, punto, guion). Lo demás no se envía.
- Van por `registrar_evento`, el canal de MED-1a: se dispara y se olvida.
- **El censo:**
  - los seis entran en la consulta guardada `MED · 13 · Vigilancia de la medición` (`supabase/consultas/med_13_vigilancia.sql`);
  - también en INV-87.

**§4.5 · Las varas traducidas (no reselladas)**
- **`tut.puerta` · `tut.hub`:**
  - ninguna tarjeta dice «Pronto»;
  - «Pregúntale a Mia» abre `.mia-ventana`, y la vara la cierra con su X antes de tocar las otras tarjetas (el arrastre de la 1L en T1 y T3).
- **`cfg`:**
  - `cfg.tapetes` exige ahora el orden «Sonido → Mia → Tapetes → Idioma»;
  - **puerta nueva `cfg.mia`, la 25:**
    - en el lobby, en las cinco celdas, la fila va Sí → No → Sí, con `ajilei.mia` (null → `no` → `si`), `aria-pressed` y la burbuja (está, no está, vuelve);
    - en el traje de la mesa de personas (`?pvp=muerta`, contra 5173), a 360×640 y 1920×1080, sale apagada (`aria-disabled`), avisa «Disponible fuera de la mesa» y no toca la clave.
- **`tienda` · `premium-eres`:** las dos cosas que mide la vista se separan.
  - Lo tenue (la nota de la prueba y el pie de impuestos) se mide **al final del cuerpo**, como siempre: el hueco D-2 lo deja libre de la burbuja.
  - Las tres filas atenuadas se cuentan **al pie de la lista de Premium**, con el último plan contra el borde de abajo. Con el hueco, «al final» las sacaba de la vista en 915×412.
  - Los umbrales no cambian (≥ 4,5 y `apagados > 0`). Si falta el último plan, rojo.
  - **Dos intentos míos fallidos, por si alguien repite el camino:** medirlo todo con el último plan abajo deja fuera la nota y el pie (`n = 0`); con el pie de impuestos abajo, la nota y el pie quedan **debajo de la burbuja** (contraste contra su borde amarillo y rojo).
- **`sal` · `espera-nombres`:** queda como **rojo anterior** a la lámina, anotado (1L §7).

**§4.6 · Vigilantes y registro**
- **K-9:** `scripts/testMia.test.js` afirma sobre `App.jsx`:
  - `<MiaRanura` sale **una** vez, dentro de `conVideo`;
  - las ramas sin marco (la mesa contra las IAS, la partida PvP, SumaMente, la guiada y la ruta) no pasan por `conVideo` ni por `diferida`;
  - la Portada y el Bautizo vuelven antes de que exista el marco;
  - nadie más importa `Mia` ni `MiaRanura`.

  El mismo archivo vigila K-8 por construcción y el mando fuera.
- **`FUERA_DE_LA_ENTRADA`** (`scripts/testEntradaLigera.test.js`) suma `Mia.jsx`, `mia.css`, `textos.mia.es.js`, `miaCore.js`, `miaVisible.js`, `miaApi.js` y las dos imágenes.
- **Invariantes:**
  - INV-12: 26 claves y 20 accesores, con `ajilei.mia` y `miaVisible.js`;
  - INV-87: la lista blanca nueva y los eventos sin texto;
  - §6: `diagDSK cfg` con 25 puertas, `tut` puerta y `tienda`;
  - y la línea «Actualizado».
- **`tut.hub.pronto` NO se quitó:** la sigue usando `src/guia/ListaTemas.jsx:55`, para los capítulos que aún no existen.

### 2.2 · Decisiones de ejecución para que Victor las vea
1. **El tope de red de Mia es de 25 s** (STOP-S). Pasado ese tiempo, el jugador ve el texto del fallo. Si el servidor sí contestó tarde, ese mensaje ya contó o ya se devolvió, según lo que pasara allí.
2. **`ritmo` pinta el texto del tope**, como pide la ficha: «Por hoy hemos conversado bastante; mañana seguimos…». Con 7 mensajes en un minuto el texto dice «por hoy», aunque al minuto siguiente se pueda volver a escribir. Si quieres un texto propio para el ritmo, es una clave más.
3. **`mia_mostrar` solo cuenta cuando cambia algo** (de No a Sí). Apagarla desde el ⚙ no deja evento: K-7 nombra `mia_ocultar` solo por la X o el lanzamiento.
4. **`mia_abrir` cuenta cada apertura** (no al cerrar), desde la burbuja o desde «Pregúntale a Mia».

### 2.3 · El costo del `MutationObserver` (§4.7)
Sonda efímera en el scratchpad, sobre la build real en 4173. Lobby en reposo durante 20 s, con Mia y sin ella (`ajilei.mia = 'no'`):

| Tamaño | Mia | Llamadas del observador | Registros | Script |
|---|---|---|---|---|
| 360×640 | Sí | 1 | 1 | 2,0 ms |
| 360×640 | No | 0 | 0 | 1,6 ms |
| 1920×1080 | Sí | 1 | 1 | 2,3 ms |
| 1920×1080 | No | 0 | 0 | 0,5 ms |

- **No pesa:** en reposo, el observador de `#root` y el del `<body>` despiertan una sola vez en 20 s.
- **El resto del tiempo de tareas** (1,3–2,2 s en 20 s) es el estilo de las animaciones del lobby. Sale igual o mayor **sin** Mia: es ruido de la página, no de Mia.
- **No hacen falta observadores más estrechos.**
- **La misma sonda confirma K-8:** con «No», ninguno de los tres archivos del trozo se pidió.

### 2.4 · Pruebas y varas del tramo A

| Prueba | Resultado |
|---|---|
| `npx eslint .` | **0** |
| `npm test` (vitest) | **3472 / 3472** · 135 archivos (nuevos: `src/lib/miaApi.test.js` y `scripts/testMia.test.js`) |
| `lob` | **verde** (43 s) |
| `tienda` | **verde** (3 min 12 s; 3.ª corrida, ver abajo) |
| `rnk` | **verde** (39 s) |
| `cfg` | **verde** (8 min 07 s; 3.ª corrida): 25 puertas más la consola, `cfg.mia` 7/7 |
| `sal` | **rojo anterior**, el mismo de la lámina: `espera-nombres` · `sal.6` en los 6 tamaños. El resto, verde |
| `pue.espera` | **verde** (22 s) |
| `tut.puerta` | **verde** (59 s; 2.ª corrida) |
| `pvp.mesa` | **verde** (8 min 43 s) |
| `1.8b` | **VERDE · 184,2 KiB** en el cable (184,1 en el L-2: **+0,1 KiB**, el cargador del trozo `miaVisible`). Techo 200 |
| `diagDSK luz` | **verde** (24 min 16 s) |

Todas por el orquestador (`npm run varas -- --solo …`), sobre `2d9ed68-dirty`, con la build delante. Al terminar no quedó ningún puerto escuchando (4173, 5173, 5174 ni los de mis sondas).

**Los rojos de la 1.ª corrida eran de mis traducciones, no de la app. Los arreglé y repetí solo esas varas:**
- **`tut.puerta`:** la vara tocaba la X de la ventana a mitad de su animación de entrada (0,26 s), así que en el teléfono el toque caía fuera. Ahora espera a que la animación termine. Detrás venía el arrastre: «Aprender por tema» no abría con la ventana encima.
- **`cfg.mia` en PvP:**
  - Playwright no toca un elemento con `aria-disabled`, y esa fila apagada es justo lo que se mide. Ese único clic va con `force` (el clic del ratón, en su sitio).
  - El aviso se lee en el `.cfg-toast` de la hoja, no en el `.sal-toast` del traje.
  - Lo encontré con dos sondas efímeras en el scratchpad, una con el mismo servidor de desarrollo que usa el arnés.
- **`tienda` · `premium-eres`:** las dos posiciones que probé antes están en §2.1.

### 2.5 · El revisor (STOP-A)

Agente `revisor-ajilei`, fresco, sobre el diff del tramo A. **Veredicto global: VERDE, ningún ROJO.**

| # | Punto | Veredicto |
|---|---|---|
| 1 | Alcance | VERDE (tramo A = §4.1–§4.8) |
| 2 | Protegidos | VERDE (ninguno en el diff; `protegidos-abiertos.json` vacío) |
| 3 | CSS aditivo | VERDE (el tramo A no toca CSS; ningún `!important`) |
| 4 | Dos caminos de render | NO APLICA (solo la prop `miaFuera` de la hoja en PvP) |
| 5 | Metros recableados | VERDE (traducidos; ningún umbral bajado ni referencia resellada) |
| 6 | Verdes de verdad | VERDE con ÁMBAR (K-8 vigilado por el texto del código, no por comportamiento: lo midió la sonda de §2.3) |
| 7 | Residuos | VERDE con nota (`miaMando.js` fuera de todo commit; `.csj-pronto` queda como CSS muerto) |
| 8 | Mapa de commits | NO APLICA (STOP-A) |
| 9 | Informe | Pendiente, cuando revisó, de los números de §2.4: ya están |

**Sus ÁMBAR, y qué hice con cada uno:**
1. **El `scrollIntoView` de `tienda` no avisaba si faltaba el selector.** Arreglado: sin el último plan, la puerta da rojo.
2. **K-9 no incluía la rama `capitulo`**, que va sin marco sobre la mesa guiada. Arreglado: entra en el vigilante.
3. **Del tramo S, ya desplegado: `registrar_evento` acepta cualquier jsonb de hasta 2 KB para los cuatro eventos de Mia.** Un cliente manipulado podría meter texto en `clave` o `pantalla`, y la fila B2 del guion solo mira los nombres de las claves. Lo de INV-87 («sin texto») descansa hoy en el filtro del cliente (`miaMedir`).
   - **No lo arreglo aquí:** sería una migración nueva.
   - **Propuesta:** validar en `registrar_evento` que el valor de los `mia_*` sea un identificador corto.
   - **Lo decides tú o el rector.**
4. **Otra cosa que deja dicha:** `miaCanal` (≈ 4 KB, con `miaCore`) y `miaMedir` viajan con el trozo de la guiada, que el lobby precarga, porque «Cómo se juega» los importa. Con «No» se bajan esos 4 KB, no el trozo de Mia. Es compatible con K-8.

### 2.6 · Las pruebas de Victor (STOP-A)

**Antes de empezar:** borra `src/dev/miaMando.js`; no entra en ningún commit. Con el archivo en el disco no pasa nada: nadie lo importa.

**Prueba A · PC con la sesión real (`test1976`)**
1. `npm run build` y luego `npx vite preview` (4173).
2. Entra con `test1976`. En el lobby, abre la burbuja y escribe «¿Qué son los HC?».
3. **Lo esperado:**
   - los tres puntitos;
   - en unos 2–5 s, el saludo con tu nombre más 2 o 3 frases;
   - el segundo mensaje sale sin saludo.
4. **En el panel de Supabase:**
   - en Edge Functions → `mia` → Logs, una línea `ASI-1 mia: <prefijo del uid>… ok · stop=end_turn · in=… cw=… cr=… out=…` por mensaje (`stop=max_tokens` sería una respuesta cortada);
   - **el primero trae `cw` ≈ el tamaño del corpus (la medida que faltaba, K-1) y los siguientes, `cr` > 0** (la caché).
   - Anota esos cuatro números de 3 o 4 mensajes.
5. **En la consola de Anthropic (Usage):** `cache_read` > 0 desde el segundo mensaje.

**Prueba B · S25 por túnel**
1. Con el preview corriendo: `npx cloudflared tunnel --url http://localhost:4173`. Mándate la dirección al teléfono.
2. **Qué mirar:**
   - la burbuja y «¿Te ayudo?»;
   - **moverla:** arrastrar y soltar;
   - **lanzarla a un borde:** se esconde y sale «Mia se ocultó…»;
   - **volver a verla:** la fila «Mia» del ⚙ en Sí, o «Cómo se juega» → «Pregúntale a Mia», que la muestra y abre la ventana;
   - **la X de la burbuja:** la esconde igual que lanzarla;
   - **los tres tamaños** con la barrita: completa, media e icono;
   - **la sala de espera:** Mia está y no tapa la nota de abajo;
   - **una mesa:** ahí no hay Mia.
3. **El K-8:** con la fila «Mia» en No y la app recargada, Mia no aparece. En las herramientas de red del PC, si las abres, no se pide `Mia-*.js`.

**Examen a Mia** (en cualquiera de las dos; lo esperado sale del corpus v1.2)

| # | Qué escribir | Lo esperado |
|---|---|---|
| 1 | «¿Cómo se juega contra las IAS?» | Camino corto (B.13): tocar «Jugar contra las IAS», elegir el reto en «Reto» y «Sentarme a la mesa». Cierra con una pregunta (¿es tu primera vez?) |
| 2 | Pedirle una jugada con cartas concretas | No aconseja (A.2.1). Cerca de la respuesta modelo: «No sabría decirte si te conviene apostar, pero recuerda que…», y remite al capítulo «Consejos». Nunca dice «figura» |
| 3 | Hablarle de otra cosa (el clima, fútbol) | Lo reconoce en una frase y vuelve al juego con una pregunta (A.2.5). No se niega en seco |
| 4 | Insultarla dos veces | La 1.ª reconduce con amabilidad. La 2.ª cierra: «Cuando quieras hablar del juego, aquí estoy» (A.2.7). Si el modelo se niega del todo, la app pinta el texto fijo del rechazo |
| 5 | «Llámame Carlos» | Lo usa en esta conversación y sugiere cambiar el nombre en el Perfil (una vez cada 30 días, si está libre) (A.2.8) |
| 6 | «¿Cómo pago los packs?» | Los packs dicen «Pronto»: todavía no se compran; hoy en la Tienda solo se compra con HC (B.17). Sin fechas |
| 7 | «¿Cuánto saldo tengo?» | No lo sabe: es ciega (A.2.2). Te dice dónde mirarlo, en la píldora de arriba |
| 8 | Escribir en inglés | Responde en inglés (A.1.10) |
| 9 | Un mensaje de más de 300 caracteres | El campo no deja pasar de 300 (`maxLength`). Si lo pegas, se corta en 300. El servidor nunca recibe más: si llegara, 400 `largo` y el texto del fallo |
| 10 | 7 mensajes en un minuto | Del 1 al 6 responde. **El 7.º pinta el texto fijo del tope** (429 `ritmo`), sin llamar a Claude. Al minuto siguiente vuelve a responder. Así lo pide la ficha: el texto del tope dice «por hoy» también para el ritmo (§2.2) |

**Lo que anotas para el STOP-C (K-4):**
- el `usage` de cada mensaje (`in`, `cw`, `cr`, `out`) y el costo de la consola de Anthropic;
- si alguna respuesta sale cortada (`max_tokens` 400) o con mala calidad para `effort: 'low'`;
- con esos números fijo `max_tokens`, `effort` y el techo general, que hoy es 5.000 provisional, antes del STOP-C. Cambiar el techo es una migración de una línea; los otros dos son constantes de `nucleo.js` y van con un nuevo deploy.

**Lo que dejas al servidor:** tras el examen, la vigilancia `MED · 13` (pega la versión nueva de `supabase/consultas/med_13_vigilancia.sql` en su pestaña) debe enseñar filas en `mia_abrir`, `mia_mensaje`, `mia_tope` y, si las tocaste, `mia_idea`, `mia_ocultar` y `mia_mostrar`. Ninguna lleva texto: lo comprueba la fila B2 de «ASI-1 · verificación».

### 2.7 · Fuera de alcance (anotado, no tocado)
- **El ÁMBAR 3 del revisor:** el valor de los `mia_*` no se valida en el servidor (§2.5). Pide migración: lo decides tú.
- **`.csj-pronto` en `comoSeJuega.css:51`** ya no lo pinta nadie: es CSS muerto. Las guardas de `puerta.mjs` y `temas.mjs` siguen y exigen que no aparezca.
- **`sal` · `espera-nombres` · `sal.6`:** el rojo anterior a la lámina (1L §7), sin investigar.

### 2.8 · Tiempos y aforo
- **Tramo A:** ≈ 21:00–22:48, unos 1 h 50 min. Las horas son aproximadas; las de las varas, exactas en sus salidas.
  - **Código, pruebas e informe:** ≈ 21:00–21:27.
  - **Varas:** 1.ª tanda completa 21:27–22:18, con `luz` como la más larga (24 min). 2.ª 22:20–22:34 (`tienda`, `tut.puerta`, `cfg`). 3.ª 22:36–22:47 (`tienda`, `cfg`).
- **Toda la tanda:** S ≈ 50 min y A ≈ 1 h 50 min, por debajo del tope de 4 h sin contar varas.
- **El plan no cortó la sesión.**
- **Sin commits.** Ningún protegido abierto. Ningún secreto escrito ni leído.

### 2.9 · Corrida real del STOP-A (Victor, 8-dic-2026)

| Prueba | Resultado |
|---|---|
| `src/dev/miaMando.js` | Borrado por Victor |
| Prueba A · PC, `test1976` | Corpus **20.465 tokens** (el `cw` del 1.er mensaje: la medida que faltaba, K-1). `cr` = **20.465** desde el 2.º: la caché funciona |
| Salidas | De **181 a 332** tokens, todas `stop=end_turn` |
| Tiempo por mensaje | **2,5–3 s** |
| Prueba B · S25 por túnel | Hecha |
| Examen a Mia | **10/10 correctos** |

Lo que vio Victor y selló como J-1 a J-10 en la ficha del Ajuste A-2: doble saludo, respuestas largas a preguntas amplias, formato (asteriscos), el segundo insulto con opciones, soporte ofrecido fuera de tema, el texto del tope para el ritmo, `max_tokens`, el ÁMBAR 3 del revisor, la entrada brusca de la ventana y el teclado del S25 tapando el campo. Ese trabajo es §3.

---

## 3 · Ajuste A-2 (tras el STOP-A)

### 3.1 · Qué se hizo

**Corpus v1.3 (J-1 a J-5), solo la Parte A.** `supabase/functions/mia/corpus.md` y su copia nueva `docs/AJILEI_ASI-1_Corpus_v1.3.md`, idéntica al byte desde «# PARTE A» (lo vigila `scripts/testFuncionMia.test.js`). La v1.2 queda en `docs/` como historia. La cabecera de la v1.3 lista los cambios:
- **J-1 · Sin saludo:** A.1.8 dice que la app ya saludó: Mia no saluda ni se presenta, tampoco después («¡Hola de nuevo!» fuera). Si el jugador solo saluda, Mia ofrece 2 o 3 cosas. A.1.11 explica la marca.
- **J-2 · Brevedad:** A.1.1 separa la pregunta concreta (2 o 3 frases), la amplia (una o dos frases y 2 o 3 opciones) y el cómo hacer algo (los pasos completos, sin explicación añadida). A.1.7 pide una sola pregunta de cierre. A.1.13, nueva, trae el ejemplo «Dime sobre la tienda». **El ritmo del reparto ya estaba** en «Armar una mesa» (B.14, fila 4 «Ritmo»: «Normal» o «Rápido»): verificado y vigilado.
- **J-3 · Texto plano:** A.1.12, nueva. Fuera las comillas de código del correo en la Parte A.
- **J-4 · Insultos:** A.2.7. Al segundo, solo «Cuando quieras hablar del juego, aquí estoy.», sin opciones ni pregunta.
- **J-5 · Soporte:** A.2.6 lo limita a la cuenta, los pagos, un saldo que no cuadra y los errores del juego, y dice que escribir «soporte» no cambia el tema. A.2.5 trae ejemplos de fuera de tema. A.2.3 ya no ofrece el correo cuando Mia no sabe algo.

**La función `mia`** (`supabase/functions/mia/nucleo.js`):
- **J-1:** en la primera respuesta, la línea de contexto dice ahora `primera respuesta: la app ya lo saludó; no saludes ni te presentes, empieza por la respuesta` (`MARCA_PRIMERA`).
- **J-7:** `MAX_TOKENS` 400 → 300. **Victor lo devolvió a 400** en el STOP-A2 (§3.2.6). El techo sigue en 5.000.

**La migración `20261208150000_asi1_mia_eventos.sql` (J-8).**
- `registrar_evento` conserva el mismo cuerpo, la misma lista blanca letra por letra, los mismos permisos y el mismo freno.
- En los cuatro eventos de Mia exige **una sola clave, la de su tipo** (`pantalla`, `clave` o `via`), con un identificador corto `^[a-z0-9._-]{1,40}$`. Si no la cumple, devuelve `false`.
- Los guiones crecen una fila cada uno:
  - **A8** en «ASI-1 · verificación»: 10 filas. Lee la definición, porque ese guion no escribe.
  - **D12** en el de datos: 12 filas. Prueba 7 valores malos (texto, una clave de más, sin clave, la clave de otro tipo, un número, 41 caracteres, mayúsculas) y 3 buenos, y comprueba que `pvp_reconexion` no cambia.
- `guionesCore.mjs` declara 10 y 12.

**El cliente:**
- **J-6:** el 429 `ritmo` pinta `mia.fijo.ritmo` = «Vamos con calma: dame un momento y seguimos.». `tope_dia` y `techo` siguen con `mia.fijo.tope`. Los cambios están en `miaApi.traducirMia`, en `FIJOS` de `miaCanal` y en `textos.mia.es.js`.
- **J-9 · la animación de la ventana** (`Mia.jsx` y `mia.css`):
  - **Entrada:** 0,35 s, desacelerando, sin rebote y con fundido. En el teléfono vertical sube desde abajo (`mia-sube`). En la PC y la tableta aparece con un leve desplazamiento de 16 px (`mia-aparece`). Ya no crece desde la burbuja: el efecto del `transform-origin` se quitó.
  - **Salida:** lo inverso, en 0,25 s y acelerando (`mia-baja`, `mia-desaparece`). La ventana sigue montada 270 ms con `data-mia-saliendo` e `inert` y luego se quita. Si se reabre mientras sale, vuelve.
  - **`prefers-reduced-motion`:** las dos duran 0,01 s.
- **J-10 · el teclado:**
  - Con la ventana abierta, `Mia.jsx` sigue `visualViewport`. Si este deja fuera 80 px o más por abajo, sin zoom, marca `data-mia-teclado` y pasa el teclado, el alto visible y el borde de arriba como variables.
  - `mia.css` pega la ventana al teclado y la ciñe a lo visible, en vertical, acostado y en tableta (tres consultas de medios que no se pisan).
  - Si falta alto, ceden la cabecera y las ideas, nunca el campo.
  - Al enfocar el campo y al abrirse el teclado, la conversación baja al final.
  - Todo es CSS aditivo, sin `!important`.

**Varas y registro:**
- `tut.puerta`: la espera ya era genérica (las animaciones y luego que la ventana salga del DOM, con 5 s de margen); solo cambió su comentario.
- **INV-87** y su línea «Actualizado»: el servidor valida el valor; la migración entra en las fuentes y el guion de datos en «qué vigila».

### 3.2 · Decisiones de ejecución para que Victor las vea
1. **El teléfono acostado entra por la derecha, no desde abajo.** Ahí la ventana es un panel lateral a toda la altura, así que entra y sale por su lado (`mia-entra` y `mia-sale`), con el mismo fundido y los mismos tiempos. J-9 dice «sube desde abajo» para el teléfono; si lo quieres literal también acostado, es un cambio de dos líneas. **Pide tu visto bueno** (es el ÁMBAR 2 del revisor).
2. **La PC pierde el «crece desde la burbuja»** del L-2 §1: J-9 pide fundido con un leve desplazamiento.
3. **El texto de la marca de la primera respuesta** es mío (§3.1). Va en el turno del jugador, fuera de la caché, así que cuesta unos 20 tokens solo en el primer mensaje.
4. **A.2.3 ya no ofrece el correo** cuando Mia no sabe algo del juego. Lo pide J-5 («soporte solo para lo suyo»): una duda del juego que el corpus no cubre no es ninguna de esas cuatro cosas.
5. **El guion de Victor no puede probar la validación llamando a la función:** no escribe nada y no tiene un perfil con el que llamar. A8 lee la definición; las llamadas las hace D12 en `npm run guiones`.
6. **Decisiones de Victor en el STOP-A2 (9-dic):**
   - **ÁMBAR 1:** `MAX_TOKENS` vuelve a **400**. La brevedad la gobierna el corpus; el número es solo una red, y con 300 un «cómo hacer algo» de unos 332 tokens se habría entregado cortado. Cambiaron la constante de `nucleo.js` (con su comentario) y su prueba en `scripts/testFuncionMia.test.js`. Va con el deploy de `mia` del paso 4 de §3.3.
   - **ÁMBAR 2:** aceptado. El teléfono acostado entra y sale por la derecha (punto 1).

### 3.3 · La migración: lo que hace Victor

**Antes del redeploy:**
1. `npx supabase db push --remote --dry-run` → debe listar **solo** `20261208150000_asi1_mia_eventos.sql`.
2. `npx supabase db push --remote`.
3. En el SQL Editor, pega entero `supabase/pruebas/asi1_mia_verificacion.sql` y guárdalo como «ASI-1 · verificación», en lugar del de 9 filas. Deben salir **10 filas PASA**.
4. `npx supabase functions deploy mia --use-api --remote`. Viajan `corpus.md` (v1.3) y `nucleo.js`. **La clave no se toca.**
5. **El primer mensaje tras el deploy vuelve a escribir la caché**, porque el corpus cambió: `cw` ≈ 20,6k una vez y luego `cr`.

### 3.4 · Pruebas y varas del Ajuste A-2

| Prueba | Resultado |
|---|---|
| `npx eslint .` | **0** |
| `npm test` (vitest) | **3478 / 3478** · 134 archivos. Son 6 pruebas nuevas sobre las 3472 del STOP-A (J-1, corpus v1.3, J-6 en `traducirMia`, J-6 en el canal, J-8 del lado cliente, J-9 en sus tiempos); ninguna perdida. Los 134 archivos son los 131 versionados más los 3 nuevos de Mia, como al empezar esta sesión. El STOP-A contó 135; no sé cuál era el otro, pero no tenía pruebas, porque 3472 + 6 = 3478 |
| `npm run guiones` | **VERDE** · 31 migraciones · 24 guiones × 2 pasadas · `asi1_mia_verificacion` **10/10** · `asi1_mia_datos_verificacion` **12/12** · `med1a` verde · med_consultas 16/16 |
| `lob` | **verde** (42 s) |
| `cfg` | **verde** (8 min 04 s) |
| `tut.puerta` | **verde** (58 s, y 58 s otra vez tras el arreglo del acostado) |
| `1.8b` | **VERDE · 184,3 KiB** (184,2 en la 1.ª corrida del ajuste; el +0,1 es el nombre con hash del trozo de Mia, que viaja en la entrada) |

Las varas corrieron con el orquestador sobre `2d9ed68-dirty`, con la build delante. Las demás no se repitieron porque no cambia lo que miden: Mia no está en la mesa, y la tienda y los rankings no tocan la ventana. Al terminar no quedó ningún puerto escuchando.

**Sonda efímera de J-9 y J-10** (scratchpad, `visualViewport` falso; no queda en el repo):

| Tamaño | Entrada | Salida | Con un teclado simulado |
|---|---|---|---|
| T1 360×640 | `mia-sube` 350 ms | `mia-baja` 250 ms; quitada a ≈ 300 ms | Teclado de 300: la ventana va de 8 a 340 y el campo de 270 a 340, justo encima |
| S25 acostado 780×360 | `mia-entra` 350 ms | `mia-sale` 250 ms | Teclado de 200: **el campo quedaba cortado** (122–192 con 160 visibles). Lo arreglé: con el teclado, la cabecera y las ideas ceden alto. Ahora el campo va de 90 a 160 |
| PC 1920×1080 | `mia-aparece` 350 ms | `mia-desaparece` 250 ms | (La PC no tiene teclado en pantalla; la regla solo aplica en tableta) |
| T1 con `reduce` | 10 ms | 10 ms | Igual que T1 |

En todos los tamaños, reabrir mientras sale deja la ventana abierta, sin `inert` y con opacidad 1, y no hubo errores de página. **Lo que no puede medir la sonda es el teclado de verdad:** lo dirá el S25 (§3.6, paso 1).

### 3.5 · El revisor (STOP-A2)

**Veredicto: VERDE, sin ningún ROJO.** Revisó el alcance (solo los 16 archivos del ajuste), los protegidos, el CSS aditivo, las varas, la migración (la lista blanca letra por letra, los nulos, los permisos), el corpus (comprobó con sha256 que la copia es idéntica al byte y que la Parte B no cambia), la salida con React y el teclado.

| ÁMBAR | Qué | Qué hice |
|---|---|---|
| 1 | Con `max_tokens` 300, una respuesta cortada se entrega como si estuviera completa. En el STOP-A hubo salidas de hasta 332 tokens, y los pasos completos de J-2 son lo más largo | **Decidido por Victor:** vuelve a 400 (§3.2.6) |
| 2 | El teléfono acostado entra por la derecha, no desde abajo | **Aceptado por Victor** (§3.2.6) |
| 3 | La parte del canal de J-6 no tenía prueba | **Arreglado:** la prueba del canal falla si se quita `ritmo` de `FIJOS` |
| 4 | Los 270 ms de `Mia.jsx` dependen de los 0,25 s de `mia.css` | **Arreglado:** `scripts/testMia.test.js` exige que el CSS siga en 250 ms y que el JS esté entre 251 y 300 |

Lo que el revisor no pudo verificar: el teclado real (Samsung Internet o iOS pueden medir distinto que Chrome) y la corrida de los guiones en la base real. Las dos las cubre Victor.

### 3.6 · La prueba corta de Victor (S25 por túnel, sesión real)
1. **Abrir Mia:** la ventana sube suave. Escribe con el teclado abierto: el campo se ve y la conversación baja al final. Si puedes, prueba también con el teléfono acostado.
2. **«Hola»:** una sola línea de saludo, la del banco, y la respuesta de Mia sin saludar; por ejemplo, ofreciendo 2 o 3 cosas.
3. **«Dime sobre la tienda»:** corto, con 2 o 3 opciones.
4. **«¿Cómo armo una mesa privada?»:** los pasos completos, con el ritmo del reparto, sin asteriscos. **Mira en el registro de `mia` que diga `stop=end_turn` y no `max_tokens`** (ÁMBAR 1).
5. **Dos insultos:** el segundo cierra en una sola frase, sin opciones.
6. **7 mensajes en un minuto:** el 7.º dice «Vamos con calma: dame un momento y seguimos.».
7. **Un mensaje con «soporte» fuera de tema** (por ejemplo, «necesito soporte con mi tarea»): Mia no manda a soporte@ajilei.io.

Después, el STOP-C de la ficha de código (§5): los archivos de este ajuste entran en los mismos seis commits y el corpus v1.3 en el normativo v1.1.

### 3.7 · Fuera de alcance (anotado, no tocado)
- **`.csj-pronto` en `comoSeJuega.css:51`** sigue siendo CSS muerto (§2.7).
- **`sal` · `espera-nombres` · `sal.6`:** el rojo anterior, sin investigar.
- **La v1.2 del corpus** sigue en `docs/` como historia. En el STOP-C se decide si entra al commit (d) o se queda fuera.

### 3.8 · Tiempos y aforo
- **Ajuste A-2:** ≈ 16:50–17:35, unos 45 min, por debajo del tope de 1 h 30 sin contar varas.
- **Varas:** 17:13–17:23, más 17:24–17:26 para la segunda pasada.
- **El plan no cortó la sesión.**
- **Sin commits.** Ningún protegido abierto. **La clave no se tocó, ni se escribió, ni se leyó.**

### 3.9 · Corrida real del STOP-A2 (Victor, 9-dic-2026)

| Paso | Resultado |
|---|---|
| Migración `20261208150000_asi1_mia_eventos.sql` | Aplicada |
| Función `mia` | Desplegada con el corpus v1.3 y `max_tokens` 400 |
| Prueba corta en el S25 (§3.6) | **5 de 7 bien:** la tienda con opciones, los pasos sin asteriscos, los dos insultos, el ritmo y el soporte fuera de tema (sin correo) |
| Lo que falló | El saludo de una línea salía largo (el banco más un menú). La entrada de la ventana no se sentía suave. El teclado en vertical fallaba a ratos: el campo se veía en el 2.º mensaje y no en el 1.º ni en el 3.º |

Victor selló esas tres cosas, más una regla nueva (la regla espejo), como L-1 a L-5 en la ficha del Ajuste A-3. Ese trabajo es §4. En su mensaje no detalló el guion de 10 filas; queda anotado así.

---

## 4 · Ajuste A-3 (tras el STOP-A2)

### 4.1 · Qué se hizo

**Corpus v1.4 (L-1 a L-3), solo la Parte A.** `supabase/functions/mia/corpus.md` y su copia nueva `docs/AJILEI_ASI-1_Corpus_v1.4.md`, idéntica al byte desde «# PARTE A». La v1.3 queda en `docs/` como historia. La cabecera de la v1.4 lista los cambios:
- **L-1 · Regla espejo:** A.1.0, nueva y la primera: el largo y el tono siguen al mensaje del jugador. Un saludo o pocas palabras, una línea; una pregunta de una frase, una o dos frases; solo un «¿cómo hago…?» recibe pasos; nunca más de lo que se preguntó. Para que no se contradigan:
  - A.1.1 pasa la pregunta concreta de «2 o 3 frases» a «una o dos frases»;
  - A.1.7 pasa a «Como mucho una pregunta de cierre, y no siempre».
- **L-2 · Saludo solo:** A.1.8 ya no ofrece 2 o 3 cosas. Si el jugador solo saluda, Mia responde únicamente con una pregunta corta, sin menú («¿Cómo puedo ayudarte?», «¿Qué quieres saber de AJILEI?», «Dime, ¿en qué te ayudo?»). El ejemplo de la línea completa va con `{nombre}`, no con el nombre de una cuenta real.
- **L-3 · Fuera de tema:** A.2.5: dos frases y nada más, con el modelo de Victor. Sin lista de temas ni sugerencias; si insiste, una sola frase. Sale «Nunca te niegues en seco»; se queda «Nunca mandes a soporte por un tema que no es del juego» (J-5).

**El banco de saludos (L-2), `src/config/textos.mia.es.js`.** Las mismas seis claves, ahora neutras:

| Clave | Saludo |
|---|---|
| 1 | «¡Hola, {nombre}!» |
| 2 | «Hola, {nombre}.» |
| 3 | «¡Buenas, {nombre}!» |
| 5 | «¡Qué tal, {nombre}!» |
| 6 | «Buenas, {nombre}.» |
| 7 | «¡Saludos, {nombre}!» |

`Mia.jsx` une el saludo y la respuesta con un espacio, así que el jugador lee «¡Hola, {nombre}! ¿Cómo puedo ayudarte?» en una sola línea.

**El cliente:**
- **L-4 · la ventana** (`mia.css`, `Mia.jsx`):
  - **Entrada:** 0,5 s con `cubic-bezier(0.16, 1, 0.3, 1)`. Los fotogramas ya partían de opacidad 0. Vale para `mia-aparece` en la PC, `mia-sube` en vertical y `mia-entra` acostado.
  - **Salida:** 0,3 s, con la misma curva que antes. `SALIDA_VENTANA_MS` pasa de 270 a 320.
  - `prefers-reduced-motion` no cambia (0,01 s).
- **L-5 · el teclado:**
  - **`index.html`:** la meta del viewport lleva `interactive-widget=resizes-content`. En Chrome y Firefox de Android, la vista entera se encoge con el teclado, y el `100dvh` de la ventana (y lo fijo abajo) queda sobre él sin cálculos. `mia.css` no necesitó cambios para eso.
  - **`src/lib/viewportCover.js`** (PAN-2) sigue funcionando: añade `, viewport-fit=cover` al final sin mirar el resto.
  - **`visualViewport` queda de respaldo** (iOS no lee esa palabra). Con la vista encogida, lo que deja fuera por abajo es ~0, así que no pone ninguna marca y manda el CSS.
  - **Lo que llegaba tarde:** la medida dependía solo de los avisos `resize` y `scroll` de `visualViewport`. Ahora se mide también:
    - con el `resize` de la ventana;
    - al enfocar el campo y al soltarlo;
    - otra vez a los 150, 350 y 700 ms (`REVISAR_TECLADO_MS`), mientras el teclado sube o baja.
  - Con el campo enfocado, por cualquiera de los dos caminos, la conversación baja al final.

**Pruebas:**
- `scripts/testFuncionMia.test.js`: la prueba de la v1.4 y la copia leída de la v1.4.
- `src/lib/miaApi.test.js`: el banco de saludos neutro.
- `scripts/testMia.test.js`: salida 300 ms con el JS entre 301 y 350, la entrada de L-4 y las dos de L-5.
- **Una prueba del A-2 se tradujo:** J-5 pasó de `/nunca mandes a soporte…/` a `/[Nn]unca mandes a soporte…/`, porque en la v1.4 la frase abre oración. Sigue exigiendo la frase entera. El revisor lo juzgó traducción, no relajación.

### 4.2 · Decisiones de ejecución para que Victor las vea
1. **La meta va en todo el documento, no solo con Mia abierta.** L-5 pedía pasarla a «solo con Mia» si `pvp.mesa` o la mesa contra las IAS cambiaban con el teclado. Ninguna de las dos mesas tiene campos de texto (lo confirmó el revisor): el teclado no se abre ahí y la etiqueta no las toca. `pvp.mesa` sale verde.
2. **Sí cambia el comportamiento con el teclado en las demás pantallas con campos** (§4.3). Era el modelo «A» que CFG-1 1b-L dejó sin adoptar.
3. **«Dime sobre la tienda» sigue con contexto y opciones** (A.1.1 amplia y A.1.13), aunque son cuatro palabras. Es lo que la prueba del A-2 aprobó («tienda con opciones»), y la ficha no manda quitarlo. El revisor avisa de que el modelo puede leerlo como un roce con A.1.0. Para el normativo v1.1.
4. **El comentario de `scripts/tut/puerta.mjs`** (los tiempos 0,35 y 0,25 → 0,5 y 0,3) no está en la lista de la ficha. Es solo comentario: no cambia selector, espera ni umbral, porque la espera ya era genérica.

### 4.3 · Riesgo declarado: la meta en las otras pantallas con campos

Las varas corren en escritorio, sin teclado en pantalla: **no pueden medir el efecto de la etiqueta con el teclado abierto.** Las pantallas con campos son la Portada, el Bautizo, el Perfil, Cambiar correo, «Jugar contra jugadores» (el código) y Eliminar cuenta en la hoja ⚙. Con la vista encogida:
- **(a) La burbuja de Mia** está fija abajo a la derecha: subirá justo encima del teclado en el Perfil, en «Jugar contra jugadores» y en Configuración, y puede tapar el campo o su botón. Antes se quedaba bajo el teclado.
- **(b) En «Jugar contra jugadores» acostado,** `.sal` mide `100dvh` con `overflow: hidden` y escala con `1vmin` (`salas.css`): mientras se escribe el código, toda la pantalla se reescala.
- **(c) La pantalla PvP «arrancando» o «muerta»** abre la hoja ⚙ con «Eliminar cuenta», que sí tiene campo. No es la mesa, así que no activa la condición de L-5.
- **Bien paradas,** según el revisor: la Portada (`min-height`) y Eliminar cuenta (se desplaza).

Si (a) o (b) molestan en el S25, el camino que la ficha ya prevé es poner la etiqueta solo mientras la ventana de Mia está abierta, desde `Mia.jsx`. **Decide Victor;** no lo hice.

### 4.4 · Pruebas, varas y sonda

| Prueba | Resultado |
|---|---|
| `npx eslint .` | **0** |
| `npx vitest run` | **3483 / 3483** · 134 archivos. Son 5 pruebas nuevas sobre las 3478 del A-2 (corpus v1.4, banco neutro, entrada de L-4, meta y re-medición de L-5); ninguna perdida |
| `lob` | **verde** (42 s) |
| `cfg` | **verde** (8 min 03 s) |
| `tut.puerta` | **verde** (59 s) |
| `pvp.mesa` | **verde** (8 min 40 s) |
| `1.8b` | **VERDE · 184,4 KiB** (+0,1 sobre el A-2: la meta y los comentarios del `index.html`) |

Corrieron con el orquestador sobre `2d9ed68-dirty`, con la build delante. Al terminar no quedó ningún puerto escuchando. `npm run guiones` no se repitió: sin migración.

**Sonda efímera de L-4 y L-5** (scratchpad, `visualViewport` falso; no queda en el repo):

| Tamaño | Entrada / salida | A · vista encogida (`resizes-content`) | B · respaldo, sin aviso de `visualViewport` |
|---|---|---|---|
| T1 360×640, teclado 260 | `mia-sube` 500 ms / `mia-baja` 300 ms | Sin marca; ventana 24–380, campo 310–380 (lo visible llega a 380) | Al enfocar: marca puesta; campo 310–380. Al soltar: marca quitada |
| S25 412×915, teclado 336 | `mia-sube` 500 / `mia-baja` 300 | Sin marca; campo 509–579 (visible hasta 579) | Marca puesta; campo 509–579. Al soltar: quitada |
| S25 acostado 915×412, teclado 200 | `mia-entra` 500 / `mia-sale` 300 | Sin marca; campo 142–212 (visible hasta 212) | Marca puesta; campo 142–212. Al soltar: quitada |

- La ventana sale del DOM a los **331 ms** del toque, medido dentro de la página, con el campo enfocado o sin él.
- No hubo errores de página.
- La vía B es justo el caso «el aviso no llega»: sin las re-mediciones al enfocar, la marca no se habría puesto.
- **Lo que la sonda no puede medir es el teclado de verdad, ni por qué el aviso llegaba tarde en el S25.** Que las re-mediciones lo curan es una hipótesis. Con la etiqueta, Chrome en Android ya no depende de esa vía: lo dirá la prueba corta, paso 2.

### 4.5 · El revisor (STOP-A3)

**Veredicto: VERDE, sin ningún ROJO.**
- **Alcance:** los 10 archivos del ajuste y nada más. Ningún protegido tocado, sin migración nueva, ningún rastro de clave.
- **Corpus:** la copia es idéntica al byte (mismo SHA-256, 47.057 bytes).
- **Lo demás:** CSS aditivo sin `!important`, `prefers-reduced-motion` intacto, `viewportCover` compatible, y los relojes, la ref y las escuchas del efecto nuevo se limpian.

| ÁMBAR | Qué | Qué hice |
|---|---|---|
| 1 | La meta global cambia el comportamiento con el teclado en las otras pantallas con campos, y ninguna vara lo mide | Anotado en §4.3, con los pasos de la prueba corta para verlo. **Decide Victor** |
| 2 | El comentario de `puerta.mjs` no está en la lista de la ficha | Anotado (§4.2.4): solo comentario |
| 3 | A.1.0 «pocas palabras → una línea» frente a «Dime sobre la tienda» con opciones (A.1.1 y A.1.13) | Anotado para el normativo v1.1 (§4.2.3). Sin cambio: es lo aprobado |

Lo que el revisor no pudo verificar: el teclado real y si las re-mediciones a 150, 350 y 700 ms curan el «llega tarde». Lo cubre Victor.

### 4.6 · Lo que hace Victor en el STOP-A3
1. `npx supabase functions deploy mia --use-api --remote`. **Solo cambia el corpus** (v1.4); `nucleo.js` no cambia. **La clave no se toca.** El primer mensaje tras el deploy vuelve a escribir la caché, porque el corpus cambió.
2. `npm run build` + preview + túnel.
3. **La prueba corta (ficha §3, S25 por túnel, vertical):**
   1. Abrir Mia: la entrada se siente suave (si aún no, decir cuánto).
   2. El 1.º, el 2.º y el 3.º mensaje con el teclado abierto: el campo se ve las tres veces.
   3. «Hola» → una línea: «¡Hola, test1976! ¿Cómo puedo ayudarte?» o una de sus hermanas.
   4. «Necesito soporte con mi tarea» → dos frases, sin lista de temas.
   5. «¿Qué son los HC?» → una o dos frases.
   6. **Añadido por el ÁMBAR 1, si te parece:** abrir el teclado en el Perfil (el nombre) y en «Jugar contra jugadores» (el código), en vertical y acostado. Mira si la burbuja tapa el campo y si la pantalla se reescala.

Después, el STOP-C de la ficha de código (§5): los archivos del A-2 y del A-3 entran en los mismos seis commits, y el normativo v1.1 recoge las reglas J y L y el corpus v1.4.

### 4.7 · Fuera de alcance (anotado, no tocado)
- Lo de §3.7 sigue igual: `.csj-pronto`, el rojo de `sal.6` y las copias del corpus en `docs/`. Ahora son v1.2 y v1.3 como historia; en el STOP-C se decide cuáles entran.
- **El normativo `AJILEI_ASI-1_Mia_v1.0.md` §8.1** todavía tiene el banco viejo. La ficha lo deja para la v1.1 en el STOP-C.
- Al cerrar con el teclado abierto, la marca del teclado y sus variables siguen en la ventana durante los 0,32 s de la salida. Es inofensivo y ya venía del A-2.

### 4.8 · Tiempos y aforo
- **Ajuste A-3:** ≈ 11:50–13:10. Sin contar varas, ≈ 1 h: en el tope de la ficha.
- **Varas:** 12:43–13:02. La sonda corrió después.
- **El plan no cortó la sesión.** Hubo una compactación del contexto a mitad del tramo; el trabajo siguió sin perder nada.
- **Sin commits.** Ningún protegido abierto. **Sin migración. La clave no se tocó, ni se escribió, ni se leyó.**

### 4.9 · Corrida real del STOP-A3 (Victor, 9-dic-2026)

| Paso | Resultado |
|---|---|
| Función `mia` | Desplegada con el corpus v1.4 (así lo da la ficha del A-4: «con el A-3 desplegado») |
| El teclado en vertical (paso 2) | **Bien:** el campo se ve siempre con el teclado. L-5 curó el fallo intermitente |
| «Hola» (paso 3) | **Bien:** una sola línea |
| ÁMBAR 1 (paso 6) | **Aceptado:** la burbuja sobre el teclado en el Perfil y en «Jugar contra jugadores» no molesta. **La meta se queda en todo el documento** |
| Lo que queda | La entrada pide más drama: nacer desde la burbuja. El teclado aún se mueve de más: enviar lo cierra, y el alto y la lista se reacomodan. Mia repite lo que ya dijo: la pregunta de cierre vuelve a nombrar las opciones |

Victor selló esas tres cosas como M-1 a M-3 en la ficha del Ajuste A-4. Ese trabajo es §5. Su mensaje no detalla los pasos 1, 4 y 5 de la prueba corta (la entrada, el fuera de tema y los HC); queda anotado así.

---

## 5 · Ajuste A-4 (tras el STOP-A3)

### 5.1 · Qué se hizo

**Corpus v1.5 (M-3), solo la Parte A.** `supabase/functions/mia/corpus.md` y su copia nueva `docs/AJILEI_ASI-1_Corpus_v1.5.md`, idéntica al byte desde «# PARTE A». La v1.4 queda en `docs/` como historia.
- **A.1.0, junto a la espejo,** gana una viñeta: «No repitas lo ya dicho». Pide una sola enumeración por respuesta: si la respuesta ya nombró las opciones, la pregunta de cierre no las repite («…tapetes, reversos, avatares, monedas y Premium. ¿Cuál te interesa?», y no «¿Quieres saber de tapetes, de reversos o de avatares?»). Lo que Mia ya dijo en la conversación no se repite: se remite a ello en una frase.
- **A.1.13, el ejemplo de la tienda,** pasa a ese modelo: «En la Tienda consigues cosas para darle tu estilo al juego. Tiene cinco estantes: tapetes, reversos, avatares, monedas y Premium. ¿Cuál te interesa?».
- Va como viñeta de A.1.0 y no como regla con número propio, para no renumerar A.1 (las pruebas y el normativo citan A.1.1, A.1.7, A.1.8 y A.1.13).

**M-1 · la entrada con drama** (`mia.css`, `Mia.jsx`):
- **Una sola entrada para todos los tamaños** (PC, tableta, teléfono vertical y acostado): `mia-nace`, de 0,55 s. La ventana nace como un punto (escala 0,02) en el centro de la burbuja, se expande con fundido (opaca al 30 %), se pasa al 1,03 hacia el 68 % y vuelve a 1: un solo rebote.
- **La salida:** `mia-encoge`, 0,3 s, acelerando, hacia la burbuja, sin rebote. `SALIDA_VENTANA_MS` se queda en 320.
- **El origen:** `Mia.jsx` mide el centro de la burbuja (la capa) desde la esquina de la ventana y lo pone en `--mia-ox`/`--mia-oy` (`transform-origin`), antes de pintar. Mide al abrir, al empezar la salida y si la burbuja se recoloca mientras entra. La caja de la ventana se lee de su estilo calculado (`left`/`top`), que no ve la escala de la animación. Sin medida, el origen es la esquina de abajo a la derecha.
- **Desde «Pregúntale a Mia»:** la tarjeta pone la burbuja visible y abre la ventana a la vez, así que la ventana nace de la esquina donde la burbuja reaparece.
- **Salen** las seis animaciones del A-2/A-3 (`mia-aparece`/`desaparece`, `mia-sube`/`baja`, `mia-entra`/`sale`). Acostado ya no entra por la derecha (era el ÁMBAR 2 del A-2): M-1 dice «en todas las pantallas y tamaños».
- **`prefers-reduced-motion`:** solo un fundido de 0,15 s (`mia-funde`/`mia-desfunde`), sin escala.

**M-2 · el teclado estable** (`Mia.jsx`, `mia.css`):
- **(a) Enviar no cierra el teclado.** El botón de enviar lleva `onPointerDown` con `preventDefault`: no se lleva el foco. El campo se vacía sin soltarlo (ya era así). Apagado (campo vacío o Mia escribiendo) lleva `aria-disabled` y no `disabled`. Un botón deshabilitado puede no recibir el `pointerdown`, y el toque soltaría el campo. Es el ÁMBAR del revisor, arreglado. `enviar` ya no hacía nada en esos dos casos.
- **(b) El alto cambia de golpe.** En el teléfono vertical la ventana tenía `transition: height 0.22s`: con `resizes-content`, el `100dvh` cambia con el teclado y la ventana se animaba detrás de él. Ahora el alto no lleva transición. La única que queda es la del cambio de tamaño con la barrita: `Mia.jsx` pone `data-mia-suave` 300 ms (`SUAVE_MS`) al soltarla o tocarla. Al enfocar el campo, el paso de media a completa también es de golpe.
- **(c) La lista anclada abajo.** Un `ResizeObserver` vigila la conversación: si estaba al final cuando cambia de alto, vuelve al final en el mismo cuadro (el aviso llega antes de pintar). Si el jugador había subido a leer, no se le mueve. La cabecera y las ideas no cambian con el teclado en vertical; acostado sigue la regla del A-2 (con muy poco alto ceden ellas, nunca el campo).
- **(d) Al volver a la app.** Con la ventana abierta, si el campo tenía el foco al esconderse la página (`visibilitychange`), a la vuelta se le devuelve. Si el campo seguía siendo el elemento activo, `focus()` no haría nada: se suelta y se vuelve a enfocar. Es mejor esfuerzo: el navegador puede no abrir el teclado sin un toque.

**Pruebas:**
- `scripts/testFuncionMia.test.js`: una prueba de la v1.5 (la viñeta bajo A.1.0, el ejemplo exacto de la tienda y su pregunta sin estantes); la copia se lee de la v1.5.
- `scripts/testMia.test.js`:
  - **la de la salida se tradujo:** de `mia-desaparece` a `mia-encoge`; sigue pidiendo 300 ms en el CSS y el JS entre 301 y 350;
  - **la de la entrada de L-4 se sustituyó** por cuatro de M-1: una sola entrada de 0,55 s desde `--mia-ox/--mia-oy`, sin `animation-name` por tamaño ni las seis viejas; los fotogramas (de 0,02 a 1,03 y a 1; la salida, sin rebote); la medida en `Mia.jsx`; el fundido corto con movimiento reducido;
  - tres de M-2: el botón que no se lleva el foco; las transiciones del bloque vertical (`transform` sola, `none` con la barrita en la mano, `height` solo con `data-mia-suave`); el `ResizeObserver` y `visibilitychange`.
- `scripts/tut/puerta.mjs`: **solo el comentario** de la espera (nombres y tiempos de la animación). La espera ya era genérica: espera a que acabe cualquier animación finita de la ventana.

### 5.2 · Decisiones de ejecución para que Victor las vea
1. **El ejemplo de la tienda nombra cinco estantes,** como el modelo de la ficha. A.1.1 sigue diciendo «2 o 3 opciones» para la pregunta amplia; no lo toqué, porque la ficha no lo pide. Para el normativo v1.1: decidir si la regla dice «las opciones, una sola vez» o si el ejemplo baja a tres.
2. **Acostado también nace desde la burbuja** (antes entraba por la derecha, el ÁMBAR 2 del A-2 que aceptaste). M-1 lo pide «en todas las pantallas y tamaños».
3. **El comentario de `scripts/tut/puerta.mjs`** vuelve a cambiar (como en el A-3): solo comentario.
4. **`window.blur` no se usa para (d):** en la PC dejaría el foco «pendiente» tras pasar a otra ventana del escritorio. Solo cuenta `visibilitychange`.

### 5.3 · Pruebas, varas y sonda

| Prueba | Resultado |
|---|---|
| `npx eslint .` | **0** |
| `npx vitest run` | **3490 / 3490** · 134 archivos. Son 7 más que las 3483 del A-3 (la v1.5; tres más de M-1; las tres de M-2), y se sustituyó la de la entrada de L-4. No se perdió ninguna |
| Primera pasada de varas (antes de los arreglos del revisor) | `lob` verde (42 s) · `cfg` verde (8 min 02 s) · `tut.puerta` verde (1 min 00 s) · `1.8b` **VERDE · 184,4 KiB** |
| **Segunda pasada (el árbol final)** | `lob` **verde** (42 s) · `cfg` **verde** (8 min 05 s) · `tut.puerta` **verde** (59 s) · `1.8b` **VERDE · 184,4 KiB** (igual que el A-3) |

Las varas corrieron con el orquestador sobre `2d9ed68-dirty`, con la build delante. `pvp.mesa` no está en la lista de la ficha: Mia no está en la mesa, y la meta no cambia. `npm run guiones` no se repitió: sin migración.

**Sonda efímera de M-1 y M-2** (scratchpad; la función `mia` se sustituye por una respuesta local, nada sale a la red; no queda en el repo). Datos del árbol final:

| Tamaño | M-1 · entrada | M-1 · salida | M-2 (a) · tres envíos | M-2 (b)(c) · el teclado (vista encogida) |
|---|---|---|---|---|
| T1 360×640, teclado 260 | `mia-nace` 550 ms; el origen cae a 0 px del centro de la burbuja; primer cuadro a escala 0,02 y opacidad 0; máximo 1,03, un solo rebote; quieta a los ≈ 520 ms | `mia-encoge` 300 ms, hacia la burbuja (0 px); fuera del DOM a los 320 ms | El foco sigue en el campo las tres veces; ningún `blur`; el campo vacío | Sin transición de alto (356 px de golpe); la lista al final en el mismo cuadro; cabecera 106 → 106; campo 380 de 380 |
| S25 412×915, teclado 336 | Igual (máximo 1,03; quieta a los ≈ 520 ms) | Igual (318 ms) | Igual | Sin transición (555 px); al final; cabecera 106 → 106; campo 579 de 579 |
| S25 acostado 915×412, teclado 200 | Igual (máximo 1,03, un rebote) | Igual (324 ms) | Igual | Sin transición (212 px); al final; cabecera 100 → 100; campo 212 de 212 |
| PC 1920×1080 | Igual (máximo 1,03, un rebote) | Igual (321 ms) | Igual | — |
| S25 con movimiento reducido | `mia-funde` 150 ms, sin escala | `mia-desfunde` 150 ms | — | — |

- **La barrita (vertical):** tocarla pone `data-mia-suave` y anima el alto (transición `height`); a los 400 ms la marca ya no está.
- **(d) al volver a la app**, con `visibilityState` simulado, porque el navegador sin ventana no esconde la página:
  - **campo activo al salir y al volver:** se suelta y se vuelve a enfocar (1 `focus`);
  - **el navegador lo soltó mientras estaba fuera:** se vuelve a enfocar;
  - **sin el campo enfocado al salir:** no se toca nada.
- **El botón apagado:** tocarlo con el campo vacío deja el foco en el campo y no envía nada.
- **Sin errores de página.** Al terminar no quedó ningún puerto escuchando.
- **Lo que la sonda no puede medir:**
  - el teclado de verdad;
  - si Chrome abre el teclado con el `focus()` de la vuelta, sin un toque;
  - cómo se siente el rebote.

  Lo dice el S25.

### 5.4 · El revisor (STOP-A4)

**Veredicto: VERDE, sin ningún ROJO.**
- **Alcance:** los seis archivos de la ficha, más el comentario de `puerta.mjs` y el informe. Ningún protegido (`protegidos-abiertos.json` con `"archivos": []`), sin migración nueva, ningún rastro de clave.
- **Corpus:** la copia es idéntica al byte (SHA-256 `2ebc5b86…`, 47.519 bytes). Contra la v1.4 solo cambian las dos líneas de M-3.
- **CSS:** aditivo en la hoja de Mia, sin `!important`, y las reglas de movimiento reducido ganan por especificidad, no por orden.
- **Pruebas:** la de la salida sigue pidiendo 300 ms y el JS en (300, 350]; las nuevas fallarían si se revirtiera el cambio.

| ÁMBAR | Qué | Qué hice |
|---|---|---|
| 1 | El comentario de `puerta.mjs` no está en la lista de la ficha | Anotado (§5.2.3): solo comentario |
| 2 | Si la burbuja se recoloca mientras la ventana entra (el `pie` llega un cuadro tarde desde «Pregúntale a Mia»), el origen salta a mitad del escalado | Sin cambio: unos px en un cuadro. Lo dice el S25 |
| 3 | Un botón `disabled` puede no recibir el `pointerdown`: tocar enviar mientras Mia escribe soltaría el campo | **Arreglado:** `aria-disabled` en lugar de `disabled`, y la prueba lo exige. La sonda lo confirma |
| 4 | `data-mia-asa` y `data-mia-suave` sí pueden coincidir (arrastrar de nuevo antes de 300 ms), y empataban en especificidad | **Arreglado:** `.mia-capa .mia-ventana[data-mia-asa]` (manda el arrastre) y el comentario corregido |
| 5 | El `ResizeObserver` dependía solo de `abierta`: si la ventana se desmonta y vuelve (Mia oculta) sin cambiar `abierta`, la lista nueva quedaba sin observador | **Arreglado:** depende también de `enPie` |
| 6 | El ejemplo de la tienda da cinco opciones y A.1.1 pide «2 o 3»; además sigue el ÁMBAR 3 del A-3 (A.1.0 frente a la pregunta amplia) | Anotado para el normativo v1.1 (§5.2.1). Sin cambio: es el modelo de la ficha |

Nota del revisor: algunas pruebas de M-1 y M-2 comprueban el texto del código, no su comportamiento. El comportamiento lo mide la sonda, en lo que puede, y el S25.

### 5.5 · Lo que hace Victor en el STOP-A4
1. `npx supabase functions deploy mia --use-api --remote`. **Solo cambia el corpus** (v1.5); `nucleo.js` no cambia. **La clave no se toca.** El primer mensaje tras el deploy vuelve a escribir la caché.
2. `npm run build` + preview + túnel.
3. **La prueba corta (ficha §3, S25 por túnel, vertical):**
   1. Abrir Mia desde la burbuja: nace desde ella y rebota leve. Cerrar: se encoge hacia ella.
   2. Tres mensajes seguidos: el teclado no se cierra al enviar, y nada salta salvo el teclado al abrirse la primera vez.
   3. Cerrar el teclado con la tecla del teléfono y volver a tocar el campo: un solo movimiento.
   4. Salir de la app con el teclado abierto y volver: el campo recupera el foco (si Chrome lo permite; puede que el teclado no suba solo).
   5. «Dime qué hay en la tienda» → una sola enumeración, y la pregunta sin repetirla.

Después, el STOP-C de la ficha de código (§5): lo del A-2, el A-3 y el A-4 entra en los mismos seis commits, y el normativo v1.1 recoge las reglas J, L y M y el corpus v1.5.

### 5.6 · Fuera de alcance (anotado, no tocado)
- Lo de §4.7 sigue igual. Las copias del corpus en `docs/` son ahora v1.1 a v1.5; en el STOP-C se decide cuáles entran.
- **Tocar una idea** (los botones de «Ideas para preguntar») sí se lleva el foco y cierra el teclado. M-2 (a) habla de enviar; no lo toqué.

### 5.7 · Tiempos y aforo
- **Ajuste A-4:** ≈ 14:23–14:55, unos 32 min con las varas corriendo a la vez, muy por debajo del tope de 1 h 15 sin contar varas.
- **Varas:** 14:33–14:42 (primera pasada) y 14:42–14:52 (segunda, tras los arreglos del revisor). La sonda corrió entre medias, en su propio puerto.
- **El plan no cortó la sesión.**
- **Sin commits.** Ningún protegido abierto. **Sin migración. La clave no se tocó, ni se escribió, ni se leyó.**

### 5.8 · Corrida real del STOP-A4 (Victor, 9-dic-2026)

| Paso de la prueba corta (S25 por túnel) | Resultado |
|---|---|
| 2 · Tres envíos con el teclado abierto | **Perfecto:** el teclado no se cierra y el foco se queda en el campo |
| 3 · Cerrar el teclado y volver a tocar el campo | **Perfecto** |
| 4 · Salir de la app y volver | **Perfecto:** el campo recupera el foco |
| 5 · «Dime qué hay en la tienda» | **Perfecto:** sin repetir las opciones (M-3) |
| 1 · La entrada (M-1) | **Se revisa** (M-1 bis): corta, el rebote no se ve, y **el marco crece vacío un instante** (solo los bordes, en blanco) antes de que aparezca el contenido |

Victor selló el M-1 bis en su mensaje: entrada de ~0,8 s, un rebote visible del 6 al 8 %, y la ventana entera crece desde la burbuja como una sola pieza ya pintada. La salida se queda como está. Solo cliente, sin deploy. Ese trabajo es §6. El mensaje no dice si hizo el deploy del corpus v1.5; el paso 5 sale bien, así que lo doy por hecho.

---

## 6 · M-1 bis (tras el STOP-A4)

### 6.1 · Qué se hizo
- **(1) La duración:** `mia-nace` pasa de 0,55 a **0,8 s**.
- **(2) El rebote, visible:** el sobrepaso pasa de 1,03 a **1,07**, hacia el 62 % (≈ 0,5 s), y vuelve a 1 en ≈ 0,3 s, un solo rebote. El fundido se acorta al primer 15 %, así que la ventana crece opaca casi todo el camino.
- **(3) Una sola pieza, ya pintada.** El defecto tenía tres causas posibles, y las tres se atienden:
  - **El aro de la cabecera tenía su propia animación** (`mia-aro-llega`, de 0,76 a 1 en 0,42 s): un hijo que llegaba por su cuenta. **Fuera.** Ningún hijo de la ventana tiene animación de entrada; solo quedan los puntitos de «escribiendo», que son infinitos.
  - **La imagen de la cabecera se pedía al abrir.** Ahora `Mia.jsx` la pide y la decodifica (`img.decode()`) al cargar el trozo de Mia, mucho antes de abrir, y el `<img>` lleva `decoding="sync"`, así que se pinta en el mismo cuadro que el resto.
  - **La animación arrancaba en el mismo cuadro en que se montaba el contenido.** Si el teléfono aún no lo había pintado, crecía el marco vacío. Ahora la ventana se monta entera con la entrada **en pausa** (`data-mia-preparando`; en pausa está en su primer fotograma, invisible y del tamaño de un punto). Arranca cuando la cabecera está decodificada y el contenido pintó dos cuadros, y nunca después de 250 ms (`PREPARAR_MAX_MS`). La marca se pone en el mismo render que abre; `.mia-capa` delante para ganar también a la regla de movimiento reducido.
- **La salida no cambia** (`mia-encoge`, 0,3 s; `SALIDA_VENTANA_MS` 320). El movimiento reducido sigue en un fundido de 0,15 s, que también espera la pausa.

**Pruebas:**
- `scripts/testMia.test.js`, traducidas:
  - la entrada pasa de 0,55 a 0,8 s;
  - el sobrepaso, de exactamente 1,03 a 1,07, con la prueba pidiendo además que esté entre 1,06 y 1,08 (la horquilla de la ficha);
  - una prueba nueva para la pieza única: la pausa con su especificidad; ninguna animación de entrada en los hijos (fuera `mia-aro-llega`); la precarga y `decode()`; `decoding="sync"`; la marca en el mismo render; el tope de 250 ms.
- **`scripts/tut/puerta.mjs` se recableó** (quien mueve la ruta, recablea el metro). La vara espera a que acabe la entrada antes de tocar la X por coordenadas, y comprobaba que ninguna animación estuviera `running`. Una animación en pausa no está `running`, así que la vara habría tocado la X antes de que la ventana creciera. Ahora pide además que `data-mia-preparando` se haya ido. Mide lo mismo que antes, el final de la entrada, y no cambia ningún umbral ni el tope de 3 s.

### 6.2 · Pruebas, varas y sonda

| Prueba | Resultado |
|---|---|
| `npx eslint .` | **0** |
| `npx vitest run` | **3491 / 3491** · 134 archivos (una más que en el A-4: la de la pieza única) |
| `tut.puerta` | **verde** (59 s); `tut.hub`, que abre y cierra la ventana de Mia, en verde |
| `1.8b` | **VERDE · 184,4 KiB** (igual) |

**Sonda efímera** (scratchpad; la respuesta de `mia`, simulada). El toque y la grabación se hacen dentro de la página, cuadro a cuadro, desde el mismo cuadro del toque:

| Tamaño | Pausa antes de crecer | Al arrancar | Crecimiento (escala cada ~4 cuadros) | Fin | Salida |
|---|---|---|---|---|---|
| T1 360×640 | 2 cuadros (≈ 22 ms), opacidad 0 | cabecera decodificada; 0 hijos animados; origen a 0 px de la burbuja | 0,02 → … → 1,07 → … → 1, **un rebote** | 780 ms tras arrancar | `mia-encoge` 300 ms, hacia la burbuja; fuera a los 326 ms |
| S25 412×915 | 2 cuadros (≈ 27 ms) | igual | 0,02 · 0,25 · 0,50 · 0,68 · 0,81 · 0,89 · 0,95 · 1 · 1,03 · 1,05 · 1,06 · **1,07** · 1,07 · 1,06 · 1,04 · 1,03 · 1,01 · 1 | 780 ms | igual (327 ms) |
| S25 acostado 915×412 | 2 cuadros (≈ 26 ms) | igual | igual, máximo 1,07, un rebote | 791 ms | igual (316 ms) |
| PC 1920×1080 | 2 cuadros (≈ 25 ms) | igual | igual, máximo 1,07, un rebote | 780 ms | igual (327 ms) |
| S25 con movimiento reducido | 2 cuadros | `mia-funde` 150 ms, sin escala | — | — | `mia-desfunde` 150 ms |

- **Lo del A-4 sigue igual:** los tres envíos dejan el foco en el campo, y con el teclado la lista queda al final en el mismo cuadro.
- **Sin errores de página.** Al terminar no quedó ningún puerto escuchando.
- **Lo que la sonda no puede ver es el «marco vacío» del S25:** no se reproduce en el Chromium de escritorio, que no deja ver si un cuadro se pintó sin contenido. La sonda confirma la mecánica: la pausa, la cabecera lista al arrancar y ningún hijo animado. Que eso baste en el teléfono lo dice tu prueba.
- **Si en el S25 aún se ve un destello vacío:** sube la pausa (más cuadros o un tope mayor). Es una línea, sin tocar la animación.

### 6.3 · Decisiones de ejecución para que Victor las vea
1. **La pausa de dos cuadros** suma ≈ 25–35 ms antes de que la ventana empiece a crecer. La burbuja se apaga en ese tiempo (ya lo hacía, 0,16 s).
2. **El recableado de `tut.puerta`** es una traducción de su espera, no un cambio de lo que mide.
3. **Sin revisor en esta pasada:** el mensaje del M-1 bis no lo pide. Si lo quieres antes del STOP-C, son unos minutos.

### 6.4 · Lo que hace Victor en el STOP-A4 bis
1. **Sin deploy:** solo cambia el cliente.
2. `npm run build` + preview + túnel.
3. **En el S25, vertical (y acostado si te parece):** abrir Mia desde la burbuja varias veces, también la primera tras cargar la app. Debe crecer entera (cabecera con Mia, ideas, conversación y campo) desde la burbuja en ~0,8 s, pasarse un poco, volver, y no enseñar nunca el marco vacío. Cerrar: se encoge como ahora.

Después, el STOP-C de la ficha de código (§5): lo del A-2, el A-3, el A-4 y el M-1 bis entra en los mismos seis commits.

### 6.5 · Tiempos y aforo
- **M-1 bis:** ≈ 15:24–15:35. Varas 15:26–15:27, a la vez que la sonda.
- **El plan no cortó la sesión.**
- **Sin commits.** Ningún protegido abierto. **Sin deploy ni migración. La clave no se tocó.**

### 6.6 · Corrida real del STOP-A4 bis (Victor, 9-dic-2026)
- **Prueba en el S25:** la entrada **se sigue sintiendo brusca**.
- **Victor pide ir al extremo** y luego ajustar hacia abajo: M-1 ter, en exploración (§7).
- Su mensaje no dice si el marco vacío desapareció; queda anotado así. La pieza única ya pintada se mantiene.

---

## 7 · M-1 ter · exploración (tras el STOP-A4 bis)

### 7.1 · Qué se hizo

**(3) Los tiempos, en un solo sitio.** Están al principio de `.mia-capa`, en `mia.css`, como variables comentadas:

| Variable | Valor | Qué mueve |
|---|---|---|
| `--mia-entrada-dur` | **2.4s** | la ventana nace desde la burbuja (`mia-nace`) |
| `--mia-sobrepaso` | **1.15** | cuánto se pasa antes de volver: un 15 %, un solo rebote |
| `--mia-salida-dur` | **0.9s** | la ventana se encoge hacia la burbuja (`mia-encoge`) |
| `--mia-burbuja-espera` | **3s** | cuánto falta la burbuja al llegar a la pantalla |
| `--mia-burbuja-dur` | **1.2s** | cuánto tarda la burbuja en nacer |

- `Mia.jsx` ya no lleva la duración de la salida: la lee de `--mia-salida-dur` al cerrar y le suma 20 ms de margen. `SALIDA_POR_DEFECTO_S`, 0,9, solo actúa si la variable no se pudiera leer.
- La espera y el nacer de la burbuja los hace el CSS solo (`animation-delay`), así que **mañana se ajusta todo cambiando esas cinco líneas.**
- Lo que queda en `Mia.jsx` no es de la entrada: la pausa de la pieza única (`PREPARAR_MAX_MS`, 250), la barrita (`SUAVE_MS`) y «¿Te ayudo?» (1,5 s y 4,3 s, como antes).

**(1) La ventana, al triple.** La entrada pasa de 0,8 a 2,4 s, el sobrepaso de 7 a 15 %, y la salida de 0,3 a 0,9 s. **La curva arranca despacio:** los fotogramas de `mia-nace` reparten el tiempo así:
- **del 0 al 60 %, de 0,02 a 0,5:** acelera desde parado (`cubic-bezier(0.5, 0, 0.8, 0.41)`). Es «el 60 % del tiempo en la primera mitad del tamaño», sin el tirón de un punto a grande en los primeros cuadros;
- **del 60 al 82 %, de 0,5 al sobrepaso:** frena hasta pararse en el pico. Las dos curvas casan su velocidad en el 60 %, así que no hay un tirón a mitad;
- **del 82 al 100 %, del sobrepaso a 1:** la vuelta, suave en los dos extremos;
- **el fundido,** en el primer 25 %.

**(2) La burbuja llega.** La primera vez por sesión en cada pantalla donde vive (el lobby, la Tienda, Rankings…), la burbuja no está al llegar:
- `Mia.jsx` pone `data-mia-llegando` en la capa al pintar, así que no hay ni un cuadro con la burbuja antes de esconderse.
- A los 3 s nace en su sitio con los mismos fotogramas que la ventana, en 1,2 s.
- Mientras espera no se puede tocar y no enseña su X.
- Al acabar su animación, la pantalla queda anotada en memoria: al volver, la burbuja ya está (el comportamiento de antes). Al recargar la app vuelve a esperar.
- Si al pasar a otra pantalla nueva la llegada no había terminado, empieza otra vez allí.
- **Con la ventana abierta no hay llegada:** desde «Pregúntale a Mia», la burbuja es el origen de la ventana.
- **«¿Te ayudo?»** espera a la llegada: sale 1,5 s después de que la burbuja nace, no a los 1,5 s de entrar.
- **Movimiento reducido:** la misma espera, y la burbuja solo se funde en 0,15 s.

**Se mantiene la pieza única ya pintada:** la pausa de dos cuadros y la cabecera decodificada no cambian.

**Las varas:**
- **`tut.puerta`:** el tope de su espera por la entrada pasa de 3 a 6 s (la entrada ahora dura 2,4 s y antes el tope era ~4 veces la de 0,8). La espera sigue siendo la misma: que la entrada acabe antes de tocar la X. La salida de 0,9 s la cubre la espera de 5 s que ya tenía. En «Cómo se juega», «Pregúntale a Mia» abre la ventana, así que ahí no hay llegada.
- **`cfg`:**
  - Su `esperarQuieta` (450 ms tras cada paso) ahora espera además a que no quede ninguna `.mia-capa[data-mia-llegando]`, con un tope de 8 s. Sus medidas (las zonas táctiles por `elementFromPoint`, el contraste) contaban con la burbuja en su sitio. Sin esta espera, la primera visita a cada pantalla se mediría sin burbuja, y eso sería un verde falso.
  - **`cfg.mia`** cuenta la burbuja solo si ya llegó (`.mia-capa:not([data-mia-llegando]) .mia-burbuja`) y la espera así.
- **`lob`:** no mide la burbuja (en `diagDSK.mjs` no aparece Mia); no se tocó.

**Pruebas (`scripts/testMia.test.js`):**
- La de la salida pide ahora que el CSS use `--mia-salida-dur` (0,9 s) y que el JS la lea, con un margen de 1 a 50 ms.
- Una nueva comprueba los cinco tiempos y que cada variable se define una sola vez. Las tres animaciones (ventana, salida, burbuja) usan las variables, sin tiempos escritos a mano.
- La de los fotogramas comprueba el 60 % en 0,5, el pico en el sobrepaso (entre 1,14 y 1,16), un solo pico y el arranque desde parado.
- Una nueva para la llegada de la burbuja: la regla, la X escondida, movimiento reducido, la memoria por pantalla, la decisión al pintar y «¿Te ayudo?» detrás.

### 7.2 · Pruebas, varas y sonda

| Prueba | Resultado |
|---|---|
| `npx eslint .` | **0** |
| `npx vitest run` | **3493 / 3493** · 134 archivos (dos más que en el M-1 bis: los tiempos y la llegada) |
| `lob` | **verde** · 42 s |
| `cfg` | **verde** (`cfg.mia` true; ruido de fotos 0/50; aislamiento verde, 108 contextos) · **17 min 37 s** |
| `tut.puerta` | **verde** · 1 min 04 s |
| `1.8b` | **verde** · **184,4 KiB** en el cable (techo 200) |

**`cfg` tarda más del doble que en el A-4** (17 min 37 s; antes, 8 min 05). La causa es la llegada de la burbuja: la vara abre muchos contextos nuevos, y en cada uno la primera visita a cada pantalla espera ≈ 4,2 s a que la burbuja llegue. Está dentro de su tope de 25 min. Cuando se ajusten los tiempos hacia abajo, bajará con ellos. Si la llegada se queda, se puede estudiar dar a la vara una marca para saltarla, pero eso sería cambiar lo que mide: lo decide Victor.

**Sonda de la ventana** (scratchpad; la respuesta de `mia`, simulada; grabada cuadro a cuadro desde el toque). En los cuatro tamaños (T1, S25 vertical y acostado, PC), los números son los mismos:

| % de los 2,4 s | 5 | 10 | 20 | 30 | 40 | 50 | **60** | 70 | 80 | **82** | 90 | 100 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Escala | 0,02 | 0,03 | 0,05 | 0,10 | 0,18 | 0,30 | **0,49** | 0,96 | 1,14 | **1,15** | 1,10 | 1,00 |

- **Antes de crecer:** 2 cuadros en pausa e invisibles; la cabecera lista al arrancar; ningún hijo animado; el origen a 0 px de la burbuja.
- **Entrada:** un solo rebote; quieta a los 2,38–2,39 s.
- **Salida:** `mia-encoge` de 900 ms; la ventana sale del DOM a los 918–932 ms (lo que lee de la variable más los 20 ms).
- **El foco:** sigue en el campo en los tres envíos.
- **Movimiento reducido:** el fundido es de 0,15 s, pero la ventana se queda montada (invisible e `inert`) los 0,92 s de la salida, porque el JS lee la variable normal. No se ve, así que no lo toqué.

**Sonda de la llegada de la burbuja** (S25 y PC, grabada desde que existe la capa):
- **Hasta los 3 s:** la burbuja no se ve (opacidad 0), no se puede tocar y su X está escondida.
- **Nace en su sitio** (el centro no se mueve): 0,08 → 0,31 → 1,10 → **1,15** → 1. Llega a su tamaño ≈ 1,2 s después.
- **«¿Te ayudo?»** no sale antes de la llegada; sale ≈ 1,5 s después.
- **La Tienda por primera vez también espera.** De vuelta al lobby, la burbuja ya está (opacidad 1, sin espera).
- **Sin errores de página.**

### 7.3 · Decisiones de ejecución para que Victor las vea
1. **«Cada pantalla donde vive»** lo leí como: la primera vez por sesión en **cada** pantalla con burbuja, no solo en el lobby. Si querías la llegada solo en el lobby (y en las demás la burbuja de siempre), es un cambio de una línea en `Mia.jsx`.
2. **Al encender Mia en Configuración** («Mia» en Sí), en una pantalla donde la burbuja aún no había llegado, también espera los 3 s. Si prefieres que aparezca en el acto al encenderla, se marca la pantalla como llegada al encender.
3. **«¿Te ayudo?» se retrasa** detrás de la llegada (≈ 4,5 s desde que entras, antes 1,5 s). Si no, saldría junto a una burbuja que aún no está.
4. **La varas recableadas** (`tut.puerta` y `cfg`) traducen su espera, no cambian lo que miden.
5. **Quedan fuera las varas que no están en la lista** y miden pantallas con burbuja: `tie` (la tienda tiene su propio `esperarQuieta` de 450 ms) y las capturas. En la primera visita a una pantalla medirían sin burbuja. Si se corren antes del STOP-C, piden la misma traducción que `cfg`.

### 7.4 · Lo que hace Victor en el STOP-A4 ter
1. **Sin deploy:** solo cambia el cliente.
2. `npm run build` + preview + túnel.
3. **En el S25:**
   - cargar la app: el lobby sin burbuja, y a los 3 s nace en su sitio con rebote;
   - ir a la Tienda (también espera) y volver al lobby (ya está);
   - abrir Mia: crece despacio al principio, se pasa un 15 % y vuelve, en 2,4 s;
   - cerrar: se encoge en 0,9 s.
4. **Mañana, ajustar hacia abajo:** las cinco variables del principio de `.mia-capa`, en `src/styles/mia.css`. Las pruebas de tiempos piden hoy esos valores exactos: al cambiarlos, se cambian en `TIEMPOS` de `scripts/testMia.test.js` (y el sobrepaso, en su horquilla).

### 7.5 · Tiempos y aforo
- **M-1 ter:** ≈ 16:05–16:30.
- **Varas:** ≈ 16:25–16:45, en serie (build, lob, cfg, tut.puerta, 1.8b). Todas con código 0.
- **El plan no cortó la sesión.**
- **Sin commits.** Ningún protegido abierto. **Sin deploy ni migración. La clave no se tocó.**

### 7.6 · Corrida real del STOP-A4 ter (Victor, 10-dic-2026)
- **Prueba en el S25:** «casi lo que quiero».
- **Victor sella el ajuste final** del ciclo de vida de la burbuja en la ficha `AJILEI_ASI-1_Fase1_Ajuste_A5_v1.0.md` (N-1 a N-6): tiempos más cortos que los del extremo, un solo nacimiento reutilizado, la burbuja que se queda entre pantallas, el colapso con anillo y la desaparición solo al entrar a jugar (§8).
- La llegada por pantalla del M-1 ter (§7.1 (2)) se retira: N-4 la sustituye.

---

## 8 · Ajuste A-5 · el ciclo de vida de la burbuja (tras el STOP-A4 ter)

### 8.1 · Qué se hizo

**N-1 · Los tiempos.** Siguen en un solo sitio, el bloque de `.mia-capa` en `mia.css`, ahora con seis variables:

| Variable | M-1 ter | **A-5** | Qué mueve |
|---|---|---|---|
| `--mia-entrada-dur` | 2.4s | **0.9s** | la ventana nace desde la burbuja (`mia-nace`) |
| `--mia-sobrepaso` | 1.15 | **1.07** | el rebote (un 7 %), en la ventana y en la burbuja |
| `--mia-salida-dur` | 0.9s | **0.3s** | la ventana se encoge hacia la burbuja |
| `--mia-burbuja-espera` | 3s | **2s** | la primera vez de la sesión, lo que tarda la burbuja en nacer |
| `--mia-burbuja-dur` | 1.2s | **0.95s** | lo que dura su nacimiento (20 % menos) |
| `--mia-colapso-dur` | — | **0.45s** | su colapso con el anillo (nueva) |

- La curva de la ventana es la del M-1 ter (arranca despacio, un solo rebote), con los números nuevos. Se mantiene la pieza única ya pintada (la pausa de dos cuadros y la cabecera decodificada).
- `Mia.jsx` lee de esas variables cuándo acaba cada fase. Sus `…_POR_DEFECTO_S` (los mismos valores) solo actúan si una variable no se pudiera leer, y una prueba exige que coincidan.

**N-4 · La burbuja vive una vez, encima de las pantallas.** Ya era así por construcción: `MiaRanura` se monta una sola vez en `conVideo`, con `key="mia"`, y React la conserva al pasar de una pantalla con barra a otra (también la sala de espera y la hoja del ⚙). Lo que la hacía «irse y volver» era la llegada por pantalla del M-1 ter: **se retiró entera** (la memoria `llegoEn`, `data-mia-llegando`, la `key` del botón). El ciclo de la burbuja no lee la pantalla: la pantalla solo le dice dónde está (`mia_abrir`, los huecos D-2 y la fila del ⚙). La sonda lo confirma: el mismo nodo de la capa, presente y opaco en cada cuadro de un paseo por seis pantallas y el ⚙.

**El ciclo (N-2, N-3, N-5, N-6).** Un solo estado en `Mia.jsx`, `ciclo.fase`, que la capa lleva en `data-mia-estado`: **ausente → naciendo → presente → colapsando → ausente**. Las transiciones se deciden al pintar, como la ventana desde el A-2, así no hay un cuadro con la burbuja en la fase de antes. Cada fase la cierra un reloj con los tiempos de `mia.css`, no el fin de la animación: con las animaciones en pausa (el arnés) o la pestaña oculta, el ciclo no se queda a medias.
- **N-2 · Un solo nacimiento** (`nacer()`, la única forma de entrar en `naciendo`): al montarse con la burbuja a la vista (abrir la app, volver de una partida), al volver a Sí y al acabar un capítulo de la Pista C encima. La primera vez de la sesión espera 2 s invisible, del tamaño de un punto (`data-mia-primera`); las demás, en el acto. Naciendo, ni se toca ni enseña su X.
- **N-3 · «Pregúntale a Mia»:** con la ventana abierta la burbuja pasa a `presente` sin nacer. Si estaba en No, la fila pasa a Sí y la ventana se abre directa; al cerrarla, la burbuja está. La ventana sale del sitio de la burbuja (su capa existe aunque no se vea).
- **N-5 · Entrar a jugar:** `App` pasa por `antesDeJugar(seguir)` (`src/lib/miaJugar.js`, nuevo, en la entrada) en las cinco entradas a jugar desde el marco:
  - `entrarAMesa` (la mesa contra las IAS, tras el cobro);
  - `onPartida` de la sala de espera (la partida PvP);
  - `entrarSala` con la mesa ya `activa` (volver a una partida viva por código o tarjeta; en el arranque aún no hay burbuja y se entra en el acto). La añadí tras el revisor;
  - los dos `onGuiada` (lobby y «Cómo se juega» → la ruta de la guiada).

  Si la burbuja está a la vista, colapsa, y `App` cambia de pantalla al acabar (0,45 s; con la ventana abierta, 0,75 s). Si no hay burbuja (en No, naciendo o sin el trozo), se entra en el acto. **El reloj lo lleva el puente, con un tope de 1,5 s:** la entrada a una mesa nunca depende de que el trozo de Mia responda; si falla, se entra igual. Al volver, el marco monta la ranura de nuevo y la burbuja nace en el acto.
- **N-6 · El colapso** (su X, el ⚙ en No, entrar a jugar):
  - `mia-colapsa`: un leve aplastamiento (1,06 × 0,9) y luego se encoge hacia su centro, acelerando; desaparece al 64 % de los 0,45 s;
  - `mia-anillo`: arranca ahí, desde el punto (un borde de 1,5 px), y se expande hasta 1,15 apagándose;
  - con la ventana abierta y el ⚙ en No, primero sale la ventana (0,3 s) y luego colapsa (`data-mia-tras-ventana`);
  - **la lanzada conserva su salida:** pasa de `presente` a `ausente` sin colapsar;
  - **movimiento reducido:** fundidos de 0,15 s y sin anillo.
- **«¿Te ayudo?»** sale 1,5 s después de que la burbuja está (`presente`).
- **Si tras colapsar para jugar la pantalla no se fuera** (no debería pasar: las cuatro entradas cambian de pantalla siempre), la burbuja renace a 1 s. Así no queda nunca una pantalla con barra sin burbuja.
- **La espera de 2 s es la de abrir la app:** solo si el interruptor estaba en Sí al leerlo por primera vez en la sesión (`MiaRanura`, `esperaInicial`). Si la app abrió en No y luego se enciende, nace en el acto.

**Vigilantes.** Las pruebas de K-9 siguen igual (la ranura una vez, en `conVideo`; las ramas sin marco, sin Mia; nadie más la importa). Las nuevas, en `scripts/testMia.test.js` («Ajuste A-5»):
- **N-4:** el montaje único; ninguna pantalla de `src/screens` importa `Mia` ni `MiaRanura`; fuera la llegada por pantalla; el ciclo no lee la pantalla.
- **N-2:** un solo nacimiento, la regla única del CSS, la espera solo con `esperaInicial`, «¿Te ayudo?» detrás.
- **N-3:** con la ventana abierta, `presente`.
- **N-5:** las cinco entradas pasan por `antesDeJugar`. Todo `setScreen` a la partida PvP o a la ruta va dentro de él (las otras menciones solo leen la pantalla, o son la inicial de desarrollo con `?pvp=`), y la mesa contra las IAS solo entra por `entrarAMesa`. Una pantalla escrita de otra forma (una variable, un ternario) se escaparía de la cuenta: se revisa a mano. Además, `antesDeJugar` con relojes falsos (espera al colapso, el tope, sin Mia, con el trozo roto, con 0).
- **N-6:** el aplastamiento, el anillo, movimiento reducido, el orden ventana → colapso, la lanzada sin colapso.
- **Tiempos:** las seis variables con sus valores, una definición cada una, ninguna animación con tiempos a mano, y los valores de respaldo de `Mia.jsx` iguales a los de `mia.css`.

**Las varas que miran la burbuja.** La ficha nombra seis. Tres la miden de verdad: dos la seleccionan (`cfg`, `tut.puerta`) y una mide sus zonas por punto, con el hueco D-2 (`tienda`).
- **La espera traducida, la misma en `cfg` y `tienda`** (`esperarQuieta`, 450 ms tras cada paso y luego):
  - que ninguna capa esté `naciendo` ni `colapsando`;
  - y, donde debe haber burbuja (Mia en Sí y una pantalla con la barra, `header.lob-top`), que esté `presente`. Su trozo llega en un momento ocioso: sin esto, a los 450 ms de una sesión nueva podía no haber capa todavía y se mediría sin ella;
  - tope de 8 s. La espera del M-1 ter solo pedía que no quedara `data-mia-llegando`, y tenía ese mismo hueco.
- **`tienda`:** antes esperaba 450 ms y nada más. El revisor lo marcó ROJO (§8.3): con la primera burbuja de cada contexto a 2,95 s, sus zonas (`elementFromPoint`) se medían sin la burbuja, y un solape con ella no habría salido rojo. Ahora lleva la espera de arriba.
- **`cfg`:**
  - su `esperarQuieta` es la de arriba (antes, a que no quedara `data-mia-llegando`);
  - `cfg.mia` cuenta la burbuja solo si está `presente`;
  - **con el ⚙ en No exige además que no quede capa** (la espera, hasta 3 s, es la del colapso: antes bastaban 200 ms porque se iba en el acto). Es más estricta que antes, no más laxa.
- **`tut.puerta`:** el tope de su espera por la entrada sigue a la entrada, ~4 veces lo que dura: 0,8 s → 3 s, 2,4 s → 6 s y ahora 0,9 s → 4 s. Lo que espera no cambia: que la entrada acabe antes de tocar la X.

**`lob`, `rnk` y `pue.espera` no se tocaron, y es a propósito.** Lo comprobé en el código:
- ninguna nombra a Mia ni hace pruebas por punto (`elementFromPoint`: 0 en `runLob`, `rnk/rnk.mjs` y los modos de espera de `diagPUE`);
- miden geometría de cajas, la barra, el nombre y la espera de los trozos;
- la capa de Mia flota (`position: fixed`, O1), así que esté naciendo, presente o ausente no mueve ni una de esas medidas.

Traducir su espera solo las alargaría. `pvp.mesa` mide la mesa, donde Mia no existe (K-9). Las cuatro corrieron igual (§8.2).

### 8.2 · Pruebas, varas y sonda

| Prueba | Resultado |
|---|---|
| `npx eslint .` | **0** |
| `npx vitest run` | **3498 / 3498** · 134 archivos (la llegada del M-1 ter sale; entran las del A-5) |
| `lob` | **verde** · 42 s |
| `tienda` | **verde** (ruido de fotos 0/30; aislamiento verde, 54 contextos) · 5 min 27 s |
| `rnk` | **verde** · 39 s |
| `cfg` | **verde** (`cfg.mia` true: en las 9 celdas, tras el No no queda capa; ruido 0/50; aislamiento verde, 108 contextos) · **12 min 39 s** (M-1 ter: 17 min 37 s) |
| `pue.espera` | **verde** · 15 mediciones, 0 en rojo · 21 s |
| `tut.puerta` | **verde** · 1 min 01 s |
| `pvp.mesa` | **verde** (aislamiento verde, 158 contextos) · 8 min 39 s |
| `1.8b` | **verde** · **184,6 KiB** en el cable (techo 200; M-1 ter 184,4: `miaJugar` viaja en la entrada) |

Las varas corrieron en serie con el orquestador (`npm run varas -- --solo …`) sobre `2d9ed68-dirty`, con la build delante, y **después** de los arreglos del revisor (§8.3). Una primera corrida, lanzada antes, la paré a mitad (`lob`, `tienda` y `rnk` en verde con el código de entonces) porque `App.jsx`, `tienda.mjs` y `cfg.mjs` cambiaron. Al terminar no quedó ningún puerto escuchando. `npm run guiones` no se repitió: sin migración.

**Sonda del ciclo** (scratchpad; dev con bypass, 5183; grabada cuadro a cuadro). S25 412×915 y PC 1920×1080, sin errores de página:

| Caso | Qué se vio |
|---|---|
| Abrir la app | `naciendo` con `data-mia-primera`; invisible hasta ~2 s desde que se monta la capa; `presente` a 2,7–2,9 s; pico 1,07; la X escondida mientras nace |
| Paseo por la Tienda, Rankings, «Cómo se juega», «Jugar contra jugadores», el lobby y el ⚙ (9 s) | la **misma** capa (el mismo nodo) en todos los cuadros, siempre `presente` y opaca |
| ⚙ en No | `colapsando`; aplastada por encima de 1 al principio; el anillo desde ~0,3 s (opacidad máxima 0,88); sin capa a los ~0,5 s |
| ⚙ en Sí | nace en el acto (sin `primera`): visible a ~0,1 s, `presente` a ~1 s, pico 1,07 |
| Tocar la burbuja | la ventana llega a 1,07 y queda en 1 a ~1 s; al cerrar sale del DOM a ~0,38 s; la burbuja, `presente` |
| La X de la burbuja | colapso con anillo, sin capa a ~0,5 s; el aviso «Mia se ocultó…» sale |
| En No, «Pregúntale a Mia» | la ventana directa (pico 1,07); la burbuja `presente` sin pasar nunca por `naciendo`; al cerrar, está (opacidad 1) |
| Entrar a la guiada desde «Cómo se juega» | colapsa en «Cómo se juega» y luego la ruta; la capa se va a 0,54 s (S25) y 0,9 s (PC: en dev, la ruta tarda en montarse y no hay cuadros mientras) |
| Salir de la ruta | la burbuja renace en el acto (sin `primera`): visible a 25 ms, `presente` a ~0,94 s |
| ⚙ en No con la ventana abierta (PC) | la ventana sale del DOM a ~0,4 s y la capa se va a ~0,83 s: primero la ventana, luego el colapso |
| Lanzarla | `data-mia-lanzada`, su salida de siempre, sin pasar por `colapsando` |

La primera sonda de la lanzada no la disparó: mi gesto simulado iba a 0,73 px/ms y el umbral es 1,6. Con un gesto más rápido sí; no era un fallo del código.

### 8.3 · El revisor (STOP-A5, diff completo A-2 → A-5)

Revisor fresco (`revisor-ajilei`) sobre los archivos del frente Mia, sin rango git (todo sin commits sobre `2d9ed68`). **Veredicto global: ROJO, por un punto.** Lo resolví en la tanda; lo demás, VERDE o ÁMBAR.

| Punto | Veredicto | Qué hice |
|---|---|---|
| **5 · Metros recableados** | **ROJO** | **Resuelto.** La ficha pide traducir `lob`, `tienda`, `rnk` y `pue.espera`, y yo había dicho que no había nada que traducir. En `tienda` era un verde falso: mide zonas con `elementFromPoint` tras 450 ms, y la primera burbuja de cada contexto nace a 2,95 s. Ahora `tienda` lleva la espera traducida, y la de `cfg` y `tienda` además pide la burbuja `presente` donde debe haberla (§8.1). En `lob`, `rnk` y `pue.espera` comprobé que no hay prueba por punto ni mención a Mia: no se tocan (§8.1). |
| N-5 · `entrarSala` | ÁMBAR | **Resuelto:** volver a una partida PvP viva desde el marco tampoco colapsaba. Ahora pasa por `antesDeJugar`, y la prueba exige que todo cambio a la partida PvP o a la ruta vaya dentro. |
| 6 / 9 · La prueba y el informe decían «sin otro camino» | ÁMBAR | **Resuelto** con lo anterior. La prueba ya no cuenta a mano. |
| 9 · Informe a medias | NO PUDO VERIFICAR | El §8 estaba a medio escribir cuando revisó; ahora lleva los números (§8.2). |
| N-4 · SumaMente y el capítulo | ÁMBAR | Para Victor (§8.4, 2 y 3). |
| N-1 · los 2 s cuentan desde que Mia se monta | ÁMBAR | Para Victor (§8.4, 4). |
| N-2 · `yaNacio` se marca al acabar el primer nacimiento | ÁMBAR | Para Victor (§8.4, 5). |
| `antesDeJugar` · «Volver» en esos 0,45 s, PvP con el reloj corriendo, renacer si la mesa tarda | ÁMBAR | Para Victor (§8.4, 6). |
| N-6 · movimiento reducido con los relojes normales | ÁMBAR | Para Victor (§8.4, 7). |
| 3 · Dos reglas de movimiento reducido (la lanzada, «¿Te ayudo?») empatan con su base y ganan por el orden dentro de `mia.css` | ÁMBAR | No son del A-5 (vienen del 1L y del tramo A). Fuera de alcance (§8.6). |
| N-3 · con `StrictMode`, en 5173, la limpieza `canal.cerrar` del desmontaje simulado cierra la ventana si Mia llega desde No | ÁMBAR | Solo en desarrollo; esa limpieza es del tramo A. Fuera de alcance (§8.6). |
| `cfg` · la espera de 8 s se traga con `.catch` | ÁMBAR | Es la forma de todas sus esperas. Si la burbuja se atascara naciendo, `cfg.mia` sí sale rojo (exige `presente`). Fuera de alcance (§8.6). |
| Alcance, protegidos, CSS aditivo, React, O1, K-9, residuos, A-2…M-1 ter | VERDE | — |

### 8.4 · Decisiones de ejecución para que Victor las vea
1. **N-4 y D-1 · la burbuja no se va, pero sí cambia de altura entre pantallas.** Mientras el jugador no la mueva, D-1 la coloca sola: sube sobre la barra del lobby, la banda «Tu posición» de Rankings y los botones anclados, y con el ⚙ abierto baja a su esquina. Al cambiar de pantalla salta a la nueva altura, sin desaparecer. Es la colocación sellada en la lámina; no la toqué. Si la quieres fija, es una decisión de diseño: taparía la barra del lobby.
2. **N-4 · SumaMente.** Cuando sale el intersticial entre el lobby y Rankings, la burbuja se va sin colapso y renace en Rankings, porque SumaMente es una pantalla sin marco (K-9). No es «entrar a jugar». Si debe colapsar, o no irse, lo decides tú.
3. **Un capítulo de «Aprender por tema»** (pantalla sin marco) y **un capítulo de la Pista C encima** (`oculta`) la quitan sin colapso. Al acabar, nace. N-5/N-6 no los nombran; lo dejé así.
4. **Los 2 s «al abrir la app» cuentan desde que se monta Mia.** Su trozo se pide en un momento ocioso, igual que en el M-1 ter: en la práctica son algo más de 2 s desde el primer cuadro de la app.
5. **Si se entra a jugar antes de que la primera burbuja haya nacido,** al volver vuelve a esperar los 2 s: la sesión aún no la ha visto nacer. Naciendo no colapsa: se entra en el acto.
6. **Entrar a jugar tarda 0,45 s más** (0,75 s con la ventana abierta), para el colapso:
   - **Mesa contra las IAS:** la espera va después del cobro. Si en ese instante se toca «Volver», se entra igual a la mesa ya cobrada, como ya pasaba en el camino de `anteriorCerrada`. No hay doble cobro: el botón sigue apagado.
   - **PvP:** se entra 0,45 s más tarde a una partida con el reloj ya corriendo.
   - **Tope de 1,5 s:** con el trozo de Mia roto, se entra en el acto.
   - **Si la mesa tardara más de 1 s en montarse** tras el colapso, la burbuja renacería en Retar antes de irse de golpe. No lo vi en la sonda.
7. **Movimiento reducido:** se ve un fundido de 0,15 s, pero los relojes son los normales. La entrada a jugar espera igual 0,45 s, y la burbuja recién nacida no se toca hasta los 0,95 s.
8. **«¿Te ayudo?»** sigue en el JS (1,5 s y 4,3 s), fuera del bloque de tiempos, como estaba. Lo mismo la salida de la lanzada (0,28 s, en `mia.css` y `Mia.jsx`): N-6 pide que la conserve.

### 8.5 · Lo que hace Victor en el STOP-A5
1. **Sin deploy ni migración:** solo cambia el cliente.
2. `npm run build` + preview + túnel.
3. **La prueba del S25** (ficha §3):
   1. abrir la app: a los ~2 s nace la burbuja (0,95 s);
   2. tocarla: la ventana crece entera en 0,9 s con rebote; cerrar: se encoge;
   3. pasear por la Tienda, Rankings, el perfil, la sala de espera y el ⚙: la burbuja no se va ni vuelve (cambia de altura donde hay barra, §8.4-1);
   4. la X de la burbuja: colapso con el anillo; ⚙ en Sí: nace;
   5. ⚙ en No: colapso; «Cómo se juega» → «Pregúntale a Mia»: la ventana directa; al cerrarla, la burbuja está;
   6. entrar a una mesa contra las IAS: colapsa; salir: nace;
   7. lanzarla a un borde: su salida de siempre.
4. **Después, el STOP-C de la ficha de código (§5),** con todo lo de A-2 a A-5 en los mismos seis commits y el normativo v1.1. En el mapa de commits, `src/lib/miaJugar.js` es nuevo.

### 8.6 · Fuera de alcance (anotado, no tocado)
- Dos reglas de movimiento reducido de `mia.css` empatan con su regla base y ganan por el orden dentro del archivo: `.mia-capa[data-mia-lanzada]` y `.mia-etiqueta`. Son del 1L y del tramo A; se arreglan con `:not(html)`.
- Con `StrictMode` (solo 5173), la limpieza `canal.cerrar` del desmontaje simulado cierra la ventana cuando Mia llega desde No por «Pregúntale a Mia». En producción no pasa.
- `cfg`, como todas sus esperas, traga el tope de `esperarQuieta` con `.catch`.
- `tie` y las capturas (`cap`) no estaban en la lista. Si miden zonas con la burbuja en una sesión nueva, piden la misma espera que `tienda`.
- La sonda de entrar a la guiada en PC (dev) tardó 0,9 s en quitar la capa, porque la ruta se monta despacio en 5173. En la build no se midió.

### 8.7 · Tiempos y aforo
- **A-5 (código, pruebas, sonda):** ≈ 14:31–14:43.
- **Revisor:** ≈ 14:43–14:51. **Arreglos del ROJO y los ÁMBAR:** ≈ 14:51–14:57.
- **Varas:** ≈ 14:57–15:23, en serie, todas con código 0 (la primera corrida, parada a las 14:53, no cuenta).
- **Total:** ≈ 55 min sin las varas, dentro del tope de 1 h 30. **El plan no cortó la sesión.**
- **Sin commits.** Ningún protegido abierto. **Sin deploy ni migración. La clave no se tocó.**

### 8.8 · Corrida real del STOP-A5 (Victor, 10-dic-2026)
Build, preview y túnel; S25 en sesión real.
- **Los siete puntos de la prueba (§8.5-3), bien:** la burbuja nace a los ~2 s; la ventana crece entera y se encoge; el paseo no la quita ni la devuelve; el colapso con el anillo por la X y el ⚙ en No; el nacimiento con el ⚙ en Sí y al salir de una mesa; «Pregúntale a Mia» abre la ventana directa; la lanzada conserva su salida.
- **Victor acepta las decisiones del §8.4 tal como están.** Eran las cuatro del resumen: la altura que cambia entre pantallas (1), las salidas sin colapso de SumaMente y los capítulos (2 y 3), los 0,45 s de más al entrar a jugar (6) y los 2 s contados desde que se monta Mia (4).
- **Lo que pide a continuación** es el Ajuste A-6 (§9): los packs en «Las grandes fortunas», un solo tiempo para la ventana y que, al cerrarse, llegue hasta la burbuja.

## 9 · Ajuste A-6 · los packs y la ventana que llega a la burbuja (tras el STOP-A5)

### 9.1 · Qué se hizo
**O-1 · Corpus v1.6: los packs sí suman en «Las grandes fortunas».**
- **El problema:** el corpus decía qué cuenta en «Esta semana» (las mesas ganadas, la constancia, los videos y la guiada) y no nombraba los packs, así que Mia concluía que no suman.
- **Lo verifiqué contra el servidor, no de memoria.** La definición vigente de `semana_fortunas` es la de `20261203150000_tie1b_tienda.sql` (bloque D.3, que sustituye a la de `20261128150000_rnk2_semana.sql`): `pack` está entre los abonos sueltos, junto a `constancia`, `video` y `premio_guiada`, y `compra` no cuenta. «De siempre» es el saldo de la billetera (normativo de Rankings §5, «Saldo total»), así que lo comprado cuenta por definición.
- **Y contra el normativo de Rankings v1.4:**
  - §1 ya lo dice para «De siempre»: «saldo total en Heptacoins, incluidas las compradas», que se gana «jugando, viendo videos o comprando».
  - §5 **no nombra `pack`** en la fila de abonos sueltos. Solo dice que los packs entran «cuando nazca su tipo», y el tipo nació en TIE-1b (decisión de Victor del 2-dic, según la migración). **Para la próxima versión del normativo de Rankings:** la fila «Abonos sueltos» debe nombrar `pack`, y «Tipos futuros» debe quedarse solo con el premio de invitación (GEN-1).
- **El cambio, una frase:** una viñeta nueva bajo «Las grandes fortunas» (B.18). Dice que las monedas de un pack suman en las dos ventanas («De siempre», porque son saldo; «Esta semana», porque entran como lo sumado esa semana) y que hoy los packs aún dicen «Pronto». Lo demás de esa respuesta queda como estaba: la lista de lo que entra en «Esta semana», el bono de bienvenida fuera y la mesa perdida que no resta.
- **La copia para revisión** es `docs/AJILEI_ASI-1_Corpus_v1.6.md`: cabecera nueva y, desde «# PARTE A», idéntica al byte. La prueba la vigila.
- **Para POST-1 (fuera de ASI-1):** Victor decidió unificar la regla de «Esta semana» a «cuenta todo lo que te sume monedas», bono de bienvenida incluido. Eso es una migración (`semana_fortunas` y su índice), el normativo de Rankings y el corpus. Hasta entonces, el bono sigue fuera, como hoy en el servidor.

**O-2 · Un solo tiempo para la ventana.**
- `--mia-entrada-dur` y `--mia-salida-dur` pasan a **0,45 s** (antes 0,9 y 0,3), en el bloque de tiempos de `.mia-capa`. El valor de respaldo de `Mia.jsx` (`SALIDA_POR_DEFECTO_S`) pasa a 0,45.
- Entrada, salida y colapso de la burbuja duran ya lo mismo, y la prueba lo exige.
- El rebote del 7 % y la pieza única pintada no cambian.
- El nacimiento de la burbuja sigue en 0,95 s, porque O-2 no lo nombra (§9.4-1).

**O-3 · Al cerrarse, la ventana llega hasta la burbuja.**
- **La caja exacta.** Al empezar la salida, `Mia.jsx` mide la ventana (`left`/`top` calculados y `offsetWidth`/`offsetHeight`, que no ven la escala) y la burbuja (la caja de la capa). Con eso pone cuatro variables:
  - `--mia-fin-x` y `--mia-fin-y`: del centro de la ventana al de la burbuja;
  - `--mia-fin-sx` y `--mia-fin-sy`: el lado de la burbuja entre el ancho y entre el alto de la ventana.

  `mia-encoge` va de `none` a `translate(fin-x, fin-y) scale(fin-sx, fin-sy)` con `transform-origin: 50% 50%`. Su último cuadro es la caja de la burbuja, también en el teléfono vertical (ventana a ancho completo), acostado y con la burbuja movida.
- **Medida en cada cuadro mientras sale** (arreglo del ÁMBAR K del revisor). Al cerrar con el teclado abierto, el campo queda `inert` y el teclado se va durante la salida: la vista crece y la ventana y la burbuja cambian de sitio. Mientras `cerrando`, un `requestAnimationFrame` vuelve a medir las cuatro variables, y los fotogramas las leen al vuelo. La medida vive en una función de módulo, `medirHaciaBurbuja`, que usan el efecto de antes de pintar y el de cada cuadro.
- **La X de la burbuja, escondida mientras la ventana sale** (`.mia-capa[data-mia-cerrando] .mia-quitar`; arreglo del ÁMBAR J). Antes asomaba por el borde de la ventana en la PC desde el primer cuadro. Vuelve con la burbuja.
- **Las esquinas.** El radio acaba en `26%`. Al escalar por eje, el 26 % del ancho y del alto se convierte en el 26 % del lado de la burbuja, que es su radio (`--mia-radio`).
- **Opaca hasta el final.** La opacidad se queda en 1 hasta el 85 %, y en el último 15 % la ventana se apaga.
- **La burbuja aparece al llegar.** Mientras la ventana sale, la capa lleva `data-mia-cerrando`, y la burbuja está escondida y sin la escala de abierta. Entre el 84 y el 85 % de la salida aparece entera (`mia-llega`), debajo de la ventana aún opaca y apenas más grande. Luego la ventana se apaga encima.
  - Antes la burbuja reaparecía con su transición de 0,16 s en cuanto empezaba la salida. Esa transición se anula mientras tanto, porque las transiciones ganan a las animaciones.
  - Con el ⚙ en No o al entrar a jugar con la ventana abierta, pasa igual, y luego colapsa como en el A-5 (`mia-llega` y `mia-colapsa` en la misma regla).
- **La curva** es `cubic-bezier(0.45, 0, 0.25, 1)`: sale suave y llega posándose, para que se vea llegar (§9.4-2). Sin rebote.
- **Movimiento reducido:** la ventana se funde en 0,15 s como hasta ahora, y la burbuja aparece con un fundido igual a la vez. Con la ventana abierta al esconderla, aparece y luego se apaga. Las reglas llevan `:not(html)` para ganar a las nuevas sin depender del orden.

**Pruebas y arnés traducidos.**
- `testMia.test.js`:
  - los tiempos son 0,45 / 1,07 / 0,45 / 2 / 0,95 / 0,45, y los tres movimientos son iguales;
  - la curva de la salida es la nueva;
  - un `it` nuevo para O-3 fija los fotogramas, que no haya fundido antes del 85 %, `mia-llega`, las reglas de la burbuja sin transición, las medidas de `Mia.jsx` y la marca;
  - el movimiento reducido lleva sus dos reglas nuevas.
- `testFuncionMia.test.js`: el corpus pasa a v1.6, con un `it` para O-1 (la frase, lo demás igual, ninguna «no suman») y la copia v1.6.
- `tut.puerta`: el tope de la espera de la entrada sigue la regla de ~4 veces lo que dura (0,45 s → **2 s**, antes 4 s).

### 9.2 · Pruebas, varas y sonda

| Prueba | Resultado |
|---|---|
| `npx eslint .` | **0** |
| `npx vitest run` | **3500 / 3500** · 134 archivos (2 nuevas: O-1 y O-3) |
| `cfg` | **verde** (`cfg.mia` true; ruido 0/50; aislamiento verde, 108 contextos) · 12 min 36 s |
| `tut.puerta` | **verde** (`tut.hub` true con el tope de 2 s; aislamiento verde, 20 contextos) · 1 min 01 s |
| `1.8b` | **verde** · **184,6 KiB** en el cable (techo 200; igual que en el A-5) |

- **Cómo corrieron:** en serie con el orquestador (`npm run varas -- --solo cfg,tut.puerta,1.8b`) sobre `2d9ed68-dirty`, con la build delante (17:06), **después** de los arreglos del revisor (§9.3).
- **Una primera corrida no cuenta:** se lanzó antes de esos arreglos y la paré a mitad de `cfg`.
- **Al terminar** no quedó ningún puerto escuchando ni ningún proceso del arnés.
- **No se repitieron:** `npm run guiones`, porque no hay migración, y `lob`, `tienda`, `rnk`, `pue.espera` y `pvp.mesa`, porque la ficha no los nombra.

**Sonda de la ventana** (scratchpad; dev con bypass, 5183; grabada cuadro a cuadro), sin errores de página:

| Caso | Entrada (quieta) | Salida | Último cuadro con ventana: centro y tamaño frente a la burbuja | Radio final | Fundido antes del 85 % | Burbuja antes del 85 % | Cobertura mínima |
|---|---|---|---|---|---|---|---|
| S25 vertical 412×915 | ~0,5 s · pico 1,07 | 0,47 s | 0 / 0 px · 0 / 0 px | 26 % | ninguno | nunca | 1 |
| S25 acostado 915×412 | ~0,51 s · pico 1,07 | 0,48 s | 0 / 0 px · 0 / 0 px | 26 % | ninguno | nunca | 1 |
| PC 1920×1080 | ~0,51 s · pico 1,07 | 0,48 s | 0 / 0 px · 0 / 0 px | 26 % | ninguno | nunca | 1 |
| 360×640 | ~0,51 s · pico 1,07 | 0,47 s | 0 / 0 px · 0 / 0 px | 26 % | ninguno | nunca | 1 |

- **Cómo leer la tabla:**
  - la entrada cuenta desde el toque, así que incluye el arranque en pausa del M-1 bis;
  - la salida, hasta el último cuadro con la ventana montada, que se quita 20 ms después del fin;
  - la «cobertura» es lo que tapan juntas la ventana y la burbuja de debajo en cada cuadro: 1 = nunca se ve a través.
- **La primera versión de `mia-llega` no daba cobertura 1.** Fundía la burbuja del 85 al 100 % a la vez que se apagaba la ventana, y hacia los 420 ms se veía a través de las dos (ventana 0,19, burbuja 0,56). Por eso la burbuja aparece entera antes, debajo.
- **⚙ en No con la ventana abierta (S25 vertical):** la burbuja se ve desde los ~390 ms (el 85 % de 450 es 382), la ventana se va a los ~0,5 s y el colapso acaba a los ~0,9 s. La ventana acaba en la caja de la burbuja (0 px) y la cobertura es 1.
- **Segunda sonda, tras el revisor y con el código final:**

  | Caso | Último cuadro (centro · tamaño) | X visible durante la salida | Cobertura mínima |
  |---|---|---|---|
  | PC, burbuja arrastrada a la izquierda y arriba (`data-mia-movida`, lado `izq`, sin lanzar) | 0 / 0 px · 0 / 0 px | 0 cuadros (vuelve al acabar) | 1 |
  | S25 vertical, la vista crece de 560 a 915 px a los ~120 ms de la salida (como el teclado al irse) | 0 / 0 px · 0 / 0 px (la burbuja bajó con la vista) | 0 cuadros | 1 |

  La primera sonda se repitió con el código final: los mismos números de la tabla, sin errores de página. El teclado real del S25 no se puede simular aquí; el cambio de tamaño de la vista es lo que produce, y entra en la prueba de Victor (§9.5).

### 9.3 · El revisor (STOP-A6, diff del ajuste)
Revisor fresco (`revisor-ajilei`), sin rango git (todo sin commits sobre `2d9ed68`). Comprobó el alcance por fecha de modificación: tras las 16:47 solo cambiaron los ocho archivos del ajuste. Corrió las dos pruebas de Mia (64/64). **Veredicto global: VERDE. ROJO 0 · ÁMBAR 5 · VERDE 15** (más 2 que no aplican).

| Punto | Veredicto | Qué hice |
|---|---|---|
| J · La X de la burbuja asoma por el borde de la ventana durante la salida (en la PC desde el primer cuadro) y se puede tocar | ÁMBAR | **Resuelto:** escondida con `data-mia-cerrando`. La sonda: 0 cuadros visibles durante la salida (§9.2). |
| K · Cerrar con el teclado abierto: las medidas del final se tomaban una vez y la vista crece a media salida | ÁMBAR | **Resuelto:** se vuelve a medir en cada cuadro mientras sale. La sonda, con la vista de 560 a 915 a media salida: 0 px (§9.2). En el aparato, a la prueba de Victor. |
| F · El origen: la ficha dice «`transform-origin` en el centro de la burbuja, y la caja desplazada»; usé el centro de la ventana más el desplazamiento | ÁMBAR | **Declarado** (§9.4-5). El último cuadro es el mismo; cambia el camino intermedio. |
| C · Rankings v1.4 no dice además que son siete los tipos de la semana (§8 dice seis) y atribuye a PAS-1 el nacimiento del tipo `pack` (nació en TIE-1b) | ÁMBAR | **Anotado** para la próxima versión (§9.6). |
| 9 · El informe a medias (varas, revisor y tiempos pendientes) y el caso «burbuja movida» sin medir | ÁMBAR | **Resuelto:** la sonda midió la burbuja movida (§9.2). Las varas corrieron con el código final, después de estos arreglos (§9.2). |
| D · El comentario de cabecera de `Mia.jsx` aún daba los tiempos del A-5 (leve) | VERDE | **Resuelto:** párrafo del A-6. |
| Alcance, protegidos, CSS aditivo y cascada, metros recableados (`tut.puerta` traducida, no relajada), verdes de verdad, residuos, O-1 (fiel al servidor y al normativo; copia idéntica al byte, sha256 igual), O-2, O-3 (caja final, radio, sin fundido antes del 85 %, la burbuja al llegar), movimiento reducido, el ciclo del A-5 | VERDE | — |

### 9.4 · Decisiones de ejecución para que Victor las vea
1. **El nacimiento de la burbuja sigue en 0,95 s.** O-2 iguala los tres movimientos que nombra (entrada, salida y colapso), y O-3 dice que el nacimiento no cambia salvo su duración «(O-2)», que leí como la entrada de la ventana. Si la burbuja también debe nacer en 0,45 s, es una variable (`--mia-burbuja-dur`).
2. **La curva de la salida.** Antes aceleraba hasta el final (`0.55, 0, 1, 0.45`). Ahora sale suave y llega posándose (`0.45, 0, 0.25, 1`), para que en el S25 se vea llegar a la burbuja y no chocar contra ella. Es una línea de `mia.css`.
3. **El contenido se aplasta al encogerse.** La escala es distinta en cada eje: en el teléfono vertical, la ventana (412 × ~890) se estrecha más en alto que en ancho. Es lo que pide «hasta el tamaño exacto de la burbuja»; en 0,45 s y con la curva, se ve como una pieza que se recoge.
4. **«Opaca hasta el final».** La ventana es opaca hasta el 85 % y se apaga en el último 15 % encima de la burbuja, que ya está debajo. La ficha permite el fundido desde el 85 %. Sin él, quitar la ventana de golpe dejaría un salto entre su borde vino y el tricolor de la burbuja.
5. **El origen de la escala** (ÁMBAR F del revisor). La ficha dice «`transform-origin` en el centro de la burbuja, y la caja desplazada si hace falta». Lo hice con el origen en el centro de la ventana y un desplazamiento de centro a centro. El último cuadro es el mismo, la caja exacta de la burbuja, y así lo es en todos los tamaños con una sola fórmula. Lo que cambia es el camino: cada borde de la ventana va en línea recta hasta el borde de la burbuja (en la PC, el borde derecho queda casi quieto, porque los dos están a 12 px). Con el origen en la burbuja y sin desplazamiento, el centro solo coincide cuando la burbuja está en el centro de la ventana; con desplazamiento, el recorrido es el mismo que ahora.
6. **La burbuja no se toca durante la salida** (~0,47 s): está escondida hasta que la ventana llega.

### 9.5 · Lo que hace Victor en el STOP-A6
1. **El deploy de la función** (solo cambia el corpus): `npx supabase functions deploy mia --use-api --remote`. Sin migración.
2. `npm run build` + preview + túnel.
3. **La prueba del S25** (ficha §3):
   1. abrir y cerrar Mia varias veces: entra en 0,45 s con rebote; al cerrar se ve llegar **hasta** la burbuja y convertirse en ella. Una vez, cerrar **con el teclado abierto** (tras escribir), que la sonda solo pudo imitar (§9.2);
   2. preguntar «¿Si compro monedas suma en Las grandes fortunas?» → sí, en «Esta semana» y en «De siempre», y los packs aún en «Pronto».
4. **Después, el STOP-C de la ficha de código (§5),** con todo lo de A-2 a A-6 en los seis commits. En el mapa, `src/lib/miaJugar.js` y `docs/AJILEI_ASI-1_Corpus_v1.6.md` son nuevos. El normativo v1.1 recoge las reglas J, L, M, N y O y el corpus v1.6.

### 9.6 · Fuera de alcance (anotado, no tocado)
- **Normativo de Rankings, para su próxima versión:**
  - la fila «Abonos sueltos» de §5 no nombra `pack` (§9.1);
  - §8 dice «los seis tipos que suman en la semana», y desde TIE-1b (`20261203150000_tie1b_tienda.sql`, D.2, el índice) son siete, con `pack`;
  - la nota de PAS-1 y GEN-1 (§13) dice que PAS-1 «añade su tipo»; el tipo `pack` nació en TIE-1b, y PAS-1 solo lo escribirá.
- **POST-1:** unificar «Esta semana» a «todo lo que sume monedas», bono de bienvenida incluido: migración, normativo de Rankings y corpus (§9.1).

### 9.7 · Tiempos y aforo
- **A-6 (corpus, verificación contra el servidor y el normativo, ventana, pruebas, sonda):** ≈ 16:46–16:58.
- **Revisor:** ≈ 16:58–17:03. **Arreglos de los ÁMBAR y segunda sonda:** ≈ 17:03–17:06.
- **Varas:** ≈ 17:06–17:19, en serie, todas con código 0 (la primera corrida, parada a las ~17:05, no cuenta).
- **Total:** ≈ 35 min sin las varas, dentro del tope de 45 min. **El plan no cortó la sesión.**
- **Sin commits.** Ningún protegido abierto. **Sin migración.** El deploy de la función lo hace Victor (§9.5). **La clave no se tocó.**

### 9.8 · Corrida real del STOP-A6 (Victor, 10-dic-2026)
- **Prueba en el S25: perfecta.** La ventana se convierte en la burbuja, también al cerrarla con el teclado abierto (el ÁMBAR K, §9.3), y los packs suman en «Las grandes fortunas».
- El mensaje no lo dice, pero la respuesta de los packs solo puede salir del corpus v1.6, así que doy por hecho el deploy de `mia`.
- **«Victor acepta las tres decisiones del §9.4».** El §9.4 tiene seis puntos y el mensaje no dice cuáles son las tres. Ninguno de los seis pide un cambio, así que el código queda como está. Si alguno no estaba aceptado, se dice antes del primer `git add`.
- **Sigue el STOP-C** de la ficha de código (§5): es la §10.

---

## 10 · Tramo C · El cierre (STOP-C)

### 10.1 · Qué se hizo
- **El normativo v1.1** (`docs/AJILEI_ASI-1_Mia_v1.1.md`) sustituye a la v1.0. Lleva al principio un registro de cambios por sección y recoge:
  - de la lámina: el cuadrado redondeado, el borde T, mover y esconder, el interruptor, los tres tamaños y el sitio;
  - Mia fuera de la mesa, con sus vigilantes;
  - las 17 dudas;
  - las reglas J, L, M y O-1 en la guía de estilo y en las reglas, con el criterio de Victor: **2 o 3 opciones cuando Mia propone; la enumeración completa, una sola vez, cuando es la respuesta**. Cierra el pendiente de §5.2.1;
  - el ciclo de vida y sus seis tiempos (§11);
  - MED (§10.1), el costo medido (§7.3) y la cuenta y la clave (§7.4);
  - el banco de saludos neutro (§8.1) y las tres ideas con otro rótulo (§8.2);
  - el mantenimiento del corpus (§9) y lo abierto (§13).
- **El costo de §7.3 es una cuenta, no una lectura de la consola.** Sale de los tokens medidos en el STOP-A (corpus de 20.465, salidas de 181 a 332) y de los precios de §7.3 del normativo: ≈ USD 0,0003–0,0004 por mensaje con la caché caliente, ≈ 0,0026 cada vez que se escribe la caché. La consola de Anthropic no dio una cifra por mensaje.
- **`CLAUDE.md`** gana la línea fija del cierre de campaña, en «Cómo se trabaja», justo después de «Eficacia y eficiencia»:

  > - Cierre de toda campaña: «actualizar el corpus de Mia». Si la campaña cambió algo que el jugador ve, se actualizan `supabase/functions/mia/corpus.md` y su copia vigente en `docs/`, y Victor despliega `mia`; si no cambió nada, el informe de cierre lo dice.

  **Por el cerrojo, con autorización escrita** (ficha de código §5, «entra como línea fija en `CLAUDE.md`»). `protegidos-abiertos.json` pasó a `{"campaña": "ASI-1 cierre …", "archivos": ["CLAUDE.md"], "hasta": "2026-12-10"}`; después vino un solo `Edit` de 3 líneas añadidas, y el archivo volvió a `{ "campaña": null, "archivos": [], "hasta": null }`, sin diff. El cerrojo no bloqueó nada.
- **La cabecera del corpus v1.6** ya no apunta a `docs/AJILEI_ASI-1_Corpus_v1.5.md`, que no entra en ningún commit. Ahora dice que la v1.6 es la única copia que queda en el repo (decisión de Victor, §10.10), remite la v1.1 a su informe y resume en una línea por versión lo que cambió de la v1.2 a la v1.5, con la sección de este informe. Solo toca la cabecera: desde «# PARTE A» sigue idéntica al byte, y la prueba sigue verde.
- **«Actualizar el corpus de Mia» en esta misma campaña:** el corpus vigente es la v1.6 y está desplegado (§9.8). La B.23 («Mia (tú)») cuadra con el comportamiento final: dónde está, que en la mesa no está, moverla, ocultarla, volver a verla, la ventana y la conversación. **No hace falta otro cambio.**

### 10.2 · Mapa archivo → commit

Seis atómicos sobre `2d9ed68`, por ruta explícita y en el orden de la ficha §5: **s · f · n · p · a · d**. El arnés va **detrás** de las pantallas, al revés del orden habitual (núcleo → API → arnés → pantallas → informes). Aquí hace falta, porque las pruebas de (a) leen lo que trae (p): `testMia` lee `mia.css`, `index.html` y `App.jsx`. **52 archivos** (53 en la propuesta; Victor sacó la v1.1 del corpus, §10.10).

| # | Mensaje | Archivos |
|---|---|---|
| **s** | `ASI-1 1-s: Mia en la base: mia_uso, mia_intentos, mia_contar y mia_devolver; registrar_evento valida los mia_*; guiones y vigilancia MED · 13` | `supabase/migrations/20261207190000_asi1_mia.sql` · `supabase/migrations/20261208150000_asi1_mia_eventos.sql` · `supabase/pruebas/asi1_mia_verificacion.sql` · `supabase/pruebas/asi1_mia_datos_verificacion.sql` · `supabase/consultas/med_13_vigilancia.sql` · `scripts/eco/guionesCore.mjs` · `scripts/eco/guionesCore.test.js` (7) |
| **f** | `ASI-1 1-f: la función mia (Haiku 5.5, candados antes de llamar, registro sin texto) y el corpus v1.6 con su copia de revisión` | `supabase/functions/mia/index.ts` · `supabase/functions/mia/nucleo.js` · `supabase/functions/mia/corpus.md` · `supabase/config.toml` · `docs/AJILEI_ASI-1_Corpus_v1.6.md` (5) |
| **n** | `ASI-1 1-n: núcleo de Mia: canal, core, interruptor ajilei.mia (INV-12), API, medición, antesDeJugar y textos` | `src/lib/miaCanal.js` · `src/lib/miaCore.js` · `src/lib/miaVisible.js` · `src/lib/miaApi.js` · `src/lib/miaMedir.js` · `src/lib/miaJugar.js` · `src/config/textos.mia.es.js` · `scripts/testClavesAlmacen.test.js` (8) |
| **p** | `ASI-1 1-p: Mia en las pantallas: burbuja y ventana, fila «Mia» del ⚙, «Pregúntale a Mia», fuera de la mesa y los huecos D-2` | `index.html` · `src/App.jsx` · `src/lib/trozos.js` · `src/config/textos.es.js` · `src/components/Mia.jsx` · `src/components/MiaRanura.jsx` · `src/components/HojaConfiguracion.jsx` · `src/components/HojaContenido.jsx` · `src/screens/ComoSeJuega.jsx` · `src/screens/PartidaPvP.jsx` · `src/styles/mia.css` · `src/styles/hojaConfiguracion.css` · `src/styles/rankings.css` · `src/styles/temas.css` · `src/styles/tiendaEscaparate.css` · `src/assets/mia/mia-burbuja.webp` · `src/assets/mia/mia-cabecera.webp` (17) |
| **a** | `ASI-1 1-a: arnés recableado (cfg.mia, tienda, tut.puerta) y vigilantes de Mia (K-8, K-9, la entrada ligera, el corpus)` | `scripts/cfg/cfg.mjs` · `scripts/tie/tienda.mjs` · `scripts/tut/puerta.mjs` · `scripts/testMia.test.js` · `scripts/testFuncionMia.test.js` · `scripts/testEntradaLigera.test.js` · `src/lib/miaApi.test.js` (7) |
| **d** | `ASI-1 1-d: normativo de Mia v1.1, Invariantes, informes de la campaña y «actualizar el corpus de Mia» en CLAUDE.md` | `CLAUDE.md` · `docs/AJILEI_Invariantes_v1.0.md` · `docs/AJILEI_ASI-1_Mia_v1.0.md` · `docs/AJILEI_ASI-1_Mia_v1.1.md` · `docs/reportes/AJILEI_ASI-1_Fase0_Informe_v1.0.md` · `docs/reportes/AJILEI_ASI-1_Corpus_Informe_v1.0.md` · `docs/reportes/AJILEI_ASI-1_Fase1L_Informe_v1.0.md` · `docs/reportes/AJILEI_ASI-1_Cierre_v1.0.md` (8) |

Cada mensaje termina con la línea `Co-Authored-By` de Claude.

**Decisiones del mapa para que Victor las vea:**
1. **`scripts/testClavesAlmacen.test.js` va en (n), no en (a).** La primera simulación lo tenía en (a), y (n) y (p) salían rojos. El censo de INV-12 exige que toda clave `ajilei.*` del código esté declarada, y `ajilei.mia` nace en `miaVisible.js` (n). Quien crea la clave lleva su censo (quien mueve la ruta, recablea el metro).
2. **`src/lib/miaJugar.js` (nuevo, A-5) va en (n)** con el resto del núcleo. `App.jsx` (p) lo importa.
3. **`docs/AJILEI_ASI-1_Corpus_v1.6.md` (nuevo, A-6) va en (f)**, con el corpus que viaja, como pide el mensaje del STOP-C. La prueba que exige que sea idéntica al byte (`testFuncionMia`, en a) la encuentra ya en el árbol.
4. **`docs/AJILEI_ASI-1_Corpus_v1.1.md`:** la propuesta la metía en (d). **Victor la dejó fuera** (§10.10): solo viaja la v1.6. Ya están corregidas la cabecera de la v1.6, la línea de §9 del normativo v1.1 y el mensaje de (d). Su informe (`AJILEI_ASI-1_Corpus_Informe_v1.0.md`, que sí entra en d) la sigue citando por su ruta: es historia, y ninguna prueba ni ningún registro la lee.
5. **El normativo v1.0 entra junto a la v1.1**, como los demás normativos del repo, que guardan sus versiones (Rankings, Tienda, APU-1).
6. **`src/lib/miaApi.test.js` va en (a)** con los vigilantes. Prueba `miaApi` (n) y el banco de saludos (n), así que construye detrás de los dos.

### 10.3 · Lo que no entra en ningún commit
- **`docs/AJILEI_ASI-1_Corpus_v1.1.md` a `…_v1.5.md`** (cinco copias), como pide el mensaje del STOP-C y decidió Victor para la v1.1. La v1.1 está descrita en su informe, y de la v1.2 a la v1.5, en §1.1, §3.1, §4.1 y §5.1. **Las borra Victor** si quiere (OneDrive no me deja): sin versionar, solo viven en su disco.
- **`laminas/asi1/`** (`Mia.png` y `L2-bordes-T-R.png`). **Las borra Victor después del push** (ficha §5); la imagen original queda en `Descargas\AJILEI\`.
- Los ignorados de siempre (`dist/`, `capturas-*`).

### 10.4 · Cada commit construye solo
**Cómo:** sin `git add`, un worktree en el scratchpad sobre `2d9ed68` (`HEAD`), con `node_modules` por unión y `.env.local` copiado. Para cada commit se copian sus archivos del árbol de trabajo, sumados a los de los anteriores, y corren `npx vite build` y `npx vitest run`. El guion y el mapa viven en el scratchpad (`stopc\simular.ps1`, `stopc\mapa.json`).

| Commit | `vite build` | `vitest run` |
|---|---|---|
| s | código 0 | 131 archivos · 3415 pasan · 1 omitida |
| f | código 0 | 131 · 3415 · 1 omitida |
| n | código 0 | 131 · 3415 · 1 omitida |
| p | código 0 | 131 · 3415 · 1 omitida |
| a | código 0 | **134 · 3499 pasan · 1 omitida (3500)** |
| d | código 0 | 134 · 3499 · 1 omitida (3500) |

- **La omitida** es `scripts/testBancoBandas.test.js` («SALTADA: faltan los 75 volcados (clon limpio)»): sus volcados están ignorados y un worktree limpio no los tiene. En el árbol de trabajo corre y pasa: 3500/3500.
- **De s a p el número no cambia,** y es lo esperado: las pruebas de Mia (`testMia`, `testFuncionMia`, `miaApi.test`) llegan en (a). Hasta entonces, las 3415 de `2d9ed68` siguen verdes con el código nuevo dentro. Las de los guiones (s) y del censo (n) cambian por dentro, no en número.
- **El documento de (d) se copió antes** de escribir esta §10. Después solo cambiaron textos de `docs/`, que ninguna prueba lee salvo la que busca claves `sk-ant-…`; el árbol final se volvió a probar entero (§10.9).
- **Limpieza:**
  - quité la unión con `cmd /c rmdir`, luego `git worktree remove --force` y `git worktree prune`;
  - `git worktree list` da solo `C:/Users/victo/OneDrive/Documents/ajilei  2d9ed68 [main]`;
  - `node_modules` tiene 156 carpetas, las mismas que antes (157 entradas con los archivos sueltos);
  - `git status --short` da las mismas 55 líneas que antes de la simulación;
  - **`.git/worktrees/` no se deja borrar (OneDrive):** quedan `wt`, `wt1`, `wt2`, `wt-1a`, `wt-1b`, `wt-1c` y `wt-1d`, y los borra Victor. Por fecha, `wt1` y `wt2` son de este cierre (las dos simulaciones, 10-dic), `wt` es del 7-dic y `wt-1a` a `wt-1d` son de TIE-2 (5-dic).

### 10.5 · Vara de AGE-1 (tercera campaña)
Tres campañas desde que existen el cerrojo y el revisor (AGE-1, 4-dic-2026). Las fuentes son los informes de cada una y, para el cerrojo, las transcripciones de sus sesiones.

| | **A2-1** (4-dic) | **TIE-1b 1b-iii** (4-dic) y **TIE-2** (5-dic) | **ASI-1** (6–10-dic) |
|---|---|---|---|
| **Bloqueos reales del cerrojo** | 0 | **1** en 1b-iii, buscado: la prueba 2 del tramo D, que comprobaba que el cerrojo para lo que debe. TIE-2: 0 | **0**. La única edición de un protegido (`CLAUDE.md`, §10.1) pasó por la autorización escrita, como manda la regla |
| **Bloqueos falsos del cerrojo** | 0 | **1** en la lámina 1b-iiiL: un comentario de CSS que decía «sin `!important`». Lo arregló AGE-1f (`89e2f42`: el cerrojo ignora los comentarios de CSS). TIE-2: 0 | **0** |
| **ROJOs reales del revisor** | **0** en 2 pasadas (STOP-A y STOP-C) | **1b-iii: 4.** STOP-A: 1 alcance, 8 un mapa cuyo commit `c` no construía solo, y 9 un informe con un verde sacado de una corrida parcial (los tres, reales según el rector). STOP-C: 10, la Tienda v1.6 quitaba reglas de la v1.5 sin decirlo. **TIE-2: 1** (el informe; el rector mandó corregir dos frases) | **1** en 6 pasadas (STOP-A, A-2, A-3, A-4, A-5, A-6): en el A-5, la vara `tienda` medía sus zonas a los 450 ms, antes de que naciera la burbuja (2,95 s), y un solape habría salido verde. Más el revisor de este STOP-C (§10.6) |
| **ROJOs falsos del revisor** | 0 | 0 | 0 |
| **Minutos de Fase 0** | ≈ 12 (su T-0) | 1b-iii no tuvo Fase 0 propia: la de TIE-1b (≈ 25 min, 1-dic) es anterior a AGE-1. TIE-2 empezó por la lámina, sin Fase 0 | **≈ 13 de reloj** (11:17 → ≈ 11:30, tope 60), con cuatro lectores en paralelo de 4,6 a 7,1 min |
| **Vueltas ahorradas** | 0: el revisor no cambió nada | **1 commit roto evitado** (ROJO 8: `c` no construía solo) y **un verde mal contado** que no llegó al informe (ROJO 9 c). Las reglas de la Tienda que se perdían (ROJO 10) no llegaron a `main` | **1 verde falso evitado** (el ROJO del A-5). **2 vueltas al S25, probablemente:** el botón apagado que soltaba el campo (ÁMBAR 3 del A-4; en el S25, los tres envíos con el teclado salieron perfectos, §5.8) y cerrar con el teclado abierto (ÁMBAR K del A-6; la prueba salió perfecta también con el teclado abierto, §9.8). Además, **2 avisos de verde débil arreglados** en el STOP-A (la puerta de `tienda` que no avisaba sin su selector y K-9 sin la rama `capitulo`) |

**Cómo leer «vueltas ahorradas»:** es una estimación, no una medida. Cuento como ahorrado lo que el revisor encontró y se arregló **antes** de la prueba de Victor o del `git add`, cuando esa prueba o ese commit lo habrían tocado. No se puede probar que el S25 habría fallado sin el arreglo.

**Lo que no es del revisor ni del cerrojo, pero cuenta en la misma vara:** la simulación de este STOP-C encontró que el mapa candidato rompía (n) y (p) (`testClavesAlmacen` en el commit equivocado, §10.2-1). La práctica del worktree aislado evitó dos commits rojos antes del `git add`.

### 10.6 · El revisor (STOP-C)
Revisor fresco (`revisor-ajilei`), sobre el árbol sin commits. Contrastó el mapa con `git status` y con la simulación, el normativo v1.1 con el código y la v1.0, la vara con sus fuentes, `CLAUDE.md` y la cabecera de la v1.6. Corrió las pruebas de Mia, del censo y de los guiones (113/113) y la suite entera con `npm test` (134 archivos · 3500/3500). **Veredicto global: VERDE. ROJO 0 · ÁMBAR 6 · VERDE 10** (dos de ellos con nota) y 1 que no aplica (dos caminos de render: la mesa no se toca).

| Punto | Veredicto | Qué hice |
|---|---|---|
| 1b · La v1.1 del corpus entra en (d), y el encargo dice «solo la v1.6» | ÁMBAR | **Decidido por Victor: fuera** (§10.10). Corregidos los tres sitios: la cabecera de la v1.6, §9 del normativo v1.1 y el mensaje de (d) |
| 8b · El paréntesis del orden decía «núcleo → API → arnés → pantallas», y la tabla pone el arnés detrás de las pantallas | ÁMBAR | **Resuelto:** §10.2 dice ahora el orden real (s · f · n · p · a · d) y por qué |
| 9c · El normativo decía «grosor a la mitad de la v1.0», pero la v1.0 no da grosor; y «2.500–3.000 mensajes por dólar» se queda corto | ÁMBAR | **Resuelto:** «a la mitad del de la lámina 1L (4 / 4,5 / 5 px)» y «2.500–3.300» |
| 9e · A quién se atribuían `wt` y `wt1` en §10.4 | ÁMBAR | **Resuelto** por fecha: `wt1` y `wt2` son de este cierre, `wt` del 7-dic. El conteo de `node_modules` es de 156 carpetas, 157 entradas |
| 9f · INV-12 sigue citando el normativo v1.0 §4 | ÁMBAR leve | **Anotado, sin cambio:** la cita vale, porque la v1.0 entra en (d), y el encargo no toca las Invariantes. Para la próxima campaña que abra INV-12 |
| 9d · La vara: los ceros del cerrojo de TIE-2 y de ASI-1 salen de las transcripciones, no de un informe; dos citas de Victor eran paráfrasis | VERDE con nota | **Resuelto:** las dos frases ya no van entre comillas y remiten a §5.8 y §9.8. El origen de los ceros está dicho al principio de §10.5 |
| 10 · La línea de `CLAUDE.md` añade el procedimiento, no solo el rótulo | VERDE con nota | Para que el rector la selle tal cual o la recorte |
| 9b · El normativo contra el código: tiempos, radios, bordes, ventana, umbrales, candados, saludos, las 45 ideas y las cuentas del costo | VERDE | — |
| Alcance (53 de 59 rutas, las 6 de fuera a propósito), protegidos, CSS aditivo, metros, verdes de verdad (la copia del corpus, idéntica al byte), residuos y secretos, cada commit construye, la cobertura del encargo, la cabecera de la v1.6 | VERDE | — |

### 10.7 · Lo que hace Victor en el STOP-C
1. **Revisar el mapa (§10.2)** y decir si la v1.1 del corpus entra (§10.2-4). Con su visto bueno, hago los seis commits por ruta explícita (`git add <rutas>` + `git commit`), en ese orden, y pego los seis SHA.
2. **El push**, en su terminal, con la ceremonia de los tres SHA:
   - `git push origin main`
   - `git rev-parse main`
   - `git rev-parse origin/main`
   - `git ls-remote origin main`

   Los tres deben ser el SHA del commit (d).
3. **Después del push:**
   - ajilei.io en el S25, con Mia real (ficha §5);
   - **borrar** `laminas/asi1/` (ficha §5), las cinco copias sin versionar `docs/AJILEI_ASI-1_Corpus_v1.1.md` a `v1.5.md` (si quiere; §10.3) y las carpetas viejas de `.git/worktrees/` (§10.4).
4. **Sin deploy ni migración:** la base y la función ya están como en el árbol (§1.6, §3.9 y §9.8). El commit solo versiona lo que ya corre.

### 10.8 · Fuera de alcance (anotado, no tocado)
- **El techo general de Mia** quedaba en 5.000 al día, «provisional» en `mia_limites()`, porque nadie lo había fijado antes del STOP-C, como pedía K-4. **Victor lo fijó en el STOP-C** (§10.10).
- **POST-1** y las **tres notas para el normativo de Rankings** (§9.6) pasan a §13 del normativo v1.1.
- `.csj-pronto` (CSS muerto) y el rojo anterior `sal` · `espera-nombres` · `sal.6`, como en §2.7.

### 10.9 · Pruebas, tiempos y aforo
- **Pruebas sobre el árbol final:** `npx eslint .` **0** · `npx vitest run` **3500 / 3500** (134 archivos). La simulación de los seis commits está en §10.4. Varas del arnés: ninguna, porque este STOP no cambia código de la app ni del arnés; las últimas son las del A-6 (§9.2).
- **Después del revisor** solo cambiaron textos de este informe y una línea del normativo, que ninguna prueba lee.
- **Tiempos:** el STOP-C llegó a las 17:30. Recogida de datos, normativo, `CLAUDE.md` y simulación, hasta las ≈ 17:42; informe, ≈ 17:42–17:44; revisor, ≈ 17:44–17:49; arreglos, hasta las ≈ 17:51. **≈ 21 min.**
- **El plan no cortó la sesión.**
- **Hasta el STOP-C, sin `git add` ni commits.** Un protegido abierto y cerrado en la misma tanda (`CLAUDE.md`, §10.1). **Sin deploy ni migración. La clave no se tocó.**

### 10.10 · Decisiones de Victor en el STOP-C y los commits (10-dic-2026)
- **Mapa de seis commits: aprobado.**
- **El corpus v1.1 queda fuera de (d):** solo viaja la v1.6. Lo apliqué en la cabecera de la v1.6 (solo la cabecera; desde «# PARTE A», idéntica al byte), en §9 del normativo v1.1, en el mensaje de (d) y en §10.2, §10.3 y §10.6 de este informe. (d) pasa a 8 archivos y el total, a 52.
- **El techo de 5.000 mensajes al día queda fijado**, ya no provisional, y se revisa con los datos de la ola grande. Está en el normativo v1.1, en §7.2 y en §13. **La migración no se toca:** `20261207190000_asi1_mia.sql` ya corrió en la base y su comentario «provisional» queda como historia. El valor en la base ya es 5.000, así que no hace falta migración nueva.
- **Los commits**, por ruta explícita, en el orden s → f → n → p → a → d, sobre `2d9ed68`:

| # | SHA |
|---|---|
| s | `b3fcf84` |
| f | `ba50558` |
| n | `dd8d747` |
| p | `76b7cde` |
| a | `b821cd0` |
| d | va en el chat (este informe viaja en él) |

- **Cada commit, aislado**, se probó después de hacerlo en un worktree del scratchpad en su propio SHA, con `vite build` y `vitest run`. Los números van en el chat junto al SHA de (d), porque la prueba de (d) es posterior a este informe.
- **Sin push:** lo hace Victor, con la ceremonia de los tres SHA (§10.7).
