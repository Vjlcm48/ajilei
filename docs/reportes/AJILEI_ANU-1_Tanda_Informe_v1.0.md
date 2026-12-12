# AJILEI · ANU-1 · La pausa de anuncio contra las IAS · Informe de la tanda v1.0 (cierre)

**Ficha:** `AJILEI_ANU-1_Tanda_v1.1.md` · **Base:** `main` = `78e4590` · **Diagnóstico:** `docs/reportes/AJILEI_ANU-1_Fase0_Informe_v1.0.md`.
**Estado (12-dic):** tramos A, R y B hechos. La migración `anu1` está aplicada por Victor y sus pruebas en la PC y en el S25 son conformes. Las varas de la tanda, en verde; las corridas largas de la noche dejaron dos rojos de instrumento, aceptados por Victor (§2.4). Ningún protegido abierto. Con el conforme de Victor al mapa, los siete commits locales (§7), sin push: lo hace Victor.

**Las tres decisiones del STOP-A (Victor y el rector, 11-dic), aplicadas:**

1. **El subtítulo de «Esta semana»**, entero y con la caja reservada (§3).
2. **El rojo de `humo`:** recableada la aserción vieja de `scripts/suma/suma.mjs`; `humo` en verde (§2.2).
3. **La desviación de `medicion_invalida`**, aceptada (§5, punto 1).

**Las decisiones del STOP-C (Victor, 12-dic), aplicadas:**

1. Los **22,3 px** que cede la lista en tableta y PC, aceptados (§5, punto 2).
2. La regla de APU-1 en **§8.8**, aceptada (§5, punto 8).
3. La fila de `u2`, corregida con las cifras reales (§2.4).
4. En las reglas de Mia, al insistir y al cerrar un insulto, «una sola frase» pasa a «una sola línea, de una o dos oraciones cortas». El banco queda idéntico (§1.3).
5. Conforme al mapa de §7.

---

## 1 · Qué se hizo

### 1.1 · Tramo A

| Parte | Archivos | Qué |
|---|---|---|
| Núcleo | `src/lib/anuncioIACore.js` + prueba (nuevos) | `CADA_MANOS_IA` = 7, `llevaPausaIA`, `vivosTrasAnte` y `relojALaVista`. Sin azar (INV-82, con un espía sobre `Math.random`). `vivosTrasAnte` se compara con `startHand` del motor. |
| Textos | `src/config/textos.anuncio.es.js` (nuevo) · `textos.pvp.es.js` · `textos.test.js` | Las cuatro claves comunes viven en la hoja nueva; la de la mesa entre personas las reexpande con los mismos nombres y textos. |
| Medición | Migración `20261211180000_anu1_eventos.sql`, guion `anu1_verificacion.sql`, `src/lib/anuncioIAMedir.js` + prueba, `med_15_pausa_ias.sql` (nuevos) · `med_13_vigilancia.sql` · `supabase/consultas/README.md` · `guionesCore` y `consultasCore` con sus pruebas · `src/dev/bancoImitado.js` | Los tres eventos de D-11, su validación, la consulta MED · 15 (de 14 a 15 consultas) y el banco imitado con la misma regla. |
| Pantallas | `AnuncioCuadro.jsx`, `PausaAnuncioIA.jsx`, `src/styles/anuncio.css`, `src/dev/pausaAnuncioDev.js` (nuevos) · `AnuncioPvP.jsx` · `GameTable.jsx` · `App.jsx` | La pieza común, la capa de la pausa, su gancho entre la recogida y `beginHand()`, la prop `premium` y el mando `?anu=cada:N` (DEV + bypass). `AnuncioPvP.jsx` usa la pieza común sin cambio visible. |
| Arnés | `scripts/anu/anu.mjs` (nuevo) · `comun`, `juego` + prueba, `autojuego`, `nucleo`, `orquestaCore`, `diagDSK` · `testDistSinMoldes` · `testEntradaLigera` | `diagDSK anu`, la bandera que apaga la pausa en los demás modos, `pausaReal()`, la causa `pausa-anuncio`, las huellas prohibidas en `dist/` y los seis archivos nuevos declarados fuera de la entrada. |

Archivos que la ficha no nombra y salen de un punto suyo: `PausaAnuncioIA.jsx`, `autojuego.mjs`, `nucleo.mjs`, `testDistSinMoldes.test.js`, `testEntradaLigera.test.js`, `supabase/consultas/README.md` y `textos.es.js` (ahí vive el subtítulo «De siempre»).

### 1.2 · Tramo R

- **«De siempre»:** «Lo que tienes hoy en Heptacoins.» (`textos.es.js`, `rnk.sub.fortunas`). Cabe en los siete tamaños medidos.
- **«Esta semana»:** el texto sellado, entero, en una caja reservada de dos líneas (tres en acostado). Construido tras la decisión 1 del STOP-A (§3).
- **Los grandes maestros** tiene claves propias: sus textos no se tocaron. Su caja sí mide lo mismo, para que nada salte al cambiar de pestaña.
- **Cabecera de la lista:** su fondo era translúcido. Ahora es opaco, del color de la carcasa de cada pestaña, en un bloque al final de `rankings.css`, sin mover geometría.
- **Puerta nueva `rnk-cabecera`** en `diagDSK rnk`, con su control rojo dentro. Mide el píxel central y, además, toda la caja; solo en 360×640.
- **Puerta nueva `rnk-subtitulo`**, en los siete tamaños, con su control rojo dentro (§3).
- **`docs/AJILEI_Rankings_v1.6.md`** escrito y la v1.5 marcada «Sustituido». Tras la decisión 1, su §6.11 dice cómo quedó el subtítulo y su caja, y la fila pendiente de §12 se quitó.

### 1.3 · Tramo B · normativos y corpus

| Documento | Qué cambió |
|---|---|
| `docs/AJILEI_Tienda_v1.9.md` (nuevo) | §10.2 nueva «La pausa contra las IAS (ANU-1)», §5 beneficio 4, la remisión de §10.1, §12, §13.6 y §14.4. Parte de una copia literal de la v1.8, comprobada con `diff` antes de editarla |
| `docs/AJILEI_Tienda_v1.8.md` y `v1.6.md` | Marcadas «Sustituido» |
| `docs/AJILEI_APU-1_Reglas_v1.13.md` (nuevo) | **§8.8** nueva (la ficha decía §8.7; §5, punto 8), §8.5 y §8.6 corregidos, la fila de §10, registro de cambios y §13. También de una copia literal, de la v1.12 |
| `docs/AJILEI_APU-1_Reglas_v1.12.md` | Marcada «Sustituido» |
| `docs/AJILEI_Invariantes_v1.0.md` | INV-98 nueva (vigilado, parcial); ampliadas INV-45, 84, 87, 96 y 97; recuento a 98 filas; citas a Rankings v1.6 y Tienda v1.9; §6, la fila de `diagDSK anu`, las dos puertas nuevas de `rnk` con su duración medida (62 s; decía 12) y el caso «premium» de `suma` |
| `supabase/functions/mia/corpus.md` y `docs/AJILEI_ASI-1_Corpus_v1.8.md` (nuevo) | Corpus v1.8: el banco de frases (A.3 nuevo), la pausa (final de B.13) y los dos subtítulos de Rankings (B.18). La copia es idéntica al byte desde «# PARTE A» |
| `scripts/testFuncionMia.test.js` | A la copia v1.8. Dos pruebas traducidas al banco y tres nuevas: las cifras y los textos de la pausa contra el código, los subtítulos contra los de la app y el banco entero. 35/35 |
| `docs/AJILEI_ASI-1_Mia_v1.1.md` | Líneas 371 y 372: «Vigente: v1.8» y la historia |

**El banco de frases:** las 19 frases y las cinco reglas, comparadas una a una con el archivo. Sustituye a los dos ejemplos sueltos del apartado de voz; las reglas 5, 6 y 7 de A.2 remiten a él.

**«Una sola línea» (decisión 4 del STOP-C):** cambia A.2.5 y A.2.7 en el corpus y en su copia, las dos aserciones de `testFuncionMia.test.js` que fijaban el texto viejo, y las reglas 5 y 7 de §6 en `docs/AJILEI_ASI-1_Mia_v1.1.md` (`:182` y `:184`), que decían lo mismo. La 7 citaba como único cierre el ejemplo suelto que el banco sustituyó; ahora remite al banco. 35/35.

---

## 2 · Varas

### 2.1 · Las rondas

Hubo dos: la de la ficha, antes del STOP-A, y la del ajuste, después de las tres decisiones. La tabla da el último resultado de cada vara. El ajuste solo toca Rankings y dos varas del arnés, así que `guiones`, `anu` y `pvp` no se repitieron.

| Vara | Resultado |
|---|---|
| `npx eslint .` (ajuste) | 0 |
| `npx vitest run` (ajuste) | 136 archivos, 3529 pruebas, todas pasan |
| `npm run guiones` | **VERDE**, código 0: 33 migraciones · 26 guiones × 2 pasadas · `anu1` 7/7 · `asi1_mia` 10/10 · `post1` 5/5 · `med_consultas` 17/17 |
| `1.8b` (ajuste) | **VERDE**: 184,6 KiB (techo 200), igual que la base |
| `diagDSK anu` | **VERDE**, código 0, 598,7 s (detalle abajo) |
| Control `omitir-ya` | `anu.omitir` **ROJO** 0/2, código 1: mide |
| Control `sin-guarda-premium` | `anu.premium` **ROJO** 0/2, código 1: mide |
| Control `frase-larga` | `anu.pieza` **ROJO** 0/10, código 1: mide |
| `diagDSK pvp` | **VERDE**: 142 OK · 0 FALLA, 568 contextos |
| `diagDSK pvp lm` | **VERDE**: 101 OK · 0 FALLA, 410 contextos |
| `diagDSK rnk` (ajuste) | **VERDE**, código 0, todas sus puertas. `rnk-subtitulo` 7/7 (§3). `rnk-cabecera` 2/2: Δ 0 con el arreglo; control translúcido, Δ 15 (Maestros) y 11 (Fortunas) en el centro |
| `diagDSK humo` (ajuste) | **VERDE**, código 0: `gate`, `lob`, `retar`, `rnk`, `suma`, `cfg`, `tienda` y aislamiento (256 contextos). En la primera ronda, rojo por `suma` (§2.2) |

Dos comentarios se corrigieron después de una ronda, los dos vistos por el revisor: en `src/dev/bancoImitado.js` (nombraba mal la prueba espejo) y en `src/styles/rankings.css` (el hueco libre de la columna izquierda en 832×384, que pasa de 82 a 54 px). Tras el primero se repitieron eslint, vitest y `guiones`; tras el segundo, eslint, vitest, la build y `diagDSK rnk`. Todo, igual.

