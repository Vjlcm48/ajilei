# AJILEI · TIE-1b · Sub-tanda 1b-iii · Premium y packs · Informe v1.0

**Ficha:** `AJILEI_TIE-1b_Fase1b-iii_Premium_v1.0.md`. **Sesión:** la misma de la lámina 1b-iiiL (4-dic-2026).
**Estado:** **Tramo D cerrado en commits** (la 1b-iii, publicada en `39f5e40`; los tres commits del tramo D, sin push: lo hace Victor). `npm audit fix`, aparcado (§10.3).

---

## 1 · Base, alcance, archivos y desviaciones

- **Base:** `main` = `4d153f1`. Al empezar, la lámina 1b-iiiL estaba en el árbol: 8 archivos modificados, los tres `src/dev/premium*` y `scripts/_tmp_medirPre.mjs`. Victor borró esos cuatro andamios tras el STOP-A; los 8 modificados viajan en los commits de esta tanda (§9). `respaldo-tie-1b` = `6a5ca6b`.
- **Protegidos:** no se abrió ninguno. `protegidos-abiertos.json` sigue en `"archivos": []`.
- **Archivos del tramo S:**

| Archivo | Qué |
|---|---|
| `supabase/migrations/20261204184153_tie1b_premium_de.sql` | nuevo · la RPC hermana `premium_de(text[])` |
| `supabase/pruebas/tie1b_premium_de_verificacion.sql` | nuevo · Grupo A, para Victor; no escribe nada; 5 filas |
| `supabase/pruebas/tie1b_premium_de_datos_verificacion.sql` | nuevo · Grupo B, solo en `npm run guiones`, con datos fabricados; 6 filas |
| `scripts/eco/guionesCore.mjs` | alta de los dos guiones en `GUIONES_VIGENTES` (5 y 6 filas) |
| `scripts/eco/guionesCore.test.js` | las dos listas fijadas del test, con los dos nombres nuevos |

- **Desviaciones del tramo S, propuestas para que el rector las acepte o las rechace:**
  - **DS-1 · `set search_path = ''` en lugar de `= public`.** La ficha dice `public`. Puse el vacío porque es la convención de toda la familia: `es_premium`, `mi_premium`, `avatares_de` y las RPC de ranking lo usan. Además, todas las referencias van con esquema (`public.profiles`, `public.es_premium`). Si el rector prefiere `public`, se cambia una línea antes del `db push` y la fila A1 del guion pasa a buscar `search_path=public`.
  - **DS-2 · Dos guiones en vez de uno.** Sigo el molde de la 1b-ii: uno para Victor (Grupo A) y otro de datos (Grupo B). Además, `npm run guiones` exige que cada guion esté declarado en `guionesCore.mjs`; si no, sale con código 2. Por eso aparecen ese archivo y su test, que la lista de la ficha no nombra. Propongo que viajen en el commit `1b-iii-s`.
  - **DS-3 · `premium` es una llamada a `public.es_premium(p.id)`, no una copia de su predicado.** Así el criterio de vigencia es el mismo por construcción, no por copia. `es_premium(null)`, el de un nombre sin cuenta, da `false`.
  - **DS-4 · Forma de la respuesta.**
    - Da una fila por nombre distinto, comparando sin mayúsculas, en el orden en que se pidió.
    - Si el mismo nombre llega con otras mayúsculas, manda la primera grafía. Los `null` se ignoran.
    - El nombre sale tal como está en `profiles`, o tal como se pidió si no hay cuenta.
    - Sigue la ficha («una fila por nombre pedido»), que se aparta de `avatares_de`: aquella no devuelve fila para quien no existe.

## 2 · Tramo S · La migración, los guiones y el alta y la baja de prueba

### 2.1 · La migración

`supabase/migrations/20261204184153_tie1b_premium_de.sql`, solo aditiva:

- **Firma:** `public.premium_de(p_nombres text[]) returns table (username text, premium boolean)`.
- **Atributos:** `plpgsql`, `stable`, `security definer`, `set search_path = ''`.
- **Límite:** con más de 200 nombres lanza `limite`, como `avatares_de`.
- **Cuerpo:** un `distinct on (lower(n))` sobre `unnest … with ordinality`, unido a `profiles` por `lower(username)` con `left join`; usa el índice `profiles_username_lower_uniq`.
- **`premium`:** se calcula como `public.es_premium(p.id)`. Es el mismo predicado que usan las RPC de ranking y el árbitro (`tie1b_tienda.sql:418-426`, `hasta > now()`) y el que el cliente reproduce con `mi_premium()` (`:438-448`).
- **Permisos:** `revoke all … from public, anon, authenticated`; `grant execute … to authenticated, service_role`.
- **Lo que no toca:** la tabla `premium`, `es_premium`, `mi_premium`, las RPC de ranking, `sala_jugadores` y el árbitro. No hace falta deploy.

### 2.2 · Los guiones

**`tie1b_premium_de_verificacion.sql` (Grupo A).** Lo corre Victor en el SQL Editor y lo guarda como **«TIE-1b 1b-iii · verificación»**. Va entre `begin` y `rollback`; solo crea funciones en `pg_temp` y no escribe nada.

| Fila | Qué comprueba |
|---|---|
| A1 | Firma y forma únicas; `definer`, `stable` y `search_path` vacío; la ejecuta `authenticated` y no `anon` ni `public`; llamada con `anon` → 42501 |
| A2 | Nombres sin cuenta: una fila por nombre distinto, con `false`, en el orden pedido; el repetido con otras mayúsculas y el `null` no dan filas |
| A3 | `test1976` pedido como `TEST1976` y como `test1976`: una sola fila, con el nombre de `profiles` y `premium` igual a `es_premium` de su cuenta |
| A4 | Sobre los datos reales (quien tiene fila en `premium`, vigente o vencida, más los 50 primeros de `profiles`): `premium_de` coincide con `es_premium` en todas las filas |
| A5 | 201 nombres → `limite`; 200 nombres → 200 filas, ninguna Premium; `null` y `[null]` → 0 filas |

**`tie1b_premium_de_datos_verificacion.sql` (Grupo B).** Lo corre solo PGlite. Fabrica tres cuentas que se deshacen al final: `TieBiii_P_verif` (vigente 7 días), `tiebiii_v_verif` (vencida hace un día) y `tiebiii_n_verif` (sin fila).

| Fila | Qué comprueba |
|---|---|
| D1 | Sin filas en `premium`, todos dan `false` |
| D2 | Vigente → `true`; vencida, nunca Premium y sin cuenta → `false`; da lo mismo quién pregunte |
| D3 | Mayúsculas distintas → la encuentra, con el nombre de `profiles`; tres grafías del mismo nombre → una fila; el `null` se ignora |
| D4 | Coincide con `es_premium` (`true/false/false`) y con `mi_premium` de cada uno (`true/false/sin fila`); el cliente sigue sin leer la tabla `premium` de los demás (0 filas) |
| D5 | Al vencer P → `false`; al renovar V 30 días → `true` |
| D6 | 200 nombres con V dentro → `200/1`; 201 → `limite`; `anon` → 42501 |

Los cuatro casos que pide la ficha (nombre que no existe, vigente, vencida y mayúsculas distintas) están en D2 y D3, y A2 los repite contra la base real.

### 2.3 · Alta y baja de Premium de prueba (SQL Editor, una vez cada una, **sin guardar**)

Columnas reales de `public.premium` (`tie1b_tienda.sql:395-400`): `jugador_id uuid primary key`, `hasta timestamptz not null`, `plan text not null` (valores posibles: `'mes'`, `'semestre'` o `'anio'`) y `actualizado_en timestamptz default now()`. No tiene disparadores. El SQL Editor corre como dueño de la tabla, así que la RLS no le afecta.

**Alta**: `test1976` pasa a ser Premium durante 7 días.

```sql
insert into public.premium (jugador_id, hasta, plan)
select p.id, now() + interval '7 days', 'mes'
  from public.profiles p
 where lower(p.username) = 'test1976'
on conflict (jugador_id) do update
   set hasta = excluded.hasta, plan = excluded.plan, actualizado_en = now()
returning plan, hasta, hasta > now() as vigente;
```

Debe devolver **una** fila con `vigente = true`. Si devuelve cero, es que `test1976` no existe con ese nombre.

**Baja**: deja la tabla como estaba.

```sql
delete from public.premium
 where jugador_id = (select p.id from public.profiles p where lower(p.username) = 'test1976')
returning plan, hasta;
```

Debe devolver **una** fila. Borra en vez de dejar una fila vencida: así `premium` vuelve a estar vacía, como la deja la 1b-0 (B1 de `tie1b_verificacion.sql`).

Nota para el tramo A: `mi_premium()` devuelve solo `(hasta, ahora)`, **no el plan**. En el estante Premium se dará, por tanto, el caso **«Eres Premium»** con las tres filas atenuadas, no «Tu plan» (ficha §2.3).

## 3 · Lo construido en el cliente (tramo A)

Es la conversión de la lámina 1b-iiiL, sellada en el STOP-L, a código de producción. Ningún protegido abierto; ningún píxel de los óvalos ni de los paneles de la mesa (medido, §4).

### 3.1 · Quién es Premium (§2.1, INV-97)

