# AJILEI · TIE-1b · Sub-tanda 1b-ii · Avatares · Informe v1.0

- **Ficha:** `AJILEI_TIE-1b_Fase1b-ii_Avatares_v1.1.md`, que sustituye a la v1.0 tras el T-0 del 3-dic.
- **Base:** `main` = `origin/main` = `05f41d1` (la 1b-i publicada). `respaldo-tie-1b` sigue en `6a5ca6b` y no se mueve.
- **Fecha:** 2026-12-03 y 2026-12-04. **Estado:** STOP-C1 (mapa de commits), sin commits todavía.
  - Las pruebas A, B y C de Victor salieron al 100 % (STOP-A2).
  - Las dos migraciones están aplicadas en la base real con `db push --remote`: `tie1b_avatares` el 3-dic y `tie1b_precios` el 4-dic.
- **Servidor:** dos migraciones aditivas. El árbitro, `partida` y el Contrato no se tocan, así que no hay deploy.
- **No se tocan:** los siete protegidos, los óvalos y la mesa. El avatar nunca entra a la mesa (INV-04, INV-95).
- **Citas:** las de `archivo:línea` son del árbol del STOP-C1.

---

## 1 · Lo recogido de la lámina y lo que se borró

| De la lámina (tramo L) | Qué pasó en el A1 |
|---|---|
| `src/dev/avatarMando.js` (el mando `?ava=`), `src/dev/avatarLamina.jsx`, `src/dev/avatarLamina.css` | Los sustituyen `Avatar.jsx`, `avatarUrl.js`, el canal y el estante de verdad. Las líneas `avaEnHueco()` de los huecos y de Tienda.jsx salieron en el A1 |
| `laminas/tie1b-ii/` | Las hojas H1–H3, las capturas de la lámina y los mínimos del Editor (M1–M9) |

**Victor borró a mano** los tres archivos del mando y `laminas/tie1b-ii/` antes del STOP-C1. Fuera de ellos ya no quedaba ninguna referencia; `scripts/testAvatares.test.js` §7 lo vigila. `eslint .` da cero.

**El worktree de la medida de antes** (`…\scratchpad\wt-a1-05f41d1`) lo quité yo, por la regla nueva del 4-dic: «la limpieza de los worktrees que crea Claude Code la hace Claude Code». Los pasos:
1. `cmd /c rmdir` de la unión `node_modules`;
2. `git worktree remove --force`;
3. `git worktree prune`.

`git worktree list` ya solo muestra `main`, y `node_modules` sigue con 156 carpetas. `.git\worktrees\wt-a1-05f41d1` no se dejó borrar (OneDrive); se queda y no estorba.

## 2 · Tramo X · El script de exportación (→ commit a)

`scripts/avatares/exportar.mjs` tiene 379 líneas y dos órdenes en `package.json`: `avatares:medir` y `avatares:exportar`. Las explica `scripts/avatares/README.md`. La carpeta master **solo se leyó**.

**Informe de `medir`.** Compara la caja del alfa de cada imagen con la de su maestro (`t1`; `t4` en f06 y m06), en % del lado del lienzo, que es de 1254 px:
- **Solo 1 de 48 pasa del 4 %: f01_t3, con 4,47 %.** Es solo por el borde de abajo: el busto acaba en 1146 y no en 1202.
- Las otras 47 quedan en ≤ 0,96 %. Las más altas son f01_t4 y m02_t4, con 0,96 %, y casi todas quedan por debajo del 0,5 %.

**Lo normalizado: nada.**
- Normalizada, f01_t3 salía a ×1,026 y 12 px más abajo, con la cara más grande que en sus otros tonos.
- Victor la selló **sin normalizar**. Hoy es el valor por defecto del script (`SIN_NORMALIZAR_SELLADO`), así que la orden sin bandera reproduce `public/avatares/` al byte.
- Al reexportar, 141 de 144 hashes salieron iguales; solo cambiaron los tres tamaños de f01_t3.

**Lo que hizo `exportar`:**

| Tamaño | Archivos | Peso |
|---|---|---|
| 512 | 48 | 1.389,0 KiB |
| 256 | 48 | 601,6 KiB |
| 128 | 48 | 261,2 KiB |
| **Total** (tras dejar f01_t3 sin normalizar) | **144** | **2.249,8 KiB** |

- Es idempotente: una segunda corrida da los 144 hashes iguales.
- Los 6 animados quedaron copiados sin tocar en `scripts/avatares/salida-storage/animados/`: 3,3 MB, de 256 px y con 47 a 93 fotogramas de 100 ms. Victor los subió al bucket público `avatares`.
- `medidas.json` y `salida-storage/` están en `.gitignore`.

**`src/config/avatares.js`** (81 líneas) es el catálogo del cliente:
- los 12 ids, con su clave de nombre, sexo y escala de piel (`desplazada` en f06 y m06);
- las pieles de las muestras;
- los 6 animados como respaldo de arranque;
- `ANIMADOS_512` (:55);
- las claves del aparato (:26).

## 3 · Tramo S · La migración `tie1b_avatares` (→ commit s)

`supabase/migrations/20261204160000_tie1b_avatares.sql` (92 líneas) es solo aditiva:

- **A · `avatares_de(p_nombres text[])`** devuelve `(username, avatar, tono smallint, nivel)`: el avatar **en uso** de cada nombre pedido.
  - **Busca por nombre y no por id** (decisión (b) del rector en el STOP-S), porque `ranking_top`, `ranking_semana_top` y `mini_perfil` devuelven `username` y no `jugador_id`.
  - Compara sin mayúsculas, por el índice que ya existe, `profiles_username_lower_uniq`, y devuelve el nombre tal como está en `profiles`.
  - Tope de 200 nombres (más da `limite`). Es `security definer` con `search_path = ''`, y solo la ejecutan `authenticated` y `service_role`.
- **B · Lectura de `avatares_hechos`** para `authenticated`: política `avatares_hechos_lectura` y `grant select`. La escritura sigue cerrada; la hace Victor en el SQL Editor (consulta TIE · 01).

**Los guiones:**

| Guion | Filas | Dónde corre | Qué cubre |
|---|---|---|---|
| `tie1b_avatares_verificacion.sql` | 7 | el de Victor; no escribe | A1 firma y permisos · A2 sin avatar, 0 filas · A3 `TEST1976`, a lo sumo 1 fila con el nombre de `profiles` · A4 tope 200, 201 → `limite` · B1 la política · B2 `authenticated` lee todo (≥ 54) · B3 `insert`/`delete` → 42501, `anon` no lee |
| `tie1b_avatares_datos_verificacion.sql` | 5 | solo `npm run guiones` | D1 con avatar y sin él, por nombre con mayúsculas (`TieBii_A_verif`) · D2 animado, estático, inicial · D3 el pendiente derivado · D4 tope con datos · D5 lectura 54, escritura 42501 |

