# AJILEI · Tienda virtual y economía de Heptacoins — v1.9

**Estado:** SELLADO por Victor. v1.0 el 2026-10-02; v1.1 el 2026-10-10; v1.2 el 2026-10-31 (TIE-1 1a); v1.3 el 2026-11-03 (VIS-1); v1.4 el 2026-11-05 (MES-PvP); v1.5 el 2026-11-14 (MES-PvP 8); v1.6 el 2026-12-04 (TIE-1b); v1.7 el 2026-12-05 (TIE-2, el escaparate sellado en sus láminas; el código, con el visto bueno de Victor en el STOP-A el 2026-12-05: pruebas A y B al 100 %); v1.8 el 2026-12-10 (POST-1, arreglos cortos); v1.9 el 2026-12-12 (ANU-1, la pausa contra las IAS; probada por Victor en la PC y en el S25).
**Alcance:** catálogo de productos, precios, formas de pago, vías gratuitas de obtener Heptacoins (HC) y reglas de calibración de la economía.
**Lo consumen:** tienda virtual, pasarela de pago (PAS-1), ECO-1 (saldo persistente), MES-PvP, rankings, perfil y sala de espera.
**Sustituye:** a la v1.8, que queda como historia. **La v1.9** (ANU-1) no cambia ningún precio ni producto: contra las IAS también hay pausa de anuncio, cada 7 manos, y el Premium no la tiene (§5 y §10.2, nueva). La v1.8 (POST-1) tampoco cambió ninguno: el «+» de la píldora avisa «Disponible fuera de la mesa» en la sala de espera y en la partida PvP con el asiento vivo (§13.1), y el «Omitir» del anuncio simulado aparece de verdad a los 5 s (§10.1). Historial en §12. La v1.7 recogió **el escaparate** que construyó TIE-2 (§15): la barra 3 + 2 y los cinco estantes con su estrella y su cuadrícula. **Es solo estética:** ningún precio, producto, regla del servidor ni forma de pago cambia, y la tienda se comporta igual (§15.6). §13.2, §14.1, §14.2 y §14.4 describen las filas de antes y quedan como historia de lo construido; lo que se ve hoy es §15.
**Fuentes cruzadas:**
- El diseño de los tapetes sigue en `AJILEI_Tapetes_v1.2.md` (los tonos, en la §13 de este) y el reverso oficial en `AJILEI_Identidad_A_v1.1.md` §6.
- Las reglas del dinero en el servidor viven en `AJILEI_ECO-1_Reglas_v1.2.md`. El proveedor de cobro, la cripto y los impuestos, en `AJILEI_Pasarelas_v1.0.md`. Lo que el árbitro publica de cada silla (reverso, tono y Premium), en el Contrato de MOT-1 v1.8.
- Si este documento y las Reglas o Pasarelas dicen distinto sobre cómo funciona algo en el servidor o en el cobro, mandan ellos; sobre precios y productos, manda este.
**Lo edita:** solo el rector. Cualquier cambio de cifra abre una versión nueva con su entrada en §12.

---

## §1 · Principios de la economía

1. **Ancla:** 1 dólar ≈ 2.500 HC (tasa del pack más pequeño). Todo precio en HC se puede leer en dólares con esa equivalencia.
2. **Ningún regalo gratis supera al pack más barato.** Hoy: ningún premio gratuito individual pasa de 5.000 HC.
3. **El bono mensual de Premium vale menos que el pack de su mismo precio.**
4. **La ventaja crece con el tamaño del pack.** Cada pack da más HC por dólar que el anterior.
5. **Nada se compra para ganar.** Las cartas, las reglas, las IAS y el ranking de puntos son iguales para todos. Lo que se vende es tiempo (packs), comodidad y estatus (Premium) y cosmética (avatares, tapetes, reversos).
6. **Los cosméticos se pagan solo con HC.** El dinero real compra HC y Premium, nunca un cosmético directamente. Así la economía habla un solo idioma.
7. **El bono de bienvenida es para jugar.** Ningún cosmético de pago se puede comprar solo con el bono.
8. **Precio único por categoría y nivel.** Ningún personaje, color ni variante cuesta distinto por lo que representa.
9. **El servidor lleva todas las cuentas del dinero.** Bono, constancia, videos, entradas, recargas, salidas y compras los cuenta y los paga el servidor, con un libro de movimientos que no se puede borrar. El teléfono nunca decide cuánto dinero tiene nadie (ECO-1). **(v1.6)** Tampoco decide qué tiene ni quién es Premium (§14.5).

## §2 · Bono de bienvenida y alcance del jugador nuevo

- **2.500 HC, único por persona.** Es la única cifra de este documento que no está sujeta a revisión.
- **Una vez por correo real.** Las variantes de Gmail (con «+» o con puntos, y `googlemail.com`) cuentan como el mismo correo. El servidor guarda solo una huella del correo; esa huella no caduca y sobrevive al borrado de la cuenta, para que borrar y volver a registrarse no dé otro bono. La política de privacidad debe mencionarlo (pasarela de pago).
- **Cuentas múltiples:** no hay más medida que la regla del correo. Victor lo cerró así (2026-10-06): el riesgo es bajo y la fricción no compensa.
- **Alcance sellado:** Básico cómodo y una probada de Avanzado y Pro en la entrada mínima, como funciona hoy. Con 2.500 HC el jugador nuevo puede entrar a las cuatro mesas de Básico, a Avanzado en las mesas de 100 y 200 y a Pro en la mesa de 200, siempre dentro del piso de entrada (10× la apuesta). La pantalla «Retar a las IAS» solo pone en gris lo que el saldo no cubre; no hay bloqueo por nivel.
- En PvP, el bono alcanza para las mesas de 50 (corta 750 · llena 2.500) y de 100 en entrada corta (1.500).

## §3 · Vías gratuitas de obtener HC

| Vía | Cantidad | Límite | Notas |
|---|---|---|---|
| Bono de bienvenida | 2.500 HC | Una vez por correo real | §2 |
| Video recompensado | 500 HC por video | **8 videos al día** (4.000 HC) | Disponible también para Premium |
| Bono de constancia | 500 HC | Cada 3 días seguidos de ingreso | Igual para todos, Premium o no |
| Jugar y ganar contra las IAS o en PvP | Variable | Sin techo, salvo la válvula (§3.3) | La vía principal del jugador hábil |

**El día es el de Chicago para todos** (`America/Chicago`), con su cambio de horario. Lo usan el tope de videos, la constancia y la válvula. Lo decide siempre el reloj del servidor, nunca el del teléfono. *(Cambia la v1.0, que hablaba de la zona horaria de cada jugador.)*

### §3.1 · Bono de constancia (construido en ECO-1 1d)

- **Ingreso** = abrir la app con su cuenta. Cuenta una vez por día; no hace falta jugar.
- **La racha:** el primer ingreso es el día 1 y el día siguiente suma uno. **Si el jugador falta un día, la racha vuelve a 1** (el día en que vuelve cuenta como el primero).
- **El cobro:** 500 HC cuando la racha llega a 3, 6, 9…; la cuenta sigue después de cobrar. Un solo cobro por jugador y día, aunque abra en dos aparatos a la vez.
- **El contador:** una ficha fija en la barra del lobby, entre la píldora del saldo y el engranaje: tres monedas pequeñas y «n/3». La moneda del día se posa con un salto corto.
- **El cobro se anuncia con el aviso de saldo** (la cápsula dorada junto a la píldora, la cifra que sube y el sonido suave de fichas): «+500 HC por tu constancia.». Ese aviso es el lenguaje propio del dinero que llega fuera de la mesa y solo sale el día del cobro.
- Máximo teórico: unos 10 bonos al mes (≈ 5.000 HC), alrededor del 4 % de lo que pueden dar los videos.

### §3.2 · Video recompensado

- **Hasta que llegue la publicidad real, el video es simulado** (ECO-1 1f y 1g): dura unos 40 s, se rellena con contenido propio y lleva una marca discreta de «video de prueba». Así los testers ya pueden ganar HC por esta vía.
- **Tres finales, como un anuncio real:**
  - *no hay video disponible:* no cobra;
  - *cerrado antes de tiempo:* **no cobra y no cuenta como uno de los 8**;
  - *completado:* cobra 500 HC.
