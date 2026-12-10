# AJILEI · ASI-1 · Mia · Informe de la tanda del corpus v1.0 (STOP-K)

**Fecha:** 7-dic-2026 · **Base:** `main` = `2d9ed68`, con los cambios de la lámina ASI-1 sin commit en el árbol (STOP-L, en revisión de Victor).
**Ficha:** `AJILEI_ASI-1_Corpus_Tanda_v1.0.md` · **Borrador:** `AJILEI_ASI-1_Corpus_v1.0.md` (rector) · **Normativo:** `docs/AJILEI_ASI-1_Mia_v1.0.md`.
**Entregable:** `docs/AJILEI_ASI-1_Corpus_v1.1.md`.
**Alcance:** solo lectura del repo. Se escribieron dos archivos en `docs/` (el corpus y este informe). No se tocó `src/`, `supabase/` ni `scripts/`. Sin commits.

Las abreviaturas de las fuentes son las de la cabecera del corpus v1.1 (TES, TIE, TUT, PVP, RNK, NOC, APU, ECO, MOT, RKD, TUTd, TIEd, CFG, F0).

---

## 1 · Cómo se hizo

- **Abanico de cuatro lectores `Explore`**, en paralelo y de solo lectura. Cada uno recibió su parte del borrador para verificarla línea a línea y una lista obligatoria de la ficha §2.1:
  1. juego entre personas: entrada, pila, recarga, abandono, ausencia, pantalla final, pausa de anuncio, sorteo y sala;
  2. reglas de la mano y apuestas: valores, AJILEI, comodín, descarte, botones, multiplicadores, all-in, pozos y Mano/Pie;
  3. economía, juego contra las IAS, Rankings y La Noche;
  4. barra superior, lobby, «Cómo se juega», Tienda, Perfil, ⚙, ⋮ y soporte.
- **Contraste del ejecutor.** Leí directamente, antes de escribir, los datos de más peso:
  - `deck.js:1-14` (valor de cada carta);
  - `handEvaluator.js:1-58` (suma por palo, comodín, AJILEI de 51 y 52);
  - `gameEngine.js:24-29, 90-95, 222-235` (tope de descarte, primera Mano contra las IAS, desempate);
  - `pozos.js:88-166` (qué cuesta apostar, subir e igualar, y el all-in defensivo);
  - TUT:95-224 (capítulos 1-10 y la escalera);
  - TES:105-160, 280-362, 438-490, 555-566;
  - PVP entero;
  - `ajileiConfig.js:30-36`, `salas.js:55-62`, `niveles.js:17-36`, `retarCore.js:150-172`, `arbitro/reloj.js:55-62`, `esperas.js:72-75`;
  - APU:200-225 y :290-298, RKD:98-136, TUTd:36-48, y TIEd y Noche v1.0 sobre los anuncios.
- **Cruces entre lectores.** Donde dos lectores tocaron el mismo dato (entrada PvP, sorteo, ausencia, Mano actual, comodín, Noche), las cifras coincidieron.
  - El lector 3 dio «Básico es el nivel para aprender» como «no encontrado». Sí existe: TUT `tut.cap7.p1` dice «Elige el nivel. Básico para empezar.». Lo corregí con esa fuente.
- **Parte A.** Comprobé con un diff que es **idéntica** a la del borrador. No hizo falta corregir ningún término. El choque con la Parte B va como duda 13.
- **Árbol de trabajo.** La lámina ASI-1 (sin commit) cambia `ComoSeJuega.jsx`: la tarjeta «Pregúntale a Mia» ya no dice «Pronto» y abre la ventana (D-4). El corpus describe ese estado, porque es el que existirá cuando Mia hable (→ duda 16).

---

## 2 · Cambios frente al borrador