**El cliente:**
- `src/lib/avataresApi.js` (74 líneas) tiene `avataresDe(nombres)` y `avataresHechos()`, las dos de solo lectura y con `null` si algo falla.
- El banco imitado contesta igual que el SQL, y se le siembra con `sembrarAvatares` y `marcarHecho`.
- Lo prueba `src/lib/avataresApi.test.js`, incluido el espejo entre el banco y la migración.

**La verificación en el Editor se corre en dos mitades (decisión del rector).** Guardadas como «TIE-1b 1b-ii · verificación A» (A1–A4) y «… B» (B1–B3), las 7 filas dan PASA en la base real. El guion entero del repo da 7/7 en PGlite, en las dos pasadas, y se queda como está.

**El enigma del Editor**, para el taller del arnés (§9.2). En el SQL Editor, el guion entero devuelve «Success. No rows returned». La ronda de cortes:
- `tie1b_verificacion.sql`, de la 1b-0 y con la misma forma, sí muestra sus 23 filas. Así que el Editor no cambió.
- Cada fila sola, con A1 de testigo (M3–M7), da sus 2 filas.
- Cada mitad (M8, M9) da sus filas.
- Por lectura, el guion entero y los mínimos son idénticos en todo lo que no es el cuerpo de las filas: el orden de las sentencias, el rol, el `select` final fuera de cualquier bloque y los nombres de las funciones.
- El único sospechoso que se encontró fue un `delete` sin `where` en B3. Se le puso `where base = 'zz0'` y no cambió nada.

**La causa no se encontró.**

## 4 · Los precios (tramo S2, → commit s)

**Decisión de Victor del 4-dic, sellada por el rector antes de los commits.**
- Estático **12.000** · animado **30.000** · mejora **18.000** (la diferencia).
- Los cuatro tonos siguen incluidos en los dos niveles.
- Antes eran 7.500 · 20.000 · 12.500 (§0 de la ficha y Tienda v1.0).

**La razón:**
- Coherencia con el catálogo: el avatar no puede valer menos que el tapete básico (grafito, 10.000).
- Anclaje con los packs: 12.000 = el pack de $3,99.

**`supabase/migrations/20261204180000_tie1b_precios.sql`** (67 líneas) es aditiva:
- `create or replace` de `precio_articulo`, con el cuerpo de la `tie1b` (A.2) y **solo las dos cifras del avatar cambiadas**. Tapetes, reversos, `immutable`, `search_path` y privilegios quedan como estaban; `testAvatares` §2 comprueba que el resto de la función es idéntico.
- El comentario de `precio_articulo`, con las cifras nuevas.
- El comentario de `comprar_articulo`, **sin cifras** (punto 3 del STOP-S2): «la diferencia entre el animado y el estático según `precio_articulo`». La función no se toca.

**La mejora no es un literal en ningún sitio.** La calculan por diferencia los tres:
- el servidor: `comprar_articulo` 6½, `v_precio - precio_articulo('avatar', v_base)`;
- el cliente: `avatares.js:22`, `PRECIO_ANIMADO - PRECIO_ESTATICO`;
- el banco imitado: `precio - precioArticulo('avatar', base)`.

En el rojo controlado (estático a 12001), el guion cobró 17.999 por la mejora.

**Con los precios cambiaron:**
- la fila A3 del guion sellado `tie1b_verificacion.sql`;
- D3, D4, D5 y D8 de `tie1b_datos_verificacion.sql`, cuya cuenta sube a 80.000 HC (desviación 25);
- `avatares.js` y el espejo del banco;
- `testAvatares`, que ahora lee la **última** migración que define `precio_articulo`;
- las puertas de tie.ava, que toman las cifras de `PRECIO_*` (`ctaHC`, `tienda.mjs:98`).

Ningún texto `tie.ava.*` lleva cifra.

**En la base real (4-dic):** `db push --remote` aplicado. La fila mínima dio 12000 · 30000 · 18000 · 12 bases, y «TIE-1b · verificación» dio 23/23 PASA y quedó guardada.

**La prueba C corrió con los precios viejos** (§8). Para repetirla con los nuevos, ver §9.3.

## 5 · Tramo L · La lámina y la tabla de huecos

La lámina se montó sobre la app real con el mando `?ava=`, que ya está retirado (§1). Victor selló:
- la tabla de huecos;
- V2, el estante;
- V3, la vitrina, con el ajuste L-1;
- V4, la inicial con Δ = 0;
- la vista en el S25.

**Decisiones del rector:**

| Punto | Decisión |
|---|---|
| 4 | El icono de persona de la barra y de la hoja del ⚙ es la «inicial» de esos dos huecos |
| 5 | La victoria usa el mini-perfil propio; no hay hueco nuevo |
| 6 | El A1 llena la cuadrícula del perfil: primero la inicial, luego los comprados (tocar = usar), y «+» en las celdas que sobran, que abre el estante. La geometría no cambia |
| 7 | Manda la regla «nunca más chica que el hueco × DPR» |
| 8 | Los animados de 256 se aceptan |
| 9 | El conmutador Estático / Animado sale siempre |
| L-1 | La vitrina mide 160 px CSS en teléfono y 200 en PC, con el corte `(orientation: landscape) and (min-height: 601px)`. El hueco reserva su caja, y el animado de 256 se pinta a 102 dentro (`ANIMADOS_512` vacía). El botón anclado se mueve 0 px en los 56 casos medidos |

**Por eso INV-95 nombra nueve huecos, no seis.** La tabla del A1 da el tamaño en px CSS, con `→` hacia el archivo que eligió el navegador (`currentSrc`):

| Hueco | 1920×1080 a DPR 1 | 412×915 a DPR 3 | 915×412 a DPR 3 | 360×640 a DPR 1 |
|---|---|---|---|---|
| barra del lobby | 52,2 → 128 | 35,8 → 128 | 35,8 → 128 | 31,3 → 128 |
| hoja del ⚙ | 52,2 → 128 | 35,8 → 128 | 35,8 → 128 | 31,3 → 128 |
| perfil, cabecera | 102 → 128 | 72 → 256 | 72 → 256 | 72 → 128 |
| perfil, fila «Avatar» | 38,4 → 128 | 26,4 → 128 | 26,4 → 128 | 26 → 128 |
| perfil, cuadrícula | 80,4 → 128 | 56,4 → 256 | 58,9 → 256 | 63,3 → 128 |
| fila de Rankings | 34,7 → animado | 34,7 → animado | 34,7 → animado | 34,7 → animado |
| mini-perfil (Rankings, sala, victoria) | 72 → animado | 72 → animado | 64 → animado | 72 → animado |
| silla de la sala de espera | 41 → 128 | 28,2 → 128 | 26,7 → 128 | 23,3 → 128 |
| victoria (su mini-perfil) | 72 → 128 | 72 → 256 | 64 → 256 | 72 → 128 |
| estante de la tienda | 56 | 56 | 56 | 56 |
| vitrina de la tienda | 200 → 512 | 160 → 512 | 160 → 512 | 160 → 512 |

