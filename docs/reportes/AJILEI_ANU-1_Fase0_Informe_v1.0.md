# AJILEI · ANU-1 · La pausa de anuncio contra las IAS · Informe de la Fase 0 v1.0 (solo lectura)

**Fecha:** 10-dic-2026 · **Ejecutor:** Claude Code · **Sobre:** `main` = `3498dd4` · **Ficha:** `AJILEI_ANU-1_Fase0_v1.0.md`
**Alto:** STOP-0. Sin código y sin tanda. La única escritura es este informe, sin commit.
**Marcas:** ⟂ = dato de un lector `Explore` que no comprobé yo. Lo que no lleva ⟂ lo leí yo, siempre con `git show HEAD:<ruta>`; las líneas son de HEAD.

---

## §0 · Constancia del árbol

```
$ git rev-parse --short HEAD
3498dd4
$ git status --short          (al empezar, 22:55)
?? docs/reportes/AJILEI_POST-1_Fase0_Informe_v1.0.md
```

**POST-1 corre en paralelo** en otra sesión sobre el mismo árbol. Por eso no levanté servidores, no corrí `vitest`, ni el arnés, ni `npm run build`. No toqué nada fuera de este informe.

Primero leí la Fase 0 de POST-1, B1: contra las IAS la pausa no existe y nunca existió. La pausa entre personas cae tras las manos 7, 15, 22, 30… (`src/arbitro/reloj.js:60`).

---

## B1 · Lo que dicen los documentos

### B1.1 · Tienda

- **La ficha dice §4, pero Premium es el §5** de `docs/AJILEI_Tienda_v1.7.md` (`:101-122`). El §4 son los packs (`:85-99`) ⟂.
- `:112`: «**Beneficios** (en el estante, en este orden y con estos textos: «Sin anuncios» · «Bono mensual en HC» · «Corona junto a tu nombre» · «Pausa propia en la mesa de personas»)».
- `:113` ⟂: «1. **Sin anuncios:** ni banner ni intersticiales. El video recompensado sigue disponible para ganar HC.»
- `:118`, literal: «4. **Pausa propia en la mesa de personas:** mientras los demás jugadores ven su intersticial (§10.1), el Premium ve la tarjeta de la pausa Premium con la cuenta del reloj real (§14.3). Contra las IAS no hay pausa: la partida sigue sin interrupción.»
- `:214` (§10.1), literal: «**Intersticial al terminar la mano cuando `mano % 15` es 7 o 0:** después de las manos 7, 15, 22, 30, 37, 45… (antes de las manos 8, 16, 23, 31…; saltos alternos de 8 y 7). Es una rutina propia, distinta de la de las IAS. **v1.5** (Reglas de APU-1 v1.12 §8.6); hasta la v1.4, manos 5, 11, 16, 22…»
- `:215`-`:221` ⟂ (resto de §10.1):
  - anuncio simulado, con «Omitir» a los 5 s;
  - tope de 30 s;
  - la tarjeta de quien vuelve antes, con la frase de gratitud y la pastilla «Quitar publicidad», que lleva la corona;
  - «Premium · Pronto» en el sitio (INV-76);
  - el Premium no ve el intersticial.
- **Tienda v1.0, `:85`** ⟂, literal: «4. **Pausa exclusiva en PvP:** mientras los demás jugadores ven su intersticial, el Premium ve un mensaje de miembro con cuenta atrás (y, opcionalmente, los consejos rotativos de la sala de espera). Contra las IAS no hay pausa: la partida sigue sin interrupción.»
- **¿Qué describe «Contra las IAS no hay pausa»?** Una **regla del juego para todos**, no algo que viva solo el Premium. Explica por qué el beneficio 4 solo existe entre personas: contra las IAS nadie tenía pausa. La frase pasó sin cambios de la v1.0 a la v1.7 ⟂.
- Con ANU-1 cambian `:118` y `:214`.
- La única huella de publicidad contra las IAS en un normativo es `docs/AJILEI_APU-1_Reglas_v1.0.md:173` ⟂: «alarga la sesión y, con ella, la publicidad entre manos (decisión de producto, no efecto colateral)». Ya no está en la v1.12.
- **No hay documentos de proyección** de junio ni de agosto en el repo que hablen de un anuncio cada N manos contra las IAS ⟂. Lo sellado el 10-dic es la única fuente.

### B1.2 · Reglas de APU-1 (la vigente es la **v1.12**, no la v1.8)

- **§5.5, la burbuja de recarga** (`v1.12:418-435`) ⟂:
  - aparece «al **terminar la revelación**» (`:422`);
  - va «en la caja de «Siguiente mano», sin mover nada (O1)» (`:423`);
  - §5.1 (`:385`): «Bloquea «Siguiente mano»».
  - **Consecuencia:** la recarga se resuelve siempre **antes** de que se pueda pulsar «Siguiente mano».
- **§8.3, la pantalla final** (`v1.12:604`) ⟂: «Contra las IAS la pantalla final no cambia.»
- **§8.5, la transición entre manos** (`v1.12:686-687`), leído:
  - «**Contra las IAS** arranca al pulsar «Siguiente mano» y añade **80 ms** (del clic al barajado: 310 → 390 ms).»
  - «Es la **única** cosa de la mesa contra las IAS que cambia en MES-PvP…»
- **§8.6, la pausa entre personas** (`v1.12:691`), leído: «… Dura hasta que vuelven todos o vencen **30 s**. (… Contra las IAS no cambia nada.)» `:692` ⟂: «Se sube solo si los datos de la ola grande lo aguantan.»
- **Hace falta una APU-1 v1.13.** Lo que hoy dicen §8.5 `:687` y §8.6 `:691` deja de ser cierto. La ficha no la nombra; la añado al plan (B6).

### B1.3 · Invariantes que toca

Ninguna habla de una pausa contra las IAS. Las que roza:

| INV | Qué dice (extracto) | Qué le pasa con ANU-1 |
|---|---|---|
| INV-09 (`:49`, leído) | «Siguiente mano» siempre tocable, salvo con la recarga pendiente | No choca: la pausa sale **después** de pulsarlo, mientras el botón ya no está (`isClearing`). Conviene una nota |
| INV-45 (`:85`) ⟂ | Dentro de la mesa, la pantalla completa solo vuelve con «Iniciar mano» o «Siguiente mano», síncrona dentro del gesto | «Siguiente mano» la pide antes de la pausa (`GameTable.jsx:2957`). «Omitir» de PvP también la pide (`AnuncioPvP.jsx:20`); la invariante no lo nombra. Hay que anotar «y al cerrar el anuncio» |
| INV-76 (`:116`) ⟂ | Desde la mesa no hay puerta a la tienda | «Quitar publicidad» abre «Premium · Pronto» en el sitio, como en PvP |
| INV-93 / INV-97 (`:133`, `:137`) ⟂ | El cliente nunca decide quién es Premium; la mesa lo lee del árbitro | Contra las IAS no hay árbitro: el dato sale de `mi_premium()`. INV-97 ya admite esa fuente para «la cuenta propia»; se amplía su texto a la mesa contra las IAS |
| INV-87 (`:127`) ⟂ | La lista blanca de `registrar_evento`; la medición nunca tumba la mesa | Entran los eventos nuevos (B5) |
| INV-47 (`:87`) ⟂ | La guiada no llama al servidor salvo `cobrar_guiada` | La guiada no lleva pausa ni evento |
| INV-84 (`:124`, leído) | Los textos de un trozo viajan con él | Los textos de la pausa tienen que llegar al trozo de la mesa (B3.2) |
| INV-12 (`:52`) | Solo las claves de almacenamiento censadas | Solo si la bandera del arnés usara `localStorage`. Propongo que no (B4.2) |

