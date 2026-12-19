# AJILEI · GEN-1 · Tanda 1b + 1c · Informe v1.0

**Ficha:** `AJILEI_GEN-1_Tanda1bc_v1.0.md` (18-dic-2026), con el cambio de Victor a la regla 5 de §0: el botón «Entrar con Google» **sí** se publica visible. Al tocarlo sale el toast `por.google.pronto` y luego se enfoca el correo; no llama a ningún proveedor. El lema sigue siendo «Solo tu correo». La exención de contraste de `diagPUE` se traduce al botón nuevo (tramo B).
**Sesión:** la misma de la lámina (sellada el 18-dic a las 21:27).
**Estado:** tramo A aplicado en producción y verificado (§A.12); tramo B hecho y **STOP-T cerrado por Victor el 19-dic, con T1–T10 en sí** (§B.11); tramo C: revisor en VERDE a la tercera (§C.8) y seis commits según el mapa de §C.2. Falta lo de Victor: el push, el despliegue de `mia` y los borrados.

---

## §0 · Árbol

- **Base desde el 19-dic: `main` = `87f933a`** (= `origin/main`), por aviso del rector: ANI-1 publicó tres commits. El tramo A y la primera vuelta de varas del tramo B se hicieron sobre `2cca185`. GEN-1 sigue sin commits. La medida sobre la base nueva está en §B.9.
- Encima están los archivos de la lámina sin commit, que son parte de esta tanda, y los dos informes (Fase 0 y lámina).
- Lo nuevo de este tramo:

| Archivo | Qué |
|---|---|
| `supabase/migrations/20261218220000_gen1_invitacion.sql` | **nuevo** · la migración única |
| `supabase/pruebas/gen1_verificacion.sql` | **nuevo** · el guion de Victor, 24 filas |
| `supabase/pruebas/gen1_datos_verificacion.sql` | **nuevo** · solo `npm run guiones`, 5 filas |
| `supabase/consultas/med_14_generador.sql` | reescrita: la invitación por semana |
| `supabase/consultas/README.md` | la fila de la 14 |
| `scripts/eco/guionesCore.mjs` y `.test.js` | los dos guiones declarados |
| `scripts/eco/consultasCore.mjs` y `.test.js` | el nombre nuevo de la 14 y su prueba con filas fabricadas |
| `supabase/pruebas/tut1_verificacion.sql` | traducidas A1 (18 tipos) y B14 |
| `supabase/pruebas/post1_verificacion.sql` | traducida A1 (10 tipos: 3 + 7) |
| `supabase/pruebas/rnk2_verificacion.sql` | traducidas A7 (10 tipos), B0 y B2 (la lista de G-3b) |
| `supabase/pruebas/cfg1e_verificacion.sql` · `tie1a_verificacion.sql` · `tie1b_verificacion.sql` | traducidas A2 · A2 · A14 (18 tipos) |
| `supabase/pruebas/lle1_verificacion.sql` | traducida A2 (la lista blanca abre con `invitacion_enviada`) |
| `src/dev/bancoImitado.js` | espejos: `LIMITES_SQL` con los dos límites nuevos; `EVENTOS_CLIENTE_SQL` con `invitacion_enviada` delante, y la validación de su vía en `registrarEvento` (§A.9) |
| `src/lib/llegadaMedir.test.js` · `src/lib/anuncioIAMedir.test.js` | las pruebas de espejo leen el cuerpo vigente de `registrar_evento` (`gen1_invitacion`); +2 pruebas (§A.9) |

---

## Tramo A · SQL

### A.1 · La migración

`20261218220000_gen1_invitacion.sql`, en doce secciones. No hay deploy: ninguna Edge Function cambia.

1. **CHECK del libro**, 18 tipos: los 16 de `tie1b_tienda.sql:705-714`, más `premio_invitacion` (invitado) y `premio_invitador`.
2. **Tablas**
   - `enlaces_invitacion`:
     - `jugador_id` es la clave y apunta a `profiles`, con borrado en cascada;
     - `codigo` es único y debe cumplir `^[A-HJ-NP-Z2-9]{6}$`;
     - va con `creado_en`.
   - `invitaciones`:
     - `invitado_id` es la clave y apunta a `profiles`, con borrado en cascada;
     - `invitador_id` apunta a `profiles` y pasa a nulo si se borra;
     - `codigo` con su check y `estado` con los seis valores de la ficha;
     - `pagada_en` y `visto`.
   - `premios_invitacion`: `huella` es la clave, con `jugador_id`, `invitador_id` y `cobrado_en`, **sin FK**.
3. **Cifras**
   - `premio_invitacion_hc()` = 1.000 y `tope_invitaciones()` = 20.
   - `limite_dinero` es el cuerpo de `tut1_guiada.sql` más `mi_enlace_invitacion` y `marcar_invitaciones_vistas`, a 10 por minuto cada una.
4. **`generar_codigo_invitacion()`**
   - Seis caracteres del alfabeto de las salas (32 signos).
   - Si el código ya existe, reintenta, hasta 20 veces.
5. **`cobrar_invitacion_alta(p_uid, p_inv)`**
   - La llama `al_crear_perfil` **después** de `abrir_billetera`, con `new.origen_datos ->> 'inv'`.
   - Sigue el orden de la ficha:
     1. si el código no tiene forma, no hace nada;
     2. si el código no existe → `codigo_invalido`;
     3. si la huella coincide con la del invitador → `misma_huella`;
     4. si la huella ya cobró → `ya_cobrada`;
     5. si no, pone la marca, aplica `aplicar_movimiento(…'premio_invitacion', 1000, 'invitacion:'||huella…)` y deja la invitación en `registrado`.
   - Cada estado deja su fila en `invitaciones` y el evento `invitado_registrado { estado }`.
   - **Nunca lanza.** Todo va en un bloque con `exception`, que deshace solo lo suyo, pago incluido, y el alta sigue.
6. **`cobrar_invitador_si_toca(p_invitado)`**
   - Solo actúa si la invitación de esa cuenta está en `registrado`.
   - Bloquea la billetera del invitador y cuenta sus líneas `premio_invitador`:
     - con 20 o más → `tope`;
     - con menos → paga `aplicar_movimiento(invitador, 'premio_invitador', 1000, 'invitador:'||invitado…)` y deja la invitación en `pagada`, con `pagada_en = now()` y `visto = false`, más el evento `invitador_pagado { n }`.
   - **Nunca lanza.**
7. **`guiada_premio_invitacion(p_uid)`** pasa a mirar `premios_invitacion` por la huella del correo de la cuenta. Es la redefinición que prevé `tut1_guiada.sql:157-163`.
8. **La primera mano**: dos disparadores, en §A.2.
9. **«Esta semana»**: `premio_invitacion` y `premio_invitador` entran como sueltos en el índice parcial `movimientos_semana_idx` y en el cuerpo de `semana_fortunas`. El cuerpo es el de `post1_semana.sql` con los dos tipos añadidos; la forma no cambia.
10. **Las cuatro RPC** son `security definer` con `search_path` vacío, solo para `authenticated`:

    | RPC | Devuelve | Notas |
    |---|---|---|
    | `mi_enlace_invitacion()` (volatile) | `{ estado, codigo }` | Lo crea la primera vez. El límite por minuto solo cuenta al crear; leer el enlace ya creado no escribe. |
    | `mis_invitaciones()` (stable) | `{ n_pagadas, tope, ya_juegan[≤5], pendientes { cuenta, total_hc, nombres[≤5] } }` | Solo `username`. |
    | `marcar_invitaciones_vistas()` (volatile) | `{ estado, marcadas }` | |
    | `mi_llegada()` (stable) | `{ bono, invitacion, invitador }` | |

11. **`registrar_evento`**
    - Es el cuerpo de `lle1_eventos.sql`, con `invitacion_enviada` **delante** (molde de LLE-1).
    - Admite una sola clave, `via`, con el valor `share`, `wa` o `copiar`.
    - Los dos eventos del servidor no entran en la lista blanca.
12. **Cerraduras**
    - `enlaces_invitacion` e `invitaciones` tienen RLS con una única política de `select` sobre lo propio y solo `select` para `authenticated`.
    - `premios_invitacion` tiene RLS sin políticas y sin privilegios.
    - Las internas quedan revocadas y las tres tablas, fuera de Realtime.

Al pie va la verificación comentada, con la nota «CORRIDA REAL · pendiente» y la copia del guion. La copia es idéntica a la de `supabase/pruebas/`: comparada con `diff`.

### A.2 · Dónde se engancha «cerró su primera mano»

**Sin tocar ningún protegido ni la Edge Function `partida`.** Hay un disparador `after update` en cada tabla que escribe la señal de MED 02, y el `when` solo deja pasar el cambio de 0 a ≥ 1:

| Camino | Quién escribe la columna | Disparador |
|---|---|---|
| contra las IAS | `informar_pila` → `mano_informada = case when v_libro then p_fin_mano …` (`supabase/migrations/20261024191731_rnk1a_libro_puntos.sql:455`, su última definición) | `mesas_ia_primera_mano_trg` · `after update of mano_informada` · `when (old.mano_informada = 0 and new.mano_informada >= 1)` → `al_cerrar_primera_mano_ia()` |
| contra personas | `aplicar_efectos` → `set manos = a.manos + 1` en cada `mano_cerrada` (`supabase/migrations/20261129160000_noc1_noche.sql:495`, su última definición; la llama `guardar_jugada`) | `partida_asientos_primera_mano_trg` · `after update of manos` · `when (old.manos = 0 and new.manos >= 1 and new.uid is not null)` → `al_cerrar_primera_mano_pvp()` |

- **El resto de las manos no entra en la función**: el `when` las corta antes.
- **La primera mano de cada mesa**: entra, y `cobrar_invitador_si_toca` hace una búsqueda por clave primaria. Si la cuenta no llegó invitada o ya pagó, vuelve sin tocar nada.
- **El coste, una vez por invitado y en toda su vida**: en esa transacción se bloquea un momento la billetera del invitador.

### A.3 · Los guiones

**`gen1_verificacion.sql`** (el de Victor) tiene 24 filas. Sigue el molde de `tut1_verificacion`: `begin`/`rollback` y el Grupo B deshecho con `gen1_deshacer`.

**Grupo A · forma y permisos**

| Fila | Qué comprueba |
|---|---|
| A1 | CHECK con 18 tipos |
| A2 | las tres tablas: columnas, FK, checks y que premios no tiene FK |
| A3 | RLS y privilegios |
| A4 | las cuatro RPC: forma y permisos |
| A5 | las ocho internas revocadas; las cifras y los límites |
| A6 | `al_crear_perfil` y los dos disparadores |
| A7 | semana: índice = cuerpo, 10 tipos |
| A8 | la lista blanca |
| A9 | Realtime |

**Grupo B · comportamiento, con cuentas fabricadas**

| Fila | Qué comprueba |
|---|---|
| B1 | alta válida: 3.500, la línea con su clave, `registrado`, la marca y el evento |
| B2 | código inexistente: el alta sigue con 2.500; `codigo_invalido` |
| B3 | misma huella (otro alias del Gmail de I): sin premio y saldo 0 |
| B4 | cobra, borra la cuenta y vuelve con otro alias → `ya_cobrada`, 0 HC; la guiada lo sigue viendo invitado |
| B5 | `mi_llegada` en cuatro casos |
| B6 | guiada `invitado` 1.000 frente a `limpio` 2.000 |
| B7 | sentarse no paga; la primera mano contra las IAS paga a la invitadora (clave `invitador:<uuid>`, `visto = false`, evento `{n:1}`) |
| B8 | la segunda mano no paga |
| B9 | la primera mano PvP paga por B; la rival, nada |
| B10 | `mis_invitaciones` agrupa 2 / 2.000; marcar → 2 y después 0 |
| B11 | 20 pagadas: la amiga 21 cobra 3.500 y queda `tope`; 20 líneas |
| B12 | semana: invitado 3.500, invitadora 22.500 |
| B13 | el enlace, estable y con forma; sin sesión; `anon` no puede |
| B14 | RLS de lectura propia; sin escrituras ni internas desde el cliente |
| B15 | `invitacion_enviada` con las tres vías → `true`; otra vía, una clave de más o los del servidor → `false` |

**`gen1_datos_verificacion.sql`** (solo `npm run guiones`) tiene 5 filas:

| Fila | Qué comprueba |
|---|---|
| D1 | el amigo se borra: la marca se queda; I sigue contando 2; «Ya juegan» sin él |
| D2 | la invitadora se borra antes de la primera mano: no paga ni lanza; el amigo conserva sus 1.000 |
| D3 | `inv` en minúsculas, de 7, numérico o ausente: nada |
| D4 | el alta repetida no cobra dos veces |
| D5 | los códigos tienen su forma y no llevan el usuario dentro |

**Recableo (traducido, sin resellar):**

| Fila | Antes | Ahora |
|---|---|---|
| `tut1` A1 | 16 literales | 18 |
| `tut1` B14 | «hoy nadie es invitado: premio_invitacion no está en el libro» | «el tipo existe; sin cobro de invitación nadie es invitado»: el check lo nombra, ninguna cuenta del guion tiene marca en `premios_invitacion` y `guiada_premio_invitacion` dice no |
| `post1` A1 | 8 tipos | 10 (3 cierres + 7 sueltos) |
| `rnk2` A7 | 8 tipos | 10 |
| `rnk2` B0 | lista de 8 | con los dos premios |
| `rnk2` B2 | G-3b sin los premios | G-3b con los dos premios en los sueltos |
| `cfg1e` A2 · `tie1a` A2 · `tie1b` A14 | 16 | 18 |
| `lle1` A2 | la lista abre con los cuatro `llegada_*` | abre con `invitacion_enviada` y los cuatro detrás |

**`med_14_generador.sql`**, reescrita:
- Una fila por semana de Chicago, 12 semanas, con columnas `semana`, `invitadores_activos`, `invitaciones_enviadas`, `registrados_por_invitacion`, `pagadas`, `rechazadas_tope`, `rechazadas_misma_huella`, `rechazadas_codigo_invalido`, `rechazadas_ya_cobrada` y `k`.
- `k` = registrados / invitadores.
- Su prueba con filas fabricadas está en `consultasCore`: dos invitadoras y siete altas, una por estado.

### A.4 · Pruebas corridas (tramo A)

- **`npm run guiones`**: línea base en `main` (antes de tocar nada) VERDE, 36 migraciones y 30 guiones. **Con la tanda: VERDE · 37 migraciones · 32 guiones × 2 pasadas, sin rastro · `med_consultas` 20/20 · 3,8 s → código 0.**
  - Antes de traducir cayeron exactamente las filas que nombran la lista: `cfg1e` A2, `tie1a` A2, `tut1` A1 y B14, `tie1b` A14, `post1` A1 y `lle1` A2.
