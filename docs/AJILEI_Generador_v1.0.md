# AJILEI · El generador de jugadores (GEN-1) · Normativo v1.0

**Fecha:** 2026-12-18 · **Nace en:** GEN-1, tanda 1b+1c (ficha `AJILEI_GEN-1_Tanda1bc_v1.0.md`), sobre la Fase 0 y la lámina sellada por Victor · **Servidor:** migración `supabase/migrations/20261218220000_gen1_invitacion.sql` · **Decisor:** Victor.

Este documento dice **qué** hace la invitación de amigos y **con qué reglas**. El dinero sigue las Reglas del saldo (`AJILEI_ECO-1_Reglas_v1.5.md` §1 y §3); La llegada del invitado, la §12. Si el código y este documento se contradicen, manda el documento hasta que Victor lo cambie.

## 1 · El enlace
- Cada cuenta tiene **un enlace personal y estable**: `https://ajilei.io/?inv=<código>`. El código son **seis letras** del alfabeto de las salas (sin I, O, 0 ni 1). **Nunca lleva el correo ni el nombre de usuario.**
- Se crea **la primera vez que el jugador abre «Tu enlace»**, no al entrar al lobby: entrar no gasta nada en el servidor.
- Se borra con la cuenta. El enlace de una cuenta borrada deja de pagar.
- **Dónde se ve:** en el lobby, bajo los dos botones, la fila «Invita y gana 1.000 HC por amigo», dentro de la ranura de la Noche y sin mover nada (INV-103). En la ventana ancha y baja (A′, 1024×768), el botón «Invitar» de la cabecera. Las dos abren la hoja **«Tu enlace»**: el enlace, «Invitar por WhatsApp», «Copiar enlace», «{n} de 20 amigos», «Ya juegan: …» y la regla en una línea.
- **Compartir:** «Invitar por WhatsApp» abre la hoja de compartir del teléfono con el mensaje («¿Echamos un Ajilei? Entra con mi enlace y empiezas con 3.500 HC en vez de 2.500: {url}»). Sin hoja de compartir, abre `wa.me` con el mensaje codificado. Cerrar la hoja sin elegir no cuenta. «Copiar enlace» copia solo la URL y dice «Enlace copiado».

## 2 · La visita y el primer toque
- **El `inv` se guarda siempre** (INV-104). La primera visita fija el origen y no se reescribe (INV-87); si después llega un enlace `?inv=`, el código se apunta en el aparato (`datos.inv`) aunque ya hubiera primer toque, y el Bautizo lo manda al servidor con el perfil (`profiles.origen_datos.inv`).
- Solo vale un código con el formato del enlace; lo demás se descarta. El `inv` nunca hace fallar el alta.
- **Al entrar con una cuenta que ya existía** por un enlace, sale un aviso y no pasa nada más:
  - si es su propio enlace: «Ese enlace es el tuyo»;
  - si es el de otro: «Esta cuenta ya cobró su bienvenida: la invitación no suma», también si la cuenta entró invitada en su día;
  - a una cuenta que nació en esta visita **con su bono** no le sale nada, haya pagado o no el enlace; si su correo ya había cobrado la bienvenida (no hay bono), sí le sale el de «ya cobró»;
  - a quien cobró la invitación sin el bono (volvió con otra cuenta) tampoco: a esa cuenta sí le sumó;
  - si el libro no contesta, no se dice nada.

  Decidido el aviso, el `?inv=` sale de la barra, como `?sala=`: recargar no lo repite.
- **Una invitación de mesa se pide una sola vez por visita** (INV-105): si la unión automática a una sala falla por saldo, ir a la tienda y volver no la repite; la sala vuelve con el código escrito y «Entrar» la pide.

## 3 · Lo que gana cada uno
| | Invitado | Invitador |
|---|---|---|
| Cuánto | **1.000 HC** (`premio_invitacion`) | **1.000 HC** (`premio_invitador`) por amigo |
| Cuándo | al **crear el perfil** por el enlace, además de los 2.500 de bienvenida: empieza con **3.500** | cuando el amigo **cierra su primera mano**, contra las IAS o contra personas |
| Cuántas veces | **una por persona**: la huella del correo canónico, como el bono (`premios_invitacion`, sin vínculo con la cuenta) | hasta **20 amigos**, contados en el libro. Desde el 21, el amigo cobra lo suyo y al invitador no le llega nada |
| No cobra | con su propio enlace, con un código que no existe, o si su huella ya cobró | por la misma persona (misma huella) |
| Quién paga | el disparador del alta | los disparadores de la primera mano |

