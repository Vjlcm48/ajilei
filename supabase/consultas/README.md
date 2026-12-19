# Consultas de medición (MED-1a)

Las abre Victor en el SQL Editor de Supabase. Son texto de solo lectura: no crean ningún objeto en la base ni piden permisos. Cada pestaña se llama como dice la tabla y su texto es idéntico al del archivo. Ninguna lleva parámetros que editar, salvo la auditoría de la Noche (abajo).

| Nombre en el SQL Editor | Archivo | Qué devuelve |
|---|---|---|
| MED · 01 · Cuentas nuevas por día y embudo código → nombre | `med_01_cuentas_nuevas.sql` | Por día: códigos pedidos y verificados, nombres elegidos y el embudo |
| MED · 02 · Activos por día (entró / jugó) | `med_02_activos.sql` | Por día: entraron, jugaron y jugaron dentro de entraron |
| MED · 03 · Manos contra las IAS, total y por activo | `med_03_manos_ias.sql` | Por día: manos, mesas abiertas, manos por activo y por reto |
| MED · 04 · Manos contra humanos, total y promedio por partida | `med_04_manos_humanos.sql` | Por día: partidas terminadas, manos (media y mediana) y asientos |
| MED · 05 · Retención D1/D7/D30 | `med_05_retencion.sql` | Por cohorte semanal: cuentas y % que entró a D1, D7 y D30 |
| MED · 06 · Tiempo de sesión | `med_06_sesiones.sql` | Por día: sesiones, minutos (media y mediana), y por activo |
| MED · 07 · Tapetes comprados | `med_07_tapetes.sql` | Por semana: compras por artículo y tono, y HC gastados |
| MED · 08 · «Mano actual» antes y después de las 20 | `med_08_mano_actual.sql` | Cuentas por tramo de gratis y consultas de pago por semana, IAS y humanos |
| MED · 09 · Partidas PvP por tamaño, apuesta, entrada y ritmo | `med_09_partidas_pvp.sql` | Por semana y mesa: partidas y cuántas llegaron a jugarse |
| MED · 10 · Reconexiones y recargas de las partidas PvP | `med_10_reconexiones_recargas.sql` | Por semana y por partida: reconexiones por vía, recargas y qué parte las tuvo |
| MED · 11 · La pausa de anuncio: cuántos omiten y a qué segundo | `med_11_pausa_anuncio.sql` | Por pausa: asientos, omisiones y su segundo, tope, mesa y no volvió |
| MED · 12 · Origen y país de las cuentas nuevas | `med_12_origen_pais.sql` | Por semana: origen, país por zona (con la zona) y país elegido |
| MED · 13 · Vigilancia de la medición | `med_13_vigilancia.sql` | `medicion_invalida`, filas por tipo, última fila y tamaños |
| MED · 14 · Generador: la invitación por semana | `med_14_generador.sql` | Por semana (GEN-1 1b+1c): invitadores activos, invitaciones enviadas, registrados por invitación, pagadas al invitador, rechazadas por estado y k |
| MED · 15 · La pausa de anuncio contra las IAS | `med_15_pausa_ias.sql` | Por semana, reto y mano: pausas, omisiones y su segundo, vistas enteras y sin cierre |
| MED · 16 · La llegada | `med_16_llegada.sql` | Por semana de registro: cuántas la vieron, tocaron la moneda, por dónde salieron, si cobraron la guiada y si volvieron al día siguiente |
| MED · 17 · La constancia día a día | `med_17_constancia.sql` | Por semana y día del ciclo (1, 2 o 3 de 3): ingresos y qué parte volvió al día siguiente |

## La Noche (NOC-1)

La auditoría de una Noche es la única consulta de la carpeta **con parámetros**: las dos fechas del CTE `parametros`, arriba del todo, en hora de pared de Chicago. Se corre el domingo tras cada Noche (`docs/AJILEI_Noche_v1.0.md` §9).

| Nombre en el SQL Editor | Archivo | Qué devuelve |
|---|---|---|
| NOC · 01 · Auditoría de una Noche | `noc_01_auditoria.sql` | Por grupo de sentados: partidas, manos y puntos de Noche, el ritmo más rápido (mediana de segundos entre manos) y quién ganó cuántas |

## Los pedidos de avatares (TIE-1b)

