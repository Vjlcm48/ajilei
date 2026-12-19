# AJILEI · GEN-1 · Generador de usuarios · Informe de la Fase 0 v1.0 (solo lectura)

**Fecha:** 18-dic-2026 · **Ficha:** `AJILEI_GEN-1_Fase0_v1.0.md` · **Ejecutor:** Claude Code · **Alto:** STOP-0.
**Leyenda:** ⟂ = lo trae un lector `Explore` y no lo he comprobado yo. Sin marca = comprobado por mí en el archivo citado.

---

## §0 · Constancia del árbol

```
$ git rev-parse --short HEAD
2cca185
$ git status --short
(vacío)
$ git worktree list
C:/Users/victo/OneDrive/Documents/ajilei  2cca185 [main]
```

- Árbol limpio y un solo worktree. **No hay archivos ajenos sin commit** del otro frente (avatares a 512 / animaciones de Mia).
- Única escritura de la sesión: este informe, sin `git add`. No se levantó ningún servidor ni se corrió `vitest`, el arnés, `npm run build`, nada contra la base real ni contra Google.
- No se abrió ningún protegido (`docs/AJILEI_Protegidos_v1.0.md:93-103`, siete archivos).
- **Tres correcciones a premisas de la ficha** (detalle en su bloque):
  1. `premio_guiada_hc` **no** mira el libro: es una función pura. Quien mira `premio_invitacion` es `guiada_premio_invitacion(p_uid)`, y lo hace **por cuenta, no por huella** (B4.3).
  2. La lista de tipos de «Esta semana» **no es una línea**: está en el índice parcial y en el cuerpo de `semana_fortunas`, en el espejo `SUELTOS` del banco imitado y en cuatro guiones de verificación (B4.5).
  3. Los «guiones modelo `tut1_guiada` y `rnk2_semana`» son **migraciones**. Los guiones son `supabase/pruebas/tut1_verificacion.sql` y `rnk2_verificacion.sql`.

---

## B1 · Lo que dicen los documentos

### B1.1 · Normativo del Generador
- **No existe** `docs/AJILEI_Generador_de_Usuarios_*.md`, ni ningún normativo de invitaciones o referidos. `?inv=` aparece **0 veces** en `docs/` ⟂. **La tanda lo creará.**
- Reglas ya escritas que GEN-1 hereda:
  - **Tutorial v1.6 §1.2** `:68` ⟂: la tarjeta de la guiada **no sale** si se llega con `?sala=`.
  - **Rankings v1.6 §5** `:235` ⟂: «El premio de invitación (GEN-1) y cualquier tipo nuevo que sume entran en la lista de abonos sueltos **en la migración que estrene su tipo**».
  - **Rankings v1.6 §13** `:439` ⟂: lo mismo para PAS-1 y GEN-1.
  - **ECO-1 v1.4 §12** `:134` ⟂: «Con un enlace a una mesa… «Ir a tu mesa»… la invitación sigue viva: al volver, sale otra vez».
  - **SUP-2b** `:18` ⟂: «Cuenta obligatoria para jugar. Sin modo invitado».
- **Piezas de GEN-1 que ya están en el código:**
  - `src/lib/origen.js:46` ya escribe `origen = 'invitacion'` cuando llega `?sala=`.
  - El CHECK del servidor lo admite (`supabase/migrations/20261116120000_med1a_eventos.sql:188`).
  - `supabase/consultas/med_14_generador.sql:1-5` ⟂ dice: «Los `inv_*` la afinan cuando GEN-1 exista».
  - `src/components/FormularioPuerta.jsx:134-137` reserva el hueco «Entrar con Google, próximamente» (SUP-3).

### B1.2 · Tutorial v1.6 §1.5
- `:181` ⟂: «**2.000 HC** a quien llega limpio: **sin ninguna mano jugada**… **y sin premio de invitación cobrado**. A todos los demás, **1.000 HC**».
- `:182` ⟂: «Los premios de entrada, fuera del bono universal de 2.500, **suman como máximo 2.000 por persona**. El invitado de GEN-1 cobra 1.000 al registrarse por el enlace y 1.000 al hacer la guiada».
- `:183` ⟂: el servidor mira la mano cerrada y «si existe el premio de invitación (tipo reservado `premio_invitacion`, que estrena GEN-1)».
- `:184` ⟂: una por persona, por huella del correo.
- `:191` ⟂: «**Cobra 1.000 HC al registrarse por el enlace** (`origen = 'invitacion'`; se construye en GEN-1 1c)».
- **SQL vigente** (`supabase/migrations/20261121150000_tut1_guiada.sql`):
  - `premio_guiada_hc(p_tramo)` en `:92-103` ⟂: limpio 2000, jugado 1000, invitado 1000.
  - `guiada_premio_invitacion(p_uid)` en `:164-172`: `exists (… movimientos m where m.jugador_id = p_uid and m.tipo = 'premio_invitacion')`.
  - `guiada_tramo` en `:175-187`: el orden es invitado, luego jugado, luego limpio.
  - El comentario de `:158-163` ya prevé el cambio: «Si GEN-1… guarda la marca por huella… redefine ESTA función y nada más».

### B1.3 · ECO-1 v1.4
- **§3 el bono**, `:36-38` ⟂: «2.500 HC, una vez por persona, al crear el perfil. Persona = correo canónico. En Gmail/googlemail: minúsculas, sin puntos en la parte local, sin lo que va desde el `+`, dominio gmail.com. En el resto de dominios: minúsculas». La huella sha256 no tiene vínculo con la cuenta y no caduca.
- **SQL de la huella:** `correo_canonico` en `eco1a_libro.sql:284-309` y `huella_correo` en `:318-328` ⟂.
- **§12 La llegada**, `:127`: «**Solo con el bono recién cobrado:** el saldo que dice el servidor tiene que ser exactamente el bono. Con otro saldo… la marca se borra».
- **Desfase del normativo:** la lista de tipos de §2 (`:31`) no incluye `premio_guiada` ni `pack` ⟂. La v1.5 de GEN-1 debería ponerla al día.

### B1.4 · Rankings v1.6
- **Regla de «Esta semana»**, §5 `:230-235` ⟂:
  - Suman las mesas con neto positivo y los sueltos `constancia`, `video`, `premio_guiada`, `pack` y `bono_bienvenida`.
  - No suman `ajuste_admin`, `consulta`, `compra`, `resultado_pvp` ni la devolución.
  - Vive en el cuerpo de `semana_fortunas` y en el índice de §8.1.
- **Mini-perfil:** `:319` y `:343` ⟂ (bandera, estado solo en VE, isotipo por defecto). **Desfase:** `:341` dice «el país no existe», pero `profiles.pais` y `profiles.estado` existen desde `cfg1b_perfil.sql:37-38` ⟂.
- **Ninguna regla de ranking ni de filtro por país.**
- **Fila pendiente de §12**, `:428` ⟂: `ranking_semana_mio` debe devolver la hora del servidor «con la próxima migración que toque Rankings». POST-1 la dejó fuera (D-3), como dice `post1_semana.sql:30-31`, que he leído.

### B1.5 · Invariantes (solo hay `AJILEI_Invariantes_v1.0.md`, con 103 filas)
- **INV-12**: censo de claves. Una clave `ajilei.*` nueva entra en `scripts/testClavesAlmacen.test.js`.
- **INV-71** ⟂: borrar la cuenta lo borra todo menos `bonos_bienvenida`.
- **INV-78** ⟂: la huella no se mueve al cambiar el correo.
- **INV-83** ⟂: `authenticated` lee e inserta `profiles` por columnas, y el Bautizo inserta `id`, `username`, `origen` y `origen_datos`. «Una columna nueva que el Bautizo tenga que escribir necesita su `grant insert`».
- **INV-84** ⟂: toda pantalla nueva nace diferida; los textos de un trozo viajan con él.
- **INV-87** ⟂: `origen` se escribe una vez; lista blanca de `registrar_evento`.
- **INV-99** (`:139`): La llegada sale «solo si la marca es de esa misma cuenta **y** el saldo que contesta el servidor es exactamente el bono de bienvenida». **Choca con el invitado (3.500): hay que reescribirla.**
- **INV-100** ⟂: el código de la invitación se gasta al pedir la unión, no al arrancar.
- **INV-66, INV-67, INV-91** ⟂: la semana del libro, el lugar público en los rankings y «Cierra en…» con la hora del servidor.
- **INV-73, INV-74** ⟂: banderas; un solo país, con estado solo para VE.
- **INV-07** (piso táctil del lobby), **INV-101** y **INV-103** (el lobby no se mueve) ⟂.
- **Google:** ningún invariante.

### B1.6 · Mia (v1.3) y el corpus v1.11
- `corpus.md` = `docs/AJILEI_ASI-1_Corpus_v1.11.md` desde «PARTE A» ⟂; lo vigila `scripts/testFuncionMia.test.js`.
- **Invitar:** `corpus.md:342`, `:366` y `:371-372` ⟂ hablan del código AJ- y de «Compartir» de la sala. **No hay nada de premio por invitar.**
- **Bono:** `:143-145` y `:582` ⟂.
- **Google o registro:** nada (`:547` solo menciona Google Play) ⟂.
- **País:** `corpus.md:565`: «No sirve para nada más; **no hay ranking por país**». **Hay que corregirla en la v1.12.**
- **Dónde encajan las frases nuevas** ⟂: invitar en B.14 (`:340`) o B.15 (`:368`), el bono del invitado en B.5 (`:142`), el país en B.18 (`:507`) más la corrección de B.19, y Google en una viñeta de B.1 (`:92`).

