# AJILEI · TIE-1b · Sub-tanda 1b-0 · El servidor, una sola vez · Informe v1.0

- **Ficha:** `AJILEI_TIE-1b_Fase1b-0_Servidor_v1.0.md` (con §0.3 rellenado por Victor el 2026-12-03).
- **Base:** `main` en `59d8b1d` (NOC-1). Las citas `archivo:líneas` son del árbol del STOP-C0 de esta sub-tanda.
- **Fecha:** 2026-12-03. **Estado:** STOP-C0 (mapa de commits), sin commits todavía.
- **Lo que deja hecho:** todo lo que TIE-1b necesita del servidor. Una migración (`tie1b`), el árbitro v1.8 en la función `partida` y el Contrato v1.8. Después de esto, la 1b-i (reversos), la 1b-ii (avatares) y la 1b-iii (Premium y packs) son solo cliente.

---

## 1 · La migración `20261203150000_tie1b_tienda.sql`

Un solo archivo de 790 líneas, con los bloques A…E en el orden de la ficha, todos aditivos. Lo que crea no tiene efecto hasta que una pantalla lo usa. La única excepción visible para el cliente de hoy es el bloque E, medido contra lo que el cliente escribe de verdad (§2).

| Bloque | Líneas | Qué hace |
|---|---|---|
| **A · Catálogo** | :40-386 | `inventario_tipo_valido`: `tapete`, `reverso` y `avatar` (:42). `precio_articulo` (:54): reversos verde 3.000 · negro 5.000 · azul 7.500 · tricolor 25.000; avatares `f01…f06`, `m01…m06` a 7.500 y `<base>.animado` a 20.000; sigue `immutable` y pura. `articulo_con_tonos` (:99): reverso verde y azul (T de la lámina, §0.3), todo avatar de pago. Dos internas nuevas (:119): `tono_valido` (claro · actual · oscuro para tapete y reverso; t1…t4 para avatar) y `tono_por_defecto` (`t1` / `actual`). `articulo_gratis` (:149): tapete verde, reverso oficial y avatar `inicial` (D-10, §6). El CHECK `inventario_tono_chk`, ahora por tipo, con el mismo nombre (`drop` + `add`). `comprar_articulo` (:186), sobre el cuerpo de `mot1_dinero.sql:174-259`, misma firma: el tono se valida contra los del tipo, y la mejora D-5 (paso 6½). Con el estático, cobra 20.000 − 7.500 = 12.500, con la clave `compra:<uid>:avatar:<base>.animado`. Sin él, cobra 20.000 y crea las dos filas en la misma transacción. `elegir_tono` (:323): una sola piel por base (estático y animado a la vez). `usar_articulo` y `mi_inventario` no cambian |
| **B · Premium** | :389-660 | Tabla `premium` (PK `jugador_id`, cascada desde `auth.users`, `plan` en mes · semestre · anio); RLS de lectura propia y sin política de escritura (:391). `es_premium(uuid)`, `security definer`, solo `service_role` (:415). `mi_premium()`, invoker, `(hasta, ahora)` o cero filas (:435). La corona de terceros (:457): `ranking_top`, `ranking_mio`, `mini_perfil`, `ranking_semana_top` y `ranking_semana_mio` terminan en `premium boolean` (`drop` + `create`, misma firma de entrada y los permisos otra vez) |
| **C · Avatares hechos** | :663-696 | Tabla `avatares_hechos (base, tono, nivel s/a, hecho_en)`, RLS sin políticas y cerrada al cliente. Siembra: 48 estáticos (12 × t1…t4) y los 6 animados de hoy (f01 t1, f03 t2, f06 t4, m02 t2, m05 t3, m06 t3). El «pendiente» se deriva (D-4) con la consulta `supabase/consultas/tie_01_pedidos.sql` (TIE · 01), que lleva comentado el `insert` para marcar uno hecho |
| **D · `pack`** | :698-765 | `movimientos_tipo_chk` con `pack` (16 tipos). `movimientos_semana_idx` rehecho con `pack` en el predicado. `semana_fortunas` con `pack` entre los abonos sueltos (Rankings v1.4 §5). Ninguna RPC escribe `pack`: será PAS-1, con `service_role` y la clave `stripe:<session_id>` |
| **E · `profiles` (R-2)** | :768-790 | `revoke insert` de tabla y `grant insert (id, username, origen, origen_datos)` a `authenticated`; `anon`, nada. `revoke delete, truncate, trigger, references` a `public`, `anon` y `authenticated` |

## 2 · El alta y «Eliminar cuenta» (bloque E)