Un avatar animado se produce una vez, bajo pedido y en 72 h, y queda para todos (Tienda §6). Lo pendiente no se guarda: se deriva de lo comprado contra `avatares_hechos` (D-4 de la Fase 0 de TIE-1b). La consulta lleva comentada la sentencia que marca uno hecho.

| Nombre en el SQL Editor | Archivo | Qué devuelve |
|---|---|---|
| TIE · 01 · Avatares animados pendientes | `tie_01_pedidos.sql` | Por animado comprado sin hacer: quién, base, tono, cuándo se compró, cuándo vence (72 h) y horas esperando |

## Los tickets de soporte (SOP-1)

Lo que los jugadores envían con «Enviar a soporte», debajo de una respuesta de Mia. Cada ticket avisa por correo a `soporte@ajilei.io`; si el correo no salió, el ticket solo está aquí, con `aviso = false`. Es la única consulta de la carpeta que enseña texto escrito por un jugador. Lleva comentada la sentencia que marca uno atendido.

| Nombre en el SQL Editor | Archivo | Qué devuelve |
|---|---|---|
| SOP · 01 · Tickets | `sop_01_tickets.sql` | Los nuevos primero: fecha de Chicago, usuario, pantalla, mensaje, estado y si salió el aviso |

## Las definiciones

- **Día y semana:** los de Chicago, como la constancia (`public.dia_chicago`). La semana va de lunes a domingo.
- **Entró:** tiene fila `ingreso` ese día.
- **Jugó:** cerró al menos una mano ese día: `mesas_ia.mano_informada ≥ 1` por `abierta_en`, o `partida_asientos.manos ≥ 1` por `partidas.creada_en`.
- **Retención:** desde `profiles.created_at`, y volver es *entró* justo ese día. Las cuentas anteriores al 2026-11-16 salen como «previo» y no cuentan en las cohortes.
- **Sesión:** `ultimo_latido − inicio`. Las de menos de 30 s no entran en las cifras; media y mediana, las dos.
- **Reconexión:** las dos vías cuentan y van separadas por `via`. El bloqueo de pantalla con la mesa abierta es una reconexión por `canal`.
- **Pausa de anuncio:** cada asiento sale por una de cuatro puertas: omitió, lo devolvió el tope, lo devolvió la mesa, o no volvió (un `anuncio_inicio` sin cierre).
- **Pausa contra las IAS** (ANU-1): cada `anuncio_ia_inicio` sale por una de tres: omitió, la vio entera (venció el tope de 30 s) o quedó sin cierre (cerró o recargó la página). Los segundos cuentan solo con la página a la vista.
- **La llegada** (LLE-1): se cuenta por cuenta y en la semana de su registro. `via` dice si entró por el lobby o por el enlace de una sala. «Sin salida» la vio y no pulsó ningún botón de salida.
- **Día del ciclo** (LLE-1): sale de la racha de cada `ingreso`: 1, 2, 3 y otra vez 1. El recordatorio del lobby no tiene evento: su efecto se mira en la 17, antes y después del 12 de diciembre de 2026.
- **Código verificado:** `auth.users.email_confirmed_at`. `created_at` es cuándo se pidió el código.
- **País:** el elegido (`profiles.pais`) y el derivado de la zona horaria. Un `origen` nulo es «previo».
- **Purga:** ninguna hasta junio de 2027. La 13 avisa si la base pasa de 300 MB. Ese día se decide también cuánto se guardan los tickets de soporte, que sí llevan texto del jugador.

## Cómo se añade una consulta

1. Crea `med_nn_<slug>.sql` con un solo `select` y la cabecera de las demás: el nombre en la primera línea, y `Contesta`, `Definiciones`, `Lee`, `Ventana` y `Columnas`.
2. Declárala en `CONSULTAS_MED` (o en `CONSULTAS_NOC` / `CONSULTAS_TIE` / `CONSULTAS_SOP`, con el prefijo `noc_` / `tie_` / `sop_` y el nombre `NOC · nn · …` / `TIE · nn · …` / `SOP · nn · …`), en `scripts/eco/consultasCore.mjs`, con ese mismo nombre, y añádela a la tabla de arriba.
3. Corre `npm run guiones`: la pasada `med_consultas` la ejecuta de solo lectura y exige las columnas que promete.
4. Guárdala en el SQL Editor con su nombre.

Quien renombra una columna que una consulta lee, la arregla: `npm run guiones` se pone en rojo.