### B1.4 · MES-PvP y la transición contra las IAS

- **La cifra «1,2 s» no es de la transición** ⟂. Es el ritmo de los rivales del árbitro imitado con `ver=vivo` (`src/dev/partidaImitada.js:899`).
- **La transición que se construyó** (L-M 3, leído):
  - `src/lib/transicionCore.js:9-17`: `RECOGE_MS = 380`, y `esperaSiguienteMano = () => Math.max(300, 380)`;
  - «Siguiente mano» (`GameTable.jsx:2954-2969`): `reentrarPantallaCompleta` → `setIsClearing(true)` → `setTimeout(sigue, 380)` → `beginHand()`, con `diferir` si está a oscuras;
  - `TransicionMano` (`:3168`) recoge con `isPayoutPhase && isClearing`.
- Ese es el sitio del gancho (B2).

### B1.5 · El estante Premium (TIE-2)

- **Las claves** (`src/config/textos.tie.es.js:115-118`) ⟂:
  - `tie.premium.sin_anuncios` «Sin anuncios»
  - `tie.premium.bono` «Bono mensual en HC»
  - `tie.premium.corona` «Corona junto a tu nombre»
  - `tie.premium.pausa` «Pausa propia en la mesa de personas»
- Las pinta `src/screens/TiendaEscaparate.jsx:403` (`BENEFICIOS`) ⟂.
- Están fijadas al byte en `src/config/textos.test.js:515-516` ⟂.
- **Qué debería decir la cuarta línea:** con ANU-1 sigue siendo **verdad**. Contra las IAS el Premium no tiene pausa, ni propia ni ajena: la partida sigue. «Sin anuncios» ya cubre la mesa de las IAS. **Recomiendo no tocarla** (pregunta Q6).

---

## B2 · El gancho en la mesa contra las IAS

### B2.1 · Cómo cierra una mano y cómo arranca la siguiente (`src/components/GameTable.jsx`, leído)

| Paso | Dónde |
|---|---|
| La mano entra en el pago (`PHASES.PAYOUT`); `finDeMano` se calcula una vez por `handCount` | `:564-565` |
| Aviso de la pila al servidor, una vez por mano | `:591-596` |
| La recarga automática o forzosa, como mucho una vez por mano (`recargaPedidaRef`), plegada hasta que termina la revelación | `:1371`, `:1490-1505` |
| El botón «Siguiente mano» sale con `!partida && isPayoutPhase && !isClearing && !isShuffling && !ceremony && !recarga && !finGuion` | `:2947` |
| El clic: pantalla completa síncrona → `setIsClearing(true)` → `setTimeout(…, esperaSiguienteMano())` → `beginHand()` (o `diferir` a oscuras) | `:2956-2969` |
| `beginHand`: `startHand(prev)`. Si da `GAME_OVER` → fin de la mesa (victoria o derrota). Si alguna IA quebró → `runEliminationCeremony` (salida digna, unos 5 s de aviso, reflujo). Si no → `commitNewHand` (ante, barajado de 1950 ms, reparto) | `:2063-2077`, `:2088-2131` |
| `handCount` lo sube `startHand` en el motor; nace en 0 con cada mesa (`createGame`) | `src/engine/gameEngine.js:502`, `:97` |
| «Iniciar mano» solo existe en `WAITING`, en la primera mano | `:2787-2797` |

### B2.2 · Qué más pasa en ese hueco y en qué orden hoy

1. **Revelación y celebración** de la mano (pago).
2. **Recarga** (REC-1): al terminar la revelación sale la burbuja. La automática y la forzosa bloquean «Siguiente mano» (`!recarga`). Si se rechaza la forzosa o vence su plazo → `salir()`, y la mesa acaba (`:1471-1480`). La **voluntaria** es un botón junto a «Siguiente mano» (`:2973-2981`).
3. **La válvula** (ECO-1d): vive dentro de la tarjeta de recarga (`recargaFallo === 'tope_diario'`, `:1395`). Hoy está apagada y no añade ningún paso.
4. **El jugador pulsa «Siguiente mano»** y la pantalla completa vuelve, síncrona.
5. Pasan 380 ms de recogida.
6. **`beginHand`**:
   - fin de la mesa (`GAME_OVER`: queda un solo vivo, sea victoria o derrota) → `PantallaVictoria` o la pantalla final;
   - o la ceremonia de quiebra de una IA;
   - o el reparto de la mano siguiente.
7. **Bancarrota del jugador** con ≥ 2 vivos: la mesa no termina (`gameEngine.js:536-540`); pasa por la recarga forzosa del paso 2.
8. **Atrás del teléfono:** la mesa no escucha `popstate` (grep en `src`: solo `IntersticialSumaMente.jsx:116-123` y un comentario de `salaPendiente.js`). Hoy la pausa no cambiaría eso.
9. **Bloqueo de pantalla** (FRZ-1): `useCongelado`, `diferir`, con un solo hueco de continuación (`src/hooks/useCongelado.js:24`, `:107`).
10. **Recargar la página:** la mesa no se reanuda (ECO-1), así que una pausa a medias se pierde con la mesa.

### B2.3 · El orden propuesto para la pausa

**Coincido con el rector, con una precisión sobre el fin de la mesa.**

1. **La recarga se decide antes.** Ya es así: bloquea «Siguiente mano».
2. **Clic en «Siguiente mano»** (pantalla completa síncrona, como hoy) → recogida de 380 ms.
3. **Si toca pausa → la pausa.**
   - Toca cuando `handCount % 7 === 0`, la mesa sigue (más de un vivo tras la regla del ante), no es Premium, no es la guiada y no es entre personas.
   - Las cartas ya están recogidas debajo.
   - Al cerrarse («Omitir» o 30 s) → `beginHand()`.
4. **Después, la ceremonia de quiebra (si la hay) y el reparto de la mano 8.** La pausa va **antes** de la ceremonia: el gancho queda en un solo sitio y la ceremonia no se toca.
5. **Si la mesa termina tras la mano 7, no hay pausa.**
   - Ojo: el fin de la mesa hoy lo sabe `startHand`, que **baraja** (`gameEngine.js:557`, `shuffleDeck`) y el arnés siembra `Math.random` (INV-82).
   - Por eso «¿termina la mesa?» **no** puede llamar a `startHand` una vez más: haría envejecer las semillas de `vuelo`, `h1` y `z1` ⟂.
   - Va en un ayudante puro: cuántos vivos quedan con la regla de `startHand` (`!eliminated && chips >= unit`, `:510-517`), con una prueba que lo ate a `startHand`.
6. **La pausa no consume azar.** El anuncio simulado no elige nada.
7. **A oscuras**:
   - el reloj de 30 s y los 5 s de «Omitir» **solo cuentan con la página visible**: un anuncio que no se ve no es un anuncio;
   - al volver, sigue;
   - el `beginHand` del final pasa por `diferir`, como hoy (pregunta Q4).