| Archivo | Qué |
|---|---|
| `src/lib/premiumApi.js` (nuevo) | `crearPremiumApi(cliente)` → `miPremium()` (`hasta > ahora`, las dos horas de la respuesta del servidor; sin filas, `false`; error o forma rara, `null` = no Premium) y `premiumDe(nombres)` (filtra nombres válidos, sin repetidos, como mucho 200 = `TOPE_PREMIUM_DE`; da un `Map` por nombre en minúsculas; sin nombres, un `Map` vacío sin llamar) |
| `src/lib/premiumApi.test.js` (nuevo) | los traductores y la API con un cliente imitado |
| `src/App.jsx` | `esPremium` deja de ser la constante `false`: es estado de App, leído con `apiPremium.miPremium()` cuando hay cuenta completa y atado a ese `uid` (al cambiar de cuenta no se hereda). `apiPremium` = `simulacionPremium()` en DEV con `?tie=premium`, si no `premiumApi`. Va a Perfil y Tienda (`premium`) y a SalaEspera (`apiPremium`); `entrarRankings` depende de `esPremium` |
| `src/lib/rankingApi.js` · `src/lib/rankingVentanaApi.js` | los traductores de fila (top, mío, perfil, semana) copian `premium: f.premium === true` |
| `src/hooks/usePremium.js` (nuevo) | `usePremiumDe(api, nombres)`: una `premium_de` por lista de nombres (molde `useAvataresDe`) |
| `src/dev/bancoImitado.js` | `premium` en las filas de ranking y del mini-perfil; las RPC `mi_premium` y `premium_de` (más de 200 → `limite`, P0001); `sembrarPremium({ propioMs, nombres })` |
| `src/dev/billeteraFalsa.js` | el mando `?tie=premium` (la cuenta 7 días, un tercio de los sembrados y las dos invitadas de la sala) y `simulacionPremium()`; la línea del mando en la lista de mandos |
| `src/dev/partidaImitada.js` | `asientosPremium(n, yo)` y `&premium=1`, que **ahora siembra las sillas Premium** (D-A1, §3.5) |

Retirados: el mando `?pre=` y `&var=` de la lámina. Ningún archivo importa ya `src/dev/premium*` ni `scripts/_tmp_medirPre.mjs` (§6).

### 3.2 · La corona (§2.2, INV-96)

- **`src/components/Corona.jsx` + `src/styles/corona.css` (nuevos):** un SVG de 24×20 con `role="img"` y la etiqueta «Jugador Premium» (`TEXTOS_CORONA_ES`, en `textos.tie.es.js`; D-A6). `NombreConCorona` pinta el nombre con «…» y la corona detrás.
- **Rankings:** la caja `.rnk-corona` ya existía, reservada e invisible (O1); ahora la llena la corona en las filas del top con `premium` y en la banda propia. Se retiran `pre-sin` y `LineaRnkNo`, de la lámina.
- **Mini-perfil:** con `perfil.premium`, la corona llena `.mp-corona` (22 px, visible).
- **Perfil:** en la cabecera, `.pf-nom.con-corona` con `NombreConCorona`; el nombre cede.
- **Sala de espera:** `.sal-esp-n.con-corona` en cada silla Premium, preguntado una vez por `premium_de`.
- **Barra del lobby:** ninguna corona (`BarraSuperior.jsx` sin cambios).
- **La mesa entre personas (`src/components/CoronasMesa.jsx` + `src/styles/coronasMesa.css`, nuevos):** un portal en `.game-table-screen` con una capa `absolute; inset: 0`, z 60 y sin `pointer-events`. Mide los nombres de los dos caminos de render (`.opp-name` en 5/4/3, `.ai-name` en 2, `.pbr-name` para «Tú») y decide:
  - **rival:** `junto` si `libre ≥ corona + 2 márgenes`, con `libre` hasta la primera caja de la fila o hasta la reserva de **dos pastillas** (rol y turno) al extremo derecho de la cabecera, estén o no (peor caso con transitorios); si no, `bajo` el nombre, desde su borde izquierdo;
  - **«Tú»:** solo `junto` y si cabe; en vertical (`(orientation: portrait)`, la misma media query que `GameTable.jsx`), nunca;
  - se vuelve a medir con `ResizeObserver` y `MutationObserver` agrupados en un `requestAnimationFrame`. Contra las IAS no se monta (solo `PartidaPvP`).
  - Cada corona lleva `data-corona-mesa`, `data-modo`, `data-libre`, `data-necesita` y `data-corte`: lo que lee la vara.
- **Corrección en el tramo (D-A9):** el primer corte mandaba `bajo` también a los nombres cortados con «…». En la mesa de 2 a 915×412 con 15 «W», la corona quedaba bajo el nombre y montaba unos 5 px sobre la primera carta, con 362 px libres al lado (la sonda lo dio `pisa=1` y la foto lo enseña). Ahora un nombre cortado lleva la corona tras el «…» si cabe, que es la regla de la ficha.
- **Segunda corrección en el tramo (D-A11):** la primera corrida de `diagDSK pvp mesa` dio `pos = false` a 1920×1080. Con la escala de la mesa en 1 (el arnés la fuerza; en producción, en todo tamaño donde la escala valga 1 y la mesa no llene la ventana), `.game-table-screen` no es el bloque contenedor de la capa: la capa cubría la ventana (0→1920) y las coronas se colocaban contra la mesa centrada. Salían unos 370 px a la izquierda de su nombre, fuera del panel. Con la escala real (zoom 1,3) y en el teléfono los dos orígenes coincidían, y por eso la sonda en Edge y las fotos se veían bien. Ahora la capa se monta en cuanto hay mesa (vacía, sin `pointer-events`) y las coronas se miden contra su propio rectángulo. Comprobado con el Chromium del arnés y la escala en 1: la corona de Ana empieza en 485,3, tras el texto, que acaba en 482,7; antes empezaba en 87,3. Con la escala real en Edge, idéntico al de antes. Sin tocar el CSS de la mesa.

### 3.3 · Packs y Premium en la tienda (§2.3)

- **`src/config/packs.js` y `src/config/premiumPlanes.js` (nuevos), con `src/config/packs.test.js`:**
  - los cuatro packs: $1,99 / 5.000, $3,99 / 12.000, $5,99 / 20.000 y $9,99 / 50.000 «mejor valor»;
  - los tres planes: 1 mes $2,99 (bono 2.000), 6 meses $11,99 (2.500/mes, 15.000), 12 meses $19,99 (5.000/mes, 60.000);
  - `usdTexto` («$1,99») y `usdAlMes`.
- **Estante Monedas:** el video y debajo las cuatro filas (rótulo (b) «{hc} HC», el «mejor valor» en oro solo en la última, precio en dólares y un botón «Pronto» con forma de chip y zona de 44), y **un** pie de impuestos.
- **Estante Premium:** `pronto: false` en `tiendaCore.js`. Cuatro beneficios (la corona de icono en el suyo), los tres planes, la nota de la prueba gratis y el pie. Siendo Premium: «Eres Premium» con su corona encima de las filas, y las tres atenuadas (`is-tenue`, opacidad 0,45), porque `mi_premium()` no devuelve el plan.
- Los «Pronto» avisan `lob.toast.pronto`. Textos en `textos.tie.es.js` (14 claves) y `textos.pvp.es.js`; ni rastro de «Paddle» (lo vigila `textos.test.js`).
- CSS aditivo en `tienda.css` (bloque nuevo al final, sin `!important`).

### 3.4 · La pausa Premium (§2.4)

`PausaPremium` (en `AnuncioPvP.jsx`) es una tarjeta en la capa del anuncio (`data-pvp-premium`), con la corona y el texto (a): «Pausa Premium. Tus compañeros están viendo un anuncio; tú no. La mano sigue en {n} s.», con el reloj real de la pausa (30 s). `PartidaPvP.jsx` la monta cuando la silla propia es Premium (`game.players[0].premium`, del árbitro); si no, la espera de siempre. La pastilla «Quitar publicidad» gana la corona y sigue abriendo «Premium · Pronto».

### 3.5 · Desviaciones del tramo A (para que el rector las acepte o las rechace)

- **D-A1 · `&premium=1` cambia de significado en `partidaImitada`.** En L-M 3 abría la tarjeta «Premium · Pronto». Ahora siembra las sillas Premium (la propia y dos rivales; en la mesa de 2, el rival), que es lo que la mesa necesita para medirse. La tarjeta abierta sigue llegando con la escena `anuncio-premium`.
- **D-A2 · La sala de espera con `?tie=premium` da tres coronas, no dos.** El mando hace Premium a la cuenta y a las dos invitadas sembradas, y la sala pregunta a `premium_de` por las tres. La vara `esp.corona` espera tres (las ocupadas) y ninguna en las libres.
- **D-A3 · En la mesa, la corona del rival se identifica por nombre.** En una mesa real los nombres son únicos. En la mesa imitada con `nombres=largo`, todos se llaman igual y todas las sillas llevan corona. Es un artefacto del mando; la vara lo tiene en cuenta.
- **D-A4 · La reserva del peor caso de las pastillas** (dos pastillas y su separación, al extremo derecho de cada cabecera de rival, estén montadas o no). La ficha dice «sin pisar la M/P/T»; en el teléfono las pastillas se montan y desmontan, y por O1 la caja reservada incluye los transitorios.
- **D-A5 · La clave es `pvp.pausa.premium`, no `pvp.anuncio.pausa_premium`.** El patrón de claves de `textos.test.js` (`/^pvp\.[a-z0-9.]+$/`) no admite el guion bajo.
- **D-A6 · `TEXTOS_CORONA_ES` va aparte** en `textos.tie.es.js`. La corona sale fuera de la tienda (Rankings, perfil, sala, mesa) y sus textos viajan con ella (INV-84).
- **D-A7 · El rótulo del pack reutiliza `sal.armar.entrada.monto`** («{hc} HC»). Una clave `tie.pack.hc` con el mismo texto la rechazaba la prueba de textos repetidos.
- **D-A8 · `video.hoja.paquetes` («Paquetes de monedas») queda sin uso en `src`.** No la borro: lo decide el rector (es de `textos.es.js`, de ECO-1g).
- **D-A9 y D-A11 · Las dos correcciones de `CoronasMesa`** de §3.2: el «…» ya no manda abajo, y el origen es la capa.
- **D-A10 · Archivos que la lista de la ficha no nombra:** `src/hooks/usePremium.js`, `src/styles/coronasMesa.css`, `src/lib/premiumApi.test.js`, `src/config/packs.test.js` y `scripts/pvp/coronaMesa.mjs` (la vara de la mesa, en su módulo como las de la 5a, 5b y 7a).