- **El servidor paga contra un boleto** que emite al empezar, cobrable una sola vez y solo si pasaron los segundos mínimos (unos 35). Un doble toque o un reintento de red nunca pagan dos veces.
- **Tiene su propia celebración;** no usa el aviso de saldo.
- **El día que llegue el anuncio real,** solo se cambia la pieza que muestra el video; el boleto, el tope y la celebración se quedan.
- Se pide desde el estante Monedas de la tienda (§13.2). **(v1.7)** Desde la tarjeta «GRATIS», arriba del estante (§15.3).

### §3.3 · La válvula (decidida en ECO-1)

- **Es un tope diario de ganancia neta contra las IAS.** Se descartó el rake: en la simulación apenas frenaba la acuñación.
- **Está construida y APAGADA.** Victor la enciende, ajusta o apaga solo desde el SQL Editor. Se decide con los datos de los testers.
- **Encendida y alcanzada:** la mesa en curso se juega y se paga completa, pero ya no se puede recargar en ella ni abrir otra mesa contra las IAS hasta el día siguiente. PvP y los videos siguen abiertos.

**Red de seguridad:** un solo video (500 HC) alcanza para volver a la mesa más barata (Básico, mesa 50, entrada mínima). Ningún jugador queda fuera del juego para siempre.

**Lo que cuesta cada meta en videos** (referencia para la vitrina y el tutorial; **v1.6:** los avatares, con los precios del 2026-12-04):

| Meta | HC | Videos | Días con el tope de 8 |
|---|---|---|---|
| Volver a la mesa tras quebrar | 500 | 1 | — |
| Retar a la familia (PvP, mesa 100, corta) | 1.500 | 3 | — |
| Avatar estático | 12.000 | 24 | 3 |
| Avatar animado | 30.000 | 60 | ~8 |
| Tapete Tricolor | 50.000 | 100 | ~13 |

## §4 · Packs de monedas

| Pack | Precio | HC | HC por dólar | Ventaja sobre el más pequeño |
|---|---|---|---|---|
| `p5k` | $1,99 | 5.000 | 2.513 | — |
| `p12k` | $3,99 | 12.000 | 3.008 | +20 % |
| `p20k` | $5,99 | 20.000 | 3.339 | +33 % |
| `p50k` | $9,99 | 50.000 | 5.005 | +99 % |

- **(v1.6) En pantalla, el pack se llama por su cifra:** «5.000 HC», «12.000 HC»… (rótulo (b) de la lámina 1b-iiiL). Los nombres Starter, Popular, Pro y Grande quedan solo como historia de este documento. Las cifras viven en `src/config/packs.js`, fijadas por su prueba.
- El de $9,99 es el **«Mejor valor»** y el único que lo dice. **(v1.7)** Es la estrella del estante Monedas, con la cinta «Mejor valor» (§15.3); hasta la v1.6, la fila con la etiqueta «Mejor valor · el doble por dólar», en oro.
- El de $5,99 funciona como ancla del de $9,99. Se espera que se venda poco; si los datos reales lo piden, subirlo a ~25.000 HC (decisión pendiente de datos, no de diseño).
- Se descartó el pack de $0,99: la comisión fija se comía más de la mitad del precio.
- **(v1.6) El cobro lo hace Stripe** (`AJILEI_Pasarelas_v1.0.md`): tarjeta, billeteras y USDC. **El precio de la tienda es neto:** el impuesto del país del comprador se suma en el pago (Pasarelas D-9), y por eso el estante lleva el pie «Los precios no incluyen impuestos; se calculan en el pago según tu país». La columna «Neto con Paddle» de la v1.5 queda como historia.
- **Hasta PAS-1 no se vende ningún pack:** los cuatro están en su estante con su precio en dólares y «Pronto» (§15.3; hasta la v1.6, el botón «Pronto» de su fila, §14.4). En el servidor, el tipo de movimiento `pack` ya existe y lo escribirá solo PAS-1, con la clave `stripe:<session_id>`; ninguna RPC del cliente lo escribe. Las HC compradas suman en «Las grandes fortunas», también en «Esta semana» (Rankings v1.4).

## §5 · Premium

| Plan | Precio | Precio por mes | Bono mensual | Total del plan | Renovación |
|---|---|---|---|---|---|
| 1 mes | $2,99 | $2,99 | 2.000 HC | 2.000 HC | Automática |
| 6 meses | $11,99 | $2,00 | 2.500 HC | 15.000 HC | Prepagado |
| 1 año | $19,99 | $1,67 | 5.000 HC | 60.000 HC | Prepagado |

- **(v1.6) Se paga con Stripe**, con tarjeta, billeteras o USDC, **en los tres planes** (Pasarelas D-5 y D-10: cae la regla de agosto, «cripto solo en los prepagados»). Las cifras viven en `src/config/premiumPlanes.js`, fijadas por su prueba; el precio al mes se calcula, no se escribe.
- **(v1.6) Hasta PAS-1 no se vende:** los tres planes están en su estante con su precio en dólares y «Pronto» (§15.3; hasta la v1.6, §14.4).

**Beneficios** (en el estante, en este orden y con estos textos: «Sin anuncios» · «Bono mensual en HC» · «Corona junto a tu nombre» · «Pausa propia en la mesa de personas»):
1. **Sin anuncios:** ni banner ni intersticiales. El video recompensado sigue disponible para ganar HC.
2. **Bono mensual** según el plan, abonado mes a mes (nunca de golpe), también en los planes prepagados.
3. **Corona de tres picos** en `#e8b84b` plano, junto al nombre del jugador en Rankings (las filas y la banda propia), el mini-perfil, el perfil, la sala de espera y la mesa entre personas. **(v1.6) No en la barra del lobby** (lámina 1b-iiiL). Cómo se pinta en cada sitio, en §14.3.
   - La corona queda reservada para Premium: no se usa para el primer lugar del ranking ni para ningún otro significado.
   - Aparece desde el primer día de la prueba y se retira al cancelar.
4. **Pausa propia en la mesa de personas:** mientras los demás jugadores ven su intersticial (§10.1), el Premium ve la tarjeta de la pausa Premium con la cuenta del reloj real (§14.3). **(v1.9)** Contra las IAS, el Premium tampoco tiene pausa: la partida sigue sin interrupción (§10.2).

**Prueba gratis:** 3 días automáticos, sin tarjeta. Quita los anuncios y muestra la corona, pero **no da HC**. Las monedas llegan con el primer pago. **(v1.6)** En el estante, como texto: «Prueba gratis 3 días, sin tarjeta. Las monedas llegan con el primer pago.» El mecanismo es de PAS-1.

**Descartados:** el marco dorado en el avatar (chocaba con el anillo de llegada de la sala de espera) y el cosmético exclusivo que se pierde al cancelar.

## §6 · Avatares

| Producto | Precio | Pago |
|---|---|---|
| Avatar gratis (`inicial`) | La letra del usuario; en la barra del lobby y la hoja ⚙, el icono de persona | — |
| Avatar estático | **12.000 HC** | Solo HC |
| Avatar animado (incluye el estático) | **30.000 HC** | Solo HC |
| Mejora de estático a animado | **18.000 HC** (la diferencia) | Solo HC |

**(v1.6) Precios del 2026-12-04** (decisión de Victor, sellada por el rector en la 1b-ii). Las razones: el estático no puede valer menos que el tapete más barato (10.000), y 12.000 es justo el pack de $3,99. La mejora es siempre la diferencia: no es un literal en ningún sitio. Hasta la v1.5: 7.500 / 20.000 / 12.500.

**Modelo de compra:**
- **Se compra el personaje, no el tono.** Los cuatro tonos de piel (`t1`…`t4`) van incluidos en los dos niveles y se cambian gratis en cualquier momento; una sola piel por personaje, que mueve el estático y el animado a la vez. La vitrina muestra **12 personajes**: Carmen, Jennifer, Marisela, Gabriela, Elena, María, Omar, Claudio, Sergio, Adrián, Alejandro y Wilmer (`f01`…`m06`).
- **Precio único** para los 12 personajes y para los 6 animados de muestra.
- **El animado incluye el estático,** y quien ya tiene el estático paga solo la diferencia. Comprar el animado sin el estático cobra el entero y deja los dos.
- **Animados bajo pedido:** la compra entrega el estático al instante, y el animado queda «en producción» con plazo publicado de **72 h** y aviso al entregar. **(v1.6) Un animado comprado se produce en los cuatro tonos.** «Pendiente» no se guarda: es un animado comprado cuya pieza `(personaje, tono)` no está aún en `avatares_hechos`, y mientras tanto se pinta el estático. Victor marca cada pieza como hecha (consulta TIE · 01). Cada animado se produce una sola vez y queda catalogado para todos. El techo de producción sigue siendo de 48 animados.
- **Si un animado falla al tercer intento de producción,** se reembolsa la diferencia entre animado y estático (hoy 18.000 HC).

