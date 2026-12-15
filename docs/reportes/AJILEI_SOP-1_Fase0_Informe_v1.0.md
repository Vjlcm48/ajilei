# AJILEI · SOP-1 · El ticket desde Mia · Informe de la Fase 0 v1.0 (STOP-0)

**Fecha:** 13-dic-2026 · **Ficha:** `AJILEI_SOP-1_Fase0_v1.0.md` · **Solo lectura.** Única escritura: este informe, sin commit.

**Marcas:** ⟂ = lo trajo un lector y no lo comprobé yo. «Por lectura» = sale de leer el código, sin ejecutarlo.

---

## 0 · Constancia del árbol

```
git rev-parse --short HEAD   → 2a717bc
git status --short           → (vacío)
git worktree list            → C:/Users/victo/OneDrive/Documents/ajilei  2a717bc [main]
```

Repetido antes de redactar: igual. No se levantó ningún servidor ni se corrió `vitest`, el arnés, `build` ni los guiones. No se abrió ningún protegido, secreto ni `.env.local`. No se tocó la base real ni la función `mia` desplegada.

---

## 1 · Lo que hay que mirar primero

Siete hallazgos cambian algo de lo que la ficha daba por hecho.

1. **No cabe ningún evento nuevo en la lista de `registrar_evento`, tampoco delante.** El guion de LLE-1 exige que la lista **abra** con `llegada_mostrada`, y el de ANU-1 que la **cierre** `anuncio_ia_vuelto`. Todo lo de en medio está fijado seguido. Un tipo nuevo en cualquier sitio pone en FALLA un guion guardado. **Salida:** que los eventos del ticket los escriba el servidor, como `mia_mensaje` y `mia_tope`; así `registrar_evento` no se toca (§3.4).
2. **Mia sí vuelve a nacer tras un capítulo.** La ficha (B6.1) espera que «reaparezca sin volver a nacer, como tras un capítulo». El código y el normativo dicen lo contrario: nace en el acto, sin la espera (§7.1).
3. **El fallo de la marca no es del todo seguro.** Si las frases S invitan al botón y el modelo olvida la marca, Mia promete un botón que no está. Le pasaría también a quien tenga la app vieja abierta cuando se despliegue el corpus v1.10. **Salida:** que las cuatro frases nombren el botón **y** el correo (§3.2).
4. **El modelo no verá sus marcas anteriores.** El historial vuelve desde el cliente ya sin la marca, así que Mia lee sus respuestas de soporte pasadas sin ella y puede dejar de ponerla (§3.2).
5. **Resend no está al alcance de ninguna función hoy**, por lo que dice el repo. Hace falta un trámite de Victor (§5).
6. **Los avisos pueden gastar el cupo de los códigos de inicio de sesión**, si salen de la misma cuenta de Resend (§5.4).
7. **«Sin lámina» choca con `CLAUDE.md`** («Lámina primero: lo visual se aprueba en una lámina HTML antes del código de producción»), y una ficha no puede relajar una regla permanente. Lo decide Victor (§9, P-6).

---

## 2 · B1 · Lo que dicen los documentos

### 2.1 Normativo de Mia, `docs/AJILEI_ASI-1_Mia_v1.2.md`

- **Soporte, §6.6 (:186):** «**Soporte, solo para lo suyo** (J-5): la cuenta, los pagos, un saldo que no cuadra y los errores del juego. Entonces entrega `soporte@ajilei.io` y dice qué poner. **Nunca manda a soporte por un tema que no es del juego**, aunque el jugador escriba «soporte», ni por una duda del juego que el corpus no cubre.»
- **Privacidad, §7.1 (:220-222):**
  - «No se guarda el texto de ninguna conversación, ni en el servidor ni en el aparato (la conversación vive en memoria y se borra al cerrar la app).»
  - «El servidor guarda **un contador de mensajes por jugador y día** (`mia_uso`) y **la hora de cada intento** (`mia_intentos`, se purga a la hora), **sin texto**. Las dos tablas, con RLS y cerradas al cliente.»
  - «El registro de la función lleva el prefijo del uid, el motivo y el `usage`; nunca el texto, el uid entero ni la clave.»
- **Nacimiento, §11 (:431):** «**Nacer** (`naciendo`), la única forma de aparecer: al abrir la app con Mia en Sí (la primera vez de la sesión espera 2 s invisible), al volver de una partida, al volver a Sí, al acabar un capítulo de la guía encima y **al cerrar La llegada** (LLE-1). Las demás veces, en el acto.»
- **Tiempos, §11 (:440-447):** espera **2 s**, nacimiento **0,95 s**, sobrepaso **1,07** (7 %); entrada, salida y colapso, 0,45 s.
- **Eventos, §10.1 (:394-401):** `mia_abrir {pantalla}`, `mia_idea {clave}`, `mia_ocultar {via}`, `mia_mostrar {via}` (cliente); `mia_mensaje {n}`, `mia_tope {motivo}` (servidor, desde `mia_contar`).

**Cambian en la v1.3:** §6.6 (el botón), §7.1 (la excepción del ticket), §8.3 (textos nuevos), §10.1 (eventos), §11 (los dos tiempos y el video como causa de ocultarse) y §1 (una fila para el video).

### 2.2 Corpus v1.9