8. **Atrás del teléfono:** sin entrada de historial propia (a diferencia de SumaMente). La pausa no cambia lo que hace hoy el botón en la mesa.

### B2.4 · Premium dentro de `GameTable`

- **Ya existe en `App`**, leído: `esPremium` (`App.jsx:625-632`), una sola llamada a `mi_premium()` por sesión. Mientras no contesta, o si falla, es `false` (`:623-624`). Es el único sitio de la condición (`:178-180`).
- **`GameTable` no lo recibe hoy**: ni la firma (`:363`) ni el montaje (`App.jsx:1163-1182`).
- **Basta con una prop** `premium={esPremium}` en `App.jsx:1163`. No hace falta pedir nada nuevo al servidor.
- **Caso límite** (escrito en INV-97: «un error es no Premium»): si `mi_premium` no ha contestado, un Premium podría ver la pausa. No puede volverse Premium a mitad de mesa (no hay tienda desde la mesa, INV-76), así que la prop se lee en el momento de cada pausa.

### B2.5 · La partida guiada

- No pasa por la rama de la mesa de `App`: `screen === 'guiada'` monta `<Guiada>` (`App.jsx:1283-1288`, leído). Esta pasa `guion` a `GameTable` ⟂ (`Guiada.jsx:86-92`).
- Además juega **3 manos** (`src/lib/guiaManos.js:41`, `MANOS = 3`) ⟂: nunca llega a la 7.
- **Guarda recomendada, como precedente ya escrito:** `const conSenales = !guion && !partida && !!control` (`GameTable.jsx:1807`, leído).
  - La pausa usaría `!guion && !partida && contraIAS`.
  - `contraIAS` y no `control`, para que la mesa del bypass sin `control` también la tenga. Lo decide la tanda; el efecto en producción es el mismo.

### B2.6 · Dónde vive cada constante

- **Personas:** `llevaAnuncio` en `src/arbitro/reloj.js:60`, contrato del árbitro (§6). `PAUSA_ANUNCIO_MS = 30000` en `src/config/esperas.js:74`, compartida con el árbitro.
- **«Omitir» a los 5 s:** hoy solo `OMITIR_MS = 5000` en `src/lib/sumaCore.js:26` ⟂ (SumaMente). POST-1 P4 lo va a reutilizar en `AnuncioSimulado`, así que **dónde quede tras POST-1 lo decide POST-1**.
- **Propuesta para las IAS:** un núcleo puro y propio, `src/lib/anuncioIACore.js`, con:
  - `CADA_MANOS_IA = 7`;
  - `llevaPausaIA({ mano, premium, guiada, contraPersonas, sigueLaMesa })`;
  - `vivosTrasAnte(game)`.
- **Lo que no hace:**
  - no va en `reloj.js` (otra cadencia, otro contrato);
  - no va en `salas.js` (PvP y espejo del servidor);
  - no mete la cadencia en `esperas.js` (son duraciones).
- **El tope de 30 s:** se reutiliza `PAUSA_ANUNCIO_MS`. Es la misma cifra sellada, y si la ola grande la cambia, cambia en las dos mesas. Si Victor quiere poder ajustarlas por separado, `PAUSA_ANUNCIO_IA_MS` propia (pregunta Q3).

---

## B3 · Reutilizar las piezas de personas

### B3.1 · `AnuncioPvP.jsx` y `pvp.css` (leídos)

- **`AnuncioSimulado({ game, enviar })`** (`:18-33`):
  - Pinta la pieza 16:9 con «Publicidad» y «Omitir» (`.pvp-capa.pvp-anu`).
  - Su «Omitir» llama a `enviar('volver_anuncio', { mano })`, que es el árbitro.
  - **No lleva la frase ni la pastilla.** Esas están en `EsperaAnuncio` (`:35-62`), la tarjeta de quien vuelve antes.
- **`EsperaAnuncio`** depende de `textoEnAnuncio(game.players)` (`entreManosCore`, PvP). Sin nadie «en anuncio» devuelve `null`, y la tarjeta no se monta (`:37-39`). **No se usa tal cual.**
- **Lo que se ve contra las IAS es una composición nueva:** el cuadro, «Omitir» y, **debajo**, la frase y la pastilla, con «Premium · Pronto» en el sitio. Entre personas, frase y pastilla solo aparecen en la tarjeta de quien vuelve antes.
- **Lo que haría falta extraer** sin cambiar lo que ven las personas:
  - Una pieza común (por ejemplo `components/AnuncioCuadro.jsx`) con la pieza 16:9 y «Omitir» retrasado a 5 s con su caja reservada (O1). La recibe un `onOmitir`, no `enviar`.
  - `AnuncioSimulado` pasaría a envolverla con `onOmitir = () => enviar('volver_anuncio', …)`.
  - La pastilla con la corona y «Premium · Pronto» se pueden sacar a una pieza `QuitarPublicidad` que usen `EsperaAnuncio` y la pausa nueva.
  - **Choque con POST-1:** POST-1 P4 está editando justo `AnuncioSimulado` y `pvp.css` (el «Omitir» a 5 s). La extracción tiene que hacerse **sobre los commits de POST-1**, no sobre `3498dd4` (riesgo R1, pregunta Q1).
- **Dónde se monta:** `GameTable` no tiene hoy ninguna capa de anuncio. La pausa sería una capa en portal sobre `.game-table-screen` (como `EsperaAnuncio`, `:38`, `:60`), o como hija de la mesa.

### B3.2 · La tarjeta de quien vuelve antes y sus textos

- **El componente:** `EsperaAnuncio` (`AnuncioPvP.jsx:35-62`). La pastilla es `.pvp-anu-quitar` con `<Corona>` (`:47-49`). «Premium · Pronto» es `.pvp-anu-premium` con «Cerrar» (`lob.eliminar.cerrar`, `:50-57`).
- **Las claves**, en `src/config/textos.pvp.es.js`, leídas:
  - `:60` `'pvp.anuncio.publicidad': 'Publicidad'`
  - `:61` `'pvp.anuncio.frase': 'La publicidad ayuda a mantener el juego, gracias por tu comprensión'`
  - `:62` `'pvp.anuncio.quitar': 'Quitar publicidad'`
  - `:63` `'pvp.anuncio.premium': 'Premium · Pronto'`
  - «Omitir» es `rnk.suma.omitir` (`textos.es.js:624`, en la entrada).
- **No se pueden usar tal cual contra las IAS:**
  - `TEXTOS_PVP_ES` se suma al diccionario solo en `src/lib/vistaAMesa.js:34`, que es del trozo PvP. En la mesa contra las IAS, `t('pvp.anuncio.frase')` saldría `⟦clave⟧`.
  - **Propuesta (INV-84):** sacar las cuatro claves comunes a `src/config/textos.anuncio.es.js`. Las suma la pieza común al cargarse y `TEXTOS_PVP_ES` las reexpande, con los **mismos nombres** de clave.
  - Así hay **un solo literal** de la frase sellada para las dos mesas, y las claves `pvp.anuncio.*` no cambian de nombre.
- **La corona** (`components/Corona.jsx`) ya suma sus textos y carga `corona.css` ella sola (`:14-16`). Se puede usar en la mesa de las IAS. INV-96 dice «contra las IAS no se monta», pero eso es la corona **junto a un nombre**; la de la pastilla es otra cosa. Conviene precisarlo en INV-96.