- «→ animado» es el archivo de 256 del sembrado de Chamo_Pro.
- **Con la inicial, las 36 cajas** (9 huecos × 4 tamaños) dan **Δ = 0 contra `05f41d1`**, medido en un worktree de `05f41d1` con su propio servidor de desarrollo.
- La lámina midió además 390×844, 1024×768 y 1366×768 (`laminas/tie1b-ii`, ya borrada). Allí la regla de archivos es la misma.

## 6 · Tramo A1 · El núcleo, el componente y los huecos (→ commit b)

| Archivo | Líneas | Qué hace |
|---|---|---|
| `src/hooks/avataresCore.js` (nuevo, entrada) | 129 | Ver la lista debajo de esta tabla |
| `src/hooks/useAvatares.js` (nuevo) | 124 | Ver la lista debajo de esta tabla |
| `src/lib/controlAvatares.js` (nuevo) | 14 | El canal sobre `crearControlCosmetico` con `tipo: 'avatar'` |
| `src/lib/controlCosmetico.js` | +14 | `catalogo.piel` opcional (:28), que solo usa el avatar |
| `src/lib/avatarUrl.js` (nuevo) | 26 | `urlAvatar` (:18), que da `/avatares/<base>_<tono>_<px>.webp` o la URL pública de Storage; `srcsetAvatar` (:26); y `fijarFuenteAnimados` (:15), la puerta del bypass |
| `src/components/Avatar.jsx` (nuevo) + `src/styles/avatar.css` | 58 + 11 | Ver la lista debajo de esta tabla |
| Los huecos | — | `BarraSuperior.jsx:166`, `HojaContenido.jsx:156`, `MiniPerfil.jsx:151`, `Perfil.jsx:74` (cuadrícula, con `celdasPerfil` en :59), `:210` (cabecera) y `:230` (fila), `Rankings.jsx:126` (lo pide en :208), `SalaEspera.jsx:659` (lo pide en :177) |
| `src/App.jsx` | :415-425 | Crea el canal y lo enchufa con la API de avatares (la imitada con el bypass). Si ya hay un canal enchufado, lo reutiliza (desviación 19) |
| `src/dev/billeteraFalsa.js` + `src/dev/animadosLocales.js` (nuevo) | +53, 13 | Ver la lista debajo de esta tabla |
| `scripts/testClavesAlmacen.test.js` | — | 25 claves y 19 accesores (INV-12) |

**`avataresCore.js`:**
- `desdeInventarioAvatares` (:19);
- `pielCompartida` (:33): una piel por base, como el paso 8½ y `elegir_tono`;
- `esHecho` y `paraPintar` (:54, :63): el pendiente se deriva y se pinta estático;
- `estadoBase` (:98): sin, estático, animado o pendiente;
- `celdasPerfil` (:116).

**`useAvatares.js`:**
- el almacén (:23) y `useAvatares` (:45);
- el enchufe del canal (:54);
- `cargarHechos` y `useHechos` (:70, :83): una sola lectura por carga;
- `useAvatarPropio` (:90);
- `useAvataresDe(nombres)` (:102): una llamada por carga de la lista, y después solo los nombres nuevos.

**`Avatar.jsx`:**
- Sin avatar, pinta la `inicial` de cada hueco, con el mismo DOM de hoy.
- Con avatar, pinta un `<img>` con `srcset` 128/256/512. `sizes` es el `offsetWidth` medido, no el rect, por el `scale` de entrada.
- El animado lleva un solo `src`.
- `loading="lazy"` salvo en la barra, la cabecera del perfil y la vitrina.

**`billeteraFalsa.js` y `animadosLocales.js`:**
- Los mandos `?tie=ava-comprado`, `ava-pendiente` y `ava-animado`.
- Los avatares de nueve sembrados para Rankings y la sala.
- `simulacionAvatares()`, detrás de la puerta DEV/bypass.
- Los animados locales desde `salida-storage/`, cargados con `import()`. No llegan a `dist/`.

### La tienda (→ commit c)

- **`src/hooks/tiendaCore.js`:**
  - «Avatares» sale de «Pronto» (:18);
  - `vistaAvatar` (:141) da el artículo del nivel elegido, su piel, el precio que cobrará el servidor, la mejora, el pendiente, lo que se pinta y el `cta`;
  - `filasAvatares` (:170).
- **`src/screens/Tienda.jsx`:**
  - `ListaAvatares` (:243): 12 filas con el disco de 56, el nombre, la línea de estado y precios, y «✓ En uso», «Usar» o «Comprar»;
  - la vista (:383);
  - la piel y el nivel (:421, :426);
  - comprar y «Usar» con el artículo del nivel (:428);
  - la vitrina (:514).
- **`src/components/VitrinaAvatar.jsx`** (87 líneas) **y `src/styles/vitrinaAvatar.css`** (70 líneas): la V3 con el ajuste L-1, que es CSS aditivo sin `!important`.
  - El hueco reserva 160/200, y `.is-256` pinta el animado a 102.
  - El conmutador y las cuatro pieles miden 44 px.
  - La línea de la ficha muestra el pendiente, el precio, «Comprado» o «Mejorar a animado».
- **`src/config/textos.tie.es.js`:** 26 textos `tie.ava.*`, con los 12 nombres. Viajan en el trozo de la Tienda (INV-84).
- **`scripts/testTapetes.test.js`:** «Pronto» queda solo en Premium.

## 7 · El arnés y el peso (→ commit d)

### 7.1 · Las puertas nuevas y su rojo controlado

| Modo | Puertas | Qué mide | Control rojo |
|---|---|---|---|
| `diagDSK ava` (5173 con bypass, ~100 s; `scripts/tie/ava.mjs`, 307 líneas) | **ava.caja** | Δ = 0 de cada hueco con la inicial y con el avatar puesto. La cuadrícula del perfil se compara celda a celda; filas, sillas y celdas de una lista, a 0,05 px | `AVA_CONTROL=caja`, un margen de 3 px: ava.caja ✗, 24 fallos |
| | **ava.dpr** | `currentSrc` ≥ hueco × DPR en los cuatro tamaños | `AVA_CONTROL=dpr`, que recorta el `srcset` a 128: ava.dpr ✗, 10 fallos (el perfil de 68 px a DPR 3 pide 204 y le llega 128) |
| | **ava.pendiente** | El pendiente se pinta estático, y la vitrina dice «hasta 72 h» | — |
| | **ava.mesa** | `?pvp=turno-propio&n=3&tie=ava-animado`: ningún `img.av-img` en la mesa, y los óvalos (`.opp-panel` + `.player-bar`) intactos | — |
| `diagDSK tienda` (4173, ~2 min) | **tie.ava** | Ver la lista debajo de esta tabla | `TIE_CONTROL=ava-vitrina`, el hueco a 150: tie.ava ✗, 6 fallos |