## 4 · Pruebas

### 4.1 · Tramo S (STOP-S1)

| Prueba | Resultado |
|---|---|
| `npx eslint .` | **0/0** (código 0) |
| `npm run guiones` | **VERDE**: 29 migraciones, 22 guiones × 2 pasadas, todos PASA y sin rastro, `med_consultas` 16/16, 2,9 s, código 0. Nuevos: `tie1b_premium_de_verificacion` 5/5 y `tie1b_premium_de_datos_verificacion` 6/6, con y sin `begin/rollback` |
| `npm test` | **3.395/3.395**, 129 archivos. Lo lancé por el test de `guionesCore`; `npm test` ignora el filtro y corre la suite entera |

Para que el verde no fuera vacío, imprimí el detalle de las 11 filas nuevas en PGlite con una sonda efímera del scratchpad, fuera del repo. Cada fila dice lo esperado. A3 pasa en PGlite por la rama «`test1976` no existe» (no hay esa cuenta en el banco en memoria), así que **su prueba real es la corrida del SQL Editor**: allí debe dar `1/0/<false|true>`. Victor la corrió tras el `db push`: Grupo A **5/5 PASA**.

### 4.2 · Tramo A (STOP-A)

Todas sobre el árbol final del tramo (el de la revisión de §7). Los modos de 4173 corrieron contra `npm run build` + `vite preview`, con `--sin-build` tras un build fresco; `pvp` y `diagSAL` levantan su propio servidor de desarrollo con bypass (5173), como manda su fila del registro.

| Prueba | Resultado |
|---|---|
| `npx eslint .` | **0** (código 0) |
| `npm test` | **3.415/3.415**, 131 archivos (`testInvariantes` incluido, con INV-96 e INV-97 y las filas de §6) |
| `npm run guiones` | **VERDE**: 29 migraciones · 22 guiones × 2 pasadas · `med_consultas` 16/16 · 3,3 s · código 0 |
| `peso` (`1.8b`), antes y después | **VERDE**: 183,5 KiB en el cable (el de la 1b-ii) → **183,9 KiB** (JS 155,2 · CSS 22,0); techo 200 |
| `diagDSK tienda` (4173) | **verde**, código 0, unos 3 min: tie.zona 60/60 · tie.solape 60/60 · tie.estantes 12/12 · tie.puerta 1/1 · tie.ventana 5/5 · tie.falta 1/1 · tie.ojito 1/1 · tie.inventario 1/1 · tie.contraste 36/36 · tie.rev 7/7 · tie.rev-vitrina 15/15 · tie.ava 17/17 · **tie.premium 18/18** (Monedas, Premium y Premium siendo Premium, en los 6 tamaños). Fotos: 0 de 24 con ruido |
| `tie.contraste` | las muestras tenues nuevas medidas: Monedas n = 6 (4 en 915×412), Premium n = 4, «Eres Premium» n = 1; las tres filas atenuadas cuentan aparte (`apagados` = 3), sin piso, como manda la herramienta |
| `diagDSK rnk` (4173) | **verde**, 19 puertas, unos 40 s: **rnk-corona 14/14** (los siete tamaños de la lámina: cada fila de la vista con la misma altura con y sin Premium, 7 a 14 filas por tamaño; la banda 93,47 / 82,02 / 80,69 / 78,86 → igual; corona en los tres Premium esperados y en ninguna otra; la del mini-perfil propio de `hidden` a `visible`, alto del nombre 23,75 → 23,75). La primera corrida la medía solo en 360×640 y 1920×1080; la ficha dice «en los siete tamaños» y se amplió |
| `diagDSK cfg` (4173 + 5173) | **verde**, 24 puertas + consola, 8 min: **cfg.corona** (perfil en 360×640 y 1920×1080, con su nombre y con 15 «M»: la cabecera igual, el alto del nombre Δ = 0, la corona dentro de `.pf-nom`, la barra con 0 coronas) |
| `diagDSK luz` (4173) | **verde**, código 0, 22 min; fotos: 3 de 318 con ruido, repetidas y verdes |
| `diagDSK tab` (4173) | **verde**, V-cel · V-fuera · V-h · V-tv · V-vuelo · V-giro · V-borde · V-hb · V-frontera · V-frase · V-óvalo-fases, 1.791 s; fotos: 1 de 48 con ruido, repetida y verde |
| `diagDSK pvp mesa` (5173) | **verde**: 20/20 celdas · 62/62 escenas (`abandonar-en-vivo` OK) · **21/21 varas LM**, de ellas las **14 de la corona** (tabla de §4.3); unos 9 min |
| `diagSAL sal` (5173) | **rojo, 108/114**: los 6 rojos son de `espera-nombres` · `esp.sillas`, **rojo previo** (§4.4). **`esp.corona` verde en los 6 tamaños** |
| Aislamiento (D6) | verde en las siete: 0 a Supabase desde 4173, 0 destinos cortados, 0 sockets desviados, 0 escapadas |

### 4.3 · La mesa por los dos caminos de render

Con `&premium=1`, el árbitro imitado hace Premium a la silla propia y a dos rivales (Ana y Caro en la de 5; Ana en la de 2). Columna «cajas»: cuántas cajas de la mesa se comparan con y sin Premium; ninguna se mueve en ninguna celda (Δ ≤ 0,01).

| Celda | Camino | Cajas · movidas | Coronas (modo, `libre ≥ necesita`) |
|---|---|---|---|
| 360×640 mesa 5 | `OpponentPanel` | 18 · 0 | Ana junto (52,4 ≥ 19,2) · Caro junto (47,2) · «Tú» ninguna (vertical) |
| 412×915 mesa 5 | `OpponentPanel` | 18 · 0 | Ana junto (77,4) · Caro junto (72,2) · «Tú» ninguna |
| 915×412 mesa 5 | `OpponentPanel` | 18 · 0 | Ana junto (75,3) · Caro junto (70) · «Tú» junto (167 ≥ 16,3) |
| 1024×768 mesa 5 | `OpponentPanel` | 22 · 0 | Ana junto (69,6) · Caro junto (64,4) · «Tú» junto (309,8) |
| 1920×1080 mesa 5 | `OpponentPanel` | 22 · 0 | Ana junto (92,6) · Caro junto (87,4) · «Tú» junto (360,8) |
| 360×640 mesa 2 | `.ai-zone` | 9 · 0 | Ana junto (219,6 ≥ 17,8) · «Tú» ninguna |
| 412×915 mesa 2 | `.ai-zone` | 9 · 0 | Ana junto (271,6) · «Tú» ninguna |
| 915×412 mesa 2 | `.ai-zone` | 11 · 0 | Ana junto (418,2) · «Tú» junto (146,5) |
| 1024×768 mesa 2 | `.ai-zone` | 10 · 0 | Ana junto (682,9) · «Tú» junto (248,8) |
| 1920×1080 mesa 2 | `.ai-zone` | 10 · 0 | Ana junto (682,9) · «Tú» junto (248,8) |
| 360×640 mesa 5 · 15 «W» | `OpponentPanel` | 18 · 0 | las cuatro **bajo** (libre −3,9 < 19,2) |
| 360×640 mesa 2 · 15 «W» | `.ai-zone` | 9 · 0 | junto tras el «…» (161,5) |

Ninguna corona pisa una pastilla M/P/T, una carta ni un óvalo, y en todas la posición es la de su modo. Las mesas de 4 y de 3 van por el mismo `OpponentPanel` que la de 5 y no tienen celda propia. Los óvalos del teléfono, al píxel: `.felt-oval` está entre las cajas comparadas.

**Pausa Premium** (360×640 y 1920×1080): «Pausa Premium. Tus compañeros están viendo un anuncio; tú no. La mano sigue en 30 s.» → 28 s a los 2,2 s; corona presente, sin anuncio. Sin Premium, «Quitar publicidad» con su corona mide 40 de alto con y sin ella (Δ = 0).

### 4.4 · Rojos encontrados en las varas y qué se hizo

**Primera corrida.** Cinco rojos y una caída. Cuatro eran del instrumento: se arreglaron y se cuentan aquí. Uno era del producto (D-A11):

- **`tie.contraste`, vista `tapetes`: n = 0 en los 6 tamaños.** La única muestra tenue de Tapetes era el estante «Pronto», que ya no existe. **Traducción:** la vista pasa a `premium`, que es donde hay texto tenue nuevo. Además, `premium-eres` daba n = 0 a 915×412 porque el cuerpo no estaba desplazado al final; ahora se lleva el cuerpo al final antes de medir.
- **`rnk-corona`: contaba 4 coronas.** `Jugador_CAP` sale a la vez en el top y en la banda. Ahora se cuenta por nombres distintos.
- **`cfg.corona` con 15 «M»: exigía que el nombre cediera letras.** Los 15 «M» caben con la corona, así que la exigencia era errónea. Se quitó; quedan el alto con Δ = 0 y la corona dentro.
- **Corona de la mesa:**
  - Los esperados incluían la silla propia, que la mesa pinta como «Tú». Ahora salen de los rivales pintados.
  - Con 15 «W», cada corona se casaba con el primer nombre igual. Ahora se casa con el más cercano.
  - `pos = false` a 1920: era un **defecto real**, arreglado en `CoronasMesa` (D-A11, §3.2).
- **`diagSAL` se cayó al abrir la segunda página** («Please use browser.newContext()»). Ahora la abre con el navegador de la página, como el resto de `diagSAL`.

**Segunda corrida.**