| # | Borrador (sección y línea) | Corrección en v1.1 | Fuente |
|---|---|---|---|
| 1 | B.1 «AJILEI es gratis.» | Se quita: ninguna fuente lo dice (→ duda 12) | búsqueda en `src/config/textos*.js`, TIEd, ECO, Pasarelas |
| 2 | B.1 «Se juega con HC… Nunca con dinero real.» | «**Se apuesta** con Heptacoins. Nunca con dinero real.», el texto exacto. Habrá packs de pago, así que «nunca con dinero real» vale para apostar, no para conseguir HC | TUT:132; `packs.js`; RKD:68 |
| 3 | B.1 «contra las IAS (la computadora)» | Se quita «la computadora», que no aparece en el juego | TUT:131; TES:34-35 |
| 4 | B.2 «El ojito… (en el lobby y la tienda)» | Se confirma y se añade que el aparato lo recuerda. La píldora no es un botón: tocar la cifra no hace nada | `BarraSuperior.jsx:144-203`; F0 B1.1 |
| 5 | B.2 «Arriba a la izquierda… abre tu Perfil» | En la Sala de espera no lo abre: «Disponible fuera de la mesa». Se añaden la flecha, el título y la casita de las demás pantallas | `SalaEspera.jsx:541`; TES:233-234, 701 |
| 6 | B.3 «tres monedas con «n/3»» | Se pasa a B.2, porque está en la barra, y se precisa que solo sale en el lobby | `FichaConstancia.jsx`; F0 B1.1-a |
| 7 | B.3 «La primera vez que entras…» | Sale una vez por aparato, con «Jugar la guiada» / «Ahora no». En el lobby no hay botón directo a la guiada | `PuertaGuiada.jsx:12-54`; TUT:68-72 |
| 8 | B.4 guiada «sin reloj y sin puntos» | Se añade: apuesta 100, sin comodín, no cobra entrada ni mueve el saldo, «Salir». «Mano real» = contra las IAS o contra personas. Repetirla o salir a mitad no paga | TUTd:55, 91-93; `tut1_guiada.sql:21-30` |
| 9 | B.4 «Aprender por tema: los 10 temas» | Se ponen los diez títulos exactos y sus tres grupos | TUT:118-120, 128-203; `capitulos.js:98-105` |
| 10 | B.5 «2.500 HC al crear la cuenta» | «al crear tu perfil (cuando eliges tu nombre de usuario)» | ECO:32; `eco1a_libro.sql:631`; F0 B1.1-c |
| 11 | B.5 videos | Se añaden los ocho puntitos, «Vuelven en {tiempo}», el aviso de salida a medias y que dentro de una mesa no hay videos | TES:524-526, 542-544; ECO:92, 110 |
| 12 | B.5 «Si en «Retar a las IAS» no te alcanza…» | Cuándo sale exactamente: cuando no alcanza para sentarse en ninguna mesa del reto | `retarCore.js:157-172`; `RetarIAS.jsx:135-140` |
| 13 | B.6 «Fila «Reto»… «Básico»: apuestas de 50 a 250 HC», etc. | **No son rangos.** Son cuatro apuestas por reto: Básico 50·100·150·250 · Avanzado 100·200·300·500 · Pro 200·400·600·1.000 | `niveles.js:22, 29, 36` |
| 14 | B.6 (solo la fila «Reto») | «Retar a las IAS» tiene **cuatro** filas: «Reto», «Jugadores», «Apuesta HC por mano» y «¿Con cuánto entras?» (Mínimo 10× · Medio 20× · Techo 50× · «Otra…») | TES:283-295; `ajileiConfig.js:34` |
| 15 | B.6 «Básico es el nivel para aprender» | Texto real: «Elige el nivel. Básico para empezar.» | TUT `tut.cap7.p1` |
| 16 | B.7 «Entrada: ×15 o ×50» | En pantalla **solo se ve el monto** («1.500 HC» / «5.000 HC» con apuesta 100). Se explica: 15 o 50 veces la apuesta; la primera sale elegida; la de 50× se apaga sin saldo | TES:143-144 y su comentario; `salas.js:55-62`; `ArmarMesa.jsx:113-121, 268-281`; APU:209 |
| 17 | B.7 «Ritmo» | Qué acelera Rápido y qué no | MOT §6:437-443; `reloj.js:35-57` |
| 18 | B.7 (sin botón final) | «Crear mesa privada» / «Abrir mesa» / «Unirme a esa mesa», y el aviso «¡Qué suerte!…» | TES:154-160 |
| 19 | B.8 «La casita… sin cancelar la mesa» | Se confirma. Se añaden los textos exactos del anfitrión que cancela, la mesa que se cierra por tiempo y el arranque | TES:203-230 |
| 20 | B.9 «Valores… todas las demás, 10» | Tabla carta por carta y el texto del tutorial «también el 2, el 3, el 4 y el 5» | `deck.js:9-14`; TUT:137-139 |
| 21 | B.9 «En la mesa de 5 existe el 52 con el 7 de Oros» | El 52 exacto: As y tres de diez de un palo (41) + 7 de Oros a 11, **solo con 5 vivos al barajar** | `handEvaluator.js:47-58`; TUT:162; RKD:133 |
| 22 | B.9 «En un empate gana la Mano.» | «Si empatan, gana la Mano; si la Mano no empató, el que está más cerca de ella.» El pozo nunca se divide | TUT:164; `gameEngine.js:228-234` |
| 23 | B.9 «AJILEI… gana en seco» | Se deja como cita del tutorial, con duda: en mesas con comodín un 51 sin AJILEI puede empatarlo (→ duda 1) | TUT:129; `gameEngine.js:225-235`; RKD:134 |
| 24 | B.9 «P = Pie… tiene el mazo y baraja» | Se confirma. «M» habla primero, o el siguiente que pueda si la Mano está retirada o en all-in | `gameEngine.js:178-190`; `GameTable.jsx:2047` |
| 25 | B.6 «El comodín solo juega en las de 4 y 5» | Se cuenta a los **vivos al barajar**, no a los que empezaron la mesa | `Reglas_Mano_Congeladas_v1.0.md:34-48`; RKD:133 |
| 26 | B.10 «Si se acaba, entre personas: pasas o te retiras» | Se añade: en el descarte no descartas; cualquier jugada tuya pone la cuenta a cero; el 3.º vencimiento seguido es un abandono | `arbitro/partida.js:582-599, 808`; APU:567, 578 |
| 27 | B.10 «Al 3.º sales de la mesa y cobras tu pila» | Se precisa: pierdes lo que ya pusiste en el pozo y cobras al cerrarse la mano | APU:571-574 |
| 28 | B.11 «Entre personas puede aparecer también «Recargar»» | Es una moneda **sin texto visible**; «Recargar» es su nombre. Se activa con la pila por debajo de la entrada | TES:464; `RecargaPvP.jsx:137-212` |
| 29 | B.11 orden del ⋮ | Orden real: Sonido · Reacciones · Partida rápida · Cómo se juega · Mano actual (+ «Recargar» entre personas). En la guiada no está «Cómo se juega» | `menuEntradas.js:83-104` |
| 30 | B.11 «Mano actual… se paga por mano» | Se paga la primera consulta de cada mano y las demás de esa mano son gratis. Textos de la confirmación. Nunca sale de la pila | `consultasCore.js:33-38`; TES:391-410; Menú v1.6 §4 |
| 31 | B.12 «Abre en Tapetes…» | Se añade que la fila «Tapetes» del ⚙ también abre Tapetes | `App.jsx:1004` |
| 32 | B.12 reversos | El Tricolor también lleva «Edición Especial». El reverso solo se cambia en la Tienda: no tiene fila en el ⚙ | TIE:132; `HojaContenido.jsx:176-296` |
| 33 | B.12 tonos | Si compras sin elegir tono, sale en «Medio» | TIEd §13.3:329 |
| 34 | B.13 «Los rankings no se compran» | Solo «Los grandes maestros» lo dice («Se gana jugando. No se compra.»). Las fortunas no lo dicen | TES:575; RKD:68 |
| 35 | B.13 «Esta semana» = «lo que ganaste esa semana, sin contar el bono» | Se precisa: el saldo a favor de cada mesa cerrada esa semana, más constancia, videos y guiada; sin el bono; una mesa perdida no resta | `tie1b_tienda.sql:726-763`; RKD:214-216 |
| 36 | B.13 «sentados + 3» | Tabla 2→5, 3→6, 4→7, 5→8, con «sentados al barajar esa mano» y los puntos fijos al repartir | RKD:98-114; `rnk1a_libro_puntos.sql:136-140` |
| 37 | B.13 «Fortunas «De siempre» = tu saldo» | La pila de una mesa abierta no cuenta | RKD:201 |
| 38 | B.14 «Venezuela incluye sus 24 estados» | Se quita la cifra: el código tiene 23 estados más el Distrito Capital. Queda «puedes elegir tu estado» | `estados.js:13-36` |
| 39 | B.14 nombre de usuario | El editor se llama «Cambiar nombre»; se ponen sus textos exactos | `Bautizo.jsx:183`; TES:667, 682-687 |
| 40 | B.15 «Tapetes… Dentro de una mesa no está disponible» | En la Sala de espera no está disponible («Disponible fuera de la mesa»). La mesa contra las IAS no tiene ⚙ | `HojaContenido.jsx:190-206`; TES:701 |
| 41 | B.15 «Acerca de: la versión» | Más «by HEPTACREATION» y los créditos | `HojaContenido.jsx:252-283` |
| 42 | B.15 «Eliminar cuenta» | Textos completos de la ventana | TES:73-84 |
| 43 | B.16 «Cuando está activa» | «cuando está encendida», con duda: nace apagada (→ duda 10). Contra las IAS no hay Noche. Ejemplo de puntos | `noc1_noche.sql:53`; Noche v1.0:17, 119 |
| 44 | Cabecera, «Para Victor: confirma estos cuatro puntos» | Se responden en §4 y se quita el bloque del corpus | — |