## §7 · Tapetes (fieltros)

| Tapete | Precio | Pago |
|---|---|---|
| Verde clásico | Gratis | — |
| Negro grafito | 10.000 HC | Solo HC |
| Azul profundo | 15.000 HC | Solo HC |
| Vinotinto | 25.000 HC | Solo HC |
| Tricolor | 50.000 HC | Solo HC |

- Precios de agosto de 2026, ratificados contra el ancla de §1 (≈ $4 · $6 · $10 · $20).
- **El tapete es siempre personal.** Contra las IAS, cada jugador ve el suyo.
- **En PvP, cada jugador ve su propio tapete;** lo que ven los demás de él es su reverso (§8). No hay «tapete del anfitrión» para toda la mesa. *(Corrige la v1.0, que lo dejaba pendiente; decisión de Victor del 2026-10-06.)*
- **No se compran tapetes en mitad de una partida:** la entrada de tapetes salió del menú ⋮ de la mesa, y desde la mesa no hay puerta a la tienda (construido en TIE-1 1a, §13.1).
- **Los tapetes «comprados» antes de la tienda no cuentan.** La propiedad vive en el servidor desde TIE-1 1a; las marcas del teléfono se borran sin leerlas (§13.6).
- **Grafito, azul y vinotinto tienen tres tonos** (claro, medio y oscuro); el tono se elige al comprar y se cambia gratis después. El verde y el tricolor no tienen tonos (§13.3).

## §8 · Reversos de carta

| Reverso (id · nombre en pantalla) | Precio | Tonos | Pago |
|---|---|---|---|
| `oficial` · «Oficial» (vinotinto «Greca», `reverso_carta.svg`) | Gratis | — | — |
| `verde` · «Verde» | 3.000 HC | claro · medio · oscuro | Solo HC |
| `negro` · «Negro» | 5.000 HC | — | Solo HC |
| `azul` · «Azul» | 7.500 HC | claro · medio · oscuro | Solo HC |
| `tricolor` · «Tricolor» | 25.000 HC | — | Solo HC |

**Precio:** 50 % del tapete del mismo color. El verde no tiene tapete de referencia (el tapete verde es gratis), así que lleva precio propio, por encima del bono de bienvenida.

**(v1.6) Los colores, sellados en la lámina 1L** (`src/config/reversosColores.js`). Cada reverso de pago es el dibujo del oficial con tres variables, `--rev-campo`, `--rev-raya` y `--rev-halo` (el halo es el campo con la L de HSL × 1,32). Los tonos claro y oscuro son el medio con la L × 1,24 y × 0,80; el id del medio es `actual`.
- El verde es el **«verde-b»** (campo `#153922` en el medio), no «el de la mesa en su tono más oscuro»: esa receta no se distinguía del negro y se rechazó.
- El oficial no es una variante: sigue siendo la imagen de siempre, al byte.

**Visibilidad (social):**
- Cada mano lleva el reverso de su dueño, y lo ven todos los jugadores de la mesa en todas las pantallas.
- El mazo y el descarte llevan siempre el vinotinto oficial («la baraja de la casa»). Una carta toma el reverso de su dueño al entrar en su mano. **(v1.6)** La carta que vuela del mazo vuela en vinotinto y aterriza con el reverso del jugador.
- Contra las IAS, ellas usan el vinotinto oficial y el jugador ve su reverso en sus propias cartas boca abajo, **leído al empezar cada mano**. La mesa guiada del tutorial pinta el oficial.
- **(v1.6) Entre personas,** el reverso y el tono de cada silla los publica el árbitro, **congelados al arrancar la partida** (INV-93); lo que falte o falle va como oficial. Un id desconocido se pinta como oficial.
- No revela información: el reverso solo dice de quién es una carta, y eso ya lo dice el asiento.
- No contradice REV-1, que corrigió una diferencia involuntaria; lo que exige es que cada reverso se vea igual en todas las pantallas (INV-94: la vitrina y la mesa pintan el mismo reverso con las mismas variables).

**Condiciones de diseño (obligatorias):**
- Todos los reversos heredan el lienzo, la zona segura y el **marco octogonal dorado** del oficial. El marco es lo que separa la carta de un tapete del mismo color y lo que unifica una mesa con reversos distintos.
- Regla del oro único: fuera de la Heptacoin, solo `#e8b84b` plano o con opacidad.
- Tricolor «vestido», nunca la bandera literal; el amarillo no es un segundo dorado.

## §9 · Formas de pago por producto

**(v1.6)** El cobro con dinero real es de Stripe, según `AJILEI_Pasarelas_v1.0.md`. La cripto es USDC por el método «Crypto» de Stripe. No se aceptan USDT ni TRC-20. Paddle y Coinbase quedan fuera.

| Producto | HC | Stripe (tarjetas y billeteras) | Stripe (USDC) |
|---|---|---|---|
| Packs (los 4) | — | Sí | Sí |
| Premium 1 mes | — | Sí (renovación automática) | Sí |
| Premium 6 meses / 1 año | — | Sí (prepagado) | Sí (prepagado) |
| Avatares | Sí | No | No |
| Tapetes | Sí | No | No |
| Reversos | Sí | No | No |
| Entradas a torneos (después del lanzamiento) | Sí | No | No |

## §10 · Rankings

- **«Los grandes maestros» = ranking de puntos = mérito.** Los puntos dependen del nivel y del tamaño de la mesa, nunca del monto apostado. No se puede comprar.
- **«Las grandes fortunas» = ranking por saldo total en HC,** incluidas las compradas. Es una decisión consciente de Victor: refleja cómo funciona la riqueza. Reglas de presentación:
  - Se muestran solo los primeros puestos y la posición del propio jugador; nunca la cola de la lista.
  - En pantalla debe quedar clara su diferencia con el ranking de mérito.
- **Ningún ranking se desbloquea con video.** Se retira la decisión de junio de 2026 (un video daba acceso por 24 h).
- «Ocultar saldo» (menú de configuraciones) se debate a fondo antes de activarse, porque «Las grandes fortunas» muestra el saldo total. Va en la billetera, nunca en la pila de la mesa.
- **(v1.6)** Las filas de Rankings y el mini-perfil llevan la corona del Premium (§14.3). La banda «Tu posición» la ve todo el mundo, Premium o no (D-1 de la lámina 1b-iiiL).

### §10.1 · La publicidad en PvP (construida en MES-PvP)

- **Intersticial al terminar la mano cuando `mano % 15` es 7 o 0:** después de las manos 7, 15, 22, 30, 37, 45… (antes de las manos 8, 16, 23, 31…; saltos alternos de 8 y 7). Es una rutina propia, distinta de la de las IAS (§10.2). **v1.5** (Reglas de APU-1 v1.13 §8.6); hasta la v1.4, manos 5, 11, 16, 22…
- Mientras no haya red de anuncios, el anuncio es simulado, con «Omitir» a los 5 s. **(v1.8, POST-1)** Confirmado en el código: el botón aparece a los 5 s y su caja está reservada desde el principio (O1); hasta entonces se podía omitir desde el primer instante.
- Bajo cada asiento que lo ve aparece «En anuncio», con el área opaca.
- **Tope de 30 s** (v1.5; 45 s hasta la v1.4): luego la mano arranca.
- Quien vuelve antes ve una tarjeta centrada con velo: «{nombre} sigue en el anuncio» o «{n} jugadores siguen en el anuncio», la frase de gratitud y la pastilla **«Quitar publicidad», con la corona** (v1.6). **Sin cuenta atrás** (v1.5): la lámina L-M la aprobó así, y la pausa se cierra sola al vencer.
- **La frase de gratitud** es la de Victor: «La publicidad ayuda a mantener el juego, gracias por tu comprensión». La del rector queda como variante, y decide la lámina: «La publicidad mantiene AJILEI gratis para todos. Gracias por tu comprensión.»
- **«Quitar publicidad»** abre en el sitio «Premium · Pronto», sin salir de la mesa. **(v1.6) La navegación está decidida:** desde la mesa sigue sin haber puerta a la tienda ni entrada en el ⋮ (§7, INV-76; D-3 de la lámina 1b-iiiL).
- **(v1.6) El Premium no ve el intersticial:** la silla que el árbitro publica como Premium (`sinAnuncio = premium`, congelado al arrancar) ve la tarjeta de la pausa Premium (§14.3).
- La pausa la manda el servidor: `AJILEI_MOT-1_Contrato_v1.0.md` §6, «Publicidad».