- **Un verde que mide lo que dice.** Una sonda efímera en el scratchpad (no está en el repo) imprime las 24 filas con su detalle, y todas tienen cifras con sentido (B14: I ve 23 invitaciones = A, B, G2, M, las 18 y T). Después corre el guion contra cinco migraciones mutadas:

  | Mutación | Resultado | Filas que caen |
  |---|---|---|
  | disparador de las IAS sin efecto | 21/24 | A6, B7 y B8 |
  | tope 21 | 20/24 | A5, B10, B11 y B12 |
  | `al_crear_perfil` sin el premio | 10/24 | |
  | `guiada_premio_invitacion` vieja (por cuenta) | 23/24 | B4 |
  | sin la comprobación previa de huella | 24/24 | ninguna |

  La última sigue en verde porque es una **defensa doble**: el `on conflict` de la marca la cubre y el comportamiento («una vez por persona») sigue medido en B4.
- **`npx vitest run`**: 3.653/3.653.
  - Antes de alinear el espejo cayó 1: `bancoImitado.test.js` · «limite_dinero: SQL = modelo». Se alineó `LIMITES_SQL` con los dos límites nuevos.
  - `scripts/eco` y `testConsultas`: 81/81.
- **`npx eslint .`**: 0.

### A.5 · Desviaciones y decisiones, por escrito

1. **El tope se cuenta en el libro, no en `invitaciones`.** Cuenta las líneas `premio_invitador` del invitador, y `n_pagadas` sale de la misma cuenta. Una fila de `invitaciones` se va con la cuenta del amigo si este la borra; la línea del libro se queda. Con la cuenta de la ficha («las `pagada`»), borrar amigos reabriría el tope (D1 lo mide).
2. **Un fallo en el alta no deja fila.** El CHECK de `estado` no tiene `error`, así que un fallo de `aplicar_movimiento` o un invitado sin correo solo dejan un `raise warning` (molde `abrir_billetera`). Sin pago al invitado no hay premio para el invitador. Los cuatro rechazos de la ficha sí se anotan.
3. **Las RPC que escriben devuelven `jsonb`.** `mi_enlace_invitacion` → `{ estado, codigo }` y `marcar_invitaciones_vistas` → `{ estado, marcadas }`. La ficha decía «devuelve el código» y «devuelve cuántas»; el sobre `jsonb` es la doctrina de ECO-1 (campos siempre rellenos, `sin_sesion` y `limite` sin lanzar).
4. **`invitacion_enviada` va delante en la lista blanca.** Con eso «ASI-1 · verificación» A7 y «ANU-1 · verificación» A2, que la ficha nombraba, **siguen en PASA sin tocarse**. La que cae es **`lle1` A2**, que exigía que la lista abriera con `llegada_mostrada`, y se traduce. Las vías son `share`, `wa` y `copiar`: las tres que devuelve `compartir.js` de la lámina.
5. **`rnk2_datos` D6/D7 y `tie1b_datos` D8 no se tocan.** No nombran la lista de tipos: fabrican movimientos sin premios de invitación y comprueban cifras exactas, que no cambian. Siguen en PASA midiendo lo mismo. En cambio se traducen **`rnk2` A7** (contaba 8 tipos en el índice y pasaba con 10: un verde que ya no decía la verdad), **`cfg1e` A2, `tie1a` A2 y `tie1b` A14**, que la ficha no nombraba pero sí cuentan el CHECK.
6. **`med_14` cambia de nombre.** Pasa a llamarse «MED · 14 · Generador: la invitación por semana», porque la consulta ya no es la de nuevos por cada 100 activos. Si Victor tiene guardada la pestaña con el nombre viejo, hay que renombrarla. Las rechazadas van en cuatro columnas, una por estado.
7. **El espejo `LIMITES_SQL` se toca en el tramo A.** Vive en `src/dev/bancoImitado.js` (tramo B), pero hay que alinearlo ya para que `vitest` siga en verde.

### A.6 · Para Victor (una pregunta)

**Q-A1 · ¿El premio del invitado exige un bono nuevo en esa misma alta?**
- **Hoy, por la ficha:** paga si la huella no está en `premios_invitacion`. Una persona que ya cobró su bono (borró la cuenta y volvió), pero que nunca cobró una invitación, entra por el enlace de un amigo y cobra 1.000. Su amigo cobra 1.000 cuando ella cierre una mano.
- **La alternativa:** pagar solo si `abrir_billetera` devolvió `bono` en esa alta. Es una línea en `al_crear_perfil`.
- **Recomendación:** dejarlo como está. Un correo nuevo da bono + invitación de todos modos, así que el cerrojo no frena el abuso, y la regla «una vez por persona» ya se cumple por huella.

### A.7 · El `db push` (Victor)

**Fuera de la ventana del sábado 19, de 16:00 a 20:00 de Chicago.**

1. `npx supabase db push --remote --dry-run` → debe listar **solo** `20261218220000_gen1_invitacion.sql`.
2. `npx supabase db push --remote`.
3. En el SQL Editor, pegar `supabase/pruebas/gen1_verificacion.sql` entero y guardarlo como **«GEN-1 · verificación»**: 24 filas, todas PASA.
4. Pegar **la versión nueva del archivo** sobre cada guardado traducido y correrlo: «TUT-1 · verificación A/B», «POST-1 · verificación», «LLE-1 · verificación», «RNK-2 · verificación», «CFG-1e · verificación», «TIE-1a · verificación» y «TIE-1b · verificación». La versión guardada hoy es la vieja: sin pegar la nueva, TUT-1, POST-1 y LLE-1 dan FALLA. Después, correr tal cual «ANU-1 · verificación» y «ASI-1 · verificación», que no cambian. Todos en PASA.
   - El pie de la migración nombra ya los siete, con sus archivos (§A.9).
5. Pegar las filas y dar el «procede».

---

## Tiempo

- Tramo A: 21:34 → 21:55 (21 min de reloj, con lectura, migración, guiones, recableo, sonda de mutaciones e informe). Revisor y cierre del STOP-A: 21:55 → 22:00.
- El plan no ha cortado la sesión.

### A.8 · Lo que deja abierto el revisor (sin corregir, por §7)

- **ROJO · punto 5: el espejo `EVENTOS_CLIENTE_SQL`** (`src/dev/bancoImitado.js:50-55`) sigue sin `invitacion_enviada`, y la ficha §2 A.1.7 lo pide en este tramo. Sus pruebas (`src/lib/llegadaMedir.test.js:28` y `src/lib/anuncioIAMedir.test.js:47`) leen los cuerpos de `lle1_eventos` y `anu1_eventos`, no el vigente de `gen1_invitacion`; por eso siguen en verde aunque ya no midan lo que dicen. **No lo he corregido.**
- **Q-A2 · Para Victor.** Hay dos salidas:
  - **(a) Arreglarlo ahora**, antes del `db push`:
    - `invitacion_enviada: ['via']` al principio de `EVENTOS_CLIENTE_SQL`;
    - las dos pruebas leen el cuerpo vigente con el molde de ANU-1;
    - el pie de la migración nombra los siete guardados.
  - **(b) Pasarlo al tramo B**, con tu aceptación por escrito.
  - Recomiendo la (a): son tres archivos, no tocan la migración salvo un comentario del pie, y el tramo B parte de un metro sano.
- **ÁMBAR · informe:** se corrigieron el tiempo (21 min) y el paso 4 de §A.7 (pegar la versión nueva de los siete guardados).
- **ÁMBAR · fuera del tramo A** (lo hace el tramo B):
  - `SUELTOS` en `bancoImitado.js:593`;
  - el modelo de la lámina (`cobrar_invitaciones` y el tipo `premio_invitacion` para el invitador), que se reemplaza por `mis_invitaciones` / `marcar_invitaciones_vistas` y `premio_invitador`.
- `npx vitest run` repetido tras el arreglo de `LIMITES_SQL`: **3.653/3.653** (141 archivos).

### A.9 · Respuesta de Victor y cierre del ROJO (22:02 → 22:08)

**Victor decidió:**
- Q-A2: opción **(a)**, se cierra ahora.
- Q-A1: **se queda como está**.
- **Las siete desviaciones de §A.5 quedan aceptadas por escrito.**

**Lo hecho:**
- **`src/dev/bancoImitado.js`:**
  - `invitacion_enviada: ['via']` va al principio de `EVENTOS_CLIENTE_SQL`.
  - `registrarEvento` del banco rechaza cualquier vía que no sea `share`, `wa` o `copiar`, igual que el SQL: sin eso, el espejo aceptaría lo que el servidor rechaza. Es una línea.
- **`src/lib/llegadaMedir.test.js`:**
  - Lee el cuerpo de `registrar_evento` de `gen1_invitacion`, buscando la función por nombre, porque esa migración tiene otras funciones `$fn$` delante.
  - La lista se espera como `invitacion_enviada` + los cuatro + la de ANU-1, letra por letra.
  - «Lo demás del cuerpo es el de ANU-1» aparta los dos bloques sumados, el de GEN-1 y el de LLE-1.
  - **Dos pruebas nuevas:**
    - el cuerpo leído es el de la última migración que redefine `registrar_evento`, así que, si llega una migración nueva, esta prueba cae en vez de quedarse en verde con un cuerpo viejo, que fue la causa del ROJO;
    - `invitacion_enviada`: el SQL nombra las tres vías, y el banco acepta esas tres y rechaza seis datos malos.
- **`src/lib/anuncioIAMedir.test.js`:**
  - Lee el mismo cuerpo vigente.
  - Con el molde de ANU-1 aparta los de otras campañas (`llegada_*` e `invitacion_enviada`) y compara el resto letra por letra.
  - Los cinco apartados tienen que ir delante, en el orden del espejo.
  - Los cinco de antes van seguidos detrás de `llegada_lobby`.
- **Pie de la migración:**
  - Nombra los siete guardados que hay que pegar de nuevo, con sus archivos, y avisa de que TUT-1, POST-1 y LLE-1 dan FALLA con la versión guardada.
  - ANU-1 y ASI-1 se corren tal cual.
  - La copia comentada del guion no cambia.

**El rojo significa lo que dice.** Lo comprobé con dos mutaciones, deshechas con Edit:

| Mutación | Pruebas que caen |
|---|---|
| Sin la línea del espejo | 3: las dos listas y la de GEN-1 |
| Sin la validación de la vía en el banco | 1: la de GEN-1 |

**Varas después del cierre:**
- **`npm run guiones`:** VERDE · 37 migraciones · 32 guiones × 2 pasadas · `med_consultas` 20/20 · 3,8 s → código 0.
- **`npx vitest run`:** **3.655/3.655** (141 archivos; +2, las pruebas nuevas).
- **`npx eslint .`:** 0.

### A.10 · Otro frente en el árbol (ANI-1), fuera de GEN-1

- **Qué es.** Mientras corría la segunda revisión, apareció en el árbol trabajo de otro chat (ANI-1, la animación de Mia), que GEN-1 no ha tocado.
- **Sus archivos, a las 22:15:**
  - modificados: `src/components/Mia.jsx`, `src/styles/mia.css`, `scripts/testMia.test.js` y `scripts/testEntradaLigera.test.js`;
  - nuevos: `src/lib/miaAnim.js`, `src/lib/miaAnim.test.js`, `public/mia/` y `laminas/mia/`.
- **Una corrección.** Yo había pasado `laminas/mia/` como parte de la lámina de GEN-1, y no lo es: es de ese frente.
- **Efecto en las varas:** a ratos deja `eslint` en 8 errores (en `Mia.jsx`) y `vitest` en 3.672/3.673 (`testMia` «M-1 bis»). Sin sus archivos, el tramo A da **eslint 0 · vitest 3.655/3.655**, y el revisor lo reprodujo.
- **Nada de ese frente entra en el mapa de commits de GEN-1.** Las varas del STOP-T se corren con ese frente quieto, o de nuevo en el worktree aislado del STOP-C.
- **Victor lo confirmó por escrito (18-dic):** ANI-1 es un frente aparte, de otro chat. Sus archivos (`Mia.jsx`, `mia.css`, `miaAnim.js` y su prueba, `testMia.test.js`, `testEntradaLigera.test.js`, `public/mia/` y `laminas/mia/`) quedan fuera de GEN-1 y de su mapa de commits. Los 8 errores de eslint y el vitest 3.672/3.673 son de ese frente. Con eso queda resuelto el ROJO del punto 1 de la segunda revisión.

### A.11 · STOP-A cerrado de mi lado

- **Lo cerré el 18-dic.** Queda esperando el `db push` de Victor (fuera de la ventana del sábado 19, de 16:00 a 20:00 de Chicago).
- **Después del push, Victor:**
  - corre «GEN-1 · verificación»;
  - pega de nuevo los siete guardados traducidos (§A.7) y los corre;
  - me pasa las filas;
  - da el «procede» al tramo B.

### A.12 · El `db push` y las filas (Victor, 18-dic)

`20261218220000_gen1_invitacion.sql` aplicada en producción. «GEN-1 · verificación» **24/24 PASA** en la base real. TUT-1 A **9/9** y B **14/14**; POST-1, LLE-1, RNK-2, CFG-1e, TIE-1a y TIE-1b, traducidos y en PASA; ANU-1 y ASI-1 en PASA; MED · 14 renombrada y vacía. «Procede» al tramo B.

---

## Tramo B · cliente y arnés (STOP-T)

**El STOP-T se declara sobre `87f933a`, con las cifras de §B.9.** La nota de Victor del 18-dic (no juzgar eslint, vitest ni `1.8b` del árbol entero mientras ANI-1 tuviera archivos sin commit) ya no rige: ANI-1 está publicada y el árbol entero se ha medido.

### B.1 · El cliente