**Organización.** La Parte B pasa de 17 a 22 secciones. Se separan «Las cartas y cómo va una mano», «Cómo se gana», «Las apuestas», «Las letras y quién es Mano», «La partida entre personas» y «Tu saldo y los avisos». Así cada pregunta del banco tiene una sección donde aterrizar.

---

## 3 · Añadidos

| Añadido (sección v1.1) | Por qué |
|---|---|
| Nota de vocabulario al inicio de la Parte B | Regla 1 de Victor: Mia usa las palabras del juego y no sus sinónimos (vocabulario TUTd:36-48) |
| B.1: «saldo» frente a «pila» | Son dos conceptos que el jugador confunde y el juego los distingue (APU:207, 210) |
| B.6 completa: saldo nunca negativo, una partida abierta, avisos de saldo, «Demasiados intentos», tope diario contra las IAS | Los avisos son visibles y el jugador puede preguntarlos (ECO:25, 45-47, 55-71; TES:500-508) |
| B.7: tabla de valores, los cuatro palos, sin 8 ni 9, comodín completo con sus rótulos, el ante, las fases, el descarte 5/3 con su botón | Ficha §2.1 (valores de cada carta, descarte según mesa) |
| B.8: el 52 explicado, el techo sin AJILEI, «sin cinco cartas no hay AJILEI», el AJILEI no da HC extra, la revelación | Ficha §2.1 (el AJILEI, el 52, el techo) y el punto 4 del rector |
| B.9 entera: botones con rótulo exacto, multiplicadores, tres rondas, all-in defensivo, pozos, la escalera | Ficha §2.1 (apuestas). El borrador no tenía sección de apuestas |
| B.10: quién es Mano contra las IAS (tú en la primera) y entre personas (sorteo), rotación, pastilla | Ficha §2.1 (sorteo, Pie) |
| B.12: las 12 reacciones literales, el detalle de «Partida rápida», las fases del «?» y los capítulos que no se abren en la mesa | Bancos «Reglas y mesa» de §8.2 |
| B.13: las cuatro filas de Retar, la entrada 10×/20×/50×, el mínimo para sentarse (500 / 1.000 / 2.000), la recarga contra las IAS (voluntaria, automática y forzosa), «las IAS se nivelan contigo», salir | Ficha §2.1 (entrada y pila contra las IAS, recarga contra las IAS) |
| B.14: la tarjeta de Salas, la entrada PvP (qué es, cuándo se cobra, identidad de la mesa abierta), el aviso del invitado nuevo | Ficha §2.1 (entrada al armar una mesa) |
| B.15: textos de cancelación, cierre por tiempo y arranque; una sola partida a la vez | Banco «Sala de espera» |
| B.16 entera: sorteo, rótulos de asientos, recarga PvP (hasta la entrada, la moneda, la oferta con la pila en 0, sin saldo), abandono, pausa de anuncio y pausa Premium, fin de partida, partida inactiva, pantalla final con las tres frases | Ficha §2.1 (recarga entre personas, pantalla final, abandono, «Ausente», pausa de anuncio) |
| B.17: «Te faltan {n}», error de compra, tapete y reverso con que se empieza, el avatar inicial, «Mejorar a animado» | «¿Dónde veo lo que ya compré?» y «¿Cómo cambio mi avatar?» |
| B.18: «Tu posición» con su porcentaje, textos sin fila, mini-perfil, SumaMente | Banco «Rankings» |
| B.19: textos exactos del cambio de nombre y de correo, país sin ranking | Banco «Perfil» |
| B.20: orden de las filas de Configuración y textos de eliminar cuenta | Banco «Configuraciones» |

