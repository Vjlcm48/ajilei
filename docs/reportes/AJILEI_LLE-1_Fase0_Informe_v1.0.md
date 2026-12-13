# AJILEI · LLE-1 · La llegada + recordatorio de la constancia · Informe de la Fase 0 v1.0

**Fecha:** 12-dic-2026 · **Ficha:** `AJILEI_LLE-1_Fase0_v1.0.md` · **Solo lectura.** Única escritura: este archivo, sin commit.

**Cómo leerlo:** ⟂ = lo dice un lector y no lo comprobé yo. «Deduzco» = sale de leer el código, no de ejecutarlo. Nada se midió: los minutos y pesos futuros son estimaciones.

---

## §0 · Constancia del árbol

```
git rev-parse --short HEAD   →  0c2c361
git status --short           →  (vacío)
git worktree list            →  C:/Users/victo/OneDrive/Documents/ajilei  0c2c361 [main]
```

Comprobado al empezar (12:36) y antes de escribir (12:43).

---

## Cuadro resumen

| Tema | Lo que hay | Recomendación | ¿Coincide con el rector? |
|---|---|---|---|
| **Bono** | Se acredita en el servidor al crear el perfil (el Bautizo), antes del primer lobby. El cliente no recibe ninguna señal de «recién cobrado» | Saberlo por el Bautizo y confirmarlo con saldo = 2.500 | — |
| **Marca «vista»** | No existe | **Local, escrita en el Bautizo**, sin tabla ni RPC. El Bautizo ya ocurre una sola vez por cuenta | **No.** El rector propone servidor; las dos opciones, en B2.5 |
| **Cuentas viejas** | 12; no volverán a pasar por el Bautizo | No la ven, por construcción | Sí |
| **Orden del primer lobby** | La tarjeta de la guiada sale al llegar su trozo; Mia nace a los 2 s; nadie las coordina | La llegada → Mia al cerrarla → la tarjeta en la siguiente visita | Sí |
| **Constancia** | `marcar_ingreso` ya dice si es la primera entrada del día (`ok` frente a `ya_marcado`) | Usar esa señal; ninguna firma cambia | — |
| **Piezas** | Logo, cuenta de la cifra, sonido y un vuelo de una moneda ya existen. Monedas que caen **y** vuelan, no | Reutilizar lo primero; dibujar 8–10 monedas en CSS | — |
| **Arnés** | Con la marca del Bautizo, ninguna vara ve La llegada. **El recordatorio sí saldría en todas** | Apagar el recordatorio por defecto; una vara nueva `diagDSK lle` | En parte |
| **Medición** | Lista cerrada en el servidor | Cuatro eventos y una migración pequeña. `constancia_recordatorio` sobra | En parte |
| **Textos** | Todo por `t()` | `lob.llegada.*` en su trozo; `lob.constancia.*` nuevas, también | Sí |

**Tres hallazgos que cambian el plan**

1. **«Mañana cobras» puede hacer perder la racha.** El día se cuenta en Chicago, y en Venezuela cambia a las 2:00 (a la 1:00 en verano). Quien entra a las 00:30 del martes cuenta como lunes. Si hace caso y vuelve «mañana», miércoles, se ha saltado el martes y vuelve al día 1 (B4.4).
2. **El invitado por enlace paga la entrada en cuanto llega.** La app lo sienta sola y `unirse_sala` cobra en ese momento. Si La llegada no va antes, la subida de 0 a 2.500 ya es falsa (B3.4).
3. **El orden de la lista de eventos importa.** Si los tipos nuevos van al final, «ANU-1 · verificación» pasa a FALLA. Tienen que ir delante (B7.2).

---

## B1 · Lo que dicen los documentos

### B1.1 · ECO-1 (`docs/AJILEI_ECO-1_Reglas_v1.3.md`, 111 líneas)

- §3, :32 ⟂ «2.500 HC, una vez por persona, al crear el perfil.»
- §3, :34 ⟂ «Se guarda la huella sha256 del correo canónico, sin vínculo con la cuenta, y no caduca: borrar la cuenta y volver con el mismo correo no da otro bono.»
- §7, :65-69 (leído):
  - «500 HC cada 3 días seguidos de ingreso, igual para todos (Premium o no).»
  - «**Ingreso** = abrir la app con sesión y perfil. Cuenta una vez por día de Chicago, con el reloj del servidor. Abrirla otra vez el mismo día no cuenta ni cobra.»
  - «el primer ingreso es el día 1; ingresar el día siguiente suma uno; **faltar un día la devuelve a 1**.»
  - «cuando la racha llega a 3, 6, 9… (múltiplo de 3). La cuenta sigue después de cobrar.»
  - «en el lobby, entre la píldora y el ajuste, tres monedas pequeñas y «n/3».»
- El documento no dice nada de un aviso o pantalla del bono ⟂.

### B1.2 · Tutorial (`docs/AJILEI_Tutorial_v1.5.md`)

- §1.2 (leído): la tarjeta sale «al aterrizar en el lobby justo después del Bautizo: una tarjeta pequeña, no una pantalla entera».
- «**No sale** si el jugador llega con una sala pendiente […]: va directo a su mesa; la tarjeta espera a su siguiente visita al lobby.»
- «**Los dos botones ponen la marca** […]; la marca no se pone al pintar la tarjeta.»
- «Si el servidor no responde, la tarjeta no sale.»
- §1.2.1: la ruta son cuatro tramos: «¿En qué consiste el juego?» → capítulo 2 → «Ahora, a jugar» → la guiada. Corre si el aparato no tiene el ✓ del capítulo 2.
- §1.5 ⟂: los premios de entrada, fuera del bono de 2.500, «suman como máximo 2.000 por persona».

