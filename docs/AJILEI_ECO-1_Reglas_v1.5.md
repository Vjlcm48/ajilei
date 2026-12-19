# AJILEI · ECO-1 · Reglas del saldo · v1.5

Normativo de la campaña ECO-1. Lo edita solo el rector. Fecha: 2026-12-18 (v1.4: 2026-12-12; v1.3: 2026-10-13; v1.2: 2026-10-09; v1.1: 2026-10-08; v1.0: 2026-10-06).

**Qué cambia respecto de la v1.4** (GEN-1 1b+1c, ficha `AJILEI_GEN-1_Tanda1bc_v1.0.md` §3 B.3; migración `20261218220000_gen1_invitacion.sql`). Dos premios nuevos, pagados por el servidor; la regla del libro no cambia:
- §2: la lista de tipos al día, con los que ya existían y faltaban aquí (`recarga_pvp`, `consulta`, `premio_guiada`, `pack`) y los dos de la invitación (`premio_invitacion`, `premio_invitador`).
- §3: **el premio del invitado** (1.000 HC al crear el perfil por un enlace, una vez por persona) y **el del invitador** (1.000 HC a la primera mano del amigo, tope 20), con el techo de los premios de entrada.
- §12: **La llegada por el libro.** Sale cuando el libro de la cuenta tiene el bono de bienvenida, no cuando el saldo vale exactamente el bono; la píldora cuenta el bono y el premio del invitado.

**Qué cambió de la v1.3 a la v1.4** (LLE-1, decisiones de Victor del 2026-12-12). Ninguna cifra ni regla del dinero cambia; cambia cómo se ve:
- §12 (nueva): **La llegada**, la bienvenida del primer lobby, donde el jugador recibe a la vista el bono de la §3.
- §7: el **recordatorio** de la constancia, con la primera entrada del día.

**Qué cambió de la v1.2 a la v1.3** (ECO-1 Fase 1g, decisiones de Victor y del rector del 2026-10-12 y el 2026-10-13):
- §11 (nueva): el **video de recompensa**. Qué paga y cuántos al día, sus tres finales, dónde se pide, qué se ve, y cómo paga el servidor contra un boleto.
- §5: entra la regla de **la salida que espera a la recarga en vuelo** (P-2 de la 1c). Hasta ahora vivía solo en el informe de la 1c y en el registro de invariantes (INV-53).
- §7: el renglón del video remite a la §11, y la lista de límites por minuto suma los dos del video.

**Qué cambió de la v1.1 a la v1.2** (ECO-1 Fase 1d, decisiones de Victor y del rector del 2026-10-07 al 2026-10-09):
- §6: la válvula es el **tope diario de ganancia neta contra las IAS**, construido y **apagado**: su definición (por mesa, el día en que se cierra), qué hace encendida (sentarse y recargar dicen que no; la mesa en curso se paga completa) y cómo se enciende y se apaga.
- §7: la **constancia** (qué es un ingreso, la racha, el reinicio, el cobro en múltiplos de 3) y los **límites por minuto** con sus cifras y la regla de que un límite nunca atrapa dinero. `informar_pila` no lleva límite.

**Qué cambió de la v1.0 a la v1.1** (ECO-1 Fase 1c, decisiones de Victor y del rector del 2026-10-08):
- §5: entran la regla general de **una sola partida abierta por cuenta** (C4), el **aviso de saldo** (C5) y el **dispositivo que pierde su mesa** (C6). La regla «una sola mesa abierta contra las IAS» de la v1.0 queda dentro de la general. Entran también la recogida al arrancar (P-4) y las validaciones del servidor (P-1, P-3).
- §8: MES-PvP aplica la misma regla C4 con la misma pieza de cierre.
- §9: la cifra de la celebración es la que devuelve el cobro de la mesa.

La v1.4, la v1.3, la v1.2, la v1.1 y la v1.0 se conservan como historia en `docs/AJILEI_ECO-1_Reglas_v1.4.md`, `docs/AJILEI_ECO-1_Reglas_v1.3.md`, `docs/AJILEI_ECO-1_Reglas_v1.2.md`, `docs/AJILEI_ECO-1_Reglas_v1.1.md` y `docs/AJILEI_ECO-1_Reglas_v1.0.md`.