**Lo que mide tie.ava:**
- El estante, con doce filas, las zonas de 44 y los solapes.
- La vitrina de Carmen: 200 en PC y 160 en el resto, sin moverse al pasar a «Animado».
- Cuatro casos contra el banco imitado:
  - **mejora** de Carmen t3, por la diferencia: el pendiente de 72 h y «¡Listo! Carmen es tu avatar»;
  - **animado** de Claudio sin el estático, por el precio entero: el banco crea las dos filas;
  - **piel** de Marisela, gratis: cambian las dos filas y la barra;
  - **usar** desde la fila.

**Registro del modo:** `diagDSK.mjs`, `nucleo.mjs` (`ava`) y `orquestaCore.mjs` (`ava` corre suelto en `completo`, con tope de 10 min).

**Los cambios en `tienda.mjs`:**
- los estantes con Premium como único «Pronto»;
- tie.contraste, que ahora desplaza la fila de estantes hasta el final (desviación 21).

**`scripts/cap/capMesa.mjs`** contesta `avatares_hechos` y los animados de Storage.

**`scripts/testAvatares.test.js`**: 40 pruebas en 8 secciones:
1. el catálogo;
2. el cliente igual al SQL;
3. el banco imitado: mejora, 8½ y `elegir_tono`;
4. el núcleo;
5. el canal;
6. el estante, la vitrina y los textos;
7. INV-95: `<Avatar` solo en sus siete archivos, y la mesa sin él;
8. las rutas: los 144 archivos existen.

### 7.2 · Resultados (STOP-A1, más lo vuelto a correr en S2)

| Vara | Resultado |
|---|---|
| `diagDSK ava` | **VERDE** (~100 s); los dos controles salen rojos |
| `diagDSK tienda` | **VERDE**: 13 veredictos con tie.ava; el control sale rojo. **Repetida tras S2** con las cifras nuevas: verde, 124 s, aislamiento verde |
| `diagDSK rnk`, `cfg`, `luz` | **VERDES** |
| `diagDSK tab` | No se corrió: no cambió ningún CSS de la mesa |
| `npm test` | **3.386/3.386** |
| `eslint .` | 0 |
| `npm run guiones` | **VERDE**: 28 migraciones, 20 guiones × 2 pasadas, med_consultas 16/16 |

### 7.3 · El peso (`1.8b`)

| | Cable | JS | Crudo |
|---|---|---|---|
| `05f41d1` | 180,9 KiB | 152,2 | 653,5 |
| Árbol de la 1b-ii (A1 y tras S2) | 183,5 KiB | 154,8 | 660,1 |
| **Δ** | **+2,6 KiB** | +2,6 | +6,6 |

Verde bajo el techo de 200 (INV-30). La ficha esperaba unos 0,5 KiB (desviación 23): la barra necesita el canal entero, no solo `Avatar.jsx`. Eso es el catálogo, el núcleo, la API de `avatares_de`/`avatares_hechos` y `avatarUrl`. Los nombres viajan en el trozo de la Tienda.

## 8 · Pruebas de Victor (STOP-A2)

| Prueba | Dónde | Resultado |
|---|---|---|
| **A** · PC con bypass | `npm run dev` → 5173, con `?tie=sin-saldo`, `ava-comprado`, `ava-pendiente`, `ava-animado`, `?pvp=final-todas&tie=ava-comprado` y `?sal=espera-nombres&tie=ava-animado` | **100 %** |
| **B** · S25 por túnel con `test1976`, sin comprar | `npm run build` → `npx vite preview --host` → `cloudflared tunnel --url http://localhost:4173` | **100 %** |
| **C** · cuenta desechable `pruebaavatar` con servidor real | `ajuste_admin` de 50.000 HC, corrido una vez y sin guardar | **100 %** |

**Recorrido de C, en el S25:**
1. Carmen estática, y la piel a t3.
2. La mejora.
3. Jennifer animada directa, que quedó pendiente.
4. «No te alcanza» con Omar.
5. La mesa de 2 contra las IAS, sin cambio.
6. La sala de espera con el Motorola (`ticotest2022`).
7. La consulta TIE · 01 con el pedido f02 t1.
8. «Eliminar cuenta».
9. `MED · 13`, todo OK.

**C corrió con los precios viejos.** El libro quedó en −7.500 −12.500 −20.000, y Omar no alcanzaba con 10.000. Los precios nuevos (§4) llegaron después del STOP-A2.

**Hallazgo A2-1, fuera de esta sub-tanda, sin tocar.**
- **Dónde:** en la pantalla «Saliste de la mesa» de la mesa entre personas.
- **Qué pasa:** la X de arriba abre el diálogo «¿Dejar la mesa?», y su botón rojo deja la pantalla igual.
- **Qué debe pasar:** lo mismo que «Salir de la mesa», porque el asiento ya está abandonado.
- **Cuándo:** se arregla como arreglo corto propio después del push.

## 8bis · Tramo A3 · Vender el animado (sellado por Victor tras el STOP-C1)

Solo cliente, mismo frente; el servidor no cambia. Entró después del visto bueno al mapa y antes de los commits.

**1 · La ficha de la vitrina** (`vistaAvatar().venta`, `.nota72` y `.produccion`; `VitrinaAvatar.jsx`). En el A3 era un texto vendedor solo para el tono sin animar («¿Te gustaría…?»). El **ajuste A3-1** de Victor lo cambió por la venta de «un precio, los cuatro tonos», con el 72 h solo como nota del tono que se mira. El género sale de `AVATARES[base].sexo`.

| Mientras no se tiene ese nivel | Texto |
|---|---|
| Estático | «Llévate a Jennifer con sus cuatro tonos de piel.» |
| Animado, tono mirado hecho | «Llévate a Carmen animada con sus cuatro tonos de piel.» |
| Animado, tono mirado sin hacer | la misma frase + «Este tono aún no está animado: lo recibirás en un máximo de 72 horas.» |
| Mejora (tiene el estático) | «Dale vida a Carmen: sus cuatro tonos de piel, animados.» + la misma nota si aplica |
| **Después de comprar** (sin cambio) | «Animada en producción · lista en máximo 72 h» / «Animado … listo …» si el tono no está hecho |

La venta y la nota van cada una en su renglón, centradas. Debajo siguen el precio y, en la mejora, «Mejorar a animado». La fila del estante conserva su «Animado en producción · hasta 72 h» (`tie.ava.pendiente`).

**1bis · La caída al estático (A3-1).** Si el animado no carga (`onError`: falta el archivo en Storage, o falla la red), `Avatar.jsx` cae al estático del mismo tono, que viaja con la app, y marca `data-avatar-caido`. Así lo hacen los nueve huecos, la vitrina y el recibo: nunca queda un círculo vacío. La vitrina y el recibo (`AvatarGrande`) lo pintan entonces lleno, a 200/160, y no a 102. Con el mando `ava-recibo-animado-n`, el tono de mentira de Carmen se ve estático.