**Qué ve hoy una cuenta nueva:** Bautizo → lobby con «—» y después 2.500 → tarjeta de la guiada → Mia a los 2 s, aunque la tarjeta siga delante.

### B1.3 · Mia (`docs/AJILEI_ASI-1_Mia_v1.1.md`)

- :428 y :442-443 ⟂: nace al abrir la app tras 2 s de espera, en 0,95 s; las demás veces, en el acto.
- :89 ⟂: «¿Te ayudo?» sale una vez por sesión, 1,5 s después de que la burbuja está.
- :51 ⟂: no vive en la Portada ni en el Bautizo. La frase «solo tras iniciar sesión» no está escrita así.

### B1.4 · Celebración y aviso de saldo

- **Velo del 55 %:** está en la v1.0 (:546-548) ⟂ y en `celebracion.css:798` ⟂. Es el de la palabra AJILEI en la mesa.
- **Techos** (v1.2) ⟂: lluvia 12 s; espera de la melodía, 15 s. Con `prefers-reduced-motion` no hay lluvia ni vuelo.
- **Aviso de saldo:** el normativo no da duración ni sonido. El código sí: vive de 3,2 a 4 s (`src/hooks/avisoSaldoCore.js:24-27`), cuenta 900 ms desde los 250 (:15-21) y suena `chipsCollect` a 0,35 (`src/hooks/useAvisoSaldo.js:25`, :69-73). El «3–5 s» de la ficha no tiene respaldo escrito.

### B1.5 · Invariantes que tocan

El último número usado es **INV-98**. Tocan: INV-05 (nada aparece sin caja), INV-07 (44 px en el lobby), INV-12 (censo de claves, 26), INV-30 (peso), INV-45 (pantalla completa), INV-46 (ninguna cifra inventada), INV-48 (aviso de saldo), INV-50 (constancia), INV-56 (ninguna espera sin salida), INV-69 (ojito), INV-84 (todo lo nuevo, diferido) e INV-87 (medición).

No hay ninguna sobre el bono, el nacimiento de Mia ni la tarjeta del primer login ⟂.

**INV-04 no aplica aquí:** es solo de los óvalos de la mesa. La que pide «nada se desplaza debajo» es **INV-05**.

### B1.6 · La Noche (`docs/AJILEI_Noche_v1.0.md`)

La franja vive en una ranura absoluta bajo «Jugar contra jugadores» y no mueve nada. Con el interruptor encendido está toda la semana, y el jugador no puede cerrarla ⟂. Quedará debajo de La llegada y no estorba.

### Contradicciones encontradas (se anotan, no se tocan)

- El corpus (:149) dice que al cobrar «la cuenta vuelve a empezar». ECO-1 §7 e INV-50 dicen que sigue. Lo que vuelve a empezar es la ficha n/3.
- INV-30 dice «Hoy mide 176,8»; el último valor publicado es 184,6 ⟂.
- INV-12 cita la v1.0 de Mia; la vigente es la v1.1.

---

## B2 · Cómo se acredita hoy el bono

### B2.1 · Quién, cuándo y contra qué

- **Migración:** `supabase/migrations/20261007144943_eco1a_libro.sql`.
- **Disparador:** `profiles_abrir_billetera_trg`, `after insert on public.profiles` → `al_crear_perfil()` → `abrir_billetera(p_jugador)`.
- **Cuándo:** al crear el perfil, es decir, al confirmar el nombre en el Bautizo, en la misma transacción. Cuando el cliente recibe la respuesta, el bono ya está en el libro.
- **Huella:** `huella_correo(correo)`, en `bonos_bienvenida`, sin FK. Si ya estaba, la función devuelve `ya_otorgado` y la cuenta nace con **0**.
- **Movimiento:** tipo `bono_bienvenida`, clave `bono:<huella>`.

### B2.2 · Cómo se entera el cliente

- El saldo llega por `mi_billetera()`, que devuelve **un número** y nada más. La pide `useBilletera` al quedar la cuenta completa (`src/App.jsx:318-320`).
- No hay señal de «bono recién acreditado». El perfil que lee el cliente trae `id, username, pais, estado` (`src/lib/perfilApi.js:16`), y el servidor no deja leer `created_at` (`20261103150000_arn4c_profiles_columnas.sql:13-14`).
- **Sí se puede saber sin pedir nada nuevo:** el Bautizo lo hace este mismo cliente, en `crearPerfil` (`src/hooks/useAuth.js:372-399`).

### B2.3 · La píldora en ese primer lobby

Enseña «—» y pasa a 2.500 de golpe, sin contar. Sin cifra del servidor ni cifra recordada pinta «—» (`src/components/BarraSuperior.jsx:128-139`), y una cuenta nueva no tiene recordada.

### B2.4 · Las cuentas que ya existen

Confirmo la recomendación: **no la ven**. Si se disparara por «no hay marca», las 12 la verían con una subida de 0 a 2.500 que no es la suya. El dato exacto se saca con esta consulta, **que no he ejecutado**:

```sql
with m as (
  select jugador_id, count(*) as n, bool_or(tipo = 'bono_bienvenida') as con_bono
    from public.movimientos group by jugador_id
)
select count(*)                                       as cuentas,
       count(*) filter (where m.con_bono)             as con_bono_en_el_libro,
       count(*) filter (where b.saldo = 2500)         as con_saldo_2500,
       count(*) filter (where m.n = 1 and m.con_bono) as solo_el_bono
  from public.profiles p
  left join public.billeteras b on b.jugador_id = p.id
  left join m on m.jugador_id = p.id;
```