## 1. Principio
El saldo de cada jugador vive en Supabase. Solo lo mueve el servidor, mediante movimientos anotados en un libro de solo inserción. El cliente muestra; nunca decide.

## 2. Billetera y libro
- Una billetera por jugador (`billeteras.saldo`, nunca negativo).
- Todo cambio de saldo es una línea en `movimientos`, con tipo, monto con signo, saldo tras el movimiento y clave idempotente única. Las dos escrituras van en la misma transacción.
- Tipos (el CHECK `movimientos_tipo_chk`, que vive en un solo sitio y se amplía en la migración que estrena el tipo): bono_bienvenida, constancia, video, entrada_ia, recarga_ia, salida_ia, abandono_ia, compra, ajuste_admin, garantia_pvp, liberacion_pvp, resultado_pvp, recarga_pvp, consulta, premio_guiada, pack, premio_invitacion, premio_invitador.
- El resultado de una mano se anota como diferencia de fichas por asiento, nunca a partir de `winner`.
- Ninguna tabla de dinero entra en Realtime.

## 3. Bono de bienvenida
- 2.500 HC, una vez por persona, al crear el perfil. Cómo lo recibe a la vista, en la §12.
- Persona = correo canónico. En Gmail/googlemail: minúsculas, sin puntos en la parte local, sin lo que va desde el `+`, dominio gmail.com. En el resto de dominios: minúsculas.
- Se guarda la huella sha256 del correo canónico, sin vínculo con la cuenta, y no caduca: borrar la cuenta y volver con el mismo correo no da otro bono. Se menciona en la política de privacidad.
- Las cuentas anteriores a ECO-1 arrancan igual que las nuevas: 2.500.

**El premio de invitación (GEN-1).** Cada cuenta tiene un enlace personal (`https://ajilei.io/?inv=<código>`, seis letras; nunca el correo ni el nombre). Las reglas completas, en `docs/AJILEI_Generador_v1.0.md`.
- **El invitado:** 1.000 HC (`premio_invitacion`) al crear el perfil por un enlace, además del bono. Una vez por persona: la misma huella del correo canónico que el bono (`premios_invitacion`, sin vínculo con la cuenta). No cobra con su propio enlace, con un código que no existe ni con un correo que ya cobró. Lo paga el disparador del alta.
- **El invitador:** 1.000 HC (`premio_invitador`) cuando el amigo cierra su **primera mano** (contra las IAS o contra personas), hasta **20 amigos**, contados en el libro. Desde el 21 el amigo cobra lo suyo y al invitador no le llega nada. Lo pagan los disparadores de la primera mano.
- **El techo de los premios de entrada:** entre la invitación y la partida guiada, 2.000 HC como mucho: quien cobró el premio de invitado cobra la guiada en su tramo de 1.000 (Tutorial v1.7 §1.5).
- **El cliente nunca acredita HC de invitación:** pide su enlace, lee sus invitaciones y marca el aviso como visto; los dos pagos van en SQL `security definer`, con clave idempotente (`invitacion:<huella>` y `invitador:<amigo>`).

## 4. El día
- Un solo día para todos: el de Chicago (America/Chicago, con cambio de horario automático). Rige el tope de videos, la constancia y la válvula.