| Archivo | Qué |
|---|---|
| `src/lib/invitarApi.js` (+ prueba) | Reescrita contra las RPC reales: `miEnlace` (estado `ok`), `misInvitaciones`, `marcarVistas`, `miLlegada`, `miSaldo` y `registrarEnvio(via)` (dispara y olvida; solo `share`, `wa` y `copiar`). `avisoDePendientes` arma el aviso agrupado (uno: el nombre; varios: «+{total} HC · {n} amigos…»; desde = saldo − total). `claveAviso` decide el aviso del `?inv=` de la visita. Nada lanza. La prueba de fuente: ni la API, ni la hoja, ni `llegada.js`, ni `App.jsx` nombran `cobrar_invitaci…`, `aplicar_movimiento` ni los tipos del premio |
| `src/lib/llegada.js` (+ prueba) | **La llegada por el libro:** `leerLlegadaDelLibro(cliente)` (`mi_llegada`; null ante error, forma rara o excepción) y `decideLlegada(libro, saldo)`: sin libro → null (esperar); sin bono → false; con bono → `confirmaRegalo(saldo, invitacion)`. `confirmaRegalo` queda como **guarda secundaria** (D-B1) |
| `src/App.jsx` | La llegada pide el libro en la fase `espera` y decide con él: `false` → sin regalo y la marca se borra; null → no sale y la píldora dice «—» (D-B2). El regalo usa `libro.invitacion` y `libro.invitador` («+1.000 HC de {invitador}» o, sin él, «+1.000 HC por tu invitación»). El aviso de los amigos entra en la fila de avisos con su `alCerrar`, que corre cuando el aviso termina en pantalla. `cuentaNueva` llega al lobby |
| `src/components/BarraSuperior.jsx` | Sin cifra conocida (NaN de La llegada), «—» en lugar del saldo recordado |
| `src/components/Invitar.jsx` | `AvisoInvitacion`: el `?inv=` de la visita (D-B4) y el aviso **agrupado** de los amigos: lee `mis_invitaciones`; con pendientes, el saldo fresco (`mi_billetera`) y un solo aviso; al cerrarse, `marcar_invitaciones_vistas()`; si la marca falla, no se repite en la sesión. Uno por entrada (bandera del módulo). `HojaInvitar`: los datos **al abrir** (D-B3), `n_pagadas` y `ya_juegan` reales; «Invitar por WhatsApp» registra `invitacion_enviada {via}` |
| `src/lib/compartir.js` (+ prueba) | Cerrar la hoja del sistema sin elegir devuelve `'cancelado'` y no se mide (D-B5) |
| `src/lib/origen.js` (+ prueba) | El `inv` de la visita en el módulo (`invDeLaVisita`, `gastarInvDeLaVisita`); `origenParaPerfil` borra un `datos.inv` sin el formato del enlace. Pruebas: el CHECK y < 1 KB; un almacén manipulado; gastar el inv; con `inv`, una sola llamada y ningún reintento por 23514 |
| `src/screens/Lobby.jsx` | El trozo `gen` se carga siempre: la fila, el acceso de la cabecera, la hoja y `AvisoInvitacion` ya no dependen de `?gen=` |
| `src/dev/bancoImitado.js` | El banco con la forma real: `SUELTOS` con los dos tipos; `gen = {codigo, n, tope, amigos, pendientes, llegada}`; `pagarInvitador(amigo)` (el disparador: tope 20, `premio_invitador`, clave `invitador:<amigo>`); `mis_invitaciones`, `marcar_invitaciones_vistas` (con su límite) y `mi_llegada` (del libro, o la fijada). Fuera `cobrar_invitaciones` y los mandos de la lámina |
| `src/dev/genDev.js` · `billeteraFalsa.js` · `salasFixtures.js` | Las escenas `?gen=` sobre el banco nuevo (`aviso-amigo` con `pagos: ['Carmen']`, `aviso-amigos` con ocho). Sin `console.info` |
| **Google** · `src/config/google.js` (nuevo) · `useAuth.js` · `Portada.jsx` · `FormularioPuerta.jsx` · `entrada.css` · `textos.es.js` | `GOOGLE_ACTIVO = false`. El botón se ve siempre; al tocarlo, el toast `por.google.pronto` 4 s y después el foco al correo. No llama a ningún proveedor. El lema sigue siendo «Solo tu correo». El toast es una capa flotante, absoluta y aditiva, que reserva su caja con `visibility` (D-B7) |
| `src/config/textos.lle.es.js` | `lob.llegada.invitacion` («+{hc} HC por tu invitación») |

### B.2 · El arnés

- **`diagDSK gen`** (`scripts/gen/gen.mjs`, nuevo; molde `lle`). 15 celdas, de tres en tres. Cableado en `MODOS_DSK`, en `MODOS_PREVIEW`, en el servidor auxiliar de 5173, en su lector (`ARRIBA('verde')`) y en los perfiles `commit` y `completo` (`orquesta.test.js` traducido: `commit` añade `gen`).

| Puerta | Qué mide | Resultado | Control → rojo |
|---|---|---|---|
| gen.enlace | 390×844, 1920×1080 y 1024×768 (este con el acceso de la cabecera). El código no se pide al entrar al lobby. URL `https://ajilei.io/?inv=K7Q2M9` exacta, sin `@`, correo ni nombre. «3 de 20 amigos». «Ya juegan: Luis, Ana, Pedro». Escape devuelve el foco | ✓ | `enlace-correo` (el servidor devuelve el correo como código): ✗ en las tres |
| gen.compartir | share con el texto A exacto y `{"via":"share"}`; sin share, `wa.me/?text=` + `encodeURIComponent` y `{"via":"wa"}`; copiar: la URL sola, «Enlace copiado» y `{"via":"copiar"}` (§B.10); cerrar sin elegir o una copia que falla: ningún evento | ✓ | — |
| gen.primer-toque | `/` deja `directo`; después `/?inv=k7q2m9` deja `datos.inv = K7Q2M9` con el mismo origen y la misma llegada; el POST del Bautizo lleva `origen_datos.inv` | ✓ | `primer-toque` (la regla vieja: no reescribir el almacén): ✗ |
| gen.unintento | 5173: `unirse_sala` ×1 al cargar; «+» → tienda → «Volver»: sigue en 1 y el código («TEST») sigue escrito; «Entrar» → 2 | ✓ | `se-repite` (el `App.jsx` servido no apaga el intento): ✗ (×2 al volver) |
| gen.llegada | El Bautizo de un invitado: 0 antes del toque; sube sin bajar por 2.500 hasta 3.500; «+2.500 HC de bienvenida.» y «+1.000 HC de test1976»; el libro no cambia. Y con la marca, saldo 3.500 y **sin bono** en el libro: no sale, la píldora 3.500 y la marca borrada | ✓ | `sin-premio` (la regla vieja: el bono adivinado por el saldo): ✗ «La llegada salió sin bono en el libro» |
| gen.aviso | Uno (Carmen, 390×844: 5.000 → 6.000) y ocho (1920×1080: 5.000 → 13.000), **un** aviso cada uno; marcadas vistas; la hoja «4 de 20» / «11 de 20» y «Ya juegan…»; al recargar no se repite; la marca que falla: ir a Rankings y volver no lo repite; Δ 0 de las cajas del lobby con el aviso y con la fila (D-B11); los toasts de `?inv=` propio y de otro | ✓ | — |
| consola | Sin errores, sin claves sueltas | ✓ | — |

  **`gen` VERDE · 25 s** (la ficha decía 1,5–2,5 min; corre en paralelo de tres en tres), aislamiento verde, 15 contextos. Los cuatro controles, en rojo en su puerta, con el motivo legible.

- **`diagDSK lle`** (traducido): `lle.vieja` es «sin bono en el libro». Cinco casos: sin marca; sin bono y 2.500; sin bono y 0; con bono y 5.000, por la guarda secundaria; la marca de otra cuenta. Control nuevo `LLE_CONTROL=por-saldo`. Nace `lle.invitado`: con invitador, «+1.000 HC de Carmen»; sin él, «+1.000 HC por tu invitación»; 0 → 2.500 → 3.500 y el libro no cambia.
  - **`lle` VERDE · 66 s**, con las once puertas (`invitado` incluida).
  - **`por-saldo`: ROJO en `lle.vieja`** («La llegada salió»).
- **`diagPUE`**: la exención de contraste del «Próximamente» se traduce al botón de Google, y como **exigencia** (D-B9), no como exención. `PUE_DECISIONES` queda vacía. El texto del botón lleva la clase sin estilo `puerta-google-txt`, que es su ancla. Sin cambiar ningún umbral.
  - `pue.contraste .puerta-google-txt`: 14,47 en 915×412 y en 1920×1080.
  - En los dos verticales no se ve: la tarjeta está plegada.
- **`testClavesAlmacen`**: sin clave nueva. **`testInvariantes`**: con las filas nuevas.

### B.3 · Documentos

| Documento | Qué |
|---|---|
| `docs/AJILEI_Generador_v1.0.md` (nuevo) | El enlace; la visita, el primer toque y el intento; lo que gana cada uno (tabla; tope 20, huella, techo de 2.000); La llegada del invitado; el aviso agrupado; lo que no está (la escalera, retroactiva; reto y país, 1d y 1e; Google, 1a); las RPC y el evento; sus vigilantes |
| ECO-1 v1.5 (`cp` + `cmp` de la v1.4; la v1.4, «Sustituido por v1.5») | §2: los 18 tipos del CHECK. §3: el premio del invitado y del invitador, el techo, el cliente que no acredita. §12: La llegada por el libro (`mi_llegada`, la guarda secundaria, «—» mientras pregunta, la línea del invitador) |
| Tutorial v1.7 (`cp` + `cmp` de la v1.6; la v1.6, «Sustituido») | §1.5: el tramo invitado por huella (`premios_invitacion`, `guiada_premio_invitacion`); el invitado se reconoce por `profiles.origen_datos.inv` |
| Rankings v1.7 (`cp` + `cmp` de la v1.6; la v1.6, «Sustituido») | §5 y §8.1 con los dos tipos (diez en el índice); §7.3: el país existe desde CFG-1 1b (la frase «el país no existe» se corrige) y no hay ranking por país |
| Invariantes | INV-99 reescrita; INV-104 a INV-108 nuevas; recuento 108 (102 vigiladas, 33 parciales); §3 con `gen`; §4 con la fila del Generador; §6 con `diagDSK gen` y `lle` al día; INV-79 y la fila de `diagPUE contraste` sin la exención; las citas de ECO-1, Tutorial y Rankings a las versiones nuevas (misma numeración) |
| Corpus de Mia v1.12 (`cp` + `cmp` de la v1.11) y `supabase/functions/mia/corpus.md` | B.14: el bloque «Invitar a un amigo (tu enlace)», con los rótulos de la pantalla. B.15: el código AJ- no es el enlace de amigos. B.5: el techo de 2.000 y la línea de invitar. B.4: la guiada del invitado da 1.000 (D-B12). B.19: sin «no hay ranking por país». Nada de Google. `testFuncionMia` con una prueba v1.12 atada a `textos.gen.es`: **62/62**, copia idéntica al byte |
| Mia v1.3 | §9: la cita vigente pasa a la v1.12 y la historia suma la v1.12 |

**Para borrar (Victor):** `docs/AJILEI_ASI-1_Corpus_v1.11.md`, que sale del repo según la política de HIG-1.

### B.4 · Varas (primera vuelta, sobre 2cca185; las de la base nueva, en §B.9)

| Vara | Resultado |
|---|---|
| `diagDSK gen` | **VERDE** · 25 s · 4 controles en rojo |
| `diagDSK lle` | **VERDE** · 66 s · `por-saldo` en rojo |
| `diagDSK lob` | **VERDE** · 43 s |
| `diagDSK cfg` | **VERDE** · 16 min 51 s (medido en TIE-1b: 8 min; esta vez corrió tras el `dist` del árbol entero, en serie, en OneDrive) |
| `diagDSK rnk` | **VERDE** · 64 s |
| `diagDSK lec` | **VERDE** · 64 s |
| `diagDSK tut` | **VERDE** · 10 s |
| `diagDSK tut puerta` | **VERDE** · 62 s |
| `diagDSK humo` | **VERDE** · 31 min 31 s (gate, lob, retar, rnk, suma, cfg y tienda en verde; d1d2, d3, bug y shots, informativos) · aislamiento verde |
| `diagPUE` (todo) | 198 mediciones, **195 verdes** · los 3 rojos son `dis.errores` de WebKit («Viewport argument key "interactive-widget" not recognized»), **los mismos en `main` 2cca185**, comprobado en un worktree limpio (B.6). `pue.contraste`, verde en las cuatro vistas y con `.puerta-google-txt` exigido · 5,4 min |
| `1.8b` | **187,9 KiB** en el cable (JS 158,7 · CSS 22,3 · HTML 2,3 · resto 4,6) · VERDE contra el techo de 200 · **por encima de los 187,4 aceptados** (D-B13). Medido también en un worktree con 2cca185 + GEN-1 y **sin** ANI-1: **187,9**, igual; ANI-1 no pesa en la entrada |
| `testDistSinMoldes` | **64/64** |
| `testInvariantes` + `testFuncionMia` + `scripts/arnes` | **388/388** (13 archivos) |
| eslint de lo tocado en GEN-1 (scripts del arnés, `src/lib`, `src/dev`, `src/config`, `src/screens`, App, Invitar, FormularioPuerta, BarraSuperior, useAuth) | **0** |
| vitest focal del tramo B (invitarApi, llegada, origen, compartir, llegadaMedir, anuncioIAMedir, `src/dev`, textos) | **610/610** |

### B.5 · Desviaciones y decisiones (para aceptar o corregir por escrito)

- **D-B1 · `confirmaRegalo` se queda**, como guarda secundaria dentro de `decideLlegada`. Con bono en el libro, el saldo tiene que valer bono + premio. Si el saldo ya se movió (el jugador entró por otro aparato y jugó), contar de 0 sería mentira.
- **D-B2 · «—» en la píldora mientras el libro no contesta.** Si no, enseñaría el saldo recordado y luego bajaría a 0 al empezar La llegada. `BarraSuperior` no enseña el recordado cuando la cifra es NaN.
- **D-B3 · La hoja pide los datos al abrirse**, no al montar el lobby. Así entrar al lobby no crea un código en el servidor para cada jugador (`gen.enlace` lo mide).
- **D-B4 · El aviso del `?inv=` lo decide el cliente.** `mi_llegada` no trae el estado de la invitación, así que el cliente junta el `inv` de la visita, `miEnlace` (¿es el propio?), `mi_llegada` (¿cobró la invitación?) y `cuentaNueva`.
- **D-B5 · «Invitar por WhatsApp» y «Copiar enlace» registran `invitacion_enviada`.** Al principio solo lo hacía el primero (la ficha, literal); Victor añadió el 19-dic que «Copiar enlace» registre `{ via: 'copiar' }` (§B.10). Cerrar la hoja del sistema sin elegir (`AbortError`) no se mide.
- **D-B6 · El aviso de los amigos lee `mi_billetera`** para tener el saldo fresco: el aviso cuenta de saldo − total a saldo. `marcarVistas` corre cuando el aviso **termina en pantalla**. Si la fila de avisos se vacía antes (el jugador sale del lobby), el aviso vuelve en la siguiente entrada.
- **D-B7 · El toast de Google es una capa flotante sobre el botón.** No va en la línea de avisos de la tarjeta: ahí el texto de Victor ocupa dos renglones y la haría crecer (O1, diagPUE).
- **D-B8 · Texto nuevo `lob.llegada.invitacion`** («+{hc} HC por tu invitación»), para cuando el invitador ya no existe.
- **D-B9 · diagPUE: la exención pasa a exigencia.** El botón da 14,47 y no es un texto apagado. Eximirlo dejaría verde un botón que mañana cayera bajo 4,5, y eso sería un verde falso. Para anclar el metro, el texto del botón lleva una clase sin estilo (`puerta-google-txt`), sin tocar `tinta.mjs`, que comparten cinco arneses.
- **D-B10 · `gen` dura 25 s, no 1,5–2,5 min.** Corre las celdas en paralelo, de tres en tres, como `lle`.
- **D-B11 · O1 de la fila de invitar.** La fila vive dentro de la ranura absoluta de la Noche (la lámina V2 a). Al quitarla, la ranura pierde alto, pero no empuja nada. `gen.aviso` mide:
  - la frase de la Noche (`.noc-franja`) y todas las cajas del lobby, con Δ 0;
  - el origen y el ancho de la ranura.

  La primera versión medía la caja entera de la ranura y salía roja por su alto (24 y 37 px). Fue un error de mi celda, corregido sin tolerancia.