`solo_el_bono` son las que nunca movieron dinero: las únicas para las que la subida no mentiría.

### B2.5 · Dónde guardar «La llegada vista»

| | (a) Servidor, por cuenta | (b) Local sin más, como `ajilei.guia` | (c) Local, **escrita en el Bautizo** |
|---|---|---|---|
| Qué dispara La llegada | Que el servidor diga «pendiente» | Que falte la marca | Que **exista** la marca `ajilei.llegada` de esta cuenta |
| ¿Se repite al cambiar de aparato? | No | **Sí** | No: el otro aparato nunca tuvo Bautizo |
| ¿La ven las 12 viejas? | No, si la migración las marca | **Sí** | No |
| Red | Una llamada más en cada arranque de cada cuenta | Ninguna | Ninguna |
| Cuándo se sabe | Al contestar la red; Mia puede haber nacido ya | En el primer pintado | En el primer pintado |
| Servidor | Tabla propia, dos RPC, marcado de las cuentas viejas | Nada | Nada |
| Fallo posible | Sin red no sale | Se repite | **No sale** si cambia de aparato o borra los datos entre el Bautizo y el primer lobby |

**Recomiendo (c), y aquí me aparto del rector.** Su motivo, «una sola vez por cuenta aunque cambie de aparato o reinstale», lo cumple el Bautizo, que es un hecho único de la cuenta. El peor caso es no verla, nunca verla dos veces sin haberla cerrado.

Cómo funcionaría:

1. `crearPerfil` escribe `ajilei.llegada = { uid, origen }` **antes** del `insert`. Así sobrevive a una recarga con la respuesta perdida.
2. Con la cuenta completa, la marca de este `uid` y `saldo === 2500` (`BONO_BIENVENIDA`, `src/config/salas.js:52`), sale.
3. Con saldo 0 (`ya_otorgado`), la marca se borra y no sale: no hay regalo que enseñar.
4. La marca se borra al pulsar uno de los dos botones. Quien cierra la app a medias la vuelve a ver, como la tarjeta de la guiada.

**Si Victor prefiere (a):** no cabe derivarla solo del bono, porque el movimiento no dice si ya se vio. Haría falta una tabla `llegadas (jugador_id, vista_en)`, dos RPC y el marcado de las cuentas actuales. Unos 40 min más.

**¿Migración?** Con (c), no para la marca. Sí para los eventos (B7).

**GEN-1:** el sitio queda hecho. `origenParaPerfil()` ya sabe en ese punto si la cuenta viene por `invitacion` (`src/lib/origen.js:47`), y la marca lo guarda. Cuando el invitado cobre más, cambiará la condición «saldo = 2.500».

---

## B3 · El primer lobby

### B3.1 · Lo que puede aparecer, en el orden de hoy

| # | Qué | Cuándo | Dónde |
|---|---|---|---|
| 1 | Barra con «—», ficha de constancia reservada e invisible | Primer pintado | `src/components/BarraSuperior.jsx:139`, :219 |
| 2 | Saldo 2.500, sin contar | Al contestar `mi_billetera` | `src/App.jsx:320` |
| 3 | Ficha «1/3», con el salto de la moneda (420 ms) | Al contestar `marcar_ingreso`, detrás de `recoger_mesa_ia` | `src/App.jsx:640-651` |
| 4 | Tarjeta de la guiada | Al llegar su trozo y contestar `premio_guiada_estado` | `src/screens/Lobby.jsx:121-126`, :308 · `src/components/PuertaGuiada.jsx:43-58` |
| 5 | Franja de la Noche | Al llegar su trozo, si está encendida | `src/screens/Lobby.jsx:268` |
| 6 | Mia | 2 s tras montarse, más 0,95 s | `src/components/Mia.jsx:310-313`, :329-347 |
| 7 | «¿Te ayudo?» | 1,5 s después de Mia | `src/components/Mia.jsx:374-383` |
| 8 | Pantalla completa | Primer toque, en teléfono | `src/App.jsx:770-775` |

No salen en una cuenta nueva: el aviso de saldo (no hay mesa que recoger y el día 1 no cobra) y el toast «Pronto» (solo al tocar). Con `?sala=` el lobby **ni se monta**: se entra por la pantalla de salas (`src/App.jsx:280`).

### B3.2 · El orden con La llegada

1. La llegada, encima de todo.
2. Al cerrarla con «Ir al lobby», nace Mia en el acto (0,95 s).
3. La tarjeta de la guiada, en la siguiente visita al lobby.

**Mia ya puede esperar una señal.** Los 2 s son un tiempo de `mia.css:50`, pero la ranura recibe `oculta` (`src/App.jsx:1047`), que hoy usa el capítulo abierto. Con `oculta` desde el principio, Mia arranca ausente; al quitarla, nace sin espera (`src/components/Mia.jsx:315-319`). Basta con `oculta={capitulo !== null || llegadaAbierta}`. `Mia.jsx` no se toca.

Con la marca (c) esto se decide en el primer pintado, sin carreras. Con la (a), una red lenta podría dejar nacer a Mia y quitarla después.

### B3.3 · «Aprende en dos minutos» y la tarjeta

**Recomiendo (a), como el rector**, con un matiz: si la tarjeta sale justo tras pulsar «Ir al lobby», le ofrece lo mismo que acaba de rechazar. Debe esperar a la siguiente visita.

