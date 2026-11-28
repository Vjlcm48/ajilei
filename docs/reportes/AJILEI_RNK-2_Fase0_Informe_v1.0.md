# AJILEI · RNK-2 · Fase 0 · Informe · v1.0

**Fecha:** 2026-11-27 · **Ficha:** `AJILEI_RNK-2_Fase0_v1.0.md` · **Parada:** STOP-0.
**Base:** `main` = `origin/main` = `7f8b150` (comprobado: `git log -1` = `7f8b150 PAN-2 1-b…`, `git rev-parse HEAD origin/main` iguales tras `git fetch`, en el remoto solo `refs/heads/main`, `git status` limpio).
**Modo:** solo lectura. Sin ediciones de código, sin build, sin servidor, sin commits. El único archivo nuevo es este informe, que entra con la tanda. ~40 min.
**Normativo:** `docs/AJILEI_Rankings_v1.2.md`.

**En una línea:** H-1, H-3, H-4 y H-5 se confirman (con un matiz cada una). En H-2 se confirma el segundo caso: **la mesa no se asienta con un neto**. La entrada, cada recarga y el cobro van en movimientos distintos. Contar los cobros sumaría el dinero propio que vuelve. La definición que propongo es **la parte positiva del neto de cada mesa cerrada en la semana, más los abonos sueltos** (constancia, video, premio de la guiada; el bono de bienvenida queda para Victor). H-6: una segunda fila de chips cuesta **≈ 51 px en vertical** (algo menos de una fila de 56). En las dos columnas del teléfono acostado cabe en la columna izquierda sin tocar la lista, pero hay que medirlo en la lámina.

---

## A · El libro de puntos y las RPC

### A.1 · Tablas (`supabase/migrations/20261024191731_rnk1a_libro_puntos.sql`)

| Pieza | Dónde | Qué |
|---|---|---|
| `libro_puntos` | `:112-142` | `id bigint identity`, `jugador_id uuid → profiles on delete cascade`, `creado_en timestamptz default now()`, `origen text` (`check in ('ias','humanos')`), `nivel` (solo con `ias`), `sentados smallint 2–5`, `puntos_base smallint` (el `check :136-140` escribe la tabla §2.2: reto 1/2/3 o `sentados + 3`), `ajilei 0/51/52`, `extra` (`check :133` = 0/1/2), `mesa_id uuid` **sin FK**, `mano integer ≥ 1`; `unique (origen, mesa_id, mano)` `:125` |
| índice del libro | `:144-145` | `libro_puntos_jugador_creado_idx (jugador_id, creado_en)`. **No hay índice por `creado_en` solo**: sirve para «las líneas de un jugador en una ventana», no para «todas las líneas de la semana» |
| inmutable | `:155-177` | `before update or delete` + `before truncate`; solo pasa la cascada (`pg_trigger_depth() >= 2`) |
| `puntos_totales` | `:185-193` | `jugador_id` PK, `puntos bigint`, `manos`, `ajileis`, **`actualizado_en`** = «cuándo llegó a la cifra actual» (comentario `:202-203`) |
| índice del total | `:197-198` | `puntos_totales_ranking_idx (puntos desc, actualizado_en asc, jugador_id)` |
| el disparador | `:250-274` | `libro_puntos_suma_total` (after insert, `security definer`): `insert … on conflict do update`, y `actualizado_en = clock_timestamp()` (`:260`, `:265`), **no `now()`**, para que dos líneas de una misma transacción no lleguen «a la vez» (`:246-249`) |
| índice de Fortunas | `:281-282` | `billeteras_ranking_idx (saldo desc, actualizada_en asc, jugador_id)`; el desempate es `billeteras.actualizada_en`, que `aplicar_movimiento` pone a cada cambio de saldo (`:278-280`) |
| RLS y permisos | `:699-727` | las dos tablas con RLS, sin políticas y sin privilegios para `anon`/`authenticated`; las internas (`ranking_franja`, `puesto_*`) sin `execute` para nadie; las tres lecturas, solo `authenticated` |

### A.2 · Puesto, franja y lo que expone cada RPC

- **Puesto único** (`puesto_maestros :477-506`, `puesto_fortunas :508-537`): `1 + count(*)` de los que van delante con el orden cifra desc → `actualizado_en`/`actualizada_en` asc → `lower(username)`. El `>= v_cifra` de delante es para acotar la lectura con el índice (`:475-476`).
- **Franja** (`ranking_franja :87-94`): `((puesto·20 + total − 1) / total) · 5` en enteros. `total` = filas de `puntos_totales` o de `billeteras` (`ranking_mio :634`, `:642`).
- **`ranking_top(p_ranking text)`**: vigente la de `20261030013000_cfg1b_perfil.sql:225-270` (`drop` + `create` en `:222-223`, permisos otra vez en `:319-324`). Devuelve `(puesto integer, username text, cifra bigint, es_tu boolean, pais text, estado text)`. El corte en 100: lee la cifra de la fila 100 (`offset 99`) y luego solo las filas con esa cifra o más, con `row_number()` y `limit 100`.
- **`ranking_mio(p_ranking text)`**: `rnk1a:611-651`, sin cambios después. Devuelve `(puesto, total, franja, cifra)`. En Maestros sin fila → **cero filas** (el cliente pinta «Gana tu primera mano para entrar»).
- **`mini_perfil(p_username text)`**: vigente `cfg1b:272-307`. Devuelve `(username, puesto_maestros, puntos, puesto_fortunas, saldo, pais, estado)`; puestos por `puesto_*`, el mismo orden que `ranking_mio`.

### A.3 · Migraciones posteriores que tocan esto

| Migración | Qué cambia |
|---|---|
| `20261030013000_cfg1b_perfil.sql:219-324` | `ranking_top` y `mini_perfil` con `pais`, `estado`: **`drop` + `create`** porque cambia lo que devuelven (precedente de H-5) |
| `20261104170000_mot1_dinero.sql:1086-1140` | `ajustes_economia.puntos_humanos boolean default false`, `interruptor_cambios` (el rastro), `puntos_humanos_encendidos()`, `interruptor_puntos_humanos(p_encendido)` (solo SQL Editor) |
| `20261104170000_mot1_dinero.sql:1145-1165` | **`anotar_puntos_humanos(p_sala, p_uid, p_mano, p_sentados, p_ajilei)`**: `insert into libro_puntos (…, origen 'humanos', nivel null, sentados, puntos_base = sentados + 3, ajilei, extra = extra_ajilei(ajilei), mesa_id = p_sala, mano) on conflict (origen, mesa_id, mano) do nothing`. Si un `check` lo rechaza, `raise warning` y la jugada sigue |
| `20261114120000_mespvp_sub8_…sql:151-…` y vigente `20261116120000_med1a_eventos.sql:228-415` | `aplicar_efectos`, rama `mano_cerrada` (`med1a:267-276`): **si `puntos_humanos_encendidos()`**, busca el `uid` del asiento `ganador` y llama a `anotar_puntos_humanos` con `mano`, `sentados` y `ajilei` del efecto. El árbitro (`src/arbitro/partida.js`) emite `mano_cerrada { mano, ganador, sentados, ajilei }`; la línea la escribe la base al guardar la jugada |
| `20261121150000_tut1_guiada.sql:615` | solo una llamada de prueba a `informar_pila` en el guion |

`libro_puntos.creado_en` es `now()` (hora de la transacción), no `clock_timestamp()`: dos líneas de una misma jugada llevarían la misma hora (afecta a H-3).

### A.4 · Cliente