**Buscado y no encontrado, por eso no está en el corpus:**
- un tope de número de recargas contra las IAS (APU §5, `eco1c`);
- un pago extra en HC por el AJILEI (`supabase/migrations`);
- un número fijo de manos por partida PvP (APU, MOT, árbitro);
- la cifra del tope diario de la válvula (`supabase/` entero: nace nula);
- el estado de La Noche en producción (no está en el repo);
- que contra las IAS no haya pausa de anuncio (no hay fuente directa: la frase se quitó).

---

## 4 · Los cuatro puntos del rector

1. **«Entrada ×15 o ×50».** Sí: 15 o 50 veces la apuesta de la mesa (`salas.js:61`; `mot1_dinero.sql:46-53`). En pantalla solo se ve el monto. Con apuesta 100: «1.500 HC» y «5.000 HC». Explicado en B.14.
2. **«Sentados + 3».** Sí: una mesa de 4 da **7 puntos** por mano ganada. Tabla en B.18 (RKD:100-107; `rnk1a_libro_puntos.sql:136-140`).
3. **¿El 2, 3, 4 y 5 valen 10?** Sí. Lo dicen el motor (`deck.js:9-14`) y el tutorial («también el 2, el 3, el 4 y el 5», TUT:139).
4. **El 52.** Va explicado con la suma: As y tres de diez de un palo (41) + 7 de Oros a 11 = 52, solo con 5 vivos al barajar, y con el ejemplo del tutorial. Abre la duda 1.