- **D-B12 · Corpus B.4.** La ficha nombraba B.5, B.14, B.15 y B.19. B.4 decía «1.000 HC si ya habías jugado», y con GEN-1 eso deja fuera al invitado: sin el cambio, Mia le prometería 2.000. Se añade «o si llegaste con el enlace de un amigo».
- **D-B13 · `1.8b` = 187,9 KiB, +0,5 sobre los 187,4 aceptados.** Lo que GEN-1 deja en la entrada es producto que pide la ficha:
  - La llegada por el libro, en `App` y `llegada.js`;
  - el toast de Google, en la Portada.

  Lo de la hoja, el aviso y la API va en su trozo: en el JS de entrada no está ni `mis_invitaciones` ni la hoja. La Portada sí pinta Google, así que no baja. Hay dos opciones:
  - **(a)** aceptar 187,9;
  - **(b)** recortar, llevando a un trozo perezoso `leerLlegadaDelLibro` y `decideLlegada` (solo hacen falta tras el Bautizo) o el toast de Google.

  Recomendé la (a), porque el techo es 200. **Victor aceptó 187,9 el 19-dic**, con un freno: si pasa de 190, parar y avisar. Sobre 87f933a sigue en 187,9 (§B.9).
- **D-B14 · Invariantes: las citas a las versiones nuevas.** Las de ECO-1 (13), Tutorial (6) y Rankings (6) pasan a las versiones nuevas, con la misma numeración, como en LLE-1 y ANU-1. También se ponen al día INV-79 y la fila de `diagPUE contraste`, que citaban la exención retirada.

### B.6 · Fuera de alcance (anotado, sin tocar)

- **`diagPUE` · `dis.errores` en WebKit, 3 rojos preexistentes.** Lo rompe la meta `interactive-widget=resizes-content` de `index.html` (ASI-1, 76b7cde, 10-dic), que el WebKit de Playwright avisa por consola. En un worktree limpio de 2cca185, `diagPUE dis` da los mismos tres rojos (1920×1080, S25 360×704 y 360×640). Nadie lo había anotado. Hay dos caminos posibles: una excepción declarada en `dis.errores` o cambiar la meta. Los dos son de otra ficha.
- **Restos en `.git/worktrees`:** `wt-base` y `wt-gen` (los dos worktrees de prueba de este tramo, ya quitados y fuera de `git worktree list`) no se dejan borrar por OneDrive. También quedan `ani-base` y `ani-wt`, de ANI-1. **Para borrar (Victor).**
- **`node_modules`:** 156 carpetas, intacto.

### B.7 · Para Victor

- Las pruebas T1–T10 de la ficha §5, con `test1976` y las reglas de Cloudflare de `prueba8@` y `prueba9@`.
- El servidor: `npx vite preview --host` en 4173 y el túnel https (§B.9).
- D-B1 a D-B14: **aceptadas por escrito por Victor el 19-dic**, con el añadido a D-B5 (§B.10).
- **El enlace copiado lleva siempre `https://ajilei.io/`**, también en la prueba (la T1 de la ficha suponía el host del túnel). En ajilei.io todavía está la versión sin GEN-1: para T3, T7 y T8 se abre `https://<host del túnel>/?inv=<código>`, con el mismo código.
- **La consulta de T5** (solo lectura, en el SQL Editor), antes de que `test1976` vuelva al lobby en T6, porque al cerrarse el aviso `visto` pasa a `true`:

  ```sql
  select p.username as invitado, i.estado, i.visto, i.pagada_en, m.tipo, m.monto, m.creado_en
    from public.invitaciones i
    join public.profiles inv on inv.id = i.invitador_id
    left join public.profiles p on p.id = i.invitado_id
    left join public.movimientos m on m.clave_idem = 'invitador:' || i.invitado_id::text
   where inv.username = 'test1976'
   order by i.pagada_en desc nulls last;
  ```

  Se espera `pagada`, `visto = false`, `premio_invitador` y 1000. No la he corrido en producción.

### B.8 · Tiempo (tramo B)

- 22:49 → 00:20 del 19-dic (1 h 31 min de reloj, de los que unos 50 min son las varas de fondo, `cfg` y `humo` sobre todo). Tope de 6 h: hasta las 03:34.
- La sesión quedó parada antes de declarar el STOP-T y siguió el 19-dic a las 08:43, con el aviso de la base nueva. Esa vuelta: 08:43 → 08:58.

### B.9 · Segunda vuelta, sobre 87f933a (19-dic)

- **Árbol:** HEAD = `87f933a` = `origin/main`. Todo lo sin commit es de GEN-1, salvo `docs/reportes/AJILEI_ANI-1_Tanda_Informe_v1.0.md`, que es de ANI-1 y queda fuera del mapa.
- **Choques al compilar con lo de ANI-1:** ninguno. No se ha tocado ningún archivo suyo.

| Vara | Resultado sobre 87f933a |
|---|---|
| `npx eslint .` | **0** |
| `npx vitest run` | **3.708/3.708** (142 archivos; incluye `testDistSinMoldes`, `testInvariantes` y `testFuncionMia`) |
| `npm run build` | limpio |
| `1.8b` | **187,9 KiB** (JS 158,6 · CSS 22,3 · HTML 2,3 · resto 4,6) |
| `diagDSK gen` · `lle` · `lob` | **VERDES** (25 s · 67 s · `lob` sin tiempo anotado) |
| `diagDSK sop` | **VERDE a solas** (SOP 32 s · MIA · ANIM 53 s). Antes, **ROJO una vez** con cuatro modos a la vez; ver abajo |
| `diagPUE`, por modos en tres grupos | 198 mediciones, **195 verdes**; los 3 rojos son los `dis.errores` de WebKit de §B.6 |
| `diagPUE contraste` | 7/7 · `.puerta-google-txt` 14,47 |
| `diagPUE espera` | 15/15 |

- **El rojo de `sop`.** Con cuatro modos a la vez cayó `mia.anim.reposo` en una celda (S25 horizontal, 915×412): la burbuja pintaba todavía el saludo cuando la celda esperaba el reposo. A solas, con el mismo `dist`, sale verde. Es una sola repetición: apunta a que esa celda depende del reloj y sufre con la máquina cargada, pero no lo demuestra. La celda es de ANI-1 y no se ha tocado.
- **No repetidos sobre 87f933a:** los cuatro controles de `gen`, `LLE_CONTROL=por-saldo`, `cfg`, `rnk`, `lec`, `tut`, `tut puerta` y `humo`. Sus resultados son los de §B.4, sobre 2cca185. El aviso del rector no los pedía.
- **Servidor:** `npx vite preview --host` en 4173 y un túnel `https` temporal de Cloudflare, comprobado con una petición (200).

### B.10 · Respuesta de Victor al STOP-T y el añadido a D-B5 (19-dic)

- **D-B1 a D-B14, aceptadas por escrito.** El rojo intermitente de `sop` es de ANI-1 y queda fuera.
- **Añadido a D-B5:** «Copiar enlace» registra `invitacion_enviada { via: 'copiar' }`, solo si la copia salió. Es un cambio en `src/components/Invitar.jsx`; el SQL y el banco ya admitían esa vía.
- **Su prueba, en `gen.compartir`:** tras «Copiar enlace», los eventos son exactamente `wa` y `copiar`; y una copia que falla ni dice «Enlace copiado» ni se mide. Contra el build anterior, la primera cayó (ROJO); con el nuevo, `gen` VERDE · 26 s.
- **Documentos:** Generador §7 y la fila de `diagDSK gen` en Invariantes.
- **Varas:** eslint 0 · vitest 3.708/3.708 · `1.8b` 187,9 KiB. El 4173 y el túnel sirven el build nuevo.
- **Efecto en MED · 14:** `invitaciones_enviadas` cuenta también las copias.

### B.11 · Las pruebas de Victor: STOP-T cerrado (19-dic)

Resultados de Victor, con `test1976` de invitador, por el túnel `https`:

| # | Resultado | Lo que vio |
|---|---|---|
| T1 | sí | hoja «Tu enlace», «Copiar enlace», `https://ajilei.io/?inv=…` con código de seis letras, «0 de 20 amigos» |
| T2 | sí | la hoja de compartir del S25, con el texto A y el enlace |
| T3 | sí | primer toque previo y luego `?inv=`; registro con la cuenta de prueba 8; La llegada 0 → 2.500 → 3.500 con «+1.000 HC de test1976» |
| T4 | sí | la guiada ofrece 1.000 |
| T5 | sí | una mano contra las IAS; `premio_invitador` de 1.000 para `test1976`, estado `pagada`. La consulta se corrió después de T6, por eso `visto = true` |
| T6 | sí | un solo aviso «+1.000 HC · prueba81912 ya jugó su primera mano»; la hoja, «1 de 20» y «Ya juegan»; al reentrar no se repitió |
| T7 | sí | «Ese enlace es el tuyo» |
| T8 | sí | «Esta cuenta ya cobró…»; nada nuevo en el libro |
| T9 | sí | sala privada, fallo por saldo → tienda → «Volver»: la unión se pidió una vez y el código siguió escrito; «Entrar» la volvió a pedir |
| T10 | sí | «Esta semana»: prueba81912 con 3.800 y `test1976` con los 1.000 de invitador |

- **`visto = false` antes del aviso** no se vio en producción, por el orden de T5 y T6. Lo cubre el guion (B7: la primera mano paga con `visto = false`).
- **Después:** «GEN-1 · verificación» 24/24 PASA; MED · 14 con una fila real (1/1/1/1, k = 1); las dos cuentas de prueba, eliminadas con «Eliminar cuenta».
- El túnel y el 4173 quedaron apagados.

---

## Tramo C · commits (→ STOP-C)

### C.1 · Varas sobre el árbol final (19-dic, 10:20)

`npm run build` limpio · eslint **0** · vitest **3.708/3.708** (142 archivos) · `testDistSinMoldes` **64/64** · `npm run guiones` VERDE (37 migraciones, 32 guiones × 2 pasadas, `med_consultas` 20/20) · `1.8b` **187,9 KiB**.

### C.2 · El mapa archivo → commit

Seis atómicos sobre `87f933a`, 69 archivos, cada uno en un solo commit. Fuera del mapa queda `docs/reportes/AJILEI_ANI-1_Tanda_Informe_v1.0.md`, que es de ANI-1.

| Commit | Archivos |
|---|---|
| **1 · `GEN-1 s`** · servidor (19) | `supabase/migrations/20261218220000_gen1_invitacion.sql` · `supabase/pruebas/`: `gen1_verificacion.sql`, `gen1_datos_verificacion.sql`, `cfg1e_verificacion.sql`, `lle1_verificacion.sql`, `post1_verificacion.sql`, `rnk2_verificacion.sql`, `tie1a_verificacion.sql`, `tie1b_verificacion.sql`, `tut1_verificacion.sql` · `supabase/consultas/`: `README.md`, `med_14_generador.sql` · `scripts/eco/`: `consultasCore.mjs`, `consultasCore.test.js`, `guionesCore.mjs`, `guionesCore.test.js` · **movidos:** `src/dev/bancoImitado.js`, `src/lib/anuncioIAMedir.test.js`, `src/lib/llegadaMedir.test.js` |
| **2 · `GEN-1 n`** · núcleo y API (15) | `src/config/`: `google.js`, `textos.es.js`, `textos.lle.es.js`, `textos.gen.es.js`, `textos.test.js` · `src/lib/`: `compartir.js`, `compartir.test.js`, `invitarApi.js`, `llegada.js`, `origen.js`, `origen.test.js` · `src/dev/`: `billeteraFalsa.js`, `genDev.js`, `llegadaDev.js`, `salasFixtures.js` |
| **3 · `GEN-1 p`** · pantallas (13) | `src/App.jsx` · `src/components/`: `BarraSuperior.jsx`, `FormularioPuerta.jsx`, `Invitar.jsx` · `src/hooks/useAuth.js` · `src/screens/`: `Lobby.jsx`, `Portada.jsx`, `SalaOpciones.jsx` · `src/styles/`: `entrada.css`, `invitar.css` · **movidos:** `src/lib/trozos.js`, `src/lib/invitarApi.test.js`, `src/lib/llegada.test.js` |
| **4 · `GEN-1 a`** · arnés (7) | `scripts/gen/gen.mjs` · `scripts/lle/lle.mjs` · `scripts/diagDSK.mjs` · `scripts/diagPUE.mjs` · `scripts/arnes/`: `nucleo.mjs`, `orquestaCore.mjs`, `orquesta.test.js` |
| **5 · `GEN-1 m`** · Mia (4) | `supabase/functions/mia/corpus.md` · `docs/AJILEI_ASI-1_Corpus_v1.12.md` · `docs/AJILEI_ASI-1_Mia_v1.3.md` · `scripts/testFuncionMia.test.js` |
| **6 · `GEN-1 d`** · documentos (11) | `docs/`: `AJILEI_Generador_v1.0.md`, `AJILEI_ECO-1_Reglas_v1.4.md`, `AJILEI_ECO-1_Reglas_v1.5.md`, `AJILEI_Tutorial_v1.6.md`, `AJILEI_Tutorial_v1.7.md`, `AJILEI_Rankings_v1.6.md`, `AJILEI_Rankings_v1.7.md`, `AJILEI_Invariantes_v1.0.md` · `docs/reportes/`: los informes de GEN-1 (Fase 0, lámina y este) |

**Lo que se aparta del reparto de la ficha, y por qué:**