- El mecanismo existe: la prop `salaPendiente` de `PuertaGuiada` hace eso mismo. Se le pasa `!!invitacion || huboLlegada`.
- El botón principal llama a lo mismo que la tarjeta: `antesDeJugar(() => setScreen('ruta'))` (`src/App.jsx:1356`), con el mismo premio.
- «Aprende» tiene que poner también la marca `ofrecida`, como hace hoy la tarjeta. Si no, quien salga de la ruta la vería otra vez.
- **Cuidado:** `scripts/testMia.test.js` exige que todo `setScreen('ruta')` vaya dentro de `antesDeJugar` en la misma línea.

(b), las dos en fila, pregunta lo mismo dos veces. (c), la cifra en el botón, obliga a esperar al servidor para pintarlo.

### B3.4 · Sala pendiente

Hoy: entra en `sala-opciones`, espera a `mi_sala()` y se une sola (`src/App.jsx:692-707` → `src/screens/SalaOpciones.jsx:186-202`). `unirse_sala` **cobra la entrada en esa llamada** (`20261104170000_mot1_dinero.sql`, `cobrar_entrada`), y la partida puede arrancar sola.

| Opción | Resultado |
|---|---|
| Después, al volver al lobby | El saldo ya no es 2.500: la subida mentiría |
| Encima, sin parar nada | El saldo baja detrás de la capa, y la partida puede empezar con ella puesta |
| **Antes, y la unión espera** | Verdadera; cuesta unos segundos de la sala |

**Recomiendo la tercera.** Cuesta una condición: `intentar={intentarInvitacion && !llegadaAbierta}`. El efecto de la sala ya se vuelve a evaluar cuando `intentar` cambia. El riesgo es que la mesa se llene mientras mira el regalo; es corto, y la sala privada dura 5 min.

Dos consecuencias:

- La capa se monta en el marco común (`conVideo`, como `MiaRanura`), no en `Lobby.jsx`: así vale para las dos entradas.
- Con sala, un solo botón: **«Ir a tu mesa»**. El Tutorial §1.2 ya dice que al invitado no se le ofrece la guiada ahí.

### B3.5 · Pantalla completa

Entra igual: el oyente está en el documento, en captura y sobre `pointerup` (`src/lib/pantallaCompletaCore.js:116-119`), así que la capa no lo tapa. No hay que poner `data-sin-pantalla-completa` en la moneda.

**Un cuidado:** si ese toque es el primero, la ventana cambia de tamaño justo al soltar las monedas y la píldora se mueve. El destino se mide al **empezar el vuelo**, no al tocar; la caída previa da el margen. En la práctica casi siempre habrá entrado antes, en el Bautizo. Se confirma en el S25. La capa respeta `env(safe-area-inset-*)` (PAN-2).

---

## B4 · La constancia y el recordatorio

### B4.1 · Los pasos de hoy

| Paso | Dónde |
|---|---|
| Al arrancar, detrás de `recoger_mesa_ia`, se llama a `marcar()` | `src/App.jsx:640-651` |
| Al volver a primer plano, si cambió el día de Chicago | `src/App.jsx:661-672` · `src/hooks/constanciaCore.js` (`debeMarcar`) |
| El servidor cuenta: `marcar_ingreso()`, con `dia_chicago(now())` | `20261009105658_eco1d_constancia_limites_valvula.sql`, §3 |
| Respuesta: `codigo, racha, dia_del_ciclo, cobrado, saldo, dia` | `src/lib/constanciaApi.js` (`traducirConstancia`) |
| `n` de la ficha = `dia_del_ciclo` | `src/hooks/constanciaCore.js` (`fichaTrasMarcar`) |
| La pinta | `src/components/FichaConstancia.jsx` · `src/styles/constancia.css` |

### B4.2 · ¿Primera entrada del día?

**La señal ya existe y ninguna firma cambia.** `marcar_ingreso` contesta `ok` la primera vez del día de esa cuenta, en cualquier aparato, y `ya_marcado` las demás. El cliente ya lo usa: `posa` solo sube con `ok`, y por eso la moneda salta una vez.

Si la respuesta `ok` se pierde por la red, ese día no hay recordatorio. Es aceptable.

### B4.3 · Qué pieza

- El aviso del cobro es `AvisoSaldo`: una cápsula bajo la píldora, que cuenta y suena.
- **Recomiendo una pieza propia, más ligera:** una cápsula pequeña bajo la ficha, sin sonido, sin contar y sin recibir toques, con un destello de la moneda del día. Unos 3 s.
- No debe llevar la clase `.avs` ni `data-accion="aviso-saldo"`: `diagDSK constancia` exige cero avisos los días que no se cobra (`scripts/eco/constancia.mjs:141-168`).
- Va fuera de la ficha (portal), con hoja propia aditiva. No cambia el ancho de la barra, que vigila `lob.8`, ni toca protegidos.
- Espera su turno: solo en el lobby, sin avisos en fila, sin La llegada y sin la tarjeta de la guiada.

### B4.4 · Los textos

`dia_del_ciclo` 1 no siempre es racha rota: tras cobrar, la racha 4 también es día 1. Hay que guardar `racha` en la ficha, que hoy se tira.

| Caso | Clave | Texto propuesto |
|---|---|---|
| Racha 4, 7, 10… | `lob.constancia.dia1` | «Día 1 de 3 · vuelve mañana» |
| Racha 1 | `lob.constancia.nueva` | «Racha nueva: día 1 de 3 · vuelve mañana» |
| Día 2 | `lob.constancia.dia2` | «Día 2 de 3 · mañana cobras» |
| Día 3 | — | No sale; queda el aviso del cobro |

«Racha nueva» es verdad tanto para quien faltó un día como para quien empieza, y no regaña. El servidor no distingue los dos casos.