---

## B2 · Registro, Bautizo y «Entrar con Google»

### B2.1 · Cómo se entra hoy
- **Envío:** `supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true } })` en `src/hooks/useAuth.js:341-344`.
- **Canje:** `supabase.auth.verifyOtp({ email: correo, token: codigo, type: 'email' })` en `useAuth.js:361`.
- **Cliente:** `src/lib/supabase.js:44-46` crea el cliente **sin bloque `auth`**. Rigen los valores por defecto de auth-js 2.112.4: `flowType: 'implicit'` (`node_modules/@supabase/auth-js/dist/module/GoTrueClient.js:21`), `persistSession`, `autoRefreshToken` y `detectSessionInUrl` en `true` ⟂.
- **Sesión:** en `localStorage`, clave `sb-<ref>-auth-token` (el arnés la siembra igual: `scripts/cap/capMesa.mjs:156-196`).
- **Al volver con sesión viva** ⟂:
  - El efecto A de `useAuth.js:187-200` (`onAuthStateChange`) y el efecto B de `:208-226` (`getSession` con tope).
  - Los estados de `:305-311`: `SIN_SESION` → Portada; `SESION_SIN_PERFIL` → Bautizo; `COMPLETO` → la cascada de `screen` (`App.jsx:1002-1007`).

### B2.2 · El Bautizo, el bono y La llegada
- **Perfil:** es un `insert` directo desde el cliente, no una RPC: `src/lib/perfilApi.js:49` ⟂, llamado por `useAuth.crearPerfil` (`:373-404`).
  - Escribe `id`, `username`, `origen` y `origen_datos` (`utm_*`, `sala`, `zona_horaria`, `idioma`, `llegada`; `origen.js:55-63`) ⟂.
  - **El país no** se escribe aquí: lo pone después `cambiarLugar` (`useAuth.js:441`) ⟂.
  - Si el CHECK rechaza la medición (23514), el insert se repite una vez sin ella ⟂.
- **Bono:** lo da el disparador `profiles_abrir_billetera_trg after insert on profiles` → `al_crear_perfil()` → `abrir_billetera(new.id)` (`eco1a_libro.sql:567-650`) ⟂.
  - Lee `auth.users.email` y calcula la huella.
  - Ejecuta `insert into bonos_bienvenida (correo_hash) on conflict do nothing`; si no inserta, devuelve `ya_otorgado`.
  - Paga con `aplicar_movimiento(…'bono_bienvenida', 2500, 'bono:'||huella…)`.
- **Marca de La llegada:** `ajilei.llegada = { uid, origen }` (`src/lib/llegada.js`), escrita **antes** del insert (`useAuth.js:382-384`) ⟂.
- **La condición de disparo**, comprobada en `src/lib/llegada.js:37-39`:
  ```js
  export function confirmaRegalo(saldo) {
    return typeof saldo === 'number' ? saldo === BONO_BIENVENIDA : null
  }
  ```
  La usa `App.jsx:495` y `:1105`. `darRegalo` cuenta `{desde: 0, hasta: BONO_BIENVENIDA}` (`:511-514`) ⟂. **Confirmado: se dispara contra la constante 2.500.**

### B2.3 · Google en Supabase
- **No hay nada preparado:** ni `signInWithOAuth`, ni `redirectTo`, ni `linkIdentity` en `src/` ⟂. Solo el texto de `FormularioPuerta.jsx:134-137`.
- **Versión:** `"@supabase/supabase-js": "^2.112.4"` (`package.json:20`). La instalada es 2.112.4, igual que `@supabase/auth-js`.
- **El camino, sin construirlo:**
  ```js
  supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: 'https://ajilei.io/' } })
  ```
  - **Implícito (hoy):** Google → `…/auth/v1/callback` → `https://ajilei.io/#access_token=…`. `detectSessionInUrl` lo recoge al arrancar y limpia el hash.
  - **PKCE (opcional, con `flowType: 'pkce'` en `supabase.js`):** vuelve con `?code=`, y el verificador se guarda en `localStorage` antes de salir (`sb-<ref>-auth-token-code-verifier`) ⟂.
  - Cambiar a PKCE **no** afecta al OTP de 6 dígitos, que va por `verifyOtp` y no usa enlace mágico.
- **URLs de retorno:**
  - **En Google**, como «URI de redirección autorizado»: `https://cbbnddlapolelbdsprjm.supabase.co/auth/v1/callback`. La ref sale del host de `VITE_SUPABASE_URL` y de `supabase/.temp/project-ref` ⟂; no es secreta, es el host público.
  - **En Supabase**, en la lista de Redirect URLs: `https://ajilei.io/**` y la del túnel `https` de pruebas.
  - `supabase/config.toml` **no tiene bloque `[auth]`**: `site_url` y la lista viven solo en el panel y no se pueden leer desde el repo ⟂.

### B2.4 · La misma persona por dos puertas (decide el bono doble)
- **Comportamiento del proveedor** (conocimiento de la documentación de Supabase, **sin comprobar en este proyecto**): el *automatic identity linking* une una identidad OAuth con el usuario existente que tenga **el mismo correo verificado**. Una cuenta de correo + código tiene el correo confirmado al canjear el código, y Google entrega correos verificados.
  - Lo esperado es el **mismo `auth.users.id`**, con perfil ya existente, **sin Bautizo y sin bono**.
- **Aunque el proveedor creara otro usuario, el bono no se cobra dos veces:**
  - `abrir_billetera` va por la huella del correo, y las dos puertas dan la misma (Gmail se canoniza; los demás dominios solo pasan a minúsculas). Ese segundo usuario nacería con 0 y La llegada no saldría, igual que hoy con `ya_otorgado`.
  - **La condición para que esto valga también en GEN-1:** el premio del invitado se marca **por huella** (tabla `premios_invitacion(huella pk)`, molde de `premios_guiada`), no por cuenta. Hoy `guiada_premio_invitacion` mira por cuenta; hay que redefinirla, como ella misma prevé.
- **Solo se confirma probando** (STOP-T de 1a), con una cuenta de prueba creada por código y luego entrada por Google con el mismo correo:
  1. Mismo `id` en `auth.identities` (dos filas: `email` y `google`).
  2. Ningún perfil nuevo.
  3. El saldo sin cambios.

  Consulta en §6.

### B2.5 · Vuelta de Google con la invitación encima
- **`?sala=`** ⟂: `recogerDeLaUrl` la copia a `localStorage` (`ajilei.salaPendiente`) en el primer render y la quita de la barra (`salaPendiente.js:152-178`).
- **`utm_*`:** `recogerOrigen` los copia a `ajilei.origen` en `main.jsx:44`, antes de montar `App`. Los dos están escritos **antes de salir** hacia Google y sobreviven a la ida y vuelta **si el retorno cae en el mismo almacén** (mismo origen, mismo contenedor).
- **Dónde se perderían:**
  1. Un `redirectTo` o `site_url` en otro host (www frente al apex, localhost frente a ajilei.io).
  2. El retorno en otro contenedor: la PWA del iPhone frente a Safari, o una Custom Tab de Android (B2.6).
- **Lo que los guarda:** el `localStorage` que ya existe. No hace falta más estado.
- **Hallazgo fuera de la ficha, que decide 1b:** `origen.js:40-41` es **primer toque**: `const vigente = leer(ahora); if (vigente) return vigente`, válido 30 días. Quien ya visitó ajilei.io (y quedó `directo`) y después abre `?inv=K7Q2M9` **no registraría la invitación**.
  - La 1b tiene que escribir `inv` aunque haya un primer toque vigente: el `origen` se queda como primer toque y `datos.inv` se escribe siempre.
  - **Orden de prioridad:** hoy `utm_campaign` gana a `sala` (`:46-47`). Un enlace `?inv=` que lleve `utm_*` saldría `utm:…`. Para medir y pagar no importa si `inv` vive en `datos`, pero hay que decidirlo.

### B2.6 · La PWA instalada
- **Manifest** `public/manifest.webmanifest`: `start_url "/"`, `scope "/"`, `display "fullscreen"`, sin `id`. Sin service worker ⟂.
- **Riesgo, no bloqueo** (conocimiento general, sin comprobar):
  - **Android (WebAPK):** la salida a `accounts.google.com` abre una Custom Tab. El retorno suele quedarse en ella, pero comparte almacén con Chrome, así que la sesión debería verse al volver a la app (quizá tras recargar).
  - **iPhone instalado:** la app y Safari **no comparten `localStorage`**. Si el retorno cae fuera de la app, la sesión y la invitación quedan en el otro lado.
- **A probar en la sesión iOS de enero:** entrar con Google desde la app instalada, en Android y en iPhone, con un `?sala=` pendiente. La salida segura ya existe: el correo + código funciona dentro de la app.