**`diagDSK anu`, puerta por puerta**

| Puerta | Resultado |
|---|---|
| `anu.siete` | 1/1. Siete manos reales en mesa de 2: sin pausa tras la 1 a la 6, pausa tras la 7, la 8 se reparte |
| `anu.aparece` | 2/2 |
| `anu.omitir` | 2/2. Aparece a 5.035 y 5.020 ms; zonas de 156×57,19 y 120×44; al pulsar, reparte |
| `anu.tope` | 2/2. 30.047 y 30.085 ms |
| `anu.pieza` | 10/10. Mesas de 2 y de 5 en los cinco tamaños |
| `anu.mesa` | 10/10. Δ 0 en óvalos y barra, mesas de 2 y de 5 |
| `anu.premium` | 2/2. Sin capa |
| `anu.guiada` | 1/1. 0 capas, con la pausa pedida en cada mano |
| `anu.oscuras` | 2/2. 5.021 y 5.007 ms vistos, con unos 10.000 de reloj |
| `anu.evento` | 4/4 |
| `anu.bandera` | 2/2 |
| `anu.consola` | Limpia |

**No medido:** la pausa en mesas de 3 y de 4 (la ficha pide 2 y 5; la capa va fuera de los dos caminos de render), teléfonos reales y el control largo de las IAS, que lanza Victor.

### 2.2 · El rojo de `humo`: resuelto (decisión 2)

**Era anterior a esta tanda.**

- La puerta `suma-contador`, caso «premium», exigía que `src/App.jsx` contuviera literalmente `const esPremium = false` (`scripts/suma/suma.mjs:261`).
- Desde `a445ac5` (TIE-1b 1b-iii-c) esa constante es una condición real: `premiumDeCuenta.uid === uidCompleto && premiumDeCuenta.es`. La vara no se recableó entonces.
- Pasé la misma expresión de la vara por tres versiones de `App.jsx`: `a445ac5~1` **verde**, `a445ac5` **rojo**, `78e4590` **rojo**. No corrí `humo` entero sobre la base.
- El producto hace lo correcto: el núcleo no muestra el video al Premium y `App` le pasa `esPremium`. Las demás medidas de `suma` pasan.

**Qué exige ahora la vara**, en el mismo caso y con las mismas seis medidas:

- `esPremium` se define **una sola vez** (mira `const`, `let` y `var`; antes, solo `const`);
- es **exactamente** `premiumDeCuenta.uid === uidCompleto && premiumDeCuenta.es`: sale de la cuenta de la sesión;
- **llega a la llamada `decidir({…})`**. Antes bastaba con que `premium: esPremium` apareciera en cualquier sitio del archivo.

**Control:** con las expresiones de la propia vara sobre copias alteradas de `App.jsx`, seis de seis salen en rojo: vuelve a `false`, siempre `true`, sin mirar la cuenta, dos definiciones, no llega a `decidir` y `decidir` con `false`. Con la de hoy, verde. `suma` 6/6 y `humo` con código 0.

### 2.3 · Varas del tramo B (12-dic)

El tramo B no toca nada de `src/`; del arnés, solo `testFuncionMia.test.js`. Corrí lo que le aplica, y `rnk` para medir su duración.

| Vara | Resultado |
|---|---|
| `npx eslint .` | 0 |
| `npx vitest run` | 136 archivos, 3533 pruebas, todas pasan (3529 en el STOP-A) |
| `npm run build` · `1.8b` | Código 0 · **VERDE**, 184,6 KiB (techo 200) |
| `npm run guiones` | **VERDE**: 33 migraciones · 26 guiones × 2 pasadas · `med_consultas` 17/17 |
| `diagDSK rnk` | **VERDE**, código 0, 21 puertas, 62 s |

No repetí `anu`, `pvp`, `pvp lm` ni `humo`: el código que miden es el mismo del STOP-A.

### 2.4 · Las corridas largas de la noche (D-14; las lanzó Victor)

| Corrida | Resultado |
|---|---|
| Control de las IAS | **18 de 19.** Rojo: `msg` |
| `completo --solo u2,vuelo` | **2 de 3** (build y `vuelo`, 7 min 25 s, en verde). Rojo: `u2` |

Victor aceptó los dos diagnósticos como conformes para D-14. Los dos van al taller del arnés; ninguno se arregló aquí.

**`msg` · rojo conocido (INV-22).**
- Lo único rojo es `barrido «Heptacoins» · 0 medidas · 0 cajas en 0 vistas · desbordes=0`: no midió nada, así que tampoco encontró ningún desborde.
- Lo demás, verde: compositor 92, jugado 7/7, fin 1/1, Δ larga 7/7, caza 2/2 y aislamiento.
- Es la excepción que INV-22 ya declara. El mismo rojo salió en `7cac208` y `a98d842` limpios y en la corrida del 28 de noviembre.
- No entra en lo que esta tanda toca: `msg` juega tres manos como mucho por mesa y la pausa sale tras la 7.

**`u2` · rojo de instrumento, anterior a la tanda.**
- Lo único rojo es `jerarquía VC · FALLA manos=3 intentos=0`. Las 20 celdas, el ciclo 4/4, el táctil 4/4 y las imágenes, verdes.
- **Causa, deducida:** esa puerta juega sin semilla e iguala siempre, hasta ganar una mano. Si la pila queda corta, sale la recarga automática, desaparece «Siguiente mano» y la puerta se rinde (`scripts/diagDSK.mjs:9437`). De los cuatro rojos que repetí, la recarga quedó registrada en uno.
- **Repetida sola, sin tocar el árbol** (worktrees en el scratchpad, ya limpios):

| Versión | Verdes | Rojos |
|---|---|---|
| `78e4590` limpio | 18 de 21 | 2, los dos en la mano 3; y 1 intento cortado por mi límite de tiempo («Page crashed»), que no mide nada |
| Con la tanda | 8 de 10 | 2, en las manos 3 y 9 |

- La pausa no apareció en ninguna. El rojo con la recarga registrada es de la base; en el otro de la base y en los dos con la tanda no se guardó el motivo.
- **Propuesta para el taller:** que la puerta conteste la recarga con `contestarRecargaComun` y que diga por qué se cortó. `u2` no tiene excepción escrita en Invariantes; tampoco la añadí.

### 2.5 · Las pruebas de Victor

Conformes en la PC y en el S25: la pausa tras la 7 y la mano 8, Premium sin pausa, la guiada sin pausa, `anuncio_ia_inicio` y `anuncio_ia_omitido` en la base, y Rankings con los dos subtítulos y la cabecera opaca. En la base real:

- migración `anu1` aplicada; «ANU-1 · verificación» 7/7 y «ASI-1 · verificación» 10/10;
- consulta del bono (§4.3): 12 cuentas, 0 descuadradas y 1 sin bono, con el correo ya cobrado. Es la regla, no un fallo.

---

## 3 · El subtítulo de «Esta semana»: resuelto (decisión 1, opción a)

El texto sellado, «Todo lo que sumaste esta semana: videos, bonos, premios, compras y ganancias en la mesa. Lo que pierdes no resta.», no cabía en su caja de una línea. Victor eligió dejarlo entero, con la caja reservada, y dio permiso para que la lista pierda hasta 22 px.

**Cómo quedó.** La caja la reserva el propio texto largo, invisible, en las dos pestañas y las dos ventanas; el subtítulo que toca se lee centrado encima. No hay un número fijo de líneas en el CSS: la letra es la del teléfono, y si una más ancha pide otra línea, la caja crece igual en las cuatro vistas. Son dos archivos: una propiedad en `Rankings.jsx` y un bloque al final de `rankings.css`, sin `!important`.

**Medido por `rnk-subtitulo`, 7/7:**

| Tamaño | Texto en una línea / caja (px) | Líneas | Caja del subtítulo (px) | La lista pasa de → a (px) | Cede |
|---|---:|---:|---:|---|---:|
| 360×640 | 644 / 335 | 2 | 26,8 | 319,8 → 306,4 | 13,4 |
| 390×844 | 696 / 363 | 2 | 29,0 | 503,3 → 488,8 | 14,5 |
| 412×915 | 734 / 383 | 2 | 30,6 | 563,3 → 548,0 | 15,3 |
| 915×412 | 734 / 330 | 3 | 45,9 | 300,8 → 300,8 | 0 |
| 832×384 | 685 / 307 | 3 | 42,8 | 280,4 → 280,4 | 0 |
| 744×1100 | 974 / 660 | 2 | 44,6 | 627,8 → 605,5 | 22,3 |
| 1920×1080 | 974 / 660 | 2 | 44,6 | 607,8 → 585,5 | 22,3 |

- **Nada salta:** la caja del subtítulo, la lista, los chips y la banda miden lo mismo, al centésimo, en las cuatro vistas (dos pestañas × dos ventanas).
- **Nada se corta:** los cuatro subtítulos y «Cierra en 3 días», enteros. La lista queda entera por encima de la banda (o en su columna) y el cuerpo no se desplaza.
- **Control rojo, dentro de cada medida:** con la caja de una línea de antes, el texto sale cortado en los siete tamaños.
- **Los 22,3 px:** en tableta y PC la lista cede 22,3 px, que es una línea exacta de esa letra. El permiso decía 22, cifra que salió de mi tabla redondeada; la puerta admite 22 redondeado.
- **Además, sin puerta fija:** 1366×768, 1366×623, 1024×768 y 851×393 (tres líneas, en dos columnas) y 320×568 (dos) tampoco saltan. Con una letra más ancha (Verdana) en 360×640 el texto pide tres líneas: la caja crece a 40,2 px en las tres vistas medidas, sin saltos, y la lista baja a 293.

---

## 4 · Servidor

### 4.1 · La migración: `supabase/migrations/20261211180000_anu1_eventos.sql`

Va entera la parte que se ejecuta. El archivo sigue, desde «Copia comentada del guion», con el guion de §4.2 línea a línea tras `-- ` (comprobado con `diff`); no se repite aquí.