| Quién | Dónde | Qué |
|---|---|---|
| `crearRankingApi` | `src/lib/rankingApi.js:86-140` | `top(r)` → `rpc('ranking_top', { p_ranking })` (`:120-125`); `mio(r)` → `ranking_mio` (`:127-129`); `perfil(u)` → `mini_perfil` (`:135-138`). Nunca rechaza: `{ ok:false, motivo:'sinred' }` con tope `TOPE_ESPERA_MS` (`:95-116`). `RANKINGS = ['maestros','fortunas']` (`:26`); otro nombre no sale a la red (`:91`) |
| traducción | `rankingApi.js:45-84` | `traducirFilaTop` copia solo `puesto, username, cifra, es_tu, pais, estado` (un campo de más se descarta: INV-67); `traducirMio` → `{ puesto, total, franja, cifra }` o `null` si `puesto` no es entero («hay fila» por contenido, SAL-B1 A2) |
| forma esperada | `Rankings.jsx:142-143` | `{ clave, ranking, top: { ok, filas }, mio: { ok, mio } }` |
| banco imitado | `src/dev/bancoImitado.js:457-…` | `rankingTop`, `rankingMio`, `filasRanking` con el mismo orden; `sembradosRanking` (`src/dev/`). Contrato único (ECO-1c): **la tanda tiene que imitar también la ventana** |
| victoria | `GameTable.jsx:2624-2626` | `MiniPerfil` con `apiRanking` (la misma de `App.jsx:386`) |

---

## B · Los movimientos de la billetera

### B.1 · La tabla (`20261007144943_eco1a_libro.sql:162-190`)

`movimientos (id bigint identity, jugador_id → profiles cascade, tipo text, monto bigint con signo (≠ 0), saldo_tras bigint ≥ 0, ref_tipo text, ref_id text, clave_idem text unique, motivo text, creado_en timestamptz default now())`.

- **`tipo` es un `check` cerrado, no un `enum`** (`:151-161`, la decisión de ECO-1a). Ampliarlo = `drop constraint` + `add constraint` en la migración que estrena el tipo (lo hicieron `cfg1e_mano_actual:48-55`, `mespvp_v13_recarga:28-35` y `tut1_guiada:48-56`). **Packs, premio de invitación o cualquier tipo nuevo exige migración**, pero es barata.
- Lista vigente (`tut1_guiada.sql:49-56`): `bono_bienvenida, constancia, video, entrada_ia, recarga_ia, salida_ia, abandono_ia, compra, ajuste_admin, garantia_pvp, liberacion_pvp, resultado_pvp, recarga_pvp, consulta, premio_guiada`.
- Índices: `movimientos_jugador_creado_idx (jugador_id, creado_en)` (`eco1a:189`) y `movimientos_mesa_pvp_idx (ref_id) where ref_tipo = 'sala'` (`mot1_dinero:265-267`). **Ninguno por `creado_en` solo**, y ninguno por `ref_id` de las mesas contra las IAS.

### B.2 · Quién escribe cada tipo, con qué signo

Todo pasa por `aplicar_movimiento` (`eco1a:420`). La Edge Function `partida` no mueve dinero directamente: lo hace `aplicar_efectos` (RPC). `src/` no escribe ningún movimiento.

| Tipo | Signo | Quién | `ref_tipo` / `ref_id` | De qué va |
|---|---|---|---|---|
| `bono_bienvenida` | + 2.500 (`bono_bienvenida_hc()`, `eco1a:267`) | `abrir_billetera` (`eco1a:567`, llamada `:608-610`) | `perfil` / uid | una vez por huella de correo |
| `constancia` | + | `marcar_ingreso` (`eco1d:168`, `:210-213`) | `constancia` / día | bono de constancia del día de Chicago |
| `video` | + 500 | `cobrar_boleto` (`eco1g:424`, `:480-482`) | `boleto_video` / boleto | video de recompensa |
| `premio_guiada` | + (`premio_guiada_hc(tramo)`) | `cobrar_guiada` (`tut1_guiada:257`, `:311-312`) | `premios_guiada` / huella | premio de la guiada, una vez por persona |
| `entrada_ia` | − | `sentarse_ia` (vigente `mot1_dinero:967-969`) | `mesa_ia` / mesa | entrada a la mesa contra las IAS |
| `recarga_ia` | − | `recargar_ia` (`eco1d:536`, `:594-595`) | `mesa_ia` / mesa | **cada** recarga, un movimiento |
| `salida_ia` | + (`least(fichas, techo_cobro)`) | `salir_ia` (`eco1d:622`, `:665-669`) | `mesa_ia` / mesa | el cobro de la pila al salir; con pila 0 no hay movimiento (`monto <> 0`) |
| `abandono_ia` | + | `cerrar_partida_abierta` (`mot1_dinero:813`, `:855-857`) | `mesa_ia` / mesa | cobro de la pila informada al cerrarla otra cosa (reemplazo C4, barrido) |
| `consulta` | − | `consultar_mano` (vigente `mespvp_sub8:41-…`) | `mesa_ia` o `sala` / mesa | «Mano actual» de pago. **Ojo: comparte `ref_tipo` con la mesa** |
| `compra` | − | `comprar` de la Tienda (`tie1a:201-204`, `mot1_dinero:232`) | `inventario` | gastar HC en un tapete. **No son los packs** |
| `ajuste_admin` | ± | `ajuste_admin` (`eco1a:753-756`) | `admin` | a mano, con `motivo` obligatorio |
| `garantia_pvp` | − | `cobrar_entrada` (`mot1_dinero:397`, `:420-423`) | `sala` / sala | la entrada al sentarse en la sala |
| `recarga_pvp` | − | `aplicar_efectos`, efecto `recarga` (`med1a:304-327`) | `sala` / sala | cada recarga entre personas |
| `liberacion_pvp` | + | `aplicar_efectos`, efecto `salida` (`med1a:278-302`, clave `…:salida`); `cerrar_partida_muerta` (`mot1_dinero:1499-1502`, misma clave); la devolución de la sala de espera (`mot1_dinero:455-458`, clave `…:devolucion:<n>`) | `sala` / sala | la pila al salir, por abandono o con la partida muerta, o la entrada devuelta en la espera |
| `resultado_pvp` | — | **nadie** | — | admitido por el `check` desde ECO-1a, nunca escrito. Tipo muerto (anotado, sin tocar) |

**Todavía no existen:** packs (PAS-1), premio de invitación (GEN-1), Premium. Necesitan tipos nuevos en `movimientos_tipo_chk`. La «Mano actual» de pago sí existe (`consulta`).

**«Saldo flotante de ECO-1c»: no es un tipo.** Lo único que «flota» es la pila de una mesa abierta (`mesas_ia.pila_informada`, `partida_asientos.pila`), que no está en `movimientos` hasta el cobro. «De siempre» ya ignora esa pila (§5, K-1); la semana debe ignorarla igual.

### B.3 · Cómo se asienta una mesa (H-2)

- **Contra las IAS:** `entrada_ia` (−) al sentarse, un `recarga_ia` (−) por recarga, y **un** cobro (+), `salida_ia` o `abandono_ia`, al cerrarse. La tabla `mesas_ia` guarda los mismos números (`entrada`, `recargado`, `cobrado`, `cerrada_en`; `eco1c:122-152`).
- **Entre personas:** `garantia_pvp` (−) al sentarse, un `recarga_pvp` (−) por recarga, y **una** `liberacion_pvp` (+) con la pila al salir. Si se levanta en la espera, `liberacion_pvp …:devolucion` devuelve la garantía (neto 0). `partida_asientos` guarda `entrada` (con las recargas), `pila`, `liberado` y `cobrado` (`mot1_dinero:286-299`). Precedente del neto: `neto_jugador_mesa(sala, uid)` = Σ `monto` de `garantia_pvp`, `liberacion_pvp` y `recarga_pvp` de esa sala (`mespvp_v13_recarga:41`).
- **Conclusión:** se confirma el segundo caso de H-2. Una mesa con tres recargas y cero ganancia tiene un cobro igual a lo puesto: contar cobros lo sumaría como «entró». **Lo que sí está en el libro es el neto por mesa**, y la casa ya lo calcula así para la válvula: `ganancia_ia_hoy` (`eco1d:279-305`) = Σ `cobrado − entrada − recargado` de las mesas **cerradas** ese día de Chicago (la mesa que cruza la medianoche cuenta entera el día en que se cierra).
- El libro no guarda el dinero mano a mano: «lo ganado en cada mano» no se puede reconstruir. **La parte positiva del neto de la mesa es el grano más fino que existe.**