| Archivo | De → a | Motivo |
|---|---|---|
| `bancoImitado.js`, `anuncioIAMedir.test.js`, `llegadaMedir.test.js` | n → s | el banco es el espejo de la migración: sin él en `s` cae «limite_dinero: SQL = modelo». Las dos pruebas comparan ese espejo con el SQL vigente |
| `trozos.js` | n → p | su trozo `gen` importa `Invitar.jsx` |
| `invitarApi.test.js`, `llegada.test.js` | n → p | leen el código de `Invitar.jsx` y `App.jsx`. El ensayo lo comprobó con la segunda |
| `genDev.js` | a → n | lo importan los imitados de `n` (`billeteraFalsa`, `llegadaDev`, `salasFixtures`) |
| `testFuncionMia.test.js` | a → m | compara el corpus con su copia v1.12 |

### C.3 · Ensayo del mapa, sin `git add`

En un worktree limpio de `87f933a`, fuera de OneDrive, copiando los archivos grupo a grupo, con `vite build`, `vitest run` y `eslint .` en cada paso:

| Paso | build | vitest | eslint |
|---|---|---|---|
| s | ✓ | 3.661 + 1 saltada | 0 |
| n | ✓ | 3.677 + 1 saltada | 0 |
| p | ✓ | 3.700 + 1 saltada | 0 |
| a | ✓ | 3.700 + 1 saltada | 0 |
| m | ✓ | 3.701 + 1 saltada | 0 |
| d | ✓ | 3.707 + 1 saltada | 0 |

- La saltada es de `testBancoBandas` (APU-1): pide 75 volcados que un clon limpio no tiene. En el árbol de trabajo pasa.
- El primer reparto cayó en `s` y en `n`, y de ahí salieron dos de los movimientos de arriba. Los pasos `a`, `m` y `d` se midieron con ese primer reparto; el árbol acumulado en ellos es el mismo.
- Esto ensaya el mapa. La prueba de cada commit real va después de hacerlos.
- **Estas cifras son del árbol de las 10:20.** El ensayo se repitió con el árbol definitivo: §C.8.

**Limpieza:** los dos worktrees, quitados; `git worktree list` da solo `main`; `node_modules`, 153 carpetas, igual antes y después. En `.git/worktrees` quedan `wt-c` y `wt-d`, que OneDrive no deja borrar. **Para borrar (Victor)**, junto con `docs/AJILEI_ASI-1_Corpus_v1.11.md`.

### C.4 · Corpus de Mia

La campaña cambia lo que el jugador ve: el corpus pasa a la v1.12 (`supabase/functions/mia/corpus.md` y su copia en `docs/`). Falta que Victor despliegue `mia` después del push.

### C.5 · Lo que dejó abierto el revisor en su primera pasada (los dos ROJOS se corrigen en §C.6)

Su cuadro va íntegro al final. Da **ROJO** en dos puntos; ninguno toca el dinero, los protegidos ni el mapa.

1. **El toast de Google no tiene prueba automática** y §B.1 no lo decía. Es cierto: ningún modo del arnés ni prueba toca el botón para ver el toast y la vuelta del foco al correo, y T1–T10 tampoco lo incluían. `diagPUE contraste` solo mide el texto del botón. Salidas:
   - (a) Victor lo toca una vez y se anota;
   - (b) una celda nueva en `gen`.
2. **Un caso sin aviso.** Una cuenta antigua que entró invitada y abre el enlace de otro no ve nada. `claveAviso` (`src/lib/invitarApi.js:43`) calla siempre que la cuenta tenga un premio de invitación en el libro, y esa línea es permanente. Generador §2 y el corpus B.14 dicen que verá «Esta cuenta ya cobró…». T8 no lo vio porque `test1976` no entró invitada. Salidas:
   - (a) corregir `claveAviso` para que calle solo si la cuenta nació en esta visita, con su prueba;
   - (b) corregir los dos documentos.

**Notas menores del revisor, también sin tocar:**
- Dos comentarios viejos: `src/components/BarraSuperior.jsx:228` y `src/lib/trozos.js:54` hablan de «solo con `?gen=`».
- Generador §7 no dice que «Invitar por WhatsApp» registra `copiar` si no puede abrir `wa.me`.
- MED · 14 da **una** invitación enviada, aunque T1 copió y T2 abrió la hoja. Cuenta eventos, no jugadores. Puede ser que T1 se hiciera con la página cargada antes del build nuevo, o que en T2 se cerrara la hoja sin elegir: no está comprobado. Por eso el evento `copiar` está probado en el arnés y en el guion (B15), pero no confirmado en producción.

**Aclaración:** las 156 carpetas de `node_modules` de §B.6 y las 153 de §C.3 son la misma cuenta, con y sin las tres ocultas.

### C.6 · Los dos ROJOS, corregidos con el «procede» de Victor (19-dic)

**1 · El toast de Google ya tiene su puerta, `gen.google`.** Contra el bundle, sin sesión, en la tarjeta del escritorio (1920×1080) y en la hoja del teléfono (390×844). Mide:
- el texto exacto del toast, encima del botón y dentro de la pantalla;
- la tarjeta, el campo y los botones, sin moverse antes, durante y después;
- el foco, que va al correo al cerrarse el toast y no antes;
- ninguna petición a un host de fuera, ninguna ventana nueva y la misma dirección.

Control nuevo: `GEN_CONTROL=sin-foco`.

**2 · `claveAviso`: la cuenta antigua que entró invitada y abre otro enlace ya ve «Esta cuenta ya cobró…».** El arreglo no es la línea que propuse en §C.5. Callar solo si la cuenta es nueva habría engañado en dos casos:

| Caso | Con la línea propuesta | Cómo queda |
|---|---|---|
| El recién invitado que recarga con su enlace en la barra | leería «la invitación no suma» justo después de cobrarla | al decidirse el aviso, el `?inv=` sale de la barra, como ya hace `?sala=` (`gastarInvDeLaVisita`, en `src/lib/origen.js`). Antes no se quita, para que «Abrir en Chrome» se lo lleve |
| Quien ya había cobrado el bono y vuelve con otra cuenta por un enlace (Q-A1) | leería lo mismo, y acaba de cobrar 1.000 | con premio y sin bono en el libro, calla |

- **Pruebas:** dos nuevas en `invitarApi.test.js` y una en `origen.test.js`; en `gen.aviso`, la celda «cuenta que entró invitada»; en `gen.llegada`, el invitado entra por `?inv=` y no ve ese aviso ni en la visita ni al recargar.
- **Lo que queda:** si alguien reabre desde WhatsApp el mismo enlace por el que entró, verá «Esta cuenta ya cobró…». El cliente no sabe con qué código entró; el texto es cierto, porque no vuelve a sumar.

**3 · Comentarios** de `BarraSuperior.jsx` y `trozos.js`, al día.

**Verdes y rojos que miden:**
- Contra el build anterior, `gen` cayó solo en `llegada` (el `?inv=` seguía en la barra) y en `aviso` (la cuenta que entró invitada no veía nada). Con el nuevo, **VERDE · 28 s**.
- Los cinco controles, en ROJO en su puerta.
- **Un rojo intermitente de mi celda, arreglado.** En la corrida siguiente cayeron dos celdas de `gen.compartir` con «no hay llamada a invitar a la vista»: `abrirHoja` miraba en cuanto el lobby estaba listo, y la llamada llega en su trozo, un momento después. Ahora la espera, con un tope de 10 s; si no sale, sigue en rojo. Después, `gen` VERDE cinco veces seguidas, una de ellas con `diagPUE contraste` corriendo a la vez.

**Varas con todo puesto:** build limpio · eslint **0** · vitest **3.711/3.711** (142 archivos, +3) · `testDistSinMoldes` **64/64** · `1.8b` **187,9 KiB** · `gen` VERDE · 28 s.

**Documentos:** Generador §2 y la fila de `diagDSK gen` en Invariantes. El corpus no cambia: ya decía lo que ahora hace el código.

Además, sobre ese mismo build: `diagDSK lle` VERDE (68 s) y `lob` VERDE (11/11).

### C.7 · Segunda pasada del revisor: ROJO (19-dic; se corrige en §C.8)

Su cuadro va al final. Los nueve puntos salen sin ROJO, y `gen.google` queda en VERDE. Deja dos rojos menores con la misma raíz, y **por eso no se ha hecho ningún commit**: el «procede» de Victor era con VERDE.

1. **Un recién invitado puede leer «la invitación no suma» justo después de cobrar.** Lo introdujo el arreglo de §C.6: antes, con premio en el libro, callaba siempre.
   - **Cuándo:** el aparato guardaba un enlace de mesa sin usar. Tras el Bautizo, la app lo lleva a las salas y no al lobby (`App.jsx:285`); La llegada se cierra allí y «la cuenta nació en esta visita» se apaga fuera del lobby (`App.jsx:521`, `:1487`). Al entrar por primera vez al lobby sale el aviso.
   - Confirmado leyendo el código; no reproducido en el navegador. No toca el dinero.
   - Un caso vecino, de antes: si `mi_llegada` no contesta, una cuenta recién creada también lo leería.
2. **Generador §2 exagera.** Dice que el aviso nunca sale en la visita en que nace la cuenta, pero sí sale si el correo ya cobró; y «a los dos les sumó» no vale para un código que no existe.

**Propuesta:**
- que `App` recuerde que la cuenta nació en esta visita mientras la página siga abierta, sin apagarlo al salir del lobby (`hubo` no cambia: lo usa la tarjeta de la guiada);
- que `claveAviso` calle si el libro no contesta: sin saberlo, no se afirma;
- una celda en `gen.llegada` por el camino de las salas, y la prueba del libro caído;
- corregir la frase del Generador y el «V2 b» del comentario de `BarraSuperior.jsx:98`;
- repetir el ensayo del mapa, porque las cifras de §C.3 son de antes de las tres pruebas nuevas.

**Para aceptar por escrito:** quitar `?inv=` de la barra (§C.6). El revisor lo da por correcto y necesario, pero Victor no lo había nombrado.

### C.8 · Los dos rojos menores, corregidos (19-dic)

**Victor, por escrito:** acepta que `?inv=` salga de la barra una vez decidido el aviso, como `?sala=`, y da el «procede» a la propuesta de §C.7.

- **`src/App.jsx`:** la cuenta que nació con la página abierta se guarda aparte (`nacidaAqui`). `hubo` no cambia: se apaga al salir del lobby, como pide la tarjeta de la guiada.
- **`claveAviso`:** si el libro no contesta, calla. El enlace propio se sigue diciendo, porque lo sabe por el código y no por el libro. Una aserción mía de antes esperaba lo contrario con el libro vacío y se cambió por esta regla.
- **Generador §2:** la frase se parte en los tres casos en que no sale el aviso y nombra la excepción del correo que ya había cobrado.
- **`BarraSuperior.jsx:98`:** el comentario, al día.

**Las pruebas, primero en rojo.** Contra el build anterior cayeron solo las dos celdas nuevas, y así el fallo que el revisor vio leyendo quedó reproducido en el navegador:

| Celda | Sin el arreglo | Con él |
|---|---|---|
| `gen.llegada` · por las salas (un enlace de mesa guardado, La llegada en las salas y después el lobby) | salió «Esta cuenta ya cobró…» | nada |
| `gen.aviso` · `?inv=` con el libro caído | salió «Esta cuenta ya cobró…» | nada |

En `invitarApi.test.js`, dos pruebas nuevas, que también cayeron antes del arreglo.

**Varas sobre el árbol definitivo (11:18):** build limpio · eslint **0** · vitest **3.713/3.713** (142 archivos) · `testDistSinMoldes` **64/64** · `gen` VERDE (32 s, con `lle` y `lob` a la vez) · `lle` VERDE (68 s) · `lob` VERDE (11/11) · `1.8b` **188,0 KiB**, una décima más que lo aceptado y bajo el freno de 190.

**El ensayo del mapa, repetido entero** en dos worktrees limpios de `87f933a` (uno mide s, n y p; el otro, a, m y d, con todo lo anterior copiado):

| Paso | build | vitest | eslint |
|---|---|---|---|
| s | ✓ | 3.661 + 1 saltada | 0 |
| n | ✓ | 3.678 + 1 saltada | 0 |
| p | ✓ | 3.705 + 1 saltada | 0 |
| a | ✓ | 3.705 + 1 saltada | 0 |
| m | ✓ | 3.706 + 1 saltada | 0 |
| d | ✓ | 3.712 + 1 saltada | 0 |

Los 69 archivos del último paso son idénticos a los del árbol de trabajo. El mapa no cambia.

**Tercera pasada del revisor: VERDE.** Su cuadro va al final.

**Un límite que queda (lo señaló el revisor; leído en el código, sin reproducir).** Un recién invitado todavía puede leer «la invitación no suma» si se juntan cuatro cosas: el aparato guardaba un enlace de mesa; se registra con el `?inv=` de un amigo y cierra La llegada en las salas; la página se recarga antes de pisar el lobby; y entonces entra en él. La app solo recuerda que la cuenta es nueva mientras la página siga abierta, que es lo acordado. No toca el dinero.

**Para borrar (Victor):** `docs/AJILEI_ASI-1_Corpus_v1.11.md` y, en `.git/worktrees`, las carpetas `wt-*` que OneDrive no dejó quitar (`wt-c`, `wt-d`, `wt-e`, `wt-f` y las que deje la prueba de los commits).

### C.9 · Tiempo (tramo C)

- Hasta el primer cuadro del revisor: ≈ 10:15 → 10:26 del 19-dic, con el ensayo del mapa y el revisor (3 min 29 s).
- Los dos ROJOS y la segunda revisión: hasta las 11:02.
- Los dos rojos menores, las varas y el segundo ensayo: terminados a las 11:20. Después, la tercera revisión y los commits.
- El plan no ha cortado la sesión.

## Revisión fresca

## Revisión fresca: GEN-1 · Tanda 1b+1c · tramo A (STOP-A)

Base `2cca185`; HEAD = `2cca185`, sin commits. 46 entradas en `git status`. Este tramo son 18 archivos; el resto son de la lámina y no entran en este STOP. No he editado nada.

**Corridas mías:**
- `npm run guiones`: VERDE · 37 migraciones · 32 guiones × 2 pasadas · gen1 24/24 y gen1_datos 5/5 en las dos pasadas · med_consultas 20/20 (med_14: 10 columnas, 12 filas, con filas fabricadas) · 3,6 s · código 0.
- `npx vitest run scripts/eco`: 58/58.