### §10.2 · La pausa contra las IAS (ANU-1)

**(v1.9)** Decisiones de Victor del 10 y 11 de diciembre de 2026. La misma regla, vista desde la mesa, en las Reglas de APU-1 v1.13 §8.8.

- **Cuándo:** después de las manos **7, 14, 21…** de la misma mesa, antes del reparto de la siguiente. Es una cadencia propia (`CADA_MANOS_IA`, en `src/lib/anuncioIACore.js`); la de personas (§10.1) no cambia.
- **Nunca:**
  - si la mesa termina tras esa mano;
  - siendo Premium. Se mira en cada pausa, y una lectura que falla cuenta como «no Premium» (INV-97);
  - en la partida guiada;
  - en la mesa entre personas, que tiene la suya.
- **El orden:** la recarga, si la hay, se contesta primero → «Siguiente mano» → las cartas se recogen → **la pausa** → el reparto. La pausa no consume azar: las cartas que vienen son las mismas con ella o sin ella (INV-82).
- **Qué se ve:**
  - el cuadro 16:9 «Publicidad», con el mismo anuncio simulado que entre personas. **Cuando llegue la red de anuncios, el anuncio real ocupa el cuadro;**
  - «Omitir», a los 5 s, con su caja reservada desde el principio y zona táctil de 44;
  - debajo, la frase de gratitud (§10.1) y la pastilla «Quitar publicidad», con la corona, que abre «Premium · Pronto» en el sitio, sin salir de la mesa (INV-76).
- **Tope:** 30 s, el mismo que entre personas (`PAUSA_ANUNCIO_MS`). Con «Omitir» o con el tope, se reparte la mano.
- **El reloj solo corre con la página a la vista.** Con la app en segundo plano se detiene, y al volver sigue donde iba.
- **La mesa no se mueve:** la pausa es una capa por encima; los óvalos y la barra quedan donde estaban.
- **Medición:** tres eventos sin texto, `anuncio_ia_inicio` (mano y reto), `anuncio_ia_omitido` y `anuncio_ia_vuelto` (mano, reto y milisegundos a la vista). El servidor valida sus claves y sus valores (migración `supabase/migrations/20261211180000_anu1_eventos.sql`) y los lee la consulta `supabase/consultas/med_15_pausa_ias.sql`. La guiada no emite ninguno.
- **El estante Premium no cambia:** su cuarta línea sigue diciendo «Pausa propia en la mesa de personas».

## §11 · Pendientes entregados a otras campañas

Ninguno bloquea la tienda.

| Pendiente | Dueño |
|---|---|
| Vender de verdad los packs y Premium: el webhook de Stripe que escribe `pack` (clave `stripe:<session_id>`) y la fila de `premium`; el mecanismo de la prueba de 3 días; el abono mes a mes del bono de Premium (hoy no hay tipo de movimiento para él en el libro) | PAS-1 |
| Encender la válvula, y con qué tope (§3.3) | Revisión post-testers |
| La política de privacidad menciona la huella del correo del bono (§2) | Pasarela de pago |
| Bono mensual del plan de 1 mes (2.000 HC) frente al bono de constancia (~5.000 HC al mes): revisar con datos de los testers | Revisión post-testers |
| Tope de videos, bono de constancia y pack de $5,99: afinar con el pago real por video y la pérdida media por hora | Revisión post-testers |

**Cerrados desde la v1.0:**

| Pendiente | Cómo se cerró |
|---|---|
| Ventana fija de publicidad en PvP | Decidida (§10.1): tope de 30 s (v1.5; 45 s hasta la v1.4), y quien vuelve antes espera con la tarjeta |
| Manos en que aparecen los intersticiales | Decididas (§10.1): después de las manos 7, 15, 22, 30, 37… (v1.5) |
| Tapete del anfitrión visible para todos en PvP | Descartado: cada jugador ve su propio tapete (§7) |
| Cuentas múltiples y paso de monedas en mesas privadas | Cerrado: solo la regla del correo real (§2) |
| Válvula contra la acuñación | Decidida y construida apagada (§3.3) |
| Cómo conviven el video y los packs en «Conseguir más monedas» y en el «+» dorado | Cerrado en TIE-1 1a: el «+» abre la tienda en el estante Monedas (§13.1, §13.2) |
| El ranking que se desbloqueaba con un video | Retirado: ningún ranking se desbloquea con video (§10) |
| Zona horaria de cada jugador para el «día» | Sustituida por el día de Chicago para todos (§3) |
| Construir la rutina de publicidad de PvP (§10.1) | Construida en MES-PvP |
| Dónde se pide el video simulado | Cerrado en ECO-1 1f y TIE-1 1a: en el estante Monedas |
| «Ocultar saldo» frente a «Las grandes fortunas» | Cerrado en CFG-1: el ojito tapa la píldora; los rankings no lo obedecen (§13.8) |
| USDT en la red Tron (TRC-20) y si Paddle acepta persona natural | Cerrados por `AJILEI_Pasarelas_v1.0.md`: Stripe y USDC; ni USDT ni Paddle |
| La navegación de «Quitar publicidad» cuando exista Premium | Cerrado en TIE-1b: sigue abriendo «Premium · Pronto» en el sitio, sin puerta a la tienda (§10.1) |
| El reembolso de un animado que falla al tercer intento | Cerrado en TIE-1b: la diferencia entre animado y estático, hoy 18.000 HC (§6) |

## §12 · Historial

- **2026-06:** primeros packs (2.500/$0,99 · 7.500/$2,99 · 20.000/$5,99), luego 1.500/$0,99 · 5.000/$2,99 · 12.000/$5,99. Premium $2,99 / $11,99 / $19,99 con prueba de 3 días. Video 500 HC. Bono 1.000 HC.
- **2026-08-05:** bono mensual de Premium 2.000 / 2.500 / 3.000 HC. Categorías de tienda: Premium, packs, avatares, lienzos (tapetes), dorsos (reversos) y, más adelante, torneos.
- **2026-08-17:** precios de los tapetes (10.000 / 15.000 / 25.000 / 50.000 HC).
- **2026-09:** bono de 1.200 HC, luego 2.500 HC (APU-1). Entradas contra las IAS a 10× / 20× / 50× de la apuesta.
- **2026-10-02 (v1.0):** packs recalibrados ($1,99 / $3,99 / $5,99 / $9,99 → 5.000 / 12.000 / 20.000 / 50.000 HC); Premium anual a 5.000 HC al mes; prueba sin monedas; corona de tres picos; pausa exclusiva en PvP; avatares (7.500 / 20.000 / mejora 12.500 HC, tono como ajuste); reversos (3.000 / 5.000 / 7.500 / 25.000 HC, visibilidad social); tope de 8 videos al día; bono de constancia de 500 HC cada 3 días; ranking de poder por saldo total.
- **2026-10-10 (v1.1):** ningún precio cambia. Entran las decisiones de «Arreglos finales 9» a «11» y lo construido en ECO-1 (1a a 1d):
  - el servidor lleva todas las cuentas del dinero (nuevo principio 9);
  - el bono, una vez por correo real, con las variantes de Gmail como el mismo correo; cuentas múltiples cerrado;
  - el día de Chicago para todos (sustituye la zona horaria de cada jugador);
  - la constancia tal como quedó: racha que vuelve a 1 al faltar un día, cobro en los días 3, 6, 9…, ficha «n/3» en la barra del lobby y aviso de saldo;
  - el video: simulado hasta la publicidad real, tres finales, el cerrado antes de tiempo no cuenta para el tope, boleto del servidor y celebración propia;
  - la válvula: tope diario de ganancia contra las IAS, construido y apagado;
  - en PvP cada jugador ve su propio tapete; no se compran tapetes en mitad de una partida; los tapetes «comprados» antes de la tienda no cuentan;
  - los rankings se llaman «Los grandes maestros» y «Las grandes fortunas», y ninguno se desbloquea con video;
  - la rutina de publicidad de PvP (manos 4, 8, 13…, tope de 45 s; la cambian la v1.4 y la v1.5);
  - §11 actualizada, con los pendientes cerrados.