**2 · El recibo** (`tiendaCore.reciboAvatar` y `clavesRecibo`, `ReciboAvatar` en `VitrinaAvatar.jsx`, el estado `recibo` de la ventana en `Tienda.jsx`).
- Es el estado de éxito de la ventana de compra, inmediato al `'ok'`. Sustituye, solo en el avatar, al aviso «¡Listo! … es tu avatar» del pie; la clave `tie.ava.listo` se retira.
- Se toma de la vista **de antes** de pagar: nivel, piel elegida y si era la mejora.
- Pinta el avatar en esa piel: animado si el tono está en `avatares_hechos`, estático si no. Usa el mismo hueco que la vitrina: 160 px en teléfono, 200 en PC, y el animado de 256 a 102 dentro.
- **El halo dorado** es sombra sobre `.tie-ven.tie-ven-recibo`. Repite primero la sombra de la ventana, así que no mueve ninguna caja. Late cada 2,4 s y se queda quieto con `prefers-reduced-motion`. El CSS es aditivo en `vitrinaAvatar.css`, sin `!important`.
- Un solo botón, «Cerrar» (`lob.eliminar.cerrar`, reutilizado), con el foco. Escape y el velo también cierran.
- **Los textos** (`textos.tie.es.js`) son un titular por caso y género y, en el animado y la mejora, la línea de los tonos ya hechos **de la base** (0–4), juntos con un espacio:

  | Caso | Texto |
  |---|---|
  | estático | «¡Listo! Carmen es tu avatar. Disfruta desde ya de sus cuatro tonos de piel.» |
  | animado, 0 hechos | «¡Listo! Jennifer animada es tuya. Disfruta desde ya de sus cuatro tonos de piel; sus cuatro animaciones las recibirás en un máximo de 72 horas.» |
  | animado, 1 | «… y de la animación que ya está lista; las otras tres las recibirás en un máximo de 72 horas.» |
  | animado, 2 | «… y de las dos animaciones que ya están listas; las otras dos las recibirás …» |
  | animado, 3 | «… y de las tres animaciones que ya están listas; la otra la recibirás …» |
  | animado, 4 | «… y de sus cuatro animaciones.» |
  | mejora | Los mismos, con «Carmen ahora es animada» en vez de «Carmen animada es tuya» |

**3 · Los cuatro tonos se producen** (decisión de Victor del 4-dic). `supabase/consultas/tie_01_pedidos.sql` da ahora una fila por cada tono de la base de un animado comprado que no esté en `avatares_hechos`, con `comprado_en` y `vence_en` del pedido. Las columnas y la cabecera son las mismas, salvo las «Definiciones» y el «USO». La prueba con filas fabricadas (`consultasCore`) pasa de 1 fila a 7: f01 t2·t3·t4 (20 h) y f02 t1…t4 (10 h). El pendiente de pantalla se sigue derivando por tono.

**4 · El arnés y las pruebas.**
- **tie.ava** (`diagDSK tienda`) suma los recibos:
  - en la mejora (1 hecho) y el animado de Claudio (1), que antes esperaban el aviso;
  - y en cinco casos nuevos: estático, animado con 0 y con 4 hechos, mejora con 0 bajo `prefers-reduced-motion`, y el recibo en 360×640 y en 915×412;
  - y, con el A3-1, la **caída**: Jennifer t1 marcada hecha sin archivo (404). La vitrina, el recibo y la barra pintan `f02_t1_s`, cargado y lleno (200), con `data-avatar-caido`.
- En cada recibo comprueba:
  - lo pintado y que cargó;
  - el hueco: 200, o 160 en el teléfono; y el círculo de dentro, igual al hueco, o 102 si es un animado de 256;
  - el texto exacto;
  - el halo y su animación;
  - el foco en «Cerrar»;
  - la ventana entera dentro de la pantalla: en 915×412 ocupa 20 → 392 de 412.
- Comprueba también los dos estados de la ficha de la vitrina.
- **Rojo controlado:** `TIE_CONTROL=ava-recibo` quita el halo y pone tie.ava en rojo, en los ocho recibos.
- **Los textos** están en `textos.test.js`, el núcleo en `testAvatares` y TIE · 01 en `consultasCore.test.js`.
- **Los mandos de la prueba A**, en `billeteraFalsa`: `?tie=ava-recibo-estatico`, `-animado-0`, `-animado-n`, `-animado-4`, `-mejora-0`, `-mejora-n` y `-mejora-4`. Se sondearon los siete en 5173.

### 8ter · Ajuste A3-2 · La cuadrícula del perfil abre la vitrina

Victor pidió los tres gestos de la cuadrícula del perfil. No hay texto nuevo y la geometría no cambia.

| Gesto | Qué hace |
|---|---|
| Tocar un personaje comprado | Lo pone en uso, como antes |
| Tocar el del ✓ | Abre su vitrina en la tienda (estante Avatares), con su nivel y su piel en uso seleccionados |
| Tocar el «+» | Abre el estante Avatares, como antes |

- **El cableado:** `Perfil.jsx` llama a `onVitrina(base)`. `App.jsx` hace `abrirTienda('avatares', base)`, y `Tienda.jsx` arranca con `abierto = { tipo: 'avatar', id }` gracias a la nueva prop `avatarInicial`. `vistaAvatar` ya toma el nivel y la piel en uso, así que no hizo falta más lógica.
- **La puerta `ava.perfil`** (`diagDSK ava`, en 412×915 y 1920×1080) comprueba:
  - usar a Omar (✓, y las ocho cajas de la cuadrícula iguales antes y después);
  - que el ✓ de Omar abre `m01` en Estático y piel 1;
  - que el ✓ de Carmen animada (`?tie=ava-animado`) abre `f01` en Animado y piel 1, y se mueve;
  - que el «+» abre el estante sin vitrina.
- **Rojo controlado:** `AVA_CONTROL=perfil` pone rojos los dos gestos de la vitrina; usar y el «+» siguen verdes.

## 9 · Desviaciones, taller, v1.6 y tiempo

### 9.1 · Desviaciones y decisiones

Están todas contadas en su STOP y aceptadas por el rector, salvo las del corte (§10), que se declaran aquí.

**Tramo X**
1. El umbral de la caja es **alfa > 16**: con alfa > 0, unas motas del recorte inflaban la caja.
2. La normalización usa **una sola escala**.
3. Se añadió la bandera `--sin-normalizar`. f01_t3 queda sellada sin normalizar como valor por defecto (`SIN_NORMALIZAR_SELLADO`).
4. `medidas.json` y `salida-storage/` están en `.gitignore`, en el commit (a).

**Tramo S**