- **Columnas que escribe el cliente al registrarse:** `id`, `username` y, con medición (MED-1a T2), `origen` y `origen_datos`. No hay disparador ni RPC que cree la fila: es el `insert` del Bautizo, `perfilApi.crear` (`src/lib/perfilApi.js:49`). La medición sale de `origenParaPerfil` (`src/lib/origen.js:55-62`). Si el `insert` con medición da 23514, `useAuth.js:133-134` lo repite sin ella. La política sigue siendo `profiles_insert_propio` (`0001_sup2a_identidad.sql:190-193`).
- **«Eliminar cuenta» (CFG-1 1c)** no es una RPC: el cliente invoca la Edge Function `eliminar_cuenta` (`src/lib/cuentaApi.js:55`). Con la llave de servicio, esta hace `auth.admin.deleteUser(uid)` (`supabase/functions/eliminar_cuenta/index.ts:133`), y `profiles` cae en cascada desde `auth.users`. Ningún camino del cliente, del arnés ni de las funciones hace `delete` sobre `profiles`, así que **`delete` también se revoca**.
- **`update` y `select`** quedan como estaban: `update` en `username, pais, estado` (CFG-1 1b) y `select` en `id, username, pais, estado` (ARN-4 C2, INV-83).

## 3 · Los guiones

| Guion | Dónde corre | Filas | Resultado |
|---|---|---|---|
| `supabase/pruebas/tie1b_verificacion.sql` | SQL Editor de Victor (guardado como «TIE-1b · verificación») y `npm run guiones`. **No escribe nada:** el CHECK se prueba evaluando su expresión de `pg_constraint` sobre valores sueltos | 23 (A1–A19, B1–B4) | **23/23 PASA en la base real** tras `db push --remote` (Victor, 2026-12-03); 23/23 en PGlite |
| `supabase/pruebas/tie1b_datos_verificacion.sql` | Solo `npm run guiones` (PGlite) | 12 (D1–D12) | 12/12: reverso comprar, usar y volver al oficial; los rechazos; avatar sin tono → t1; la piel; la mejora a 12.500; el animado sin estático a 20.000 con dos filas; usar el estático; `ya_comprado` sin cobro; `pack` en la semana y `compra` no; Premium con `hasta` futuro y pasado; el alta por columnas (42501 con `pais`, con `nombre_cambiado_en`, desde `anon` y en `delete`); el CHECK de verdad (23514); volver a `inicial` |

`npm run guiones` en verde: 26 migraciones, 18 guiones × 2 pasadas, `med_consultas` 16/16. TIE · 01 se prueba con filas fabricadas (`scripts/eco/consultasCore.mjs`, `PRUEBAS_CON_DATOS`). La familia TIE entra en `consultasCore` (la cabecera admite el prefijo `TIE`) y en `supabase/consultas/README.md`.

**Seis guiones ya sellados se ajustaron,** porque la migración los ponía en rojo (aceptado por el rector en el STOP-S1):

| Guion | Ajuste |
|---|---|
| `tie1a_verificacion.sql` | A2 con `pack` (16 tipos). El tipo inválido de ejemplo pasa de `reverso` a `marco` (A3, B7, B11) |
| `tut1_verificacion.sql` | A1 con `pack` |
| `cfg1e_verificacion.sql` | A2 con `pack`; A6 (INV-67) de 17 a 20 columnas |
| `rnk1a_verificacion.sql` | A10 (INV-67) de 17 a 20 columnas |
| `cfg1b_verificacion.sql` | A6 (INV-67) de 17 a 20. En B9, el alta con `nombre_cambiado_en` a mano ahora da 42501 y el alta del Bautizo nace nula |
| `rnk2_verificacion.sql` | A3 y A4 con la forma nueva (`premium` al final). Las réplicas de G-3 nombran `pack` |

Las copias de esos seis guardadas en el SQL Editor quedan viejas: si se vuelven a correr, esas filas salen FALLA. Las del repo son las vigentes.

## 4 · El árbitro v1.8 y el Contrato v1.8