## 5. Contra las IAS
- **La mesa se abre en el servidor:** la entrada sale del saldo al sentarse; cada recarga, al confirmarse. El teléfono no entra a una mesa que el servidor no abrió.
- **La entrada** es un entero, múltiplo de la apuesta de mesa, entre 10 y 50 apuestas, y no mayor que el saldo. La apuesta tiene que ser una de las del reto elegido.
- **La recarga** es un entero, múltiplo de la apuesta, no mayor que el saldo, y la pila avisada más la recarga no pasa del techo de la mesa (50 apuestas).
- **La salida se cobra una sola vez**, topada por el techo de cobro de la mesa: la entrada, más las recargas, más las pilas de las IAS al sentarse, más la holgura de los nivelados (una mesa entera de IAS al techo por cada recarga).
- **El teléfono informa al servidor cada vez que cambia la pila del jugador**, también las apuestas en el momento en que salen al pozo. Si la partida se corta, se cobra la última pila informada; lo ya puesto en el pozo no se recupera.
- **Una sola partida abierta por cuenta, en cualquier modo (C4).** Si la cuenta abre una partida nueva teniendo otra abierta (abandonada en este teléfono o viva en otro dispositivo), la vieja se cierra, se cobra su última pila informada y queda abierta la más reciente. Vale para IAS + IAS, PvP + PvP y sus combinaciones. La cierra una sola pieza del servidor.
- **La partida abandonada se recoge al arrancar.** Al entrar con sesión, la partida que quedó abierta se cierra y se cobra si se abrió desde este mismo dispositivo (una partida no sobrevive a recargar la página) o si lleva más de 10 minutos sin avisos.
- **El aviso de saldo (C5).** Cuando una partida se cierra así, o cuando vuelve dinero fuera de la mesa, un aviso breve junto al saldo lo dice («Volvieron 1.350 HC de tu partida anterior.»), y el saldo cuenta de la cifra vieja a la nueva. Sin fichas que devolver, solo el texto.
- **El dispositivo que pierde su mesa (C6)** se entera en su siguiente aviso al servidor: muestra el aviso («Abriste otra partida en otro dispositivo…») y vuelve al inicio, sin perder dinero.
- **Récord de manos** por jugador y sumado: por reto (Básico, Avanzado, Pro) y por número de jugadores vivos en la mano (2, 3, 4, 5); cuenta manos jugadas, ganadas por el humano y ganadas por las IAS. La mano la gana quien se lleva el pozo principal. Lo consulta Victor; sin pantalla por ahora.
- **Una IA sin fichas para el ante no vuelve:** al recargar, solo se completan las IAS que siguen con al menos una apuesta.
- **La salida espera a la recarga en vuelo (P-2 de la 1c).** Si el jugador sale de la mesa con una recarga que el servidor aún no contestó, la salida va detrás de ella por el mismo canal. Si la recarga entra, el cobro la lleva: una recarga, una salida con las fichas más la recarga, y el saldo final es el de quien no recargó. Si la recarga no contesta en 10 s, la tarjeta lo dice: «Reintentar» manda la misma recarga (el mismo número de secuencia, así que no cobra dos veces), la ✕ sigue viva y «Salir con mis fichas» sale.

## 6. Válvula
- Camino C: la palanca existe pero está **apagada**. Se decide con los datos de los testers y del récord.
- **Qué es:** un tope diario a la **ganancia neta contra las IAS** de cada jugador, en HC fijas. Apagada = sin tope.
- **La ganancia del día** se cuenta **por mesa**, en el día de Chicago en que la mesa **se cierra**: lo cobrado, menos la entrada, menos las recargas. Se suma además la mesa abierta como si se cerrara en ese momento (su última pila avisada, topada por el techo de cobro, menos su entrada y sus recargas). Una mesa que cruza la medianoche cuenta entera el día que se cierra.
- **Encendida y alcanzado el tope:** no se abre otra mesa contra las IAS ni se recarga la que está en curso hasta el día siguiente. La respuesta es «no» sin efectos: no se cierra la mesa vieja ni se cobra nada. La mesa en curso **se sigue jugando y se paga completa** al salir. Reintentar una apertura que ya se hizo devuelve esa mesa, nunca el «no».
- **Lo que ve el jugador:** en Retar, «Llegaste al tope de hoy contra las IAS. Vuelve mañana o juega contra jugadores.»; en la tarjeta de recarga, que hoy no se puede recargar, con seguir sin recargar o «Salir con mis fichas» (en la forzosa, solo salir).
- **PvP y los videos** no la miran.
- **Cómo se maneja:** solo desde el SQL Editor. Encender o cambiar: `select * from public.valvula_ia(<tope>);`. Apagar: `select * from public.valvula_ia(null);`. El estado está en `ajustes_economia` y cada cambio queda en `valvula_cambios`. El cliente no puede leerla ni tocarla.