5. `avatares_de` busca **por nombre** (`text[]` → `username`) y no por `uuid[]`, como decía la ficha (decisión (b) del rector).
6. Se tocó un guion sellado, `tie1b_verificacion.sql`, en A12 y B3. Afirmaban que `avatares_hechos` estaba cerrada al cliente, y `guiones` aplica todas las migraciones antes de correr los guiones.
7. `search_path = ''` en vez de `public`. Es la convención del repo.
8. El `grant` va también a `service_role`.
9. Los dos guiones nuevos se declaran en `guionesCore.mjs` y su prueba.
10. `avataresApi.test.js` va junto al módulo.
11. El `rpc()` del banco imitado convierte una excepción en `error`, como hace PostgREST.
12. **En el Editor, la verificación se corre en dos mitades** (§3; decisión del rector).

**Tramo L**

13. El mando vivía en tres archivos de `src/dev/` y no en `bancoImitado.js`, y no tenía la puerta DEV/bypass, para que el S25 lo viera en `preview`. Ya está borrado.
14. **Nueve huecos, no seis.** El perfil tiene tres círculos (cabecera, fila y cuadrícula), la hoja del ⚙ tiene uno, y la victoria es el mini-perfil (puntos 5 y 6).
15. En un monitor de DPR ≥ 2,5, la regla 7 da el 512 a la cabecera y a la cuadrícula del perfil, contra «512 solo para la vitrina» de la ficha. En el S25 el 512 solo sale en la vitrina.
16. Los animados de 256 se aceptan (punto 8). La vitrina, de 160/200 por L-1, pinta el animado a 102 en el centro.
17. El conmutador sale siempre (punto 9), no solo «cuando los dos existen».
18. La vitrina mide 160/200 (L-1), no 102 como decía la ficha.

**Tramo A1**

19. **`Avatar.jsx` recibe `avatar={base,tono,nivel}` e `inicial`,** no `id/tono/nivel/px`. `sizes` sale del ancho medido.
    - El `alt` va vacío en los huecos que ya son `aria-hidden`.
    - El fondo, mientras carga, es el del hueco de hoy.
20. **StrictMode llama dos veces al inicializador de `useState` de App.**
    - `enchufarAvatares` se quedaba con un canal distinto al de la tienda, y la barra no cambiaba al comprar.
    - Ahora App reutiliza `canalAvatares()`.
21. **tie.contraste desplaza la fila de estantes hasta el final.**
    - Lo tenue que medía era el chip «Pronto» de Avatares; en el teléfono solo queda Premium, fuera de la vista.
    - El producto no cambia.
22. **Dos rutas nuevas en `contextoCap`:** `avatares_hechos` y los animados de Storage. Estos se sirven desde `salida-storage/` (§9.2).
23. **El `1.8b` sube 2,6 KiB, no unos 0,5** (§7.3).
24. **Tolerancia de 0,05 px entre las cajas de una misma lista.** Los discos ya varían en la centésima por el reparto de la rejilla. La comparación de cada hueco con la inicial va a 0,01 y da 0.

    Otras dos diferencias con la ficha:
    - `diagDSK ava` mide cuatro tamaños: 1920×1080, 412×915 a DPR 3, 915×412 a DPR 3 y 360×640. La lámina ya cubrió los siete.
    - `textos.test.js` no cambió en A1: los textos `tie.ava.*` los cubría `testAvatares` §6. Los del A3 sí están en `textos.test.js` (§8bis).

**Tramo S2**

25. **El guion de datos `tie1b_datos_verificacion.sql` también cambió,** no solo la fila A3 del sellado.
    - D3, D4, D5 y D8 llevaban las cifras escritas.
    - Su cuenta sube de 60.000 a 80.000 HC, porque las compras suman 67.500.
26. Las puertas de tie.ava toman las cifras del catálogo (`PRECIO_*`), y `testAvatares` §2 ata el catálogo a la última definición de `precio_articulo`.
27. Las cifras viejas se quedan en los comentarios de `20261203150000_tie1b_tienda.sql`, que es historia publicada.

**El corte de los commits (§10)**

28. **`src/dev/billeteraFalsa.js` y `src/dev/animadosLocales.js` van en (b), no en (d).** `App.jsx` (b) importa `simulacionAvatares`; sin ellos, (b) no construye.
29. **`src/dev/bancoImitado.js` va entero en (s).**
    - Lo pedía la ficha para (s) («los mocks del banco») y para (b).
    - Es el contrato del banco: `avatares_de`, `avatares_hechos`, el precio, la mejora 6½ y la piel 8½.
    - Lo prueba `avataresApi.test.js`, que va en (s).
30. **`scripts/avatares/README.md` va en (e),** con los documentos (§5 de la ficha). El resto de `scripts/avatares/` va en (a).

**Tramo A3 (§8bis)**

31. **«1–3 hechos» va con números en letra y sin el «1».** Son tres textos completos, uno por n: «de la animación que ya está lista; las otras tres…», «de las dos animaciones… las otras dos…» y «de las tres animaciones… la otra la recibirás…». La plantilla literal, «la(s) <n> animación(es)… la(s) otra(s) <4−n>», daría «de la 1 animación» y «la otra 1». Las letras siguen el «cuatro» del resto del texto.
32. **El recibo se cierra con «Cerrar»**, el texto ya existente de la entrada (`lob.eliminar.cerrar`), porque la ficha no nombraba el botón. Escape y el velo también cierran.
33. **El aviso del pie «¡Listo! … es tu avatar» se retira** en el avatar, junto con su clave `tie.ava.listo`, porque el recibo lo sustituye. Tapetes y reversos conservan el suyo.
34. **La fila del estante conserva «Animado en producción · hasta 72 h».** El punto 1 nombra solo la vitrina.
35. **Los mandos `ava-recibo-*` van en `billeteraFalsa.js` (b)**, como los demás mandos `?tie=`, y no en (c). Siembran inventario y hechos con `marcarHecho` del banco (s), y no importan nada de (c). Los hechos de más son falsos. Por eso, con la piel 1, el recibo de Carmen pinta su animado real (f01 t1).
36. **El corte crece en cuatro archivos ya versionados.** `supabase/consultas/tie_01_pedidos.sql`, `scripts/eco/consultasCore.mjs` y `consultasCore.test.js` van en (s), y `src/config/textos.test.js` en (c) (§10).
37. **(A3-1) La ficha conserva el precio y «Mejorar a animado» debajo de la venta.** El ajuste no los nombraba; la venta dice «un precio» y la cifra está a la vista.
38. **(A3-1) Hallazgo de la puerta nueva: el círculo del recibo medía 204 en un hueco de 200.** El recibo va en un portal sobre `body`, fuera del `border-box` de `.sal` (salas.css §0.1), y el borde de 2 px se sumaba. Se arregló con un `box-sizing` acotado a `.tie-ava-recibo` en `vitrinaAvatar.css`. Ahora todos los recibos comprueban el círculo y no solo el hueco. Estaba en el A3 que Victor ya había mirado.
39. **(A3-1) El 404 provocado del caso «caída» es ruido declarado** (`ruido: /status of 404/`), como el 503 del caso de error. No cuenta para `consola`.
40. **(A3-2) La inicial en uso (✓) no hace nada,** como antes, porque no tiene vitrina.
41. **(A3-2) «Avatares en la tienda» es un rótulo, no un botón** (`<p>` sin acción desde la 1b-ii A1). Abrir el estante lo hace el «+». No lo cambié: el ajuste decía «siguen abriendo» y hacerlo botón sería un gesto nuevo.
42. **(A3-2) Volver desde la vitrina abierta por el ✓** lleva al estante Avatares, y de ahí al perfil. Es la regla de la tienda: «desde un artículo, a su estante».
43. **(A3-2) `App.jsx` y `Perfil.jsx` se parten entre (b) y (c).**
    - Llevan los huecos del avatar (A1, en (b)) y el gesto A3-2, que va en (c) según el mapa del rector.
    - En (b) van en una versión intermedia, sin los tres trozos del gesto en cada archivo: el `avatar` de `abrirTienda`, `onVitrinaAvatar` y `avatarInicial`; y `onVitrina`, su `onClick` y su comentario.
    - En (c) van completos.
    - En git, la versión intermedia entra por `update-index --cacheinfo`, como el `testTapetes` de la 1b-i.