- **Las frases S-1 a S-4:** `supabase/functions/mia/corpus.md:76-79` = `docs/AJILEI_ASI-1_Corpus_v1.9.md:113-116`. Las cuatro llevan hoy el correo.
- **Quién las elige:** el modelo. La regla A.2.6 (`corpus.md:35`) dice «Usa una frase del banco (A.3, «Soporte»)», y A.3 (`corpus.md:45-49`) manda copiar, alternar y decirlas **en el idioma del jugador**. El servidor no inserta ni reconoce ninguna.
- **La prueba que vigila la copia al byte:** `scripts/testFuncionMia.test.js:406`.
- **El banco original no está en el repo:** `AJILEI_Mia_Frases_v1.0.md` solo aparece citado. Su texto vigente es el A.3 del corpus.
- **Otras líneas del corpus que la v1.10 debe tocar:**
  - `:38` (A.2.9): «El servidor solo guarda un contador y la hora de cada mensaje, sin su texto». Dejará de ser exacto cuando el jugador envíe un ticket.
  - `:35` y B.22 (`:594-596`): «Pide que incluyan su nombre de usuario, qué pasó, cuándo y en qué aparato». Con el botón, usuario y fecha van solos. **El aparato no va en el ticket** (los datos aprobados son una lista cerrada).
  - B.23: qué es el botón «Enviar a soporte».

### 2.3 Invariantes, `docs/AJILEI_Invariantes_v1.0.md`

- **Ninguno lleva los 2 s, los 0,95 s ni el rebote.** Con 1,4 s + 0,65 s no cambia el texto de ninguno: los tiempos viven en el normativo §11 y en `scripts/testMia.test.js`.
- Nombran a Mia INV-12 (:52), INV-87 (:127), INV-99 (:139) e INV-100 (:140).
- **Cambia INV-87:** dice «Los eventos de Mia no llevan texto: una clave corta cada uno» y nombra a `mia_contar` como quien escribe los del servidor. Hay que sumar los del ticket.
- **Aplican sin cambiar:** INV-30 (peso), INV-71 (cascada al borrar la cuenta), INV-83 (`profiles` por columnas) e INV-84 (textos en su trozo).
- **Nuevo, INV-102** (el último es el 101): el ticket guarda solo lo que el jugador envía; usuario y uid salen del token; la marca nunca se ve.

### 2.4 ECO-1 v1.4 y la pausa de anuncio

- **El video, §11 (:92-120):** simulado, unos 40 s, 500 HC, hasta 8 al día. Cerrado antes, «no cobra y **no cuenta como uno de los 8**» (:99). Completado, celebración de unos 2 s (:103). «En la mesa no se pide» (:101).
- **Mia durante el video:** ECO-1 no dice nada. Solo la nombra en §12 (La llegada, :137).
- **La pausa de anuncio no vive en ECO-1**, sino en `AJILEI_APU-1_Reglas_v1.13.md` §8.6 y §8.8 ⟂, Tienda v1.9 §10.2 e INV-98. Tampoco nombran a Mia ⟂.

### 2.5 Consultas guardadas

- **Solo `MED · 13 · Vigilancia de la medición`** lee los `mia_*` (`supabase/consultas/med_13_vigilancia.sql:16-17`). Columnas: `seccion, nombre, valor, ultima_fila, estado, detalle`.
- Los eventos del ticket entran en su lista de tipos (:12-18) y en el comentario de cuándo callan con razón.
- No hay ninguna consulta de uso de Mia.

---

## 3 · B2 · El servidor de Mia y la marca

### 3.1 El recorrido de una llamada, `supabase/functions/mia/nucleo.js`

| Paso | Dónde |
|---|---|
| Token verificado en local; el uid sale de `sub` | :81-105, :228-231 |
| Cuerpo `{ mensaje, historial?, primera? }`: 300 caracteres, 10 turnos | :40-44, :116-130, :234 |
| Corpus y clave presentes; si no, 500 | :238-242 |
| Nombre desde `profiles`, nunca del cuerpo | :245; `index.ts:83-86` |
| Candados en `mia_contar`, antes de llamar a Claude | :249-255; `20261207190000_asi1_mia.sql:100` |
| Petición: `system` es solo el corpus, en caché | :168-177 |
| Llamada; si falla, se devuelve el mensaje | :259-266 |
| Respuesta | :269-281 |

- **La respuesta buena es `{ ok: true, texto, ahora }`** (:281, :216). No hay más campos.
- **Eventos:** la función no escribe ninguno. Los dos del servidor los escribe `mia_contar` dentro de su transacción.
- **El ritmo (6 por minuto) y los 40 al día** viven en `mia_limites()` (migración :70).

### 3.2 La marca de soporte

**Hoy no existe ninguna clasificación**, ni en el servidor ni en el cliente. Lo único aparte es `stop_reason: 'refusal'` → `rechazo` (:270), que es otra cosa.

| Forma | A favor | En contra |
|---|---|---|
| **(a) Marca `[SOPORTE]` que el servidor retira** | Una llamada, unos pocos tokens de salida, vale en cualquier idioma | Depende de que el modelo la ponga |
| (b) Detectar S-1 a S-4 | Sin tocar el corpus | Se rompe siempre que Mia traduce (A.3 regla 3 se lo manda) o adapta el remate (regla 1) |
| (c) Segunda llamada | Clasificación aparte | Otra llamada por mensaje: más costo, y sobre los 2,5–3 s medidos (normativo §7.3) |