**El problema de la medianoche.** Entre las 0:00 y las 2:00 de Venezuela (la 1:00 con el horario de verano de Chicago), el servidor sigue contando el día anterior. «Mañana» lleva entonces a saltarse un día.

**Arreglo barato:** `marcar_ingreso` ya devuelve `dia`. Si la fecha del teléfono va por delante, se dice «hoy» en vez de «mañana»: `lob.constancia.dia1.hoy`, «Día 1 de 3 · vuelve hoy más tarde», y `lob.constancia.dia2.hoy`, «Día 2 de 3 · hoy más tarde cobras». La racha nueva llevaría su variante.

Cuánta gente entra en esa franja (consulta **no ejecutada**):

```sql
select count(*) as ingresos,
       count(*) filter (where extract(hour from creado_en at time zone 'America/Caracas') < 2) as de_0_a_2_en_caracas
  from public.eventos where tipo = 'ingreso';
```

### B4.5 · Cómo se mide y cómo se simula el día

- **Vitest:** `constanciaCore.test.js`, `avisoSaldoCore.test.js` y `bancoImitado.test.js`, con el reloj por parámetro ⟂. No hay pruebas de los componentes (sin jsdom).
- **Arnés:** `diagDSK constancia` (.1 a .5) y `lob.8`. No existe un modo `eco` ⟂. El arnés no mueve el reloj: siembra la racha con `constanciaAdmin(racha, ayer)` en el banco imitado ⟂.
- **Para LLE-1** sirve lo mismo: con racha 1 y ayer sale el día 2; con racha 2 y ayer, el cobro. Nadie espera un día real.

---

## B5 · Piezas que se reutilizan

### B5.1 · El logo con brillo

`<h1 className="welcome-title"><Wordmark /></h1>`. Ya se usa fuera de la Portada, en `Bautizo.jsx:185` y `CuentaSinRed.jsx:19`. Su CSS es global y la Portada viaja en la entrada (`src/App.jsx:24`), así que **pesa 0 de más**. El brillo se apaga con movimiento reducido ⟂.

**Nota:** el lobby declara que ahí «no aparece el nombre» y que no existe `h1.welcome-title` (`src/screens/Lobby.jsx:214-220`). La llegada no vive dentro del lobby, pero conviene escribir la excepción y usar otra etiqueta para no tener dos `h1`.

### B5.2 · La cifra que sube

Sirve **el aviso de saldo tal cual**: encolar `{ desde: 0, hasta: 2500 }` hace que la píldora cuente 900 ms, brille y suene `chipsCollect`. Antes del toque, la barra recibe 0.

- Sonido: `public/sounds/chips-collect.mp3`, 30.929 B, 0,97 s ⟂. **El lobby no lo precarga** (`SONIDOS_LOBBY = ['tableKnock']`, `src/hooks/useSounds.js:103`): hay que pedirlo al abrir la capa.
- Con movimiento reducido el aviso no suena; la celebración del video, sí. Decidirlo en la lámina.
- El premio de la guiada no cuenta ni vuela ⟂: no aporta nada aquí.

### B5.3 · Monedas

| Pieza | Sirve | Por qué |
|---|---|---|
| `LluviaHeptacoins` | No | Atada a la pantalla de victoria; viaja con la mesa ⟂ |
| Vuelo del video (`src/components/CelebracionVideo.jsx:55-74`) | **Como molde** | Una moneda que vuela en arco a la píldora, 520 ms, con `element.animate` |
| Pila de la Portada | No | Acotada a su lienzo ⟂ |

**Forma propuesta:** 8–10 `ChipToken`. Caen con un `@keyframes` (unos 900 ms) y vuelan con el molde del video, escalonadas. Posiciones en una tabla fija, **sin `Math.random`**, para no mover las semillas del arnés. Con movimiento reducido no hay caída ni vuelo: la cifra queda puesta.

### B5.4 · Capas

| Capa | z |
|---|---|
| `.lobby` (todo lo de dentro) | 0 |
| Tarjeta de la guiada, capa de señales | 40 ⟂ |
| **La llegada** | **50** |
| Aviso de saldo | 60 ⟂ |
| Mia | 890 |
| Video | 900–1101 ⟂ |

Con 50 tapa el lobby y la tarjeta, y deja encima el aviso de saldo. Mia no hace falta taparla: no está.

**El velo taparía la píldora**, porque `.lobby` es un contexto con z 0. Para que la subida se vea, el velo lleva un hueco sobre la píldora, con la técnica de `src/components/CapaSenal.jsx:314-327`.

### B5.5 · Peso

- `1.8b`: 184,6 KiB ⟂, techo 200, meta 185.
- Trozo propio `trozos.llegada`, con el molde de `trozos.noche` (`src/lib/trozos.js:43`). Estimo **3–4,5 KB** gzip entre JS y CSS; la franja pesa unos 2,2 y las capas del video unos 5 ⟂.
- En la entrada solo quedan la marca, la ranura y el cargador: **+0,3 a 0,5 KiB**. Quedaría entre 184,9 y 185,1, **justo en la meta**, lejos del techo. Se mide en la tanda.
- El recordatorio y sus textos van en el mismo trozo: en la entrada pesarían siempre. Se pide solo cuando el servidor dice `ok`.

### B5.6 · Teléfono acostado y PC

La capa va en un portal a `body`, fija, como `OfertaGuiada` (`src/components/OfertaGuiada.jsx:54-81`). No ocupa fila en la rejilla del lobby: Δ = 0. Dentro de `.lobby` no valdría, porque a 1920 el lobby tiene tope de ancho y quedarían los lados sin velo.