## 7. Conteos del servidor
- **Video de recompensa:** 500 HC, tope de 8 por día. Se cobra contra un boleto emitido al empezar, cobrable una sola vez y solo pasados los segundos mínimos. Cerrar antes de tiempo no cobra y no cuenta para el tope. Las reglas completas están en la §11.
- **Constancia:** 500 HC cada 3 días seguidos de ingreso, igual para todos (Premium o no).
  - **Ingreso** = abrir la app con sesión y perfil. Cuenta una vez por día de Chicago, con el reloj del servidor. Abrirla otra vez el mismo día no cuenta ni cobra.
  - **La racha:** el primer ingreso es el día 1; ingresar el día siguiente suma uno; **faltar un día la devuelve a 1**. Las cuentas anteriores a la 1d empiezan en 0: su primer ingreso es el día 1.
  - **El cobro:** cuando la racha llega a 3, 6, 9… (múltiplo de 3). La cuenta sigue después de cobrar. Es automático al abrir la app, con el aviso de saldo («+500 HC por tu constancia.»). Un solo cobro por jugador y día, aunque dos dispositivos abran a la vez.
  - **Lo que se ve:** en el lobby, entre la píldora y el ajuste, tres monedas pequeñas y «n/3». Si en el mismo arranque se recoge una mesa y se cobra la constancia, los dos avisos salen en fila, uno tras otro.
  - **El recordatorio (LLE-1):** con la primera entrada del día, una cápsula pequeña bajo las tres monedas dice en qué día va, unos 3 s, y la moneda del día destella.
    - **Los textos.** Racha en 1: «Racha nueva: día 1 de 3 · vuelve mañana». Racha en 4, 7, 10…: «Día 1 de 3 · vuelve mañana». Segundo día: «Día 2 de 3 · mañana cobras».
    - **De madrugada**, cuando la fecha del teléfono va por delante del día de Chicago, «mañana» le haría perder la racha. Entonces dice «… · vuelve más tarde» y «Día 2 de 3 · vuelve más tarde y cobras».
    - **Lo decide el servidor:** sale solo cuando marcar el ingreso contesta que es el primero del día. No sale el día del cobro (ahí habla el aviso de saldo), ni en la segunda entrada, ni el día de La llegada (§12).
    - **No es el aviso de saldo:** sin sonido, sin contar y sin recibir toques. Solo en el lobby, y nunca con la tarjeta de la guiada o un aviso de saldo delante: espera a que se vayan.
- **Límite de frecuencia por minuto** en toda función que mueve dinero (las lecturas, como `mi_billetera`, no lo llevan), sin raise al anotar: sentarse 10, recargar 20, salir 30, recoger la mesa al arrancar 10, marcar el ingreso 6, pedir el boleto de un video 10 y cobrarlo 20. `informar_pila` no mueve dinero y no lo lleva: su abuso lo acotan el número de secuencia y que solo escribe en la mesa propia.
- **Un límite nunca atrapa dinero.** La respuesta «límite» se trata como «no contesta»: el teléfono reintenta lo mismo con espera, nunca lo da por rechazado. Una salida o una recogida cortadas dejan la mesa abierta con su última pila, y la cobra la siguiente salida que quepa, la recogida al arrancar o el cierre al sentarse en otra. El cobro de un video cortado deja el boleto vivo, y lo cobra el siguiente intento (§11).

## 8. PvP
- Cada jugador se sienta con una entrada fija sacada de su saldo real (Corta 15× / Llena 50×), en garantía mientras dura la mesa; lo que gana o pierde vuelve a su saldo. Lo implementan MOT-1 y MES-PvP.
- **MES-PvP aplica la regla C4 de §5 con la misma pieza de cierre** que las mesas contra las IAS: abrir una partida PvP cierra la que hubiera abierta, en cualquier modo, y al revés.

## 9. Celebración
- El «Saldo actual» de la pantalla de victoria cuenta el saldo real, no las fichas de la mesa: la cifra que devuelve el cobro de la mesa ganada.

## 10. Administración
- Victor puede ajustar saldos desde el SQL Editor con `ajuste_admin`, que exige un motivo y queda anotado en el libro.