| # | Punto | Veredicto | Evidencia |
|---|-------|-----------|-----------|
| 1 | Alcance | VERDE | Cada archivo del diff está en la lista del tramo A o en la lista de la lámina del mensaje. En `src/dev/bancoImitado.js` lo del tramo A son solo dos líneas, :82-83 (`LIMITES_SQL`). |
| 2 | Protegidos | VERDE | Ningún archivo de `.claude/hooks/protegidos.json` ni de `supabase/functions/` en el diff. `protegidos-abiertos.json` tiene `"archivos": []`. La primera mano se engancha solo con SQL: dos disparadores `after update`, en la migración :448-460. |
| 3 | CSS aditivo | NO APLICA | El tramo A no tiene CSS. `entrada.css` e `invitar.css` son de la lámina. |
| 4 | Dos caminos de render | NO APLICA | No toca la mesa. |
| 5 | Metros recableados | ROJO | Los guiones se tradujeron bien. Lo que falta es el espejo `EVENTOS_CLIENTE_SQL` (`src/dev/bancoImitado.js:50-55`), que sigue sin `invitacion_enviada`; la ficha §2 A.1.7 lo pide en este tramo. Además, las pruebas de ese espejo leen un cuerpo ya superado: `src/lib/llegadaMedir.test.js:28` lee `lle1_eventos`, y `anuncioIAMedir.test.js:47` lee `anu1_eventos`. Por eso siguen en verde aunque la lista vigente (la de `gen1_invitacion.sql:711`) ya admite un tipo que el banco rechaza (`bancoImitado.js:1212`). Es un verde que ya no mide lo que dice. |
| 6 | Verdes de verdad | VERDE (en parte, NO PUDE VERIFICAR) | Al revertir, cae cada traducción: el umbral sube 16→18 (tut1 A1, cfg1e A2, tie1a A2, tie1b A14) y 8→10 (rnk2 A7); post1 A1 compara la lista exacta; tut1 B14 exige `'premio_invitacion'` en el CHECK y 0 marcas; lle1 A2 exige que la lista abra con `invitacion_enviada`. Sin la migración caen gen1, gen1_datos y la prueba de med_14 (`consultasCore.mjs:294-315` siembra `public.invitaciones`). Las cinco mutaciones del informe §A.4 no las pude verificar: la sonda era efímera. |
| 7 | Residuos | VERDE | Ni `console.log` ni sondas en los archivos del tramo. `dist/` está ignorado y fuera del diff. Ningún commit ni push. |
| 8 | Mapa archivo → commit | NO APLICA | Es el STOP-A, sin commits. |
| 9 | Informe de la tanda | ÁMBAR | Las cifras de guiones coinciden (37 · 32 × 2 · 20/20; dice 3,8 s y a mí me dio 3,6 s). No pude verificar «vitest 3.653» ni «eslint 0». Dice «21:34 → 21:55 (≈ 25 min)», pero eso son 21 min. §A.7 paso 4 y el pie de la migración (:851-853) mandan «volver a correr los guardados», pero las versiones guardadas en el SQL Editor son las viejas: TUT-1, POST-1 y LLE-1 darían FALLA si no se pega la versión nueva, y el pie omite RNK-2, CFG-1e, TIE-1a y TIE-1b. Además, el espejo pendiente del punto 5 no figura en el informe. |

### Lo que pediste

| # | Pregunta | Veredicto | Evidencia |
|---|---|---|---|
| (1) | Protegidos, `partida`, primera mano en SQL puro | VERDE | **IAS:** `informar_pila` escribe `mano_informada` (`20261024191731_rnk1a_libro_puntos.sql:455`; ninguna migración posterior la redefine), y lo engancha `mesas_ia_primera_mano_trg` con `when (old=0 and new>=1)`. **PvP:** `aplicar_efectos` escribe `manos` (`20261129160000_noc1_noche.sql:495`), y lo engancha `partida_asientos_primera_mano_trg`. Las dos columnas son `not null default 0`. B7 y B9 lo prueban de punta a punta. |
| (2) | El cliente nunca acredita; las internas nunca lanzan | VERDE | Ninguna de las cuatro RPC mueve dinero. Las 8 internas están revocadas (:800-809; B14 las llama como `authenticated` y recibe `42501`). `cobrar_invitacion_alta` (:229-286) y `cobrar_invitador_si_toca` (:342-381) van en un bloque `exception when others`. Las dos funciones de disparador y `al_crear_perfil` también capturan todo. El disparador del alta es `after insert` (`eco1a_libro.sql:648-650`): cambiar `origen_datos` después no cobra. |
| (3) | Idempotencia y una vez por huella | VERDE | `premios_invitacion` tiene la huella como clave y no tiene FK; inserta con `on conflict do nothing` y clave `invitacion:<huella>`. `invitaciones` tiene `invitado_id` como clave, y el pago del invitador usa la clave `invitador:<uuid>`. La billetera del invitador se bloquea antes de contar el tope (:350). Lo cubren B4, B8, B11, D1 y D4. |
| (4) | RLS, permisos, Realtime | VERDE | `revoke all` + `grant select` + una sola política de lectura en `enlaces_invitacion` e `invitaciones`; `premios_invitacion` sin políticas ni privilegios; `anon` sin nada; las tres tablas fuera de `supabase_realtime` (:781-840). Lo miden A3, A9, B13 y B14. `registrar_evento`, comparado con el cuerpo de LLE-1, solo cambia la lista y añade la validación de `via`. `semana_fortunas`, comparada con POST-1, solo añade los dos sueltos. |
| (5) | Los recableos traducen | VERDE | Ningún umbral baja y no se reselló nada. Las filas que la ficha nombra y no se tocaron siguen midiendo lo que dicen: asi1 A7 y anu1 A2 buscan subcadenas que no cambian; rnk2_datos D6/D7 y tie1b_datos D8 no nombran la lista. La desviación 5 se sostiene. |
| (6) | Copia al pie = guion | VERDE | Desde `begin;` hasta `rollback;` (`migración:864-1350` sin `-- `) es idéntica a `supabase/pruebas/gen1_verificacion.sql`; solo falta la cabecera de 26 líneas del archivo. «CORRIDA REAL · pendiente» está en :859. |
| (7) | Nada en `dist/`, ni push ni commit | VERDE | HEAD = `2cca185`; `dist/` ignorado. |

### Desviaciones de §A.5: si se sostienen

Todas se sostienen y ninguna contradice la ficha en el fondo. Siguen pendientes de que Victor las acepte por escrito.

1. **El tope se cuenta en el libro:** se sostiene; impide reabrir el tope borrando amigos, y D1 lo mide.
2. **Sin fila si falla el alta:** se sostiene; la ficha pide anotar un fallo en `estado`, pero su propio CHECK no tiene ningún valor para eso.
3. **Las RPC devuelven `jsonb`:** se sostiene; es la doctrina de ECO-1.
4. **`invitacion_enviada` delante en la lista:** se sostiene.
5. **Filas que no se tocan:** se sostiene; ya está en (5) de la tabla anterior.
6. **`med_14` cambia de nombre:** se sostiene.
7. **`LIMITES_SQL` en el tramo A:** se sostiene; su prueba lee la última definición y lo exige.

### Fuera del tramo A, para el tramo B (no cuenta como ROJO aquí)

- `bancoImitado.js:593`: `SUELTOS` sigue sin los dos premios, aunque su comentario (:579-582) dice que GEN-1 la pone al día (regla 6 de §0).
- El modelo de la lámina (`bancoImitado.js:1234-1250`) usa `cobrar_invitaciones`, una RPC del cliente que no existe en SQL, y abona al invitador con el tipo `premio_invitacion`. El tramo B tiene que reemplazarlo por `mis_invitaciones` / `marcar_invitaciones_vistas` y el tipo `premio_invitador`.

**Veredicto global: ROJO** (un ROJO; dos ÁMBAR, en el informe y en el tramo B).

**Lo mínimo para resolver el ROJO del punto 5:** añadir `invitacion_enviada: ['via']` al principio de `EVENTOS_CLIENTE_SQL` y recablear `llegadaMedir.test.js` y `anuncioIAMedir.test.js` para que lean el cuerpo vigente (`gen1_invitacion`) con el mismo molde con que ANU-1 filtró `llegada_*`. La otra salida es que Victor acepte por escrito pasar ese espejo al tramo B, declarado en §A.5.

**Lo mínimo para el ÁMBAR del informe:** antes del push, en §A.7 y en el pie de la migración (todavía editable porque no está aplicada), pedir que se **pegue la versión nueva** de tut1, post1, lle1, rnk2, cfg1e, tie1a y tie1b; corregir «≈ 25 min» a 21 min; y declarar el espejo pendiente.

---

## Revisión fresca (segunda pasada): GEN-1 · Tanda 1b+1c · tramo A (STOP-A)

Base `2cca185`. HEAD sigue en `2cca185`: 0 commits en `2cca185..HEAD`. No he editado nada.

**Lo que corrí yo:**
- `npm run guiones`: VERDE · 37 migraciones · 32 guiones × 2 pasadas · gen1 24/24 y gen1_datos 5/5 en las dos pasadas · `med_consultas` 20/20 (med_14: 10 columnas, 12 filas, con filas fabricadas) · 3,6 s · código 0.
- `npx vitest run` sobre el árbol entero, a las 22:06: 3.672/3.673 en 142 archivos. Falló 1: `scripts/testMia.test.js` «M-1 bis».
- El mismo `vitest` sin `src/lib/miaAnim.test.js`: **3.655/3.655 en 141 archivos**.
- Las cinco pruebas de espejo y de `eco` (`llegadaMedir`, `anuncioIAMedir`, `bancoImitado`, `scripts/eco`): 208/208.
- `npx eslint .`: 8 errores, todos en `src/components/Mia.jsx`. Sin ese archivo: **0**.

**Un segundo frente en el árbol.** Mientras revisaba, alguien estaba editando `src/components/Mia.jsx`:
- Se guardó a las 22:06:32, después de que se escribiera el informe (22:05:31). Al empezar esta sesión no estaba modificado.
- Su comentario dice «ANI-1 (AJILEI_ANI-1_Tanda_v1.0.md)».
- Van con él `src/lib/miaAnim.js`, `src/lib/miaAnim.test.js` (18 pruebas) y `public/mia/` (3 binarios, sin leer).
- `laminas/mia/` (3 binarios) tiene el mismo contenido de animación de Mia. Me lo pasaste como archivo de la lámina de GEN-1, pero ni el informe de la lámina ni el de la tanda lo nombran.
- Nada de esto está en la ficha de GEN-1. Es lo único que deja el árbol en rojo.

| # | Punto | Veredicto | Evidencia |
|---|-------|-----------|-----------|
| 1 | Alcance | ROJO (no viene del tramo A) | Los archivos del tramo A están todos en la lista. En `bancoImitado.js`, lo del tramo A es `:50-53` (espejo), `:85-86` (`LIMITES_SQL`) y `:1219` (la vía). Pero el diff contra `2cca185` también trae `src/components/Mia.jsx`, `src/lib/miaAnim.js`, `src/lib/miaAnim.test.js` y `public/mia/*`, de ANI-1. No están en la ficha de GEN-1, ni en tu lista de archivos de la lámina, ni en ninguna desviación aceptada. |
| 2 | Protegidos | VERDE | Ninguno de los 11 archivos de `.claude/hooks/protegidos.json` está en el diff. `protegidos-abiertos.json` = `{"campaña": null, "archivos": [], "hasta": null}`. Nada en `supabase/functions/`, `.claude/`, `dist/` ni `.env*`. |
| 3 | CSS aditivo | NO APLICA | El tramo A no tiene CSS. |
| 4 | Dos caminos de render | NO APLICA | No toca la mesa. |
| 5 | Metros recableados | VERDE (ROJO cerrado) | **El espejo:** `bancoImitado.js:53` pone `invitacion_enviada: ['via']` delante, igual que la lista SQL `gen1_invitacion.sql:711`. **El banco rechaza lo mismo que el SQL:** `bancoImitado.js:1219` exige `share`/`wa`/`copiar`, como `gen1_invitacion.sql:719-725`; la clave única ya la exige `:1218`. **Las dos pruebas leen el cuerpo vigente:** buscan `registrar_evento` por nombre en `gen1_invitacion` (`llegadaMedir.test.js:30-35`, `anuncioIAMedir.test.js:48-50`). **Nada resellado ni rebajado:** la lista sigue comparándose letra por letra con `toBe`/`toEqual`. «Lo demás del cuerpo es el de ANU-1» solo aparta los bloques de GEN-1 y LLE-1. En ANU-1, `startsWith` pasa a `toContain` con `'llegada_lobby'` delante, y además se añade `slice(0,5)` en el orden del espejo. **Nueva guarda:** `llegadaMedir.test.js:38-41` cae si otra migración posterior redefine `registrar_evento`; hoy las seis que la definen terminan en gen1. **Guiones:** recableos traducidos, umbrales 16→18 y 8→10, lista exacta en post1/rnk2, B14 más estricta (exige el literal y 0 marcas). |
| 6 | Verdes de verdad | VERDE | Razonado sobre las aserciones, sin editar. **Sin la línea del espejo caen 3:** `toEqual(Object.keys(EVENTOS_CLIENTE_SQL))` (`llegadaMedir.test.js:45`), `tipos.slice(0,5)` (`anuncioIAMedir.test.js:59`) y la prueba de GEN-1 (`:52`, y además `Object.hasOwn` en `bancoImitado.js:1215` devuelve `false`). **Sin `:1219` cae la de GEN-1:** `{via:'lobby'}` daría `true`. Coincide con la tabla de mutaciones del informe §A.9. Las mutaciones SQL de §A.4 no las pude repetir (la sonda era efímera); los umbrales traducidos caen al revertir. |
| 7 | Residuos | VERDE | Ningún `console.log` ni `debugger` en los archivos del tramo A. `dist/` fuera del diff. No hay sondas en el repo. 0 commits y ningún push. |
| 8 | Mapa archivo → commit | NO APLICA | Es el STOP-A, sin commits. |
| 9 | Informe de la tanda | ÁMBAR | **Las cifras cuadran.** Guiones 37 · 32×2 · 20/20 (él dice 3,8 s; yo medí 3,6 s). Vitest 3.655/141 = mi 3.673 − las 18 de `miaAnim.test.js`, y lo reproduje excluyéndolo. Eslint 0 sin `Mia.jsx`. El tiempo del tramo A (21 min) está corregido. **Lo que quedó viejo:** §A.7 paso 4 todavía dice «el pie no lo he tocado (ver Q-A2)», y §A.9 dice lo contrario. La tabla §0 describe `bancoImitado.js` solo como `LIMITES_SQL` y no lista `llegadaMedir.test.js` ni `anuncioIAMedir.test.js`. §A.9 da «22:02 → 22:08», pero el archivo se guardó a las 22:05:31, así que la hora de cierre no la puedo verificar. No dice que en el árbol hay otro frente (ANI-1) que hoy deja eslint en 8 y puede tumbar `testMia`. |

### Lo que pediste