- **2026-10-31 (v1.2, TIE-1 1a):** ningún precio cambia. Entra la tienda construida (§13):
  - la tienda es una pantalla con tres puertas (el botón «Tienda» del lobby, el «+» y la fila «Tapetes» del ⚙) y ninguna desde la mesa; la hoja «Conseguir monedas» se retira;
  - cinco estantes: Monedas, Tapetes, y Reversos, Avatares y Premium en «Pronto»;
  - los tapetes con tonos (claro, medio y oscuro: 9 valores, L × 1,24 y × 0,80) y la vitrina que lee los mismos valores que la mesa;
  - la ventana de compra con «Te quedarán» y «No te alcanza» con «Conseguir monedas»;
  - el inventario genérico en el servidor, las cuatro RPC y sus motivos cerrados;
  - el ojito tapa la cifra también en la tienda; la ventana enseña el saldo siempre;
  - §7 y §11 al día.
- **2026-11-03 (v1.3, VIS-1):** ningún precio cambia. El texto atenuado de la tienda sube a α 0,65, y la vitrina sigue a 0,55 (§13.4).
- **2026-11-05 (v1.4, MES-PvP):** ningún precio cambia. La publicidad en PvP (§10.1): manos 5, 11, 16, 22… en vez de 4, 8, 13…; anuncio simulado con «Omitir» a los 5 s; tarjeta para quien vuelve antes, con la frase de gratitud; «Quitar publicidad» abre «Premium · Pronto» en el sitio, y es también una entrada junto a Premium en la tienda.
- **2026-11-14 (v1.5, MES-PvP 8):** ningún precio cambia. La publicidad en PvP (§10.1), al día con lo construido: después de las manos 7, 15, 22, 30, 37… en vez de 5, 11, 16, 22…; tope de 30 s en vez de 45; la tarjeta de quien vuelve antes, sin cuenta atrás (la lámina L-M la aprobó así) y con los textos de las Reglas de APU-1 v1.12 §8.6.
- **2026-12-04 (v1.6, TIE-1b):** la tienda completa (§14).
  - Cambian los precios de los avatares: 12.000 / 30.000 / mejora 18.000 HC, los cuatro tonos incluidos (§6, §3.3).
  - Los reversos a la venta, con sus nombres en pantalla, los colores de la lámina 1L y los tonos del verde y el azul (§8).
  - Los avatares a la venta, con los 12 personajes, la producción de los animados en los cuatro tonos y «pendiente» derivado (§6).
  - Premium como dato del servidor: la corona en sus huecos y no en la barra del lobby, la pausa Premium y la corona de «Quitar publicidad» (§5, §10.1).
  - Los packs en el estante Monedas y los planes en el estante Premium, en «Pronto» hasta PAS-1 (§4, §5).
  - El cobro según `AJILEI_Pasarelas_v1.0.md`: Stripe y USDC, ni Paddle ni USDT (§4, §5 y §9).
  - Se retira de §10.1 «También es una entrada junto a Premium en la tienda»: la entrada a Premium en la tienda es su propio estante (§13.2), y «Quitar publicidad» no tiene otra.
  - El reembolso de un animado fallido queda escrito como la diferencia entre animado y estático, hoy 18.000 HC (§6).
  - §13.1, §13.2 y §13.6 al día; §13.9 cerrada; §11 al día.
- **2026-12-05 (v1.7, TIE-2):** ningún precio cambia. El escaparate (§15), sellado en las láminas 1L, 1L-b y 1L-c con sus ajustes:
  - la barra 3 + 2 (Monedas · Premium · Avatares / Tapetes · Reversos), con Premium en oro y su corona, y el seleccionado en verde S-a; ya no desplaza;
  - en cada estante, una estrella a todo el ancho y una cuadrícula de tarjetas con borde dorado, con miniaturas de receta real;
  - la pastilla de precio discreta, «Te faltan» en una línea bajo ella, y el reflejo de luz en las estrellas;
  - Monedas: la tarjeta «GRATIS» del video arriba, con ocho puntitos; la estrella de 50.000 HC con «Mejor valor»; «Alcanza para…» calculado del catálogo;
  - Premium: la estrella del plan anual con «Más monedas al mes», y los beneficios y la prueba en su tarjeta;
  - §3.2, §4 y §5 al día; §13.2, §14.1, §14.2 y §14.4 quedan como historia de las filas de antes.
- **2026-12-10 (v1.8, POST-1):** ningún precio ni producto cambia.
  - §13.1: el «+» de la píldora avisa «Disponible fuera de la mesa» en la sala de espera y en la partida PvP con el asiento vivo (decisión D-4 de Victor), de acuerdo con la regla de esa misma sección; hasta la v1.7 decía «en todas las pantallas que lo pintan».
  - §10.1: «Omitir» a los 5 s, confirmado en el código.
  - Informes: `docs/reportes/AJILEI_POST-1_Fase0_Informe_v1.0.md` y `AJILEI_POST-1_Tanda_Informe_v1.0.md`.
- **2026-12-12 (v1.9, ANU-1):** ningún precio ni producto cambia.
  - §10.2, nueva: la pausa de anuncio contra las IAS, cada 7 manos, con «Omitir» a los 5 s y tope de 30 s.
  - §5, beneficio 4: contra las IAS, el Premium tampoco tiene pausa. Hasta la v1.8 decía que contra las IAS no había pausa para nadie.
  - §10.1 remite a §10.2. §13.6 y §14.4: dónde viven los textos de la pausa.
  - Informes: `docs/reportes/AJILEI_ANU-1_Fase0_Informe_v1.0.md` y `AJILEI_ANU-1_Tanda_Informe_v1.0.md`.

## §13 · La tienda, construida (TIE-1 1a)

Primer estante de verdad: **Tapetes**. Lámina `laminas/tie1a` (1a-L, sellada por Victor el 2026-10-31); ficha `AJILEI_TIE-1_Fase1a_v1.0`; informe `docs/reportes/AJILEI_TIE-1_Fase1a_Informe_v1.0.md`. Lo que añadió TIE-1b está en §14; el escaparate de TIE-2, en §15.

### §13.1 · La tienda es una pantalla

- Pantalla propia con la barra de las pantallas de salas (`PantallaChips`): flecha, que vuelve a la pantalla que la abrió, y casa, que va al lobby. Va envuelta en el marco del video (`MarcoVideo`), así que «Ver un video» funciona desde el estante Monedas.
- **Ninguna puerta desde la mesa** (por eso no se compra en mitad de una partida; el servidor no lo comprueba: limitación declarada, sin consecuencia económica, porque la billetera y la pila son cosas distintas). Tampoco desde la sala de espera ni desde la partida PvP mientras arranca o sale (INV-76). Las puertas:
  - el botón **«Tienda»** de la barra inferior del lobby (V1-A, el toldo de siempre; el lobby no se mueve: Δ = 0), que abre **Tapetes**;
  - el **«+»** dorado de la píldora, que abre **Monedas**; desde la propia tienda cambia a ese estante. **(v1.8, POST-1)** Salvo en la sala de espera y en la partida PvP con el asiento vivo, donde no abre nada y avisa «Disponible fuera de la mesa» (INV-76);
  - la fila **«Tapetes»** de la hoja ⚙ (`AJILEI_Configuracion_v1.3.md` §13), que abre **Tapetes**;
  - **(v1.6, TIE-1b 1b-ii)** en el perfil, la celda «+» de la cuadrícula de avatares, que abre **Avatares**, y el avatar en uso (el del ✓), que abre su vitrina.
- La hoja «Conseguir monedas» del «+» se retiró: su sitio es el estante Monedas. Un solo camino al video.

### §13.2 · Los cinco estantes (V2-B)

**Monedas · Tapetes · Reversos · Avatares · Premium**, en ese orden. **(v1.6)** Ninguno queda en «Pronto»: TIE-1b abrió los tres últimos (§14). En el teléfono, la fila de estantes se desplaza con máscara y `scroll-snap`. **(v1.7)** La fila se sustituye por la barra 3 + 2 del escaparate, que no desplaza (§15.1); lo que sigue describe las filas de antes.