## 11. El video de recompensa
Es un video **simulado**, de prueba: unos 40 s de consejos del juego con la marca «Video de prueba». El día del anuncio real cambia solo lo que se ve dentro del video; el boleto, el tope, el contador y la celebración son los mismos.

**Lo que ve el jugador**
- **Qué paga y cuántos (G1).** 500 HC por video completado, hasta 8 por día de Chicago (§4), con el reloj del servidor. Las dos cifras viven en un solo sitio del servidor, y el servidor se las dice al teléfono: el teléfono no las lleva escritas.
- **Tres finales (G2).**
  - No hay video (sin conexión, o el servidor no contesta): no se abre nada, no cobra y no gasta ninguno de los 8.
  - Cerrado antes de tiempo: no cobra y **no cuenta como uno de los 8**.
  - Completado: cobra 500 HC y cuenta.
- **Dónde se pide (G3).** En Retar, en el bloque que aparece cuando el saldo no alcanza («Ver un video · +500 HC», con su contador: «Te quedan 7 de 8 hoy»). Y en el «+» dorado del saldo, que abre «Conseguir monedas»: la fila del video y la de paquetes de monedas, apagada con «Pronto». **En la mesa no se pide.**
- **Qué se ve durante el video (G4).** Un consejo cada 6,5 s, el isotipo de fondo, una barra de progreso, «Faltan N s», la marca «Video de prueba» y «+500 HC al terminar». Cada video empieza por un consejo distinto.
- **La celebración (G5).** Unos 2 s: una tarjeta centrada («+500 HC», «¡Video completado!»), la moneda vuela al saldo, el saldo cuenta los 500 y suenan las fichas. No es el aviso de saldo de la §5 ni entra en su fila: si hay un aviso en curso, la celebración espera a que termine. El saldo que se ve no baja nunca.
- **El tope alcanzado (G6).** La fila y el botón de Retar se apagan con «Vuelven en 5 h 12 min»: lo que falta hasta la medianoche de Chicago, calculado con el instante que da el servidor. Los dos días del cambio de hora no duran 24 h.
- **La ✕ (G7).** Pregunta «Si sales ahora, no ganas los 500 HC.», con «Seguir viendo» y «Salir». Mientras la pregunta está abierta, el tiempo del video no corre.
- **La pantalla bloqueada (G8).** Si se bloquea la pantalla o se oculta la app, el video queda en pausa donde estaba («En pausa», «Toca para seguir»). Solo cuenta el tiempo a la vista.

**Lo que hace el servidor**
- **El servidor paga contra un boleto; el teléfono nunca decide cuánto cobra.** Al tocar «Ver un video» el servidor emite un boleto; al terminar, el teléfono pide cobrarlo. El saldo que se muestra después es el que devuelve ese cobro.
- **Un solo boleto vivo por cuenta (S1).** Pedir un boleto nuevo anula el anterior sin cobrarlo. Cerrar y volver a abrir empieza los segundos desde cero: no hay atajo de «abrir, cerrar, esperar y cobrar al reabrir». En dos dispositivos a la vez, el que pidió primero recibe «anulado» al cobrar, y lo ve como «no hay video».
- **Los segundos (S2).** El boleto se cobra solo si pasaron 35 s desde que se emitió (el video dura 40 a la vista; la diferencia es para la latencia) y antes de 10 minutos. Pasados los 10 minutos, vence.
- **Un boleto se cobra una vez (S3).** Dos toques o un reintento de red pagan una sola vez; el segundo recibe «ya cobrado» con el saldo ya subido.
- **Los límites (S4).** Pedir, 10 por minuto; cobrar, 20 por minuto (§7). **Un límite nunca hace perder un video ya visto:** si el cobro no entra por un límite o por la red, el teléfono reintenta el mismo boleto (a 1, 2, 4, 8 y luego cada 15 s) y muestra «Guardando tu premio…». Durante los primeros 30 s no se puede salir; después aparece la ✕, y salir ahí abandona el cobro: el video se pierde sin contar.
- **Qué cuenta para el tope (S5).** Los boletos **cobrados** ese día de Chicago. Uno anulado, vencido o sin cobrar no cuenta.
- **Lo que el servidor no puede saber (S6).** Sabe que pasaron los segundos, no que el jugador miró. Un teléfono alterado podría pedir el boleto y cobrarlo a los 35 s sin enseñar nada; el tope de 8 lo acota a 4.000 HC por cuenta y día. Con el anuncio real, la confirmación que da el servidor de la red de anuncios cierra ese hueco.
- **La válvula de la §6 no mira los videos.**