- **`esp.corona` exigía ancho Δ = 0 en `.sal-esp-n`.** El nombre corto (DevLocal) crece con la corona hasta el tope de la silla: 39,8 → 51,8 a 360. Así lo midió y lo selló la lámina 1b-iiiL (su §3, «los nombres cortos crecen hasta el tope»). **Traducción:** quedan con Δ = 0 la caja de cada silla y el alto del nombre; el ancho del nombre no puede pasar de su tope (el mayor de las ocupadas sin corona). Resultado: verde en los 6 tamaños; ninguna silla se mueve.
- **`esp.sillas` de `espera-nombres` (rojo previo, sin arreglar).** Espera las iniciales «D», «M» y «C» y recibe «D», «» y «». Desde `a93bef0` (TIE-1b 1b-ii-b), MaracuchaBrava_ y Cocuy_Pecayero llevan un avatar sembrado en el bypass, y el avatar no pinta la inicial. **Comprobado en la base:** en un worktree de `4d153f1`, `diagSAL sal espera-nombres` da el mismo rojo, 0/6 por `esp.sillas`. Ningún informe desde la 1b-ii corrió `diagSAL`. No es de esta tanda y no lo toco; queda anotado en la fila de §6 del registro. Lo mínimo que lo resolvería es traducir la referencia de las iniciales a «avatar o inicial», y es decisión del rector.

**Notas de instrumento** (traducciones de referencias por rutas que movió esta tanda, todas en la misma tanda):

- **`tie.estantes`:** «uno en «Pronto» (Premium)» pasa a «ninguno en «Pronto»».
- **`eco/video.mjs`:** antes la hoja leía «Paquetes de monedas» y «Pronto» en una pastilla. Ahora lee las cuatro filas `pack` y sus cuatro «Pronto».
- **`lec`:** `.vid-pastilla` y `.tie-estante .tie-pronto` ya no se pintan, así que la vara se las salta sin dar rojo. Quedan como **excepciones muertas** en `scripts/lec/lec.mjs`, y la ficha no autoriza tocarlas. `lec` no se corrió en este tramo porque la ficha no lo nombra.

## 5 · Direcciones de la prueba A y guion de la prueba B

### 5.1 · Prueba A · los mandos (dev con bypass, `npm run dev`, 5173; al teléfono por el túnel `https`)

Sobre `<base>` = la dirección del túnel. En el teléfono, en vertical y en horizontal.

| # | Dirección | Qué mirar |
|---|---|---|
| A1 | `<base>/?tie=premium` → Rankings | la corona en tu banda y en un tercio de las filas; las filas no crecen; tocar tu banda: el mini-perfil con la corona |
| A2 | `<base>/?tie=premium` → el avatar de la barra (perfil) | la corona junto a tu nombre en la cabecera; la cabecera no salta; en la barra del lobby, ninguna corona |
| A3 | `<base>/?tie=premium` → Tienda → Premium | «Eres Premium» con su corona; los tres planes atenuados; el «Pronto» avisa |
| A4 | `<base>/` → Tienda → Monedas y Premium | Monedas: el video y las cuatro filas de packs, el «mejor valor» en la última, un pie; Premium: cuatro beneficios, tres planes, la prueba y el pie, nada atenuado |
| A5 | `<base>/?sal=espera-nombres&tie=premium` | la corona junto a DevLocal, MaracuchaBrava_ y Cocuy_Pecayero; las libres sin corona; los nombres ceden con «…» |
| A6 | `<base>/?pvp=turno-propio&n=5&asiento=1&premium=1` | la corona junto a Ana y Caro (no en Dani ni en Eli); en «Tú», solo en horizontal; nada se mueve respecto a la misma dirección sin `&premium=1` |
| A7 | `<base>/?pvp=turno-propio&n=2&asiento=1&premium=1` | la mesa de 2 (el otro camino): la corona junto al rival |
| A8 | `<base>/?pvp=turno-propio&n=5&asiento=1&premium=1&nombres=largo` | 15 «W»: la corona bajo el nombre, sin pisar la M/P/T ni las cartas |
| A9 | `<base>/?pvp=anuncio-cierre&n=5&premium=1` | la tarjeta «Pausa Premium…» con la corona y el reloj que baja desde 30 s |
| A10 | `<base>/?pvp=anuncio-cierre&n=5` | la espera de siempre; «Quitar publicidad» con su corona, y al tocarla «Premium · Pronto» |

### 5.2 · Prueba B · la corona de verdad (sesión real: `npm run build` + `vite preview` en 4173, por el túnel)

1. En el SQL Editor, el **alta** de §2.3 (una vez, sin guardar): una fila, `vigente = true`.
2. Con `test1976` en el teléfono, recargar la app (la consulta `mi_premium` es por carga de la cuenta):
   - Tienda → Premium: «Eres Premium» y los planes atenuados.
   - Perfil: la corona junto al nombre.
   - Rankings, en las dos ventanas: la corona en su fila (si está en la vista) y en su banda; el mini-perfil propio con la corona.
3. Con otra cuenta en el segundo aparato: Rankings → la fila de `test1976` con corona; su mini-perfil, con corona.
4. Las dos cuentas en una sala de espera: la corona solo en la silla de `test1976`, en los dos aparatos.
5. Que arranque la mesa: en el aparato de la otra cuenta, la corona junto a `test1976` (en la mesa de 2, `.ai-zone`); en el de `test1976`, en «Tú» solo en horizontal o en el PC.
6. En la pausa del anuncio: `test1976` ve la tarjeta «Pausa Premium» con el reloj; la otra cuenta, su anuncio y luego la espera con «Quitar publicidad».
7. La **baja** de §2.3 (una fila). Recargar: ninguna corona en ninguna parte. La partida que ya estaba en marcha conserva su Premium hasta terminar (INV-93, congelado al arrancar).

## 6 · Lo que borra Victor

Los cuatro archivos de la lámina, que desde el tramo A **ya nadie importa** (comprobado con `grep` en `src`, `scripts` e `index.html`). Se pueden borrar ya, antes del tramo C, para que no entren en ningún commit:

- `src/dev/premiumMando.js`
- `src/dev/premiumLamina.jsx`
- `src/dev/premiumLamina.css`
- `scripts/_tmp_medirPre.mjs`

Dentro de `.git/`: las carpetas `.git/worktrees/wt-base`, `wt-a1-05f41d1`, `wt-c1` y `wt-c1b`. Son restos de worktrees ya quitados; `git worktree prune` no las puede borrar.

Fuera del repo, a mi cargo: las sondas del scratchpad (`medirIII.mjs`, `geoNombres.mjs`, `detallePremiumDe.mjs`, `resumenIII.mjs`) no viajan.

## 7 · Revisión fresca

### Revisión fresca · STOP-A

`revisor-ajilei` recibió:
- el extracto literal de la ficha (§0, §2, §4 —el mapa previsto—, §6 y §7);
- la base `4d153f1` y la nota de que el diff incluye la conversión de la lámina;
- las desviaciones DS-1..4 (aceptadas) y D-A1..D-A11 (propuestas);
- las traducciones de referencias, el rojo previo de `esp.sillas` y el pendiente de Tienda v1.6;
- los logs de las varas.

Su cuadro, íntegro:

> Revisión fresca del STOP-A de TIE-1b 1b-iii (base `4d153f1`, árbol de trabajo sin commits). Salen tres ROJO: el alcance (punto 1), el mapa previsto de commits (punto 8) y el informe (punto 9). El resto, verde, salvo lo que no pude comprobar sin ejecutar nada.
>
> | # | Punto | Veredicto | Evidencia |
> |---|-------|-----------|-----------|
> | 1 | Alcance | ROJO | Dentro de la ficha: los archivos de §2.1–§2.5 y del tramo S, más DS-2 (`guionesCore.mjs` y su test). Dos de D-A10 ya los cubre el texto de la ficha: `coronasMesa.css` («`CoronasMesa.jsx` + su CSS», §2.2) y `packs.test.js` («con un test», §2.3). Además, son consecuencia directa de §2 o del recableado: `tienda.css`, `scripts/eco/video.mjs`, `scripts/pvp/pvp.mjs`, `scripts/testRnk1c.test.js`, `scripts/testTapetes.test.js` y `src/dev/bancoImitado.test.js`. **Fuera de la lista**, porque D-A10 sigue pendiente: `src/hooks/usePremium.js` y `scripts/pvp/coronaMesa.mjs`. Lo mismo `src/lib/premiumApi.test.js`; el §3 de la ficha no viene en el extracto, así que no puedo saber si lo nombra. **Fuera y sin desviación declarada**: `src/lib/rankingVentanaApi.js:44` y `src/lib/rankingVentanaApi.test.js:67,101`. Es un cuarto traductor; §0 y §2.1 hablan de «los tres traductores de `rankingApi.js`». La copia la fuerza la prueba de igualdad con `traducirMio`, y el informe la cita en §3.1, pero no está en la lista de D-A. Los 4 sobrantes de la lámina siguen en el árbol para que Victor los borre (en regla). El informe de la lámina (`AJILEI_TIE-1b_Fase1b-iiiL_Informe_v1.0.md`) viene del STOP-L anterior; aún no tiene sitio en el mapa (véase el punto 8). |
> | 2 | Protegidos | VERDE | Ninguno de los 11 archivos de `.claude/hooks/protegidos.json` aparece en `git status`. `.claude/hooks/protegidos-abiertos.json` = `{ "campaña": null, "archivos": [], "hasta": null }`. `BarraSuperior.jsx`, que tocó la lámina, vuelve a estar limpio. |
> | 3 | CSS aditivo | VERDE | Ningún `!important` en `corona.css`, `coronasMesa.css` ni en el bloque nuevo de `tienda.css` (líneas 298–331). Los empates se ganan por especificidad: `.corona.rnk-corona` (0,2,0) contra `rankings.css:211` (0,1,0); `.corona.mp-corona` contra `miniPerfil.css:100`; `.sal-chip.tie-pronto-boton` contra `salas.css:574`; `.tie-filas .tie-nota` contra `.tie-nota`. `.tie-benef-ico` y `.corona` empatan pero con el mismo valor (1,08 em), así que el orden no decide nada. La capa de la mesa es `position:absolute; inset:0; pointer-events:none` y entra por portal (`coronasMesa.css:6`); no toca ningún CSS del óvalo ni de los paneles. |
> | 4 | Dos caminos de render | VERDE | La tabla del informe §4.3 (líneas 200–215) coincide con `varas2\pvp.log` líneas 91–104. Mesa 5 (`OpponentPanel`): 18–22 cajas, 0 movidas. Mesa 2 (`.ai-zone`): 9–11 cajas, 0 movidas. Las dos se midieron también con 15 «W». Las mesas 4 y 3 no tienen celda propia, y el informe lo dice (línea 215). |
> | 5 | Metros recableados | VERDE | Se tradujeron en la misma tanda: `tie.estantes`, de `pronto 'premium'` a 0 (`tienda.mjs:457-460`); `tie.contraste`, vista tapetes → premium (`tienda.mjs:750-771`); `video.mjs:147-151,347`. `lec` no se corrió: la ficha no lo nombra y el informe lo dice; las excepciones muertas (`lec.mjs:79-80`) se saltan sin dar rojo, y su recorrido de la tienda solo pulsa las pestañas 1–3 (`lec.mjs:149`), nunca Monedas ni Premium. No veo referencias reselladas ni umbrales sellados bajados. `esp.corona` y `cfg.corona` se relajaron después de un rojo, pero son varas nuevas de esta tanda. La de `esp.corona` cuadra con la lámina, que midió el alto de `.sal-esp-n` igual y el ancho creciendo hasta el tope (informe 1b-iiiL, línea 104). Aun así, la ficha dice literalmente «`.sal-esp-n` Δ = 0» y esto no figura entre las desviaciones aceptadas: que el rector confirme que «Δ = 0» significa el alto. |
> | 6 | Verdes de verdad | VERDE | Leí todas las pruebas nuevas: `premiumApi.test.js` (5), `packs.test.js` (6), `textos.test.js:503-524` (3), `testRnk1c.test.js:99-105`, `bancoImitado.test.js:1398-1438` (3), los dos casos nuevos de `rankingVentanaApi.test.js` y `testTapetes.test.js:281,284`. Todas fallarían si se revirtiera el cambio. Las varas `rnk-corona`, `cfg.corona`, `esp.corona`, `tie.premium` y `coronaMesa` exigen coronas o DOM que hoy no existen. Una salvedad: la prueba «nada de Paddle» es una guarda que la ficha pide y pasaría también sin el cambio (solo caería el `import`); mide lo que dice. |
> | 7 | Residuos | VERDE | Ningún `console.log` ni `debugger` en `src`. El `console.log` de `coronaMesa.mjs:162` es la salida normal de las varas, igual que en el resto de `pvp`. Nadie importa `premiumLamina.jsx`; solo él importa `premiumMando.js` y `premiumLamina.css`. El mando `?pre=` y `&var=` ya no está en `src` fuera de esos archivos. `scripts/_tmp_medirPre.mjs` sigue en el árbol, en la lista de lo que borra Victor (informe §6). `dist/`, `.env.local` y las capturas están ignorados y no entran en el diff. No pude correr eslint (solo leo), así que el «eslint 0» es del informe. |
> | 8 | Mapa archivo → commit (previsto) | ROJO | El commit **1b-iii-c no construye solo**: `App.jsx:31` importa `simulacionPremium` de `billeteraFalsa.js`, que el mapa deja para 1b-iii-r; `PartidaPvP.jsx:20` importa `PausaPremium` de `AnuncioPvP.jsx`, que va en 1b-iii-t; `SalaEspera.jsx:21` importa `usePremium.js`, que no tiene commit asignado. En **1b-iii-n**, `rankingApi.js` añade `premium: false` y, sin `testRnk1c.test.js`, `rankingVentanaApi.js` y su test en el mismo commit, la prueba falla. Además, el arnés (r) va detrás de las pantallas (c, t), al revés del orden núcleo → API → arnés/fixtures → pantallas → informes. |
> | 9 | Informe de la tanda | ROJO | (a) La cabecera aún dice «**Estado:** STOP-S1 … Los tramos A, C y D no han empezado» (línea 4), mientras que §3 y §4.2 describen el tramo A hecho. (b) §11 Tiempos solo trae el tramo S (línea 313); falta el A. (c) `diagSAL` 108/114 «sobre el árbol final»: `capturas-sal\diag_sal.json` es de las 21:04:56, con `esp.corona` en `ok:false` en los 6 tamaños, y `scripts/diagSAL.mjs` se cambió después, a las 21:08:53. El verde de `esp.corona` sale de una repetición `--solo espera-nombres` (`diag_sal_espera-nombres.json`, 21:09:37, `ok:true` ×6) que el informe no menciona. (d) `tab` aparece como la vara del óvalo con el DOM nuevo, pero `scripts/tab/tab.mjs` no abre ninguna mesa PvP ni nada Premium, así que nunca monta `CoronasMesa`; no se dice. La prueba real del óvalo es la comparación de cajas de `coronaMesa.mjs`. Lo que sí cuadra con los logs: pvp 20/20 · 62/62 · 21/21, rnk-corona 14/14 (`rnk7.log`), y tienda, cfg, luz y tab con código 0. No tengo log de `peso` 1.8b (183,5 → 183,9) ni de vitest 3.415 o eslint: no pude verificarlos. |
>
> Veredicto global: ROJO
>
> - **1 · Alcance:** que el rector acepte por escrito D-A10 ampliada con `src/lib/rankingVentanaApi.js` y `src/lib/rankingVentanaApi.test.js`, y que confirme si `premiumApi.test.js` está en el §3 de la ficha. Si no lo acepta, esos archivos salen.
> - **8 · Mapa previsto:** en el tramo C, poner `bancoImitado.js` (y su test), `billeteraFalsa.js`, `partidaImitada.js`, `usePremium.js`, `testRnk1c.test.js` y `rankingVentanaApi.js` (y su test) antes de las pantallas, o con el commit que los usa. `PartidaPvP.jsx` tiene que ir con `AnuncioPvP.jsx`, o detrás. Dar sitio al informe de la lámina 1b-iiiL.
> - **9 · Informe:** actualizar el Estado a STOP-A y añadir el tiempo del tramo A. Decir que `esp.corona` verde viene de `--solo espera-nombres` tras el último cambio de `diagSAL.mjs` (o volver a correr `diagSAL sal` entero). Decir que `tab` no monta `CoronasMesa` y que la prueba del óvalo con corona es la comparación de cajas de `coronaMesa.mjs`.

**Qué hice tras la revisión.** No toqué código, arnés ni mapa. El cuadro de arriba es el que vio el árbol en ese momento. Después:

- **Estado y §11.** Los completé: estaban pendientes de antes y no son una corrección. Corresponden al ROJO 9 (a) y (b).
- **`diagSAL sal` entero.** Lo volví a correr sobre el árbol final (21:21 → 21:24), sin cambiar nada, para que el número de §4.2 sea exacto (ROJO 9 c). Resultado: **108/114**, `esp.corona` **verde ×6** y los 6 rojos, los previos de `esp.sillas`. Antes había un verde sacado con `espera-nombres` a solas (21:09) y una corrida completa anterior al último cambio de la vara (21:04); el informe no lo decía.
- **ROJO 9 (d), cierto y sin corregir.** `tab` no abre la mesa PvP y no monta `CoronasMesa`. Su verde dice que el óvalo y la mesa contra las IAS siguen igual con el DOM y el CSS nuevos del bundle. Que la corona no mueve ningún píxel de la mesa PvP (óvalos incluidos, `.felt-oval`) lo mide la comparación de cajas de `scripts/pvp/coronaMesa.mjs` (§4.3).
- **ROJO 1 y ROJO 8.** Se los dejo al rector: aceptar o no `rankingVentanaApi.js` y su test, que es la copia de `premium` en el traductor de la semana, y rehacer el corte del mapa en el tramo C.
- **Lo que pide el punto 5.** Que el rector confirme que «`.sal-esp-n` Δ = 0» es el alto.

### Revisión fresca · STOP-C

`revisor-ajilei` recibió:
- el extracto de la ficha;
- lo que decidió el rector en el STOP-A y su corte;
- la base `4d153f1`;
- el mapa de §9, con los dos ajustes de §9.3 y la prueba de §9.4;
- el encargo expreso de revisar la Tienda v1.6 y el registro.

Su cuadro, íntegro:

> Revisión fresca del STOP-C de TIE-1b 1b-iii, base `4d153f1`, árbol de trabajo sin commits. Los nueve puntos de mi definición salen en verde. Sale un ROJO en la fila 10, la del encargo expreso sobre la Tienda v1.6 y el registro, así que el veredicto global es ROJO.
>
> | # | Punto | Veredicto | Evidencia |
> |---|-------|-----------|-----------|
> | 1 | Alcance | VERDE | `git status --short -uall` da 48 archivos: 31 modificados y 17 nuevos. Todos están en §2 de la ficha o en lo que el rector aceptó por escrito: DS-1..4, D-A1..D-A11 (con D-A10) y `rankingVentanaApi.js` y su test. `testRnk1c`, `testTapetes`, `bancoImitado.test`, `video.mjs` y `pvp.mjs` son consecuencia directa y el corte del rector los nombra. Los cuatro archivos de la lámina ya no están (`src/dev` no tiene `premium*`; `scripts/_tmp_medirPre.mjs` tampoco). |
> | 2 | Protegidos | VERDE | Ninguno de los 11 archivos de `.claude/hooks/protegidos.json` aparece en el diff, y `git status .claude` está limpio. `protegidos-abiertos.json` = `{ "campaña": null, "archivos": [], "hasta": null }`. |
> | 3 | CSS aditivo | VERDE | No hay `!important` en `corona.css`, `coronasMesa.css` ni en `tienda.css:298-331`; el único resultado de la búsqueda es el comentario de `tienda.css:6`, que ya existía. Las coberturas ganan por especificidad: `.corona.rnk-corona` contra `rankings.css:211`, `.corona.mp-corona` contra `miniPerfil.css:100`, `.pf-nom.con-corona` contra `perfil.css:51`, `.sal-esp-n.con-corona` contra `salas.css:957` y `.sal-chip.tie-pronto-boton` contra `salas.css:574`. La capa de la mesa es `absolute; inset:0; pointer-events:none` (`coronasMesa.css:6`). Ningún CSS del óvalo ni de los paneles en el diff. |
> | 4 | Dos caminos de render | VERDE | El informe §4.3 (líneas 200-215) trae mesa 5 (`OpponentPanel`) con 18-22 cajas y 0 movidas, y mesa 2 (`.ai-zone`) con 9-11 cajas y 0 movidas, ambas también con 15 «W». Dice que las mesas 4 y 3 van por `OpponentPanel`. Cuadra con `scratchpad\varas2\pvp.log` (celdas «corona … mesa 5/2»). `pvp.log` es de las 21:02, posterior al último cambio de `CoronasMesa.jsx` (19:48) y de `coronaMesa.mjs` (19:49). |
> | 5 | Metros recableados | VERDE | Las traducciones de `tie.estantes`, `tie.contraste` y `video.mjs` son de esta misma tanda (informe §4.4). El rector confirmó que «`.sal-esp-n` Δ = 0» es el alto. No veo referencias reselladas. `lec` no se corrió y el informe lo dice (línea 241). |
> | 6 | Verdes de verdad | VERDE | Muestreo: `packs.test.js` (archivo nuevo, fija las cifras), `testRnk1c.test.js:99-105` (`premium` solo con `true`), `testTapetes.test.js:281,284` (Premium sin «Pronto»), `rankingVentanaApi.test.js:101` y `premiumApi.test.js`. Todas caen si se revierte el cambio. Ningún archivo de prueba cambió desde el STOP-A (fecha más reciente 19:12), donde se leyeron todas. |
> | 7 | Residuos | VERDE | Ni `console.log` ni `debugger` en `src`; el de `scripts/pvp/coronaMesa.mjs:162` es la salida normal de la vara. No queda `?pre=`, `premiumMando`, `premiumLamina` ni `_tmp_medirPre` en `src`, `scripts` ni `index.html`. Los `&var=` de `partidaImitada.test.js:379-380` ya estaban antes y no están en el diff. `.git/worktrees` está vacío, `git worktree list` da solo `main` y `node_modules` tiene 153 entradas. |
> | 8 | Mapa archivo → commit | VERDE | 5+17+9+13+4 = 48: cada archivo está en un solo commit. El orden es s → n (núcleo, API y el banco imitado) → r (arnés) → c (pantallas) → d (informes). Las importaciones cuadran con el corte: `billeteraFalsa` (r) importa `premiumApi` (n), `tienda.mjs` (r) importa `packs` (n), y `PartidaPvP` y `AnuncioPvP` van juntos en c. Los logs de `scratchpad\cortes` (21:58-22:02) dan `vite build` bien en los cinco cortes y `npm test` así: s 3394+1, n/r/c 3412+1, d 3414+1, 0 fallidas. Coinciden con §9.4 y con las listas de `probar.sh`. Ningún informe trae su propio SHA (solo `4d153f1`, `6a5ca6b`, `a93bef0` y `05f41d1`, todos anteriores). Pendiente del rector: los dos ajustes a su corte (§9.3: el banco y su test de r a n, `testTapetes` de r a c). Están motivados y medidos, pero aún sin aceptación escrita. |
> | 9 | Informe de la tanda | VERDE | Los números cuadran con lo que vi: cortes de §9.4; `rnk-corona` 14/14 en `varas2\rnk7.log` (21:14, después del último cambio de `rnk.mjs`, 21:13); `diagSAL` 108/114 en `sal-final.log` (21:24); `tie.premium` verde en `tienda.log`. Lo que no se probó está dicho: `lec`, y que `tab` no monta `CoronasMesa` (§7). No tengo log de `peso` ni de eslint, así que esas dos cifras salen solo del informe. Una nota menor: la línea 10 aún dice que la lámina «sigue en el árbol»; §9.1 lo corrige. |
> | 10 | Tienda v1.6 y registro (encargo expreso) | ROJO | **Bien:** precios de los packs, `p5k…p50k`, «Mejor valor · el doble por dólar», los planes $2,99/$11,99/$19,99 con 2.000/2.500/5.000 y 2.000/15.000/60.000, y los avatares 12.000/30.000/18.000 (`avatares.js:20-22`, `tie1b_precios.sql:55-58`). También los 12 nombres, los reversos y sus tonos, `#153922`, el halo ×1,32, la tabla `premium` con `plan in (mes, semestre, anio)`, `es_premium`, `mi_premium` sin plan, `sinAnuncio = premium` y los textos de beneficios, prueba, impuestos y pausa. Lo de Stripe y USDC cuadra con Pasarelas D-5/D-9/D-10 y está declarado en la cabecera, en §12 y en el informe §9.5. **Mal:** (a) `docs/AJILEI_Invariantes_v1.0.md:260`: la fila `diagDSK tienda`, editada en esta tanda, sigue citando «Tienda v1.5 §13», y el informe §9.5 no la incluye entre las citas que pasaron a la v1.6. (b) La v1.6 quita reglas de la v1.5 sin decirlo en la cabecera ni en §12. Primero, §10.1 «También es una entrada junto a Premium en la tienda» (v1.5:207 → v1.6:220); el §12 de la v1.4 la sigue citando en la v1.6:282. Segundo, en §6, «aviso al entregar», «El techo de producción sigue siendo de 48 animados» y «y para los 6 animados de muestra» (v1.5:128,130,131 → v1.6:137-139). Tercero, §10 «se debate a fondo antes de activarse» (v1.5:197 → v1.6:209). Además añade «con un `ajuste_admin` a mano» (v1.6:140), que no viene de la v1.5; puede valer como procedimiento, pero lo sella el rector. |
>
> Veredicto global: ROJO
>
> - **10 (a):** en `docs/AJILEI_Invariantes_v1.0.md:260`, cambiar «Tienda v1.5 §13» por «Tienda v1.6 §13» y añadir esa fila a la lista del informe §9.5.
> - **10 (b):** en `docs/AJILEI_Tienda_v1.6.md`, o se restauran las frases quitadas (§10.1, §6 y §10), o se declara su retirada en la cabecera y en §12, y en el informe §9.5 para que la selle el rector. El `ajuste_admin` de §6 se declara igual.

**Tras la revisión:** no corregí nada. Los dos ROJO y la nota menor de la línea 10 esperan al rector, igual que los dos ajustes al corte de §9.3.

**Decisión del rector (C.2):** ROJO 10 real. Lo corregí así, con `Edit`:
- **(a)** La fila `diagDSK tienda` del registro cita ahora la Tienda v1.6 §13.
- **(b)**
  - En la Tienda v1.6 vuelven las frases de §6 («y para los 6 animados de muestra», «aviso al entregar» y «El techo de producción sigue siendo de 48 animados») y la de §10 («se debate a fondo antes de activarse», con su razón).
  - La retirada de la de §10.1 queda declarada en la cabecera y en §12: el estante Premium es la entrada en la tienda.
  - Se quita «con un `ajuste_admin` a mano».
  - El reembolso del animado fallido se escribe «la diferencia entre animado y estático (hoy 18.000 HC)»; el pendiente de §11 pasa a cerrados.
- **Nota menor:** la línea 10 de este informe ya está corregida.

## 8 · Vara de AGE-1

- **Bloqueos del cerrojo:** ninguno en los tramos S, A y C (ni reales ni falsos).
- **Ediciones de los tramos S y A:** todas las del repo, con `Write` o `Edit`. Ninguna con `python`, `sed`, `node -e` ni redirecciones. Las sondas viven en el scratchpad y solo leen del repo o del servidor de desarrollo. Todas se escribieron con `Write` salvo una: un archivo del scratchpad, fuera del repo, que en el tramo A creé una vez con `sed`. No volví a hacerlo. `node -e` se usó solo para **leer** los JSON de las varas.
- **Worktree de comprobación (§4.4):** `wt-base` en el scratchpad, sobre `4d153f1`, con `node_modules` por unión. Retirado: `rmdir` de la unión, `git worktree remove --force` y `prune`. `git worktree list` da solo `main`; `node_modules` tiene 153 entradas; `git status --short`, las mismas 51 líneas. `.git/worktrees/` no se deja borrar (OneDrive): quedan `wt-base`, `wt-a1-05f41d1`, `wt-c1` y `wt-c1b`, que borra Victor (§6).
- **Antecedente de la lámina:** algunas ediciones se hicieron con `python` desde Bash; está dicho en su informe, §6, y la regla de esta ficha lo prohíbe desde ahora. El rojo falso del cerrojo (un comentario de CSS que nombraba la marca de importancia) sigue pendiente del punto 4 del tramo D.
- **ROJOs del revisor:** STOP-A, tres: 1 (alcance), 8 (mapa previsto) y 9 (informe). Si son reales o falsos lo dice el rector.
- **Tienda v1.6:** el rector me encargó redactarla y está escrita (§9.5).
- **Tramo C:** archivos del repo editados solo con `Write`/`Edit`. En el scratchpad, la copia de archivos al worktree se hizo con `cp`, que nunca toca el repo.
- **Aforo:** el plan no cortó la sesión.

## 9 · Mapa y SHA

### 9.1 · El visto bueno del STOP-A

Victor dio el visto bueno al STOP-A y borró los cuatro archivos de la lámina y los restos de `.git/worktrees`.