---

## 5 · Dudas para Victor

Cada duda indica las fuentes en conflicto y la opción que recomienda Claude Code. En el corpus, «⚠ Duda n» marca la línea afectada.

1. **«El AJILEI gana en seco».**
   - Lo dicen TUT:129 («La jugada que gana en seco»), TUT:266 («La jugada más alta»), `resultadoCore.js:158-160` y TUTd:22.
   - El motor decide solo por puntos (`gameEngine.js:225-235`). Con 4 vivos, el As y tres de diez más el comodín suman 51 y no es AJILEI (RKD:134). Con 5, cuatro de diez y el comodín también suman 51. En los dos casos esa mano **empata a 51** con un AJILEI natural, y decide la cercanía a la Mano. El informe de la Fase 0 de MOT-1 ya lo anotó (`docs/reportes/AJILEI_MOT-1_Fase0_Informe_v1.0.md:270`, R-5).
   - **Recomiendo:** que el corpus diga «gana en seco» solo para las mesas de 2 y 3 y para el 52. Para 4 y 5, que diga que un 51 con comodín puede empatar y entonces gana la Mano o el más cercano. Si es un defecto de la regla, va a otra campaña.
2. **El techo sin AJILEI.**
   - APU:222: «Techo **41** para una mano que no es Ajilei».
   - El motor y TUTd:20, 315: cinco de diez del mismo palo suman 50 y no son AJILEI. Con comodín, 51 (RKD:134).
   - **Recomiendo:** el corpus da 50 (2–3 vivos) y 51 (4–5 vivos), como ya escribe B.8. El «41» de APU se anota para su próxima versión.
3. **«7 de Oro» o «7 de Oros».**
   - «7 de Oro» en TUT:146, 162 (capítulos 2 y 4, en pantalla).
   - «7 de Oros» en TES:301-302 (Retar), TES:558 (consejos del video) y el normativo de reglas.
   - **Recomiendo:** «7 de Oros» en el corpus (ya está así). Se anota corregir TUT en otra campaña.
4. **«Comodín de cualquier palo» o «se suma a tu mejor palo».**
   - TUT:146: «comodín de cualquier palo».
   - TES:559 y el motor (`handEvaluator.js:28`): se suma a tu mejor palo.
   - «De cualquier palo» hace pensar que en la mesa de 4 el As, tres de diez y el comodín forman AJILEI, y no lo forman.
   - **Recomiendo:** «se suma a tu mejor palo» (ya está así).
5. **«Pila» o «fichas».**
   - El vocabulario del tutorial prohíbe «fichas» (TUTd:47).
   - La app la usa en rótulos visibles: «Recargar fichas» (TES:440), «Salir con mis fichas» (TES:462), «Te quedaste sin fichas» (PVP:37), «Te faltan fichas para sentarte en una mesa.» (TES:331) y otros.
   - **Recomiendo:** Mia dice «pila» en sus frases y cita «fichas» solo dentro de un rótulo. Así lo hace el corpus.
6. **Saldo para sentarse en una mesa de personas.**
   - TES:216 (consejo de la sala): «Para sentarte necesitas 15 veces la apuesta de la mesa».
   - APU:519 y MOT:76: hace falta la entrada de esa mesa, que en la de 50× son 50 veces.
   - **Recomiendo:** el corpus dice «necesitas tener la entrada de esa mesa» (B.14), sin la cifra 15. El consejo de TES:216 se anota.
7. **Cuándo cobras la pila al dejar la mesa.**
   - PVP:25: «cobras tu pila al cerrar la mano».
   - APU:574 y MOT:571: sin mano en curso (también en la pausa de anuncio), en el acto.
   - **Recomiendo:** el corpus da la regla completa de APU junto al texto del diálogo (B.16).
8. **El «+» en la Sala de espera.**
   - TIEd §13.1:309 e INV-76: desde la Sala de espera no se abre la Tienda.
   - El código: la Sala va dentro del marco del video y el «+» llama a `abrirTienda('monedas')` sin guarda (`App.jsx:1031`; `BarraSuperior.jsx:208`). No lo comprobé ejecutando la app.
   - En la Partida PvP el «+» se pinta pero no hace nada (`App.jsx:1116-1131`).
   - **Recomiendo:** confirmarlo en la app. Mientras tanto, el corpus no menciona el «+» en la sala.
9. **«Omitir» del anuncio entre personas.**
   - TIEd:215: «Omitir» a los 5 s.
   - `AnuncioPvP.jsx:28-30` y `pvp.css:300`: el botón aparece en el acto.
   - **Recomiendo:** el corpus no da el plazo (ya está así). Se anota para quien toque el anuncio.