**Pendientes anotados**
- **El video en la mesa** (para quien se queda sin fichas) queda para cuando lleguen los anuncios reales.
- **Los boletos no se purgan.** La tabla crece con cada video pedido. Limpiar los de más de 30 días, después del lanzamiento.

## 12. La llegada
La bienvenida del primer lobby (LLE-1, sellada por Victor en su lámina el 2026-12-12). El servidor ya anotó el bono al crear el perfil (§3); aquí el jugador lo recibe a la vista. **La llegada no mueve dinero: lo enseña.**

**Quién la ve**
- **Una sola vez por cuenta, recién salida del Bautizo.** El Bautizo deja una marca en el aparato, para esa cuenta, antes de crear el perfil: si la respuesta se pierde y la app se recarga, sale igual. Las cuentas que ya existían nunca la ven, y otro aparato tampoco.
- **Solo con el bono en el libro (GEN-1, desde la v1.5):** la app pregunta al servidor (`mi_llegada()`, de solo lectura) si el libro de la cuenta tiene el bono de bienvenida y cuánto cobró de premio de invitado. Sin bono —el correo ya lo había cobrado— la marca se borra y la app sigue como siempre: contar de 0 a 2.500 sería mentira. Si el servidor no contesta, La llegada no sale (la marca queda para la próxima vez). Mientras espera, la píldora no enseña cifra («—»).
  - La regla de la v1.4 —el saldo tenía que ser exactamente el bono— queda como guarda secundaria: con el bono en el libro, el saldo tiene que valer el bono más el premio de invitado. Con un saldo que ya se movió, no sale.
- **La marca se borra al salir por cualquiera de sus botones.** Quien cierra la app con ella delante la vuelve a ver. Si no llega en 6 s (sin red), todo sigue sin ella y sale la próxima vez.

**Lo que ve el jugador**
- El lobby atenuado, con la píldora del saldo a la vista y en 0. El logo, «¡Te damos la bienvenida, {nombre}!» y una moneda grande: «Toca para recibir tu regalo».
- Al tocarla caen monedas, vuelan a la píldora, y la píldora cuenta de 0 a 2.500 con el aviso «+2.500 HC de bienvenida.» y su sonido. La cifra no baja nunca.
- **Si llegó invitado (GEN-1):** la cuenta sigue de 2.500 a 3.500, con un segundo aviso: «+1.000 HC de {invitador}» (o «+1.000 HC por tu invitación» si el invitador ya no existe).
- Después salen los botones: **«Aprende en dos minutos»** (a la ruta de la primera vez; cuenta como haber contestado la oferta de la guiada) e **«Ir al lobby»**. Debajo, desde el principio: «Entra cada día: cada 3 días seguidos te espera otro regalo».
- **Con un enlace a una mesa** va antes de sentarse, con un solo botón: «Ir a tu mesa». La unión, que cobra la entrada, no se pide hasta pulsarlo. Si se recarga o se cierra la app antes, la invitación sigue viva: al volver, sale otra vez con el mismo botón.
- **Con movimiento reducido** no caen ni vuelan monedas y la cifra queda puesta; el sonido sí suena.

**Con La llegada delante no aparece nada más:** ni Mia, que nace al cerrarla; ni la tarjeta de la guiada, que tras «Ir al lobby» espera a la siguiente visita; ni el recordatorio de la constancia (§7).

**Qué se mide:** cuatro pasos (`llegada_mostrada`, `llegada_regalo`, `llegada_aprende` y `llegada_lobby`), cada uno solo con `via` (`lobby` o `sala`), sin texto. Se leen con `MED · 16` (La llegada) y `MED · 17` (la constancia).