**Recomendación: (a), como propone el rector, con cuatro condiciones:**

1. **La marca se retira en cualquier sitio del texto**, no solo al principio. El jugador nunca la ve aunque el modelo la ponga al final o dos veces.
2. **Las frases S nombran el botón y también el correo.** Así valen si falta la marca, si la app es vieja o si el ticket falla. Además deja en pie la prueba que exige el correo en las cuatro (`testFuncionMia.test.js:388`).
3. **La marca vuelve al historial que ve el modelo.** El cliente guarda en ese turno que fue de soporte y lo manda; el servidor le repone la marca. Sin esto, la segunda pregunta de soporte de una conversación es la más expuesta. Cuánto se nota solo se sabe preguntando a Mia de verdad.
4. **Si al quitar la marca no queda texto,** se trata como «respuesta sin texto», el camino que ya existe (:275-279).

**La caché:** la instrucción vive en el corpus, que es todo el `system`. El deploy la reescribe una vez (≈ USD 0,0026, normativo §7.3). Lo demás es marginal: las líneas nuevas, leídas de la caché, y los tokens de la marca en las respuestas de soporte. No hay otro coste.

**Abuso:** un jugador puede pedirle a Mia que escriba la marca. Solo gana un botón; lo frena el tope diario.

### 3.3 Lo que el servidor sabe para el ticket

| Dato | ¿Lo tiene hoy? |
|---|---|
| uid | Sí, del token |
| Nombre de usuario | Sí, de `profiles` |
| Fecha | Sí |
| **Pantalla** | **No.** El cuerpo no la lleva (`src/lib/miaApi.js:49`, y la prueba `miaApi.test.js:71` fija las tres claves). Hoy solo va a la base en `mia_abrir`, por otro camino (`miaCanal.js:63`) |
| Mensaje | Llega, pero no se guarda |

- **La pantalla la manda el cliente al enviar el ticket.** El servidor la acepta solo si es un identificador corto, la regla que ya usan los eventos de Mia. Debe ser la de **cuando preguntó**, no la de cuando toca el botón.
- **El historial no va en el ticket.** Confirmado: nada lo obliga, y el ticket es otra petición con su propio cuerpo.
- **Recomendación:** el mensaje que provocó la respuesta de soporte, tal cual, sin la línea opcional (§6.2).
- **Límite honesto:** el servidor no guarda texto, así que no puede comprobar que ese mensaje sea el que el jugador le escribió a Mia.

### 3.4 Los eventos

**La línea vigente**, `20261212200000_lle1_eventos.sql:48`:

```
not in ('llegada_mostrada', 'llegada_regalo', 'llegada_aprende', 'llegada_lobby', 'pvp_reconexion', 'mia_abrir', 'mia_idea', 'mia_ocultar', 'mia_mostrar', 'anuncio_ia_inicio', 'anuncio_ia_omitido', 'anuncio_ia_vuelto')
```

**La regla «delante» de LLE-1** está escrita en esa migración (:18-21) y valía para los dos guiones de entonces. El guion de la propia LLE-1 la cerró:

| Guion guardado | Qué exige |
|---|---|
| `asi1_mia_verificacion.sql:140` (A7) | de `pvp_reconexion` a `mia_mostrar`, seguidos |
| `anu1_verificacion.sql:67-68` (A2) | de `mia_mostrar` a `anuncio_ia_vuelto')`, cerrando |
| `lle1_verificacion.sql:63-64` (A2) | `not in ('llegada_mostrada', …, 'pvp_reconexion', `, abriendo, y seguido hasta el cierre |

`npm run guiones` aplica todas las migraciones y luego corre todos los guiones (`scripts/guiones.mjs:12-17`), así que lo vería antes del `db push`. También lo fijan `src/lib/llegadaMedir.test.js:32-35` y `src/lib/anuncioIAMedir.test.js:51-56`.

**Recomendación: los tres los escribe el servidor y `registrar_evento` no se toca.** Es el molde de `mia_mensaje`. De paso, el cliente no puede fingirlos (INV-87).

| Evento | Cuándo | Datos |
|---|---|---|
| `soporte_ofrecido` | Mia marcó soporte | `{ id }`, el de esa respuesta |
| `soporte_enviado` | el ticket quedó guardado | `{ id }` |
| `soporte_fallo` | el servidor lo rechazó | `{ motivo }` |

- `soporte_ofrecido` dice que el servidor mandó la marca, no que el botón se viera.
- `soporte_fallo` no puede contar una red caída ni una base caída. Eso queda, si acaso, en el registro de la función.
- La tabla `eventos` admite los tres nombres (`eventos_tipo_chk`, `20261116120000_med1a_eventos.sql`).
- **Sí hace falta migración**, por la tabla y sus funciones.

---

## 4 · B3 · El ticket en la base

### 4.1 La tabla `tickets_soporte`

No existe nada de OPI-1 (`opiniones`, `tickets` o parecido) ni en migraciones ni en documentos ⟂. El molde es `mia_uso` (`20261207190000_asi1_mia.sql:30-45`).