- **El techo de los premios de entrada:** entre la invitación y la partida guiada, **2.000 HC** como mucho, aparte de la bienvenida. Quien cobró el premio de invitado cobra la guiada en su tramo de 1.000, y la guiada lo mira por la misma huella (`AJILEI_Tutorial_v1.7.md` §1.5).
- **El cliente nunca acredita HC de invitación** (INV-108). Los pagos van en SQL `security definer`, con clave idempotente (`invitacion:<huella>` e `invitador:<amigo>`).
- Los dos premios suman en «Esta semana» de Las grandes fortunas (`AJILEI_Rankings_v1.7.md` §5).

## 4 · El invitado: La llegada
El Bautizo de un invitado termina en La llegada (ECO-1 v1.5 §12), que **decide el libro** (INV-99): la píldora cuenta de 0 a 2.500 con «+2.500 HC de bienvenida.» y sigue hasta 3.500 con «+1.000 HC de {invitador}» (o «+1.000 HC por tu invitación» si el invitador ya no existe).

## 5 · El invitador: el aviso agrupado
- Al entrar al lobby, las invitaciones **pagadas y no vistas** salen en **un solo aviso** (INV-107): con un amigo, «+1.000 HC · {amigo} ya jugó su primera mano»; con varios, «+{total} HC · {n} amigos ya jugaron su primera mano». La píldora sube toda la cifra de una vez.
- Al terminar el aviso se marcan **vistas en el servidor**, y no vuelven en la próxima entrada. Si la marca falla, el aviso no se repite en esa sesión y vuelve en la siguiente.
- «Tu enlace» enseña «{n} de 20 amigos» y hasta cinco nombres en «Ya juegan: …», los más recientes primero. Al llegar a 20: «Llegaste al tope: tus amigos siguen cobrando su bienvenida».

## 6 · Lo que no está (todavía)
- **La escalera de premios por amigos** (cosméticos a los 3, 5, 10…): capa futura, **retroactiva** (contará los amigos que ya jugaron).
- **El reto entre amigos** y **el ranking por país**: campañas 1d y 1e.
- **Entrar con Google:** el botón se ve en la Portada; al tocarlo dice «Entrar con Google llega pronto. Por ahora, entra con tu correo» y enfoca el correo. No llama a ningún proveedor hasta la 1a (`GOOGLE_ACTIVO`).

## 7 · Las RPC y los eventos
| RPC (cliente) | Qué hace |
|---|---|
| `mi_enlace_invitacion()` | Devuelve `{estado, codigo}`; crea el código la primera vez. Estados: `ok`, `sin_sesion`, `sin_perfil`, `limite`, `error` |
| `mis_invitaciones()` | Solo lectura: `{n_pagadas, tope, ya_juegan (≤ 5), pendientes {cuenta, total_hc, nombres (≤ 5)}}` |
| `marcar_invitaciones_vistas()` | Marca vistas las pagadas; `{estado, marcadas}` |
| `mi_llegada()` | Solo lectura: `{bono, invitacion, invitador}` del libro de la cuenta |

- **Internas** (las llaman los disparadores; el cliente no puede): `cobrar_invitacion_alta`, el pago al invitador en la primera mano y `guiada_premio_invitacion`.
- **El evento:** `invitacion_enviada { via }`, con `via` en `share`, `wa` o `copiar`. Lo registran «Invitar por WhatsApp», al salir por la hoja del sistema o por `wa.me`, y «Copiar enlace», con `copiar`, si la copia salió. Cerrar la hoja del sistema sin elegir no se mide. Sin texto ni enlace.
- **La medición:** `supabase/consultas/med_14_generador.sql` (MED · 14).

## 8 · Lo vigilan
`diagDSK gen` (`scripts/gen/gen.mjs`), `diagDSK lle` (lle.vieja y lle.invitado), `src/lib/invitarApi.test.js`, `src/lib/origen.test.js`, `src/lib/llegada.test.js`, `supabase/pruebas/gen1_verificacion.sql` y `supabase/pruebas/gen1_datos_verificacion.sql`. Las pruebas en teléfonos (T1–T10 de la ficha), Victor.