- **La lectura, solo al arrancar.** `arrancar` (`supabase/functions/partida/nucleo.js:253`) pasa las sillas por `conCosmeticos` (:174). Este llama a dos dependencias nuevas de `index.ts` (:73 `leerReversos`: `inventario` de tipo `reverso` y en uso, con su tono; :79 `leerPremium`: `es_premium` por silla), las dos con la llave de servicio. `sillasConCosmeticos` (:156) las une, y lo que falta va como oficial, sin tono y `false`. **Una lectura que falla no tumba el arranque:** esa parte va por defecto y queda en el registro. Es el caso de una función nueva sobre una base sin `tie1b`.
- **Congelados.** `compactarAsientos` (`src/arbitro/asientos.js:17`) y `crearPartida` (`src/arbitro/partida.js:881`) guardan `reverso`, `reversoTono` y `premium` en `estado.asientos`; nada los relee. **`sinAnuncio = premium`.** Un Premium que caduca a mitad de partida sigue sin anuncio hasta la siguiente.
- **La vista** (`src/arbitro/vista.js:46`) publica de todos `reverso`, `reversoTono` y `premium`. Una partida de antes, sin los campos (R-4), se ve con `'oficial'`, `null` y `false`. `mano_cerrada` no cambia.
- **`reversoTono`** no estaba en la ficha. Lo exigen los tres tonos del verde y del azul sellados en la lámina, y el rector lo aceptó en el STOP-S2. Va con el vocabulario de la base (`claro`, `actual`, `oscuro`); el cliente traduce `actual` a «medio».
- **El cliente, una línea** (autorizada por el rector en el STOP-S2): `vistaProvisional` (`src/hooks/mesaPvPCore.js:79`) lleva los tres campos con sus valores por defecto, como `noche: false` en NOC-1, porque `mesaPvPCore.test.js` la confronta con la vista del árbitro.
- **Contrato v1.8** (`docs/AJILEI_MOT-1_Contrato_v1.0.md`): cabecera, la entrada del historial «Al día con TIE-1b, sub-tanda 1b-0», la abreviatura `tie1b`, las filas `reverso`/`reversoTono` y `premium` del §4, la regla `sinAnuncio = premium` de §6 «Publicidad» y la fila de §9.
- **Deploy (Victor, 2026-12-03):**
  - La consulta de mesas vivas dio 0 filas.
  - `npx supabase functions deploy partida --use-api` desplegó la **versión 12** de la función, con un arranque de 46–48 ms.
  - Se jugó una mesa de 2 en ajilei.io con el cliente viejo: el S25 (`test1976`) y el Motorola (`ticotest2022`). Jugaron una mano entera, todo en orden.
  - En los Logs de `partida`, todas las llamadas fueron POST 200, entre las 20:27 y las 20:29 UTC.
  - El cliente de hoy no lee los campos nuevos y no se rompe con ellos.
- **La CLI v3.1.0:**
  - `db push` exige `--remote` para apuntar al proyecto enlazado.
  - `functions deploy` no lo necesitó.
  - La CLI no se actualiza hasta cerrar TIE-1b.

## 5 · Pruebas

- **Árbitro** (`src/arbitro/arbitro.test.js`), 7 pruebas nuevas: congelados en `crearPartida` y `sinAnuncio`; la vista de todos; valores raros que caen al defecto; una mano entera sin tocarlos; R-4; el uid y `sinAnuncio` siguen sin salir; la silla Premium fuera de la pausa de la mano 7.
- **Función** (`scripts/testFuncionPartida.test.js`), 6 pruebas nuevas: una lectura al arrancar que llega a la vista de todos; un cambio en la base a mitad de mesa no se ve ni se relee; reconexión; `es_premium` caído; la función sin las lecturas; `sillasConCosmeticos` con filas raras o ajenas.
- **`npm test`:** 3.297 de 3.297 (125 archivos). **eslint** sin errores sobre `src`, `scripts` y `supabase`. `eslint .` da 5 errores en `laminas/tie1b/hojas.jsx` (la lámina 1b-L, sin commitear, que se recoge en la 1b-i); no entra en estos commits.
- **`testInvariantes`:** 115 de 115 con la INV-93.

## 6 · Desviaciones y decisiones