### B.4 · Tabla propuesta «tipo → cuenta como "entró en bruto"»

| Tipo | ¿Cuenta? | Cómo |
|---|---|---|
| `entrada_ia`, `recarga_ia`, `salida_ia`, `abandono_ia` | **sí, por mesa** | `greatest(Σ monto de esos cuatro de la mesa, 0)`, en la semana del cobro |
| `garantia_pvp`, `recarga_pvp`, `liberacion_pvp` | **sí, por mesa** | `greatest(Σ monto de esos tres de la sala, 0)`, en la semana de la `liberacion_pvp …:salida`. La espera devuelta da 0 |
| `constancia`, `video`, `premio_guiada` | **sí** | el `monto` (+), en la semana de `creado_en` |
| `bono_bienvenida` | **❓ Victor** | Si cuenta, toda cuenta nueva aparece la semana en que nace con 2.500; con pocos jugadores encabeza la semana sin jugar. Mi propuesta: **no cuenta** (es un saldo de arranque, no algo «sumado»). G-3 lo enseña en columna aparte |
| `ajuste_admin` | **❓ Victor**, propuesta: no | es una corrección, no algo ganado |
| `consulta`, `compra` | no | son gastos; «sin restar lo perdido» = no se restan. **`consulta` queda fuera del neto de la mesa aunque lleve `ref_tipo = 'mesa_ia'/'sala'`**: la suma filtra por tipo, no por referencia |
| `resultado_pvp` | no | no se escribe |
| packs, invitación (futuros) | sí («vanidad», decidido) | cada uno entra en la lista del `in (…)` cuando nazca su tipo |

### B.5 · Índices para una suma por jugador en una ventana

- Por jugador sí (`(jugador_id, creado_en)` en los dos libros). **Para «todos los jugadores de la semana» no hay índice**: hoy sería una lectura secuencial de `libro_puntos` y de `movimientos`. Con los volúmenes de hoy (decenas de jugadores) no se nota (ver G-4 y P7).

---

## C · El día de Chicago y la semana

### C.1 · En SQL (H-4: **función, con un patrón repetido al lado**)

- `public.dia_chicago(p_ts timestamptz) returns date`, **`immutable`**, `select (p_ts at time zone 'America/Chicago')::date` (`eco1a:342-347`; el porqué de `immutable` y su coste en `:338-341`; sin `execute` para el cliente, `:788`).
- La usan: `marcar_ingreso` (constancia, `eco1d:149`, `:177`, `:392-396`), `ganancia_ia_hoy` (válvula, `eco1d:299-300`), el tope de videos (`eco1g:142` índice de expresión, `:176`), `video_reinicio` (`eco1g:161`) y `constancia_ingreso_evento` (`med1a:208`).
- **La expresión repetida** es la vuelta a UTC: `(dia_chicago(x) + n)::timestamp at time zone 'America/Chicago'`, escrita a mano en `eco1d:299-300` y `eco1g:161`. Para la semana propongo **una función hermana**, `semana_chicago(p_ts)` (o dos: inicio y fin), y no una tercera copia a mano.

### C.2 · En el cliente (no se cruza)

- `src/lib/sumaCore.js:35` y `:39` (`diaChicago`, el contador del intersticial, §6.7.1), `src/hooks/constanciaCore.js:26` y `src/dev/bancoImitado.js:150-151` (espejo de `dia_chicago`). Ninguno sabe de semanas, y RNK-2 no los toca: **el cliente no calcula la semana jamás**, solo pinta lo que la RPC devuelve.

### C.3 · `date_trunc('week', …)` (Postgres 17, la versión de Supabase del proyecto)

Referencia: <https://www.postgresql.org/docs/17/functions-datetime.html#FUNCTIONS-DATETIME-TRUNC> («`week`: … weeks start on Mondays», semana ISO 8601).
- `now() at time zone 'America/Chicago'` → `timestamp` **sin zona** (la hora de pared de Chicago); `date_trunc('week', ese timestamp)` → el **lunes 00:00** de pared, también sin zona; `… at time zone 'America/Chicago'` lo vuelve a `timestamptz` (UTC en la base).
- **Trampa:** `date_trunc('week', una_fecha_date)` no existe con `date`. La fecha se convierte implícitamente a `timestamptz` (el tipo preferido) y se trunca **en la zona de la sesión** (UTC en Supabase). Siempre con `::timestamp` explícito o con la forma de arriba.
- La forma con tres argumentos, `date_trunc('week', now(), 'America/Chicago')` (desde PG 12, `stable`), devuelve directamente el lunes 00:00 de Chicago como `timestamptz`. Vale para el inicio. Para el fin, **sumar `interval '7 days'` a un `timestamptz` cuenta 168 h** en la zona de la sesión y falla la semana del cambio de hora: hay que sumar sobre la hora de pared.

**Expresión propuesta (inicio y fin de la semana en curso, en UTC):**

```sql
-- desde: lunes 00:00 de Chicago · hasta: el lunes siguiente 00:00 de Chicago (exclusivo)
select (date_trunc('week', now() at time zone 'America/Chicago'))                     at time zone 'America/Chicago' as desde,
       (date_trunc('week', now() at time zone 'America/Chicago') + interval '7 days') at time zone 'America/Chicago' as hasta;
-- «semana pasada»: lo mismo con  - interval '7 days'  dentro del date_trunc (sobre la hora de pared).
```

La ventana es **`[desde, hasta)`**: `creado_en >= desde and creado_en < hasta`. «Cierra» = `hasta`.

**El cambio de hora:** el de noviembre de 2026 fue el domingo 1. El próximo es el **domingo 14 de marzo de 2027** (2:00 → 3:00): la semana del lunes 8 al domingo 14 dura **167 h**, y la de noviembre de 2027 (domingo 7) dura **169 h**. Con la suma sobre la hora de pared, `desde` y `hasta` caen siempre en la medianoche de Chicago. La base de zonas resuelve el desfase, como en `video_reinicio` (`eco1g:155-158`). La tanda debe probarlo en el guion con `now()` sustituido por un instante fijo de esas dos semanas.

### C.4 · «Cierra en…» (§1.11)

- **La RPC devuelve `desde` y `hasta`** (UTC) junto con la lista. Precedente exacto: `video_reinicio` devuelve un instante y «el cliente resta con su desfase de reloj y pinta "Vuelven en 5 h 12 min"» (`eco1g:155-158`).
- **Rótulo por consulta** (recomendado): «Cierra en 3 días» / «Cierra en 5 h» / «Cierra en menos de 1 h», calculado con `hasta − ahora` cuando llega la respuesta y en los renders que ya ocurren. **Sin `setInterval`**: cumple §8.2 («la lista nunca se mueve sola») y `rnk-fresco` ya vigila que `Rankings.jsx` no tenga `setInterval`. Coste: con el grano de días u horas, quedarse una hora quieto deja el rótulo como mucho una unidad atrás; al volver al primer plano (≥ 60 s) se repide y se corrige.
- **Cuenta atrás viva** (no recomendada): un reloj por segundo en la pantalla rompe la letra de §8.2. Aunque no mueva la lista, haría falta una excepción escrita en el normativo y otra en `rnk-fresco`.
- **«Cierra el domingo a las 23:59»** (no recomendada): es la hora de Chicago. Los testers están en Venezuela (UTC−4), y allí cierra el **lunes a la 1:00 (CDT) o a las 2:00 (CST)**. Una hora absoluta obligaría a decir la zona, o a convertirla en el cliente.