El rector:
- declaró **reales los ROJO 1, 8 y 9**;
- **aceptó** `src/lib/rankingVentanaApi.js` y su test, y D-A1 a D-A11;
- confirmó que «`.sal-esp-n` Δ = 0» es **el alto**;
- dio el corte s · n · r · c · d.

### 9.2 · El mapa archivo → commit (STOP-C, sin `git add`)

Es el corte del rector con **dos ajustes**, porque dos archivos no encajaban en él (ver 9.3). En total, 48 archivos, cada uno en exactamente un commit.

| Commit | Archivos |
|---|---|
| **`TIE-1b 1b-iii-s`** · La RPC hermana `premium_de` y sus dos guiones (5) | `supabase/migrations/20261204184153_tie1b_premium_de.sql` · `supabase/pruebas/tie1b_premium_de_verificacion.sql` · `supabase/pruebas/tie1b_premium_de_datos_verificacion.sql` · `scripts/eco/guionesCore.mjs` · `scripts/eco/guionesCore.test.js` |
| **`TIE-1b 1b-iii-n`** · El núcleo de Premium: la API, los traductores, el banco imitado, packs, planes, textos y la corona (17) | `src/lib/premiumApi.js` · `src/lib/premiumApi.test.js` · `src/lib/rankingApi.js` · `src/lib/rankingVentanaApi.js` · `src/lib/rankingVentanaApi.test.js` · `scripts/testRnk1c.test.js` · **`src/dev/bancoImitado.js`** · **`src/dev/bancoImitado.test.js`** · `src/config/packs.js` · `src/config/packs.test.js` · `src/config/premiumPlanes.js` · `src/config/textos.tie.es.js` · `src/config/textos.pvp.es.js` · `src/config/textos.test.js` · `src/components/Corona.jsx` · `src/styles/corona.css` · `src/hooks/usePremium.js` |
| **`TIE-1b 1b-iii-r`** · El arnés: los mandos `?tie=premium` y `&premium=1`, y las varas de la corona, la tienda y la sala (9) | `src/dev/billeteraFalsa.js` · `src/dev/partidaImitada.js` · `scripts/tie/tienda.mjs` · `scripts/eco/video.mjs` · `scripts/pvp/pvp.mjs` · `scripts/pvp/coronaMesa.mjs` · `scripts/diagSAL.mjs` · `scripts/rnk/rnk.mjs` · `scripts/cfg/cfg.mjs` |
| **`TIE-1b 1b-iii-c`** · Las pantallas: `esPremium` en App, la corona en sus huecos y en la mesa, la tienda con packs y Premium, y la pausa Premium (13) | `src/App.jsx` · `src/screens/Rankings.jsx` · `src/components/MiniPerfil.jsx` · `src/screens/Perfil.jsx` · `src/screens/SalaEspera.jsx` · `src/components/CoronasMesa.jsx` · `src/styles/coronasMesa.css` · `src/screens/AnuncioPvP.jsx` · `src/screens/PartidaPvP.jsx` · `src/screens/Tienda.jsx` · `src/styles/tienda.css` · `src/hooks/tiendaCore.js` · **`scripts/testTapetes.test.js`** |
| **`TIE-1b 1b-iii-d`** · La Tienda v1.6, el registro y los dos informes (4) | `docs/AJILEI_Tienda_v1.6.md` · `docs/AJILEI_Invariantes_v1.0.md` · `docs/reportes/AJILEI_TIE-1b_Fase1b-iiiL_Informe_v1.0.md` · `docs/reportes/AJILEI_TIE-1b_Fase1b-iii_Informe_v1.0.md` |

**Mensajes propuestos**, en el estilo del repo:
- `TIE-1b 1b-iii-s: premium_de, la RPC hermana de la sala de espera, y sus dos guiones`
- `TIE-1b 1b-iii-n: Premium como dato: premiumApi, premium en los traductores y en el banco imitado, packs, planes, textos y la corona`
- `TIE-1b 1b-iii-r: Arnés de Premium: ?tie=premium y &premium=1, la corona en rnk, cfg, sal y la mesa, y la tienda con packs y Premium`
- `TIE-1b 1b-iii-c: La corona en sus huecos y en la mesa, la tienda con packs y Premium, y la pausa Premium`
- `TIE-1b 1b-iii-d: Tienda v1.6, registro de invariantes (INV-96, INV-97) e informes de la 1b-iii`

Cada uno termina con la línea `Co-Authored-By` de la casa.

**Ningún informe contiene su propio SHA.** Este informe va en el commit `d`: aquí constan los SHA de `s`, `n`, `r` y `c` (§9.6), y el de `d` va en el chat.

### 9.3 · Dos archivos que no encajan en el corte del rector (aceptados en el conforme del STOP-C)

Los dos se vieron al probar el corte tal cual en el worktree.

- **`src/dev/bancoImitado.js` y su test suben de `r` a `n`.**
  - El nuevo `rankingApi.js` añade `premium: false` a cada fila. El `testRnk1c.test.js` de la base lo compara con las filas del banco: sin el test nuevo, el commit `n` da **7 rojos** de `testRnk1c`.
  - Con el test nuevo pero sin el banco, que es el que siembra `premium`, da **1 rojo**: espera `premium: undefined` y recibe `false`.
  - Pasar `testRnk1c` a `r` no sirve: el test viejo sigue rojo en `n`.
  - Lo mínimo que construye es que el banco imitado, contrato único de las pruebas de la API (ECO-1 1c), viaje con la API. El orden API → fixtures no se invierte.
- **`scripts/testTapetes.test.js` baja de `r` a `c`.** Su cambio espera que ningún estante esté en «Pronto», y eso lo trae `tiendaCore.js`, que es de `c`. En `r` da 1 rojo.
- **`testInvariantes`**, que el corte del rector nombra en `n`, **no está en el diff**: `scripts/testInvariantes.test.js` no cambió. Lo que cambia es el registro, `docs/AJILEI_Invariantes_v1.0.md`, que va en `d`.

### 9.4 · Cada commit construye solo

Receta del worktree:
- worktree en el scratchpad sobre `4d153f1`;
- `node_modules` por unión, apuntando a `C:\…` **con la unidad en mayúscula**: con `c:` vitest carga dos copias de sí mismo y todo da «no tests» (la trampa T3 de ARN-4);
- `.env.local` copiado;
- los archivos de cada commit copiados de forma acumulativa.

Por corte, `vite build` y después `npm test`:

| Corte | Archivos acumulados | `vite build` | `npm test` |
|---|---|---|---|
| s | 5 | 0 | 3.394 pasadas · 1 saltada (3.395) |
| n | 22 | 0 | 3.412 · 1 (3.413) |
| r | 31 | 0 | 3.412 · 1 (3.413) |
| c | 44 | 0 | 3.412 · 1 (3.413) |
| d | 48 | 0 | 3.414 · 1 (3.415): las dos de más son las filas INV-96 e INV-97 de `testInvariantes` |

- **La saltada:** son los volcados de bandas de APU-1, que no viajan a la copia (`apu1_bandas.json`, ignorados por git). En el árbol principal: 3.415/3.415 y eslint 0.
- **Al final,** el worktree tenía los mismos 48 archivos que `main`.
- **Retirado con la receta:** `rmdir` de la unión, `git worktree remove --force` y `prune`. `git worktree list` da solo `main`; `node_modules` tiene 153 entradas; `.git/worktrees/` queda vacío. Para llegar al corte bueno hicieron falta cuatro worktrees (`wt-cortes`…`wt-cortes4`), quitados todos igual.

### 9.5 · Sobre la Tienda v1.6 (redactada por mí sobre la v1.5; la sella el rector)

- **La numeración de §1 a §13 no cambia.** Así, las citas «§13.x» del registro siguen valiendo; solo pasan de la v1.5 a la v1.6 (INV-12, INV-69, INV-76, INV-77, la fila del documento y, tras el ROJO 10 a, la fila `diagDSK tienda` de §6). Lo nuevo de TIE-1b va en una **§14** («La tienda completa»), y la §13.9 queda cerrada con un puntero a ella.
- **Cambian tres precios:** los avatares, a 12.000 / 30.000 / 18.000 (sellados en la 1b-ii). La tabla de §3.3 en videos se recalcula por aritmética: 24 y 60 videos.
- **Decisión mía, para que el rector la confirme:**
  - Las columnas de pago de §4, §5 y §9 dejan de nombrar a Paddle y a Coinbase y remiten a `AJILEI_Pasarelas_v1.0.md`: Stripe, USDC, impuesto sumado (D-9) y cripto también en el plan mensual (D-10).
  - La v1.5 contradecía a Pasarelas v1.0, que está sellada desde el 2026-11-15, y al código: `textos.test.js` prohíbe «Paddle».
  - La columna «Neto con Paddle» de §4 queda como historia.
- **El reembolso de un animado que falla al tercer intento:** lo propuse como pendiente nuevo en §11. El rector lo selló en C.2 como «la diferencia entre animado y estático (hoy 18.000 HC)», y en §11 pasa a cerrados.
- **Mi fuente:** una extracción de solo lectura de los siete informes de TIE-1b y del código, hecha por un subagente y contrastada con el código en los puntos de cifras y textos.
- **Conforme del rector (C.2):** acepta Pasarelas en §4, §5 y §9. `docs/AJILEI_Pasarelas_v1.0.md` ya está en el repo y versionado (`git ls-files`), así que no viaja en `d`. Las correcciones del ROJO 10 están en §7.

### 9.6 · Los commits (C.2)

`git add` por ruta, con las listas del mapa de §9.2, y cinco commits en su orden sobre `4d153f1`:

| Commit | SHA |
|---|---|
| `TIE-1b 1b-iii-s` | `8cecf0e` |
| `TIE-1b 1b-iii-n` | `595a675` |
| `TIE-1b 1b-iii-r` | `f4a0908` |
| `TIE-1b 1b-iii-c` | `a445ac5` |
| `TIE-1b 1b-iii-d` | va en el chat (este informe viaja en él) |