| Columna | Qué es |
|---|---|
| `id` | identidad, llave primaria |
| `jugador_id` | a `profiles`, con borrado en cascada. Se propone este nombre y no `uid`: es el de `mia_uso` y `eventos` |
| `respuesta_id` | el identificador de la respuesta de soporte; **único**. Es lo que impide dos tickets de la misma respuesta |
| `usuario` | el nombre de ese momento (se puede cambiar cada 30 días) |
| `pantalla` | identificador corto, 1 a 40 |
| `mensaje` | de 1 a 500 caracteres. Hoy nunca pasará de 300, el tope del campo |
| `creado_en` | con índice |
| `estado` | `nuevo` / `atendido` |
| `aviso_enviado` | nace en falso |

- **Cascada:** si el jugador borra su cuenta, sus tickets se van (INV-71). `premios_guiada` no tiene llave foránea a propósito; aquí no hay razón para copiarlo.
- **RLS sin políticas** y todo revocado a `public`, `anon` y `authenticated`.
- **Guiones:** `sop1_verificacion.sql` (la de Victor, no escribe) y `sop1_datos_verificacion.sql` (solo `npm run guiones`), declarados en `scripts/eco/guionesCore.mjs`. Un guion sin declarar hace fallar al corredor.

### 4.2 El camino de escritura

**Recomendación: (a), dentro de `mia`, como acción `ticket`.**

- `nucleo.js` ya recibe sus dependencias inyectadas, y el token, CORS y el registro se comparten. Una función aparte copiaría el verificador, que ya está copiado una vez de `partida` (:76-78).
- La acción se separa **antes** de `mia_contar` y de exigir el corpus y la clave de Claude: un ticket no gasta mensaje y funciona aunque Claude esté caído.
- **Forma del cuerpo:** `{ accion: 'ticket', respuesta, pantalla, mensaje }`. Sin `accion` es una conversación, como hoy, así que la app vieja sigue funcionando.
- **La respuesta de soporte** pasa a ser `{ ok: true, texto, soporte: true, respuesta: <id> }`. Sin marca, `soporte: false`.
- **La base:** dos funciones solo para `service_role`, molde de `mia_contar`. Una anota la oferta y da el identificador; la otra valida, cuenta, guarda y anota en una sola transacción. Si el servidor insertara directamente en la tabla, dos toques a la vez podrían saltarse el tope.

Contra (b): el correo saldría por un webhook, una pieza más y configurada fuera del repo.

### 4.3 Los candados

| Candado | Cómo |
|---|---|
| Uno por respuesta | `respuesta_id` único. El segundo toque recibe «ya está», que el cliente pinta como «Listo» |
| Solo de una oferta real | existe un `soporte_ofrecido` de ese jugador con ese identificador |
| 5 por jugador y día de Chicago | se cuentan sus tickets de hoy |
| Largo y pantalla | en la función y en la tabla |
| `usuario` y `jugador_id` | del token, nunca del cuerpo |

- **Al llegar a 5, Mia no ofrece el botón**: la oferta contesta que no y queda el correo de la frase. Así el jugador no se topa con un error.
- **`mia_intentos` no sirve aquí.** Es el ritmo de la conversación: un ticket le quitaría un intento a la siguiente pregunta.

### 4.4 La lectura para Victor

Nada en la app. Consulta guardada propuesta, `supabase/consultas/sop_01_tickets.sql`. **No ejecutada; la tabla no existe todavía:**

```sql
-- SOP · 01 · Tickets
select t.id,
       t.creado_en at time zone 'America/Chicago' as fecha,
       t.usuario, t.pantalla, t.mensaje, t.estado, t.aviso_enviado as aviso
  from public.tickets_soporte t
 order by (t.estado = 'nuevo') desc, t.creado_en desc
 limit 200;
```

- Llevaría comentada la sentencia para marcar uno como `atendido`, como hace `tie_01_pedidos.sql` con los avatares.
- **Recablea:** `scripts/eco/consultasCore.mjs` solo admite los prefijos MED, NOC y TIE (:15-51 y la lectura de la cabecera), con su prueba (`consultasCore.test.js:37`) y el README de la carpeta.
- **Retención:** se decide en junio de 2027, con la purga de eventos (`supabase/consultas/README.md`). Esta tabla sí guarda texto del jugador, así que conviene que no se olvide.

---

## 5 · B4 · El correo con Resend

### 5.1 Dónde está hoy

- **Una sola mención del proveedor:** `docs/reportes/AJILEI_CFG-1_Fase1d-0_Sonda_Informe_v1.0.md:88`, «…son **dos correos** para el cupo de Resend». Da a entender que los códigos de Auth salen por Resend, configurado en el panel.
- **El resto de «resend» no es el proveedor**, sino el método de reenvío de Supabase Auth (`src/lib/correoApi.js:135`).
- **Ninguna función manda correo** y ningún archivo nombra una clave de Resend.
- **No está documentado en el repo:** el remitente de los códigos, el dominio verificado, el plan y sus límites, ni quién recibe `soporte@ajilei.io` ⟂.

**Si la clave ya existe como secreto** no se puede saber leyendo el repo. Lo dice `npx supabase secrets list --remote`, que enseña nombres y nunca valores. Lo corre Victor.

### 5.2 Lo que necesita la función

Una petición a la API de Resend, con un tope corto de espera, **después** de guardar el ticket:

- **Secreto:** `RESEND_API_KEY`.
- **Destinatario:** `soporte@ajilei.io`.
- **Remitente:** una dirección del dominio verificado. Mejor una distinta del buzón (por ejemplo, `avisos@ajilei.io`): un correo de `soporte@` a `soporte@` es más fácil que acabe en no deseado.
- **Asunto:** `[AJILEI soporte] <usuario> · <pantalla>`. Los dos están limitados por formato (`0001_sup2a_identidad.sql:40`), así que no se puede colar nada.
- **Cuerpo, en texto plano:** fecha, usuario, pantalla, id del ticket y mensaje.

**📄 Trámite de Victor en la tanda** (no ejecutado):
1. Confirmar en Resend el dominio verificado y el límite diario del plan.
2. Crear una clave solo para enviar.
3. En su terminal: `npx supabase secrets set RESEND_API_KEY=<pegar aquí> --remote`.
4. Mandar un correo a `soporte@ajilei.io` y confirmar que llega.

La clave no pasa por el chat ni por el repo. Conviene ampliar a las claves de Resend la prueba que hoy busca las de Anthropic en el árbol (`testFuncionMia.test.js:419`).

### 5.3 `Reply-To`

- El correo de la cuenta no está en `profiles`. El servidor lo lee de Auth con la llave de servicio, solo al enviar el ticket. No se guarda ni se escribe en el registro.
- **Obliga a cambiar la línea de privacidad aprobada**, que dice «nada más» y no nombra el correo. Propuesta: «Se envía a soporte tu nombre de usuario, tu correo, la pantalla, la fecha y tu mensaje; nada más.»
- «Este mensaje» se cambia por «tu mensaje»: debajo de una respuesta de Mia, «este» se lee como el de Mia.

### 5.4 Si Resend falla

- El ticket ya está guardado, el jugador ve «Listo», `aviso_enviado` queda en falso y la consulta lo enseña. Nunca se reintenta desde el cliente.
- **El cupo compartido:** si los avisos usan la misma cuenta que los códigos de inicio de sesión, una racha de tickets podría dejar sin código a quien intenta entrar. **Recomendación:** un tope diario de avisos para toda la app (por ejemplo, 30). Por encima, el ticket se guarda sin correo.
- **Límite diario del plan gratuito:** no está en ningún documento del repo. Lo confirma Victor.

---

## 6 · B5 · El botón bajo la respuesta

### 6.1 Dónde cabe

- **El trozo:** `trozos.mia` (`src/lib/trozos.js:46`): `src/components/Mia.jsx`, `src/styles/mia.css`, `src/config/textos.mia.es.js`, `miaCore`, `miaCanal` y `miaApi`.
- **Las respuestas se pintan en `Mia.jsx:772-774`**, una por párrafo, en una columna con 10 px de separación (`mia.css`, `.mia-charla`).
- El botón y su línea caben como pieza propia justo después de ese párrafo. El campo de escribir es otra caja y no se mueve.
- **Al llegar la respuesta**, la conversación baja sola al final (`Mia.jsx:576-579`), así que el botón queda a la vista si cabe.
- **O1:** la caja del botón y su línea mantiene el alto en todos los estados. Si encogiera al pasar a «Listo», movería los mensajes posteriores.

**Pantallas chicas (estimado, sin medir).** Una respuesta S de 3 líneas (≈ 90 px), el botón (44) y la línea de privacidad en dos renglones (≈ 36) suman unos **190 px**.
- 360×640 completa: cabe de sobra.
- 360×640 en tamaño media: ≈ 205 px libres. Justo.
- **Acostado (360 de alto): ≈ 190 px libres.** Puede quedar cortado y pedir desplazar. Es lo primero que hay que medir.

**Dos pruebas que el CSS nuevo tiene que respetar** (`scripts/testMia.test.js`): dentro de la ventana no puede haber más animación que la de los puntitos (:213-218), y la lista de transiciones del teléfono vertical está fijada (:354-359).

### 6.2 Los estados

«Enviar a soporte» → «Enviando…» → «Listo, soporte lo recibió» · error: «No se pudo enviar; escribe a soporte@ajilei.io».

**Recomendación: un toque y listo, sin paso de edición.**
- La ventana no tiene ninguna forma barata de pedir una línea más. El único campo es el de escribir a Mia, y reutilizarlo confunde a quién se le escribe. Otro campo abre el teclado justo donde falta alto.
- **Lo que se pierde:** si el último mensaje fue «sí» o «no me llegó», el ticket dice poco. Con `Reply-To`, Victor puede preguntar.
- **«Listo» sustituye al botón y se queda.** La ficha pide que el botón desaparezca; así desaparece sin mover nada.
- Tras un error el botón no vuelve: queda el correo.

El estado debe vivir en el mensaje, dentro de `miaCanal`, y no en el componente: si el jugador cierra la ventana o cambia de pantalla a medio envío, no se pierde.

### 6.3 Textos

En `src/config/textos.mia.es.js`, nada en el JSX:

| Clave | Texto |
|---|---|
| `mia.sop.boton` | Enviar a soporte |
| `mia.sop.privacidad` | Se envía a soporte tu nombre de usuario, tu correo, la pantalla, la fecha y tu mensaje; nada más. |
| `mia.sop.enviando` | Enviando… |
| `mia.sop.listo` | Listo, soporte lo recibió |
| `mia.sop.error` | No se pudo enviar; escribe a {correo} |