---

## D · La pantalla

### D.1 · Archivos

| Pieza | Ruta | Notas |
|---|---|---|
| pantalla | `src/screens/Rankings.jsx` (323 líneas) | pestañas `:192-195`, `FilaChips` `:237-244`, subtítulo `:246`, lista `:248-306`, banda `pie` `:214-235`, línea de la familia `:287-303`, `MiniPerfil` `:308-320` |
| núcleo | `src/screens/rankingsCore.js` (79) | `PESTANAS`, `PESTANA_INICIAL = 'maestros'` (`:12-14`), `estadoDe` (`:23-31`: **Fortunas nunca 'vacio'**), `textoBanda` (`:43-48`), `muestraFin` (`:55-57`), `FRESCURA_MS`/`debeRefrescar` (`:70-79`) |
| CSS | `src/styles/rankings.css` (434) | tokens `:20-25`, cuerpo `:40-43`, pestañas `:58-75`, subtítulo `:79-88`, lista `:93-…`, banda `:300-339`, traje apretado `:341-348`, dos columnas ≥ 900 `:353-366`, **acostado ≤ 520 × ≥ 760 `:375-389`**, familia `:404-…` |
| carcasa | `src/components/PantallaChips.jsx` (222), `src/components/FilaChips.jsx` (86) | `cta={null}`, `listaInterna`, `raiz`, `avisoRef` |
| mini-perfil | `src/components/MiniPerfil.jsx` (193), `miniPerfilCore.js` (47), `src/styles/miniPerfil.css` | por portal |
| textos | `src/config/textos.es.js:572-624` | **35 claves `rnk.*`**, solo en español (`textos.js:18`, `:43`) |
| entrada | `src/App.jsx:862-866` (`entrarRankings`) | el único sitio que cuenta la entrada de SumaMente |

### D.2 · Pestaña, petición y frescura (§1.13)

- La pestaña es `useState(PESTANA_INICIAL)` (`Rankings.jsx:128`): ni en la URL ni recordada. La clave de la petición es `${pestana}:${intento}` (`:136`); `top` y `mio` van juntos (`:142`).
- La frescura se guarda **por pestaña** en `ultimaConsulta.current[pestana]` (`:138`, `:141`, `:158-159`).
- **Dónde encaja la ventana sin rehacer nada:** un segundo `useState` `ventana` (`'siempre' | 'semana'`); clave `${pestana}:${ventana}:${intento}`; `ultimaConsulta.current[\`${pestana}:${ventana}\`]`; `api.top(pestana, ventana)` / `api.mio(pestana, ventana)`; `vista.current` lleva también la ventana. La lógica de `debeRefrescar` no cambia. `rankingApi` añade el parámetro y valida la ventana contra una lista cerrada, como hace con `RANKINGS`.
- **El contador de SumaMente no se entera:** vive en `App.jsx:862-866`, fuera de la pantalla. El control nuevo es estado interno, así que §6.7.1 se cumple sin tocar nada (y `diagDSK suma` no se recablea).

### D.3 · Medidas para un segundo control (H-6, §1.14)

`--u = clamp(3.2px, 1vmin, 6px)` (`salas.css:56`). Una segunda fila de chips con el estilo de las pestañas mide `max(44px, 9,5u)` (`rankings.css:66`) más el `row-gap` del cuerpo, `2u` (`:41`), o `1,4u` en el traje apretado (`:345`). Las cifras de «filas» y «banda» son las selladas en la lámina de RNK-1 (`AJILEI_RNK-1_Fase1L_Informe_v1.0.md`) y las del último volcado de `diagDSK rnk` (`capturas-dsk/diag_rnk.json`, **2026-10-30, anterior a LEC-1**: hay que volver a medirlas). La cifra de «coste» sale del CSS, calculada a mano, no medida.

| Tamaño | u | pestañas | banda (volcado) | filas a la vista (lámina) | coste de una 2.ª fila de chips | ¿dónde iría? |
|---|---|---|---|---|---|---|
| 360×640 | 3,6 | 44 | 78,9 | 6 | 44 + 7,2 = **51,2 px** (≈ 0,9 fila) | resta a la lista: 6 → ~5 filas |
| 390×844 | 3,9 | 44 | — | — | 44 + 7,8 = **51,8 px** | resta a la lista |
| 412×915 | 4,12 | 44 | 82,0 | 10 | 44 + 8,2 = **52,2 px** | resta a la lista: 10 → ~9 |
| acostado 832×384 / 851×393 (≤ 520 × ≥ 760, dos columnas) | 3,84 / 3,93 | 44, o 57–61 en dos líneas | 82,0 (915×412) | 4 (915×412) | ≈ 51 px **en la columna izquierda**, que tiene una fila `minmax(0,1fr)` libre entre el subtítulo y la banda (`:378-387`) | **no toca la lista** (va de arriba abajo a la derecha) si el hueco izquierdo ≥ 51 px. **Medir en la lámina** |
| tableta 744×1100 | 6 (tope) | 57 | 93,5 | 11 | 57 + 12 = **69 px** | resta a la lista: 11 → ~10 |
| `h` 1366×623 (dos columnas ≥ 900) | 6 | 57 | 93,5 | 7 | igual que el acostado, columna izquierda | no toca la lista si cabe |
| 1920×1080 | 6 | 57 | 93,5 | 11 | 69 px | resta a la lista |

Otros sitios, para la lámina:
- **En la línea del subtítulo** (`.rnk-sub`, una línea de 3,1u ≈ 11–13 px de letra): un control segmentado bajo, de 28–32 px visibles, con la zona táctil de 40/44 por `::after` (el patrón del piso táctil de PAN-1 1b). Cuesta ~20–30 px, no 51. Pero desplaza el subtítulo («Se gana jugando. No se compra.»), que es la frase de §1.2. Habría que llevarlo a otra parte o perderlo.
- **En la cabecera de la lista** (7u ≈ 25–42 px, `sticky`): demasiado baja para el piso táctil sin solaparse con la primera fila. No la recomiendo.
- **En la banda:** la banda es «Tu posición» y su alto está vigilado (`rnk-banda`). Crecerla le quita a la lista lo mismo que una fila nueva, y mezcla dos ideas.
- **El hueco de la línea de la familia** (`.rnk-premium`, `max(64px, 17u)`) está al final de la lista, dentro de lo que desplaza: ningún control nuevo lo toca.

### D.4 · Estados (§1.15)

| Hoy | Nace con la semana |
|---|---|
| Maestros sin filas → `estadoDe` = `'vacio'`, la lista enseña solo su cabecera y la banda «Gana tu primera mano para entrar» (`rnk.tu.vacio`) | **Semana recién abierta, sin una mano:** Maestros-semana vacío (lunes 00:05). Sirve el mismo `'vacio'` con otra frase: «Gana una mano esta semana para entrar», o «La semana acaba de empezar» |
| Fortunas nunca vacío (`rankingsCore.js:27-29`) | **Fortunas-semana sí puede estar vacío** (nadie cobró nada todavía). `estadoDe` tiene que admitir `'vacio'` también ahí |
| fuera del top → «Puesto n · dentro del p %» | **Jugador fuera de la semana** (tiene «de siempre», pero no esta semana): sin fila, frase propia en la banda. La franja semanal usa como `total` a los que tienen fila en la semana |

### D.5 · Varas e invariantes (§1.16)