- **Monedas:** «Ver un video» con su contador (el estante pregunta a `mi_video` al abrirse) y, **desde la v1.6**, debajo, las cuatro filas de packs con su pie (§14.4). La fila «Paquetes de monedas · Pronto» se retiró.
- **Tapetes:** una fila por tapete, en orden de precio (V3-A): verde · grafito · azul · vinotinto · tricolor. Cada fila dice «✓ En uso», «Usar» o el precio. El verde fuera de uso dice «Usar» (D-14 del informe).
- **Reversos, Avatares y Premium:** §14.1, §14.2 y §14.4.

### §13.3 · El estante Tapetes, con tonos

- Los nombres y descripciones son los de `src/config/tapetes.js` (copy provisional; el id de grafito es `grafito`, su nombre «Negro grafito»).
- **Tienen tonos** grafito, azul y vinotinto: **claro · medio · oscuro** (ids de contrato `claro`, `actual`, `oscuro`; el rótulo de `actual` es «Medio»). El verde y el tricolor no tienen tonos.
- **Un tono son 9 valores:** los 8 tokens del fieltro (las cinco paradas y las tres tintas) y `--luz-k`. Cada parada conserva H y S del tono medio, con la L de HSL × 1,24 en el claro y × 0,80 en el oscuro; las tintas guardan sus alfas (0,88 / 0,45 / 0,30); `--luz-k` vale 0,85 en el claro, 1 en el medio y 1,15 en el oscuro; el oro no cambia. Los valores viven en `src/styles/tapetes.css` §1b, copiados tal cual de la lámina (`laminas/tie1a/tonos.css`). Se midieron contra el verde de hoy, no contra 4,5 : 1 en el centro desnudo del óvalo (el 3,80 del verde va a VIS-1).
- El tono de un tapete comprado se cambia gratis y cuantas veces se quiera (`elegir_tono`). En uno no comprado, tocar una muestra es solo vista previa: el tono elegido viaja en la compra; sin elegir, se compra en «medio».

### §13.4 · La vitrina y su contrato (V4-A)

- La vista de un tapete es la **mesa entera en miniatura**, apaisada siempre (`src/components/Vitrina.jsx`), con las muestras redondas de tono debajo.
- **Δ = 0 con la mesa (INV-77):** la vitrina no imita la mesa, lee lo mismo. Su raíz `.vit` lleva los mismos atributos que la mesa pone en `<body>` (`data-tapete`, `data-tapete-tono`), calculados por la misma función (`atributosTapete`), y `tapetes.css` y `luz.css` declaran cada bloque para los dos (`:is(body, .vit)`). Los nueve valores salen iguales en los once casos; lo miden `diagDSK tienda` y `diagDSK tapetes`.
- **El texto de la tienda y el de la vitrina (VIS-1):** `--text-muted` vale α 0,65 en `.sal`, y `.vit` lo devuelve a 0,55 para seguir igual que la mesa. El texto de la tienda da ≥ 4,5 : 1 bajo su tinta (INV-79), y `tie.contraste` lo mide junto con ese rótulo. **(v1.6)** Las filas del estante Premium que se atenúan siendo Premium (opacidad 0,45) son controles apagados y no cuentan para ese piso. **(v1.7)** Igual las tarjetas de los planes.
- Tres tamaños de la misma pieza: `grande` (la vitrina), `muestra` (las franjas de la lista; **v1.7:** la lista se retiró) y `disco` (las muestras de tono y la fila del ⚙).

### §13.5 · La ventana de compra (V5-A)

- Centrada, con el nombre, el precio, «Tu saldo» y **«Te quedarán»**. Cuatro estados: confirmar · comprando (el botón ocupado; tope de 20 s) · listo («¡Listo! {nombre} es tu tapete», y el tapete queda puesto) · error («No se pudo comprar. Tu saldo no cambió.», y se puede volver a intentar).
- **(v1.6)** El reverso usa la misma ventana («¡Listo! {nombre} es tu reverso»). En el avatar, el «¡Listo!» lo sustituye el **recibo** (§14.2).
- **Sin saldo** no hay ventana: el botón sale atenuado con «No te alcanza: faltan N HC» y el enlace **«Conseguir monedas»**, que lleva al estante Monedas.
- La ventana enseña el saldo **siempre**, también con el ojito cerrado (§13.8).

### §13.6 · El inventario vive en el servidor (INV-76)

- Tabla **`inventario`**, genérica para todo lo que se compra con HC y se tiene: `(jugador_id, tipo, articulo, tono, en_uso, adquirido_en)`, clave `(jugador_id, tipo, articulo)`, a lo sumo **un artículo en uso por tipo** (índice único parcial) y borrado en cascada con la cuenta. El jugador solo **lee** sus filas (RLS de lectura, sin políticas de escritura): escriben solo las funciones.
- **(v1.6) Tres tipos:** `tapete`, `reverso` y `avatar`. El tono vale `claro` · `actual` · `oscuro` en los tapetes y reversos que los tienen, y `t1`…`t4` en el avatar; un CHECK por tipo lo cierra. Un avatar son **dos artículos**: `<personaje>` (el estático) y `<personaje>.animado`.
- El catálogo del servidor (`precio_articulo`, `articulo_con_tonos`, `articulo_gratis`) es interno y no se concede al cliente. Los precios que pinta la tienda son los de `src/config/tapetes.js`, `src/config/reversos.js` y `src/config/avatares.js`; una prueba compara cliente, migración y banco imitado (`scripts/testTapetes.test.js` y sus hermanas).
- Lo gratis no tiene fila: el verde, el reverso `oficial` y el avatar `inicial` están en uso cuando ningún artículo de su tipo lo está.
- **Lo «comprado» en el aparato no se reconoce:** la clave `ajilei.tapetes.comprados` se borra al arrancar y nunca se lee. El aparato guarda solo una **copia** de lo que está en uso, para pintar antes de que conteste el servidor, y la primera respuesta la pisa: `ajilei.tapete` y `ajilei.tapete.tono`; **(v1.6)** `ajilei.reverso` y `ajilei.reverso.tono`; y `ajilei.avatar` y `ajilei.avatar.tono` (INV-12).
- **(v1.9) Los textos de la pausa de anuncio** («Publicidad», la frase de gratitud, «Quitar publicidad» y «Premium · Pronto») viven en `src/config/textos.anuncio.es.js`, comunes a las dos mesas; `src/config/textos.pvp.es.js` los repite con los mismos nombres (INV-84). La pausa no guarda nada en el aparato.

**Las cuatro RPC** (migración `supabase/migrations/20261031150000_tie1a_inventario.sql`, guion `supabase/pruebas/tie1a_verificacion.sql`, 23 filas; **v1.6**: ampliadas por `20261203150000_tie1b_tienda.sql`, sin cambiar de firma):

| RPC | Qué hace | Devuelve |
|---|---|---|
| `comprar_articulo(tipo, articulo, tono)` | Cobra el precio de la billetera con una línea `compra` del libro (clave `compra:<jugador>:<tipo>:<articulo>`), crea la fila y la deja **en uso**. **(v1.6)** La mejora de avatar cobra la diferencia con la clave `compra:<jugador>:avatar:<personaje>.animado`; sin el estático, cobra el animado entero y crea las dos filas | `text` |
| `usar_articulo(tipo, articulo)` | Pone en uso uno comprado; el gratis apaga todos los del tipo | `text` |
| `elegir_tono(tipo, articulo, tono)` | Cambia el tono de uno comprado, gratis. **(v1.6)** En el avatar, una piel por personaje: cambia las dos filas | `text` |
| `mi_inventario(tipo)` | Las filas del jugador (de un tipo, o todas) | filas |

### §13.7 · Motivos cerrados

Las tres que escriben devuelven `text` y **nunca lanzan** en el camino normal:

| Motivo | Cuándo |
|---|---|
| `ok` | Hecho |
| `sin_sesion` | Sin jugador |
| `limite` | Más de 30 compras por minuto (`contar_intento_dinero`) |
| `tipo_invalido` · `no_existe` | Tipo o artículo que el catálogo no tiene (comprar el verde, el `oficial` o la `inicial` es `no_existe`) |
| `tono_invalido` · `sin_tono` | Un tono que no es de los del tipo, o un tono para un artículo sin tonos |
| `ya_comprado` | Ya lo tiene. Si el libro dice que pagó y la fila no está, **el doble cerrojo se repara solo**: se crea la fila en uso, `ok` y sin cobrar |
| `sin_saldo` | La billetera no alcanza |
| `no_comprado` | Usar o elegir tono de uno que no tiene |