| # | Pregunta | Veredicto | Evidencia |
|---|---|---|---|
| (1) | ROJO cerrado | VERDE | Ver los puntos 5 y 6. |
| (2) | El pie nombra los siete; la copia es idéntica | VERDE | **El pie:** `gen1_invitacion.sql:850-856` nombra TUT-1 A/B, POST-1, LLE-1, RNK-2, CFG-1e, TIE-1a y TIE-1b, con sus archivos. Avisa de que TUT-1, POST-1 y LLE-1 dan FALLA con la versión guardada, y dice que ANU-1 y ASI-1 se corren tal cual. «CORRIDA REAL · pendiente» está en `:862`. **La copia:** `:867-1353`, quitando el `-- `, la comparé con `diff` contra `supabase/pruebas/gen1_verificacion.sql` desde `begin;` (`:27`) y es idéntica. Solo sobra la línea final «── FIN DEL GUION ──». |
| (3) | El informe cuadra | ÁMBAR | Ver el punto 9: los números cuadran; las erratas son de redacción. |
| (4) | Lo que ya estaba en VERDE | VERDE | **Protegidos:** ver el punto 2. **Nada en `supabase/functions/`.** **El cliente no acredita:** las 4 RPC no mueven dinero, las internas están revocadas (`:800-809`) y las 4 RPC del cliente solo tienen `authenticated` (`:812-819`). **Idempotencia por huella y RLS (`:781-797`):** sin cambios desde la primera pasada; B4, B8, B11, B13, B14, D1 y D4 en PASA. **Recableos traducidos:** ver el punto 5. Nada en `dist/`, ningún commit ni push. |

**Veredicto global: ROJO.** El único ROJO es el punto 1, por archivos de otro frente (ANI-1), no del tramo A. El tramo A en sí sale VERDE en todos los puntos que aplican, con un ÁMBAR de redacción en el informe.

- **Lo mínimo para resolver el ROJO del punto 1:** que Victor confirme por escrito que ANI-1 es un frente aparte, con su propia ficha, y que `Mia.jsx`, `miaAnim.js`(+test), `public/mia/` y `laminas/mia/` quedan fuera de GEN-1 y de su mapa de commits. Si no lo confirma, hay que parar ANI-1 hasta cerrar GEN-1. En los dos casos, repetir eslint y vitest con ANI-1 quieto antes del STOP-T.
- **Lo mínimo para el ÁMBAR del punto 9:**
  - quitar en §A.7 la frase «el pie no lo he tocado»;
  - poner al día la fila de `bancoImitado.js` en §0 y añadir las dos pruebas de espejo;
  - anotar en el informe que en el árbol hay otro frente (ANI-1).

*(Tras esta pasada se corrigió el ÁMBAR de redacción del punto 9: §A.7, la tabla de §0 y la nueva §A.10. El ROJO del punto 1 no se toca: espera la confirmación de Victor.)*

---

## Revisión fresca: GEN-1 · Tanda 1b+1c · STOP-C

Base `87f933a` = HEAD, 0 commits encima. `git status --short -uall`: 70 entradas, es decir 69 de GEN-1 más el informe de ANI-1. No he editado nada.

**Corridas mías:**
- `npx eslint .`: 0.
- `npx vitest run`: 3.708/3.708 en 142 archivos.
- `npm run guiones`: VERDE · 37 migraciones · 32 guiones × 2 pasadas · `med_consultas` 20/20 · 3,5 s · código 0.
- No corrí el arnés del navegador ni el build. Las varas de navegador y `1.8b` son cifras del informe que no he reproducido.

| # | Punto | Veredicto | Evidencia |
|---|-------|-----------|-----------|
| 1 | Alcance | VERDE | Los 69 archivos salen de la ficha (§2, §3, §4), de la lámina o de las desviaciones aceptadas. `diagPUE.mjs`, `cfg1e`, `tie1a` y `tie1b` están cubiertos por el cambio a la regla 5 y por §A.5. El informe de ANI-1 queda fuera, confirmado por Victor. |
| 2 | Protegidos | VERDE | Ninguno de los 11 archivos de `protegidos.json` está en el diff. `protegidos-abiertos.json` tiene `"archivos": []`. En `supabase/functions/` solo cambia `mia/corpus.md`. |
| 3 | CSS aditivo | VERDE | Ningún `!important` en `entrada.css` ni en `invitar.css`, y no tocan el óvalo. Ganan por especificidad: `.portada-lienzo .entrada-cuerpo.con-google` (0,3,0) sobre `portada.css:647` (0,2,0); `.lobby .lob-hoja.gen-hoja` (0,3,0) y su `.is-on` (0,4,0) sobre `hojaMarco.css:60` y `:88`; `.gen-ranura` (0,3,0) sobre `noche.css:12`. |
| 4 | Dos caminos de render | NO APLICA | No toca la mesa, ni `OpponentPanel` ni `.ai-zone`. `App.jsx` cambia en La llegada, los avisos y el intento de unión. |
| 5 | Metros recableados | VERDE | `lle.vieja` se traduce y nace `lle.invitado` (`lle.mjs`). La exención de `diagPUE` pasa a exigencia (`diagPUE.mjs:238` y `:282`), con el mismo piso. Guiones: 16→18 y 8→10. Las pruebas de espejo leen el cuerpo vigente de `registrar_evento`, con guarda si otra migración lo redefine. Nada resellado ni rebajado. |
| 6 | Verdes de verdad | VERDE (por lectura de las aserciones, muestreo) | Detalle en (3). No ejecuté mutaciones ni los controles rojos del navegador. |
| 7 | Residuos | VERDE | Ningún `console.log` ni `debugger` en `src/`; los tres de `gen.mjs:524-526` son su veredicto. `dist/` y las capturas están ignorados. `?gen=` se queda, por la ficha. Quedan dos comentarios viejos: `BarraSuperior.jsx:228` («solo con `?gen=`; sin él la barra es la de siempre») ya es falso, y `trozos.js:54` habla de la lámina. |
| 8 | Mapa archivo → commit | VERDE (aislamiento: NO PUDE VERIFICAR) | 69 archivos, cada uno en un solo commit (19+15+13+7+4+11). El orden s·n·p·a·m·d es el de la ficha §4; pone pantallas antes que arnés, al revés que `CLAUDE.md`. Entre `p` y `a`, `lle` y `diagPUE contraste` medirían con el metro viejo; build y vitest no dependen de eso. El ensayo de §C.3 no lo repetí, pero sus incrementos de pruebas en `n` (+16) y `p` (+23) coinciden con mi conteo. Ningún informe contiene su propio SHA. |
| 9 | Informe de la tanda | **ROJO** | Las cifras que pude repetir coinciden. Pero **el toast de Google no tiene ninguna prueba automática y el informe no lo dice**. §B.1 afirma «toast 4 s y después el foco al correo»; en `scripts/` y en los `*.test.js` no hay nada que toque `google-pronto`, `puerta-toast` ni `entrarConGoogle`, y T1–T10 tampoco lo prueban. `diagPUE contraste` solo mide el texto del botón. Que `gen.google` queda para la 1a solo está dicho en `gen.mjs:46`. Además falta el tiempo del tramo C (ficha §6), y `node_modules` sale con 156 carpetas en §B.6 y 153 en §C.3, sin explicación (hoy cuento 153). |

### Lo que pediste

| # | Pregunta | Veredicto | Evidencia |
|---|---|---|---|
| (1) | Los 69, en un solo commit; motivos de los movimientos | VERDE | Crucé el mapa con `git status`: ni duplicados ni ausentes. **Los motivos se sostienen:** `trozos.js` importa `../components/Invitar`; `invitarApi.test.js:132` lee `Invitar.jsx` y `App.jsx`; `llegada.test.js` lee `App.jsx`; `genDev.js` lo importan `billeteraFalsa`, `llegadaDev` y `salasFixtures`; `testFuncionMia` lee la copia v1.12; `bancoImitado.js` es el espejo de la migración. **Nota:** el borrado de `AJILEI_ASI-1_Corpus_v1.11.md`, que sigue versionado, no está en ningún commit del mapa. |
| (2) | El cliente nunca acredita; nada llama a Google | VERDE | **Dinero:** de las cuatro RPC de la invitación, las dos que escriben solo crean el código o marcan `visto`. Los pagos viven en `cobrar_invitacion_alta` y `cobrar_invitador_si_toca`, que llaman los disparadores. En `src/`, fuera de `src/dev/` y las pruebas, nadie nombra los tipos del premio. **Google:** `useAuth.js:461` devuelve `pronto` antes de `signInWithOAuth`. En el `dist` de las 10:19 la función quedó en `async()=>({ok:!1,pronto:!0})`; el nombre del método solo queda dentro de la librería de Supabase. |
| (3) | ¿Caerían al revertir? ¿Umbrales o referencias? | VERDE (por lectura) | **origen:** sin reescribir lo vigente, `datos.inv` falta. **llegada:** con la regla vieja, «sin bono · 2.500» saldría y 3.500 no. **invitarApi:** cae sin el tipo `premio_invitador`, sin la agrupación o sin las vías. **orquesta:** lista exacta del perfil `commit`. **testFuncionMia:** exige los rótulos de `textos.gen.es` y la copia v1.12. **gen.compartir:** exige exactamente `wa` y `copiar`. **diagPUE:** rojo si `.puerta-google-txt` deja de verse. **Matiz:** la celda «sin bono, saldo 3.500» de `gen.llegada` también pasaría con la regla vieja; quien caza esa reversión es `lle.vieja` con 2.500. `sin-premio` y `por-saldo` cambian la respuesta del banco, no el producto: prueban que el metro ve La llegada. Ningún umbral bajó y nada se reselló. |
| (4) | El añadido de D-B5 | VERDE | **Código:** `Invitar.jsx`, `copiar()` mide solo si `copiarTexto` devolvió éxito. **Prueba:** `gen.mjs:325-328` (se mide) y `:332-343` (una copia fallida, no). **Documentos:** Generador §7 y la fila `diagDSK gen` de Invariantes §6 dicen lo mismo. Una omisión: si `wa.me` no se puede abrir, «Invitar por WhatsApp» también registra `copiar`, y Generador §7 no lo nombra. |
| (5) | Corpus: copia idéntica y fiel al código | Copia: VERDE · Fidelidad: **ROJO (menor)** | **Copia:** idéntica al byte desde «# PARTE A»; delante la copia lleva su cabecera de revisión, como dicta Mia v1.3 §9. **Fidelidad:** cifras, rótulos, tope 20, huella y guiada coinciden. **Falla un caso:** una cuenta antigua que entró invitada y abre el enlace de otro **no ve ningún aviso**. `claveAviso` devuelve `null` siempre que `mi_llegada().invitacion > 0`, y esa línea del libro es permanente. Lo comprobé ejecutando la función. Generador §2 promete a toda cuenta que ya existía «Esta cuenta ya cobró su bienvenida…», y el corpus B.14 lo da como el aviso de quien ya cobró. T8 no lo vio porque usó `test1976`. No afecta al dinero. |
| (6) | Cifras coherentes entre sí | VERDE, con dos salvedades | 3.655 → 3.708, los seis pasos de §C.3 (3.707 + 1 = 3.708), las 15 celdas de `gen`, 198/195 y 187,4 + 0,5 = 187,9 cuadran. El desglose de §B.9 suma 187,8 por redondeo. **Salvedades:** `node_modules` 156 frente a 153; y MED · 14 da 1 invitación enviada aunque T1 copió y T2 abrió la hoja. Solo cuadra si en T2 se cerró sin elegir, así que esa fila no prueba en producción el evento `copiar`. |

**Veredicto global: ROJO.** Dos rojos; ninguno afecta al dinero, a los protegidos ni al mapa de commits.

**Lo mínimo para resolverlos:**
- **Punto 9:** escribir en el informe que el toast de Google y su foco no tienen prueba automática ni estuvieron en T1–T10 (o que Victor lo toque una vez y se anote), añadir el tiempo del tramo C y aclarar 156 / 153.
- **Pregunta (5):** que Victor elija. O se corrige la frase de Generador §2 para decir que a quien ya cobró una invitación no le sale aviso, o se cambia `claveAviso` con su prueba. También vale aceptarlo por escrito como desviación.

---

## Revisión fresca (segunda pasada): GEN-1 · Tanda 1b+1c · STOP-C

Base `87f933a` = HEAD, con 0 commits encima y nada en el índice. `git status --short -uall`: 70 entradas, 69 de GEN-1 más el informe de ANI-1. No he editado nada.

**Corridas mías (19-dic, desde las 10:58):**
- `npx eslint .`: 0.
- `npx vitest run`: 3.711/3.711 en 142 archivos.
- `npm run guiones`: VERDE · 37 migraciones · 32 guiones × 2 pasadas · `med_consultas` 20/20 · 4,2 s · código 0.
- `claveAviso` ejecutada con diez casos.
- No corrí el arnés del navegador ni el build. `gen` VERDE, sus cinco controles y `1.8b` son cifras del informe que no he reproducido.

| # | Punto | Veredicto | Evidencia |
|---|-------|-----------|-----------|
| 1 | Alcance | VERDE | Los 69 archivos salen de la ficha, de la lámina o de lo aceptado por escrito. Lo nuevo desde la primera pasada toca solo archivos que ya estaban en el mapa. La limpieza de `?inv=` se juzga en (2). |
| 2 | Protegidos | VERDE | Ninguno de los 11 archivos de `protegidos.json` está en el diff. `protegidos-abiertos.json` tiene `"archivos": []`. Nada cambia en `.claude/`. |
| 3 | CSS aditivo | VERDE | Ningún `!important` en `entrada.css` ni en `invitar.css`, y no tocan el óvalo. Las reservas de alto ganan por especificidad (`.portada-lienzo .entrada-cuerpo.con-google`). |
| 4 | Dos caminos de render | NO APLICA | No toca la mesa, ni `OpponentPanel` ni `.ai-zone`. |
| 5 | Metros recableados | VERDE | Ninguna referencia resellada ni umbral bajado. `gen` suma la puerta `google` y la exige en `PUERTAS` (`gen.mjs:77`). La espera de `abrirHoja` se juzga en (3). |
| 6 | Verdes de verdad | VERDE (por lectura, sin mutaciones) | `invitarApi.test.js:48` cae con la regla vieja y `:51` cae con la línea propuesta en §C.5. La prueba nueva de `origen.test.js` exige la llamada exacta a `replaceState`. Falta cubrir el caso de (2): `gen.llegada` solo recorre el lobby. |
| 7 | Residuos | VERDE | Ningún `console.log` ni `debugger` en el código del cliente revisado. Los `console.log` de `gen.mjs:608-610` son su veredicto. Nada de `dist/`, capturas ni `.env.local` en el diff. |
| 8 | Mapa archivo → commit | VERDE (aislamiento: NO PUDE VERIFICAR) | 69 archivos, cada uno en un solo commit (19+15+13+7+4+11). El orden es el de la ficha §4. Ningún informe contiene su propio SHA. El ensayo de §C.3 es anterior a estas correcciones y el informe no dice que se haya repetido. |
| 9 | Informe de la tanda | VERDE, con dos salvedades | Lo que faltaba está escrito: la prueba de Google, el tiempo del tramo C y la aclaración 156/153. **Salvedades:** §C.7 da «≈ 10:35 → 11:05», pero el archivo se guardó a las 10:58:12, así que esa hora de cierre es una previsión. Y §C.3 no avisa de que sus cifras son de antes de las tres pruebas nuevas. |