### B2.7 · Lo que el código necesita del trámite 📄
1. **El identificador de cliente** OAuth (tipo «Aplicación web»), que va al panel de Supabase, proveedor Google.
2. **El secreto de cliente**, al mismo panel. Nunca al repo ni a `.env.local`.
3. **El URI de redirección autorizado** `https://cbbnddlapolelbdsprjm.supabase.co/auth/v1/callback`, en las credenciales de Google.
4. **Los dominios autorizados** `ajilei.io` y `cbbnddlapolelbdsprjm.supabase.co`, en la pantalla de consentimiento de Google.
5. **El Site URL** `https://ajilei.io` y **las Redirect URLs** `https://ajilei.io/**` más el túnel de pruebas, en el panel de Supabase (URL Configuration).

El repo no necesita ninguna variable nueva: la 1a usa la URL y la clave publicable que ya existen.

---

## B3 · La invitación de hoy (`?sala=`) y el enlace personal

### B3.1 · Cómo se arma
- **Formato:** `enlaceDeSala(codigo)` → `https://ajilei.io/?sala=AJ-XXXX` (`src/screens/salaEsperaCore.js:195-200`) ⟂.
- **Código:** `^AJ-[A-HJ-NP-Z2-9]{4}$` (`src/config/salas.js:103-107`) ⟂.
- **Botones** (`SalaEspera.jsx:386-408`) ⟂:
  - «Copiar el código» copia solo el código.
  - «Compartir» usa `navigator.share({text, url})` y, si no hay, el portapapeles con el texto.
  - **No hay `wa.me`.**
- **Texto:** `sal.espera.compartir.msg` = «Ven a jugar AJILEI conmigo: mesa de {n} a {hc} HC. Entra por aquí: {url}» (`textos.es.js:198-202`) ⟂.

### B3.2 · Cómo se gasta
1. `App.jsx:261-263` ⟂: `recogerDeLaUrl() ?? leerSalaPendiente()` deja la invitación en `ajilei.salaPendiente` y la saca de la barra.
2. Al arrancar con sesión (`:726-754`) ⟂ solo se **mira**. Si `mi_sala()` ya tiene mesa, se descarta; si no, `setIntentarInvitacion(true)`.
3. **El arreglo de LLE-1 (P-2)**, leído en `App.jsx:756-759`:
   ```js
   // LLE-1 (P-2) · la union se pide en este mismo pintado (`SalaOpciones`, con `intentar`): el
   // codigo se gasta ya, conteste lo que conteste la red. Con La llegada delante aun no.
   const pedirUnion = intentarInvitacion && !llegadaAbierta
   useEffect(() => { if (pedirUnion && !simulacion) consumirSalaPendiente() }, [pedirUnion, simulacion])
   ```
4. Se olvida en `olvidarInvitacion` (`:764`: `borrarSalaPendiente(); setInvitacion(null); setIntentarInvitacion(false)`), que llaman las tres puertas de `SalaOpciones` y las casitas ⟂.

### B3.3 · El segundo intento, reproducido por lectura
1. `SalaOpciones` monta con `intentar={pedirUnion}`. Su efecto (`SalaOpciones.jsx:188-204`) pone `yaIntentado.current = true` y llama a `api.unirseSala({ codigo })`. En el mismo pintado, `App` consume `localStorage`.
2. `unirse_sala` devuelve `saldo_insuficiente`, y se ejecutan `setErrorCodigo` y `alSaldoInsuficiente?.()`.
3. El «+» de la píldora lleva a `abrirTienda('monedas')` (`App.jsx:376-379`), con `desde: 'sala-opciones'`. **No pasa por `olvidarInvitacion`.** `SalaOpciones` se desmonta y con ella **muere el `useRef` `yaIntentado`**.
4. En la tienda, «Volver» ejecuta `setScreen(tienda.desde)` (`App.jsx:1346`) y monta una **instancia nueva** con `yaIntentado = false`. `intentarInvitacion` sigue en `true` en `App` y `invitacion` sigue con el código, así que **la unión se pide otra vez sola**.
5. Lo mismo pasa si sale por la casa y vuelve a «Jugar contra jugador» ⟂. Además, cada intento suma a `intentos_codigo` (más de 5 por minuto da `demasiados_intentos`) ⟂.

**La regla «una visita y un solo intento», en el punto más pequeño.** La guarda tiene que vivir en `App`, no en el hijo:
- **Recomendado:** `SalaOpciones` llama a un callback nuevo `onIntentado?.()` justo después de `yaIntentado.current = true` (`:192`), y `App` lo cablea a `() => setIntentarInvitacion(false)`.
  - Son dos líneas y no chocan con `react-hooks/set-state-in-effect` (que ya prohíbe la otra opción ⟂, `App.jsx:258-260`).
  - El resultado se recuerda en la memoria de la pestaña (estado de `App`) y no se repite.
  - El código puede quedarse escrito en el campo para que el jugador pulse «Entrar» a mano tras recargar (pregunta P-7).
- **Vara:** `gen.unintento` cuenta las llamadas a `unirse_sala` en el recorrido saldo → tienda → volver (una), con el control rojo `GEN_CONTROL=se-repite`.

### B3.4 · El enlace personal (1b)
- **Formato propuesto:** `https://ajilei.io/?inv=<código>`.
  - Un código corto y estable por cuenta: 6 caracteres del alfabeto de las salas, sin ambiguos, unos 10⁹ combinaciones.
  - Nunca el correo ni el `username`.
  - Convive con `?sala=`: `origen.js` y `salaPendiente.js` leen parámetros distintos y `recogerDeLaUrl` solo quita `sala` ⟂.
- **Dónde vive:** **una tabla propia** `enlaces_invitacion (jugador_id pk → profiles on delete cascade, codigo unique, creado_en)`.
  - RLS solo para leer lo propio y una RPC `mi_enlace_invitacion()` que lo crea la primera vez.
  - Es mejor que una columna en `profiles`: con INV-83 una columna nueva exige `grant select` por columna, y el código no tiene por qué ser público.
- **Lectura:**
  - `origen.js` añade `inv` a `datos` (cortado, con el formato validado) **siempre, aunque haya un primer toque** (B2.5).
  - El Bautizo lo manda dentro de `origen_datos`, como hoy manda `sala`.
  - **El servidor resuelve `codigo` → invitador.** El cliente nunca declara quién lo invitó.
- **¿`origen` admite un valor nuevo sin migración?** `invitacion` **ya está en el CHECK** (`med1a_eventos.sql:188`). Si `?inv=` usa `invitacion`, no hay migración para `origen`. Un valor distinto (`invitacion:wa`, `google`) sí la exigiría; si no, el Bautizo cae al reintento sin medición ⟂.

### B3.5 · «Invitar por WhatsApp»
- **Lo que hay:** no existe un helper de Web Share con caída a `wa.me`. Solo el `compartir()` de la sala, con el portapapeles como respaldo, y el helper de portapapeles `src/lib/copiarTexto.js:14-44` ⟂.
- **Propuesta:** un helper puro `src/lib/compartir.js`:
  - `navigator.share` si existe.
  - Si no, abrir `https://wa.me/?text=<texto+url codificados>`.
  - Si no, `copiarTexto`.

  Lo reutilizarían 1b, 1d y «Presume».
- **Dónde va el botón:** en el **lobby** (`src/screens/Lobby.jsx`, junto a los botones `jugar-ia` `:242` y `jugar-pvp` `:262`) ⟂, como un solo botón grande, con «Copiar enlace» como segunda salida dentro de una hoja «Tu enlace» (progreso n/20 y escalera).
  - El ⚙ (`HojaContenido.jsx`) ya tiene ocho filas y no es un sitio de llamada a la acción.
  - Lo decide la lámina (pregunta P-5).

---

## B4 · El bono: libro, tipos, tope y La llegada

### B4.1 · El libro
- **Tabla:** `public.movimientos`. Los tipos se controlan con **un CHECK, no con un enum**. Su última definición, en `20261203150000_tie1b_tienda.sql:705-714`, tiene 16 tipos:
  ```
  bono_bienvenida constancia video entrada_ia recarga_ia salida_ia abandono_ia compra ajuste_admin
  garantia_pvp liberacion_pvp resultado_pvp recarga_pvp consulta premio_guiada pack
  ```
- **`premio_invitacion` NO está en el CHECK.** Solo está reservado por nombre en la consulta de `tut1_guiada.sql:164-172`. `premio_invitador` no existe en ninguna parte ⟂.
- **Propuesta:** `premio_invitacion` (para el invitado) y `premio_invitador` (para el invitador, medido aparte). **No hace falta un tipo para la escalera:** el cosmético no mueve HC, va al inventario.
- **Ampliar el CHECK** se hace con `drop` y `add` de la restricción en la migración que estrena los tipos (molde de `tie1b_tienda.sql:705`).