`{correo}` sale de `CORREO_SOPORTE` (`src/config/soporte.js`), como ya hacen los textos fijos. Si Victor dice que no al `Reply-To`, la línea vuelve a la aprobada.

### 6.4 Donde el botón no puede salir (por lectura)

- **En el tope diario:** confirmado. Con un 429 Claude no se llama (`nucleo.js:251-254`) y el cliente pinta un texto fijo (`miaCanal.js:133-135`) que no puede llevar la marca. `mia.fijo.tope` no cambia.
- **En el rechazo del modelo** (`mia.fijo.rechazo`) tampoco: sigue con el correo.
- **Con Mia en No al abrir la app:** confirmado. `MiaRanura.jsx:53-59` solo pide el trozo con Sí, así que nada de SOP-1 se descarga. Si el jugador la esconde después, el trozo ya está cargado, pero no hay ventana ni botón.

### 6.5 Peso

`1.8b` no debería moverse de 185,6 KiB: todo cabe en el trozo de Mia, que una prueba ya mantiene fuera de la entrada (`testEntradaLigera.test.js:55-57`). La señal del video también cabe ahí (§7.2). La cifra la confirma `peso` en la tanda.

---

## 7 · B6 · Los dos ajustes

### 7.1 La señal `oculta`

- **Se enciende en un solo sitio:** `src/App.jsx:1098`, `oculta={capitulo !== null || llegadaAbierta}`. `capitulo` está en :272 y `llegadaAbierta` en :493.
- **Qué hace en `Mia.jsx`:** la quita en el acto, sin colapso (:299, :321, :668).
- **Cómo vuelve:** **nace otra vez**, sin la espera de 2 s (:319, `nacer(false)`). Es el mismo camino tras un capítulo y tras La llegada, y lo manda el normativo §11. Solo si la ventana estaba abierta vuelve sin nacer.

**Recomendación:** que tras el video también nazca, en 0,65 s. Es la regla sellada «un solo nacimiento, siempre que aparece» (N-2). Reaparecer de golpe sería una excepción nueva, que habría que escribir y vigilar.

### 7.2 El video de recompensa

**Por qué hoy se puede abrir el chat encima (por lectura).** Las capas del video llevan z 900 y 1000, más que el 890 de Mia, pero cuelgan de `.vid-raiz` (`src/styles/video.css:19-24`), que es `position: fixed` sin z propio. Eso encierra sus números dentro de una caja de nivel 0, y la burbuja queda por encima. Cuadra con lo que vio Victor. Uno de los lectores concluyó lo contrario al comparar solo los números.

- **Se abre en** `controlVideo.pedir` (`src/lib/controlVideo.js:137`), desde Retar y desde el estante Monedas. Las capas las monta `MarcoVideo.jsx:96`.
- **La señal ya existe:** `ocupado` (`MarcoVideo.jsx:73`), en el contexto del video. Es verdadera desde el toque hasta que todo se cierra: pidiendo, viendo, «Guardando tu premio…», «no hay videos» y la celebración.
- **Punto propuesto:** que `Mia.jsx` lea ese contexto (`useVideo`), porque ya vive dentro de `MarcoVideo`. Ventajas frente a pasarlo por `App`:
  - `App` sigue sin repintarse con el video, como se decidió en la 1g;
  - la entrada no pesa más;
  - no se toca el literal de `App.jsx:1098`, que el control rojo `mia-antes` de `lle` sustituye letra por letra (`scripts/lle/lle.mjs:79`).
- **Incluye la celebración** (2,2 s, `videoCore.js:196`). Recomendado: Mia nace cuando termina y no compite con la moneda.

**La ventana abierta al empezar el video** (posible en la PC y acostado, donde no tapa todo): se quita y vuelve abierta al cerrarlo, con la conversación. Detalle por comprobar: la ventana podría volver creciendo desde su esquina y no desde la burbuja, porque esa medida no se repite al reaparecer (`Mia.jsx:507-509`).

**La pausa de anuncio** no necesita nada. Las dos viven en la mesa (`GameTable.jsx:3221` y `PartidaPvP.jsx:20`), donde Mia no está. No hay ninguna fuera de la mesa. El video de SumaMente también va fuera del marco (`App.jsx:1280-1287`).

### 7.3 Los dos tiempos

| Qué | Dónde | Hoy | Propuesto |
|---|---|---|---|
| Espera | `mia.css:50` y su respaldo en `Mia.jsx:169` | 2 s | **1,4 s** |
| Nacimiento | `mia.css:51` y su respaldo en `Mia.jsx:170` | 0,95 s | **0,65 s** |
| **Total** | | 2,95 s | **2,05 s (−30,5 %)** |

- **El rebote se conserva solo:** los fotogramas de `mia-nace` van en porcentajes (`mia.css:388-394`) y el 7 % es una variable aparte. El pico pasa de 0,78 s a 0,53 s.
- **El nacimiento reutilizado usa los mismos valores.** Salir de una partida, volver a Sí, acabar un capítulo o cerrar La llegada pasan a 0,65 s. La espera solo cuenta al abrir la app.
- **«¿Te ayudo?» también se adelanta** 0,9 s al abrir: sale 1,5 s después de que la burbuja está (`Mia.jsx:374-382`).
- El 2,05 cuenta desde que llega el trozo de Mia, no desde que se abre la app.