```sql
-- ═══════════════════════════════════════════════════════════════════════════
-- AJILEI · ANU-1 — Los eventos de la pausa de anuncio contra las IAS
-- ═══════════════════════════════════════════════════════════════════════════
-- Ficha AJILEI_ANU-1_Tanda_v1.1.md §1 (D-11) y §2.2. Verificación:
-- supabase/pruebas/anu1_verificacion.sql (la de Victor, 7 filas; no escribe nada).
--
-- ── QUÉ TRAE ───────────────────────────────────────────────────────────────
--   `registrar_evento`: el mismo cuerpo de `20261208150000_asi1_mia_eventos.sql`, con tres
--   tipos más en la lista blanca, detrás de `mia_mostrar`, y la validación de su valor:
--     anuncio_ia_inicio  { mano, reto }      · la pausa apareció
--     anuncio_ia_omitido { mano, reto, ms }  · la cerró «Omitir»
--     anuncio_ia_vuelto  { mano, reto, ms }  · la cerró el tope de 30 s
--   Las claves, EXACTAS; `mano`, un entero de 1 a 999; `reto`, un id de
--   `src/config/niveles.js` (basico, avanzado, pro); `ms`, un entero de 0 a 30000. Lo que no
--   cumpla devuelve `false` y no escribe nada, como todo rechazo de esta función. Sin texto
--   del jugador: no hay clave donde ponerlo.
--
-- ── LO QUE NO CAMBIA ───────────────────────────────────────────────────────
--   La firma, los permisos, los cinco tipos de antes (letra por letra: los mira la fila A7 de
--   «ASI-1 · verificación»), la validación de los de Mia, el tope de 2 KB y el freno de 30 por
--   minuto. Los de la pausa entre personas (`anuncio_inicio`, `anuncio_omitido`,
--   `anuncio_vuelto`) siguen fuera: los escribe el árbitro por `aplicar_efectos`.
-- ═══════════════════════════════════════════════════════════════════════════


create or replace function public.registrar_evento(p_tipo text, p_datos jsonb default '{}'::jsonb)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $fn$
declare
  v_uid   uuid  := auth.uid();
  v_datos jsonb := coalesce(p_datos, '{}'::jsonb);
  v_clave text;
begin
  if v_uid is null then
    return false;
  end if;
  if not exists (select 1 from public.profiles p where p.id = v_uid) then
    return false;
  end if;
  if p_tipo is null or p_tipo not in ('pvp_reconexion', 'mia_abrir', 'mia_idea', 'mia_ocultar', 'mia_mostrar', 'anuncio_ia_inicio', 'anuncio_ia_omitido', 'anuncio_ia_vuelto') then
    return false;
  end if;
  if jsonb_typeof(v_datos) <> 'object' or pg_catalog.pg_column_size(v_datos) > 2048 then
    return false;
  end if;

  -- J-8 · los de Mia: una sola clave, la de su tipo, con un identificador corto.
  v_clave := case p_tipo
               when 'mia_abrir'   then 'pantalla'
               when 'mia_idea'    then 'clave'
               when 'mia_ocultar' then 'via'
               when 'mia_mostrar' then 'via'
             end;
  if v_clave is not null and not coalesce(
       (select count(*) from jsonb_object_keys(v_datos)) = 1
       and jsonb_typeof(v_datos -> v_clave) = 'string'
       and (v_datos ->> v_clave) ~ '^[a-z0-9._-]{1,40}$',
       false) then
    return false;
  end if;

  -- ANU-1 · D-11 · los de la pausa contra las IAS: las claves exactas de su tipo y cada
  -- valor en su rango (mano 1–999, un reto que existe, ms 0–30000).
  if p_tipo in ('anuncio_ia_inicio', 'anuncio_ia_omitido', 'anuncio_ia_vuelto') and not coalesce(
       (select string_agg(k, ',' order by k) from jsonb_object_keys(v_datos) as k)
         = case p_tipo when 'anuncio_ia_inicio' then 'mano,reto' else 'mano,ms,reto' end
       and jsonb_typeof(v_datos -> 'mano') = 'number'
       and (v_datos ->> 'mano') ~ '^[1-9][0-9]{0,2}$'
       and jsonb_typeof(v_datos -> 'reto') = 'string'
       and (v_datos ->> 'reto') in ('basico', 'avanzado', 'pro')
       and (p_tipo = 'anuncio_ia_inicio'
            or (jsonb_typeof(v_datos -> 'ms') = 'number'
                and (v_datos ->> 'ms') ~ '^(0|[1-9][0-9]{0,3}|[12][0-9]{4}|30000)$')),
       false) then
    return false;
  end if;

  if (select count(*) from public.eventos e
       where e.jugador_id = v_uid and e.creado_en > now() - interval '1 minute') >= 30 then
    return false;
  end if;

  insert into public.eventos (jugador_id, tipo, datos) values (v_uid, p_tipo, v_datos);
  return true;
end
$fn$;


-- ── Permisos ───────────────────────────────────────────────────────────────
-- Los mismos de med1a (el `create or replace` los conserva; se repiten para que esta
-- migración se lea sola).
revoke execute on function public.registrar_evento(text, jsonb) from public, anon;
grant  execute on function public.registrar_evento(text, jsonb) to authenticated, service_role;


-- ═══════════════════════════════════════════════════════════════════════════
-- VERIFICACIÓN — correr DESPUÉS del push en el SQL Editor
-- ═══════════════════════════════════════════════════════════════════════════
-- El guion de Victor es `supabase/pruebas/anu1_verificacion.sql`, de 7 filas: se pega
-- ENTERO, se corre una vez y se guarda como «ANU-1 · verificación». Cada fila debe decir
-- PASA. No escribe nada: el Grupo B llama a una copia del cuerpo DESPLEGADO sobre tablas
-- temporales. «ASI-1 · verificación» (10 filas) tiene que seguir en PASA: su fila A7 busca
-- la lista blanca de antes, que aquí sigue letra por letra.
--
-- CORRIDA REAL · pendiente. Va al informe de la tanda de ANU-1; este archivo, una vez
-- aplicado, no se edita.
--
-- Copia comentada del guion, tal como está en `supabase/pruebas/` al escribir esta
-- migración (si difieren, manda el de `supabase/pruebas/`):
```

### 4.2 · El guion: `supabase/pruebas/anu1_verificacion.sql`

Se pega entero después del `db push`. Siete filas, todas deben decir PASA.