### B4.2 · La RPC del invitado
- **Molde `cobrar_guiada`** ⟂ (`tut1_guiada.sql:257-326`): sin parámetros, `security definer`, huella desde `auth.users.email`, marca `premios_guiada(huella pk)` con `on conflict do nothing`, clave idempotente `'guiada:'||huella`, `limite_dinero = 5` con `contar_intento_dinero`, y el `revoke` de las internas.
- **Recomendación: que pague el disparador del alta, no una RPC.** Se extiende `al_crear_perfil` (después de `abrir_billetera`) con `cobrar_invitacion_alta(new.id, new.origen_datos->>'inv')`.
  - Lo dispara el `insert` del Bautizo. **El cliente no llama a nada que pague**, ni siquiera desde el Bautizo.
  - Es atómico con el bono y no necesita tope por minuto (un alta por cuenta).
  - **Cómo prueba que el enlace era válido:** busca `codigo` en `enlaces_invitacion`. Si no existe, no paga y anota `invitaciones.estado = 'codigo_invalido'`.
  - **La autoinvitación:** compara la huella del invitado con la del invitador (los dos correos están en `auth.users`). Si coinciden, no paga. «El mismo aparato» **no** se puede comprobar: no hay identificador de aparato en el servidor, y crearlo sería rastreo. Propongo no hacerlo y frenar el abuso con el tope de 20 y con la pregunta P-2.
  - **Una vez por huella:** `premios_invitacion(huella pk, jugador_id, invitador_id, cobrado_en)`, sin FK, para que sobreviva al borrado como `bonos_bienvenida`. Clave idempotente `'invitacion:'||huella`.
  - **Riesgo del alta:** si el CHECK de `origen_datos` falla, el reintento sin medición perdería el `inv` (`useAuth.js:135`) ⟂. La tanda tiene que asegurar que `inv` nunca hace fallar el CHECK (formato validado en el cliente y tamaño corto).

### B4.3 · El tope de 2.000
- `premio_guiada_hc` es pura y **no hace falta tocarla**: `invitado` ya da 1000.
- **Hay que tocar `guiada_premio_invitacion`:** hoy busca `movimientos.jugador_id = p_uid and tipo = 'premio_invitacion'`, por cuenta. Con el disparador del alta en la misma cuenta funcionaría, pero la regla de la Tutorial §1.5 es por persona. **Propuesta:** que mire `premios_invitacion` por la huella del correo de `p_uid`. Es la redefinición que su comentario anticipa (`:158-163`).
- **Espejo:** `src/dev/bancoImitado.js:316`, `invitacion: false` ⟂. Pasa a ser un mando del banco imitado.

### B4.4 · El invitador y la escalera
- **Tabla `invitaciones`:** `(invitado_id pk → profiles, invitador_id, codigo, huella_invitado, creado_en, estado)`, con estado `pagada | misma_huella | tope | codigo_invalido | ya_cobrada`. Solo lectura de lo propio por RPC `mis_invitaciones()` (cuenta y hitos), nunca la lista de invitados.
- **Tope de 20:** se cuentan las `pagada` del invitador dentro del mismo disparador. Con 20, `estado = 'tope'`: el invitado cobra igual y el invitador no.
- **Cómo se posee hoy un cosmético** ⟂:
  - `public.inventario (jugador_id, tipo, articulo, tono, en_uso, adquirido_en)`, con PK `(jugador_id, tipo, articulo)` (`tie1a_inventario.sql:50-64`).
  - **No tiene columna de origen** y no hay ningún artículo «no comprable» en el catálogo.
  - `ajilei.tapetes.comprados` está muerta: se nombra solo para borrarla (`src/hooks/useTapetes.js:14-16`).
  - **Bloqueo:** `usar_articulo` devuelve `no_existe` si `precio_articulo` es nulo y el artículo no es gratis (`tie1a_inventario.sql:254-256`; lo mismo `elegir_tono`). Hoy un cosmético regalado sin precio **no se podría poner**.
- **Propuesta:**
  - Una función `articulo_exclusivo(tipo, articulo)`, molde de `articulo_gratis` (`tie1b_tienda.sql:154-163`) ⟂, que `usar_articulo` y `elegir_tono` admitan si está en el inventario.
  - El premio se inserta con `on conflict do nothing` desde el disparador cuando el invitador cruza un hito.
  - No hace falta una columna de origen: «exclusivo» lo dice la función, igual que «gratis».
  - **Hitos:** 1 · 5 · 10 · 20, tal como recomienda la ficha, con un cosmético en 5, 10 y 20 y solo los 1.000 HC en el 1. El arte y qué cosmético va en cada hito lo decide Victor (pregunta P-3).
  - La tienda y la vitrina tendrán que enseñar «no se compra» (Tienda v1.10).

### B4.5 · «Esta semana»
- **No es una línea.** La lista vive en el índice parcial `movimientos_semana_idx` (`post1_semana.sql:43-47`) y en el cuerpo de `semana_fortunas` (`:85`). La propia migración lo dice en `:33-36`.
- **Espejo del cliente:** `const SUELTOS = [...]` en `src/dev/bancoImitado.js:574`.
- **Guiones que nombran la lista y hay que recablear** (traduciendo la referencia, sin resellarla):
  - `post1_verificacion.sql` A1, que exige «los mismos 8 tipos» (`:82`).
  - `rnk2_verificacion.sql` B0 y B2 ⟂.
  - `rnk2_datos_verificacion.sql` D6 y D7 ⟂.
  - `tie1b_datos_verificacion.sql` D8 ⟂.
- **Qué entra:** `premio_invitacion` y `premio_invitador` como sueltos. Los dos suman monedas al jugador, que es la regla unificada.
- **Otros guiones que caen al añadir los tipos al CHECK:** `tut1_verificacion.sql` A1 (exige 16 literales) y **B14**, que he leído en `:366-375`: «hoy nadie es invitado: premio_invitacion no está en el libro». Hay que traducirlos a la verdad nueva («el tipo existe; sin cobro de invitación nadie es invitado»), no borrarlos.

### B4.6 · La llegada del invitado
- **Hoy:** `confirmaRegalo(saldo) = saldo === 2500`. Con 3.500 devuelve `false`: se borra la marca y **el invitado no ve La llegada**.
- **Propuesta (la de la ficha, afinada):** La llegada decide **por el libro, no por el saldo**, con una RPC de solo lectura `mi_llegada()` que devuelve `{ bono: bool, invitacion: monto|0, invitador: username|null }`.
  - Condición: la marca es de esta cuenta y `bono = true`, es decir, existe `bono_bienvenida` para el uid.
  - La píldora cuenta de 0 a 2.500 y añade «+1.000 HC de {invitador}» si `invitacion > 0`.
  - Si la RPC no contesta, no sale, que es la regla de prudencia de hoy.
  - Ventaja: sobrevive a la recarga (la verdad está en el servidor) y deja de depender de cifras sueltas.
  - **Alternativa más corta:** comparar el saldo con `BONO + premio`, metiendo el premio en la marca. **No la recomiendo:** el premio lo decide el disparador, y el cliente no lo sabe hasta preguntar.
- **Qué cambia en `lle`** (`scripts/lle/lle.mjs`):
  - **lle.regalo** cuenta hasta 2.500 como hoy y gana una variante de invitado con +1.000.
  - **lle.vieja** («saldo 0, saldo 5.000») se traduce a «sin `bono_bienvenida` en el libro». El control sigue rojo si La llegada sale sin bono.
  - Nace **lle.invitado**: 3.500, el nombre del invitador y nada que se mueva (O1).
  - El banco imitado gana el movimiento y el mando de invitación.
- **ECO-1:**
  - La v1.5 reescribe §12 (`:127`): «solo si el libro de esta cuenta tiene el bono».
  - Añade el premio del invitado a §3 y la lista de tipos al día a §2.
  - **INV-99** se reescribe en la misma tanda.

### B4.7 · Huellas vírgenes
- **Mínimo para el STOP-T de 1c: 1 huella virgen (`prueba8@ajilei.io`), recomendadas 2 (`prueba8` y `prueba9` de reserva).**
  - **Invitado por código:** cobra 1.000, ve La llegada con 3.500, hace la guiada y cobra 1.000 (el tope de 2.000), y el invitador sube al hito 1.
  - El invitador puede ser una cuenta ya existente: no necesita huella virgen.
  - La autoinvitación y el «ya cobró» se prueban con `prueba1`–`7`, que ya cobraron.
  - **Los hitos 5 · 10 · 20 no se prueban con cuentas reales:** van en el guion SQL con cuentas fabricadas y `rollback`, como hace `tut1_verificacion`.
- **Para el STOP-T de 1a (Google): 1 más (`prueba10`), que tiene que ser una cuenta de Google cuya huella sea virgen.** Una cuenta de Google creada sobre `prueba10@ajilei.io` necesita recibir correo, así que entra en las reglas de Cloudflare.
  - La unión de identidades se prueba con una cuenta de Victor ya registrada por código, sin huella virgen.
- **Total para las reglas de Cloudflare:** `prueba8` a `prueba10`, más `prueba11` de reserva.

---

## B5 · «Te reto» y «Presume tu victoria»

### B5.1 · Mesa privada hoy
- **`crear_sala`** ⟂ (`20261113150000_mespvp_sub7a_duracion_sala.sql:43-120`), con parámetros `p_tipo`, `p_jugadores`, `p_apuesta`, `p_entrada` y `p_ritmo`. Devuelve la fila de `salas` con `codigo` y `expira_en`.
  - El código es `AJ-` más 4 caracteres.
  - Caduca a los 5 minutos la privada y a los 3 la abierta (`duracion_sala`).
  - **La URL `?sala=` la arma el cliente.**
  - Pantallas: `ArmarMesa.jsx:187-200` → `SalaEspera.jsx`. El reloj de 5:00 es `useCronometroSala` (`SalaEspera.jsx:186`).