### 7.4 Qué recablear

**Hay que cambiar:**
- `scripts/testMia.test.js:118` (los seis valores) y el título de :117. Las comparaciones entre CSS y JSX (:141-142) se ajustan solas.
- Los comentarios que citan los números: `Mia.jsx:46`, `cfg.mjs:1118-1119` y `tienda.mjs:142-143`.
- El normativo, §11.

**Siguen valiendo, porque esperan al estado y no al reloj (por lectura):** `cfg` (`cfg.mjs:364-373`, :1120, :1126), `tienda` (`tienda.mjs:150-157`), `lle` con su control ⟂ y `tut puerta` ⟂. `lob` no espera a Mia ⟂.

**Capturas selladas:** las de `cap` son de la mesa, sin Mia ⟂. `tab fuera` fotografía el lobby, Retar, Salas y Armar, pero compara en vivo contra otra versión y no contra una imagen guardada ⟂; antes de la foto termina las animaciones finitas ⟂. Ninguna referencia sellada lleva la burbuja a medio nacer. Si alguna vez se corre `tab fuera` contra una versión con los tiempos viejos, puede salir una diferencia que no es un defecto.

---

## 8 · B7 · Arnés y plan

### 8.1 El servidor imitado

- **El arnés no imita a Mia.** La llamada cae en la respuesta por defecto, una lista vacía (`scripts/arnes/nucleo.mjs:346`), y la ventana pintaría el texto fijo del fallo.
- **Ninguna vara le pregunta nada** ni lee una respuesta ⟂.
- **Propuesta:** una ruta imitada de `mia`, con un texto normal para cualquier pregunta y `soporte: true` para una pregunta fija, más la acción `ticket` con sus tres finales (bien, repetido, fallo). Ninguna llamada real.

### 8.2 La vara `diagDSK sop`

| Caso | Qué afirma |
|---|---|
| `sop.normal` | una respuesta normal no enseña botón |
| `sop.boton` | la de soporte sí, con su línea de privacidad y zona de 44 |
| `sop.envio` | un toque manda **una** petición, con pantalla y mensaje y sin historial; pasa a «Listo» y no se repite |
| `sop.error` | con fallo sale el correo |
| `sop.caja` | Δ = 0 entre estados, en los cinco tamaños |
| `sop.video` | con el video abierto no hay Mia; al cerrarlo, vuelve |
| `sop.tiempos` | 1,4 s y 0,65 s |

- **Controles rojos:** una respuesta normal que enseñe el botón, y Mia visible con el video.
- **Tiempo estimado:** 2–3 min, con el video corto del bypass (`?apu=video:3000` ⟂).
- **Además:** `cfg`, `lle`, `tienda`, `video`, `tut puerta` y `humo` (que incluye `lob` ⟂). `tienda` y `tut puerta` se suman a la lista de la ficha porque esperan a la burbuja o abren la ventana; `video`, porque el ajuste (a) lo toca.
- **Sin control largo de las IAS:** confirmado, no toca la mesa.

### 8.3 Pruebas en `vitest`

La función ya tiene las suyas, sin red: `scripts/testFuncionMia.test.js`. Se añade:
- con marca, en cualquier sitio: sale sin ella y con `soporte: true`; sin marca, `false`;
- la acción `ticket`: usuario del servidor y no del cuerpo, no cuenta como mensaje, cada candado, y «Listo» aunque Resend falle;
- el registro tampoco lleva el texto del ticket ni el correo (amplía :241).

**Se recablean:** `testFuncionMia.test.js` (la versión del corpus y :407), `miaApi.test.js` (:25 y :71, la forma de la respuesta y del cuerpo), `guionesCore` y `consultasCore`.

### 8.4 El plan de la tanda

Tal como lo pide la ficha, sin empezarlo. Minutos estimados.

| Tramo | Qué | Min |
|---|---|---|
| **L** (si Victor la quiere, P-6) | Lámina corta: el botón y sus cuatro estados en los cinco tamaños → **STOP-L** | 30 |
| **S** | Migración, dos guiones, consulta `SOP · 01`, la 13, la función (marca, `ticket`, Resend) y sus pruebas → **STOP-S** | 75 |
| *Victor* | 📄 Resend → `db push` → guion → deploy → humo | 20 |
| **A** | Botón, los dos ajustes, corpus v1.10, ruta imitada, vara `sop` | 100 |
| *Victor* | **Segundo deploy de `mia`**, con el corpus v1.10, justo antes del **STOP-T** por túnel | 30 |
| **Cierre** | Mia v1.3, Invariantes, commits → **STOP-C** | 40 |

- **Son dos deploys, no uno.** El primero lleva la función con el corpus v1.9: sin la instrucción, la marca no sale y el jugador no nota nada. El segundo activa la marca.
- **Primero el `db push` y después el deploy:** la función nueva llama a funciones de la base que aún no existirían.
- **Entre el segundo deploy y el push**, los jugadores de `ajilei.io` ya leerán las frases nuevas sin tener el botón. Por eso llevan también el correo. Conviene que esa ventana sea corta.
- **La Noche:** ningún `db push`, deploy ni push el sábado 19 de 16:00 a 20:00, hora de Chicago.