### 9.2 · Para el taller del arnés

1. **El enigma del Editor** (§3). El guion entero de `tie1b_avatares_verificacion.sql` devuelve «No rows returned» en el SQL Editor, y sus dos mitades, no. No se encontró la causa en una ronda de cortes.
2. **La dependencia de `scripts/avatares/salida-storage/`.** Está fuera de git y la leen dos cosas:
   - **en 5173**, `src/dev/animadosLocales.js`, para los animados del bypass. Sin la carpeta manda la URL real de Storage, que sale del aislamiento;
   - **en 4173**, `contextoCap`, para los animados de Storage. Sin la carpeta contesta 404.

   En un clon limpio, las puertas que esperan un animado salen rojas por instrumento: la vitrina animada de tie.ava, el caso **animado**, `ava.mesa` y los mini-perfiles con Chamo_Pro. **Salidas posibles:**
   - llevar los 6 WebP a una carpeta de fijos del arnés en git (3,3 MB);
   - pedirlos al bucket público una vez y guardarlos en caché;
   - que el arnés los sustituya por un WebP sintético.
3. **tie.contraste depende de que quede un estante «Pronto».** Cuando la 1b-iii abra Premium, en el teléfono no quedará nada tenue que medir, y hará falta otra muestra de texto tenue.
4. **Chromium no cambia a un candidato más chico del `srcset`** una vez cargado uno grande. Por eso bajar `sizes` no sirve de control, y el control `dpr` recorta el `srcset`.

### 9.3 · Para la Tienda v1.6 (se escribe en la 1b-iii)

- **Dos artículos por personaje:** `<base>` (estático) y `<base>.animado`.
  - **12.000 · 30.000**, y la mejora = la diferencia (**18.000**), que cobra `comprar_articulo`.
  - Comprar el animado sin el estático cobra el animado entero y crea las dos filas; el estático queda fuera de uso y con la misma piel.
  - Precios del 4-dic, por la decisión de Victor de §4.
- **El tono `t1…t4` es gratis** por `elegir_tono`, y hay **una piel por base**: el cambio va a las dos filas.
  - Una mejora sin tono pedido toma la del estático.
  - Con tono pedido, el estático pasa a ese tono.
- **`inicial`** es el gratis. En la barra y la hoja del ⚙ es el icono de persona; en los demás huecos, la letra. Volver a ella es «Usar».
- **Los animados bajo pedido tardan 72 h.**
  - «Pendiente» se deriva: animado comprado y su `(base, tono, 'a')` ∉ `avatares_hechos`, que el cliente lee desde la 1b-ii.
  - Mientras está pendiente, se pinta el estático.
  - Victor lo marca hecho en el SQL Editor (TIE · 01).
  - **Un animado comprado se produce en los cuatro tonos** (decisión del 4-dic, A3): TIE · 01 da una fila por tono sin hacer de esa base.
- **Vender el animado (A3).**
  - La vitrina vende «un precio, los cuatro tonos» («Llévate a …», «Dale vida a …»), con la nota de 72 h solo si el tono mirado no está animado. Después de comprar, el tono sin hacer dice «… en producción · lista/o en máximo 72 h».
  - Un animado que no carga cae al estático del mismo tono, en todos los huecos.
  - Pagar deja la ventana en su **recibo**: el avatar en la piel elegida, un halo dorado y el texto de los tonos y las animaciones ya listas (§8bis).
- **Las imágenes:** estáticos en `public/avatares/` a 512/256/128, por `srcset` con la regla «nunca más chica que el hueco × DPR». Animados en Storage (bucket `avatares`, `animados/`), a 256. `ANIMADOS_512` en `avatares.js` para cuando haya animados de 512.
- **Nueve huecos y nunca la mesa (INV-95).**
  - El estante: disco de 56.
  - La vitrina: 160 en teléfono y 200 en PC, con el conmutador siempre y cuatro muestras de piel de 44.
  - El perfil: cuadrícula con la inicial, los comprados y «+».
- **El avatar de los demás** llega por `avatares_de(nombres)`, una llamada por carga de pantalla.
- **La receta de la prueba C con los precios nuevos.** Para repetir «No te alcanza» al final, el saldo debe quedar entre 60.000 y 71.999; por ejemplo, un `ajuste_admin` de **70.000**:

  | Paso | Cobro | Queda |
  |---|---|---|
  | Carmen estática | −12.000 | 58.000 |
  | La mejora | −18.000 | 40.000 |
  | Jennifer animada directa | −30.000 | 10.000 |
  | Omar estático | 12.000 | «No te alcanza» |

### 9.4 · Tiempo real por tramo

Horas de Victor (UTC−6), sacadas de las marcas del registro de la sesión:

| Tramo | Ventana | Claude Code |
|---|---|---|
| T-0 (sonda del servidor) | → 18:30 del 3-dic | ~10 min |
| X + S, primera pasada | 18:41 → 19:05 | 24 min |
| S rehecho con la opción (b) | 19:25 → 19:30 | 5 min |
| El enigma del Editor (cuatro rondas) | 19:50 → 20:18 | ~10 min. El resto fueron las pruebas de Victor en el Editor |
| L | 20:25 → 20:47 | 22 min |
| L-1 | 21:21 → 21:27 | 6 min |
| A1 | 21:34 → 22:41 | 67 min (tope 90) |
| A2 (pruebas de Victor) | 22:41 → 07:17 del 4-dic | — |
| S2, más el punto 3 | 07:17 → 07:28 | ~11 min |
| C1 (limpieza, informe, README, sonda del corte) | 07:48 → ~08:10 | ~22 min |
| A3 (vender el animado) | 08:15 → ~08:40 | ~25 min (tope 45) |
| A3-1 (la venta y la caída) | → ~09:10 | ~25 min |
| A3-2 (la cuadrícula del perfil) | → ~09:40 | ~20 min |