- **`unirse_sala`** ⟂ (`mot1_dinero.sql:672-798`). Errores: `codigo_invalido`, `demasiados_intentos`, `ya_en_sala`, `saldo_insuficiente`, `sala_llena` y `estado_incoherente`.

### B5.2 · El registro del reto
- **Tabla mínima propuesta:** `retos (id, retador_id, retado_id null, sala_id → salas, creado_en, caduca_en, estado: 'enviado'|'abierto'|'aceptado'|'caducado')`.
  - `retado_id` es nulo cuando el reto va por enlace abierto (WhatsApp a alguien sin cuenta).
  - `caduca_en` = el `expira_en` de la sala (5 minutos), así que el reto no sobrevive a su mesa.
  - Lo crea una RPC `retar(p_sala)` (solo el anfitrión de una sala privada en `esperando`), que devuelve el enlace `?sala=…&inv=…`.
  - Lo leen la sala de espera («Retaste a…»), y después NOT-1 («Te retaron», sobre `retado_id`) y AMI-1.
- **Realtime ya está** ⟂: `suscribirSala` escucha `postgres_changes` de `salas` y `sala_jugadores` (`salasApi.js:333-343`), con las dos tablas en `supabase_realtime` (`sal_a_salas.sql:851-866`). El retador ve llegar al retado sin hacer nada.
  - Solo hace falta publicar `retos` si NOT-1 quiere avisar en el lobby, y eso es de NOT-1, no de 1d.
- **RLS:** `select` si `auth.uid() in (retador_id, retado_id)`, sin escritura directa: todo por RPC `security definer`, molde de `salas` (`sal_a_salas.sql:256-279`) ⟂.

### B5.3 · El retado sin cuenta
- El enlace `https://ajilei.io/?sala=AJ-XXXX&inv=K7Q2M9`:
  - `salaPendiente.js` lee y quita solo `sala`; `origen.js` lee los dos y guarda `datos.sala` y `datos.inv` sin pisarse.
  - Con la corrección del primer toque (B2.5), el `inv` llega siempre.
  - **Ojo:** la sala caduca a los 5 minutos. Un retado que tarde más en registrarse llegará a `codigo_invalido` y se queda solo con la invitación. Esto lo resuelve la lámina con un texto.

### B5.4 · «Presume tu victoria»
- **La victoria** contra las IAS y entre personas es `PantallaVictoria` (`src/components/Celebracion.jsx:345-431`), montada en `GameTable.jsx:2666-2690` ⟂.
  - Tiene dos botones en `.cel-acciones` (`:414-428`): «Salir de la mesa» y `t('rnk.victoria.ver')`.
  - **El botón «Presume tu victoria» va como tercer botón de `.cel-acciones`**, con estilos en `src/styles/celebracion.css` ⟂.
- **La derrota** es `.game-over-screen` (`GameTable.jsx:2691-2720`) ⟂, con reglas en `gameTable.css` (**protegido**). **Nunca tras una derrota:** el botón vive solo en `PantallaVictoria`, que ya solo se monta con victoria (`esVictoriaDeMesa`, `GameTable.jsx:1052-1057`; en PvP solo con `tono === 'celebracion'`) ⟂.
- **Qué comparte:** el texto por `t()` con los puntos y el enlace personal, a través del helper `compartir.js`.
  - El repo **no genera ninguna imagen** compartible: el único `canvas` es el de `useVoz2Recorte` y la og-image es estática ⟂. Así que se comparte **solo texto**.
- **Nota:** «Salir de la mesa» está escrito literal en el JSX (`Celebracion.jsx:415`), no por `t()`. Queda fuera del alcance; lo anoto.

### B5.5 · Contacto con la mesa
- «Presume» no toca el óvalo: en `GAME_OVER` el ternario de `GameTable.jsx:2665` sustituye todo el bloque de rivales, óvalos y `.ai-zone` ⟂. Va en `Celebracion.jsx` y `celebracion.css`, que no están protegidos.
- **Roce:** `cfg.victoria` (VIS-1) mide la victoria y la derrota (INV-07, tocables). Un tercer botón cambia `.cel-acciones` y hay que recablear esa puerta. También `diagCEL0 celebracion`, que vigila «Ver tu nuevo ranking».
- «Te reto» va en la sala de espera y en Armar mesa. No toca la mesa.

---

## B6 · Ranking por país

### B6.1 · Dónde vive el país
- **El país elegido:** `profiles.pais` (ISO-2 o nulo) y `profiles.estado` (solo VE), en `cfg1b_perfil.sql:37-49` ⟂. Lo edita `Perfil.jsx` → `cuenta.cambiarLugar`; la bandera es `Bandera.jsx`.
- **El país automático:** **no existe como país.** Es `origen_datos.zona_horaria`, que solo lee `supabase/consultas/med_12_origen_pais.sql` con un CASE de zonas, y el cliente no puede leerlo ⟂.
- **Manda el elegido.** Sin país elegido, la cuenta no aparece en el filtro y sí en el global. Es la recomendación de la ficha y la coherente con INV-74.

### B6.2 · Las RPC
- **Las cuatro tienen su última definición en `tie1b_tienda.sql`** ⟂:
  - `ranking_top(p_ranking text)` en `:471-516`.
  - `ranking_mio(p_ranking text)` en `:518-558`, que **no devuelve `pais`**.
  - `ranking_semana_top(p_ranking text, p_atras smallint default 0)` en `:597-621`.
  - `ranking_semana_mio(...)` en `:623-649`.
- **Un parámetro `p_pais text default null` no cabe sin cambiar la firma.** Con `create or replace` nacería una sobrecarga, y la llamada `{p_ranking}` sería ambigua (Postgres «is not unique» y PostgREST PGRST203) ⟂.
  - Hay que hacer `drop` y `create` con la firma nueva y repetir los permisos, que es el molde de `tie1b:457-469` ⟂.
- **El puesto por país:** `semana_puestos` y `puesto_*` dan puesto y total **globales**. Hay que filtrar por `p.pais` **antes** del `row_number()` ⟂.
- **Índice:** no hay ninguno sobre `pais` ⟂. Con el volumen de hoy probablemente sobra; se decide con la consulta de §6. Un parcial `profiles (pais) where pais is not null` es barato.
- **Guiones que nombran las firmas viejas con `to_regprocedure`** ⟂: `tie1b_verificacion`, `rnk2_verificacion`, `rnk1a_verificacion` y `cfg1b_verificacion`. Se traducen en la misma tanda. También el espejo `bancoImitado.js:619-690` y `:1221-1222`.
- **La fila pendiente de §12:** como la migración de 1e hace `drop` y `create` de `ranking_semana_mio`, **es el momento de cerrarla** (que devuelva la hora del servidor y la pantalla deje de pedir `ahora()`). Toca INV-91 y `rnk-cierra` (pregunta P-10).

### B6.3 · La pantalla
- `src/screens/Rankings.jsx` tiene dos `FilaChips` ⟂: las pestañas (`:282-289`) y la ventana «De siempre / Esta semana» (`:291-302`, `VENTANAS_CHIPS` en `:145`), con `.rnk-cierra` en `:301`.
- **Dónde cabe el chip «Mi país»:** como un interruptor aparte, alineado a la derecha de la cabecera de la lista (`.rnk-cab-lista`) o en la banda «Tú» (`.rnk-tu`). **No como tercer chip de `.rnk-ventanas`**, porque eso mueve la fila que mide `rnk-ventana` y el piso de `.rnk-cierra`.
  - `LEC_PISOS` en `scripts/lec/lec.mjs:31` ⟂ fija `.rnk-cierra` en `{ T1: 10.4, T2: 11.3, T3: 10.4 }` (`:48`), y `.rnk-cab-lista` en `:45`.
  - El chip nuevo entra con su propio piso en `lec`.
- **Puertas de `diagDSK rnk` que cambian** (`scripts/rnk/rnk.mjs:15-83`) ⟂:
  - **rnk-ventana** no debe cambiar; queda como control de que no se mueve.
  - **rnk-bandera** gana el caso «filtrado».
  - **rnk-fila** y **rnk-banda** tienen que seguir igual.
  - Puertas nuevas en el mismo modo: **rnk-pais** (filtra, manda `p_pais`, sin país el chip queda apagado con su aviso) y **rnk-pais-o1** (encender y apagar el chip no mueve ninguna caja).
- La población sembrada `sembradosRanking` ya trae `pais` ⟂.

### B6.4 · Cuentas con país: la consulta está en §6 (sin correr).

---

## B7 · Arnés, peso, medición y textos

### B7.1 · Varas que pasan por lo que toca GEN-1
Todo contexto del arnés (`contextoCap`) nace con la sesión imitada y el banco imitado, con «hoy ya marcado» y la guía y La llegada vistas (`scripts/cap/capMesa.mjs:156-196`). Toda la red a Supabase se contesta ahí y **toda petición a otro host se corta y se anota** (`cap.red`). **Ningún contexto puede ir a Google.**