**Archivos:**
- *Servidor:* `supabase/functions/mia/{index.ts, nucleo.js, corpus.md}`, una migración, dos guiones y dos consultas con su README.
- *Cliente:* `Mia.jsx`, `mia.css`, `miaApi.js`, `miaCanal.js`, `miaCore.js`, `textos.mia.es.js`.
- *Arnés:* `scripts/sop/sop.mjs` (nuevo), `diagDSK.mjs`, la ruta imitada, `orquestaCore.mjs` ⟂ y las pruebas de §7.4 y §8.3.
- *Documentos:* Corpus v1.10, Mia v1.3 e Invariantes.
- **Protegidos: ninguno esperado.** No se contrastó con la lista canónica, que la ficha manda no abrir; hay que hacerlo al empezar la tanda.

---

## 9 · Riesgos y preguntas

### Riesgos, de mayor a menor

1. **El modelo olvida la marca**, sobre todo en la segunda pregunta de soporte. Se sabe preguntando a Mia de verdad en el STOP-T; propongo una lista de 10 preguntas, en español y en otro idioma.
2. **El cupo de Resend compartido** con los códigos de inicio de sesión.
3. **Nadie tiene documentado quién recibe `soporte@ajilei.io`.** Si el buzón no llega, los avisos se pierden en silencio, aunque el ticket queda en la base.
4. **La marca en respuestas que no son de soporte** (un tema ajeno con la palabra «soporte»). Lo cubre la regla A.2.6, pero hay que probarlo.
5. **La ventana acostada**, donde el botón puede quedar cortado.
6. **Tickets poco útiles**, con un último mensaje de una palabra.

### Preguntas para Victor

| # | Pregunta | Recomendación |
|---|---|---|
| P-1 | ¿Cómo se marca soporte? | **(a)** la marca que retira el servidor, con las cuatro condiciones de §3.2 |
| P-2 | ¿Dónde vive la acción `ticket`? | **Dentro de `mia`** |
| P-3 | ¿El aviso lleva `Reply-To` con el correo de la cuenta? | **Sí**, y la línea de privacidad lo nombra |
| P-4 | ¿El ticket pide una línea más? | **No:** un toque, con el mensaje tal cual |
| P-5 | ¿Tope por jugador y día? | **5**, y 30 avisos por correo al día para toda la app |
| P-6 | ¿Lámina? `CLAUDE.md` la exige y la ficha no puede quitarla | **Sí, corta:** una pieza y cuatro estados, por la regla y por la ventana acostada. Si Victor prefiere saltarla, que lo diga expresamente |
| P-7 | ¿Quién escribe los eventos del ticket? | **El servidor**, sin tocar `registrar_evento` |
| P-8 | ¿Cómo vuelve Mia tras el video? | **Naciendo**, en 0,65 s y después de la celebración |
| P-9 | ¿Las frases S conservan el correo junto al botón? | **Sí**, las cuatro |
| P-10 | ¿Remitente del aviso? | **Uno distinto de `soporte@`**, en el dominio ya verificado |

**Datos que solo tiene Victor:** si `RESEND_API_KEY` ya existe, el remitente y el dominio que usa Auth, el límite diario del plan y quién recibe `soporte@ajilei.io`.

---

## 10 · Cuadro resumen

| Tema | Hoy | Propuesta |
|---|---|---|
| Marca de soporte | No existe | `[SOPORTE]` desde el corpus; el servidor la retira |
| Forma del JSON | `{ ok, texto, ahora }` | más `soporte` y `respuesta` |
| Tabla y RLS | No existe | `tickets_soporte`, RLS sin políticas, cascada |
| Escritura | — | acción `ticket` en `mia`, con una función atómica en la base |
| Resend | Solo Auth, por lo que dice el repo; sin secreto conocido | `RESEND_API_KEY`, trámite de Victor |
| Botón | — | bajo la respuesta, un toque, cuatro estados en una caja fija |
| `oculta` y el video | La burbuja queda encima del video | Mia lee `ocupado`, sin tocar `App` |
| Tiempos | 2 s + 0,95 s | 1,4 s + 0,65 s; una prueba y tres comentarios |
| Eventos | Seis `mia_*` | tres `soporte_*`, escritos por el servidor |
| Migración | — | una, sin tocar `registrar_evento` |

---

## 11 · Cierre de la sesión

- **Tiempo real:** de las 18:22 a las 18:26 para leer y contrastar, más la redacción. Dentro del tope de 30 min.
- **Lectores `Explore`:** dos de los tres permitidos (arnés y documentos). Ninguno escribió nada.
- **El plan no cortó la sesión.**
- **Pruebas corridas:** ninguna, por la ficha. Todo lo que dice «por lectura» está sin ejecutar.
- **Sin confirmar, y qué lo confirmaría:**
  - que la burbuja quede sobre el video: abrir uno en el S25;
  - cuánto acierta la marca: preguntar a Mia en el STOP-T;
  - el alto del botón acostado: la lámina o la vara;
  - el peso de `1.8b`: `peso` en la tanda.
- **Fuera de alcance, anotado y sin tocar:** ECO-1 v1.4 §11 (:101) aún dice que el «+» abre «Conseguir monedas»; desde TIE-1 1a abre el estante Monedas de la tienda (`MarcoVideo.jsx:30-33`).

**STOP-0.** No se empezó la tanda.