- **`diagDSK rnk` tiene 15 puertas, no 13** (`scripts/rnk/rnk.mjs:236`, y `docs/AJILEI_Invariantes_v1.0.md:248`): `rnk-abre 2, rnk-fila 3, rnk-banda 6, rnk-desplaza 2, rnk-fin 2, rnk-2col 6, rnk-oro 1, rnk-vino 1, rnk-perfil 3, rnk-propio 2, rnk-uuid 1, rnk-escala 1, rnk-nohay 1, rnk-fresco 4, rnk-bandera 5`. Se recablean: `rnk-banda` (si el control cambia alturas), `rnk-desplaza` (si la cabecera crece), `rnk-2col` (que el control quede en la columna izquierda), `rnk-fin` (con la ventana), `rnk-fresco` (frescura por pestaña × ventana; el `setInterval=false` sigue). Nacen: `rnk-ventana` (cambiar de ventana pide la RPC semanal, la conserva al cambiar de pestaña y **no** cuenta entrada), `rnk-semana-vacia` y `rnk-cierra` (el rótulo sale de `hasta`, sin reloj). No se tocan `rnk-oro`, `rnk-vino`, `rnk-perfil`, `rnk-propio`, `rnk-uuid`, `rnk-escala`, `rnk-nohay` ni `rnk-bandera`.
- **`diagDSK suma` (9 puertas):** no se recablea. Como mucho, un caso de `suma-contador` que cambie de ventana dentro de Rankings y compruebe que el contador no se mueve.
- **INV-65** (`Invariantes:105`): una sola regla de puntos. **No cambia**: la semana suma las mismas líneas.
- **INV-66** (`:106`): «`puntos_totales` … es Σ de sus líneas». Enmienda con fecha: la semana es una ventana del libro, **sin total guardado**.
- **INV-67** (`:107`): «El cliente … sólo llama a `ranking_top`, `ranking_mio` y `mini_perfil`». **Enmienda obligada** si nacen RPC hermanas. Si crecen las de hoy, hay que enmendar las firmas.
- Fila de `AJILEI_Rankings_v1.2.md` en el índice (`:202`) y la de `diagDSK rnk` (`:248`): pasan a la v1.3 y a las puertas nuevas.
- Invariante nueva propuesta: **«La semana la calcula el servidor»** (la ventana sale de la RPC y el cliente nunca resta fechas para decidir qué entra).

### D.6 · Peso (§1.17)

Rankings carga aparte: `trozos.rankings = trozo(() => import('../screens/Rankings'))` (`src/lib/trozos.js:23`), precargado desde el lobby (`:48`), y su CSS va en su trozo. **Lo único que mueve `1.8b` son las claves nuevas de `textos.es.js`**, que viaja en la entrada (`textos.js:18`). Son unas 8–10 frases cortas: décimas de KiB sobre 180,2. `rankingApi.js` y `rankingsCore.js` van con el trozo de Rankings, y `rankingsCore.js` además con `MiniPerfil` (mesa y sala).

---

## E · Mini-perfil y victoria

- **`mini_perfil`** devuelve 7 columnas (A.2). La tarjeta pinta dos bloques `.mp-rk` (`MiniPerfil.jsx:162-171`; `miniPerfil.css:131-149`): rótulo de 12 px + línea de 16 px + 6 + 6 de relleno + 4 de hueco ≈ **51 px cada uno**.
- **Alto medido** (volcado del 2026-10-30, en 412×915): ajena 379×316,8; propia 468,3 (con correo y «Editar»); acostado 915×412, 600×173,8. El tope es `max-height: calc(100dvh − 32px)` (`miniPerfil.css:32`): 608 en 360×640 y 380 en el acostado.
- **Dos líneas más de la semana** (≈ +100 px como bloques propios, o ≈ +45 px como renglón «Esta semana: puesto N» dentro de cada bloque): la propia en 360×640 pasaría de ~468 a ~515–570, dentro de 608. La de dos columnas del acostado, de 174 a ~220–275, dentro de 380. **Cabe en alto, pero no es gratis:** `mini_perfil` tendría que calcular dos puestos semanales en cada apertura (dos agregaciones de la semana más), y `lineasDe` y la vara `rnk-perfil`/`rnk-propio` cambiarían. Ver P8.
- **Victoria** (§7.4): «Ver tu nuevo ranking» monta `MiniPerfil` propio desde `GameTable.jsx:2624-2626`, con `apiRanking.perfil` y nada más. **No depende de la ventana** (la tarjeta no la tiene) y **no cuenta entrada**: el contador solo vive en `entrarRankings` (`App.jsx:862-866`). Se confirma.

---

## F · Lo que la v1.2 dice y el código ya desmiente

| § | La v1.2 dice | El código dice |
|---|---|---|
| §3 «Quién escribe», contra humanos | «Hasta MES-PvP **no hay puntos contra humanos**: la regla queda escrita, la cuenta duerme» | Escritos por `aplicar_efectos` → `anotar_puntos_humanos` (`med1a:267-276`, `mot1_dinero:1145-1165`), con el interruptor encendido. **Fecha:** la ficha dice 2026-11-15 e INV-65 (`Invariantes:105`) dice 2026-11-14. La verdad está en `interruptor_cambios` (G-1 la lee) |
| §3, quién escribe | «el árbitro del servidor (MOT-1)» | El árbitro emite `mano_cerrada`, y la línea la escribe **la base** al guardar la jugada (no la Edge Function) |
| §7.2, sala de espera | «Lo construye la campaña que toque la sala (MES-PvP)» | **Construido:** `SalaEspera.jsx:7` y `:756` montan `MiniPerfil` |
| §12, fila «Cuenta de puntos contra humanos encendida · MES-PvP» | pendiente | **cumplida** (sub-tanda 8) |
| §13, MOT-1 / MES-PvP | «el árbitro escribe… la sala de espera monta el mini-perfil» | las dos cosas hechas; matiz de quién escribe, arriba |
| §4 | «"Este mes" … se añade después sin migración» | Cierto para **Maestros** (H-1). Para la semana de **Fortunas** tampoco hace falta columna, pero sí la definición de B.4, y conviene un índice |
| comentario de `rnk1a:100-101` | «'humanos' … ninguna función lo escribe todavía» | desfasado. La migración aplicada no se edita; basta con anotarlo en la v1.3 |
| §6 / Invariantes | — | la ficha cuenta 13 puertas en `diagDSK rnk`: son 15 desde CFG-1 1b (`rnk-bandera`) |

Defectos de lo de hoy (anotados, **sin arreglar**):
1. `resultado_pvp` está en `movimientos_tipo_chk` y nadie lo escribe (B.2).
2. `capturas-dsk/diag_rnk.json` es del 2026-10-30: las alturas de banda y filas que cito son anteriores a LEC-1. La lámina debe medir de nuevo.
3. No hay índice por `creado_en` en `libro_puntos` ni en `movimientos`. Hoy no es un defecto, porque nada lo necesita; la semana sí lo necesitará (P7).

---

## G · Consultas para Victor (SQL Editor, solo lectura)

Todas son `select` o `explain (analyze)` de un `select`: ninguna escribe ni crea nada. **El Editor enseña solo el resultado de la última sentencia**: pegar el bloque entero, seleccionar cada consulta (de `-- G-…` a su `;`) y ejecutar la selección. Son seis.