El cliente solo pinta lo que dice el servidor: comprado, en uso y tono cambian **solo con su `ok`**.

### §13.8 · La regla del ojito (INV-69, redactado de nuevo)

El ojito tapa la cifra de la píldora **en el lobby y en la tienda** (y en la tienda se destapa ahí mismo, como en el lobby). En la ventana de compra, «Tu saldo» y «Te quedarán» se ven **siempre**. La pila de la mesa, los rankings y el mini-perfil no lo obedecen. **(v1.7)** Con la cifra tapada, el escaparate no dice «Te faltan» (§15.2).

### §13.9 · Para TIE-1b (cerrada)

La v1.5 anunciaba que los packs y los reversos entrarían con los mismos moldes: el mismo `inventario`, las cuatro RPC, un estante sin «Pronto» y una vitrina propia. Así se hizo, y además entraron los avatares y Premium: §14.

## §14 · La tienda completa (TIE-1b)

Campaña TIE-1b, en cinco sub-tandas sobre una Fase 0:
- **1b-0:** el servidor. Migración `20261203150000_tie1b_tienda.sql`, árbitro v1.8 y Contrato de MOT-1 v1.8.
- **1b-i:** los reversos, sobre la lámina 1L.
- **1b-ii:** los avatares, con los precios de `20261204180000_tie1b_precios.sql`.
- **1b-iiiL y 1b-iii:** Premium y packs, con la migración `20261204184153_tie1b_premium_de.sql`.

Los informes están en `docs/reportes/AJILEI_TIE-1b_*`. **(v1.7)** Las filas de §14.1, §14.2 y §14.4 son historia: hoy los estantes son el escaparate (§15). Las vitrinas, el recibo, Premium como dato y lo que el cliente nunca decide siguen igual.

### §14.1 · El estante Reversos (1b-i)

- Una fila por reverso, en el orden del catálogo: oficial · verde · negro · azul · tricolor (`src/config/reversos.js`). Cada fila lleva una minicarta, el nombre, y «Gratis», «Comprado» o el precio. A la derecha, «✓ En uso», «Usar» o «Comprar». **(v1.7)** Hoy, §15.4.
- **La vitrina** (`VitrinaReverso`) es una carta sobre el tapete en uso. Las muestras de tono salen solo en el verde y el azul. En uno no comprado, el tono es vista previa y viaja en la compra. La vitrina de tapetes no cambia.
- **Dónde se pinta:** §8, «Visibilidad». Las cartas boca abajo las dibuja una sola pieza (`Dorso`), en la mesa y en la vitrina (INV-94).

### §14.2 · El estante Avatares (1b-ii)

- **12 filas,** una por personaje, cada una con su disco de 56 y su estado. **(v1.7)** Hoy, §15.4. La vitrina mide 160 px en el teléfono y 200 en el PC. Lleva siempre el conmutador **Estático / Animado** y las cuatro muestras de piel, de 44.
- **La venta dice «un precio, los cuatro tonos»:**
  - «Llévate a {nombre} con sus cuatro tonos de piel.»
  - «Llévate a {nombre} animada/animado con sus cuatro tonos de piel.»
  - «Dale vida a {nombre}: sus cuatro tonos de piel, animados.»
- **La nota de las 72 h** sale solo cuando el tono que se mira no está animado todavía: «Este tono aún no está animado: lo recibirás en un máximo de 72 horas.»
- **El recibo:** al pagar, la ventana se queda en su recibo, con el avatar en la piel elegida y un halo dorado.
- **Nueve huecos y nunca la mesa (INV-95):** la barra del lobby, la hoja ⚙, el perfil (la cabecera, la fila «Avatar» y la cuadrícula), la fila de Rankings, el mini-perfil (Rankings, sala y victoria), la silla de la sala de espera y la victoria. Ninguna caja cambia de tamaño con avatar o sin él.
- **Las imágenes:**
  - Los estáticos se sirven desde `public/avatares/` a 512, 256 y 128 por `srcset`, nunca más chicos que el hueco por la densidad de la pantalla.
  - Los animados, desde el bucket `avatares` de Storage.
  - Un animado que no carga cae al estático del mismo tono.
- **Los avatares de los demás** llegan por `avatares_de(nombres)`, una vez por lista de nombres.

### §14.3 · Premium como dato: la corona y la pausa (1b-0, 1b-iiiL, 1b-iii)

**En el servidor (INV-93, INV-97):**
- Tabla **`premium(jugador_id, hasta, plan)`**, con `plan` en `mes` · `semestre` · `anio`. La lee solo su dueño y no tiene políticas de escritura: la escribirá PAS-1 con `service_role`. Ningún Premium es columna de `profiles` ni vive en el aparato.
- **`es_premium(id)`** = `hasta > now()`. Es la única regla de vigencia y la usan todas las demás.
- **`mi_premium()`** devuelve `(hasta, ahora)` o nada. **No devuelve el plan**, así que el estante no puede decir «Tu plan»: dice «Eres Premium» (§14.4).
- **El resto de jugadores:**
  - Las RPC de Rankings y del mini-perfil traen una columna `premium`.
  - **`premium_de(nombres)`** contesta, para la sala de espera, una fila por nombre distinto (sin mayúsculas, en el orden pedido, como mucho 200; un nombre sin cuenta da `false`).
  - El árbitro publica `premium` de cada silla, **congelado al arrancar la partida**. `sinAnuncio = premium`: un Premium que caduca a mitad de partida sigue sin anuncio hasta la siguiente.
- **En el cliente, quién es Premium:** la cuenta propia lo sabe por `mi_premium()`, una vez al entrar. Rankings y el mini-perfil, por su columna. La sala, por `premium_de`, una vez por carga de la lista; si la llamada falla, no hay corona, sin error ni hueco. La mesa, por la vista del árbitro.

**La corona (INV-96):**
- **Un solo componente** (`src/components/Corona.jsx`): un SVG de tres picos en `#e8b84b`, con el nombre accesible «Jugador Premium». Va junto al nombre, nunca sobre el avatar ni la inicial, y no mueve ninguna caja.
- **Rankings:** en la caja `.rnk-corona`, que ya estaba reservada, en las filas del top y en la banda propia. La fila mide 56 con corona o sin ella.
- **Mini-perfil:** en su caja `.mp-corona`.
- **Perfil:** junto al nombre de la cabecera, fuera del «…»; el nombre cede.
- **Sala de espera:** junto al nombre de cada silla ocupada. El nombre largo cede letras; el corto crece hasta el tope de la silla. El alto del nombre y la silla no cambian.
- **Barra del lobby:** ninguna corona.
- **Mesa entre personas:** una capa flotante (`CoronasMesa`), fuera de los óvalos y de los paneles y sin `pointer-events`. Lee los nombres de los dos caminos de render (`OpponentPanel` y `.ai-zone`) y no mueve ningún píxel de la mesa. Contra las IAS no se monta. Dónde va:
  - **Rival:** junto al nombre si caben la corona y sus dos márgenes antes de la reserva de dos pastillas M/P/T (el peor caso, estén o no); si no, **bajo el nombre**, sin pisar pastillas, cartas ni óvalos. Un nombre cortado lleva la corona tras el «…» si cabe.
  - **Propia («Tú»):** solo junto al nombre y solo si cabe; en el teléfono vertical no se pinta.
- **Otras coronas:** el beneficio del estante, «Eres Premium» y la pastilla «Quitar publicidad». **(v1.7)** Y la pastilla Premium de la barra de estantes y la medalla de su estrella (§15.1, §15.3).

**La pausa Premium (§5, §10.1):**
- Cuando toca el intersticial y la silla propia es Premium, la mesa enseña una tarjeta en la misma caja y con el mismo velo que la de quien vuelve antes. Lleva la corona y el texto «Pausa Premium. Tus compañeros están viendo un anuncio; tú no. La mano sigue en {n} s.», donde `{n}` es el reloj real de la pausa (30 s). No lleva «Quitar publicidad».

### §14.4 · Los estantes Monedas y Premium (1b-iiiL, 1b-iii)

**(v1.7)** Hoy, §15.3; lo que sigue describe las filas de antes.