### B3.3 · CSS

- `gameTable.css` es protegido (`docs/AJILEI_Protegidos_v1.0.md`, siete archivos, según la lista que leyó POST-1). No hace falta tocarlo.
- **`pvp.css` solo lo carga `PartidaPvP`** (`PartidaPvP.jsx:3`; cabecera de `pvp.css:1-5`, «Solo la carga `PartidaPvP`»). Importarlo desde la mesa metería toda la hoja PvP en el trozo de la mesa.
- **Propuesta:** una hoja nueva y aditiva, `src/styles/anuncio.css`, importada solo por la pieza común.
  - Lleva las reglas del cuadro, de «Omitir» y de la pastilla, con los valores sellados de `pvp.css:278-353`.
  - Usa clases propias `anu-*`, para no depender del orden de carga.
  - `pvp.css` no se toca.
  - El precio son unas 40 líneas duplicadas. La alternativa sería **mover** las reglas de `pvp.css` a `anuncio.css`, que no es aditivo y pide autorización (pregunta Q2).
- **`position: fixed`:** las capas de PvP lo usan (`.pvp-capa`, `pvp.css:8-10`, a pantalla entera con `inset: 0`). La regla de `CLAUDE.md` va contra los **paneles** desalineados, no contra un velo a pantalla entera.
  - Si la pausa va en portal sobre `.game-table-screen`, puede ir `absolute` anclada a ella.
  - Lo decide la tanda midiendo; anoto el riesgo.
- **Capas (z):**
  - el anuncio PvP va en 60, y la tarjeta en 130;
  - por encima: la recarga (120/121), la transición (140) y el sorteo (150) (`pvp.css:372-376`).
  - Contra las IAS, durante la pausa no hay recarga abierta (se resolvió antes), y la transición ya recogió.

### B3.4 · Los dos caminos de render

- **No cambia nada entre ellos.** La pausa es una capa sobre la mesa entera y no entra en `OpponentPanel` ni en `.ai-zone`. El gancho está en `beginHand`, que comparten los dos caminos (igual que las guardas de FRZ-1, `GameTable.jsx:457-471`).
- Debajo, las cartas ya están recogidas (`isClearing`).
- La vara mide mesa de 2 y mesa de 5 de todos modos (B4.3).

### B3.5 · Mia

- **No la toca.** El marco de Mia (`conVideo`, `App.jsx:1039-1048`) «no envuelve la mesa, la partida PvP, la guiada ni la Portada» (`:1043-1044`, leído), y la mesa contra las IAS se monta sin él (`:1156-1182`).

---

## B4 · El arnés

### B4.1 · Lo que juega manos contra las IAS sin persona

**El bucle común**, `scripts/arnes/autojuego.mjs`, leído:

- **`jugarMano`** (`:100-142`):
  - cierra al ver «Siguiente mano» visible (`:124-128`);
  - presupuesto: 340 ticks de 230 ms, unos 78 s más las lecturas;
  - contesta la recarga (`:116-119`).
- **`siguienteMano`** (`:148-153`):
  - pulsa, espera 1,5 s y solo comprueba que `.player-zone` sigue;
  - **no espera al reparto**: con la pausa encima devuelve `true`, y los 30 s se los come la `jugarMano` siguiente.
- **Con una mano de mesa 5 de unos 55 s** ⟂, 30 + 55 s se pasan del presupuesto: la mano 8 saldría «sin cerrar, `tope`».
- **Las causas de `causaSinCerrar`** (`scripts/arnes/juego.mjs:100-111`) ⟂ no incluyen ninguna capa: un rojo así **no diría lo que significa**.

**El control de las IAS** (16 varas; 17 con `rev`; 19 con `pvp.mesa` y `pvp.lm`) ⟂. **Ninguna llega a la mano 8**:

| Vara | Manos seguidas por mesa |
|---|---|
| `apu` (siete tamaños, más `rec2` y `voz3`) | 1–2 por punto, como mucho 3–5 |
| `u3`, `congelado`, `tab.frase`, `tab.resto` | ≤ 2 |
| `rec` | 1 |
| `msg` | ≤ 3 |
| `rev` | pocas |

- Cada celda vuelve a entrar en la mesa, y `handCount` nace en 0 con cada mesa. **Con el contador por mesa, el control de las IAS no ve la pausa.**
- `pvp.*` monta `GameTable` con `partida`, donde no hay «Siguiente mano» ni gancho. **La guarda `!partida` es obligatoria**, o la mesa PvP tendría dos pausas.

**`completo`: los que sí pasan de la mano 7** ⟂:

| Modo | Manos máx. | Qué pasaría |
|---|---|---|
| `vuelo` humano | 40. Con la semilla 1 gana **justo en la 7** (`diagDSK.mjs:12549`, leído) y corta sin pulsar «Siguiente mano» | Con el gancho tras el clic, no lo toca. Si la semilla envejece y gana más tarde, 30 s de más por cada 7 manos; tres manos sin cerrar = «atascada» |
| `u2` jerarquía | 18, mesa 2, **sin semilla** | La pausa se come 30 s; `teclear('Siguiente mano')` falla → `break` → throw (`diagDSK.mjs:9431-9436`, leído) → **U2 ROJO falso** |
| `vc` | 1 con el molde; hasta 18 si falla | «Sin cobertura» |
| `a2` | 12; muestrea fotogramas en cada tick y tras `siguienteMano` | **Fotogramas con la capa encima**: mediría la pausa como si fuera la mesa |
| `f1`, `r2` | 12 | `break` o tope de `playToShowdown` (70 s) |
| `bug`, `r1`, `z1`, `h1`, `m1`, `a1`, `o1`, `mesaia`, `constancia`, `cfg` | ≤ 6 | Nada |

**Los demás:**
- `cel` (`diagCEL0`): 1 mano.
- `cap.regresion`: mano 1, a mitad de apuesta.
- `tut`: la guiada son 3 manos y no tiene pausa; `tut.puerta` juega 1,5 y `tut.menu` 1–2.
- Las maestras no llegan a la mano 2 ⟂.

**Hay bucles propios que pulsan con `.click()` dentro de `evaluate`** y atraviesan una capa sin verla: `jugarHasta`, `recargaForzosa`, `lineaAllinEnMesa4` y `REC_PASO` ⟂. Ninguno llega a la 8.

### B4.2 · Cómo pasa la pausa el arnés sin que un verde mienta

**(a) Una bandera del arnés que apaga la pausa, más una vara nueva que sí la mide.**
- **El molde ya existe:** `GUIA_VISTA` en `aislarNavegador` (`scripts/arnes/comun.mjs:410-439`) ⟂, con `guiaReal()` para quien mide la guía de verdad.
- **Forma:**
  - un `addInitScript` define `window.__arnesSinPausaIA = true` en todo contexto del arnés;
  - el producto lo lee **solo** con doble puerta (`import.meta.env.DEV` y bypass), como los `?x=`;
  - en un build es código muerto, así que no hay puerta trasera para quitarse el anuncio;
  - la vara nueva lo quita con `pausaReal()`.