```sql
-- ═══ G-0 · La semana en curso y el interruptor ═══════════════════════════════
select (date_trunc('week', now() at time zone 'America/Chicago'))                     at time zone 'America/Chicago' as desde_utc,
       (date_trunc('week', now() at time zone 'America/Chicago') + interval '7 days') at time zone 'America/Chicago' as hasta_utc,
       (select a.puntos_humanos from public.ajustes_economia a where a.id)                                            as puntos_humanos_hoy,
       (select string_agg(format('%s %s→%s (%s)', c.en, c.antes, c.despues, c.quien), ' | ' order by c.en)
          from public.interruptor_cambios c where c.interruptor = 'puntos_humanos')                                  as rastro;

-- ═══ G-1 · El libro de puntos: total y semana, por origen ════════════════════
with sem as (
  select (date_trunc('week', now() at time zone 'America/Chicago'))                     at time zone 'America/Chicago' as desde,
         (date_trunc('week', now() at time zone 'America/Chicago') + interval '7 days') at time zone 'America/Chicago' as hasta
)
select l.origen,
       count(*)                                                                                    as lineas_total,
       count(*) filter (where l.creado_en >= s.desde and l.creado_en < s.hasta)                    as lineas_semana,
       coalesce(sum(l.puntos_base + l.extra), 0)                                                   as puntos_total,
       coalesce(sum(l.puntos_base + l.extra) filter (where l.creado_en >= s.desde and l.creado_en < s.hasta), 0) as puntos_semana,
       count(distinct l.jugador_id)                                                                as jugadores_total,
       count(distinct l.jugador_id) filter (where l.creado_en >= s.desde and l.creado_en < s.hasta) as jugadores_semana,
       min(l.creado_en)                                                                            as primera,
       max(l.creado_en)                                                                            as ultima
  from public.libro_puntos l cross join sem s
 group by l.origen
 order by l.origen;

-- ═══ G-2 · Los movimientos: total y semana, por tipo ═════════════════════════
with sem as (
  select (date_trunc('week', now() at time zone 'America/Chicago'))                     at time zone 'America/Chicago' as desde,
         (date_trunc('week', now() at time zone 'America/Chicago') + interval '7 days') at time zone 'America/Chicago' as hasta
)
select m.tipo,
       count(*)                                                                                              as filas_total,
       count(*) filter (where m.creado_en >= s.desde and m.creado_en < s.hasta)                              as filas_semana,
       coalesce(sum(m.monto) filter (where m.monto > 0), 0)                                                  as positivos_total,
       coalesce(sum(m.monto) filter (where m.monto < 0), 0)                                                  as negativos_total,
       coalesce(sum(m.monto) filter (where m.monto > 0 and m.creado_en >= s.desde and m.creado_en < s.hasta), 0) as positivos_semana,
       coalesce(sum(m.monto) filter (where m.monto < 0 and m.creado_en >= s.desde and m.creado_en < s.hasta), 0) as negativos_semana
  from public.movimientos m cross join sem s
 group by m.tipo
 order by m.tipo;

-- ═══ G-3a · Top 10 semanal de «Los grandes maestros» ═════════════════════════
-- Orden propuesto (P6): puntos de la semana desc → la última línea que contó (antes = más arriba) → lower(username).
with sem as (
  select (date_trunc('week', now() at time zone 'America/Chicago'))                     at time zone 'America/Chicago' as desde,
         (date_trunc('week', now() at time zone 'America/Chicago') + interval '7 days') at time zone 'America/Chicago' as hasta
),
sumas as (
  select l.jugador_id,
         sum(l.puntos_base + l.extra)::bigint            as cifra,
         max(l.creado_en)                                as llego,
         count(*)                                        as manos,
         count(*) filter (where l.origen = 'humanos')    as manos_humanos
    from public.libro_puntos l cross join sem s
   where l.creado_en >= s.desde and l.creado_en < s.hasta
   group by l.jugador_id
)
select row_number() over (order by x.cifra desc, x.llego, lower(p.username)) as puesto,
       p.username, x.cifra as puntos_semana, x.manos, x.manos_humanos, x.llego
  from sumas x join public.profiles p on p.id = x.jugador_id
 order by puesto
 limit 10;

-- ═══ G-3b · Top 10 semanal de «entró en bruto» (definición de B.4) ═══════════
-- Mesas: la parte positiva del neto de cada mesa cuyo cobro cae en la semana.
-- Sueltos: constancia, video y premio de la guiada. El bono de bienvenida va APARTE
-- (columna de_bienvenida) y NO entra en la cifra: así se ve qué pasaría si entrara.
with sem as (
  select (date_trunc('week', now() at time zone 'America/Chicago'))                     at time zone 'America/Chicago' as desde,
         (date_trunc('week', now() at time zone 'America/Chicago') + interval '7 days') at time zone 'America/Chicago' as hasta
),
cierres as (
  select m.jugador_id, m.ref_tipo, m.ref_id, max(m.creado_en) as cerro
    from public.movimientos m cross join sem s
   where m.creado_en >= s.desde and m.creado_en < s.hasta
     and (m.tipo in ('salida_ia', 'abandono_ia')
          or (m.tipo = 'liberacion_pvp' and m.clave_idem like '%:salida'))
   group by m.jugador_id, m.ref_tipo, m.ref_id
),
mesas as (
  select c.jugador_id, c.cerro, greatest(sum(m.monto), 0)::bigint as ganado
    from cierres c
    join public.movimientos m
      on m.jugador_id = c.jugador_id and m.ref_tipo = c.ref_tipo and m.ref_id = c.ref_id
     and m.tipo in ('entrada_ia', 'recarga_ia', 'salida_ia', 'abandono_ia',
                    'garantia_pvp', 'recarga_pvp', 'liberacion_pvp')
   group by c.jugador_id, c.ref_tipo, c.ref_id, c.cerro
),
lineas as (
  select x.jugador_id, x.ganado as monto, x.cerro as en, 'mesa'::text as de
    from mesas x where x.ganado > 0
  union all
  select m.jugador_id, m.monto, m.creado_en, m.tipo
    from public.movimientos m cross join sem s
   where m.creado_en >= s.desde and m.creado_en < s.hasta
     and m.tipo in ('constancia', 'video', 'premio_guiada', 'bono_bienvenida')
     and m.monto > 0
),
sumas as (
  select l.jugador_id,
         coalesce(sum(l.monto) filter (where l.de <> 'bono_bienvenida'), 0)::bigint as cifra,
         max(l.en) filter (where l.de <> 'bono_bienvenida')                          as llego,
         coalesce(sum(l.monto) filter (where l.de = 'mesa'), 0)                      as de_mesas,
         count(*)  filter (where l.de = 'mesa')                                      as mesas_con_ganancia,
         coalesce(sum(l.monto) filter (where l.de = 'video'), 0)                     as de_videos,
         coalesce(sum(l.monto) filter (where l.de in ('constancia', 'premio_guiada')), 0) as de_premios,
         coalesce(sum(l.monto) filter (where l.de = 'bono_bienvenida'), 0)           as de_bienvenida
    from lineas l
   group by l.jugador_id
)
select row_number() over (order by x.cifra desc, x.llego nulls last, lower(p.username)) as puesto,
       p.username, x.cifra as entro_semana, x.de_mesas, x.mesas_con_ganancia, x.de_videos, x.de_premios,
       x.de_bienvenida, x.llego
  from sumas x join public.profiles p on p.id = x.jugador_id
 order by puesto
 limit 10;

-- ═══ G-4a · Costo de G-3a ═════════════════════════════════════════════════════
explain (analyze, buffers)
with sem as (
  select (date_trunc('week', now() at time zone 'America/Chicago'))                     at time zone 'America/Chicago' as desde,
         (date_trunc('week', now() at time zone 'America/Chicago') + interval '7 days') at time zone 'America/Chicago' as hasta
),
sumas as (
  select l.jugador_id, sum(l.puntos_base + l.extra)::bigint as cifra, max(l.creado_en) as llego
    from public.libro_puntos l cross join sem s
   where l.creado_en >= s.desde and l.creado_en < s.hasta
   group by l.jugador_id
)
select row_number() over (order by x.cifra desc, x.llego, lower(p.username)) as puesto, p.username, x.cifra
  from sumas x join public.profiles p on p.id = x.jugador_id
 order by puesto
 limit 100;

-- ═══ G-4b · Costo de G-3b ═════════════════════════════════════════════════════
explain (analyze, buffers)
with sem as (
  select (date_trunc('week', now() at time zone 'America/Chicago'))                     at time zone 'America/Chicago' as desde,
         (date_trunc('week', now() at time zone 'America/Chicago') + interval '7 days') at time zone 'America/Chicago' as hasta
),
cierres as (
  select m.jugador_id, m.ref_tipo, m.ref_id, max(m.creado_en) as cerro
    from public.movimientos m cross join sem s
   where m.creado_en >= s.desde and m.creado_en < s.hasta
     and (m.tipo in ('salida_ia', 'abandono_ia') or (m.tipo = 'liberacion_pvp' and m.clave_idem like '%:salida'))
   group by m.jugador_id, m.ref_tipo, m.ref_id
),
mesas as (
  select c.jugador_id, c.cerro, greatest(sum(m.monto), 0)::bigint as ganado
    from cierres c
    join public.movimientos m
      on m.jugador_id = c.jugador_id and m.ref_tipo = c.ref_tipo and m.ref_id = c.ref_id
     and m.tipo in ('entrada_ia', 'recarga_ia', 'salida_ia', 'abandono_ia', 'garantia_pvp', 'recarga_pvp', 'liberacion_pvp')
   group by c.jugador_id, c.ref_tipo, c.ref_id, c.cerro
),
lineas as (
  select x.jugador_id, x.ganado as monto, x.cerro as en from mesas x where x.ganado > 0
  union all
  select m.jugador_id, m.monto, m.creado_en
    from public.movimientos m cross join sem s
   where m.creado_en >= s.desde and m.creado_en < s.hasta
     and m.tipo in ('constancia', 'video', 'premio_guiada') and m.monto > 0
),
sumas as (
  select l.jugador_id, sum(l.monto)::bigint as cifra, max(l.en) as llego from lineas l group by l.jugador_id
)
select row_number() over (order by x.cifra desc, x.llego, lower(p.username)) as puesto, p.username, x.cifra
  from sumas x join public.profiles p on p.id = x.jugador_id
 order by puesto
 limit 100;
```