### Lo que pediste

| # | Pregunta | Veredicto | Evidencia |
|---|---|---|---|
| (1) | ¿Cerrados los dos ROJOS? | **Google: VERDE.** **Aviso: cerrado el caso que señalé, pero abre otro (ver 2)** | `gen.google` existe (`gen.mjs:548-590`). La cuenta antigua que entró invitada ya recibe `inv.aviso.cobrada`: ejecutado, y con celda en `gen.mjs:533`. |
| (2) | `claveAviso` y `?inv=` fuera de la barra | **ROJO (menor)** en el aviso · VERDE en la barra | Detalle abajo. |
| (3) | ¿`gen.google` mide? ¿Qué deja pasar `abrirHoja`? | VERDE (por lectura) | **Google:** cae si falta el toast o cambia su texto, si se mueve la tarjeta, si el foco no llega al correo, o si hay una petición fuera, una ventana o un cambio de dirección. **Límites:** «el foco no va antes» se mira una sola vez, unos 400 ms después de salir el toast, y los 4 s no se miden. **`abrirHoja`:** lo único que antes caía y ahora pasa es una llamada que tarda hasta 10 s en verse. Si no aparece, sigue en rojo (`:295`). El informe lo declara. |
| (4) | ¿69 en un solo commit? ¿Las pruebas, en su paso? | VERDE (por lectura) | `origen.test.js` en `n`: usa `origen.js` (n) e `insertarPerfil`, que ya existe en `87f933a`. `invitarApi.test.js` en `p`: lee `Invitar.jsx` y `App.jsx`, que van ahí, y `bancoImitado.js`, que va en `s`. Con las nuevas tocarían `n` 3.678, `p` 3.703 y `d` 3.710, más 1 saltada = 3.711. |
| (5) | ¿Código, Generador, Invariantes y corpus dicen lo mismo? | **ROJO (menor)**, en una línea del Generador | Invariantes y corpus B.14 coinciden con el código, y la copia del corpus es idéntica desde «# PARTE A». `AJILEI_Generador_v1.0.md:20` dice que el aviso «no sale en la visita en que nace la cuenta». Falla en el caso de (2) y cuando un correo que ya cobró vuelve a registrarse: ahí sí sale, y la prueba `invitarApi.test.js:59` lo exige. También dice «a los dos les sumó», y a una cuenta nueva con un código inexistente no le sumó. |
| (6) | ¿Cifras coherentes? | VERDE | 3.708 + 3 = 3.711, cinco controles y `1.8b` en 187,9. Las «15 celdas» de §B.2 son las de entonces; hoy cuento 18. Invariantes da 25 s para `gen` y el informe, 28 s. |

**Detalle de (2) · la regla.** En los casos que nombras, `claveAviso` acierta:

| Caso | Resultado |
|---|---|
| Nueva pagada | calla |
| Nueva sin premio | calla |
| Antigua | «ya cobró» |
| Antigua que entró invitada | «ya cobró» |
| Con premio y sin bono | calla |
| Enlace propio | «es el tuyo» |

**Lo que falla es el dato que recibe.** `cuentaNueva` es `llegada.hubo` (`App.jsx:1487`), y `App.jsx:521` lo apaga en cuanto La llegada se cierra fuera del lobby. La secuencia, por lectura del código:
1. Alguien abrió hace tiempo un enlace de mesa `?sala=` y no se registró. El código sigue en `localStorage` (`salaPendiente.js`).
2. Abre el `?inv=` de un amigo y se registra. `App.jsx:285` lo lleva a las salas, no al lobby, y La llegada le suma los 3.500 allí.
3. La cierra y `hubo` pasa a falso. Cuando llega al lobby por primera vez, el `?inv=` sigue sin gastar.
4. Lee «Esta cuenta ya cobró su bienvenida: la invitación no suma», en la misma visita en que cobró los 1.000.

- **Es nuevo.** La regla anterior callaba siempre que hubiera premio en el libro. Es el mismo engaño que §C.6 quería evitar al recargar.
- **También** puede salir si el jugador deja el lobby antes de que cargue el trozo `gen`.
- **Otro caso, que no parece nuevo:** si `mi_llegada` no contesta, una cuenta recién creada también recibe «ya cobró» (ejecutado con `llegada: null`).
- **No afecta al dinero.** No lo he reproducido en el navegador.

**Detalle de (2) · la barra.** Quitar `?inv=` es correcto y necesario. Sin ello, el recién invitado que recarga leería que no suma, porque la marca de La llegada ya se borró. Se hace después de decidir el aviso y conserva los `utm_*`, el `hash` y el estado del historial. El ejecutor hizo bien en apartarse de la línea de §C.5, que fallaba en los dos casos que cuenta. Es un cambio de conducta que Victor no nombró: está declarado en §C.6 y conviene que lo acepte por escrito con el «procede».

**Nota menor:** `BarraSuperior.jsx:98` todavía llama «V2 b» al acceso de la cabecera; el comentario que se pidió corregir (`:228`) sí está al día.

**Veredicto global: ROJO.** Dos rojos menores con la misma raíz. Los nueve puntos no tienen ningún ROJO, y ninguno de los dos toca el dinero, los protegidos ni el mapa.

**Lo mínimo para resolverlos:**
- **(2):** que «la cuenta nació en esta visita» no se apague al salir del lobby, que una cuenta nueva calle si `mi_llegada` no contesta, y una prueba del camino por las salas.
- **(5):** corregir `AJILEI_Generador_v1.0.md:20` para nombrar la excepción del correo que ya cobró, y quitar «a los dos les sumó».
- **La otra salida:** que Victor acepte los dos por escrito como desviación. En ese caso el mapa puede commitearse tal cual.

---

## Revisión fresca (tercera pasada): GEN-1 · Tanda 1b+1c · STOP-C

Base `87f933a` = HEAD, con 0 commits encima y nada en el índice. `git status --short -uall`: 70 entradas, 69 de GEN-1 más el informe de ANI-1. No he editado nada.

**Corridas mías (19-dic, 11:20):**
- `npx eslint .`: 0.
- `npx vitest run`: 3.713/3.713 en 142 archivos.
- `npm run guiones`: VERDE · 37 migraciones · 32 guiones × 2 pasadas · `med_consultas` 20/20 · 3,5 s · código 0.
- Crucé el mapa de §C.2 con `git status` por guion.
- No corrí el arnés del navegador ni el build. `gen`, `lle`, `lob`, `1.8b`, los rojos previos al arreglo y el ensayo del mapa son cifras del informe que no he reproducido.
- Por las fechas de archivo: el `dist` (11:16:40) es posterior al último cambio de código, y las capturas de `gen` (11:17) son posteriores al `dist`.

| # | Punto | Veredicto | Evidencia |
|---|-------|-----------|-----------|
| 1 | Alcance | VERDE | Los 69 archivos salen de la ficha, de la lámina o de lo aceptado por escrito. Lo cambiado desde la segunda pasada toca solo archivos que ya estaban en el mapa. Quitar `?inv=` de la barra ya está aceptado por Victor. |
| 2 | Protegidos | VERDE | Ninguno de los 11 archivos de `protegidos.json` está en el diff. `protegidos-abiertos.json` tiene `"archivos": []`. Nada cambia en `.claude/`; en `supabase/functions/`, solo `mia/corpus.md`. |
| 3 | CSS aditivo | VERDE | Ningún `!important` añadido en el diff ni en `invitar.css`. No toca el óvalo. El CSS no consta entre lo cambiado desde la segunda pasada. |
| 4 | Dos caminos de render | NO APLICA | No toca la mesa, ni `OpponentPanel` ni `.ai-zone`. |
| 5 | Metros recableados | VERDE | Ninguna referencia resellada ni umbral bajado. La aserción de `invitarApi.test.js` que esperaba «ya cobró» con el libro vacío se cambió porque cambió la regla, con el «procede» de Victor; está declarado en §C.8. |
| 6 | Verdes de verdad | VERDE (por lectura, sin mutaciones) | Detalle en (3). |
| 7 | Residuos | VERDE | Ningún `console.log` ni `debugger` añadido en `src/`; los de `gen.mjs:649-651` son su veredicto. `dist/`, las capturas y `.env.local`, fuera del diff. |
| 8 | Mapa archivo → commit | VERDE (aislamiento: NO PUDE VERIFICAR) | 69 archivos, cada uno en un solo commit (19+15+13+7+4+11). El orden s·n·p·a·m·d es el de la ficha §4. El ensayo está repetido con el árbol definitivo (§C.8); no lo repetí, pero sus cifras cuadran con las mías. El informe de la tanda no contiene su propio SHA; aún no hay commits. |
| 9 | Informe de la tanda | VERDE, con una salvedad | Lo corregido, lo probado y lo aceptado están escritos, con números. **Salvedad:** no nombra el límite que queda en (2). |

### Lo que pediste

| # | Pregunta | Veredicto | Evidencia |
|---|---|---|---|
| (1) | ¿Cerrados los dos rojos de la segunda pasada? | **VERDE, los dos** | **El aviso por las salas:** `App.jsx:525-526` guarda `nacidaAqui` aparte de `hubo`, y `:1492` la pasa al lobby. `claveAviso` calla si `llegada` es null. **Generador §2:** ya nombra la excepción del correo que había cobrado y no dice «a los dos les sumó». `BarraSuperior.jsx:98` dice «V2-a». |
| (2) | ¿`nacidaAqui` es correcto en todos los caminos? | **VERDE en lo aceptado · queda un caso (NOTA)** | Detalle abajo. La tarjeta de la guiada (`App.jsx:1486`) y La llegada siguen usando `hubo` y `fase`, que no han cambiado de regla por esto. |
| (3) | ¿Las celdas y pruebas nuevas caen sin el arreglo? ¿Comprueban que midieron? | VERDE (por lectura) | **Por las salas** (`gen.mjs:466-485`): exige que no haya lobby tras el Bautizo, que La llegada llegue a los botones y que `?inv=` siga en la barra antes de pisar el lobby. Después espera a que salga de la barra: si el aviso no llega a decidirse, la celda cae. **Libro caído** (`:577-586`): exige que `mi_llegada` se haya pedido y que `?inv=` se haya gastado. **Pruebas:** la del libro vacío caería con la regla anterior, que daba «ya cobró» (lo ejecuté en la segunda pasada). La que lee `App.jsx` exige `nacidaAqui` y prohíbe `llegada.hubo`. |
| (4) | ¿Los 69, cada uno en un solo commit? | VERDE | Sin duplicados, ausentes ni sobrantes. `invitarApi.test.js` lee `App.jsx`, y los dos van en `p`. |
| (5) | ¿Código, Generador, Invariantes y corpus dicen lo mismo? | VERDE | Los cinco casos de Generador §2 coinciden con `claveAviso`. La fila de `diagDSK gen` describe las dos celdas nuevas. El corpus B.14 sigue siendo cierto, y su copia es idéntica desde «# PARTE A». |
| (6) | ¿Cifras coherentes? | VERDE | 3.711 + 2 = 3.713. El ensayo termina en 3.712 + 1 saltada = 3.713. Las dos pruebas nuevas caen en `p` (3.703 → 3.705), como toca. `1.8b` 188,0 está declarado como una décima sobre lo aceptado y bajo el freno de 190. |

**Detalle de (2) · los caminos**

| Camino | Resultado |
|---|---|
| Bautizo y lobby | calla |
| Bautizo, salas y después lobby, sin recargar | calla (era el rojo) |
| Salir del lobby antes de que se decida el aviso | calla al volver |
| Cerrar sesión y entrar con otra cuenta que ya existía | «ya cobró»: correcto, `nacidaAqui` se compara con la cuenta actual |
| Cerrar sesión y crear otra cuenta | calla, la marca pasa a la nueva |
| Correo que ya cobró, con cuenta nueva y sin premio | «ya cobró»: correcto, no hay bono |
| Correo que ya cobró el bono, pero sí la invitación | calla |
| Recargar con La llegada a medias | calla: la marca sigue en el aparato |
| Recargar en el lobby, ya decidido | calla: `?inv=` ya no está en la barra |
| **Recargar en las salas, con La llegada cerrada y antes de pisar el lobby** | **«Esta cuenta ya cobró su bienvenida: la invitación no suma», a quien sí le sumó** |

**NOTA principal: el último caso.** Hacen falta cuatro cosas seguidas:
1. Un enlace de mesa guardado en el aparato.
2. Registrarse con el `?inv=` de un amigo y cerrar La llegada en las salas. Ahí se borra la marca.
3. Que la página se recargue antes de ver el lobby, por el jugador o porque el teléfono descarta la pestaña.
4. Entrar al lobby: el `?inv=` sigue en la barra y `nacidaAqui` nace vacía.

- **No lo cuento como ROJO.** Victor aceptó por escrito el alcance exacto («recordar que la cuenta es nueva mientras la página siga abierta»). El Generador dice «en esta visita», que en el código es una carga de la página, así que tampoco miente. No toca el dinero.
- Lo he visto leyendo el código; no está reproducido en el navegador.
- Es de la misma familia que el que §C.6 ya declara (reabrir el mismo enlace desde WhatsApp), pero este no está escrito en el informe. Basta una línea en §C.8; no hace falta tocar código para commitear.

### Otras notas (ninguna es ROJO)

- En `.git/worktrees` quedan también `wt-e` y `wt-f`, del segundo ensayo. El informe solo nombra `wt-c` y `wt-d` en lo que hay que borrar. `git worktree list` da solo `main`.
- `docs/AJILEI_ASI-1_Corpus_v1.11.md` sigue versionado, y su borrado no está en ningún commit del mapa. El informe ya lo deja para Victor.
- Las «15 celdas» y los cuatro controles de §B.2 son los de entonces. Hoy cuento 20 celdas y cinco controles. Invariantes da 25 s para `gen` y §C.8 da 32 s con otros dos modos a la vez.
- Una cuenta con La llegada a medias de otro día también cuenta como «nacida aquí» y no verá «ya cobró» con el enlace de otro. Calla de más, pero no dice nada falso.

**Veredicto global: VERDE.** Ningún ROJO en los nueve puntos ni en las seis preguntas. Los dos rojos menores de la segunda pasada quedan cerrados.