- **Sin `localStorage`**, así que INV-12 no cambia.
- **En 4173 la bandera no actúa** (no hay `DEV`). Los modos de preview juegan ≤ 6 manos (`mesaia`, `constancia`) ⟂, así que no la necesitan. **Riesgo vigilado:** si uno llegara a la 7, la pausa saldría. Por eso la causa nueva de abajo.
- **Que un rojo signifique lo que dice:** una causa nueva `pausa-anuncio` en `causaSinCerrar`, que se activa si el volcado ve la capa. Si la bandera falla, el rojo lo dice.
- **Costo de corrida: 0 min** en el control y en `completo`.
- **¿Mienten los verdes?** No. Ninguna de esas varas mide la pausa ni el tiempo entre manos 7 y 8.
  - `u2` mide la jerarquía de la celebración, y `a2` el sobrante de cartas en vuelo.
  - Con la bandera, su verde sigue midiendo lo que dice. La pausa la mide su propia vara.
  - Hay que **declararlo** (en INV-82 o en la invariante nueva): «las varas que no la miden corren con la pausa apagada; la mide `anu`».

**(b) Que `siguienteMano` espere 5 s y pulse «Omitir».**
- **Costo de corrida mínimo:** unos 6 s por pausa, y solo pagan los modos que pasan de 7 (`vuelo` hasta 5 pausas, `u2` hasta 2, y una para `vc`, `a2`, `f1` y `r2`). **Menos de 1 min en `completo`**, 0 en el control.
- **Costo de código alto y frágil:** el bucle común sirve, pero `u2` (`teclear`), `vc`, `a2`, `f1`, `r2` (`playToShowdown`), `jugarHasta`, los bucles de `luz` y `rev` y `mesaia.jugarHasta` tienen bucle propio ⟂. Habría que recablear unos diez.
- **`a2` mediría fotogramas con la capa** si no se excluyen.
- **Recomendación: (a)**, con la causa nueva y la declaración.

### B4.3 · La vara nueva, `diagDSK anu` (en 5173, con bypass)

**Llegar a la mano 7:**
- Los moldes `?apu=` «no inventan estados, siembran pilas» (`src/dev/siembraAPU.js:47-55`, leído), y sembrar `handCount = 6` iría contra esa disciplina.
- **Propuesta mixta (pregunta Q5):**
  1. **Celda «7 de verdad»:** mesa de 2, 1920×1080, juega 7 manos reales (unos 4–5 min ⟂, estimado del ritmo de la mesa de 5, unos 55 s por mano; la de 2 va más rápida).
     - Puertas: **no** hay pausa tras la 6; **sí** tras la 7; la mano 8 se reparte.
  2. **El resto de las celdas con `?anu=cada:2`**: un mando DEV con doble puerta que solo cambia la cadencia. La pausa sale tras la mano 2, por el **mismo** camino del producto. La cifra 7 la fijan el núcleo y `vitest`.

**Puertas por celda:**
- **`anu.aparece`:** tras «Siguiente mano» de la mano N sale la capa; el reparto **no** empieza mientras está.
- **`anu.omitir`:** antes de 5 s el botón está oculto con su caja (`visibility: hidden`, O1, Δ = 0 al aparecer). A los 5 s ± 0,4 aparece, con zona táctil ≥ 40 por eje (INV-07). Al pulsarlo se reparte la mano siguiente.
- **`anu.tope`:** sin tocar nada, a los 30 s ± 0,5 se cierra sola y se reparte.
- **`anu.pieza`:** la frase entera, sin cortar, dentro de su caja (≤ 0,5 px, como `lm·anu`).
  - «Quitar publicidad» ≥ 40×40.
  - Al tocarla sale «Premium · Pronto» **en el sitio**: sigue `.game-table-screen` y `screen` no cambia (INV-76).
  - Sin `⟦clave⟧` y sin `pageerror`.
- **`anu.mesa`:** la mesa de debajo no se mueve (Δ = 0 de los óvalos y de la barra entre antes y después de la capa). Cubre los dos caminos: **mesa de 2 y mesa de 5**.
- **`anu.premium`:** con `?tie=premium`, tras la mano N no hay capa y el reparto empieza dentro del tiempo de hoy.
- **`anu.guiada`:** la guiada no la tiene.
  - La lógica la cubre `vitest` (`guiada → nunca`).
  - En el arnés basta comprobar que `tut.guiada` sigue verde con `pausaReal()`: son 3 manos, no llega a la 7. Es una puerta barata, no una prueba fuerte (lo digo como es).
- **`anu.oscuras`:** se oculta la pestaña a mitad de pausa (CDP, como `congelado`) y el reloj no avanza. Al volver, sigue.
- **`anu.evento`:** el banco imitado registra un `anuncio_ia_inicio` y luego un `_omitido` o `_vuelto`, con `{mano, reto, ms}` y **sin texto**.
- **`anu.bandera`:** sin `pausaReal()`, la capa **no** sale. Prueba que la bandera del resto del arnés funciona.

**Tamaños:** los cinco de la doctrina (1920×1080, S25 vertical y horizontal, 390×844, 360×640) para `anu.pieza` y `anu.mesa`, en mesa de 2 y de 5. El resto, en 1920×1080 y 360×640.

**Control rojo** (`ANU_CONTROL=`):
- `omitir-ya`: «Omitir» visible desde el primer cuadro → rojo en `anu.omitir`.
- `sin-guarda-premium` → rojo en `anu.premium`.
- `frase-larga` (caja a 120 px) → rojo en `anu.pieza`.

**Duración estimada:** unos 25–30 min. La celda de 7 manos, unos 5; cada celda con `cada:2`, unos 1,5–2 min más 30 s del tope donde toque.

### B4.4 · Referencias selladas

- **Ninguna debería cambiar**, y ninguna está tomada después de la mano 7 ⟂:
  - `maestras/portada/mesa*.png` y `cap.json`: mano 1;
  - `scripts/tab/ref/t3_matriz.csv` y `t2_geometria.json`: reposo y mano 1;
  - `maestras/dis1/*.json`.
- Si alguna se moviera, **sería un defecto de la tanda**, no una referencia que resellar.

---

## B5 · Medición

### B5.1 · Los eventos de hoy entre personas ⟂

- **Los emite solo el árbitro**, como efectos de `src/arbitro/partida.js`:
  - `anuncio_inicio {asiento, mano}` (`:361`);
  - `anuncio_omitido {asiento, mano, ms}` (`:538`);
  - `anuncio_vuelto {asiento, mano, ms, como: 'tope'|'mesa'}` (`:346-348`).
- Los inserta `aplicar_efectos` (`med1a_eventos.sql:332-366`); uno mal formado queda como `medicion_invalida`.
- La forma la fija `arbitro.test.js:139-141` y `:225`.

### B5.2 · Lo que emitiría la pausa contra las IAS. **Sí hace falta migración**

- **Se emite desde el cliente:** la mesa de las IAS no tiene árbitro. El canal es `src/lib/eventos.js:12-16` (`registrarEvento` → `rpc('registrar_evento')`, dispara y olvida, se traga el `false`) ⟂.
- **La RPC vigente tiene lista cerrada.** `supabase/migrations/20261208150000_asi1_mia_eventos.sql:44`, leído:
  `if p_tipo is null or p_tipo not in ('pvp_reconexion', 'mia_abrir', 'mia_idea', 'mia_ocultar', 'mia_mostrar') then return false;`
  Un `anuncio_ia_*` hoy **no se escribe**, y en silencio.