Qué mirar: en G-3b, si alguien con `de_bienvenida = 2500` y `de_mesas = 0` habría quedado arriba (la duda de B.4), y si `de_videos` domina la tabla (500 por video, tope de 8 al día: 28.000 a la semana solo viendo videos). En G-4, el tiempo total y si aparece `Seq Scan on libro_puntos` / `on movimientos`.

---

## Contraste de las hipótesis (§0)

| H | Veredicto | Matiz |
|---|---|---|
| **H-1** | **Se confirma.** El libro lleva `creado_en`, `puntos_base` y `extra`: la semana es `where creado_en in [desde, hasta)` sobre lo que hay, sin columna nueva | **Falta el índice** para una suma de todos los jugadores en la ventana (B.5, P7) |
| **H-2** | **Se confirma el segundo caso.** Entrada, recargas y cobro son movimientos distintos, contra las IAS y entre personas | La salida es el neto por mesa (B.3-B.4), con precedente en `ganancia_ia_hoy` y `neto_jugador_mesa`. `consulta` comparte `ref_tipo` con la mesa y hay que filtrar por tipo |
| **H-3** | **Se confirma**: `max(creado_en)` de las líneas que contaron, luego `lower(username)` | `libro_puntos.creado_en` es `now()` (hora de transacción), no `clock_timestamp()` como el total. Dos líneas de una misma transacción empatan en hora y decide el nombre. Si se quiere un orden más fino sin migración: `max(id)` (identidad creciente) |
| **H-4** | **Es función**: `dia_chicago` (`immutable`) | La vuelta a UTC está escrita a mano dos veces. Propongo una función de semana y no una tercera copia |
| **H-5** | **Se confirma el riesgo**: con `ranking_top(text)` y `ranking_top(text, text default …)` vivas a la vez, la llamada `{ p_ranking }` es ambigua para PostgREST (error PGRST203) | La casa ya lo resolvió una vez con `drop` + `create` (`cfg1b:222-223`). Con RPC hermanas de nombre nuevo, el problema no nace (P5) |
| **H-6** | **Medido por CSS**: ≈ 51 px en vertical, 69 en tableta y monitor; en dos columnas, cabe a la izquierda si hay hueco | La lámina tiene que medir el hueco izquierdo en 832×384, 851×393, 915×412 y 1366×623 |

---

## §P · Decisiones propuestas para el rector

### P1 · El control
- **Recomendación: segunda fila de chips «De siempre · Esta semana» bajo las pestañas**, con el mismo `FilaChips` (cero piezas nuevas, el mismo piso de 44 y el mismo contorno de oro de la activa). Cuesta ≈ 51 px en vertical: 6 → ~5 filas en 360×640. En las dos columnas va a la izquierda y no toca la lista.
- Variante B para la lámina: el control bajo en la línea del subtítulo (~20–30 px), si Victor acepta mover la frase de §1.2.
- **La ventana se conserva al cambiar de pestaña** (quien mira «esta semana» quiere comparar las dos de la semana). No cuesta nada: es un `useState` hermano de la pestaña. Tampoco se recuerda entre entradas (INV-12 intacto).
- **Para Victor:** ¿abre en «De siempre» o en «Esta semana»? El motivo de RNK-2 (que «de siempre» intimida al nuevo) empuja a **«Esta semana»** por defecto. El coste es cero, y pide una frase para la semana recién abierta.

### P2 · La semana de Fortunas
- Definición: B.4. Neto positivo por mesa cerrada en la semana, más constancia, video y premio de la guiada; packs e invitación cuando existan. Dudas para Victor: **bono de bienvenida** (propuesta: no), **`ajuste_admin`** (propuesta: no). La mesa abierta no cuenta hasta cerrarse, como en «de siempre».
- Nombres que caben como título de pestaña (en 360 cada chip mide ~155 px; a 2 líneas, unos 18 caracteres por línea):
  1. **«Quién sumó más»** (14). Una línea. Se lee con «Esta semana» al lado.
  2. **«Las fortunas de la semana»** (25). Dos líneas, como «Los grandes / maestros». Conserva la familia.
  3. **«La cosecha»** (10). Corto, con otro tono.
- Si la pestaña cambia de nombre con la ventana, el rótulo de la pestaña depende de la ventana: una clave `rnk.pestana.fortunas.semana`, y el icono no cambia.

### P3 · «Semana pasada»
- Coste: es **un valor más del mismo parámetro** (`p_atras smallint default 0`, 0 = en curso, 1 = pasada) en las RPC semanales. En SQL es restar `interval '7 days'` a la hora de pared dentro del `date_trunc`. En pantalla, un tercer chip o un enlace «Ver la semana pasada».
- **Recomendación: el parámetro sí nace en RNK-2 (es gratis en SQL y la Noche lo va a querer para «el ganador de la semana pasada»); el chip en pantalla, no**. Tres chips en 360 no caben bien, y el lunes a las 00:05 la semana en curso está vacía y la pasada es lo único interesante. Si Victor lo quiere ya, mejor un enlace dentro del estado vacío de la semana («La semana acaba de empezar · Ver la pasada») que un tercer chip.

### P4 · «Cierra en…»
- Recomendación: C.4, **rótulo relativo por consulta** («Cierra en 3 días» / «en 5 h» / «en menos de 1 h»), calculado con el `hasta` de la RPC y el desfase de reloj, sin `setInterval`. Va en la línea del subtítulo de la ventana semanal: «Esta semana · cierra en 3 días».