| Vara | Botón de Google en la Portada | «Invitar» en el lobby | Chip de país | La llegada del invitado |
|---|---|---|---|---|
| `diagPUE` (Portada) | **sí, cambia:** 1.1 (la tarjeta cabe en el alto de la ventana), 1.4f (`.pue-tarjeta .puerta-btn` coge el primero: el de Google no puede llevar `.puerta-btn` delante del de enviar) y `contraste` (se va la exención `entrada-proximamente`, `diagPUE.mjs:236`) | — | — | — |
| `1.8b` | +0,3 a 0,6 KiB (B7.3) | +0,2 KiB si va en la entrada | 0 (trozo `rankings`) | 0 (trozo de La llegada) |
| `cap` | **riesgo:** el lienzo esconde `.portada-lienzo .entrada-proximamente` (`portada.css:912`); el botón nuevo necesita la misma regla o cambia la escena del portátil | — | — | — |
| `humo` | corre `lob`, `rnk`, `cfg`, `tienda`… y hereda lo de cada una | ✔ | ✔ | — |
| `lob` | — | **sí:** cajas del lobby, INV-07 (≥ 44), INV-103 (no se mueve nada) | — | — |
| `cfg` | — | solo si va en el ⚙ (orden de filas) | — | — |
| `cfg.victoria` | — | — | — | (1d: el tercer botón de la victoria) |
| `rnk` y `lec` | — | — | **sí** (B6.3) | — |
| `lle` | — | — | — | **sí:** lle.regalo, lle.vieja (se traduce), lle.invitado (nueva) |
| `tut puerta` | — | — | — | el importe de la oferta sale del servidor (`invitacion:false`, sin cambio salvo en la vara `gen`) |
| `eco` y el espejo `bancoImitado.test` | — | — | firmas `p_pais` | RPC y disparador nuevos con espejo |
| `sal` (diagSAL 114) | — | — | — | (1d: «Te reto» en la sala de espera) |
| `testDistSinMoldes` | los moldes `?gen=` de la lámina no pueden llegar a `dist/` | | | |
| `testInvariantes` | INV-99 reescrita y las INV nuevas tienen que citar rutas que existan | | | |
| `testClavesAlmacen` (INV-12) | **sin clave nueva:** `inv` viaja dentro de `ajilei.origen` | | | |

- **«Ninguna invitación pendiente» por defecto:** el banco imitado sigue con `invitacion: false` y los contextos no llevan `?inv=`.
- **Una sola vara la pide real:** `gen`.

### B7.2 · Vara nueva `diagDSK gen` (contra 4173, molde `lle` y `noc`; módulo `scripts/gen/gen.mjs`)

| Puerta | Qué mide | Control rojo |
|---|---|---|
| gen.google | el botón existe, mide ≥ 44 y se toca; en el banco imitado el clic se corta (`/auth/v1/authorize` contestado por la ruta) y `cap.red` sigue en 0 | `GEN_CONTROL=sin-google` |
| gen.enlace | `mi_enlace_invitacion` → `https://ajilei.io/?inv=XXXXXX`; ni el correo ni el `username` en la URL | `GEN_CONTROL=enlace-correo` |
| gen.compartir | `navigator.share` interceptado con el texto y la url; sin `share`, la url de `wa.me` bien codificada; «Copiar enlace» | — |
| gen.primer-toque | una visita previa `directo` seguida de `?inv=` deja `datos.inv` | `GEN_CONTROL=primer-toque` |
| gen.unintento | saldo insuficiente → tienda → volver: `unirse_sala` se pide **una** vez | `GEN_CONTROL=se-repite` |
| gen.llegada | invitado: 3.500, «+1.000 de {invitador}», O1 en los cinco tamaños | `GEN_CONTROL=sin-premio` (el saldo 3.500 sin el movimiento no debe dar La llegada) |

- **El chip de país** va en `rnk`, no en `gen`.
- **Tiempo de corrida:** 1,5 a 2,5 min, así que va en el perfil `commit`.
- **Guiones SQL:**
  - **`gen1_verificacion.sql`** (molde `tut1_verificacion`: `begin`/`rollback`, Grupo A de forma y permisos, Grupo B con cuentas fabricadas y `raise` para deshacer). Comprueba:
    - el CHECK con los dos tipos;
    - el índice y la función de la semana;
    - el disparador del alta (cobra una vez por huella; misma huella sin pago; tope 20; hitos);
    - `guiada_premio_invitacion` por huella;
    - `usar_articulo` con un artículo exclusivo;
    - las firmas con `p_pais` y el puesto por país (1e).
  - **`gen1_datos_verificacion.sql`** (molde `rnk2_datos`).
  - **Recableo:** `tut1` A1 y B14, `post1` A1, `rnk2` y su B0, `rnk2_datos`, `tie1b_datos` D8, y `to_regprocedure` en `tie1b`, `rnk2`, `rnk1a` y `cfg1b`.

### B7.3 · Peso
- **Hoy:** `1.8b` mide 185,8 KiB con techo 200 (`scripts/arnes/pesoCore.mjs:21`; NOC-2 informe `:287`).
- **Google en la Portada:**
  - El cliente `supabase` ya está en la entrada (`App.jsx:83`), así que `signInWithOAuth` es un método de una clase que ya viaja (0 KiB).
  - Lo que se añade es el botón, el logotipo «G» en SVG en línea (unos 0,4 KiB en crudo y 0,25 KiB en el cable), una función en `useAuth` y una clave de texto.
  - **Estimación: +0,3 a 0,6 KiB.** La Portada aguanta (unos 186,4 de 200).
- **El resto va en trozos** (`src/lib/trozos.js`; guardián `testEntradaLigera`):
  - la hoja «Tu enlace» en un trozo nuevo `gen`;
  - el chip de país dentro del trozo `rankings`;
  - La llegada del invitado donde ya vive La llegada;
  - «Presume» dentro del trozo de la mesa.
- **Lo único que tocaría la entrada** es el botón del lobby (unos +0,2 KiB, si el lobby está en la entrada).

### B7.4 · Medición
- **La lista cerrada de `registrar_evento`**, última definición en `20261212200000_lle1_eventos.sql:48` ⟂: los cuatro `llegada_*`, `pvp_reconexion`, los cuatro `mia_*` y los tres `anuncio_ia_*`.
- **Su espejo:** `EVENTOS_CLIENTE_SQL` en `src/dev/bancoImitado.js:50-55`. Los guiones de ASI-1 (A7) y ANU-1 (A2) comprueban el orden letra por letra ⟂, así que **se recablean**.
- **Quién escribe cada evento:**

| Evento | Quién | Datos (sin texto) |
|---|---|---|
| `invitacion_enviada` | cliente (lista blanca) | `{ via: 'share'│'wa'│'copiar' }` |
| `invitacion_abierta` | **no medible antes del alta**: `eventos` exige cuenta; se mide al registrarse, por `origen_datos.inv` | — |
| `invitado_registrado` | servidor (disparador del alta) | `{ estado }` |
| `entrada_google` | servidor, en el alta, leyendo `auth.identities.provider` (si el usuario ya existía, el cliente con `{ via }` tras `SIGNED_IN`) | `{ nueva: bool }` |
| `reto_enviado` y `reto_aceptado` | servidor (RPC `retar` y la unión) | `{ jugadores }` |
| `presume_compartido` | cliente | `{ via }` |

- **`origen_datos` no es una tabla:** son dos columnas de `profiles` ⟂, escritas por el cliente.
- **No hace falta una columna `invitador`:** la tabla `invitaciones`, escrita por el servidor, es la fuente.
- **La consulta MED:** `med_14_generador.sql` ya está reservada para esto. Columnas: `semana`, `invitadores_activos`, `invitaciones_enviadas`, `registrados_por_invitacion`, `pagadas`, `rechazadas_por_huella`, `k` (registrados por invitador activo).

### B7.5 · Textos
- **Archivos:** `src/config/textos.es.js` va en la entrada; los diccionarios de trozo (`textos.lle.es.js`, `textos.rnk.es.js`…) se suman con `sumarTextos` (INV-84).
- **La lista cerrada de prefijos** de `textos.es.js` es `['lob.', 'sal.', 'ia.', 'app.', 'aviso.', 'video.', 'rnk.', 'perfil.', 'tie.', 'mesa.']` (`src/config/textos.test.js:112`). **`por.` no está**: la tanda la amplía, como prevé el propio test.
- **La Portada de hoy no usa `t()`:** son constantes en `textosPuerta.js` y literales en el JSX («Enviar código», «Entrar con Google, próximamente», «JUGAR», «Gratis · Sin descargas · Solo tu correo»).
  - La regla de la ficha pide `t()` para las claves nuevas; lo viejo queda fuera del alcance.
  - **Ojo:** «Solo tu correo» (`Portada.jsx:527`) deja de ser verdad con Google. Lo decide la lámina.