1. **Ids de avatar** `f01…m06` y `<base>.animado`: la ficha decía «por su id de base». El rector los dejó así.
2. **Tonos de tapete y reverso**, `claro/actual/oscuro` como en TIE-1a (el «medio» del cliente es `actual`). Se quedan.
3. **El «repetido» de la ficha** es el motivo `ya_comprado` del código (`repetido` es el del libro, interno). Se queda.
4. **Dos internas nuevas**, `tono_valido` y `tono_por_defecto`, para que la lista de tonos por tipo viva en un sitio.
5. **Una piel en las dos direcciones:** `elegir_tono` sobre el estático o sobre el animado cambia los dos. En la mejora sin tono, el animado hereda el del estático; con tono, el estático pasa a ese tono.
6. **Ajuste S1-1 (D-10, rector):** el avatar gana el gratis `inicial` (el círculo con la inicial), con el molde del tapete verde y del reverso oficial: gratis, sin precio, sin tonos; `usar_articulo` lo pone sin cobrar y `comprar_articulo` da `no_existe`. Guion de Victor A19 (de 22 a 23 filas) y PGlite D12 (de 11 a 12).
7. **Los seis guiones ajustados** (§3), aceptados.
8. **La cuenta de prueba del guion de Victor** es el perfil más antiguo. Con `premium` vacía, ninguna cuenta es Premium.
9. **`reversoTono` en la vista** y la línea de `vistaProvisional` (§4), aceptados en el STOP-S2.
10. **Al editar `mesaPvPCore.js`**, el clasificador de permisos lo denegó primero (por «no toques el cliente»). Quedó parado hasta la autorización del rector, sin buscar otro camino.

## 7 · Lo que queda para las sub-tandas de cliente

- **1b-i:** pintar el reverso de cada asiento en la mesa de personas desde `vista.players[i].reverso` y `reversoTono`, y contra las IAS solo las cartas propias. Borrar el mando de la lámina y el verde viejo.
- **1b-ii:** la vitrina y las compras de avatares sobre `comprar_articulo`, `usar_articulo` y `elegir_tono` (con `inicial`), y los recursos (D-3).
- **1b-iii:** `esPremium` desde `mi_premium()`; la corona desde la columna `premium` de las RPC de ranking y desde `vista.players[i].premium`; los estantes de Premium y packs con el botón en «Pronto».

## 8 · Tiempo real

Según el reloj de la máquina:
- **STOP-S1:** de 13:45 a 13:56. Migración, dos guiones, la consulta y los seis guiones ajustados.
- **Ajuste S1-1:** unos 5 minutos.
- **§2:** de 14:16 a 14:21. Árbitro, función, Contrato y pruebas.
- **§3:** desde las 14:32.

En total, menos de una hora de trabajo de Claude Code dentro del tope de 2 h, sin contar las esperas a Victor (db push, deploy).

## 9 · Mapa de commits (STOP-C0)

Tres atómicos sobre `59d8b1d`. Cada uno se prueba aislado en un worktree (`npm run guiones`, `npm test` y eslint). La lámina 1b-L (`src/components/ReversoSvg.jsx`, `VitrinaReverso.jsx`, `src/config/reversos.js`, `src/lib/reversoMando.js`, `src/styles/vitrinaReverso.css`, `laminas/tie1b/` y los cambios de `GameTable.jsx`, `PlayingCard.jsx` y `Tienda.jsx`) **no entra**: se recoge en la 1b-i.

| Commit | Archivos |
|---|---|
| **(a) `TIE-1b 1b-0-a:`** SQL | `supabase/migrations/20261203150000_tie1b_tienda.sql` · `supabase/pruebas/tie1b_verificacion.sql` · `supabase/pruebas/tie1b_datos_verificacion.sql` · `supabase/consultas/tie_01_pedidos.sql` · `supabase/consultas/README.md` · `scripts/eco/guionesCore.mjs` · `scripts/eco/guionesCore.test.js` · `scripts/eco/consultasCore.mjs` · `scripts/eco/consultasCore.test.js` · los seis guiones ajustados (`tie1a`, `tut1`, `cfg1e`, `rnk1a`, `cfg1b`, `rnk2` `_verificacion.sql`) |
| **(b) `TIE-1b 1b-0-b:`** árbitro y función | `src/arbitro/asientos.js` · `src/arbitro/index.js` · `src/arbitro/partida.js` · `src/arbitro/vista.js` · `src/arbitro/arbitro.test.js` · `supabase/functions/partida/nucleo.js` · `supabase/functions/partida/index.ts` · `scripts/testFuncionPartida.test.js` · `src/hooks/mesaPvPCore.js` · `docs/AJILEI_MOT-1_Contrato_v1.0.md` |
| **(c) `TIE-1b 1b-0-c:`** documentos | `docs/AJILEI_Invariantes_v1.0.md` · `docs/AJILEI_Pasarelas_v1.0.md` · `docs/reportes/AJILEI_TIE-1b_Fase0_Informe_v1.0.md` · `docs/reportes/AJILEI_TIE-1b_Fase1L_Informe_v1.0.md` · `docs/reportes/AJILEI_TIE-1b_Fase1b-0_Informe_v1.0.md` |

La rama `respaldo-tie-1b` en origin apunta a (a). El push es de Victor, con los tres SHA. `respaldo-tie-1b` se borra al cerrar la campaña entera.