- **Propuesta**, en espejo de los de personas para que MED-11 y la consulta nueva se lean igual:

| Evento | Cuándo | Datos (sin texto) |
|---|---|---|
| `anuncio_ia_inicio` | Al aparecer la capa («mostrada») | `{mano, reto}` |
| `anuncio_ia_omitido` | Al pulsar «Omitir» | `{mano, reto, ms}` |
| `anuncio_ia_vuelto` | Al vencer los 30 s («completa») | `{mano, reto, ms}` |

  - El formato del nombre cumple `eventos_tipo_chk` (`^[a-z][a-z0-9_]{2,39}$`) ⟂.
  - Una mesa abandonada a mitad de pausa no deja cierre. La consulta la cuenta como «sin cierre», igual que «no volvieron» en MED-11.
- **Migración nueva** (`…_anu1_eventos.sql`), `create or replace` de `registrar_evento`:
  - Los tres nombres se añaden **después** de `'mia_mostrar'`, para que la subcadena que busca `supabase/pruebas/asi1_mia_verificacion.sql:140` siga pasando ⟂.
  - Una validación del valor al estilo J-8 (`:51-64`): claves exactas; `mano` entera de 1 a 999; `reto ∈ {basico, avanzado, pro}` (los IDs de `config/niveles.js`); `ms` entero de 0 a 30.000.
  - Se mantienen el tope de 2 KB y el freno de 30 por minuto (`:47`, `:66-69`). Una pausa cada 7 manos no se acerca.
  - Lleva sus Grupos A/B comentados. La corre Victor.
- **En el cliente:** un `src/lib/anuncioIAMedir.js` en el molde de `miaMedir.js` ⟂, con su lista y su filtro, y su prueba. `GameTable` no importa `supabase` ⟂: lo recibe por el módulo, igual que Mia.
- **La guiada no emite** (INV-47), porque no tiene pausa.
- **El banco imitado** tiene que aceptar los tres nombres para la puerta `anu.evento` (a comprobar en la tanda).

### B5.3 · La consulta guardada

- **Nombre:** «MED · 15 · La pausa de anuncio contra las IAS» (`supabase/consultas/med_15_pausa_ias.sql`).
- **Columnas:** `semana, reto, mano, pausas, omitieron, pct_omitieron, segundo_mediana, segundo_p90, completas, pct_completas, sin_cierre, pct_sin_cierre`.
- **Se agrupa** por semana, reto y mano (7, 14, 21…), para ver si la frecuencia cansa más tarde en la mesa.
- **Hay que tocar además** ⟂:
  - el registro de `scripts/eco/consultasCore.mjs:15-30`;
  - `consultasCore.test.js:19`, que fija **14** MED y pasa a 15 (es una referencia traducida por la decisión, no resellada);
  - `med_13_vigilancia.sql:13-16`, que lista los tipos vigilados (leído) y suma los tres.

---

## B6 · Textos, normativo y corpus

### B6.1 · Las claves

| Clave | Texto | Archivo |
|---|---|---|
| `pvp.anuncio.publicidad` (se reutiliza) | «Publicidad» | Se mueve a `src/config/textos.anuncio.es.js`, sumado por la pieza común; `TEXTOS_PVP_ES` lo reexpande (B3.2) |
| `pvp.anuncio.frase` (se reutiliza) | «La publicidad ayuda a mantener el juego, gracias por tu comprensión» | Ídem |
| `pvp.anuncio.quitar` (se reutiliza) | «Quitar publicidad» | Ídem |
| `pvp.anuncio.premium` (se reutiliza) | «Premium · Pronto» | Ídem |
| `rnk.suma.omitir` (se reutiliza) | «Omitir» | Ya está en la entrada (`textos.es.js:624`) |
| `lob.eliminar.cerrar` (se reutiliza) | «Cerrar» (en «Premium · Pronto») | Ya está en la entrada |

- **Ninguna clave nueva**, salvo que Victor quiera un rótulo distinto en la mesa de las IAS (no lo recomiendo).
- Si se prefieren nombres neutros (`anu.*`), sería renombrar las cuatro en PvP y en sus vigilantes. **No lo recomiendo** ahora: es traducción sin ganancia.

### B6.2 · Normativos

- **Tienda v1.9** (POST-1 deja la v1.8):
  - **§5, beneficio 4** (`:118`): «Contra las IAS no hay pausa: la partida sigue sin interrupción» pasa a «Contra las IAS, el Premium tampoco tiene pausa: la partida sigue sin interrupción (§10.2)».
  - **§5, beneficio 1** (`:113`) sigue igual.
  - **§10.1**, `:214`: la frase «distinta de la de las IAS» remite a §10.2.
  - **§10.2 nueva, «La pausa contra las IAS (ANU-1)»:**
    - tras las manos 7, 14, 21… de la misma mesa, antes del reparto de la siguiente;
    - nunca si la mesa termina;
    - el cuadro simulado, «Omitir» a los 5 s y tope de 30 s;
    - debajo, la frase y «Quitar publicidad», que abre «Premium · Pronto» en el sitio (INV-76);
    - ni Premium, ni la guiada;
    - el reloj solo corre con la página visible;
    - los tres eventos;
    - la constante `CADA_MANOS_IA`, separada de la de personas, para la ola grande;
    - «cuando llegue la red de anuncios, el anuncio real ocupa el cuadro».
  - **§13.6** (claves): `textos.anuncio.es.js`.
- **Reglas de APU-1 v1.13:**
  - §8.5 `:687`: «única cosa que cambia» deja de ser verdad.
  - §8.6 `:691`: «Contra las IAS no cambia nada» → remite a §8.7.
  - **§8.7 nueva**, con la misma regla que Tienda §10.2.
  - §10: una fila nueva («Pausa contra las IAS | cada 7, 5 s, 30 s | SELLADO (ANU-1) | cliente (`anuncioIACore`)»).
- **Invariantes:**
  - **INV-98 nueva:** «La pausa de anuncio contra las IAS (ANU-1)»:
    - el cliente la decide con un núcleo puro (`handCount % 7`, la mesa sigue, ni Premium por `mi_premium()`, ni guiada, ni `partida`);
    - va después del clic de «Siguiente mano» y antes de `beginHand`;
    - no consume azar;
    - «Omitir» con su caja reservada (O1);
    - un evento por pausa, sin texto;
    - las varas que no la miden corren con la bandera del arnés; la mide `diagDSK anu`.
  - **Se amplían:** INV-97 (la mesa contra las IAS lee el Premium de `mi_premium()`), INV-87 (la lista blanca suma los tres), INV-45 («Omitir» también pide la pantalla completa, como en PvP), INV-96 (la corona de la pastilla no es la de un nombre), INV-84 (`textos.anuncio.es.js`) y §6 (la fila de `diagDSK anu`).

### B6.3 · Corpus de Mia

- **Hoy** ⟂ (`supabase/functions/mia/corpus.md`):
  - **anuncios**, solo entre personas: `:368-373`, B.16;
  - SumaMente: `:496`;
  - **Premium:** `:447-451` (beneficios y planes), `:494` (la corona) y `:372` (la pausa Premium);
  - **contra las IAS:** B.13, `:260-286`. **Ninguna línea dice hoy que haya o no anuncio contra las IAS.**