```sql
-- ═══════════════════════════════════════════════════════════════════════════
-- AJILEI · ANU-1 · Verificación de los eventos de la pausa contra las IAS
-- ═══════════════════════════════════════════════════════════════════════════
-- Ficha AJILEI_ANU-1_Tanda_v1.1.md §2.2, decisión D-11 (Victor, 11-dic).
-- Migración que verifica: supabase/migrations/20261211180000_anu1_eventos.sql.
--
-- CÓMO SE USA: se pega ENTERO en el SQL Editor DESPUÉS del `db push`, se corre
-- UNA vez y se guarda como «ANU-1 · verificación». Devuelve UNA tabla
-- `prueba | resultado | detalle` (7 filas): el Grupo A (la definición) y el
-- Grupo B (lo que acepta y lo que no). Cada fila debe decir PASA.
-- Antes del push lo corre `npm run guiones` contra un Postgres en memoria.
--
-- NO ESCRIBE NADA EN LA BASE y no enseña correos, nombres ni uuids. Las
-- llamadas de B1 a B4 no van a `registrar_evento`: el guion toma su cuerpo
-- DESPLEGADO (su `prosrc`), lo copia a una función de `pg_temp` que lee y
-- escribe dos tablas temporales en vez de `public.profiles` y `public.eventos`
-- (y un jugador fabricado en vez de `auth.uid()`), y llama a esa copia. Así
-- prueba la regla que está en la base sin tocar los eventos. La copia y las
-- tablas se crean dentro de la función y se deshacen con ella
-- (`anu1_deshacer`); además, todo va entre `begin;` … `rollback;`.
--
-- UN VALOR MAL FORMADO devuelve `false` y no deja fila, como todo rechazo de
-- `registrar_evento`. `medicion_invalida` la escribe solo el árbitro
-- (`aplicar_efectos`): el cliente no llega a ella por aquí.
--
-- SI LA FUNCIÓN CAMBIA DE FORMA, el guion no adivina: la fila A1, la A2 o la X
-- dicen FALLA.
-- ═══════════════════════════════════════════════════════════════════════════

begin;

create function pg_temp.anu1_verificar()
returns table (orden numeric, prueba text, resultado text, detalle text)
language plpgsql
as $fn$
declare
  J constant uuid := 'a1010000-0000-4000-8000-000000000001';  -- no es una cuenta

  v_o numeric[] := '{}';
  v_p text[]    := '{}';
  v_r text[]    := '{}';
  v_d text[]    := '{}';

  src text; t1 text; t2 text; t3 text;
  n  bigint; n1 bigint; n2 bigint;
  ok1 boolean; ok2 boolean; ok3 boolean;
begin
  begin
    -- ═══ GRUPO A · la definición ═════════════════════════════════════════

    -- ── A1 · la misma firma y los mismos permisos ────────────────────────
    select count(*) into n from pg_proc f join pg_namespace s on s.oid = f.pronamespace
     where s.nspname = 'public' and f.proname = 'registrar_evento';
    select f.prosrc,
           f.prosecdef and f.provolatile = 'v' and f.prorettype = 'boolean'::regtype
           and f.proconfig @> array['search_path=""']
      into src, ok1
      from pg_proc f where f.oid = to_regprocedure('public.registrar_evento(text, jsonb)');
    ok2 := has_function_privilege('authenticated', 'public.registrar_evento(text, jsonb)', 'execute')
       and not has_function_privilege('anon', 'public.registrar_evento(text, jsonb)', 'execute');
    v_o := v_o || 1; v_p := v_p || 'A1 · registrar_evento(text, jsonb): una firma, boolean, definer, search_path vacío; authenticated sí, anon no'::text;
    v_r := v_r || case when n = 1 and coalesce(ok1, false) and ok2 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('firmas=%s · con su forma=%s · permisos=%s', n, coalesce(ok1::text, 'no existe'), ok2);

    -- ── A2 · la lista blanca: la de antes, y detrás los tres nuevos ──────
    -- La primera subcadena es la que busca la fila A7 de «ASI-1 · verificación».
    ok1 := src like '%''pvp_reconexion'', ''mia_abrir'', ''mia_idea'', ''mia_ocultar'', ''mia_mostrar''%';
    ok2 := src like '%''mia_mostrar'', ''anuncio_ia_inicio'', ''anuncio_ia_omitido'', ''anuncio_ia_vuelto'')%';
    ok3 := src not like '%''mia_mensaje''%' and src not like '%''mia_tope''%' and src not like '%''anuncio_inicio''%'
       and src not like '%''anuncio_omitido''%' and src not like '%''anuncio_vuelto''%' and src not like '%''medicion_invalida''%';
    v_o := v_o || 2; v_p := v_p || 'A2 · la lista blanca conserva letra por letra la de ASI-1 y suma, detrás de mia_mostrar, anuncio_ia_inicio, anuncio_ia_omitido y anuncio_ia_vuelto; sin los que escribe el servidor'::text;
    v_r := v_r || case when ok1 and ok2 and ok3 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('la de ASI-1=%s · los tres detrás=%s · sin los del servidor=%s', ok1, ok2, ok3);

    -- ═══ GRUPO B · el cuerpo desplegado, sobre tablas temporales ═════════
    create temp table anu1_profiles (id uuid not null);
    create temp table anu1_eventos (
      id bigint generated always as identity, jugador_id uuid, tipo text not null,
      creado_en timestamptz not null default now(), datos jsonb not null default '{}'::jsonb);
    n  := (length(src) - length(replace(src, 'public.eventos', ''))) / length('public.eventos');
    n1 := (length(src) - length(replace(src, 'public.profiles', ''))) / length('public.profiles');
    n2 := (length(src) - length(replace(src, 'auth.uid()', ''))) / length('auth.uid()');
    if n <> 2 or n1 <> 1 or n2 <> 1 then
      raise exception 'registrar_evento cambió de forma: eventos %, profiles %, auth.uid() % (se esperaban 2, 1 y 1)', n, n1, n2;
    end if;
    execute format('create function pg_temp.anu1_registrar(p_tipo text, p_datos jsonb default ''{}''::jsonb) '
                   'returns boolean language plpgsql volatile set search_path = '''' as %L',
                   replace(replace(replace(src, 'public.eventos', 'pg_temp.anu1_eventos'),
                                   'public.profiles', 'pg_temp.anu1_profiles'),
                           'auth.uid()', quote_literal(J) || '::uuid'));
    insert into pg_temp.anu1_profiles (id) values (J);

    -- ── B1 · los tres, aceptados y escritos ──────────────────────────────
    -- Los bordes: manos 1 y 999, los tres retos, 0 y 30000 ms.
    select string_agg(pg_temp.anu1_registrar(c.tipo, c.datos)::text, ',' order by c.i) into t1
      from (values
        (1, 'anuncio_ia_inicio',  '{"mano":7,"reto":"basico"}'::jsonb),
        (2, 'anuncio_ia_omitido', '{"mano":7,"reto":"basico","ms":5230}'::jsonb),
        (3, 'anuncio_ia_vuelto',  '{"mano":14,"reto":"avanzado","ms":30000}'::jsonb),
        (4, 'anuncio_ia_inicio',  '{"mano":999,"reto":"pro"}'::jsonb),
        (5, 'anuncio_ia_omitido', '{"mano":1,"reto":"pro","ms":0}'::jsonb)) as c(i, tipo, datos);
    select string_agg(e.tipo || e.datos::text, ' ' order by e.tipo, e.datos::text), count(*) filter (where e.jugador_id = J)
      into t2, n from pg_temp.anu1_eventos e;
    v_o := v_o || 101; v_p := v_p || 'B1 · anuncio_ia_inicio {mano, reto}, anuncio_ia_omitido y anuncio_ia_vuelto {mano, reto, ms}: aceptados y escritos tal cual, con su jugador (bordes: manos 1 y 999, 0 y 30000 ms, los tres retos)'::text;
    v_r := v_r || case when t1 = 'true,true,true,true,true' and n = 5
                        and t2 like '%anuncio\_ia\_omitido{"ms": 5230, "mano": 7, "reto": "basico"}%'
                        and t2 like '%anuncio\_ia\_vuelto{"ms": 30000, "mano": 14, "reto": "avanzado"}%' then 'PASA' else 'FALLA' end;
    v_d := v_d || format('respuestas=%s · filas escritas=%s de 5', t1, n);

    -- ── B2 · un valor mal formado: false y sin fila ──────────────────────
    delete from pg_temp.anu1_eventos;
    select string_agg(pg_temp.anu1_registrar(c.tipo, c.datos)::text, ',' order by c.i), count(*) into t1, n
      from (values
        (1,  'anuncio_ia_inicio',  '{}'::jsonb),                                            -- sin nada
        (2,  'anuncio_ia_inicio',  '{"mano":7}'::jsonb),                                    -- sin reto
        (3,  'anuncio_ia_inicio',  '{"mano":7,"reto":"basico","ms":10}'::jsonb),            -- una clave de más
        (4,  'anuncio_ia_inicio',  '{"mano":7,"reto":"basico","texto":"hola"}'::jsonb),     -- texto libre
        (5,  'anuncio_ia_inicio',  '{"mano":0,"reto":"basico"}'::jsonb),
        (6,  'anuncio_ia_inicio',  '{"mano":1000,"reto":"basico"}'::jsonb),
        (7,  'anuncio_ia_inicio',  '{"mano":7.5,"reto":"basico"}'::jsonb),
        (8,  'anuncio_ia_inicio',  '{"mano":"7","reto":"basico"}'::jsonb),                  -- el número, como texto
        (9,  'anuncio_ia_inicio',  '{"mano":7,"reto":"imposible"}'::jsonb),                 -- un reto que no existe
        (10, 'anuncio_ia_inicio',  '{"mano":7,"reto":null}'::jsonb),
        (11, 'anuncio_ia_omitido', '{"mano":7,"reto":"basico"}'::jsonb),                    -- sin ms
        (12, 'anuncio_ia_omitido', '{"mano":7,"reto":"basico","ms":-1}'::jsonb),
        (13, 'anuncio_ia_vuelto',  '{"mano":7,"reto":"basico","ms":30001}'::jsonb),
        (14, 'anuncio_ia_vuelto',  '{"mano":7,"reto":"basico","ms":"tope"}'::jsonb),
        (15, 'anuncio_ia_vuelto',  '[7,"basico",30000]'::jsonb)) as c(i, tipo, datos);      -- no es un objeto
    select count(*) into n1 from pg_temp.anu1_eventos;
    v_o := v_o || 102; v_p := v_p || 'B2 · quince valores mal formados (claves de menos o de más, texto, mano fuera de 1–999 o con decimales, reto que no existe, ms fuera de 0–30000) → false y sin fila'::text;
    v_r := v_r || case when n = 15 and t1 = array_to_string(array_fill('false'::text, array[15]), ',') and n1 = 0 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('rechazados=%s de 15 · filas escritas=%s', (length(t1) - length(replace(t1, 'false', ''))) / 5, n1);

    -- ── B3 · los de antes siguen igual; los del servidor, fuera ──────────
    select string_agg(pg_temp.anu1_registrar(c.tipo, c.datos)::text, ',' order by c.i) into t1
      from (values
        (1, 'pvp_reconexion', '{"via":"canal","otra":"Libre"}'::jsonb),
        (2, 'mia_abrir',      '{"pantalla":"lobby"}'::jsonb),
        (3, 'mia_idea',       '{"clave":"lobby.ias"}'::jsonb),
        (4, 'mia_ocultar',    '{"via":"lanzar"}'::jsonb),
        (5, 'mia_mostrar',    '{"via":"cfg"}'::jsonb)) as c(i, tipo, datos);
    select string_agg(pg_temp.anu1_registrar(c.tipo, c.datos)::text, ',' order by c.i) into t2
      from (values
        (1, 'mia_idea',          '{"clave":"un texto con espacios"}'::jsonb),
        (2, 'mia_abrir',         '{"mano":7,"reto":"basico"}'::jsonb),
        (3, 'anuncio_inicio',    '{"mano":7,"reto":"basico"}'::jsonb),
        (4, 'anuncio_omitido',   '{"mano":7,"reto":"basico","ms":1}'::jsonb),
        (5, 'medicion_invalida', '{}'::jsonb),
        (6, 'ingreso',           '{}'::jsonb)) as c(i, tipo, datos);
    select count(*) into n from pg_temp.anu1_eventos;
    v_o := v_o || 103; v_p := v_p || 'B3 · pvp_reconexion y los cuatro de Mia entran como antes; el valor malo de Mia y los que escribe el servidor (anuncio_inicio, anuncio_omitido, medicion_invalida, ingreso) → false'::text;
    v_r := v_r || case when t1 = 'true,true,true,true,true' and t2 = 'false,false,false,false,false,false' and n = 5 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('los de antes=%s · rechazados=%s · filas=%s de 5', t1, t2, n);

    -- ── B4 · el freno de 30 por minuto y el tope de 2 KB siguen ──────────
    delete from pg_temp.anu1_eventos;
    select count(*) filter (where pg_temp.anu1_registrar('anuncio_ia_inicio', jsonb_build_object('mano', g, 'reto', 'basico'))) into n
      from generate_series(1, 32) g;
    update pg_temp.anu1_eventos set creado_en = creado_en - interval '61 seconds';
    t1 := pg_temp.anu1_registrar('anuncio_ia_inicio', '{"mano":33,"reto":"basico"}')::text;
    t2 := pg_temp.anu1_registrar('pvp_reconexion', jsonb_build_object('via', repeat('x', 2100)))::text;
    select count(*) into n1 from pg_temp.anu1_eventos;
    v_o := v_o || 104; v_p := v_p || 'B4 · el freno de 30 por minuto y el tope de 2 KB siguen: de 32 pausas seguidas entran 30; pasado el minuto, entra otra; 2.100 letras → false'::text;
    v_r := v_r || case when n = 30 and t1 = 'true' and t2 = 'false' and n1 = 31 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('entraron=%s de 32 · pasado el minuto=%s · de más de 2 KB=%s · filas=%s', n, t1, t2, n1);

    -- ── B5 · el estado vivo: ninguna pausa con otra forma ────────────────
    select count(*), count(*) filter (where
             (select string_agg(k, ',' order by k) from jsonb_object_keys(e.datos) k)
             is distinct from case when e.tipo = 'anuncio_ia_inicio' then 'mano,reto' else 'mano,ms,reto' end)
      into n, n1
      from public.eventos e where e.tipo like 'anuncio\_ia\_%';
    v_o := v_o || 105; v_p := v_p || 'B5 · los anuncio_ia_* que ya haya llevan solo mano, reto y (los dos del cierre) ms'::text;
    v_r := v_r || case when n1 = 0 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('eventos anuncio_ia_*=%s · con otra forma=%s', n, n1);

    raise exception 'anu1_deshacer';
  exception when others then
    if sqlerrm <> 'anu1_deshacer' then
      v_o := v_o || 999; v_p := v_p || 'X · el guion se detuvo'::text;
      v_r := v_r || 'FALLA'::text;
      v_d := v_d || (sqlstate || ' · ' || sqlerrm);
    end if;
  end;

  return query select * from unnest(v_o, v_p, v_r, v_d);
end
$fn$;

select prueba, resultado, detalle
  from pg_temp.anu1_verificar()
 order by orden;

rollback;
```