Los casos justos son 360×640 y 640×360: logo, saludo, moneda, dos botones de 44 px y la frase. En acostado harán falta dos columnas. Lo decide la lámina.

---

## B6 · El arnés

### B6.1 · Qué pasa con las varas actuales

- Casi todos los modos entran tocando un botón del lobby ⟂. Una capa encima los tumbaría en cascada.
- **La llegada: con la marca (c), ningún contexto la ve**, porque ninguno hace el Bautizo. No hay que sembrar nada. Con (b) habría que sembrarla en todos.
- **El recordatorio: saldría en casi todos.** El banco imitado nace sin constancia, así que cada contexto está en su día 1 y recibe `ok`. No bloquea toques, pero añade texto al lobby que barren `lec` y `cfg.contraste` ⟂.

**Propuesta para `scripts/arnes/comun.mjs`:** en las varas el recordatorio nace apagado, sembrando el banco con «hoy ya marcado» (racha 1, último día hoy). La ficha sigue diciendo «1/3». `recordatorioReal()` lo enciende, como `guiaReal()` y `pausaReal()`. `diagDSK constancia` lo necesita real, porque comprueba `ok,ya_marcado`.

Una bandera en `window`, como la de la pausa, no basta: esa solo se mira en desarrollo, y muchas varas corren contra la build.

### B6.2 · La vara nueva: `diagDSK lle`

| Puerta | Qué comprueba |
|---|---|
| `lle.bautizo` | En 4173, por el camino real: cuenta sin perfil → nombre → La llegada. Tras cerrarla y recargar, no vuelve |
| `lle.regalo` | La moneda responde al toque; la píldora va de 0 a 2.500 sin bajar |
| `lle.botones` | «Aprende» abre la ruta; «Ir al lobby» deja el lobby libre |
| `lle.mia` | Mia no existe hasta cerrarla, y nace después |
| `lle.tarjeta` | La tarjeta no sale en esa visita y sí en la siguiente |
| `lle.sala` | Con `?sala=`, la unión no se pide hasta cerrarla |
| `lle.vieja` | Sin marca, o con saldo 0, no sale |
| `lle.dia` | Recordatorio con n = 1 y n = 2; no el día del cobro, ni la segunda vez del día |
| `lle.o1` | Δ 0 del lobby; botones de 44 px; nada cortado en los cinco tamaños |

- **Controles rojos:** `LLE_CONTROL=mia-antes` (no se le pasa `oculta`) y `LLE_CONTROL=se-repite` (no se borra la marca).
- **Duración estimada:** 6–8 min.
- El arnés ya sabe servir una cuenta sin perfil (`perfilVacio`, `scripts/cap/capMesa.mjs:144`, :223). **Abierto:** si esa opción permite pasar al perfil creado a mitad de corrida; se confirma al escribir la vara.
- Hay que darla de alta en `diagDSK.mjs`, `nucleo.mjs`, `orquestaCore.mjs` y la tabla de varas de Invariantes ⟂.

### B6.3 · El mando

`?lle=llegada`, `?lle=sala`, `?lle=dia1`, `?lle=nueva`, `?lle=dia2`, solo con DEV y bypass. Es imprescindible en 5173, porque el bypass no tiene Bautizo (`src/hooks/useAuth.js:373`).

**Se queda**, porque alimenta la vara y la lámina es la app real. Su huella entra en `scripts/testDistSinMoldes.test.js`, para que no llegue a producción.

### B6.4 · Referencias selladas

Ninguna debería cambiar ⟂: `cap.regresion` es de la mesa, las de `tab` también, y el lobby no tiene maestra sellada. Si alguna se mueve, es un defecto y no se resella.

### B6.5 · Pruebas que hay que tocar en la misma tanda

- `scripts/testClavesAlmacen.test.js`: 27 claves, con `ajilei.llegada`.
- `scripts/testEntradaLigera.test.js`: los archivos del trozo, fuera de la entrada.
- `src/config/textos.test.js`: los textos del trozo.
- `src/hooks/constanciaCore.test.js`: la ficha lleva `racha`.
- `scripts/testDistSinMoldes.test.js` y los contratos de modos del arnés.

---

## B7 · Medición

### B7.1 · La validación de hoy

`supabase/migrations/20261211180000_anu1_eventos.sql:44`:

```sql
if p_tipo is null or p_tipo not in ('pvp_reconexion', 'mia_abrir', 'mia_idea', 'mia_ocultar', 'mia_mostrar', 'anuncio_ia_inicio', 'anuncio_ia_omitido', 'anuncio_ia_vuelto') then
```

### B7.2 · Los eventos

**Hace falta migración:** lo que no está en la lista devuelve `false` y no se escribe.

| Evento | Datos | Cuándo |
|---|---|---|
| `llegada_mostrada` | `{ via }` | La capa aparece |
| `llegada_regalo` | `{ via }` | Toca la moneda |
| `llegada_aprende` | `{ via }` | Sale por «Aprende en dos minutos» |
| `llegada_lobby` | `{ via }` | Sale por «Ir al lobby» o «Ir a tu mesa» |

`via` es `lobby` o `sala`. Sin texto del jugador.

**`constancia_recordatorio` sobra.** El servidor ya escribe `ingreso { racha }` una vez por cuenta y día (`20261116120000_med1a_eventos.sql:198-222`), y de la racha sale qué recordatorio tocaba. La pregunta que importa es si vuelven más al día siguiente, y se contesta con `ingreso`.