- **Qué diría la v1.8** (POST-1 hace la v1.7). Al final de B.13, tono espejo:
  - «- **La pausa de anuncio:** después de las manos 7, 14, 21… sale un anuncio («Publicidad») de 30 segundos como máximo; «Omitir» aparece a los 5 segundos.»
  - «- Debajo, «Quitar publicidad», que hoy muestra «Premium · Pronto».»
  - «- Con Premium no sale, y en la partida guiada tampoco.»
- **La copia:**
  - `docs/AJILEI_ASI-1_Corpus_v1.8.md`, idéntica al byte desde `# PARTE A` (+15 líneas) ⟂;
  - `scripts/testFuncionMia.test.js:354` lleva el nombre de la copia escrito, y cambia de versión;
  - ninguna aserción fija por contenido las líneas de anuncios ⟂.
- Victor despliega `mia`.

---

## B7 · Plan de la tanda y riesgos

### B7.1 · Tramos (empieza **después del push de POST-1**, Q1)

- **0 · Lámina corta** (25 min) → **STOP-L.**
  - El rector recomienda que no. Yo recomiendo una lámina de una sola pieza (pregunta Q7).
  - **Motivo:** la composición es **nueva**. Entre personas, el cuadro va solo y la frase con la pastilla van en otra tarjeta; aquí van juntos, debajo del cuadro. La doctrina pide «lámina primero».
  - **Cubre:** los cinco tamaños sobre la mesa de 2 y de 5, «Omitir» antes y después de los 5 s, y «Premium · Pronto» abierto.
  - **Alternativa del rector:** capturas de `diagDSK anu` en el STOP-A. Más rápida, pero lo visual se aprobaría con el código ya escrito.
- **A · construcción, SQL y arnés** (unos 150 min) → **STOP-A.**
  - **Núcleo:** `anuncioIACore.js` y sus pruebas, que fijan la cadencia 7/14/21, «no en la 6 ni en la 8», el fin de la mesa sin `startHand`, Premium, guiada y `partida`. También `textos.anuncio.es.js` y la reexpansión en `TEXTOS_PVP_ES`. **30 min.**
  - **Medición:** migración `…_anu1_eventos.sql` (Grupos A/B), `anuncioIAMedir.js` y su prueba, `med_15_pausa_ias.sql`, `med_13` y `consultasCore`. **35 min.**
  - **Pantallas:** la pieza común (cuadro y «Omitir» a 5 s, con su caja), `anuncio.css`, la capa de la pausa en `GameTable` (gancho en el `sigue` del clic, reloj visible, `diferir`), `premium={esPremium}` en `App.jsx` y la pastilla común en `AnuncioPvP.jsx` sin cambio visible. **45 min.**
  - **Arnés:** la bandera en `aislarNavegador` con `pausaReal()`, la causa `pausa-anuncio`, `?anu=cada:N` con doble puerta, `diagDSK anu` con su control rojo, y el banco imitado con los tres eventos. **40 min.**
  - **Pruebas de Victor en el STOP-A:**
    - `db push` de la migración y Grupos A/B;
    - en PC y en el S25 por túnel, 7 manos contra las IAS: ver la pausa, «Omitir» a los 5 s, «Quitar publicidad» → «Premium · Pronto» y la mano 8;
    - `test1976` hecho Premium por sentencia: 7 manos sin pausa;
    - la guiada, sin pausa;
    - los eventos en `eventos` y MED-15.
- **B · normativos y corpus** (unos 35 min): Tienda v1.9, APU-1 v1.13, Invariantes, corpus v1.8 y su copia, y `testFuncionMia.test.js`. Victor despliega `mia`.
- **C · commits atómicos** (40 min) → **STOP-C.**
  - **Orden:** núcleo (core, textos) → API (medición y migración) → arnés → pantallas → normativos y corpus → informes.
  - Antes del primer `git add`, el mapa archivo → commit. Cada commit se prueba aislado en un worktree, y se limpia después.

**Sin protegidos:** `gameTable.css` no hace falta; `GameTable.jsx`, `AnuncioPvP.jsx` y `pvp.css` no lo son.

**Archivos:**
- `src/lib/anuncioIACore.js` (+ test), `src/lib/anuncioIAMedir.js` (+ test);
- `src/config/textos.anuncio.es.js`, `src/config/textos.pvp.es.js`;
- `src/components/AnuncioCuadro.jsx` (o el nombre que decida la tanda), `src/styles/anuncio.css`;
- `src/components/GameTable.jsx`, `src/App.jsx`, `src/screens/AnuncioPvP.jsx`;
- `src/dev/` (el mando `?anu=` y el banco imitado);
- `supabase/migrations/…_anu1_eventos.sql`, `supabase/consultas/med_15_pausa_ias.sql`, `med_13_vigilancia.sql`;
- `scripts/arnes/comun.mjs`, `scripts/arnes/juego.mjs`, `scripts/eco/consultasCore.mjs` (+ test), `scripts/diagDSK.mjs` (o `scripts/anu/anu.mjs`), `scripts/arnes/orquestaCore.mjs` (la celda nueva);
- docs, el corpus y `testFuncionMia.test.js`.

**Varas antes del STOP-C:**
- `npx eslint .` → `npx vitest run` → `npm run guiones` → `1.8b` (la entrada no debe moverse: todo va en el trozo de la mesa).
- `diagDSK anu`, `diagDSK pvp` (la pastilla común y el «Omitir» de POST-1 siguen igual), `pvp.lm` (`lm·anu`, la tarjeta) y `diagDSK humo`.
- **El control de las IAS: sí, antes del push.** Esta tanda toca el clic de «Siguiente mano» en la rama de las IAS.
  - El control (16 + `rev`, unas 2 h, lo lanza Victor) prueba que el reparto sigue igual cuando no toca pausa. Con el contador por mesa, ninguna de sus varas llega a la 8.
  - **No basta solo con él:** hay que añadir con `--solo` `u2` y `vuelo` de `completo` (los dos que pasan de la 7; unos 35–40 min), para probar la bandera donde importa.
  - `completo` entero no hace falta.

### B7.2 · Riesgos, por orden

1. **R1 · Choque con POST-1:** `AnuncioPvP.jsx`, `pvp.css`, `textos.*`, Tienda, Invariantes y corpus. ANU-1 tiene que arrancar **sobre los commits de POST-1 ya empujados**. Lo mismo para la versión de los normativos (Tienda v1.8 → v1.9; corpus v1.7 → v1.8).
2. **R2 · Envejecer las semillas** si la decisión de «¿termina la mesa?» llamara a `startHand`, o si la pausa consumiera `Math.random`. Ayudante puro y prueba de que no consume (la puerta `cap.mano` también vigila el consumo ⟂).
3. **R3 · Un verde falso en `u2` y `a2`** si la bandera no actúa. Causa `pausa-anuncio`, la celda `anu.bandera` y la corrida de `u2` y `vuelo`.
4. **R4 · Evento perdido en silencio** si la migración no está desplegada: `registrar_evento` devuelve `false` y el cliente lo traga. Los Grupos A/B y la consulta de Victor en el STOP-A.
5. **R5 · Premium que ve la pausa** si `mi_premium` no ha contestado al llegar a la mano 7. Es lo que dice INV-97 («un error es no Premium»); queda anotado.
6. **R6 · El reloj a oscuras:** el bloqueo de pantalla en mitad de la pausa (`diferir` con un solo hueco). Celda `anu.oscuras`.
7. **R7 · El `fixed` y la capa en la mesa del teléfono:** hay que medir que no tape la ✕ de forma rara ni mueva los óvalos (Δ = 0, `anu.mesa`).