### 4.3 · La consulta del bono

Se corre una vez y no se guarda. Solo lectura; sin correos, nombres ni uuids. El cuadre semanal (MED · 13) no compara el saldo con la suma de los movimientos, así que la consulta lo incluye. Probada en el banco en memoria; nunca contra producción.

```sql
-- ANU-1 · Cuentas sin bono de bienvenida y cuadre del libro. Solo lectura; sin correos, nombres ni uuids.
--   sin_bono     · una fila por cuenta con perfil y SIN línea `bono_bienvenida` en el libro, con su alta.
--                  `correo_ya_cobro` = true: su correo canónico ya cobró el bono con otra cuenta (o con esta
--                  misma, antes de borrarla): es la regla, no un fallo. false: hay que mirarla.
--   descuadrada  · una fila por cuenta cuyo saldo no es la suma de sus movimientos (debe salir ninguna).
--   total        · siempre una fila: cuentas, cuántas sin bono y cuántas descuadradas.
with cuentas as (
  select p.id, p.created_at, b.jugador_id is not null as con_billetera, b.saldo,
         coalesce((select sum(m.monto) from public.movimientos m where m.jugador_id = p.id), 0)::bigint as suma,
         exists (select 1 from public.movimientos m
                  where m.jugador_id = p.id and m.tipo = 'bono_bienvenida') as con_bono,
         exists (select 1 from auth.users u join public.bonos_bienvenida h on h.correo_hash = public.huella_correo(u.email)
                  where u.id = p.id and btrim(coalesce(u.email, '')) <> '') as correo_ya_cobro
    from public.profiles p
    left join public.billeteras b on b.jugador_id = p.id
)
select seccion, n, alta_chicago, con_billetera, correo_ya_cobro, saldo, suma_movimientos, detalle
  from (
    select 1 as o, 'total' as seccion, count(*) as n, null::timestamp as alta_chicago, null::boolean as con_billetera,
           null::boolean as correo_ya_cobro, sum(saldo)::bigint as saldo, sum(suma)::bigint as suma_movimientos,
           format('cuentas=%s · sin bono=%s (con el correo ya cobrado=%s) · descuadradas=%s', count(*),
                  count(*) filter (where not con_bono), count(*) filter (where not con_bono and correo_ya_cobro),
                  count(*) filter (where coalesce(saldo, 0) <> suma)) as detalle
      from cuentas
    union all
    select 2, 'sin_bono', row_number() over (order by created_at), date_trunc('minute', created_at at time zone 'America/Chicago'),
           con_billetera, correo_ya_cobro, saldo, suma, null
      from cuentas where not con_bono
    union all
    select 3, 'descuadrada', row_number() over (order by created_at), date_trunc('minute', created_at at time zone 'America/Chicago'),
           con_billetera, correo_ya_cobro, saldo, suma, format('diferencia=%s', coalesce(saldo, 0) - suma)
      from cuentas where coalesce(saldo, 0) <> suma
  ) as t
 order by o, n;
```

---

## 5 · Desviaciones y observaciones

1. **Valor mal formado → `false`, no `medicion_invalida`. Aceptada por Victor en el STOP-A (decisión 3).** La ficha (§2.2) pide esa fila, pero `registrar_evento` nunca la escribe: es de `aplicar_efectos`, el camino del árbitro. Escribirla habría cambiado la función más allá de los tres tipos, que la misma ficha prohíbe. El guion prueba quince valores malos: ninguno deja fila.
2. **La lista cede 22,3 px en tableta y PC, no 22. Aceptada por Victor en el STOP-C.** Es una línea exacta de esa letra; el «22» del permiso salió de mi tabla redondeada. La puerta compara el valor redondeado.
3. **«Omitir» y «Cerrar» no se movieron a `textos.anuncio.es.js`:** viven en la entrada y los usan otras pantallas.
4. **La capa vive en un componente aparte** (`PausaAnuncioIA.jsx`); en `GameTable.jsx` quedan el gancho y la guarda.
5. **«Premium · Pronto» se abre sobre la frase y la pastilla**, sin tapar «Omitir».
6. **MED · 15 y la medianoche del domingo:** una pausa que la cruce cuenta su inicio en una semana y su cierre en la otra. La cabecera de la consulta lo dice.
7. **`diagDSK anu` tarda 10 minutos** (juega siete manos reales y espera topes de 30 s). Su límite en `completo` es 20.

**Del tramo B:**

8. **La regla de APU-1 va en §8.8, no en §8.7. Aceptada por Victor en el STOP-C.** La ficha pide «§8.7 nueva», pero ese número es desde la v1.10 el de la reposición del descarte, y lo citan otros apartados. La Tienda e Invariantes remiten a §8.8.
9. **«Un evento por pausa» son dos:** uno al aparecer y otro al cerrarse, como pide D-11. INV-98 lo dice así.
10. **El banco no llegó adjunto a la sesión.** Usé la única copia de este equipo, `C:\Users\victo\Downloads\AJILEI_Mia_Frases_v1.0.md`, del 11-dic. La cabecera de esa copia dice «pendiente de aprobación de Victor»; Victor confirmó en el STOP-C que es el banco aprobado.
11. **Una remisión de más en el corpus:** A.1.9 limita cuántas veces Mia dice el nombre, y el banco lo pide en todos los insultos. Añadí en A.1.9 «En las frases del banco (A.3) manda su regla 4.» para que no se contradigan.
12. **Fuera del corpus, a propósito:** la nota de SOP-1 y los apartados del banco que no son para Mia.

**Fuera de alcance, visto y no tocado:**

- A.2.6 del corpus pide decir a soporte el usuario, qué pasó, cuándo y en qué aparato. Las frases S del banco piden como mucho el usuario y lo que pasó; S-3, ni el usuario.
- La prueba del banco cuenta las frases y exige que sean distintas, pero no las compara con el original: una palabra cambiada pasaría en verde. Hoy son idénticas, comprobado aparte.
- `docs/AJILEI_ASI-1_Mia_v1.1.md:374` («Fuentes») sigue citando la Tienda v1.7 y Rankings v1.4.
- Invariantes cita las Reglas de APU-1 por la v1.7 en INV-85, INV-86 y §4, y una línea de `Rankings.jsx` en INV-45 que ya se había movido antes de esta tanda (`:275`; en la base, `:356`).
- La fila de `guiones` en Invariantes §6 no nombra los guiones posteriores a TIE-1 1a, tampoco el de ANU-1 (sí lo citan INV-87 y su lista en `guionesCore.mjs`).

---

## 6 · Revisión fresca

Agente `revisor-ajilei`, tres pases contra la ficha y `78e4590`: dos en el STOP-A y uno antes del STOP-C (§6.3). Cuadros íntegros.

### 6.1 · Primer pase, antes del STOP-A

> Base `78e4590`, árbol de trabajo sin commits: 26 archivos modificados y 15 nuevos.
> - **Corrí yo:** eslint 0 · vitest 3529/3529 (136 archivos) · `npm run guiones` VERDE (33 migraciones, 26 guiones × 2, med 17/17).
> - **Leí de los registros, sin correrlo:** `diagDSK anu`, sus tres controles, `pvp`, `pvp lm`, `rnk`, `humo` y 1.8b. Ningún archivo de código es posterior a esas corridas.

| # | Punto | Veredicto | Evidencia |
|---|-------|-----------|-----------|
| 1 | Alcance | VERDE | La ficha no trae lista cerrada de archivos. Los 41 salen de un punto suyo. No nombrados, pero consecuencia directa: `PausaAnuncioIA.jsx`, `autojuego.mjs`, `nucleo.mjs`, `testDistSinMoldes.test.js`, `testEntradaLigera.test.js`, `supabase/consultas/README.md`, `textos.es.js` (ahí vive el subtítulo «De siempre», no en `textos.rnk.es.js`). Conviene nombrarlos en el informe. `reloj.js`, `pvp.css` y `package.json`, sin tocar. |
| 2 | Protegidos | VERDE | Ninguno de `protegidos.json` en el diff. `protegidos-abiertos.json` con `"archivos": []`. |
| 3 | CSS aditivo | VERDE | Sin `!important`. `anuncio.css` solo define reglas bajo `.anu`, en portal y `fixed` (`:11-31`). `rankings.css:505-506` gana por especificidad a `:102` y `:120`, no por orden. Óvalos sin tocar: `anu.mesa` Δ = 0 en 10/10. |
| 4 | Dos caminos de render | VERDE | La capa no entra en `OpponentPanel` ni en `.ai-zone` (`GameTable.jsx:3217` y ss.). `anu.mesa` y `anu.pieza`: mesas de 2 y de 5 en los cinco tamaños. Las de 4 y 3 no se midieron; la ficha solo pide 2 y 5. Decirlo en el informe, que aún no existe. |
| 5 | Metros recableados | VERDE | Ninguna referencia sellada ni umbral en el diff. `consultasCore.test.js` de 14 a 15, autorizado en §2.2. Los selectores `pvp-anu-*` y `data-accion` no cambian (`AnuncioCuadro.jsx:19-22`). |
| 6 | Verdes de verdad | VERDE | Leí todas las pruebas nuevas. `vivosTrasAnte` se compara con `startHand` en 14 casos (`anuncioIACore.test.js:59-68`); azar vigilado con espía (`:70-79`). Los controles `omitir-ya`, `sin-guarda-premium` y `frase-larga` salen rojos en su puerta. `rnk-cabecera`: Δ 0 con el arreglo; control translúcido, Δ 17 y 12 en el centro. `anu.guiada` corre con `cada:1`: caería sin la guarda. |
| 7 | Residuos | VERDE | Sin `console.log` ni `debugger` de depuración en lo nuevo. `?anu=` es permanente por D-12, con doble puerta (`pausaAnuncioDev.js:16-28`); ni la bandera ni `cada:(` están en `dist/`. Capturas, en carpeta ignorada. |
| 8 | Mapa archivo → commit | NO APLICA | Toca en el STOP-C. Ver el aviso de abajo. |
| 9 | Informe de la tanda | NO APLICA | Aún sin escribir, según el encargo. Ver «Debe decir». |
| A1 | D-1, D-2, D-4 · cadencia, guardas, sin azar | VERDE | `anuncioIACore.js:13-33`; `GameTable.jsx:2085-2096`. `anu.siete`: nada hasta la 6, pausa tras la 7, la 8 se reparte. |
| A2 | D-3, D-5, D-7 · orden, pieza, reloj visible | VERDE | Gancho entre la recogida y `beginHand` (`GameTable.jsx:3007-3017`). «Omitir» a 5035 y 5020 ms; tope a 30047 y 30085 ms; a oscuras, 5021 y 5007 ms vistos. Usa `OMITIR_MS` y `PAUSA_ANUNCIO_MS`. INV-45 en `PausaAnuncioIA.jsx:46`. |
| A3 | D-8, D-9, D-10 · textos, hoja, Premium | VERDE | `textos.pvp.es.js:59-65`; `App.jsx:1183`; solo `true` es Premium. |
| A4 | D-11 · migración, guion, MED-15 | VERDE, con una desviación por aceptar | La función solo cambia en la lista blanca y en el bloque nuevo (`…anu1_eventos.sql:44`, `:66-80`). La copia comentada es idéntica al guion. **Desviación:** §2.2 pide «valor mal formado → `medicion_invalida`»; el código y el guion devuelven `false` sin fila. Es coherente con «no tocar nada más»: esa fila solo la escribe `aplicar_efectos`. |
| A5 | D-12 · arnés | VERDE | `comun.mjs:418-443`; causa en `juego.mjs:101-106`; `anu.bandera` 2/2. |
| A6 | PvP sin cambio visible | VERDE | Mismo DOM en la pieza extraída. `pvp` 20/20 celdas, 62/62 escenas, 122/122 varas LM; `pvp lm` 101/101. |
| R1 | Subtítulo «De siempre» | VERDE | `textos.es.js:580`. |
| R2 | Subtítulo «Esta semana» (D-16) | NO PUDE VERIFICAR | **No está construido:** `textos.rnk.es.js:17` sigue con «Quién sumó más esta semana». La ficha lo prevé («si no cabe, STOP con la medida»). La caja es de una línea con recorte (`rankings.css:85-87`), así que es creíble, pero la cifra «644 px de 335» (Rankings v1.6 §6.11) no tiene registro en el scratchpad: está el guion `medirSub.mjs`, no su salida. |
| R3 | Cabecera opaca y puerta en `rnk` | VERDE | `rankings.css:505-506`; `rnk-cabecera` 2/2, solo en 360×640. |
| R4 | Rankings v1.6 | VERDE | v1.5 marcada «Sustituido». La v1.6 dice que el subtítulo de la semana está sellado y sin construir. |
| V | Varas de §2.5 | **ROJO** | **`diagDSK humo` salió rojo, código 1** (`r-humo.log`, final; `ronda.log`). El único modo rojo es `suma`, puerta `suma-contador`, caso «premium». Las demás varas, verdes; 1.8b en 184,6 KiB, igual que la base. |