- **Monedas:** «Ver un video» y, debajo, las cuatro filas de §4.
  - Cada fila lleva la cifra en HC como título y el precio en dólares («$1,99»). Solo la de $9,99 lleva la segunda línea «Mejor valor · el doble por dólar», en oro.
  - El botón es un **«Pronto»** con zona de 44, que avisa como los demás «Pronto».
  - Bajo las filas, **un solo** pie: «Los precios no incluyen impuestos; se calculan en el pago según tu país».
- **Premium:**
  - Arriba, los cuatro beneficios de §5; el de la corona la lleva dibujada.
  - Debajo, los tres planes. Cada uno dice su precio, «{precio} al mes · {hc} HC al mes» y «{hc} HC en total», con su botón «Pronto».
  - Después, el texto de la prueba y el pie de impuestos.
  - **Siendo Premium:** la línea «Eres Premium», con su corona, encima de las filas, y las tres filas atenuadas, porque `mi_premium()` no dice el plan.
- **Ningún texto nombra a Paddle;** lo vigila `src/config/textos.test.js`. Los textos de la tienda viven en `src/config/textos.tie.es.js` y los de la pausa Premium en `src/config/textos.pvp.es.js`; **(v1.9)** los comunes a las dos pausas, en `src/config/textos.anuncio.es.js` (INV-84).

### §14.5 · Lo que el cliente nunca decide

- **Lo comprado y lo puesto:** qué tiene un jugador y qué tiene en uso lo dice `mi_inventario` (§13.6, INV-76).
- **Quién es Premium:** lo dicen `mi_premium()`, la columna `premium`, `premium_de()` y el árbitro (§14.3, INV-97).
- **Qué ve cada silla en la mesa:** reverso, tono y Premium los publica el árbitro, congelados al arrancar (INV-93).

En el aparato solo viven las copias de lo que está en uso (§13.6), y la primera respuesta del servidor las pisa.

## §15 · El escaparate (TIE-2)

Campaña TIE-2: las láminas 1L (Tapetes), 1L-b (Reversos y Avatares) y 1L-c (Monedas y Premium), con sus ajustes L-1…L-3, Lb-1 y Lc-1, sellados por Victor el 2026-12-05 (D-1…D-14), y una tanda de código. Ficha `AJILEI_TIE-2_Fase1_Codigo_v1.0`; informes `docs/reportes/AJILEI_TIE-2_Fase1L_Informe_v1.0.md` (las láminas) y `AJILEI_TIE-2_Fase1_Informe_v1.0.md` (el código). Lo pintan `src/screens/TiendaEscaparate.jsx` y `src/styles/tiendaEscaparate.css`. **Solo estética** (§15.6).

### §15.1 · La barra de estantes

- **Dos filas centradas, 3 + 2:** Monedas · Premium · Avatares / Tapetes · Reversos. Las cinco pastillas miden lo mismo y no desplazan nunca.
- **Premium en oro (N3):** filo dorado, fondo dorado tenue, tinta dorada y la corona.
- **El seleccionado (S-a, D-1):** relleno verde `#2c8552` con texto blanco (4,58 : 1); nunca solo borde dorado, que es de Premium.

### §15.2 · El estándar común: la estrella y la cuadrícula

- **La estrella**, a todo el ancho: borde dorado intenso (N2), halo cálido por fuera de la pieza y una **cinta** en la esquina. Con menos de 700 px de alto se hace más apaisada (2,65 : 1 en vez de 2,3 : 1), y en el teléfono acostado, más aún (3,4 : 1).
- **La cuadrícula** decide por el **ancho del estante**, no de la pantalla (D-8): cuatro columnas desde 600 px; por debajo, dos. Las tarjetas llevan borde dorado N1 (oro al 0,62). Con pocas tarjetas (Monedas, Premium), cada una mide una columna y la fila incompleta va centrada.
- **La acción**, en la misma caja en todos los estados: la **pastilla de precio discreta** (fondo oscuro, filo dorado fino, la cifra y la moneda), «Usar» o «✓ En uso». Tocar la pastilla o la tarjeta abre la vitrina de siempre. La pastilla tocable completa su zona de 44 con un `::after` invisible (INV-07).
- **«Te faltan X»** va bajo la pastilla, en una línea, con su sitio reservado siempre (O1). Sale solo con el saldo conocido y sin el ojito (§13.8).
- **Nada se corta:** la letra del nombre, de la línea y de la pastilla baja con el ancho de la tarjeta.
- **Fidelidad:** cada miniatura usa la receta real del producto (la mesa con las capas de la vitrina, la `PlayingCard` de la mesa, el `Avatar`, la `ChipToken`, la `Corona`); la hoja solo cambia geometría.
- **El reflejo de luz** cruza la pieza de las estrellas cada 6 s. Se apaga con movimiento reducido.
- **La barra de desplazamiento** de los estantes es la de Rankings (fina, translúcida, sin carril) y, con ratón, se separa 8 px de las tarjetas.
- **En 360 × 640** (D-11 y D-14), Avatares y Monedas pueden dejar la primera fila de la cuadrícula bajo el pliegue.

### §15.3 · Monedas y Premium

- **Monedas:**
  - Arriba, la tarjeta **«GRATIS»** del video: cinta verde con letra negra (4,58 : 1), el ▶ con un pulso suave (quieto con movimiento reducido), «+500 HC» con la moneda, **ocho puntitos** (uno lleno por video visto hoy) y el contador de hoy. Sin videos se ve como antes: apagada, con «Vuelven en…». Tocarla abre el mismo video. Los puntitos leen el **número** que entrega el marco del video (`quedan`, `tope`), el mismo dato que el contador; la regla de los 8 no cambia.
  - La estrella es el pack «Mejor valor» (50.000 HC, $9,99), con la cinta **«Mejor valor»**. Debajo, 20.000 · 12.000 / 5.000, centrado.
  - Cada pack lleva un **montón de monedas** que crece con él y **«Alcanza para…»**, calculado del catálogo (`tiendaCore.alcanzaDe`): el artículo de HC más caro que cabe en el pack (tapetes, reversos y el avatar estático; un empate, para el tapete) y «y más» si lo que sobra llega al más barato. Hoy: 50.000 → el tapete Tricolor; 20.000 → el tapete Azul profundo y más; 12.000 → un avatar; 5.000 → el reverso Negro.
  - La pastilla dice el precio en dólares y, debajo, «Pronto»; tocarla da el aviso de siempre. Al final, el pie de impuestos.
- **Premium:**
  - La estrella es el plan anual, con la cinta **«Más monedas al mes»** y la medalla con la corona. Debajo, 1 mes y 6 meses. Cada plan dice su bono al mes, su precio en dólares y «Pronto».
  - Después, los cuatro beneficios y el texto de la prueba en una tarjeta, y el pie de impuestos.
  - **Siendo Premium:** «Eres Premium» con su corona encima, y las tres tarjetas atenuadas, como antes.

### §15.4 · Tapetes, Reversos y Avatares

- **Tapetes:** la estrella es el **Tricolor** sin cartas (H-b, D-2), con «Edición Especial» y «La mesa vestida de tricolor». Debajo, Vinotinto · Azul profundo / Negro grafito · Verde clásico. Cada tapete es la **mesa en miniatura** con un aro dorado único.
- **Reversos:** la estrella es el **Tricolor**, con «Edición Especial» y «Tus cartas vestidas de tricolor»: un abanico de tres cartas boca abajo. Debajo, Azul · Negro / Verde · Oficial (el Oficial sin precio).
- **Avatares:** la estrella es **Carmen animada** a 102 px (D-9), con la cinta «Animada», «Incluye los cuatro tonos» y su precio de animado (30.000, o la mejora de 18.000 si tiene la estática). Si la animación falla, cae a la estática. Debajo, los 12 personajes con la cara grande y una sola pastilla: el estático (12.000), «Usar» o «✓ En uso».

### §15.5 · Los textos

Los nuevos viven en `src/config/textos.tie.es.js` (INV-84): las cintas («Edición Especial», «Animada», «Mejor valor», «Más monedas al mes», «GRATIS»), las líneas de las estrellas, «Te faltan {n}» y «Alcanza para…». Los demás son los sellados de TIE-1 y TIE-1b.

### §15.6 · Lo que no cambia

La tienda abre en Tapetes y el «+» en Monedas. Las vitrinas, la ventana de compra, el recibo, los precios, «Pronto», el ojito, el video y su recompensa siguen igual. Monedas y Premium no compran. Ningún servidor, precio, pasarela ni regla del dinero cambia.