| Prefijo | Archivo | Ejemplos |
|---|---|---|
| `por.google.*` | `textos.es.js` (entrada; se añade `por.` a la lista) | `por.google.entrar` «Entrar con Google» · `por.google.error` · `por.google.o` «o» |
| `lob.invitar.*` | `textos.es.js` | `lob.invitar.boton` «Invitar por WhatsApp» |
| `inv.*` | `textos.gen.es.js` (trozo nuevo) | `inv.hoja.titulo` · `inv.copiar` · `inv.progreso` «{n} de 20» · `inv.hito.*` · `inv.mensaje` |
| `lob.llegada.invitado` | `textos.lle.es.js` | «+1.000 HC de {invitador}» |
| `rnk.pais.*` | `textos.rnk.es.js` | `rnk.pais.chip` «Mi país» · `rnk.pais.sin` «Elige tu país en tu perfil» |
| `vic.presumir.*` | diccionario del trozo de la mesa | `vic.presumir.boton` «Presume tu victoria» · `vic.presumir.msg` |

**El texto del WhatsApp (`inv.mensaje`)**, dos versiones de una línea para que Victor elija:
- **A:** «¿Echamos un Ajilei? Entra con mi enlace y empiezas con 3.500 HC en vez de 2.500: {url}»
- **B:** «Te invito a jugar Ajilei conmigo. Regístrate con mi enlace y te regalan 1.000 HC más: {url}»

### B7.6 · Corpus de Mia v1.12 (tono espejo)
- **B.14 o B.15:** «Para traer a un amigo, toca «Invitar por WhatsApp» en el lobby: sale tu enlace. Si se registra con él, a tu amigo le caen 1.000 HC además de la bienvenida y a ti otros 1.000, hasta 20 amigos.»
- **B.5:** «Los premios de entrada tienen techo: entre la invitación y la partida guiada son 2.000 HC como mucho, aparte de los 2.500 de bienvenida.»
- **B.1:** «Puedes entrar con tu correo y el código de 6 dígitos, o con «Entrar con Google». Si es el mismo correo, es la misma cuenta.» (solo después del STOP-T de 1a, cuando la unión esté probada).
- **B.18:** «En Rankings, «Mi país» te enseña solo a los de tu país; sale quien lo eligió en su perfil.» Y **B.19 `:565`** pierde «no hay ranking por país».

---

## B8 · Plan, trámite y riesgos

### B8.1 · El trámite 📄 del consentimiento de Google

| # | Qué tiene que existir antes de la 1a | Dónde | Dato que sale |
|---|---|---|---|
| 1 | Proyecto en Google Cloud a nombre de AJILEI | Google Cloud | el proyecto (no va a Supabase) |
| 2 | Pantalla de consentimiento: nombre «AJILEI», correo de soporte, dominios autorizados `ajilei.io` y `cbbnddlapolelbdsprjm.supabase.co`, permisos solo `openid`, `email` y `profile` | Google (consentimiento) | el estado: **en prueba** o **en producción** |
| 3 | Credencial OAuth de tipo «Aplicación web», con URI de redirección `https://cbbnddlapolelbdsprjm.supabase.co/auth/v1/callback` | Google (credenciales) | **ID de cliente** y **secreto de cliente** |
| 4 | Proveedor Google encendido con el ID y el secreto | Supabase (Authentication, Providers) | — |
| 5 | Site URL `https://ajilei.io` y Redirect URLs `https://ajilei.io/**` más el túnel de pruebas | Supabase (URL Configuration) | — |
| 6 | En modo prueba: las cuentas de Victor y `prueba10` como usuarios de prueba | Google (consentimiento) | — |

**Lo que no sabemos sin entrar al panel:**
1. Si para salir del modo de prueba la pantalla de consentimiento **exige** enlaces publicados de Privacidad y Términos (y página de inicio), y si con solo `openid`, `email` y `profile` hace falta verificación de marca.
   - Si los exige, la 1a se prueba en modo de prueba con las cuentas de Victor y se publica cuando existan las páginas (enero, con la LLC).
2. El `site_url` y la lista de Redirect URLs que tiene hoy el proyecto.
3. Que el enlace automático de identidades está activo (es el comportamiento por defecto).

Los rótulos de cada pantalla, con capturas del rector.

### B8.2 · Lámina
- **Recomendación verificada: una sola lámina para 1a–1b–1c**, todo lo que ven el invitado y el invitador. Mando `?gen=`, en `src/dev/` (fuera de `dist/`; `testDistSinMoldes`), en 5173.
- **Escenas:**
  1. La Portada con «Entrar con Google» en el hueco de SUP-3, en los cinco tamaños, y el lema o la vacuna «Solo tu correo».
  2. El lobby con «Invitar por WhatsApp».
  3. La hoja «Tu enlace»: el enlace, «Copiar enlace», n/20 y la escalera.
  4. La llegada del invitado (3.500 y «+1.000 de {invitador}»).
  5. Los avisos de invitación (enlace propio, ya cobrada, tope).
  6. La vuelta de la tienda sin reintento, con el código en el campo.
- **Peso:** 0 en `1.8b`. **Minutos de Claude Code:** 90 a 120.
- **Lámina corta de 1d–1e después:** «Te reto» en la sala de espera, «Presume» en la victoria y el chip «Mi país». Unos 60 min.

### B8.3 · Tandas (las que no esperan a Google van primero)
**Orden recomendado: 1b → 1c → 1e → 1a (cuando esté el trámite) → 1d.** Coincide con la ficha, con una salvedad: **1b y 1c comparten una sola migración y un solo STOP-A.** El enlace sin bono solo serviría para medir, y separar las dos migraciones duplica el `db push` y los recableos de guiones.

| Sub-tanda | Tramos y STOP | Archivos principales |
|---|---|---|
| **1b + 1c** | **SQL** → STOP-A (`db push` y `gen1_verificacion`, más los recableos `tut1`, `post1`, `rnk2`, `rnk2_datos`, `tie1b_datos`, `asi1`, `anu1`) · **cliente y arnés** → STOP-T (túnel `https`: invitado por código con `prueba8` en un teléfono) · **commits** → STOP-C | `supabase/migrations/<ts>_gen1_invitacion.sql` (CHECK, `enlaces_invitacion`, `invitaciones`, `premios_invitacion`, disparador del alta, `guiada_premio_invitacion`, semana e índice, `articulo_exclusivo` y `usar_articulo`/`elegir_tono`, `mi_enlace_invitacion`, `mis_invitaciones`, `mi_llegada`, eventos) · `supabase/pruebas/gen1_*.sql` · `src/lib/origen.js` y su test · `src/lib/compartir.js` (nuevo) · `src/lib/invitarApi.js` (nuevo) · `src/lib/llegada.js` y `llegadaCore.js` · `src/screens/Lobby.jsx` · `src/screens/SalaOpciones.jsx` y `src/App.jsx` (un intento) · `src/components/Llegada.jsx` · una pantalla de la hoja «Tu enlace» (trozo nuevo) · `src/lib/trozos.js` · `src/config/textos*.js` y `textos.test.js` · `src/dev/bancoImitado.js` · `scripts/gen/gen.mjs` (nuevo) · `scripts/diagDSK.mjs` · `scripts/arnes/orquestaCore.mjs` · `scripts/lle/lle.mjs` · normativos: Generador v1.0 (nuevo), ECO-1 v1.5, Tutorial v1.7, Rankings v1.7, Tienda v1.10 e Invariantes |
| **1e** | SQL (`drop`/`create` de las cuatro RPC con `p_pais`, el puesto por país, el índice y la hora del servidor en `ranking_semana_mio`) → STOP-A · cliente y arnés → STOP-T (sin túnel: no hay mesa ni OAuth; basta con 4173) · STOP-C | migración `gen1_pais.sql` · `rankingApi.js` · `rankingVentanaApi.js` · `Rankings.jsx` · `rankingsVentanaCore.js` · `textos.rnk.es.js` · `scripts/rnk/rnk.mjs` · `scripts/lec/lec.mjs` · `bancoImitado.js` · los guiones con `to_regprocedure` · Rankings v1.7 |
| **1a** | sin SQL (salvo `entrada_google` del servidor, que puede viajar en 1b+1c) · cliente y arnés → STOP-T (túnel `https` y Google real con `prueba10`; la unión de identidades con una cuenta de Victor) · STOP-C | `FormularioPuerta.jsx` · `useAuth.js` · `src/styles/entrada.css` y `portada.css` (más `.portada-lienzo`) · `textos.es.js` · `scripts/diagPUE.mjs` (1.4f y `contraste`) · `gen.mjs` (gen.google) |
| **1d** | SQL (`retos`, RLS, `retar`, eventos) → STOP-A · cliente y arnés → STOP-T (túnel `https`: mesa PvP real entre dos teléfonos) · STOP-C | migración `gen1_retos.sql` · `SalaEspera.jsx` · `ArmarMesa.jsx` · `Celebracion.jsx` y `celebracion.css` · los textos · `diagSAL` (sal) · `cfg.victoria` · `diagCEL0 celebracion` |

- **Protegidos:** **ninguno.** `gameTable.css` no se toca, porque «Presume» no entra en `.game-over-screen`.
- **Minutos de Claude Code (estimación):**
  - 1b + 1c: unas 5 h (SQL 1,5 · cliente 2 · arnés 1 · informes 0,5).
  - 1e: unas 2,5 h.
  - 1a: unas 2 h.
  - 1d: unas 4 h.
  - Láminas: unas 3 h.
  - **Total:** unas 16–17 h, dentro de los 11 días de calendario si el trámite de Google llega antes de que acabe la 1e.