> **Veredicto global: no es VERDE.** Hay un ROJO.
>
> **El ROJO · `humo` / `suma-contador`.** No lo causa esta tanda:
> - `scripts/suma/suma.mjs:261` exige que `App.jsx` tenga `const esPremium = false`.
> - Esa constante pasó a ser una condición real en `a445ac5` (TIE-1b 1b-iii). `App.jsx:632` es idéntica en `78e4590`, y `suma.mjs` no se tocó desde `aef0e9a`.
> - No corrí `humo` sobre la base; lo deduzco de la aserción y del historial.
>
> Lo mínimo para resolverlo: que el rector o Victor decidan por escrito si se recablea esa aserción en esta tanda o si se acepta el rojo como heredado. La ficha pide `humo` en verde antes del STOP-A y no autoriza tocar `suma.mjs`; nadie debe corregirlo por su cuenta.
>
> **Debe decir el informe del STOP-A**
> 1. `humo` en rojo, con su causa, sin contarlo como verde.
> 2. El subtítulo de «Esta semana» sin construir, con la medida pegada y la decisión que se pide a Victor. El punto 2 de sus pruebas habla de «los dos subtítulos» y hoy solo verá uno nuevo.
> 3. La desviación `medicion_invalida` → `false`.
> 4. La consulta del bono, entera. Hoy solo está en el scratchpad (`bono.sql`).
>
> **Avisos menores (no son ROJO)**
> - `src/dev/bancoImitado.js:46` dice «Espejo en `bancoImitado.test.js`». El espejo está en `src/lib/anuncioIAMedir.test.js:46-98`.
> - **Para el mapa del tramo C:** `scripts/testEntradaLigera.test.js:119` exige que existan los archivos de su lista. Si va en el commit `a`, antes que `p` (`PausaAnuncioIA.jsx`, `AnuncioCuadro.jsx`, `anuncio.css`), `vitest` fallará en `a` aislado. Ese archivo tiene que viajar con `p`, o después.
>
> No edité nada.

**Qué se hizo con él**

- **ROJO:** no se corrigió por cuenta propia. Se resolvió con la decisión 2 (§2.2).
- **R2:** repetí la medida guardando su registro; salieron las mismas cifras. Construido con la decisión 1 (§3).
- **Comentario de `bancoImitado.js`:** corregido (era mío, de esta tanda).
- **`testEntradaLigera.test.js`:** va en el commit `p` (§7).

### 6.2 · Segundo pase, sobre el ajuste

> Base `78e4590`, árbol sin commits: 29 archivos modificados y 16 nuevos.
> - **Corrí yo:** eslint 0 · vitest 3529/3529 (136 archivos) · `ctlSuma.mjs` del scratchpad, que solo lee.
> - **Leí de los registros, sin correrlo:** `r2-rnk.log`, `r2-humo.log`, `peso2.log` y `r-sub.log`. Ningún archivo de `src/` o `scripts/` es posterior a los tres primeros.

| # | Punto | Veredicto | Evidencia |
|---|-------|-----------|-----------|
| 1 | Alcance | VERDE, con una desviación por aceptar | Todo sale de las decisiones 1–3. `suma.mjs` está autorizado por la decisión 2; `Rankings.jsx`, `rankings.css`, los textos y su prueba, por la 1. **Desviación:** el permiso escrito es «hasta 22 px» y en 744×1100 y 1920×1080 la lista cede **22,3** (`r2-rnk.log:70-71`). La puerta lo admite redondeando: `Math.round(cede) <= 22`, al final de `rnk-subtitulo` en `scripts/rnk/rnk.mjs`. El informe lo declara en §3, no en §5. Es una línea exacta de esa letra; la cifra ya era 22,3 en la medida del STOP-A (`r-sub.log`). |
| 2 | Protegidos | VERDE | Ninguno de `protegidos.json` en el diff. `protegidos-abiertos.json` con `"archivos": []`. |
| 3 | CSS aditivo | VERDE | Sin `!important` en el diff. `rankings.css:515` y `:522` ganan por especificidad a `.rnk-sub` (`:79`) y a `.sal .rnk-sub` (`letra.css:21`), no por orden de carga. No tocan las reglas de rejilla (`:363`, `:386`, `:484`). Óvalos sin tocar. |
| 4 | Dos caminos de render | NO APLICA | El ajuste no toca la mesa. Lo ya revisado sobre mesas de 2 y de 5 sigue valiendo. |
| 5 | Metros recableados | VERDE | `suma.mjs:262-264` traduce la aserción vieja a la constante real. Sigue exigiendo una sola definición, y ahora además que llegue a `decidir({…})`. Ningún umbral existente bajó y no hay referencias reselladas. `.rnk-sub` también lo mide `lec` (`lec.mjs:53`), pero solo el tamaño de letra, que no cambia; `lec` no se corrió ni se pedía. |
| 6 | Verdes de verdad | VERDE | **`suma`:** verde con la App de hoy y ROJO en las seis mutaciones (vuelve a `false`, siempre `true`, sin mirar la cuenta, dos definiciones, no llega a `decidir`, `decidir` con `false`). **`rnk-subtitulo`:** exige texto entero, 2 o 3 líneas, cuatro cajas idénticas en las cuatro vistas y cuatro textos distintos; sin la reserva o con la caja de antes cae. El control de una línea da `entero=false` en los siete tamaños. **`rankingsVentanaCore.test.js:25-32`:** fija los dos textos sellados; con el texto viejo falla. |
| 7 | Residuos | VERDE | Sin `console.log` ni `debugger` nuevos en lo del ajuste. Los guiones sueltos y las capturas están en el scratchpad, no en el repo. |
| 8 | Mapa archivo → commit | NO APLICA (es del STOP-C) | Como propuesta, §7 cubre los 45 archivos una sola vez. `suma.mjs` va en `a`; `textos.rnk.es.js`, `Rankings.jsx` y su prueba, en `r`. Avisa de que `rnk-cabecera` y `rnk-subtitulo` salen rojas entre `a` y `r`. |
| 9 | Informe (§1.2, §3, §5.1, §7, §8) | VERDE, salvo un punto sin registro | La tabla de §3 coincide con `r2-rnk.log:65-71` y con `r-sub.log`. §5.1 recoge la aceptación de la decisión 3. **NO PUDE VERIFICAR** el punto «Además, sin puerta fija» (1366×768, 1366×623, 1024×768, 851×393, 320×568 y Verdana 40,2 / 293): están el guion `verSub.mjs` y las capturas, pero no su salida escrita. |
| D1 | Decisión 1 · subtítulo | VERDE | Texto idéntico al de D-16 (`textos.rnk.es.js:19`). Caja reservada con `data-reserva` (`Rankings.jsx:306`, `rankings.css:515-528`). `rnk-subtitulo` 7/7: 2 líneas, 3 en acostado, `quietas=true`, «Cierra en 3 días» entero y lista entera. |
| D1b | Rankings v1.6 §6.11 | VERDE | Dice los dos subtítulos, la caja reservada y lo que cuesta. Ya no queda nada como sin construir. |
| D2 | Decisión 2 · `humo` | VERDE | `r2-humo.log`: código 0, todos los modos con veredicto en verde. `suma-contador` 6/6, con el caso «premium» en la línea 112. |
| D3 | SQL de Victor (§8.1 y §8.2) | VERDE | Columnas y `check` de `plan` correctos contra `20261203150000_tie1b_tienda.sql:395-400`. `lower(username)` es único (`0001_sup2a_identidad.sql:46`). La baja deja la tabla vacía, como pide B1 (`tie1b_verificacion.sql:347-348`). `datos` existe y `valor` no (`20261116120000_med1a_eventos.sql:35-40`). Son las mismas sentencias del informe de TIE-1b 1b-iii §2.3. No ejecuté el SQL, y la corrida en el banco en memoria que cita §8.1 no dejó salida. |
| V | Varas pedidas | VERDE | eslint 0 · vitest 3529/3529 · 1.8b 184,6 KiB (techo 200) · `rnk` verde en todas sus puertas · `humo` código 0. |
| R | ¿Rompe algo de lo ya revisado? | VERDE | `rnk-cabecera` 2/2, `rnk-corona` 14/14, `rnk-2col` 6/6, `rnk-banda` 6/6 y `rnk-cierra` 5/5 siguen verdes con la caja nueva. Nada del tramo A cambió en código. |