- **Suman unas 2 h 40 min hasta el S2**, contra un tope de 4 h 30.
- Los STOP-X/S y el STOP-L dieron estimaciones más altas que el registro: 35 + 15 y 55 min. Mandan las marcas.

## 10 · Mapa de commits (STOP-C1)

Son seis commits atómicos sobre `05f41d1`, con mensajes `TIE-1b 1b-ii-s:` y `-a:` … `-e:`. `respaldo-tie-1b` no se mueve (sigue en `6a5ca6b`) y el push es de Victor. Solo dos archivos se parten entre dos commits, `src/App.jsx` y `src/screens/Perfil.jsx` (desviación 43).

| Commit | Archivos |
|---|---|
| **(s) `TIE-1b 1b-ii-s:`** SQL | `supabase/migrations/20261204160000_tie1b_avatares.sql` (nuevo) · `supabase/migrations/20261204180000_tie1b_precios.sql` (nuevo) · `supabase/pruebas/tie1b_avatares_verificacion.sql` (nuevo) · `supabase/pruebas/tie1b_avatares_datos_verificacion.sql` (nuevo) · `supabase/pruebas/tie1b_verificacion.sql` · `supabase/pruebas/tie1b_datos_verificacion.sql` · `supabase/consultas/tie_01_pedidos.sql` (A3) · `scripts/eco/consultasCore.mjs` (A3) · `scripts/eco/consultasCore.test.js` (A3) · `scripts/eco/guionesCore.mjs` · `scripts/eco/guionesCore.test.js` · `src/lib/avataresApi.js` (nuevo) · `src/lib/avataresApi.test.js` (nuevo) · `src/dev/bancoImitado.js` |
| **(a) `-a:`** exportación | `scripts/avatares/exportar.mjs` (nuevo) · `scripts/avatares/exportar.test.js` (nuevo) · `package.json` · `package-lock.json` · `.gitignore` · `public/avatares/*` (144 WebP, nuevos) |
| **(b) `-b:`** núcleo, componente y huecos | `src/config/avatares.js` (nuevo) · `src/hooks/avataresCore.js` (nuevo) · `src/hooks/useAvatares.js` (nuevo) · `src/lib/controlAvatares.js` (nuevo) · `src/lib/controlCosmetico.js` · `src/lib/avatarUrl.js` (nuevo) · `src/components/Avatar.jsx` (nuevo) · `src/styles/avatar.css` (nuevo) · `src/components/BarraSuperior.jsx` · `src/components/HojaContenido.jsx` · `src/components/MiniPerfil.jsx` · `src/screens/Perfil.jsx` (sin el gesto A3-2) · `src/screens/Rankings.jsx` · `src/screens/SalaEspera.jsx` · `src/App.jsx` (sin el gesto A3-2) · `src/dev/billeteraFalsa.js` · `src/dev/animadosLocales.js` (nuevo) · `scripts/testClavesAlmacen.test.js` |
| **(c) `-c:`** tienda | `src/screens/Perfil.jsx` y `src/App.jsx` (el gesto A3-2: el ✓ abre la vitrina) · `src/hooks/tiendaCore.js` · `src/screens/Tienda.jsx` · `src/components/VitrinaAvatar.jsx` (nuevo) · `src/styles/vitrinaAvatar.css` (nuevo) · `src/config/textos.tie.es.js` · `src/config/textos.test.js` (A3) · `scripts/testTapetes.test.js` |
| **(d) `-d:`** arnés | `scripts/diagDSK.mjs` · `scripts/tie/ava.mjs` (nuevo) · `scripts/tie/tienda.mjs` · `scripts/cap/capMesa.mjs` · `scripts/arnes/nucleo.mjs` · `scripts/arnes/orquestaCore.mjs` · `scripts/testAvatares.test.js` (nuevo) |
| **(e) `-e:`** documentos | `docs/AJILEI_Invariantes_v1.0.md` · `scripts/avatares/README.md` (nuevo) · `docs/reportes/AJILEI_TIE-1b_Fase1b-ii_Informe_v1.0.md` (nuevo) |

Respecto a la ficha, el corte cambia en lo que cuentan las desviaciones 28 a 30. Tras el tramo A3 se suman cuatro archivos (desviación 36): el recibo y la vitrina van en (c), y la consulta TIE · 01, en (s). Los mandos `?tie=` siguen en (b), con `billeteraFalsa.js`. `AvatarGrande` va en (c), dentro de `VitrinaAvatar.jsx`. Las puertas nuevas de ava y tienda van en (d). El gesto A3-2 va en (c) (desviación 43).

**La tabla de abajo es la sonda del corte final, tras el A3, el A3-1 y el A3-2.** Ahora también pesa el `1.8b` tras cada build. La del STOP-C1, anterior al A3, daba de (s) a (e): 3.334, 3.344, 3.344, 3.344, 3.384 y 3.385 pruebas, todo verde.

**Cómo se probó, sin tocar el índice.** La sonda es un worktree de `05f41d1` en el scratchpad, con una unión a `node_modules` y una copia de `.env.local`. Sobre él se copian las letras una a una, y tras cada letra acumulada se corren `eslint .`, `vite build`, `npm test` y `npm run guiones`. Al terminar, el worktree se quita con la receta del §1.

| Árbol | eslint | build | `1.8b` (cable) | npm test | guiones |
|---|---|---|---|---|---|
| (s) | 0 | 0 | 180,9 KiB | 3.335 + 1 skipped | VERDE, 28 migraciones, 20 guiones × 2 |
| (a) | 0 | 0 | 180,9 KiB | 3.345 + 1 skipped | VERDE |
| (b) | 0 | 0 | 183,5 KiB | 3.345 + 1 skipped | VERDE |
| (c) | 0 | 0 | 183,6 KiB | 3.350 + 1 skipped | VERDE |
| (d) | 0 | 0 | 183,6 KiB | 3.393 + 1 skipped | VERDE |
| (e) | 0 | 0 | 183,6 KiB | 3.394 + 1 skipped | VERDE |

- **El «skipped» es `testBancoBandas`**, que necesita los 75 volcados que están fuera de git. En el árbol de trabajo pasa: 3.395.
- **Tras (e), la sonda es idéntica al árbol de trabajo** en los 54 archivos y en los 144 WebP del mapa, y no hay ningún archivo cambiado fuera del mapa: `git status` da 198 rutas. En (b), `App.jsx` y `Perfil.jsx` entran en su versión intermedia (desviación 43), y (c) los deja completos.
- **Ningún corte hubo que reordenar** después de la sonda. Los cambios respecto de la ficha (desviaciones 28, 29 y 43) se decidieron leyendo los `import` antes de correrla.
- **El `1.8b`** sube 2,6 KiB en (b) (§7.3) y 0,1 en (c): el recibo vive en `tiendaCore`, que la entrada ya carga. Siempre está bajo el techo de 200.
- **La tabla de esta sección es el único cambio del informe posterior a la sonda.** Es texto, y ninguna vara lo lee.