**Dónde van en la lista: delante de `'pvp_reconexion'`.** Dos guiones guardados la miran letra por letra: «ASI-1 · verificación» (A7) busca los cinco primeros seguidos, y «ANU-1 · verificación» (A2) exige que `anuncio_ia_vuelto` **cierre el paréntesis**. Detrás, el segundo falla. En el espejo del banco imitado (`EVENTOS_CLIENTE_SQL`), lo mismo: `src/lib/anuncioIAMedir.test.js` espera los tres de ANU-1 al final.

**Tamaño:** `…_lle1_eventos.sql`, solo `registrar_evento` con el mismo cuerpo, los cuatro tipos y su validación. Guion `supabase/pruebas/lle1_verificacion.sql`, de 6–7 filas, sin escribir nada.

### B7.3 · Las consultas

- **`med_16_llegada.sql`, «MED · 16 · La llegada».** Columnas: `semana, cuentas_nuevas, la_vieron, tocaron, pct_tocaron, aprende, pct_aprende, al_lobby, sin_salida, cobraron_guiada, volvieron_d1`.
- **`med_17_constancia.sql`, «MED · 17 · La constancia día a día».** Columnas: `semana, dia_del_ciclo, ingresos, volvieron_al_dia_siguiente, pct_volvieron`. Lee solo `ingreso`, así que compara antes y después del recordatorio.
- Se añaden los cuatro tipos a `med_13_vigilancia.sql:14-18`, al `README.md` y a `scripts/eco/consultasCore.mjs`.

---

## B8 · Textos, normativo y corpus

### B8.1 · Las claves

Archivo propio, **`src/config/textos.lle.es.js`**, que viaja con el trozo (INV-84). Nada en el JSX.

| Clave | Texto |
|---|---|
| `lob.llegada.titulo` | «¡Te damos la bienvenida, {nombre}!» |
| `lob.llegada.moneda` | «Toca para recibir tu regalo» |
| `lob.llegada.aprende` | «Aprende en dos minutos» |
| `lob.llegada.lobby` | «Ir al lobby» |
| `lob.llegada.mesa` | «Ir a tu mesa» |
| `lob.llegada.constancia` | «Entra cada día: cada 3 días seguidos te espera otro regalo» |
| `lob.llegada.aria` | «Tu regalo de bienvenida» |
| `aviso.saldo.bienvenida` | «+{hc} HC de bienvenida.» |
| `lob.constancia.*` | Las de B4.4 |

`{nombre}` es `auth.perfil.username`, de 6 a 15 caracteres: hay que probar el de 15 a 360 de ancho. «Aprende en dos minutos» ya existe como `tut.oferta.titulo`; la prueba de textos pide declarar los pares repetidos ⟂.

### B8.2 · Normativo

ECO-1 tiene 111 líneas: no es largo. **Recomiendo ECO-1 v1.4**, con un §12 «La llegada» y el recordatorio en el §7. Además, una línea en Tutorial v1.6 (§1.2, cuándo espera la tarjeta) y otra en Mia v1.2 (nace al cerrar La llegada). ECO-1 dice en su cabecera que lo edita solo el rector ⟂.

Invariantes nuevas:

- **INV-99 · La llegada sale una sola vez por cuenta:** nace del Bautizo, solo con el bono recién cobrado; nunca en una cuenta que ya existía.
- **INV-100 · Mientras está, nada más aparece:** ni Mia, ni la tarjeta, ni el recordatorio, ni la unión a la sala. Δ 0 debajo. Si su trozo no llega, todo sigue como si no existiera.
- **INV-101 · El recordatorio lo decide el servidor:** sale con el primer ingreso del día, nunca el día del cobro, sin sonido y sin recibir toques.

Se actualizan INV-12 (27 claves), INV-50 e INV-87.

### B8.3 · Corpus de Mia

El corpus habla siempre de «monedas», nunca de «círculos». Hoy hablan del asunto: :103 (las tres monedas), :116 (la oferta de la guiada), :138-139 (el bono), :146-151 (la constancia) y :359 (2.500 de un jugador nuevo).

Para la **v1.9**:

- Tras :138: «La primera vez que entras, te espera una moneda grande: tócala y recibe tu regalo de bienvenida.»
- Tras :151: «La primera vez que entras cada día, la moneda te dice en qué día vas.»
- :116: «Si ya viste la bienvenida, la oferta sale en tu siguiente visita al lobby.»
- De paso, corregir :149.

`scripts/testFuncionMia.test.js` lleva fija la ruta de la copia `v1.8` ⟂ y hay que moverla. Victor despliega `mia`.

---

## B9 · Plan y riesgos

### B9.1 · Lámina corta → STOP-L (unos 45 min)

La app real en 5173 con `?lle=`: La llegada entera, su variante de sala y los recordatorios. Se ve en 1920×1080, S25 vertical y horizontal, 390×844 y 360×640.

Para decidir mirando: el hueco del velo, la caída de las monedas, si los botones salen desde el principio o tras tocar la moneda (recomiendo **tras tocarla**, con la caja reservada), el acostado, y el sonido con movimiento reducido. Sin servidor ni eventos.

### B9.2 · Tanda

| Tramo | Qué | Min | Cierra |
|---|---|---|---|
| A · SQL | `…_lle1_eventos.sql`, su guion, el espejo, MED 16 y 17 | 30 | **STOP-A:** Victor hace `db push` y corre el guion |
| B · Cliente | Marca en `useAuth`, ranura, trozo, recordatorio, unión en espera | 80 | — |
| C · Arnés | Recordatorio apagado por defecto, `diagDSK lle`, controles, pruebas | 60 | **STOP-T:** teléfonos por túnel |
| D · Documentos | ECO-1 v1.4, Tutorial, Mia, Invariantes, corpus v1.9 | 35 | — |
| E · Commits | Mapa archivo → commit y atómicos | 40 | **STOP-C** |