### B7.3 · Cuadro resumen

| Frente | Qué hay | Qué propongo | Archivo:línea clave |
|---|---|---|---|
| Gancho | El clic de «Siguiente mano» → 380 ms → `beginHand` | Pausa entre la recogida y `beginHand`, si `handCount % 7 === 0` y la mesa sigue; antes de la ceremonia | `GameTable.jsx:2956-2969`, `:2063-2077` |
| Premium / guiada | `esPremium` en `App`, sin llegar a la mesa; la guiada con `guion`, 3 manos | Prop `premium`; guarda `!guion && !partida && contraIAS` | `App.jsx:632`, `:1163`; `GameTable.jsx:1807` |
| Reutilización | `AnuncioSimulado` atado al árbitro; frase y pastilla en otra tarjeta; textos y CSS en el trozo PvP | Pieza común con `onOmitir`; `textos.anuncio.es.js`; `anuncio.css` aditiva | `AnuncioPvP.jsx:18-62`; `vistaAMesa.js:34`; `PartidaPvP.jsx:3` |
| Arnés | El control no llega a la 8; `u2`, `vuelo`, `vc`, `a2`, `f1` y `r2` sí | Bandera DEV en `aislarNavegador` + `pausaReal()` + causa nueva + `diagDSK anu` | `autojuego.mjs:148-153`; `comun.mjs:410-439` ⟂ |
| Medición | Lista cerrada en `registrar_evento` | Migración: tres `anuncio_ia_*` validados; MED-15 | `20261208150000_asi1_mia_eventos.sql:44` |
| Textos y normativo | La frase sellada existe; Tienda y APU-1 dicen «contra las IAS no hay pausa» | Sin claves nuevas; Tienda v1.9, APU-1 v1.13, INV-98, corpus v1.8 | Tienda v1.7 `:118`, `:214`; APU-1 v1.12 `:687`, `:691` |

---

## §Q · Preguntas para Victor (una recomendación cada una)

1. **Q1 · ¿La tanda de ANU-1 empieza después del push de POST-1?**
   - **Recomendación: sí.** Las dos tocan `AnuncioPvP.jsx`, `pvp.css`, los textos, la Tienda, las Invariantes y el corpus. La pieza común tiene que nacer del «Omitir» a 5 s que deja POST-1.
2. **Q2 · CSS: ¿hoja nueva `anuncio.css` con los valores copiados de `pvp.css`, o mover esas reglas de `pvp.css` a la hoja común?**
   - **Recomendación: hoja nueva y aditiva.** `pvp.css` no se toca, y lo que ven las personas no puede cambiar. Son unas 40 líneas duplicadas, a cambio de cero riesgo en PvP.
3. **Q3 · ¿El tope de 30 s es la misma constante que entre personas (`PAUSA_ANUNCIO_MS`) o una propia?**
   - **Recomendación: la misma.** La cifra es la sellada. La cadencia sí va aparte (`CADA_MANOS_IA = 7`), que es lo que pide el ajuste de la ola grande.
4. **Q4 · ¿El reloj de la pausa (5 s y 30 s) corre con la pantalla bloqueada?**
   - **Recomendación: no.** Solo cuenta con la página visible: un anuncio que no se ve no cumple su fin, y es la regla de FRZ-1 para toda la mesa.
5. **Q5 · ¿La vara llega a la pausa jugando 7 manos reales en todas las celdas, o solo en una («7 de verdad») y el resto con el mando DEV `?anu=cada:2`?**
   - **Recomendación: una celda real y el resto con `cada:2`.** La cifra 7 la fijan el núcleo y `vitest`. La celda real prueba que el 7 llega a la pantalla. Las demás miden la pieza en 25–30 min en vez de más de 1 h.
6. **Q6 · ¿Cambia la cuarta línea del estante Premium («Pausa propia en la mesa de personas»)?**
   - **Recomendación: no.** Sigue siendo verdad. «Sin anuncios» ya cubre la mesa de las IAS, y cambiarla mueve la lámina de TIE-2 y su prueba sin que el jugador gane nada.
7. **Q7 · ¿Lámina corta antes del código, o captura del arnés en el STOP-A?**
   - **Recomendación: lámina corta (25 min).** La composición (cuadro + frase + pastilla debajo) no existe hoy en ninguna mesa, y la doctrina es «lámina primero». Si prefieres la captura, es más rápida, pero aprobarías lo visual con el código ya escrito.
8. **Q8 · Arnés: ¿bandera que apaga la pausa en las varas que no la miden (a), o que el arnés pulse «Omitir» a los 5 s (b)?**
   - **Recomendación: (a)**, con la causa nueva `pausa-anuncio`, la celda `anu.bandera` y la declaración en la invariante.
   - (b) cuesta menos de 1 min de corrida, pero obliga a recablear unos diez bucles propios, y `a2` mediría fotogramas con la capa encima.

---

## §T · Tiempo, aforo y lectores

- **Tiempo real:** de las 22:55 a las 23:09, unos **14 min** de los 45 del tope.
- **Árbol al cerrar:** `HEAD` sigue en `3498dd4`. `git status --short` enseña, además de este informe, lo que POST-1 lleva en marcha: `scripts/eco/guionesCore*`, tres guiones de `supabase/pruebas/`, `…_post1_semana.sql`, `post1_verificacion.sql` y sus informes. Nada de eso es de esta sesión.
- **Aforo:** el plan no cortó la sesión antes del STOP-0.
- **Lectores:** tres `Explore` en paralelo, de los tres permitidos:
  - B4, el arnés;
  - B1 y B6, documentos y corpus;
  - B5, medición, más Premium, guiada y constantes.
- **Lo que hice yo:** B2 y B3 enteros (con `git show HEAD:`). También comprobé los datos clave de los lectores:
  - `registrar_evento` `:44`;
  - Tienda `:101`, `:112`, `:118`, `:214`;
  - APU-1 v1.12 `:686-691`;
  - INV-09;
  - `siguienteMano` y `jugarMano`;
  - `VUELO_SEMILLAS`;
  - el `throw` de `u2`;
  - `MODOS_PREVIEW`;
  - la disciplina de `siembraAPU`;
  - `med_13`.
  - El resto va con ⟂.
- **Pruebas corridas:** ninguna, por la regla 3 de la ficha (sin servidores, `vitest`, arnés ni build: los usa POST-1). Las duraciones de la vara nueva son estimadas, no medidas.
- **Escrituras:** solo este informe. Una copia de `GameTable.jsx` de HEAD para leerla está en el scratchpad, fuera del repo.
- **Fuera de alcance, anotado y sin arreglar:**
  - INV-45 no nombra «Omitir» de PvP, que pide la pantalla completa (`AnuncioPvP.jsx:20`);
  - INV-96 dice «contra las IAS no se monta» sin distinguir la corona de la pastilla;
  - la ficha cita Tienda §4 (es §5) y APU-1 v1.8 (la vigente es la v1.12).