10. **La Noche nace apagada.**
    - `noc1_noche.sql:53` (`encendida = false`); Noche v1.0:92-96 prevé la primera Noche el 12-dic-2026; su estado en producción no está en el repo. Ya era D-6 de la Fase 0.
    - **Recomiendo:** mantener «cuando está encendida» hasta que Victor confirme que lo está. Después, actualizar el corpus (línea de cierre de campaña).
11. **El tope diario contra las IAS (válvula).**
    - Existe en el código, con textos visibles (TES:354, 485-487), pero está **apagado** y sin cifra (ECO:55; `eco1d…sql:254`).
    - **Recomiendo:** dejar la entrada condicional de B.6 («hoy no está encendido; si algún día ves…»), sin cifra. Si Victor prefiere que Mia no lo conozca hasta que se encienda, se quita.
12. **«AJILEI es gratis».**
    - El borrador lo afirmaba y no hay fuente en la app ni en los normativos.
    - **Recomiendo:** dejarlo fuera (así está). Si Victor quiere que Mia lo diga, que dé la frase exacta y su fuente.
13. **La escalera de la apuesta frente a A.2.1.**
    - A.2.1: «Nunca aconsejas una jugada… si apostar, pasar o retirarse».
    - El capítulo 10 «Consejos» de la app enseña la escalera, que es una tabla de qué hacer según lo que tienes (TUT:203-224), y consejos como «Un AJILEI se apuesta a lo grande. Siempre.».
    - **Recomiendo:** Mia puede contar qué enseña el capítulo 10 como contenido del tutorial, en general («el capítulo Consejos enseña…»), pero nunca aplicarlo a la mano del jugador. Lo decide el rector, porque roza la Parte A.
14. **Cifras provisionales.**
    - «Ausente» desde el 2.º vencimiento y salida al 3.º (`esperas.js:82-86`, «provisional · se cierra con los teléfonos»).
    - Partida inactiva a los 15 min (MOT §6:466).
    - Plazos de la oferta de recarga (`esperas.js:49-51, 80`).
    - **Recomiendo:** el corpus da el 2.º/3.º, que son los que el jugador ve en pantalla, y no da los minutos ni los segundos de la oferta. Si se sellan otras cifras, se actualiza.
15. **Qué cuenta el multiplicador.**
    - TUT:104: «son cuántas apuestas pones».
    - APU:295: «el incremento sobre la apuesta viva».
    - El motor: Apostar = k × apuesta; Subir = apuesta viva + k × apuesta (`pozos.js:92-97`), y el botón muestra el total «Subir a {n}».
    - **Recomiendo:** el texto de B.9, que da la frase del tutorial y la explica para Apostar y para Subir con el motor.
16. **«Pregúntale a Mia».**
    - En `main` dice «Pronto» y saca el toast (F0 B1.1-e; TUTd:210).
    - La lámina sin commit la convierte en la puerta de Mia (D-4).
    - **Recomiendo:** el corpus describe el estado con D-4, porque solo se envía con Mia viva. Si D-4 no se aprueba, se quita esa línea de B.4.
17. **La píldora de saldo.**
    - TUT `tut.cap9.p1`: «Tu saldo. Toca para ver tus monedas.»
    - La píldora no es un botón; solo lo es el «+» (`BarraSuperior.jsx:172-211`). Ya lo anotó la Fase 0.
    - **Recomiendo:** el corpus dice «tocar la cifra no hace nada» y manda al «+» (B.2). El texto del tutorial se anota para otra campaña.

---

## 6 · Glosario de términos fijos

Mia usa la columna «Término» y nunca la de «No usar». Lo marcado con * sale del vocabulario sellado del tutorial (TUTd:36-48); lo demás, de los rótulos de la app.