Sin la migración el cliente no falla: los eventos se pierden en silencio.

**Para el STOP-T:**

- **La llegada real:** una cuenta con huella virgen (`pruebaN@ajilei.io`, la siguiente libre). **Cada cuenta sirve una sola vez.** Conviene tener **dos**: una para el lobby y otra para el enlace `?sala=`. Borrar la cuenta y repetir el correo no vale: nace con 0.
- **El recordatorio sin esperar un día:** la ayuda ya existe, solo en el SQL Editor. Victor la corre y abre la app de nuevo:

```sql
-- Al abrir sale el día 2
select * from public.constancia_admin('test1976', 1, public.dia_chicago(now()) - 1);
-- Al abrir sale la racha nueva
select * from public.constancia_admin('test1976', 2, public.dia_chicago(now()) - 2);
-- Al abrir sale el día 1 tras un cobro
select * from public.constancia_admin('test1976', 3, public.dia_chicago(now()) - 1);
```

No mueven dinero. Con `(…, 2, ayer)` sale el cobro de verdad: 500 HC, una vez al día.

### B9.3 · Archivos y varas

**Nuevos:** `src/components/Llegada.jsx`, `LlegadaRanura.jsx`, `RecordatorioConstancia.jsx`, `src/styles/llegada.css`, `src/lib/llegada.js`, `src/lib/llegadaMedir.js`, `src/config/textos.lle.es.js`, `src/dev/llegadaDev.js`, `scripts/lle/lle.mjs`, la migración, su guion y dos consultas.

**Tocados:** `src/App.jsx`, `src/hooks/useAuth.js`, `src/hooks/constanciaCore.js`, `src/components/BarraSuperior.jsx` (la ficha como ancla), `src/lib/trozos.js`, `src/dev/bancoImitado.js`, `scripts/arnes/*`, `scripts/cap/capMesa.mjs`, las pruebas de B6.5 y los documentos.

**Protegidos: ninguno.** `Mia.jsx`, `MiaRanura.jsx`, `PuertaGuiada.jsx` y `lobby.css` tampoco se tocan.

**Control largo de las IAS: no.** Bastan `eslint`, `vitest`, `lle`, `constancia`, `lob`, `tut puerta`, `cfg`, `noc`, `lec` y `1.8b`. Como cambia el terreno común del arnés, pido además una vara de mesa, `anu`.

### B9.4 · Riesgos, por orden

1. **La racha perdida por «mañana»** de madrugada en Venezuela (B4.4).
2. **La unión automática a la sala** cobrando detrás de La llegada (B3.4).
3. **El terreno común del arnés:** apagar el recordatorio toca a todas las varas. Un error ahí da verdes falsos.
4. **El trozo no llega** (sin red): la capa no sale, pero Mia y la sala no pueden quedarse esperando. Hace falta un tope que las suelte (INV-56), y la marca se conserva para la próxima vez.
5. **El peso** roza la meta de 185.
6. **360×640 y el teléfono acostado** con un nombre de 15 letras.
7. **El ojito:** si otra cuenta dejó el saldo tapado en ese aparato, la subida se vería en puntos. INV-69 manda y se acepta; la cápsula dice la cifra igual.

### B9.5 · Preguntas para Victor

| # | Pregunta | Recomendación |
|---|---|---|
| Q1 | ¿Dónde se guarda «La llegada vista»? | **En el aparato, escrita en el Bautizo.** Sin tabla ni llamadas nuevas. Se aparta del rector (B2.5) |
| Q2 | ¿La ven las cuentas que ya existen? | **No** |
| Q3 | Tras «Ir al lobby», ¿cuándo sale la tarjeta de la guiada? | **En la siguiente visita al lobby**, no en el acto |
| Q4 | Con enlace a una mesa, ¿antes o después de sentarse? | **Antes**, con la unión en espera y un solo botón: «Ir a tu mesa» |
| Q5 | El primer día, ¿sale también «Día 1 de 3»? | **No.** La llegada ya lo dice con su frase |
| Q6 | De madrugada, ¿«hoy más tarde» en vez de «mañana»? | **Sí.** Si no, el propio texto hace perder la racha |
| Q7 | ¿Vale «Racha nueva: día 1 de 3 · vuelve mañana» para la racha rota? | **Sí** |
| Q8 | ¿Se mide `constancia_recordatorio`? | **No.** `ingreso` ya lo contesta |
| Q9 | ¿Normativo propio o ECO-1? | **ECO-1 v1.4** |

---

## Cierre

- **Hecho:** los nueve bloques. Leí yo el servidor (bono, constancia, eventos, entrada de sala), `App`, el lobby, la píldora, la puerta de la guiada y el ciclo de Mia.
- **No hecho, por la ficha:** nada ejecutado (servidores, `vitest`, arnés, build) y nada contra la base real. No hay lámina ni código empezados.
- **Abierto:**
  - el peso real del trozo y de la entrada: lo dice `1.8b`;
  - si `perfilVacio` sirve para recorrer el Bautizo entero: al escribir la vara;
  - el salto de la pantalla completa durante el vuelo: en el S25;
  - las cifras de B2.4 y B4.4: con las dos consultas.
- **Lectores:** tres `Explore` (documentos, arnés, piezas). El del arnés declaró que no leyó enteros `mesaia`, `video`, `tienda`, `webkit`, `tam`, `rnk` ni `suma`: puede haber más toques al lobby ahí.
- **Tiempo real:** de las 12:36 a las 12:45 aproximadamente, unos **10 min** de los 40 del tope.
- **El plan no cortó la sesión.**

**STOP-0.**