Las correcciones del ROJO 10 solo tocan los documentos de `d` (Tienda v1.6, registro e informe), así que la prueba de §9.4 sigue valiendo para `s`, `n`, `r` y `c`. Con las correcciones ya en el árbol, `npm test` da 3.415/3.415 (incluido `testInvariantes`).

## 10 · Tramo D

**Base:** `main` = `origin/main` = `39f5e40`; Victor hizo el push de la 1b-iii (tres SHA en `39f5e40`).

### 10.1 · Punto 1 · `respaldo-tie-1b` fuera (Victor)

Victor la borró en local y en remoto. `git branch -a` da solo `main` y `remotes/origin/main`.

### 10.2 · Punto 2 · La CLI de Supabase a 3.5.0

- **Antes:** `supabase` fijado a `3.1.0` en `package.json`.
- **Con `npm i -D supabase@3.5.0`**, npm escribió `"^3.5.0"`: con el circunflejo, la versión ya no queda fija.
- **Desviación declarada:** lo repetí con `-E` (`npm i -D -E supabase@3.5.0`). Así queda `"supabase": "3.5.0"` en `package.json` y en el `package-lock.json`, fijado igual que antes.
- **`npx supabase --version`:** `3.5.0`.
- **El rector acepta** la CLI fijada con `-E` en 3.5.0.
- **`npx supabase db push --remote --dry-run`,** corrido por Victor: «Remote database is up to date.» No hay migraciones pendientes.
- **`node_modules` no cambia:** 153 entradas visibles y 157 con las ocultas (`ls -A`), igual que antes de instalar. **El rector fija la línea base en 153.**

### 10.3 · Punto 3 · `npm audit fix`: rojo → STOP → **aparcado**

**Decisión del rector:** `npm audit fix` queda aparcado por un fallo interno de npm 10.9.3. Los arreglos tocan `vite`, `vitest` y `eslint`, y piden una tanda propia con el arnés entero. El árbol se queda como está: solo la CLI 3.5.0.

**El antes,** `npm audit`: 14 vulnerabilidades (6 moderadas, 7 altas y 1 crítica), y para todas npm dice «fix available via `npm audit fix`»:

| Paquete | Rango | Gravedad | Llega por |
|---|---|---|---|
| `@vitest/mocker` | ≤ 4.1.11 | moderada | `vitest` 4.1.8 |
| `baseline-browser-mapping` | ≥ 2.0.0 < 2.11.0 | moderada | — |
| `brace-expansion` | 3.0.0 – 5.0.11 | alta | — |
| `browserslist` | ≤ 4.28.6 | alta | — |
| `cross-spawn` | 7.0.0 – 7.1.0 | **crítica** | — |
| `minimatch` | 7.0.0 – 11.0.7 | moderada | `@eslint/config-array`, `eslint` 10.4.1 |
| `nanoid` | ≤ 3.3.17 | alta | — |
| `postcss` | ≤ 8.5.22 | alta | — |
| `source-map-js` | 1.0.0 – 1.2.1 | alta | — |
| `vite` | 8.0.0 – 8.1.5 | alta | `vite` 8.0.14 (y `launch-editor`) |
| `zod` | < 4.6.6 | alta | — |

**`npm audit fix`, sin `--force`:**
- Se cae al calcular el árbol: `npm error Cannot read properties of null (reading 'edgesOut')`, con código de salida 1.
- **La pila** (log de npm del 2026-12-05T05:37:43Z) apunta a `#loadPeerSet` en `@npmcli/arborist/lib/arborist/build-ideal-tree.js:1289`. Es un fallo interno de npm 10.9.3 (con node v22.19.0) al resolver un conjunto de dependencias pares, no un conflicto que nos devuelva.

**El después,** `npm audit`: lo mismo, 14 vulnerabilidades (6 · 7 · 1).
- `package.json` y `package-lock.json` son idénticos, byte a byte, a como quedaron tras el punto 2 (`cmp` contra las copias del scratchpad). El `audit fix` no escribió nada.
- `npm ls` muestra un extraño previo, `@img/sharp-wasm32@0.35.6 extraneous`, que no viene de esta tanda.

**No lo reintenté.** No probé con `--legacy-peer-deps`, con otro npm, con `npm update` ni paquete a paquete: eso es decisión de Victor.
- **No hace falta revertir el audit:** no cambió nada. `git checkout -- package.json package-lock.json` desharía también el punto 2.
- **Para aparcar solo el audit:** basta con dejar el árbol como está.

**Verificación del punto 2 sobre el árbol actual,** que solo lleva la CLI de Supabase:
- `npx eslint .`: 0;
- `npm test`: 3.415/3.415 (131 archivos);
- `1.8b`: VERDE, 183,9 KiB en el cable (661,6 en crudo), con techo de 200 KiB. Igual que en la 1b-iii: la CLI no entra en el bundle.

### 10.4 · Puntos 4 y 5 · El cerrojo y `CLAUDE.md`

**Autorización temporal**, escrita con `Write` a las 23:45 (hora local; el cerrojo calcula «hoy» con la fecha local):
```
{ "campaña": "TIE-1b 1b-iii D", "archivos": [".claude/hooks/cerrojos.mjs", "CLAUDE.md"], "hasta": "2026-12-04" }
```

**Las dos ediciones,** con `Edit`:
- **`.claude/hooks/cerrojos.mjs`, regla (3):** el texto nuevo pierde los comentarios `/* … */` antes de buscar `!important`. Para eso se añade `.replace(/\/\*[\s\S]*?\*\//g, '')` tras el `join`, y un comentario que lo explica. Nada más cambia.
- **`CLAUDE.md`, en «Cómo se trabaja»**, tras la línea de las dos terminales, la línea de la ficha: «Los archivos se editan solo con `Edit`, `Write` o `MultiEdit`; nunca con scripts, `sed`, `python` ni redirecciones desde la terminal: ese camino no pasa por el cerrojo.»

**Autorización cerrada** con `Write` justo después, a las 23:45 y antes de cualquier prueba:
- vuelve a `{ "campaña": null, "archivos": [], "hasta": null }`, idéntica al byte a la de `HEAD`;
- `git status` no la lista.

**`node --check .claude/hooks/cerrojos.mjs`:** salida 0.

**Pruebas inofensivas**, con `Write` en el scratchpad, fuera del repo, y con el cerrojo ya editado en vigor:
1. `tramoD/prueba-cerrojo.css`, cuyo comentario dice «CSS aditivo, sin !important; gana por especificidad.», con la regla `.prueba-cerrojo:not(html) { color: red; }`. **Pasa.** Salida literal:
   `File created successfully at: C:\Users\victo\AppData\Local\Temp\claude\s\079077183705\scratchpad\tramoD\prueba-cerrojo.css`
2. `tramoD/prueba-cerrojo-2.css`, con el mismo comentario y una declaración real, `color: red !important;`. **Bloqueado.** Salida literal:
   `PreToolUse:Write hook error: [node "${CLAUDE_PROJECT_DIR}/.claude/hooks/cerrojos.mjs"]: CERROJO AJILEI · `!important` está prohibido (CSS aditivo estricto). Sube la especificidad lo mínimo, p. ej. `:not(html)`, y nunca dependas del orden de carga.`

**Límite que queda:** si un `Edit` toca solo el interior de un comentario, sin sus `/*` y `*/`, el texto nuevo no lleva los delimitadores y sigue bloqueándose. Sigue siendo un rojo falso, pero del lado seguro. Lo anoto, no lo arreglo.

### 10.5 · Punto 6 · Los tres commits

| Commit | Archivos | SHA |
|---|---|---|
| `TIE-1b cierre: CLI de Supabase en 3.5.0 (fijada); npm audit fix aparcado` | `package.json` · `package-lock.json` | `05a3f2d` |
| `AGE-1f: el cerrojo ignora los comentarios de CSS; ediciones solo con Edit/Write (CLAUDE.md)` | `.claude/hooks/cerrojos.mjs` · `CLAUDE.md` | `89e2f42` |
| `TIE-1b cierre-d: informe de la 1b-iii, tramo D` | `docs/reportes/AJILEI_TIE-1b_Fase1b-iii_Informe_v1.0.md` | va en el chat (este informe viaja en él) |

**Vara de AGE-1 del tramo D:**
- El cerrojo bloqueó una vez, en la prueba 2: un bloqueo real y buscado. No hubo ninguno falso.
- El rojo falso de la lámina queda arreglado con este cambio.
- Todas las ediciones del repo se hicieron con `Write` o `Edit`.

## 11 · Tiempos

| Tramo | Real |
|---|---|
| S | ≈ 12 min (18:35 → 18:47) |
| A | ≈ 2 h 27 min (18:59 → 21:26), sobre el tope de 90 min de la ficha. Unos 75 min se fueron en corridas del arnés: la primera vuelta, la segunda (`luz` 22 min y `tab` 30 min), `diagSAL` en la base y la final. El resto fue código, arreglos e informe. El plan no cortó la sesión |
| C (hasta el STOP-C) | ≈ 30 min (21:52 → 22:22): la Tienda v1.6, cuatro worktrees para dar con el corte que construye, el registro, el mapa y la revisión |
| C.2 | ≈ 10 min (23:20 → 23:30): el ROJO 10 y la línea 10, `npm test` y los cinco commits |
| D, hasta el STOP del punto 3 | ≈ 6 min (23:37 → 23:43): la CLI, el audit, su log, eslint, `npm test`, el build y `1.8b`. El plan no cortó la sesión |
| D, puntos 4 a 6 | ≈ 8 min (23:45 → 23:53): autorización, cerrojo, `CLAUDE.md`, cierre, pruebas y los tres commits. El plan no cortó la sesión |