| Término del juego | No usar | Fuente |
|---|---|---|
| HC · Heptacoins | créditos*, dinero*, monedas virtuales, «fichas» para el saldo | TUT:132; TES:91; TUTd:47 |
| tu saldo | billetera, cartera, banco | TES:91; APU:212 |
| tu pila | fichas* (salvo al citar un rótulo, duda 5), stack, montón | APU:207; TUTd:47 |
| la entrada | cuota, buy-in, depósito, garantía | TES:143; TUT `tut.cap7.p3` |
| la apuesta de la mesa · «Apuesta HC por mano» | ciega, mínima, «entrada» (en las mesas contra las IAS la entrada es otra cosa) | TES:136, 285; APU:204 |
| el ante | ciega, cuota de la mano | APU:205 |
| el pozo | el bote*, la pila del centro | TUTd:43; TES:722 |
| apostar · pasar · igualar · subir · retirarse · all-in | bet, check*, call*, raise*, fold*, «abandonar la mano», «ver» | TUTd:42; TES:707-711 |
| descartar · reponer · «Descartar {n}» | cambiar cartas* (solo citando «cambia el resto» del tutorial) | TUTd:44; TES:714 |
| la Mano (quien habla primero) · «Mano» | el que empieza, «turno inicial», mano derecha | TUTd:41; `GameTable.jsx:2764` |
| mano (la ronda de juego) | ronda*, turno de reparto*, «partida» para una sola mano | TUTd:41 |
| el Pie | el que reparte, el dealer | APU:527 |
| el Turno | — | `GameTable.jsx:2764-2774` |
| tus cartas · el palo · la suma · los puntos · el mejor palo | la mano (para las cartas)*, la combinación* | TUTd:38 |
| las figuras: Sota, Caballo y Rey | jota, reina, rey de póquer | `deck.js:6`; TUTd:39 |
| oros · copas · espadas · bastos | diamantes, corazones, picas, tréboles | TUT:130 |
| AJILEI (la jugada de 51 o 52) | la escalera*, el bingo*, «flor» | TUTd:45; TUT:160 |
| el comodín · el 7 de Oros | el joker, «7 de Oro» (duda 3), la carta loca | TES:301; HR:36 |
| las IAS | bots*, la máquina, la computadora, la CPU | TUTd:46; TES:34 |
| otras personas · jugadores | oponentes*, usuarios*, rivales humanos | TUTd:46; TES:35 |
| «Jugar contra las IAS» · «Retar a las IAS» | «modo solitario», «modo IA» | TES:34, 282 |
| «Reto»: «Básico», «Avanzado», «Pro» | dificultad fácil/media/difícil, «principiante» | TES:283; `niveles.js` |
| «Jugar contra jugadores» · «Armar una mesa» · «Sala de espera» | lobby de partida, crear sala, crear partida | TES:35, 108, 130 |
| mesa «Privada» · mesa «Abierta» | mesa cerrada, mesa pública | TES:145-148 |
| «Código de invitación» | contraseña, PIN, enlace de sala | TES:193 |
| anfitrión | host, creador, dueño | TES:189-200 |
| «Ritmo»: «Normal» / «Rápido» | velocidad, turbo | TES:140-142 |
| «Partida rápida» (solo contra las IAS) | modo rápido, turbo | TES:389 |
| «Mano actual» | ver mi mano, ayuda de mano | TES:391 |
| «Reacciones» | mensajes, chat, emojis | `UtilitiesMenu.jsx` |
| «Cómo se juega» (libro y «?» del ⋮) | ayuda, manual («tutorial» solo como lo dice TUT `tut.cap9.p5`) | TES:41; TUT:34 |
| «Partida guiada» | demo, práctica, partida de prueba | TUT:35 |
| «Aprender por tema» · capítulo | lecciones, cursos | TUT:89; TUT:121 |
| constancia (las tres monedas «n/3») | racha diaria, login diario, «círculos» | TES:508-509 |
| bono de bienvenida | regalo de registro | TES:159 |
| «Recargar» | reponer fichas, comprar fichas, rebuy | TES:440, 464 |
| abandonar la mesa · «¿Dejar la mesa?» | rendirse, desconectarse | PVP:8, 24-26 |
| «Ausente» | AFK, inactivo | PVP:11 |
| sorteo de la Mano | sorteo del dealer, «a ver quién empieza» | APU:211 |
| «Configuración» (el ⚙) | ajustes, configuraciones, opciones | TES:47 |
| «Perfil» · «Nombre de usuario» · «De dónde eres» | cuenta, nick, alias, país (como nombre de la fila) | TES:631-634 |
| «Tienda» · estantes «Monedas», «Premium», «Avatares», «Tapetes», «Reversos» | mercado, catálogo, «fondos de mesa», «dorsos» | TES:40, 695; TIE:17-20 |
| vitrina | ficha del producto, detalle | TIEd §13 |
| tapete | mesa, fondo, tablero | TES:695 |
| reverso | dorso, parte de atrás | TIE:18 |
| packs (estante «Monedas») | paquetes de gemas, recargas de saldo | TIE:17; `packs.js` |
| «Premium» | VIP, suscripción plus | TIE:20 |
| «Rankings» · «Los grandes maestros» · «Las grandes fortunas» | clasificación, leaderboard, «grandes maestros» sin «Los» | TES:39, 573-574 |
| «De siempre» · «Esta semana» | histórico, semanal | RNK:12-13 |
| «Tu posición» · mini-perfil | mi puesto, tarjeta de jugador | TES:581 |
| La Noche · «Noche ×2» | «La Noche de AJILEI», evento, happy hour | NOC:11-23 |
| videos («GRATIS») | anuncios con premio, publicidad | TIE:142; TES:521 |
| pausa de anuncio · «Publicidad» | descanso, intermedio | PVP:60 |