- **Control largo de las IAS: no.** No toca la mesa contra las IAS. Bastan las varas: `eslint` · `vitest` · `commit` (con `gen`, `lle`, `lob`, `cfg`, `rnk`, `lec` y `tut puerta`) · `diagPUE` (1.1, 1.4, `contraste`, `1.8b`) · `diagSAL sal` y `diagCEL0 celebracion` en 1d · los guiones.

### B8.4 · Riesgos, en orden
1. **La unión de identidades y el bono doble.** Está cubierto por la huella en el servidor (B2.4) **si** el premio del invitado también va por huella. Queda por probar la unión real en el STOP-T de 1a.
2. **La invitación que no sobrevive al viaje por Google.** Sobrevive en `localStorage` si el retorno cae en el mismo contenedor.
   - **El riesgo mayor no es Google, sino el primer toque de `origen.js`**, que hoy se come `?inv=` en quien ya visitó la web (B2.5). Se arregla en 1b con su puerta `gen.primer-toque`.
3. **El retorno de OAuth en la PWA del iPhone**, que tiene otro almacén. Se prueba en enero; la salida segura es el correo + código.
4. **El reintento del Bautizo sin medición** (23514) perdería `inv`. Se arregla validando `inv` en el cliente para que nunca haga fallar el CHECK.
5. **El abuso con correos desechables** (el invitador cobra por altas vacías). Lo frenan el tope de 20 y la pregunta P-2.
6. **Los guiones que fallarán al añadir los tipos** (`tut1` A1 y B14, `post1` A1, `rnk2`, `tie1b_datos`, `asi1` A7, `anu1` A2). No es un riesgo si se traducen en la misma tanda (CLAUDE.md, «quien mueve la ruta, recablea el metro»).
7. **La sala caduca a los 5 minutos** y un retado sin cuenta puede no llegar a tiempo (1d).

### B8.5 · Preguntas para Victor (una recomendación cada una)
- **P-1** ¿Paga solo `?inv=`, o también una `?sala=` de un amigo (con el invitador resuelto por el anfitrión de la sala)? **Recomendación: solo `?inv=`.** El reto de 1d lleva los dos parámetros, así que el retado sin cuenta cobra igual.
- **P-2** ¿El invitador cobra sus 1.000 al registrarse el amigo o cuando el amigo **cierra su primera mano**? **Recomendación: a la primera mano cerrada.** El invitado sigue cobrando al registrarse. Cambia lo aprobado («por cada amigo que se registre»), por eso lo pregunto.
- **P-3** ¿Hitos y cosméticos de la escalera? **Recomendación: 1 · 5 · 10 · 20.** En el 1 solo los HC; en 5, 10 y 20, un reverso, un tapete y un avatar exclusivos «no se compra».
- **P-4** ¿Flujo OAuth implícito (como hoy) o PKCE? **Recomendación: implícito.** No toca `supabase.js` ni el OTP, y no añade un verificador que perder en el viaje.
- **P-5** ¿«Invitar por WhatsApp» en el lobby o en el ⚙? **Recomendación: el lobby**, un botón grande, y lo confirma la lámina.
- **P-6** ¿La llegada decide por el libro (RPC `mi_llegada`) o por el saldo más el premio? **Recomendación: por el libro.** Reescribe INV-99 y ECO-1 §12.
- **P-7** Al volver de la tienda tras el fallo por saldo, ¿el código sigue escrito en el campo, sin pedirse solo? **Recomendación: sí.** «Un intento» automático, y el jugador decide el segundo con «Entrar».
- **P-8** ¿El filtro por país usa solo el país elegido en el perfil? **Recomendación: sí.** Sin país, la cuenta sale solo en el global.
- **P-9** ¿Se publica Google solo cuando existan las páginas de Privacidad y Términos, y mientras tanto se prueba en modo de prueba? **Recomendación: sí.**
- **P-10** ¿Cerrar en la migración de 1e la fila pendiente de Rankings §12 (`ranking_semana_mio` con la hora del servidor)? **Recomendación: sí**, ya que esa migración hace `drop` y `create` de su firma.
- **P-11** El texto del WhatsApp: **¿A o B** (B7.5)? **Recomendación: A**, porque la cifra «3.500» es lo que verá en La llegada.

---

## Cuadro resumen

| Tema | Estado hoy | Lo que hace GEN-1 |
|---|---|---|
| Entrada hoy | OTP de 6 dígitos (`signInWithOtp` + `verifyOtp`), flujo implícito, sesión en `localStorage` | Google se suma en el hueco de SUP-3 (1a) |
| Bautizo y `origen` | `insert` del cliente; `origen` ya admite `invitacion`; `origen_datos` es jsonb escrito por el cliente | añade `datos.inv`, siempre, aunque haya primer toque |
| Invitación `?sala=` | se gasta al pedir la unión (LLE-1), pero **se repite** al volver de la tienda | `onIntentado` → un solo intento por visita |
| Enlace personal | no existe | `?inv=<6>`, tabla `enlaces_invitacion` y RPC |
| Bono y tope | bono por huella en el disparador; `premio_invitacion` reservado pero **fuera del CHECK**; tramo por cuenta | disparador del alta, `premios_invitacion` por huella, `guiada_premio_invitacion` por huella |
| La llegada del invitado | `saldo === 2500` | `mi_llegada()` desde el libro; INV-99 y ECO-1 §12 reescritas |
| Reto | sala privada AJ-XXXX de 5 min con Realtime | tabla `retos` y `?sala=&inv=` (1d) |
| País | `profiles.pais` elegido; sin índice; RPC globales | `p_pais` con `drop`/`create` y el puesto filtrado (1e) |
| Varas | `lle`, `rnk`, `lob`, `diagPUE` y `cap` tocadas | `diagDSK gen` nueva y recableos |
| Peso | `1.8b` 185,8 / 200 | unos +0,5 a 0,8 KiB en total en la entrada |
| Medición | lista blanca de 12 eventos; `med_14_generador` reservada | 2 eventos del cliente, 4 del servidor, `med_14` reescrita |
| Textos | la Portada sin `t()`; `por.` fuera de la lista de prefijos | `por.`, `lob.invitar`, `inv.` (trozo), `rnk.pais`, `vic.presumir` |

---

## §6 · Consultas de solo lectura para el SQL Editor (no ejecutadas)

```sql
-- C1 · Cuentas con país elegido (B6.4)
select count(*)                                      as cuentas,
       count(*) filter (where p.pais is not null)    as con_pais,
       round(100.0 * count(*) filter (where p.pais is not null) / nullif(count(*), 0), 1) as pct_con_pais,
       count(*) filter (where p.pais = 'VE')         as ve
  from public.profiles p;
-- select coalesce(p.pais, 'sin elegir') as pais, count(*) from public.profiles p group by 1 order by 2 desc;

-- C2 · Proveedores de identidad que existen hoy (antes de la 1a: solo 'email')
select i.provider, count(*) from auth.identities i group by 1 order by 2 desc;

-- C3 · Tras la prueba de unión de la 1a: el usuario de prueba con sus dos identidades
-- (poner el correo de la cuenta de prueba de Victor; no se pega aquí)
-- select u.id, array_agg(i.provider order by i.provider) as proveedores
--   from auth.users u join auth.identities i on i.user_id = u.id
--  where lower(u.email) = lower('<correo de prueba>') group by u.id;

-- C4 · Cuántos perfiles llegaron ya con origen 'invitacion' (por ?sala=)
select p.origen, count(*) from public.profiles p group by 1 order by 2 desc;

-- C5 · Las huellas que ya cobraron el bono (para saber cuántas pruebaN quedan vírgenes,
-- sin revelar correos: se compara a mano con la huella de cada pruebaN)
-- select public.huella_correo('prueba8@ajilei.io') in (select correo_hash from public.bonos_bienvenida);
-- (huella_correo está revocada al cliente; en el SQL Editor corre como postgres)
```

---

## Tiempo, lectores y aforo
- **Tiempo:** 12 min de reloj (18:35:21 → 18:47:18), dentro del tope de 40.
- **Lectores:** 3 `Explore` («muy a fondo»):
  - **A:** B1 y B6.
  - **B:** B2 y B3.
  - **C:** B4 y B5.

  B7 y B8 los hice yo. Comprobé por mi cuenta los puntos de los que dependen las decisiones: el CHECK del libro, `guiada_premio_invitacion`, el CHECK de `origen`, `tut1` B14, las listas de `semana_fortunas` y `SUELTOS`, `confirmaRegalo`, el cliente sin bloque `auth`, el segundo intento (`SalaOpciones` y `App`), el primer toque de `origen.js`, INV-99, ECO-1 §12, el corpus `:565`, el hueco de Google, el manifest, los prefijos de textos y los botones de la victoria.
- **Contradicciones entre lectores:** ninguna de fondo.
  - A cita «dos sitios» para la lista de la semana, que es lo que dice el normativo; C y yo encontramos además el espejo y cuatro guiones. Queda resuelto en B4.5.
  - Las dos correcciones a la ficha están en §0.
- **El plan no cortó la sesión.**

**STOP-0.**