> **Veredicto global: VERDE** (ningún ROJO).
>
> **Pide respuesta por escrito de Victor o del rector**
> - Aceptar los **22,3 px** frente a los «hasta 22» autorizados, y anotarlo en §5 junto a las demás desviaciones. Sin esa aceptación, la puerta da por bueno algo 0,3 px por encima de la letra del permiso.
>
> **Avisos menores (no son ROJO)**
> - `src/styles/rankings.css:476-477` dice que el hueco libre de la columna izquierda queda en «≥ 82 px (832×384)». Con la caja de tres líneas, del pie del subtítulo a la banda quedan unos 54 px (`r2-rnk.log:69`: 240,6 → 294,5). El comentario quedó viejo; la pantalla está bien.
> - `r2-rnk.log` da para `rnk-cabecera` un control de Δ 15 y 11 en el centro; §2.1 del informe dice 17 y 12, de la ronda anterior. Hay que cambiarlo al actualizar §2.1.
> - `supabase/functions/mia/corpus.md:482-483` cita los dos subtítulos viejos; el informe, al final de §5, solo nombra el primero (`:482`). Corresponde al tramo B.
>
> No edité nada ni levanté servidores.

**Qué se hizo con él**

- **22,3 px:** anotado en §5, punto 2; espera respuesta.
- **Lo que no tenía registro:** los tamaños de más y el SQL de §8 se volvieron a correr guardando la salida (`r2-verSub.log` y `r2-sql.log`, en el scratchpad). Mismas cifras.
- **Los tres avisos menores:** corregidos el comentario, §2.1 y la nota del tramo B.

### 6.3 · Tercer pase, antes del STOP-C (tramo B y mapa)

> Base `78e4590`, árbol sin commits ni `git add`: 36 archivos modificados y 19 nuevos (55).
> - **Corrí yo:** eslint 0 · vitest 3533/3533 (136 archivos) · `testFuncionMia` 35/35 · comparaciones de solo lectura (banco, copia del corpus, versiones, SQL pegado, mapa, importaciones).
> - **Leí de los registros, sin correrlo:** `b-build`, `b-guiones`, `b-rnk`, `u2base`, `u2anu`, `u2base2`, `ias-anu1`, `completo-anu1` y los del STOP-A.

| # | Punto | Veredicto | Evidencia |
|---|-------|-----------|-----------|
| 1 | Alcance | VERDE | Los 55 archivos salen de la ficha, de las decisiones del STOP-A o del encargo del tramo B. `suma.mjs` va por la decisión 2. `docs/AJILEI_ASI-1_Corpus_v1.7.md` sigue en el árbol sin tocar, bien: lo borra Victor. Esperan un sí por escrito los 22,3 px (§5.2) y §8.8 en vez de §8.7 (§5.8). |
| 2 | Protegidos | VERDE | Ninguno de `protegidos.json` en el diff. `protegidos-abiertos.json` con `"archivos": []`. `package.json`, `pvp.css` y `src/arbitro/`, sin cambios. |
| 3 | CSS aditivo | VERDE | Sin `!important` en el diff. `anuncio.css` solo define reglas bajo `.anu`, en `fixed`. Las nuevas de `rankings.css` ganan por especificidad. El tramo B no toca CSS. Óvalos sin tocar. |
| 4 | Dos caminos de render | VERDE | El tramo B no toca la mesa. El informe (§2.1) e INV-98 dicen que se midieron mesas de 2 y de 5, y que las de 3 y 4 no. |
| 5 | Metros recableados | VERDE | `testFuncionMia.test.js` pasa a la copia v1.8 y sus dos aserciones se traducen al banco sin aflojar la regla. Ningún umbral bajado ni referencia resellada. |
| 6 | Verdes de verdad | VERDE | Las tres pruebas nuevas caen si el cambio se revierte (`testFuncionMia.test.js:363-392`): la pausa se compara con `CADA_MANOS_IA`, `PAUSA_ANUNCIO_MS`, `OMITIR_MS` y los rótulos; los subtítulos, con los de la app; el banco exige 4+4+4+3+4 frases distintas y que falten los ejemplos viejos. La cuarta prueba del salto 3529 → 3533 es la fila INV-98, en `testInvariantes`. |
| 7 | Residuos | VERDE | Sin `console.log` ni `debugger` añadidos. `dist/`, `.env.local` y `capturas-dsk/` están ignorados. Un solo worktree; no quedan los de `u2`. Los 19 nuevos, en LF. |
| 8a | Mapa archivo → commit | VERDE | 56 entradas: los 55 del árbol, una vez cada uno, más la baja de la v1.7. Sin duplicados ni faltas. Orden n, s, a, p, r, m, d, como la ficha. |
| 8b | Cada commit construye solo | NO PUDE VERIFICAR (no abrí worktrees) | **Por lectura no veo nada que falle.** Ningún archivo importa uno nuevo de un commit posterior. `textos.test.js` (n) importa `textos.es.js` (r), que ya existe en la base. `testEntradaLigera` va en `p`, con los archivos que exige. `testFuncionMia` (m) va detrás de `n` y `r`. `testInvariantes` pasa antes de `d`: las versiones que cita la base siguen en el repo. La prueba real es la del tramo C. |
| 9 | Informe | **ROJO** (una omisión en §2.4) | **Lo que falla:** la fila «`78e4590` limpio · 18 de 20 · 2 rojos» no coincide con los registros. `u2base.log` da 9/10. `u2base2.log` trae 11 resultados: 9 OK, 1 FALLA en la mano 3 y **1 FALLA más, «page.waitForTimeout: Page crashed»** (línea 14), sin línea TOTAL. Son 21 intentos, 18 verdes y 3 fallos; el informe no nombra el tercero. Parece la corrida cortada, pero no lo dice. **Lo demás coincide:** `msg` (18 de 19) y `u2` (2 de 3) están contados como rojos, con sus puertas exactas; «con la tanda», 8 de 10, manos 3 y 9; `vuelo`, 7 min 25 s; `guiones`, 33 · 26 × 2 · 17/17; `rnk`, 21 puertas y 62 s. El SQL de §4.1 y §4.2 es idéntico a los archivos. |
| B1 | Tienda v1.8 → v1.9 | VERDE | El `diff` contra la v1.8 de la base solo da lo declarado: cabecera, §5.4, §10.1, §10.2, §12, §13.6 y §14.4. §5.4 lleva el texto de la ficha. v1.8 y v1.6 marcadas «Sustituido». |
| B2 | APU-1 v1.12 → v1.13 | VERDE | Solo cambian la cabecera, el registro, §8.5, §8.6, §8.8, §10 y §13. Ninguna cifra de dinero. v1.12 marcada «Sustituido». |
| B3 | §10.2, §8.8 e INV-98, contra el código | VERDE | Cadencia y guardas: `anuncioIACore.js:13-33`. Orden: `GameTable.jsx`, `sigue` → `abrePausaIA` → `beginHand`. Premium leído en cada pausa. 5 s y 30 s: `sumaCore.js:26` y `esperas.js:74`. `vivosTrasAnte` coincide con `startHand`. Las puertas que citan están verdes en `r-anu.log`. |
| B4 | INV-45, 84, 87, 96, 97 y §6 | VERDE | INV-45: `PausaAnuncioIA.jsx` y `AnuncioPvP.jsx`. INV-84: las cuatro claves, fuera de la entrada. INV-87: igual que la migración. INV-97: `App.jsx:632` y `:1183`. §6: `anu` 598,7 s; `rnk` 21 puertas y 62 s. Recuento: 98 filas, 92 vigiladas y 26 parciales, contadas. **NO PUDE VERIFICAR** «32 llevan un límite declarado»: el documento no dice con qué criterio se cuentan. |
| B5 | Corpus v1.8 | VERDE | Las 19 frases y las cinco reglas, idénticas al archivo de `Downloads`; la regla tras el cierre, también. La copia de `docs/` es idéntica desde «# PARTE A». Las tres líneas de B.13 son las de la Fase 0 (B6.3). Nada más cambia que lo declarado. En la Parte B nada contradice la pausa. |
| B6 | Mia v1.1 `:371-372` | VERDE | «Vigente: v1.8»; la historia suma v1.7 y v1.8 y ya no dice que queda la v1.6. |
| B7 | Código de A y R sin cambios | VERDE | Ningún archivo de `src/` o `scripts/` es posterior al 11-dic 19:42, salvo `testFuncionMia.test.js`. `b-build.log` da los mismos nombres con huella que `build2.log` y `build3.log`, así que las varas del STOP-A y las de la noche miden este mismo código. |
| B8 | 1.8b del tramo B (§2.3) | VERDE | El resultado del 12-dic no quedó en ningún registro. Los 184,6 KiB son de `peso2.log` (11-dic), sobre un paquete idéntico. |

> **Veredicto global: no es VERDE.** Hay un ROJO, del informe; ni el código ni los normativos tienen ninguno.
>
> - **ROJO 9 · lo mínimo:** en §2.4, contar la corrida que falta de `78e4590`: 21 intentos, 18 verdes, 2 rojos en la mano 3 y 1 página caída, diciendo si fue el corte de la corrida. El diagnóstico se mantiene: la base también falla sin la tanda.
>
> **Esperan respuesta por escrito de Victor o del rector**
> - Los 22,3 px frente a «hasta 22» (§5.2).
> - La regla de APU-1 en §8.8 y no en §8.7 (§5.8).
>
> **Avisos menores (no son ROJO)**
> - **Causa de `u2`:** §2.4 la afirma («sale la recarga automática»), pero de los cuatro rojos en la mano 3 o 9 solo uno la registró (`u2base2.log:10`). El informe lo dice para la base, pero no que los dos rojos «con la tanda» tampoco guardaron el motivo. Es una deducción razonable; conviene escribirla como tal.
> - **Corpus, «una frase»:** A.2.7 pide «solo una frase de cierre» y A.2.5 «una sola frase» si insiste, pero C-1 a C-3 y casi todas las I tienen dos oraciones. Viene así del banco aprobado.
> - **Corpus, soporte:** §5 dice que las frases S piden el usuario y lo que pasó. S-3 no pide el usuario, y A.2.6 sí lo exige.
> - **La prueba del banco** no compara las frases con el original: una palabra cambiada pasaría en verde. Hoy coinciden; lo comprobé aparte.
> - **El banco nombra «IDI-1»** (regla 3) y eso viaja en el corpus. Es lo pedido, «tal cual».
> - **Tiempo del tramo B:** §9 da solo la hora de inicio; la ficha pide el tiempo real.
>
> No edité nada ni levanté servidores.