### P5 · La semana en SQL
- Expresión: C.3. Propongo `public.semana_chicago(p_ts timestamptz, p_atras smallint default 0) returns table (desde timestamptz, hasta timestamptz)`, interna, como `dia_chicago`.
- **Recomendación: RPC hermanas de nombre nuevo**, `ranking_semana_top(p_ranking text, p_atras smallint default 0)` y `ranking_semana_mio(p_ranking text, p_atras smallint default 0)`. Así:
  - «De siempre» no se toca ni un byte. No cambian ni su guion (`rnk1a_verificacion` A8/A9 por firma) ni su índice ni su costo, y el riesgo de H-5 no existe.
  - una sola firma por nombre desde el primer día, así que el `default` no crea ambigüedad.
  - el cliente antiguo (en caché en los teléfonos) sigue funcionando durante el despliegue.
- Si se prefiere ampliar las de hoy: `drop function public.ranking_top(text)` y `drop function public.ranking_mio(text)` **antes** del `create` con el parámetro nuevo, y volver a dar los permisos (el `drop` se los lleva). Es el patrón de `cfg1b:222-224` y `:319-324`.
- Lo que devuelven de más: `ranking_semana_top` → las columnas de hoy más `desde`, `hasta` (repetidas en cada fila). **`ranking_semana_mio` devuelve siempre una fila**: `puesto/total/franja/cifra` nulos si no tienes fila esta semana, pero con `desde`/`hasta`. Así el «cierra en…» existe aunque la semana esté vacía. `traducirMio` ya decide «hay fila» por el contenido (`puesto` entero), así que no se rompe la regla de SAL-B1.

### P6 · Empate semanal
- Cifra desc → `max(creado_en)` de las líneas que contaron (antes = más arriba) → `lower(username)`. **El mismo para las dos pestañas.** En Fortunas, `max` de la hora de los cobros y abonos que contaron (en G-3b, `llego`).
- Opcional: `max(id)` en vez de `max(creado_en)` en Maestros, para que dos líneas de una misma transacción no empaten (H-3).

### P7 · Costo
- Hoy (decenas de jugadores, un par de semanas de PvP): lectura secuencial en milisegundos. G-4 dará la base real.
- Proyección, contando solo los activos de la semana (las ventanas leen las líneas de la semana, no el histórico, **si hay índice**):

| Jugadores | Activos/semana (supuesto 25 %) | Líneas de puntos/semana (≈ 40 manos ganadas cada uno) | Movimientos/semana (≈ 4 por mesa × 10 mesas + abonos) | Una consulta semanal, con índice |
|---|---|---|---|---|
| 10.000 | 2.500 | ~100.000 | ~110.000 | decenas de ms: va bien |
| 100.000 | 25.000 | ~1.000.000 | ~1.100.000 | cientos de ms a ~1 s por llamada, y cada entrada hace dos (`top` + `mio`): **aquí aparece la necesidad** |

- **Índices de RNK-2:** `libro_puntos (creado_en)` (o `(creado_en) include (jugador_id, puntos_base, extra)`) y `movimientos (creado_en) where tipo in ('salida_ia','abandono_ia','liberacion_pvp','constancia','video','premio_guiada')`. El segundo sirve para encontrar los cierres y los abonos de la semana; el neto de cada mesa usa `(jugador_id, creado_en)` y, en PvP, `movimientos_mesa_pvp_idx`.
- **Sin copia en RNK-2.** Cuando haga falta (orden de 50.000–100.000 activos), lo natural en esta casa no es una vista materializada, sino **una tabla de totales por semana mantenida por disparador**, como `puntos_totales` (`puntos_semana (jugador_id, semana, puntos, llego)`, con su índice de ranking). La pantalla no cambia (§8.1). En Fortunas es más trabajo, porque el neto de la mesa solo se conoce al cerrarla. El disparador iría en el cobro.

### P8 · Mini-perfil
- **Después, no en RNK-2.** Cabe en alto (E), pero cuesta dos agregaciones semanales por apertura, una vara recableada (`rnk-perfil`, `rnk-propio`) y la pregunta de qué dice la tarjeta de otro sin fila esta semana. La pantalla ya enseña la semana. Si Victor lo quiere, lo barato es un renglón «Esta semana: puesto N» dentro de cada bloque (≈ +45 px).

### P9 · Normativo v1.3
- **§1** (la tabla: columna «ventana»; el nombre propio de la semana de Fortunas). **§3** (humanos encendidos, con la fecha del rastro; quién escribe: `aplicar_efectos`). **§4** (la semana: lunes a domingo de Chicago, la calcula el servidor; «Este mes» sigue para después). **§5** (quién entra en la semana: Maestros ≥ 1 punto esta semana; Fortunas-semana, quien tenga algo «entrado» esta semana, ya no «todos»; la definición de B.4). **§6** (el control, la ventana por defecto, los empates y la franja semanal, los estados vacíos nuevos, «cierra en…»). **§6.7.1** (cambiar de ventana no cuenta entrada). **§7.2** (sala de espera: hecha). **§8.1** (la consulta semanal, sus índices y el umbral de la copia). **§8.2** (frescura por pestaña × ventana; el rótulo sin reloj). **§12** (fila de humanos cumplida; nuevas: «Semana pasada» en pantalla, mini-perfil semanal, tabla semanal por disparador). **§13** (MES-PvP hecho; NOC-1 nueva). **§14** (las preguntas de esta Fase 0). **§15** (las fuentes).
- Invariantes: **INV-66** y **INV-67** enmendadas con fecha (D.5); INV-65 sin cambio; una nueva, «la semana la calcula el servidor»; la fila de `diagDSK rnk` (puertas nuevas) y la de `AJILEI_Rankings_v1.2.md` → v1.3 en el índice.

### P10 · NOC-1
- Sí. La consulta semanal suma `puntos_base + extra`. Una columna aparte en `libro_puntos` (por ejemplo `noche smallint not null default 0`, con su `check`) entra como `+ noche` sin rehacer nada, y el `check` estricto de `puntos_base` (`rnk1a:136-140`) obliga a que el doble vaya ahí y no inflando la base. La línea de PvP la escribe un solo sitio (`anotar_puntos_humanos`). Si la Noche cuenta en «de siempre», el disparador del total también suma `noche`.

### P11 · La tanda (minutos de Claude Code)

| Paso | Minutos | Parada |
|---|---|---|
| Lámina corta: el control (A segunda fila · B en el subtítulo), los estados vacíos de la semana, «cierra en…», en 360×640 / 412×915 / acostado / `h` (raíz propia con los componentes reales y `?rnk=`) | 60–90 | STOP-L |
| Migración: `semana_chicago`, las dos RPC semanales, dos índices, permisos; guion de verificación (~20 filas, con las dos semanas del cambio de hora); prueba en PGlite; banco imitado con la ventana y `sembradosRanking` con fechas | 90–120 | **STOP-A: `db push` de Victor y guion en el Editor** |
| Cliente: `rankingApi` con ventana, `Rankings.jsx` (ventana × pestaña, frescura por clave), `rankingsCore` (estados, «cierra en…»), CSS del control, textos (8–10 claves) | 90–120 | — |
| Arnés: `diagDSK rnk` recableado + `rnk-ventana`, `rnk-semana-vacia`, `rnk-cierra`; tests de núcleo | 45–60 | — |
| Normativo v1.3, Invariantes, informes | 40–60 | STOP-C |
| Commits (4–5) con `npm run aislado` de cada uno (~13,5 min cada uno) y varas de `commit` | 60–80 | — |
| **Total** | **≈ 6,5–9 h** | |

Lo que no se comprime: el `db push` con su guion en el Editor, y el túnel de Victor con el S25 y el Motorola (las dos ventanas, la semana vacía y el rótulo). Con la ola 0 en la semana en curso, el túnel tiene datos semanales reales sin sembrar nada.

---

## Lo que no se toca

Nada del código ni de la base. El único archivo nuevo es este. Ni `capturas-dsk/` ni la memoria del repo.