---

## 7 · Fuera de alcance (anotado, no tocado)

1. **Normativos que van por detrás de la app** (ya en F0 B4/D-7). Esta tanda confirmó estos y añadió otros:
   - MOT l.459 dice 45 s de pausa; la app usa 30 s.
   - Modos v1.1 §6.1 da para «Mano actual» 20/30/50/70; la app cobra 100/200/300/500.
   - Configuración v1.5 y Menú v1.7: el ⋮ sin «Cómo se juega».
   - ECO-1 v1.3 §11 G3: la hoja «Conseguir monedas».
   - Rankings v1.4 §5: el tipo `pack`.
   - APU l.507: el botón de Retar con cifras.
   - APU l.691 y §10: nota de 6/5 y 45 s.
   - APU l.539: retención «en la mesa de 2»; el árbitro la aplica en cualquier mesa.
   - APU l.224: «BET_2 (a las 5)»; la crónica dice «A las 3».
   - MOT l.429: «por oleadas» en el sorteo.
   - MOT l.381: cita `esperas.js:67`; hoy está en `:80`.
2. **Posible defecto en la celebración PvP con recargas** (lector 1, leyendo el código; no ejecutado). La cifra «Heptacoins» de la celebración usa `fichasNetas(human.chips, human.entrada)` sin restar las recargas (`GameTable.jsx:2633`; `vistaAMesa.js:88`). El tono, en cambio, sí las resta (`vozHumanos.js:145`). Con recargas, la cifra podría salir mayor que el resultado real. El corpus no da la cifra de la celebración; da la regla de APU §8.1.
3. **Plantilla de desempate entre personas.** El código dice «por estar más cerca de la Mano» (`resultadoCore.js:144`); MSG §3 no tiene esa variante.
4. **Texto del motor.** `gameEngine.js:252-253` emite «Ganas por ser el mano» sin mirar quién ganó; no llega a la pantalla (MSG:193-204).
5. **«Mejor valor · el doble por dólar»** sigue en TIE:110 sin usarse (TIEd §4:95).
6. **Cuenta de AJILEI posibles por reparto** (cálculo del lector 2, sin fuente): MSG:93-96 dice «hasta cinco»; con 4 Ases saldrían como mucho 4. No afecta al corpus.
7. **Tutorial: `tut.cap9.p1` y «7 de Oro»** (dudas 3 y 17): se corregirían en una campaña del tutorial.
8. **`lob-nav` con aria «Configuración»** (F0): sin cambios.

---

## 8 · Tamaño, tiempos, pruebas y aforo

**Tamaño del corpus v1.1** (`docs/AJILEI_ASI-1_Corpus_v1.1.md`):

| Medida | Con fuentes | Sin las líneas `Fuentes:` |
|---|---|---|
| Palabras | 8.092 (Parte A 511 · Parte B 7.372 · cabecera) | 7.720 |
| Bytes | 48.590 | 43.775 |
| Tokens (estimación, ~3,6–3,8 caracteres por token en español) | ≈ 13.000 | ≈ 11.500 |

- Muy por debajo del tope duro de 100.000 tokens.
- Al precio de caché del normativo §7.3, el corpus añade del orden de USD 0,0001 por mensaje.
- La tanda de código debe medirlo con `count_tokens` antes de fijar el presupuesto.

**Tiempos reales:**

| Tramo | Hora |
|---|---|
| Inicio | 18:27 |
| Lectores en paralelo | 18:28–18:35 (de 5 a 6,5 min cada uno) |
| Contraste del ejecutor y escritura del corpus | 18:35–18:41 |
| Informe y repaso de marcas | 18:41–18:43 |
| **Total** | **≈ 16 min de 75** |

**Pruebas:** no aplica (sin código). Comprobaciones:
- un diff de la Parte A contra el borrador: idéntica;
- la cuenta de marcas «⚠ Duda»;
- `git status --short` al cierre: solo los dos archivos nuevos de esta tanda, más lo que ya estaba de la lámina.

**Aforo:** el plan no cortó la sesión antes del STOP-K.

**Estado del árbol.** Esta tanda solo añade:
```
?? docs/AJILEI_ASI-1_Corpus_v1.1.md
?? docs/reportes/AJILEI_ASI-1_Corpus_Informe_v1.0.md
```
Lo demás sin commit (`src/App.jsx`, `src/lib/trozos.js`, `src/screens/ComoSeJuega.jsx`, dos CSS, los `src/**/mia*` y `laminas/asi1/`) es de la lámina ASI-1 y no se tocó.

**Paro aquí (STOP-K).**