**Qué se hizo con él**

- **ROJO 9:** tenía razón. No lo corregí por mi cuenta; Victor lo autorizó en el STOP-C y la fila de §2.4 ya lleva las cifras reales. Lo que pasó: la segunda repetición sobre la base pedía 24 intentos con un límite mío de 590 s. El límite la cortó en el intento 11, que iba a medias y quedó anotado como «Page crashed».
- **Los 22,3 px y §8.8:** aceptados por Victor en el STOP-C.
- **Avisos menores:** en §2.4, la causa de `u2` va como deducción; «una frase» se resolvió en la regla (decisión 4 del STOP-C); los otros dos del corpus, en §5; el tiempo, en §9. El de «IDI-1» se queda: el banco entra tal cual.
- **1.8b (B8):** la corrí el 12-dic y dio 184,6 KiB, pero no guardé su salida.

---

## 7 · Mapa archivo → commit

Con el conforme de Victor, en este orden sobre `78e4590`. Cada commit se probó aislado con `npm run aislado` antes de hacer el siguiente: worktree en el scratchpad, unión de `node_modules`, `.env.local`, `vite build`, vitest y eslint.

| Commit | SHA | Build | vitest | eslint |
|---|---|---|---|---|
| **n** | `42a02fa` | 0 | 135 archivos, 3514 pruebas | 0 |
| **s** | `8a13e2a` | 0 | 136 archivos, 3526 pruebas | 0 |
| **a** | `c073ab4` | 0 | 136 archivos, 3529 pruebas | 0 |
| **p** | `51582bc` | 0 | 136 archivos, 3529 pruebas | 0 |
| **r** | `0950365` | 0 | 136 archivos, 3529 pruebas | 0 |
| **m** | `82b9180` | 0 | 136 archivos, 3532 pruebas | 0 |
| **d** | el que contiene este informe | — | — | — |

Ninguna prueba falló ni se omitió en los seis. La de `d` va en el mensaje de cierre, porque el informe no puede contar su propio commit.

| Commit | Archivos |
|---|---|
| **n** · núcleo y textos | `src/lib/anuncioIACore.js` · `src/lib/anuncioIACore.test.js` · `src/config/textos.anuncio.es.js` · `src/config/textos.pvp.es.js` · `src/config/textos.test.js` |
| **s** · medición | `supabase/migrations/20261211180000_anu1_eventos.sql` · `supabase/pruebas/anu1_verificacion.sql` · `supabase/consultas/med_15_pausa_ias.sql` · `supabase/consultas/med_13_vigilancia.sql` · `supabase/consultas/README.md` · `scripts/eco/guionesCore.mjs` · `scripts/eco/guionesCore.test.js` · `scripts/eco/consultasCore.mjs` · `scripts/eco/consultasCore.test.js` · `src/lib/anuncioIAMedir.js` · `src/lib/anuncioIAMedir.test.js` · `src/dev/bancoImitado.js` |
| **a** · arnés | `scripts/anu/anu.mjs` · `scripts/arnes/comun.mjs` · `scripts/arnes/juego.mjs` · `scripts/arnes/juego.test.js` · `scripts/arnes/autojuego.mjs` · `scripts/arnes/nucleo.mjs` · `scripts/arnes/orquestaCore.mjs` · `scripts/diagDSK.mjs` · `scripts/testDistSinMoldes.test.js` · `scripts/rnk/rnk.mjs` · `scripts/suma/suma.mjs` (decisión 2) |
| **p** · pantallas | `src/components/AnuncioCuadro.jsx` · `src/components/PausaAnuncioIA.jsx` · `src/styles/anuncio.css` · `src/dev/pausaAnuncioDev.js` · `src/screens/AnuncioPvP.jsx` · `src/components/GameTable.jsx` · `src/App.jsx` · `scripts/testEntradaLigera.test.js` |
| **r** · Rankings | `src/config/textos.es.js` · `src/config/textos.rnk.es.js` · `src/screens/Rankings.jsx` · `src/styles/rankings.css` · `src/screens/rankingsVentanaCore.test.js` |
| **m** · corpus de Mia v1.8 | `supabase/functions/mia/corpus.md` · `docs/AJILEI_ASI-1_Corpus_v1.8.md` · `docs/AJILEI_ASI-1_Corpus_v1.7.md` (**baja**: la borró Victor) · `scripts/testFuncionMia.test.js` · `docs/AJILEI_ASI-1_Mia_v1.1.md` |
| **d** · documentos e informes | `docs/AJILEI_Tienda_v1.6.md` · `docs/AJILEI_Tienda_v1.8.md` · `docs/AJILEI_Tienda_v1.9.md` · `docs/AJILEI_APU-1_Reglas_v1.12.md` · `docs/AJILEI_APU-1_Reglas_v1.13.md` · `docs/AJILEI_Rankings_v1.5.md` · `docs/AJILEI_Rankings_v1.6.md` · `docs/AJILEI_Invariantes_v1.0.md` · `docs/reportes/AJILEI_ANU-1_Fase0_Informe_v1.0.md` · este informe |

`m` va detrás de `n` y de `r` porque su prueba lee los textos y las constantes de los dos. `d` va el último porque Invariantes cita archivos de todos.

Entre `a` y `p`, `diagDSK anu` existe sin la pantalla que mide, y entre `a` y `r`, `rnk-cabecera` y `rnk-subtitulo` salen en rojo. La prueba de cada commit aislado no los corre.

---

## 8 · Lo que hace Victor

**Ahora:**

1. El push, el 12-dic después de las 20:00, con los tres SHA.
2. Tras el push, desplegar Mia: `npx supabase functions deploy mia --use-api --remote`. Preguntarle «¿hay anuncios jugando contra las IAS?» y, dos veces, algo fuera de tema: deben salir dos frases distintas del banco.
3. En ajilei.io: siete manos contra las IAS y los subtítulos de Rankings.

**Hecho tras el STOP-A (ficha §2.6; resultados en §2.4 y §2.5):**

1. **Base:** `npx supabase db push --remote --dry-run` (debe listar solo la migración `anu1`) → `npx supabase db push --remote` → el guion de §4.2 en el Editor, guardado como «ANU-1 · verificación», con sus 7 filas pegadas en el chat. La consulta de §4.3, una vez y sin guardar; el resultado, al chat.
2. **PC con bypass:** `npm run dev` y `http://localhost:5173/?anu=cada:2` → Retar a las IAS, dos manos: la pausa, «Omitir» a los 5 s, «Quitar publicidad» → «Premium · Pronto», y la mano 3 se reparte. Mirar la composición. En Rankings: la cabecera opaca al desplazar, los dos subtítulos nuevos de Las grandes fortunas, y que nada se mueva al pasar de una pestaña o de una ventana a otra.
3. **S25 por túnel**, con `test1976`: siete manos reales, en vertical y acostado; luego, como Premium, siete manos sin pausa (§8.1). La guiada, sin pausa. Rankings: los dos subtítulos enteros con la letra de ese teléfono. Y la consulta de sus eventos (§8.2).
4. **De noche:** el control de las IAS y, después, `completo --solo u2,vuelo`. Nunca dos a la vez.
5. Nada durante el ensayo de la Noche ni el sábado 12 de 16:00 a 20:00.

### 8.1 · `test1976`, Premium para la prueba

Esquema real (`20261203150000_tie1b_tienda.sql:395-400`): la tabla es `public.premium`, con `jugador_id` (clave, de `auth.users`), `hasta`, `plan` (`'mes'`, `'semestre'` o `'anio'`) y `actualizado_en`. Premium es quien tiene `hasta > now()`. El nombre vive en `public.profiles.username`. Son las mismas dos sentencias de TIE-1b 1b-iii, probadas otra vez en el banco en memoria con las 33 migraciones; nunca contra producción desde aquí.

**Hacerlo Premium** (7 días). Se pega y se corre una vez en el SQL Editor, sin guardar:

```sql
insert into public.premium (jugador_id, hasta, plan)
select p.id, now() + interval '7 days', 'mes'
  from public.profiles p
 where lower(p.username) = 'test1976'
on conflict (jugador_id) do update
   set hasta = excluded.hasta, plan = excluded.plan, actualizado_en = now()
returning plan, hasta, hasta > now() as vigente;
```

Debe devolver **una** fila con `vigente = true`. Si devuelve cero, no hay ninguna cuenta con ese nombre. Después, **recargar la app** en el teléfono: pregunta si es Premium una vez por carga. Mientras lo sea, su corona la ven también los demás en Rankings.

**Deshacerlo**, al terminar:

```sql
delete from public.premium
 where jugador_id = (select p.id from public.profiles p where lower(p.username) = 'test1976')
returning plan, hasta;
```

Debe devolver **una** fila. Borra en vez de dejar una fila vencida, porque «TIE-1b · verificación» (fila B1) espera la tabla vacía. Recargar la app otra vez.

### 8.2 · Sus eventos

La ficha pide la columna `valor`, que no existe en `public.eventos`: se llama `datos`. La consulta buena:

```sql
select tipo, datos
  from public.eventos
 where tipo like 'anuncio_ia%'
 order by creado_en desc
 limit 10;
```

Por cada pausa, un `anuncio_ia_inicio` (`mano`, `reto`) y su cierre: `anuncio_ia_omitido` o `anuncio_ia_vuelto` (`mano`, `reto`, `ms`). De las siete manos jugadas como Premium, ninguno. Trae los diez últimos de **todas** las cuentas; con la app aún sin publicar, solo debería haber los de esta prueba.

---

## 9 · Tiempos y aforo

- Empezó el 11-dic a las 17:11 y el STOP-A se cerró hacia las 19:10: unas 2 h de las 5 de tope. La ronda de varas ocupó desde antes de las 18:02 hasta las 19:00.
- El ajuste tras las tres decisiones: de las 19:12 a las 19:46, unos 35 minutos, 20 de ellos de `humo`.
- El tramo B: el 12-dic, de las 11:12 a las 11:30 (hora de Chicago), unos 20 minutos, 5 de ellos del revisor. El tramo C: desde las 11:33, unos 10 minutos.
- El plan no cortó la sesión. La conversación se resumió automáticamente por su longitud; el trabajo siguió sobre el mismo árbol.
- **«Actualizar el corpus de Mia»:** hecho (v1.8). Falta que Victor despliegue `mia`.
- **iOS:** nada validado en un iPhone ni en un iPad. La pausa se probó en la PC y en el S25.
