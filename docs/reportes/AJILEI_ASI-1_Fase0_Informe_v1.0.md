# AJILEI · ASI-1 · Mia · Informe de la Fase 0 v1.0 (STOP-0)

**Fecha:** 7-dic-2026 · **Base:** `main` = `2d9ed68` · **Ficha:** `AJILEI_ASI-1_Fase0_v1.0.md` · **Normativo:** `docs/AJILEI_ASI-1_Mia_v1.0.md` (copiado en esta fase, sin commit).
**Alcance:** solo lectura. Lo único escrito en el repo es la copia del normativo y este informe. Sin commits ni migraciones; sin cambios en `src/`, `supabase/` ni `scripts/`. Las sondas viven en el scratchpad, fuera del repo.

Convenciones:
- **TES** = `src/config/textos.es.js`, **TIE** = `textos.tie.es.js`, **RNK** = `textos.rnk.es.js`, **PVP** = `textos.pvp.es.js`, **NOC** = `textos.noc.es.js`, **TUT** = `textos.tut.es.js` (todos en `src/config/`). «TES:34» significa archivo y línea.
- **[JSX]** marca un rótulo escrito tal cual en el JSX, que no está en un archivo de textos.

---

## 1 · Comprobaciones de §0

| Comprobación | Resultado |
|---|---|
| `git status --short` | vacío |
| `git rev-parse --short HEAD` | `2d9ed68` |
| `git worktree list` | una línea: `C:/Users/victo/OneDrive/Documents/ajilei  2d9ed68 [main]` |

Todo cuadraba. Después se copió el normativo a `docs/AJILEI_ASI-1_Mia_v1.0.md` (sin commit). `git status --short` al cierre:

```
?? docs/AJILEI_ASI-1_Mia_v1.0.md
?? docs/reportes/AJILEI_ASI-1_Fase0_Informe_v1.0.md
```

El abanico tuvo cuatro lectores `Explore` en paralelo:
1. B1 lobby y tienda;
2. B1 Rankings, Perfil, Sala y ⚙;
3. B1 mesa;
4. B4 normativos.

B2, B3, B5, B6 y B7 los hizo el ejecutor. Las cifras de los lectores que se usan aquí las contrasté en los puntos de cruce. Hubo una discrepancia entre lectores, sobre qué abre el «+» en Rankings, y se resolvió leyendo `App.jsx:1030` (ver B1.3).

---

## 2 · B1 · Mapa de pantallas

### B1.0 · La moneda y el armazón común

**Nombres de la moneda**
- «**HC**» en todas las cifras («{hc} HC por mano», TES:114; «Comprar · {precio} HC», TIE:25).
- «**Heptacoins**» como forma larga: aria «Saldo de Heptacoins» (TES:91), columna «Heptacoins» de Fortunas (TES:580) y «Se apuesta con Heptacoins. Nunca con dinero real.» (TUT:132).
- La píldora pinta la moneda y la cifra, sin la palabra (`src/components/BalanceDisplay.jsx:12-19`). Los miles van con punto («10.000», `src/config/tapetes.js:107-111`).

**Barra superior común** (`src/components/BarraSuperior.jsx`)
- **Arriba a la izquierda:** avatar y nombre (aria «Perfil», TES:90).
- **Al lado:** la píldora de saldo, con el **«+»** (aria «Conseguir monedas», TES:530).
- **Arriba a la derecha:** el **⚙** (aria «Configuración», TES:92).

Las pantallas `.sal` (`src/components/PantallaChips.jsx`) añaden la cabecera:
- **flecha** a la izquierda (aria «Volver», TES:233);
- el **título**;
- la **casa** a la derecha (aria «Volver al inicio», TES:234).

### B1.1 · Lobby (`src/screens/Lobby.jsx`)

**Distribución:** rejilla de tres filas, barra / centro / barra inferior (`src/styles/lobby.css:127`).

| Elemento | Rótulo exacto | Dónde está | Qué hace al tocarlo | Origen |
|---|---|---|---|---|
| Perfil | avatar + username; aria «Perfil» (TES:90) | arriba izq. | abre **Perfil** (`App.jsx:357-361`) | `BarraSuperior.jsx:160-168` |
| Píldora de saldo | icono + cifra; «—» sin dato; «••••» tapada; aria «Saldo de Heptacoins» (TES:91) | arriba izq., junto al perfil | **no es botón** | `BarraSuperior.jsx:172-203` |
| Ojito | solo icono; aria «Ocultar saldo» / «Mostrar saldo» (TES:67/68) | dentro de la píldora, entre la moneda y la cifra | tapa o destapa la cifra; se recuerda en el aparato (`ajilei.saldoOculto`, `src/lib/saldoOculto.js:13`). Solo en lobby y tienda (INV-69) | `BarraSuperior.jsx:144-156` |
| «+» dorado | solo icono; aria «Conseguir monedas» (TES:530) | dentro de la píldora, a la derecha de la cifra | abre la **Tienda en el estante Monedas** (`App.jsx:1030`, `onMonedas={() => abrirTienda('monedas')}`) | `BarraSuperior.jsx:204-211` |
| Ficha de constancia (3 monedas + «n/3») | «{n}/3» (`FichaConstancia.jsx:56`); aria «Constancia: día {d} de 3» (TES:509) | arriba, entre la píldora y el ⚙ | **no es botón** (`role="img"`) | `src/components/FichaConstancia.jsx:28-58` |
| ⚙ | aria «Configuración» (TES:92) | arriba der. | abre la hoja «Configuración» (B1.6) | `BarraSuperior.jsx:220-230`; `Lobby.jsx:201` |
| Isotipo con arco de estrellas | `alt="AJILEI"` [JSX] | centro | nada | `Lobby.jsx:211-229` |
| CTA dorado | **«Jugar contra las IAS»** (TES:34) | centro, 1.º | va a «Retar a las IAS» (TES:282) (`App.jsx:1326`) | `Lobby.jsx:239-247` |
| CTA con contorno de oro | **«Jugar contra jugadores»** (TES:35) | centro, 2.º | va a SalaOpciones, titulada igual (TES:108) | `Lobby.jsx:262-265` |
| Franja de La Noche | NOC:11-17 (B1.1-d) | centro, bajo los CTA | nada (`role="status"`) | `Lobby.jsx:268`; `NocheFranja.jsx:94-98` |
| Barra inferior · trofeo | **«Rankings»** (TES:39) | abajo izq. | Rankings; cada 8 entradas pasa antes por el intersticial de SumaMente (`src/lib/sumaCore.js:20`; `App.jsx:903-908`) | `Lobby.jsx:278-280` |
| Barra inferior · tienda (único oro sólido) | **«Tienda»** (TES:40) | abajo centro | Tienda en **Tapetes** (`App.jsx:1329`) | `Lobby.jsx:283-285` |
| Barra inferior · **libro abierto** | **«Cómo se juega»** (TES:41) | abajo der. | pantalla «Cómo se juega» con tres tarjetas (B1.1-e) | `Lobby.jsx:286-288`; icono `IconosLobby.jsx:115-116` |
| Toast | «Pronto» (TES:44) | abajo, sobre la barra | solo si falta un destino; hoy no sale | `Lobby.jsx:305-307` |
| Oferta de la guiada (primer login) | B1.1-f | centrada, con velo | «Jugar la guiada» / «Ahora no»; sale **una vez** | `PuertaGuiada.jsx:60-69`; `OfertaGuiada.jsx:54-81` |
| Cápsula de aviso de saldo | TES:500-508 | bajo la píldora | tocarla la cierra | `AvisoSaldo.jsx` |

En el lobby **no hay botón directo** a la partida guiada: se llega por la oferta del primer login o por «Cómo se juega» → «Partida guiada».

**B1.1-a · Constancia: los tres círculos «n/3»**

| Dato | Valor | Fuente |
|---|---|---|
| Paga | **500 HC** | `supabase/migrations/20261009105658_eco1d_constancia_limites_valvula.sql:51-53` (`bono_constancia_hc()`); espejo en `ajileiConfig.js:222` |
| Cada cuánto | **3 días seguidos** de ingreso | mismo .sql:56-58; `constanciaCore.js:20` |
| «Día» | día de calendario de Chicago (`dia_chicago`) | .sql:177 |
| Racha | si entró ayer suma 1; volver a entrar el mismo día no cambia nada; en cualquier otro caso vuelve a 1. Se cobra con racha múltiplo de 3 | .sql:159-163, 199-213 |
| La ficha | `((racha−1) % 3) + 1` → 1/3, 2/3, 3/3. Las monedas llenas llevan la Heptacoin y las vacías son círculos oscuros | .sql:145-146; `constancia.css:45-52` |
| Al completar | el día 3 se abonan 500 HC, la píldora sube y sale la cápsula «+{hc} HC por tu constancia.» (TES:508) | `App.jsx:589-595` |
| Después | al día siguiente vuelve a 1/3; si se salta un día, también | deducido de .sql:146 y :203 |
| Activación | automática al entrar con sesión y al volver a primer plano si cambió el día | `constanciaCore.js:8-17` |
| Dónde se ve | solo en el lobby (las pantallas `.sal` llevan la barra sin ficha) | lector B1 lobby y tienda |

**B1.1-b · Videos**
- **El lobby no tiene pastilla de videos.** No encontrado.
- El camino es: «+» → Tienda, estante Monedas → tarjeta «GRATIS» (B1.2-e).
- También hay un botón «Ver un video · +{hc} HC» (TES:521) en «Retar a las IAS» cuando el saldo no alcanza (`src/screens/RetarIAS.jsx:71-80`).

**B1.1-c · Bono de bienvenida**
- **2.500 HC** (`supabase/migrations/20261007144943_eco1a_libro.sql:267-272`; espejo en `src/config/salas.js:52`).
- Se abona al crear el perfil, al terminar el Bautizo, con un disparador `AFTER INSERT` sobre `profiles`.
- **Una vez por correo canónico**: borrar la cuenta y volver con el mismo correo no lo repite (eco1a_libro.sql:545-548, 588, 651-654).
- **No hay ningún texto en el lobby que lo anuncie** (no encontrado). Se menciona en Armar mesa (TES:159) y en Eliminar cuenta (TES:76).

**B1.1-d · La Noche**
- **Sábados de 16:00 a 20:00, hora de pared de Chicago**, mínimo 2 sentados (`supabase/migrations/20261129160000_noc1_noche.sql:54-57`).
- **Qué da:** las manos **entre personas** valen el **doble de puntos de ranking**: la tabla y el extra del AJILEI, otra vez. **No toca los HC** (noc1_noche.sql:8-10).
- **Estado:** **nace apagada** (`encendida = false`, .sql:53). Apagada, la franja no se pinta. Si hoy está encendida en producción: no encontrado en el repo; según Noche v1.0 §3 está prevista para el 12-dic.
- **Franja, antes de empezar:**
  - «La Noche · {dia} {hora} · en {n} días» (NOC:11)
  - «… · en {n} h» (NOC:12)
  - «La Noche · en {n} min» (NOC:13)
  - «La Noche · en menos de 1 min» (NOC:14)
  - {dia}: «hoy» (NOC:18), «mañana» (NOC:19) o el día abreviado.
- **Franja, durante:** «Noche ×2 · hasta las {hora}» (NOC:16) y «Noche ×2 · cierra en {n} min» (NOC:17).
- **En la mesa PvP:** pastilla «Noche ×2» (NOC:23) y sello «×2» (NOC:25).
- **Hora mostrada:** la del aparato, no la de Chicago (NOC:7-8; `NocheFranja.jsx:60-73`).

**B1.1-e · «Cómo se juega»** (el libro abierto; `src/screens/ComoSeJuega.jsx:74-104`)

Título «Cómo se juega» (TUT:34) y tres tarjetas:
1. **«Partida guiada»** (TUT:35)
   - «3 manos · 2 min» (TUT:86) · «Gana {monto} HC» (TUT:87), o «✓ Hecha» (TUT:88).
   - Lleva a la ruta de la guiada (`App.jsx:1298`).
2. **«Aprender por tema»** (TUT:89)
   - «Los 10 temas del juego» (TUT:90).
   - Abre el índice.
3. **«Pregúntale a Mia»** (TUT:91)
   - «Tus dudas, al momento» (TUT:92) · «**Pronto**» (TUT:93).
   - Al tocarla, toast «Pronto» (`ComoSeJuega.jsx:26, 94-104`). **Hoy ya hay un punto de entrada a Mia en la app** (→ D-4).

**B1.1-f · Premio de la partida guiada**

| Dato | Valor | Fuente |
|---|---|---|
| Cifra | **2.000 HC** si se completa sin haber jugado ninguna mano real (tramo «limpio»); **1.000 HC** en los demás casos | `supabase/migrations/20261121150000_tut1_guiada.sql:92-103` |
| Condición | completarla. **Una vez por persona** (huella del correo) | .sql:24-27 |
| Cobro | al montarse el cierre (`cobrar_guiada`); sin red, lo reintenta el lobby | .sql:239-240; `PuertaGuiada.jsx:16-19` |
| Oferta | «Aprende en dos minutos» (TUT:68) · «Completa la partida guiada antes de jugar tu primera mano y recibe {monto} HC.» (TUT:69) / «Completa la partida guiada y recibe {monto} HC.» (TUT:70) · «Jugar la guiada» (TUT:71) · «Ahora no» (TUT:72) | `OfertaGuiada.jsx:65-77` |
| Cierre | «¡Ya sabes jugar!» (TUT:272) · «+{monto} HC» (TUT:276) · «Jugar de verdad» (TUT:274) · «Volver al lobby» (TUT:275) | TUT |
| Cómo es | mesa de 3 contra «IA 1» e «IA 2», apuesta 100, **sin reloj**, sin servidor y sin puntos | `docs/AJILEI_Tutorial_v1.5.md:55, 63-64, 178` |

### B1.2 · Tienda (`src/screens/Tienda.jsx`, `TiendaEscaparate.jsx`)

**Carcasa** (`PantallaChips.jsx:146-220`):
- la barra común, **sin ficha de constancia**;
- la cabecera con el título «Tienda» (TES:40), que pasa a ser el nombre del artículo con la vitrina abierta;
- el cuerpo desplazable;
- la zona anclada al pie (botón principal y toast).

**Estante con el que se abre:**
- desde «Tienda» del lobby y desde el ⚙: **Tapetes**;
- desde el «+»: **Monedas**;
- desde el Perfil: **Avatares** (`App.jsx:1329, 1030, 1215`).

**B1.2-a · Los cinco estantes**
- Se pintan en rejilla 3 + 2 (`TiendaEscaparate.jsx:42`).
  - Fila 1: **«Monedas»** (TIE:17) · **«Premium»** (TIE:20, con corona y en oro) · **«Avatares»** (TIE:19).
  - Fila 2: **«Tapetes»** (TES:695) · **«Reversos»** (TIE:18).
- Cada estante tiene una **tarjeta estrella** a todo el ancho, con cinta en la esquina, y una **cuadrícula** de 2 columnas (4 columnas desde 600 px).

| Estante | Estrella | Cuadrícula | Al tocar |
|---|---|---|---|
| Tapetes | «Tricolor», «La mesa vestida de tricolor», 50.000; cinta «Edición Especial» (TIE:130) | «Vinotinto» 25.000 · «Azul profundo» 15.000 · «Negro grafito» 10.000 · «Verde clásico» 0 (`tapetes.js:20-53`) | la tarjeta o la pastilla de precio abren la vitrina; «Usar» si ya es tuyo |
| Reversos | «Tricolor» (TIE:44), «Tus cartas vestidas de tricolor» (TIE:132), 25.000 | «Azul» 7.500 · «Negro» 5.000 · «Verde» 3.000 · «Oficial» gratis (`reversos.js:24-28`) | vitrina |
| Avatares | «Carmen» animada, «Incluye los cuatro tonos» (TIE:134), cinta «Animada» (TIE:133), 30.000 (18.000 si ya tienes la estática) | 12 personajes a **12.000**: Carmen, Jennifer, Marisela, Gabriela, Elena, María, Omar, Claudio, Sergio, Adrián, Alejandro, Wilmer (TIE:54-65) | vitrina |
| Monedas | tarjeta de videos (B1.2-e) y, debajo, la estrella «50.000 HC», cinta «Mejor valor» (TIE:135), «$9,99» + «Pronto» | «20.000 HC» $5,99 · «12.000 HC» $3,99 · «5.000 HC» $1,99, todas con «Pronto» (`packs.js:7-10`). Pie: «Los precios no incluyen impuestos; se calculan en el pago según tu país» (TIE:111) | toast «Pronto» |
| Premium | «1 año» (TIE:121), «5.000 HC al mes» (TIE:123), cinta «Más monedas al mes» (TIE:141), «$19,99» + «Pronto» | «1 mes» $2,99 · 2.000 HC al mes · «6 meses» $11,99 · 2.500 HC al mes, con «Pronto» (`premiumPlanes.js:7-9`) | toast «Pronto» |

Bajo los packs, cada tarjeta lleva «Alcanza para…» (TIE:136-140), calculado por `alcanzaDe` (`tiendaCore.js:230-239`); la frase exacta de cada pack no está escrita en ningún sitio.

**B1.2-b · Acción de cada tarjeta, vitrina y ventana de compra**
- **Tarjeta:** el precio, «Usar» (TIE:24) o «✓ En uso» (TIE:22). Debajo, «Te faltan {n}» (TIE:131) si no alcanza y el saldo no está tapado.
- **Vitrina, botón anclado al pie:**
  - «**Comprar · {precio} HC**» (TIE:25).
  - Si no alcanza: botón apagado, «No te alcanza: faltan {n} HC» (TIE:34) y el enlace «Conseguir monedas» (TES:530), que lleva a Monedas.
  - «Usar» si ya es tuyo; sin botón y con «✓ En uso» si lo estás usando.
  - Al comprar: «¡Listo! {nombre} es tu tapete» (TIE:35) o «… es tu reverso» (TIE:50).
  - `Tienda.jsx:289-315`.
- **Ventana de compra:** centrada, con velo (`Tienda.jsx:98-161`).
  - «¿Comprar {nombre}?» (TIE:27).
  - «Precio» / «Tu saldo» / «Te quedarán» (TIE:28-30), que se ven siempre, aunque el ojito esté cerrado.
  - Botones «No» (TES:59) y «**Sí, comprar**» (TIE:31) → «Comprando…» (TIE:32).
  - Error: «No se pudo comprar. Tu saldo no cambió.» (TIE:33).
  - Comprar **deja el artículo en uso** (`supabase/migrations/20261204180000_tie1b_precios.sql:66-67`).

**B1.2-c · Tono del tapete**
- En la vitrina, tres discos: «Claro», «Medio», «Oscuro» (TES:696-698), en el grupo aria «Tono» (TIE:26).
- **Solo tienen tonos Negro grafito, Azul profundo y Vinotinto.** Verde clásico y Tricolor no (`tapetes.js:25-53, 79-84`).
- Si el tapete es tuyo, cambiar el tono es gratis y queda en el servidor. Si no lo es, solo sirve de vista previa y el tono elegido viaja con la compra (`Tienda.jsx:248-252`).
- Los reversos Verde y Azul usan los mismos tres tonos.

**B1.2-d · Avatar estático y animado**
- Conmutador «Estático» / «Animado» (TIE:67-68) en la vitrina, con «Tono de piel» (TIE:77) y 4 pieles.
- Precios: estático **12.000**, animado **30.000**, mejora **18.000** (`avatares.js:20-22`; `tie1b_precios.sql:52-58`).
- Los cuatro tonos van incluidos.
- Un animado sin archivo para ese tono se produce en un máximo de 72 h (TIE:90-92).

**B1.2-e · Videos (estante Monedas)**
- Tarjeta con cinta «GRATIS» (TIE:142), play y «**+{hc} HC**» (TES:534).
- Puntitos: tantos como el tope, con los vistos en oro.
- Contador: «Te quedan {n} de {total} hoy» (TES:524) / «Te queda 1 de {total} hoy» (TES:525) / «Vuelven en {tiempo}» (TES:526).
- **500 HC por video, 8 al día**, que se reinician a la medianoche de Chicago; se cobra a partir de 35 s (`supabase/migrations/20261012230807_eco1g_video.sql:58-71`).
- La capa dice «Video de prueba» (TES:536): todavía no hay anuncio real.

**B1.2-f · Premium y packs tal como se ven hoy**
- **Premium.** Beneficios: «Sin anuncios» · «Bono mensual en HC» · «Corona junto a tu nombre» · «Pausa propia en la mesa de personas» (TIE:115-118).
  - Nota: «Prueba gratis 3 días, sin tarjeta. Las monedas llegan con el primer pago.» (TIE:125).
  - **Todos los planes dicen «Pronto»**: no se pueden comprar. Si el jugador ya es Premium (lo decide el servidor), aparece «Eres Premium» (TIE:126).
- **Packs:** los cuatro con «Pronto» hasta PAS-1 (`packs.js:3-4`).

**B1.2-g · Lo ya comprado**
- **No hay pantalla de inventario** ni rótulos «Tuyo» o «Usando» (no encontrado).
- Lo comprado se ve así:
  - «Usar» o «✓ En uso» en las tarjetas;
  - «Comprado» (TIE:23) o «Gratis» (TIE:21) en la vitrina;
  - la fila «Tapetes» del ⚙;
  - la rejilla de avatares del Perfil.

### B1.3 · Rankings y mini-perfil (`src/screens/Rankings.jsx`, `src/components/MiniPerfil.jsx`)

Carcasa `PantallaChips`. El «+» abre la **Tienda en Monedas**: Rankings va con el mismo marco (`App.jsx:1226` → `diferida` → `conVideo`, `App.jsx:1030`). Uno de los lectores decía «la hoja Conseguir monedas», que ya no existe.

| Elemento | Rótulo exacto | Dónde está | Qué hace | Origen |
|---|---|---|---|---|
| Título | «Rankings» (TES:572) | cabecera | — | `Rankings.jsx:244` |
| Pestaña 1 (trofeo) | **«Los grandes maestros»** (TES:573) | 1.ª fila de chips, izq. | ranking de puntos; **abre por defecto** (`rankingsCore.js:14`) | `Rankings.jsx:237` |
| Pestaña 2 (moneda) | **«Las grandes fortunas»** (TES:574) | 1.ª fila, der. | ranking de saldo | `Rankings.jsx:238` |
| Ventana | **«De siempre»** (RNK:12) · **«Esta semana»** (RNK:13) | 2.ª fila de chips, izq. | cambia de ventana; **abre en «Esta semana»** (`rankingsVentanaCore.js:16`) | `Rankings.jsx:291-302` |
| Cierre de la semana | «Cierra en {n} días» / «Cierra en {n} h» / «Cierra en menos de 1 h» (RNK:21-23) | 2.ª fila, der. | — | `Rankings.jsx:299-301` |
| Subtítulo | «Se gana jugando. No se compra.» (TES:575) · «Saldo total en Heptacoins.» (TES:576) · «Manos ganadas esta semana» (RNK:16) · «Quién sumó más esta semana» (RNK:17) | centrado | — | `Rankings.jsx:304` |
| Cabecera de la lista | «Puesto» · «Jugador» · «Puntos» o «Heptacoins» (TES:577-580) | sobre la lista | — | `Rankings.jsx:307-311` |
| Fila | puesto o medalla · avatar · nombre · «tú» (TES:586) · **corona** · bandera y lugar · cifra | lista desplazable | abre el **mini-perfil** | `Rankings.jsx:117-143, 326-344` |
| Fin del top | «Se muestran los 100 primeros.» (TES:587) | al final | — | `Rankings.jsx:346` |
| SumaMente | «SumaMente» · «Ver en Google Play» (TES:618-619) | al final | abre Google Play | `Rankings.jsx:348-363` |
| Banda propia | **«Tu posición»** (TES:581) · «Puesto {n}» / «Puesto {n} · dentro del {p} %» (TES:582-584); vacía: «Gana tu primera mano para entrar» (TES:585) / «Gana una mano esta semana para entrar» (RNK:26) / «Aún no sumaste esta semana» (RNK:27) | **abajo, fija, a todo el ancho en teléfono** | abre tu mini-perfil | `Rankings.jsx:259-280` |

**Mini-perfil:** ventana centrada por portal, con velo; se cierra con ✕ (aria «Cerrar», TES:597) o tocando fuera. Muestra:
- avatar, nombre y corona (aria «Jugador Premium», TIE:150);
- país;
- «Los grandes maestros» con «Puesto {n} · {p} puntos» (TES:599);
- «Las grandes fortunas» con «Puesto {n} · {s} Heptacoins» (TES:600).
- En el tuyo, además: «Correo» (TES:602) completo, «Solo lo ves tú.» (TES:603) y el botón «**Editar**» (TES:604), que lleva a Perfil.
- Enseña siempre las cifras de «De siempre» (`docs/AJILEI_Rankings_v1.4.md:295`).

**Reglas de los rankings**
- **Maestros: solo cuenta ganar manos.**
  - Contra las IAS: Básico 1, Avanzado 2, Pro 3 (`supabase/migrations/20261024191731_rnk1a_libro_puntos.sql:51-62`; `niveles.js:21/28/35`).
  - Contra personas: sentados + 3 (`noc1_noche.sql:443`; `src/lib/puntos.js:58`).
  - AJILEI de 51: +1; de 52: +2 (rnk1a:67-75).
  - Noche: ×2 entre personas.
  - Perder no resta.
- **Fortunas:**
  - «De siempre»: el saldo.
  - «Esta semana»: lo que entró en bruto, sin el bono (Rankings v1.4 §5).
- **La semana:** de lunes 00:00 a lunes 00:00 de Chicago, calculada por el servidor (`supabase/migrations/20261128150000_rnk2_semana.sql:71-79`).
- **Corona:** = **Premium** (TIE:117, TIE:150), decidido por el servidor (`es_premium`).

### B1.4 · Perfil (`src/screens/Perfil.jsx`)

| Elemento | Rótulo exacto | Dónde está | Qué hace | Origen |
|---|---|---|---|---|
| Título | «Perfil» (TES:631) | cabecera | — | `Perfil.jsx:275` |
| Cabecera | avatar grande, nombre (+ corona), bandera y lugar | arriba, centrada | no se toca | `Perfil.jsx:211-226` |
| Fila 1 | «**Avatar**» (TES:632) | 1.ª | rejilla: la inicial y luego los comprados. Tocar uno lo pone en uso; el que está en uso abre su vitrina; las celdas «+» (aria «Avatares en la tienda», TES:668) abren Avatares en la tienda | `Perfil.jsx:62-91, 236-240` |
| Fila 2 | «**Nombre de usuario**» (TES:633); «Próximo cambio: {fecha}» (TES:667) | 2.ª | editor «Cambiar nombre» [JSX] (`Bautizo.jsx:183`) | `Perfil.jsx:241-248` |
| Fila 3 | «**De dónde eres**» (TES:634); «Sin elegir» (TES:666) | 3.ª | buscador «Busca tu país» (TES:669); «Prefiero no decirlo» (TES:672); Venezuela abre sus 24 estados | `Perfil.jsx:111-206, 249-256` |
| Fila 4 | «**Correo**» (TES:635), enmascarado | 4.ª | «Cambiar correo» (TES:637) | `Perfil.jsx:259-270` |

**Cambio de nombre**
- Regla: «De 6 a 15 letras, números o _, sin espacios» [constante en `src/screens/bautizoCore.js:18`].
- Ventana de confirmación: «¿Cambiar tu nombre a {nombre}?» (TES:682) · «Después de este cambio no podrás cambiar tu nombre durante 30 días.» (TES:683).
- Servidor: `interval '30 days'` (`supabase/migrations/20261030013000_cfg1b_perfil.sql:115`) y la comprobación `nombre_libre`: formato, no vedado y no usado, sin distinguir mayúsculas (.sql:175-188).
- Cambiar solo mayúsculas no gasta el freno (.sql:146-148).
- Errores [JSX, `src/hooks/useAuth.js:119-121`]:
  - «Ese nombre ya está tomado»
  - «Ese nombre no está permitido — prueba otro»

**Cambio de correo**
- Dos códigos, uno a cada correo («Te llegarán dos códigos, uno a cada correo.», TES:641).
- Vencen a los 10 min (TES:647; `correoCore.js:14`) y hay que esperar 60 s entre envíos (`correoCore.js:17`).

**País**
- Solo se muestra: en el perfil, en las filas de Rankings, en el mini-perfil y como bandera en el ⚙.
- **Para nada más** (Configuración v1.5 §12.5). Ranking por país: no existe.

### B1.5 · Sala de espera (`src/screens/SalaEspera.jsx`) y sus pantallas previas

**Camino:** «Jugar contra jugadores» → **SalaOpciones** («Jugar contra jugadores», TES:108). Desde ahí:
- «¿Te invitaron? Pega tu código» (TES:109), con el campo «AJ-» [JSX] y «Entrar» (TES:110);
- o «Mesas formándose ahora» (TES:112), con «Unirme» (TES:124);
- o «**Armar una mesa**» (TES:130).

**ArmarMesa** tiene estas filas:
- «Jugadores» (TES:135): 2 · 3 · 4 · 5;
- «Apuesta HC por mano» (TES:136): 50 · 100 · 200 · 500 · 1.000 · 2.000 · 5.000 (`salas.js:43`);
- «Entrada» (TES:143): ×15 o ×50 (`salas.js:61`);
- «Ritmo» (TES:140): «Normal» / «Rápido»;
- «¿Cómo la llenamos?» (TES:137): «**Privada**» (TES:145, «Con código para compartir. Solo entra quien lo tenga.», TES:146) o «**Abierta**» (TES:147, «Visible para todos. Entra quien quiera.», TES:148).

El botón dice «Crear mesa privada» (TES:154), «Abrir mesa» (TES:155) o «Unirme a esa mesa» (TES:156).

| Elemento (Sala de espera) | Rótulo exacto | Dónde está | Qué hace | Origen |
|---|---|---|---|---|
| Título | «Mesa de {n} · {hc} HC por mano» (TES:188) | cabecera | — | `:559-561` |
| Subtítulo | «Eres el anfitrión · {tipo}» (TES:189) / «Anfitrión: {anf} · {tipo}» (TES:190); tipo «Privada»/«Abierta» (TES:191-192) | bajo el título | — | `:465-470` |
| Casa | aria «Volver al inicio» | cabecera der. | va al lobby **sin cancelar** la mesa | `:566-574` |
| Código (privada) | «**Código de invitación**» (TES:193), `AJ-XXXX` y copiar (aria «Copiar el código», TES:194) | 1.ª fila, izq. | copia el código | `:580-607` |
| Abierta | «Mesa abierta · visible para todos» (TES:196) | misma caja | — | `:584-588` |
| Compartir | «**Compartir**» (TES:197) | 1.ª fila, der.; oculto en la abierta | hoja de compartir del sistema con «Ven a jugar AJILEI conmigo: mesa de {n} a {hc} HC. Entra por aquí: {url}» (TES:198) y el enlace `https://ajilei.io/?sala=AJ-XXXX` | `:608-611`; `salaEsperaCore.js:195-200` |
| Óvalo | reloj «M:SS» y «{x}/{n} sentados» (TES:199) / «¡Mesa completa!» (TES:220) | centro | — | `:628-638` |
| Sillas | nombre o «Libre» (TES:202); «Tú» (TES:201) / «Anfitrión» (TES:200) | alrededor del óvalo | una silla ocupada abre el mini-perfil | `:644-693` |
| Anfitrión | «**Jugar ya**» (TES:203) · «Se juega con los que estén sentados» (TES:204) / «Hacen falta al menos 2» (TES:205) | abajo, centrado | arranca la partida | `:505-519` |
| Invitado | «Esperando al anfitrión…» (TES:206) · «Puedes salir cuando quieras; tu silla queda libre» (TES:208) | abajo | — | `:520-526` |
| Salir | «Salir de la mesa» (TES:207) | bajo la acción | el anfitrión confirma: «¿Cancelar la mesa?» (TES:209) | `:713-744` |

**Reglas de la sala**
- **Cuándo empieza:**
  - mínimo **2** jugadores, y solo el anfitrión con «Jugar ya»;
  - reloj de **5:00 en la privada y 3:00 en la abierta** (`supabase/migrations/20261113150000_mespvp_sub7a_duracion_sala.sql:31-32`; `salas.js:152`);
  - al llegar a cero, arranca con ≥2 y se cierra con <2;
  - con la mesa llena, el reloj baja a **10 s** y arranca sola (`mot1_dinero.sql:791`; `salas.js:167`).
- **Si alguien se va:**
  - el invitado libera su silla y se le **devuelve la entrada**;
  - si se va el anfitrión, la mesa se **cancela para todos** y se devuelven las entradas (sub7a:146-161).
  - Ya en partida: «¿Dejar la mesa?» / «Si sales, tu asiento queda abandonado y cobras tu pila al cerrar la mano.» (PVP:24-26).
- **Límite de códigos:** más de 5 intentos por minuto da «Demasiados intentos» (TES:258).

### B1.6 · Hoja del ⚙ («Configuración», TES:47)

**Posición:** tarjeta colgada bajo el ⚙, pegada **arriba a la derecha**, con un velo oscuro que cubre toda la pantalla (`src/styles/hojaMarco.css:36-72`).

**Desde dónde se abre:** **11 pantallas**:
- Lobby, SalaEspera y PartidaPvP;
- las 8 de `PantallaChips`: Rankings, Perfil, SalaOpciones, ArmarMesa, RetarIAS, Tienda, ComoSeJuega e IndiceTemas.

La mesa contra las IAS no tiene ⚙.

| # | Fila | Rótulo exacto | Qué hace | Origen |
|---|---|---|---|---|
| 1 | Cuenta | avatar, nombre, bandera, correo enmascarado, «›» | **abre el Perfil** (no hay rótulo «Editar perfil») | `HojaContenido.jsx:146-168` |
| 2 | **Sonido** | «Sonido» (TES:48) + «Sí»/«No» (TES:58-59) | enciende o apaga el sonido (mismo estado que el ⋮) | `:176-184` |
| 3 | **Tapetes** | «Tapetes» (TES:695) + «{nombre} · {tono}» (TES:699) | Tienda en Tapetes. En la sala y en la partida: «Disponible fuera de la mesa» (TES:701) | `:190-206` |
| 4 | **Idioma** | «Idioma» (TES:49) · «Español» (TES:60) · «Pronto» | toast «Pronto». Hoy solo `['es']` (`textos.js:34`) | `:208-212` |
| 5 | **Enviar sugerencia** | TES:50 | despliega `soporte@ajilei.io` (`src/config/soporte.js:7`) con «Escribir correo» (TES:61; `mailto:` con el asunto «Sugerencia · AJILEI {version}», TES:63) y «Copiar correo» (TES:62). **No hay formulario** | `:214-246` |
| 6 | **Cerrar sesión** | TES:51 | cierra la sesión y lleva a la Portada | `:248-250` |
| 7 | **Acerca de** | TES:52 | despliega «AJILEI {version} · {commit}» (TES:66), «by HEPTACREATION» [JSX] y créditos | `:252-283` |
| 8 | **Eliminar cuenta** (en rojo) | TES:53 | ventana «Eliminar tu cuenta» (TES:73): escribir «ELIMINAR» (TES:77-78) → «Eliminar mi cuenta» (TES:80). Con una mesa abierta: «Cierra o abandona tu mesa primero» (TES:84) | `:287-296` |

**Cómo saber si la hoja está abierta**
- Cada pantalla guarda su propio `hojaAbierta`.
- La hoja pone o quita la clase **`body.lobby-hoja-abierta`** (`HojaConfiguracion.jsx:116, 121`), que sirve de señal global (B6).

### B1.7 · Mesa (solo como fuente de reglas)

**El ⋮** (title «Utilidades» [JSX], `UtilitiesMenu.jsx:106`)
- Solo iconos. El rótulo de cada entrada es su `title`/`aria-label`.
- **Contra las IAS, 5 filas** (`src/config/menuEntradas.js:83-104`):
  1. «Sonido» [JSX];
  2. «Reacciones» [JSX];
  3. «**Partida rápida**» (TES:389), con pastilla «Sí»/«No»;
  4. «**Cómo se juega**» (TES:41);
  5. «**Mano actual**» (TES:391-394).
- **Contra personas, 4 filas:** sin «Partida rápida». Se añade la moneda «Recargar» (TES:464) cuando aplica.
- **En la guiada:** sin «Cómo se juega».

**El signo «?»**
- **No hay un «?» suelto en la mesa.** Es el icono de la fila «Cómo se juega» del ⋮, un círculo con «?» (`UtilitiesMenu.jsx:72-80`). «Mano actual» también lleva un «?» sobre una carta (`:24-49`).
- Qué abre, según la fase (`src/guia/capitulos.js:271-277`):

| Fase | Se abre |
|---|---|
| Reparto o barajado | capítulo 3 «Cómo va una mano» |
| Apuesta | capítulo 5 «Apostar, pasar, retirarse» |
| Descarte | capítulo 3, en el paso del descarte |
| Revelación o pago | capítulo 4 «Cómo se gana y cómo se pierde» |
| Fuera de mano | el índice «Aprender por tema» |

- Contra las IAS **la mesa se congela** mientras está abierto (`GameTable.jsx:467-474`).
- Entre personas el reloj sigue, con la nota «Tu reloj sigue corriendo.» (TUT:124).

**Reacciones**
- **12 frases fijas, sin texto libre** (`src/config/reacciones.js:22-38`), por ejemplo «¡Ajilei! ♠️» y «Suerte la próxima 🤝».
- Contra las IAS: una burbuja a la vez y **5 s** de espera (`reacciones.js:87`). No hay código que haga reaccionar a las IAS.
- Entre personas: las ven todos y hay un freno de **10 s** por jugador (`mensajesMesaCore.js:17`).

**Pastilla M / P / T** [JSX] (`OpponentPanel.jsx:80-95`; `GameTable.jsx:2047-2051, 2753-2775`)

| Letra | Significa |
|---|---|
| **M** | **Mano**: habla primero y gana los empates |
| **P** | **Pie**: el asiento anterior a la Mano; tiene el mazo y baraja |
| **T** | **Turno**: a quién le toca, solo en las fases de apuesta |

Los rivales llevan la letra sola en la vista compacta; tu barra lleva siempre la palabra completa.

**Reloj del turno**
- **20 s** para apostar y para descartar, en todos los niveles (`src/config/esperas.js:15`), con aviso rojo a ≤ 5 s.
- **Al agotarse, contra las IAS:** pasa si es legal; si no, se retira. En el descarte no descarta. No hay expulsión (`GameTable.jsx:980-986`).
- **Al agotarse, entre personas:** pasa o se retira (`src/arbitro/partida.js:585-588`).
  - Desde el **2.º** vencimiento seguido, los demás ven «Ausente» (PVP:11) y tú lees «1 turno más y saldrás de la mesa» (PVP:42).
  - Al **3.º** sales de la mesa y cobras tu pila (`esperas.js:85-86`; las dos cifras están marcadas «provisional»).
- **En la guiada no hay reloj.**

**«Mano actual»**
- Desglose de tu mejor palo, con tus cartas (`ManoActual.jsx:79-92`). Solo se puede usar en las fases de apuesta y descarte.
- **20 gratis de por vida** (`src/config/consultas.js:14`). Después se paga **por mano**: Básico 100 · Avanzado 200 · Pro 300 · contra personas 500 HC (`consultas.js:15`).
- Se paga del saldo y el reloj no se para.

**«Partida rápida»**
- Interruptor **solo contra las IAS**. Hace más rápidos (×0,5) el vuelo de las cartas del reparto y las esperas del segundo reparto (`src/lib/partidaRapida.js:20`).
- No toca el barajado, las IAS, el reloj ni la revelación.
- Entre personas no existe: ahí el anfitrión elige «Ritmo».

**Niveles y modos**
- «Básico» · «Avanzado» · «Pro» (`src/config/niveles.js:17, 26, 33`), en la fila «Reto» (TES:283) de «Retar a las IAS».
- Apuestas: 50–250 · 100–500 · 200–1.000 (`niveles.js:22, 29, 36`).
- Mesas de 2 a 5 jugadores. El comodín (7 de Oros) solo juega en las de 4 y 5.
- **Botón para sentarse:** «Sentarme a la mesa» (TES:314).

**Cómo se gana una mano** (TUT:130-167; `docs/AJILEI_Tutorial_v1.5.md:12-29`)
- Baraja española de 40 cartas.
- Valores: el As vale 11; el 6 vale 6 y el 7 vale 7; todo lo demás, 10.
- **Solo suman las del mismo palo**: cuenta tu mejor palo.
- **AJILEI** = As y cuatro de diez del mismo palo = 51, y gana en seco. En la mesa de 5, el 52 con el 7 de Oros.
- Sin AJILEI gana la suma más alta. En un empate gana **la Mano**.
- Si todos se retiran menos uno, ese gana sin enseñar.

---

## 3 · B2 · Verificación de los bancos (§8.2)

| Pregunta | Veredicto | Nota |
|---|---|---|
| **Lobby** | | |
| ¿Cómo se juega contra las IAS? | existe tal cual | «Jugar contra las IAS» (TES:34) → «Retar a las IAS» |
| ¿Cómo juego con mis amigos? | existe con otro nombre | «Jugar contra jugadores» (TES:35) y la mesa «Privada» con «Código de invitación» / «Compartir». No hay lista de amigos |
| ¿Qué es la partida guiada? | existe tal cual | «Partida guiada» (TUT:35), dentro de «Cómo se juega» |
| ¿Qué son los HC? | existe tal cual | «HC»; forma larga «Heptacoins» |
| ¿Cómo consigo HC gratis? | existe tal cual | videos (500, 8/día), constancia (500 cada 3 días), guiada (2.000/1.000), jugar. El bono de 2.500 es automático y solo una vez |
| ¿Qué hay dentro de las configuraciones? | existe con otro nombre | la hoja se llama «**Configuración**» (singular, TES:47) |
| ¿Qué puedo comprar en la tienda? | existe tal cual | cinco estantes. Packs y Premium, «Pronto» |
| ¿Qué es La Noche de AJILEI? | existe con otro nombre | «**La Noche**» / «Noche ×2». «de AJILEI» no aparece. **Nace apagada**: si está apagada no hay franja (→ D-6) |
| ¿Qué significan los tres círculos de arriba? | existe tal cual | ficha de constancia «n/3», arriba entre la píldora y el ⚙. Las llenas son monedas, no círculos. Solo en el lobby |
| ¿Cómo funcionan los rankings? | existe tal cual | «Rankings» (TES:39), abajo a la izquierda |
| **Reglas y mesa** | | |
| ¿Cómo se gana una mano? | existe tal cual | capítulo 4 «Cómo se gana y cómo se pierde» |
| ¿Qué es «Mano actual»? | existe tal cual | ⋮, de pago tras 20 gratis |
| ¿Para qué sirve «Partida rápida»? | existe tal cual | solo contra las IAS |
| ¿Qué pasa si se me acaba el tiempo del turno? | existe tal cual | 20 s. Contra las IAS pasa o se retira; entre personas, además la ausencia 2/3 (provisional) |
| ¿Qué significan las letras M, P y T? | existe tal cual | Mano · Pie · Turno [JSX] |
| ¿Para qué sirven las reacciones en la mesa? | existe tal cual | «Reacciones», 12 frases fijas |
| ¿Para qué sirve el signo de interrogación de la mesa? | existe con otro nombre | no hay un «?» suelto: es la fila «**Cómo se juega**» del ⋮, cuyo icono es un círculo con «?». Propuesta: «¿Qué es "Cómo se juega" en el ⋮ de la mesa?» (→ D-5) |
| **Tienda** | | |
| ¿Qué estantes tiene la tienda? | existe tal cual | Monedas · Premium · Avatares · Tapetes · Reversos |
| ¿Cómo funcionan los videos gratis? | existe tal cual | tarjeta «GRATIS» en Monedas (y en Retar), +500 HC, 8 al día |
| ¿Cómo cambio el tono de un tapete? | existe tal cual | «Claro / Medio / Oscuro» en la vitrina; **solo 3 tapetes** tienen tonos |
| ¿Qué diferencia hay entre un avatar estático y uno animado? | existe tal cual | «Estático» / «Animado»: 12.000 / 30.000 (mejora 18.000) |
| ¿Qué incluye Premium? | existe tal cual | cuatro beneficios (TIE:115-118); planes con «Pronto» |
| ¿Cómo puedo pagar los packs de monedas? | existe tal cual | los cuatro con «Pronto»: «muy pronto» |
| ¿Dónde veo lo que ya compré? | existe con otro nombre | no hay inventario. «Usar» / «✓ En uso» / «Comprado» en la tienda, la fila «Tapetes» del ⚙ y los avatares en el Perfil |
| **Rankings** | | |
| ¿Cómo funcionan los rankings? | existe tal cual | — |
| ¿Qué diferencia hay entre «De siempre» y «Esta semana»? | existe tal cual | RNK:12-13. Abre en «Esta semana» |
| ¿Qué son los grandes maestros y las grandes fortunas? | existe con otro nombre | «**Los** grandes maestros» / «**Las** grandes fortunas» (TES:573-574) |
| ¿Cómo subo de posición? | existe tal cual | ganar manos (Maestros); saldo o ingresos de la semana (Fortunas) |
| ¿Qué significa la corona junto a un nombre? | existe tal cual | Premium (TIE:150). Premium no se puede comprar hoy (→ D-5) |
| **Perfil** | | |
| ¿Cómo cambio mi nombre de usuario? | existe tal cual | «Nombre de usuario» → «Cambiar nombre»: 30 días y nombre libre |
| ¿Cómo cambio mi avatar? | existe tal cual | fila «Avatar»; se compran en la tienda |
| ¿Cómo cambio mi correo? | existe tal cual | fila «Correo» → «Cambiar correo» (dos códigos) |
| ¿Para qué sirve el país en mi perfil? | existe con otro nombre | la fila es «**De dónde eres**» (TES:634); solo sirve para mostrarse |
| **Sala de espera** | | |
| ¿Cómo invito a alguien a mi mesa? | existe tal cual | «Código de invitación» + «Compartir» (solo en la privada) |
| ¿Cuándo empieza la partida? | existe tal cual | «Jugar ya» (≥2) o al acabar el reloj 5:00/3:00; llena, 10 s |
| ¿Qué pasa si alguien se va de la mesa? | existe tal cual | silla libre y entrada devuelta; el anfitrión cancela para todos |
| ¿Qué diferencia hay entre una mesa abierta y una privada? | existe con otro nombre | «Privada» / «Abierta» (TES:145-148), elegidas en «Armar una mesa» |
| **Configuraciones** | | |
| ¿En cuántos y cuáles idiomas está el juego? | existe tal cual | «Idioma · Español · Pronto»: solo español |
| ¿Cómo apago el sonido? | existe tal cual | «Sonido» Sí/No (⚙ y ⋮) |
| ¿Cómo edito mi perfil? | existe con otro nombre | no hay «Editar perfil»: se toca la **cabecera de la cuenta** de la hoja (avatar, nombre, ›) |
| ¿Cómo cambio el tapete de la mesa? | existe con otro nombre | la fila «**Tapetes**» lleva a la tienda |
| ¿Cómo envío una sugerencia? | existe tal cual | «Enviar sugerencia» → correo `soporte@ajilei.io` |
| ¿Dónde veo la versión del juego? | existe con otro nombre | dentro de «**Acerca de**» |
| ¿Cómo cierro sesión? | existe tal cual | «Cerrar sesión» |
| ¿Cómo elimino mi cuenta? | existe tal cual | «Eliminar cuenta» (escribir «ELIMINAR») |

**Ninguna pregunta cae en «no existe hoy».** Las que llevan otro nombre solo piden ajustar el rótulo o el corpus (→ D-5).

---

## 4 · B3 · Dónde va la burbuja

### Cómo se midió
- **Sonda:** guion efímero en el scratchpad (`…/scratchpad/b3/sonda.mjs`, fuera del repo), con `playwright-core` y Edge.
- **Lobby, Tienda (Tapetes), Rankings, Perfil y la hoja ⚙ abierta en el lobby:** `vite preview` en 4173, tras `npm run build`, con la sesión simulada de `contextoCap` (`scripts/cap/capMesa.mjs`): perfil y RPC falsos, 0 peticiones a la red real.
- **Sala de espera:** solo se puede fabricar con los estados simulados `?sal=espera-anfitrion` / `?sal=espera-invitado`, en `npm run dev` 5173 con bypass (CLAUDE.md: los estados `?x=` van en 5173).
- **Qué se midió:**
  - cada elemento interactivo y cada elemento fijo o pegajoso en el 40 % inferior;
  - si un disco de **58 px a 12 px** de los bordes choca con algún interactivo, en cada esquina;
  - lo mismo tras desplazar al final cada zona desplazable.
- **Tamaños:** 1920×1080, 1366×768, S25 vertical 412×915, S25 horizontal 915×412, 390×844 y 360×640.
- **Resultado:** 42 casos medidos, 0 fallos.
- **Antes de medir:** se cerró con «Ahora no» la oferta de la guiada del primer login, que tapa el lobby.

### Resultado (choque del disco de 58 px a 12 px; «libre» = no tapa ningún interactivo)

| Pantalla | 1920×1080 / 1366×768 | S25 vertical 412×915 | 390×844 | 360×640 | S25 horizontal 915×412 |
|---|---|---|---|---|---|
| **Lobby** | libre en las dos | **choca en las dos**: la `lob-nav` ocupa todo el ancho (y 843–900) | choca en las dos (nav y 775–831) | choca en las dos (nav y 574–627) | libre en las dos (nav centrada, x 210–705) |
| **Tienda (Tapetes)** | libre (1366: desplaza 75 px, libre al final) | izq. choca con un precio; **der. libre** (desplaza 8 px) | choca en las dos al principio; **der. libre al final** (desplaza 43) | choca en las dos; **der. libre al final** (desplaza 173) | libre (desplaza 493) |
| **Rankings** | libre | **choca en las dos**: banda «Tu posición» fija a todo el ancho (y 845–901) | choca en las dos (banda y 774–830) | choca en las dos (y 571–627) | izq. choca con la banda; **der. libre** |
| **Perfil** | libre | libre | libre | libre (la fila «Correo» empieza en y 369) | libre |
| **Sala de espera** (anfitrión e invitado) | libre (CTA centrado) | libre | libre | libre | libre (la zona desplaza 149 px; libre arriba y al final) |
| **Hoja ⚙ abierta** (sobre el lobby) | libre | igual que el lobby (la hoja no baja hasta el pie) | igual que el lobby | igual que el lobby | **der. choca** con «Enviar sugerencia», «Cerrar sesión» y «Acerca de» (y al desplazar, con «Eliminar cuenta»); izq. libre |

Datos medidos que sostienen la propuesta, en px CSS desde arriba:

| Obstáculo | S25 vertical | 390×844 | 360×640 |
|---|---|---|---|
| Borde superior de la `lob-nav` | 843 | 775 | 574 |
| Borde superior de la banda «Tu posición» de Rankings | 845 | 774 | 571 |

En la **sala de espera a 360×640**:
- el CTA «Jugar ya» ocupa x 65–295, y 517–561;
- «Salir de la mesa» ocupa x 124–237, y 585–625.

### Propuesta (para la lámina; no es decisión)

**Esquina inferior DERECHA, disco de 58 px, a 12 px del borde derecho.** La altura depende de la pantalla:

| Pantalla y orientación | Separación del fondo (`bottom`) | Por qué |
|---|---|---|
| PC (1920/1366), S25 horizontal: todas | 12 px (en PC lo que fije la lámina, p. ej. 16–24) | las esquinas están libres |
| Teléfono vertical: Perfil, Sala de espera, Tienda | 12 px | libres; en la Tienda, ver D-2 |
| Teléfono vertical: **Lobby** | **sobre la barra inferior**: alto de la `lob-nav` + 8 → **80** (S25) · **77** (390×844) · **74** (360×640) | la barra ocupa todo el ancho |
| Teléfono vertical: **Rankings** | **sobre la banda «Tu posición»** + 8 → **78** (S25) · **78** (390×844) · **77** (360×640) | la banda ocupa todo el ancho |

**Comprobaciones de la propuesta**
- **Lobby a 360×640:** el disco quedaría en x 290–348, y 508–566. No toca «Jugar contra jugadores» (x 65–295, y 384–428).
- **Franja de La Noche:** **no se pudo medir**, porque nace apagada y en la sesión simulada no se pinta. Va centrada bajo los CTA y es texto, no un botón. La lámina debe medirla encendida.
- **Una altura única de ~80 px en todo teléfono vertical NO sirve:** en la sala de espera a 360×640 el disco (x 290–348, y 502–560) pisaría 5 px el «Jugar ya» (x ≤ 295, y 517–561).
- **Alternativas sin decidir:**
  - (a) altura por pantalla, como en la tabla;
  - (b) altura única con margen derecho de 8 px. Deja el disco a 1 px del CTA a 360: demasiado justo;
  - (c) esquina izquierda. Tiene los mismos obstáculos en el lobby y Rankings, y peores en la Tienda (los precios de la columna izquierda).

**Riesgos que la lámina debe cerrar**
1. **Contenido que se desplaza bajo la burbuja**: la cuadrícula de la Tienda y la lista de Rankings. Al desplazar, el disco tapará tarjetas o filas mientras pasan (→ D-2).
2. **Zonas ancladas que no se midieron:**
   - el botón «Comprar» de la vitrina de la Tienda, abierto con un artículo;
   - los toasts de la zona del pie (`PantallaChips.jsx:207-209`);
   - el botón anclado de SalaOpciones y ArmarMesa (IOS-1e), si Mia vive ahí (→ D-3).
3. **Áreas seguras:** `viewport-fit=cover` está activo en la app instalada de Android (PAN-2, INV-45). El `bottom` debe sumar `env(safe-area-inset-bottom)`.
4. **Transitorios** (doctrina O1, peor caso): la etiqueta «¿Te ayudo?» debe ir en capa flotante y no mover nada; el toast del lobby (`lob-toast`) sale sobre la barra.
5. **Hoja ⚙ abierta:**
   - su velo cubre toda la pantalla, así que la burbuja debe ir por encima del velo para abrir el banco «Configuraciones»;
   - en horizontal, la esquina derecha choca con las filas de la hoja (→ D-14).

---

## 5 · B4 · Fuentes del corpus

### Normativos vigentes (los de la versión más alta, en `docs/`)

| Documento | Ruta | Versión y estado |
|---|---|---|
| Tienda | `docs/AJILEI_Tienda_v1.7.md` | sellado; v1.7 del 2026-12-05 (TIE-2, §15 escaparate) |
| Rankings | `docs/AJILEI_Rankings_v1.4.md` | 2026-12-01 (NOC-1) |
| Noche | `docs/AJILEI_Noche_v1.0.md` | 2026-12-01 |
| Configuración | `docs/AJILEI_Configuracion_v1.5.md` | 2026-11-03 (VIS-1) |
| Menú de utilidades | `docs/AJILEI_Menu_Utilidades_v1.7.md` | 2026-10-31; **delta** sobre la v1.6, que sigue mandando en Partida rápida y Mano actual |
| Pasarelas | `docs/AJILEI_Pasarelas_v1.0.md` | 2026-11-15, sellado (existe, aunque el pago aún no) |
| Reglas de apuestas | `docs/AJILEI_APU-1_Reglas_v1.12.md` | 2026-11-14 |
| Reglas de economía | `docs/AJILEI_ECO-1_Reglas_v1.3.md` | 2026-10-13 |
| Modos y asistencia | `docs/AJILEI_Modos_y_Asistencia_v1.1.md` | 2026-08-15 (con v1.0 de base) |
| Motor y contrato PvP | `docs/AJILEI_MOT-1_Contrato_v1.0.md` | el archivo dice v1.0, **por dentro va por la v1.8** (2026-12-03) |
| Reglas de mano | `docs/AJILEI_Reglas_Mano_Congeladas_v1.0.md` | vigente, sin fecha |
| Tutorial (el guion) | `docs/AJILEI_Tutorial_v1.5.md` | 2026-11-23, sellado. Título «Normativo v1.5 · El guion» |
| Tutorial en código | `src/guia/capitulos.js` (10 capítulos, pasos 4·7·7·5·7·4·4·6·5·5) y `src/config/textos.tut.es.js` | coinciden con la v1.5; el código cita una **«v1.6» que no está en `docs/`** |
| Otros que tocan lo visible | Tapetes v1.2, Victory Celebration v1.2, Mensajes de Resultado v1.0, Identidad A v1.1, Sistema de Diseño (el archivo dice v1.2, por dentro va por la v1.3) | — |

**No hay en `docs/` un reglamento escrito para el jugador.** Las reglas legibles están en:
- `textos.tut.es.js` (capítulos 1 a 6, la guiada y su cierre);
- los consejos del video (TES:558-565);
- la tabla de `docs/AJILEI_Tutorial_v1.5.md:12-29`, que está escrita para el equipo.

**Las cifras de dinero no se contradicen:** bono, constancia, video, packs, Premium, tapetes, reversos y avatares coinciden en el documento, en `src/config` y en el SQL.

### Contradicciones entre normativo y app (manda la app; decide el rector)

| Normativo (§) | Dice | App real | Hace o dice |
|---|---|---|---|
| Menú de Utilidades v1.7 §1 (l. 13-24) | 4 filas contra las IAS (64×200) y 3 contra personas | `menuEntradas.js:83-104`; `UtilitiesMenu.jsx:250-261` | **5 y 4**: falta «**Cómo se juega**» (TUT-1 T4). El Tutorial v1.5:217 sí lo recoge |
| Menú v1.6 §3 (l. 62), vigente por el delta | Mano actual contra personas «durmiente hasta MES-PvP» | `consultas.js:15`; INV-75 | ya funciona (500 HC) |
| Configuración v1.5 §1 (l. 39) | el ⋮ tiene Sonido, Reacciones, Partida rápida y Mano actual | ídem | más «Cómo se juega» |
| Configuración v1.5 §12.1 y §12.7 (l. 229-231, 285) | en la fila Avatar, las celdas son huecos y dice «Avatares en la tienda · Pronto» | `Perfil.jsx:53-88`; TES:668 | muestra los avatares comprados y celdas «+»; **sin «Pronto»** |
| Configuración v1.5 §7 (l. 141) | el borde de la cifra «abre la hoja de monedas» | `BarraSuperior.jsx:203-208` | no hay hoja: el «+» abre la Tienda en Monedas |
| Configuración v1.5 §1 / §13 | el ⚙ está en «seis» o «siete» pantallas | B1.6 | **11** |
| ECO-1 v1.3 §11 G3 (l. 92) | el «+» abre «Conseguir monedas» con la fila de paquetes «Pronto» | `App.jsx:1030` | Tienda en el estante Monedas |
| ECO-1 v1.3 §2 (l. 27) | 12 tipos de movimiento | `tie1b_tienda.sql:707-713` | además `recarga_pvp`, `consulta`, `premio_guiada` y `pack` |
| Tienda v1.7 §3 (l. 37-42) | 4 vías gratis | `tut1_guiada.sql:98-102` | hay una 5.ª: el **premio de la guiada** |
| Tienda v1.7 §13.1 (l. 314) | «un solo camino al video» | `RetarIAS.jsx:71-79` | también en Retar (lo avala ECO-1 §11 G3) |
| Tienda v1.7 (l. 9) | remite a ECO-1 v1.2 | — | la vigente es la v1.3 |
| Rankings v1.4 §6.1/§6.8 (l. 226, 233) | el avatar es un hueco con la inicial | `Rankings.jsx:117`; INV-95 | pinta el avatar comprado |
| Rankings v1.4 §6.7 (l. 232, 248) | «Premium (cuando exista)» | `App.jsx:905`; `sumaCore.js:51-56` | Premium existe en el servidor (`mi_premium`) |
| Rankings v1.4 §7.3 (l. 322) | «el país no existe; la tarjeta sale sin país» | `Rankings.jsx:117` | país y estado se pintan |
| Rankings v1.4 §5 y §8.1 (l. 218, 347) | packs «cuando nazca su tipo»; «seis tipos» | `tie1b_tienda.sql:713, 721` | `pack` ya existe; son siete |
| Modos y Asistencia v1.1 §6.1 (l. 305-310), sellado | Mano actual 20/30/50/70 «fichas» | `consultas.js:15`; `cfg1e_mano_actual.sql:107-110` | **100/200/300/500 HC** |
| Tapetes v1.2 (l. 6, 8) | el tapete se elige en un satélite del ⋮ | `menuEntradas.js:22-23` | salió del ⋮: se elige en la Tienda y se llega por la fila del ⚙ |
| MOT-1 Contrato (l. 459 frente a l. 380) | pausa de anuncio de 45 s / 30 s | `esperas.js:74` | 30 s |
| Pasarelas v1.0 (l. 72) | remite a Tienda v1.0 | — | las cifras sí coinciden con la v1.7 |
| Tutorial v1.5 §1.2.1 y §2.2 | un solo texto por paso | `textos.tut.es.js:49-61, 107-109, 279-291` | piezas partidas, variantes `.hueco` y la pastilla de la guiada (notas «v1.6» sin documento) |
| Noche v1.0 | — | — | **sin contradicciones** (solo `noc.dia.manana`, que §6 no nombra) |

Fuera de los normativos, en la app misma:
- **`tut.cap9.p1`** dice «Tu saldo. Toca para ver tus monedas.» (TUT:197), pero la píldora no es un botón: solo lo es el «+».
- La **`lob-nav`** tiene `aria-label` «Configuración» (`Lobby.jsx:273`); parece un error.
- **«7 de Oro»** en el tutorial y **«7 de Oros»** en los consejos (TES:558).

Lo anoto; no se toca.

**Consecuencia para el corpus (§9 del normativo).** Varias fuentes de §9 traen datos viejos: Menú v1.7, Configuración v1.5, Rankings v1.4 y ECO-1 v1.3 §11. Si se copian, Mia hablaría:
- de un ⋮ sin «Cómo se juega»;
- de una hoja «Conseguir monedas»;
- de avatares «Pronto»;
- de un perfil sin país.

→ D-7.

---

## 6 · B5 · El servidor de Mia (diseño, sin código)

### Cómo están hechas las funciones de hoy

**`supabase/functions/eliminar_cuenta/index.ts`**
- Responde a POST y OPTIONS.
- Saca el uid del token con `GET /auth/v1/user` y la llave pública (≈280 ms por llamada, según la sonda de MOT-1).
- Si no hay token, o el token no es de una sesión viva: 401 `sin_sesion`.

**`supabase/functions/partida/index.ts` + `nucleo.js`**
- Verifica el JWT **en local** con `jose` contra `SUPABASE_JWKS`.
- Solo acepta ES256, RS256 o EdDSA, con `aud=authenticated` y las claims `sub` y `exp`.
- El uid sale de `sub` y **nunca del cuerpo** (`nucleo.js:80-101`).
- El nombre de usuario lo lee con el cliente de servicio: `sala_jugadores … profiles(username)` (`index.ts:66-69`; `nucleo.js:147-150`).

**Secretos**
- Solo los que Supabase inyecta: `SUPABASE_URL`, las llaves legadas o nuevas con el patrón `llave()` (`eliminar_cuenta/index.ts:37-46`) y `SUPABASE_JWKS`.
- Se leen con `Deno.env.get`, envuelto en `try`.
- No hay hoy ningún secreto puesto a mano.

**Respuestas**
- JSON `{ ok, motivo, … }` (`partida` añade `ahora` en todas).
- Códigos: 405 método · 401 sin sesión · 409 · 500 `servidor`.
- El error va al registro y **nunca** a la respuesta.

**CORS**
- `eliminar_cuenta`: ajilei.io, www, localhost, 127.0.0.1, la red de casa `192.168.x.x` y `*.trycloudflare.com`.
- `partida`: ajilei.io, www, `localhost:5173`, `localhost:4173` y los túneles, **sin la red de casa**.

**Despliegue**
- `verify_jwt = false` en `supabase/config.toml` (secciones `[functions.eliminar_cuenta]` y `[functions.partida]`).
- Lo hace Victor: `npx supabase functions deploy <nombre> --use-api --remote`.

**El cliente**
- Llama con `supabase.functions.invoke(...)`, más el tope de red de `src/lib/red.js` (`cuentaApi.js:55`, `partidaCliente.js:197`).

### Propuesta: la función `mia`

**Forma de los archivos:** el patrón de `partida`.
- `supabase/functions/mia/index.ts`: el entorno y los clientes.
- `supabase/functions/mia/nucleo.js`: el recorrido puro, que se puede probar con vitest (`scripts/testFuncionMia.test.js`).
- `[functions.mia] verify_jwt = false`.

**Recorrido, en orden:**
1. Solo POST (y OPTIONS).
2. **uid del JWT, verificado en local con JWKS** (`crearVerificador` de `partida`). Sin uid: 401.
3. **Nombre del servidor:** `from('profiles').select('username').eq('id', uid).maybeSingle()`, por columnas (INV-83). Sin perfil (antes del Bautizo): 403. Así Mia nunca se fía de un nombre que mande el cliente (§6.3, §6.8).
4. **Validar el cuerpo** `{ mensaje, historial, primera }`:
   - `mensaje` es texto recortado, con **1 a 300 caracteres**; si pasa de 300, se rechaza con 400 `largo`;
   - `historial` se queda con los **últimos 10** y se normaliza a turnos alternos;
   - cada turno lleva su propio tope (300 los del jugador y el tope de respuesta los de Mia), para que nadie cuele un corpus entero por el historial.
5. **Candados en una sola RPC atómica**, antes de llamar a Claude (§6.2 de este informe): ritmo de 6/min → tope de 40/día → techo general. Si salta uno, `429 { motivo: 'ritmo' | 'tope_dia' | 'techo' }`. El cliente pinta el **texto fijo** de §7.2: no pasa por la IA ni gasta tokens.
6. **Llamada a Claude**, con el SDK oficial `npm:@anthropic-ai/sdk` (Deno lo carga como `npm:`, igual que `@supabase/supabase-js` en `partida`):
   - `model: 'claude-haiku-5-5'`;
   - `system`: un bloque **byte-estable** con la guía de estilo (§5), las reglas (§6) y el corpus, marcado con `cache_control: { type: 'ephemeral' }`;
   - **nada variable en `system`**: ni fecha, ni nombre, ni pantalla. El nombre y la marca «primera respuesta» van en el turno del usuario, después de la parte en caché; si no, cada jugador rompería la caché;
   - `messages` = historial + mensaje;
   - `max_tokens` como tope duro de la respuesta. El largo «unas 150 palabras» se pide en la guía y se ajusta en el paso 7;
   - **el pensamiento cuenta como salida y gasta `max_tokens`**: Haiku 5.5 lo trae activado por defecto, con `effort` por defecto `medium`. Para un chat de 2–3 frases conviene `effort: 'low'` o el pensamiento apagado (Haiku 5.5 lo admite con `effort` ≤ `high`). Se mide en el paso 7 (→ D-11).
7. **Respuesta** `200 { ok: true, texto, ahora }`.
   - `stop_reason: 'refusal'`: Haiku 5.5 **no tiene reserva en el servidor**. Se devuelve `{ ok:false, motivo:'rechazo' }` y el cliente pinta un texto fijo que lleva a soporte.
   - Error de la API (timeout, 5xx o 429 de Anthropic): `503 { motivo:'mia_no_disponible' }`.
   - En el registro solo van el prefijo del uid, los códigos y `usage`: **nunca el texto** (§7.1).
8. **Secreto:** `ANTHROPIC_API_KEY`, leída con `Deno.env.get`. La pone **Victor** como secreto de Supabase (`npx supabase secrets set … --remote`), fuera del chat y del repo (§7.4). Sin ella, la función responde 500 `servidor` y lo deja en el registro, como hoy con las llaves que faltan.
9. **CORS:** la lista de `eliminar_cuenta`, que incluye la red de casa para el S25 contra preview (→ D-13).

### El contador diario sin texto (migración nueva, patrón de las existentes)

**El patrón de partida es `boletos_video` y `intentos_dinero`:**
- RLS activo y **cero políticas**;
- funciones `security definer` con `set search_path = ''`;
- el día de Chicago con `public.dia_chicago(now())` (`eco1a_libro.sql:342-347`), el mismo «hoy» que el video y la constancia;
- los topes en una función `immutable`, en un solo sitio, como `limite_dinero` (`eco1g_video.sql:100-112`);
- los Grupos A/B de verificación comentados y la nota «CORRIDA REAL · pendiente».

**Propuesta** (`supabase/migrations/2026XXXX_asi1_mia.sql`):
- **`public.mia_uso`** (`jugador_id uuid references profiles(id) on delete cascade`, `dia date`, `n integer not null default 0`, `primary key (jugador_id, dia)`): el contador diario por jugador. **Sin texto.** Eliminar la cuenta lo borra en cascada (INV-71).
- **`public.mia_intentos`** (`jugador_id`, `en timestamptz`), con índice `(jugador_id, en)`: solo marcas de tiempo, para el ritmo por minuto. Se purga lo que tenga más de 1 h, como `contar_intento_dinero` (`eco1a_libro.sql:361-390`). **Sin texto.**
- **`public.mia_limites()`**: `immutable`; devuelve 40 / 6 / techo general.
- **`public.mia_contar(p_uid uuid)`**: `security definer`. **`revoke` de public, anon y authenticated; solo `service_role`**. Hace falta porque `contar_intento_dinero` usa `auth.uid()`, que vale `null` cuando llama la función con la llave de servicio.
  - En una transacción: purga, anota el intento, cuenta el minuto, hace `insert … on conflict do update set n = n + 1 returning n` del día y suma el techo general del día (`sum(n)` de `mia_uso` del día, con el índice de la PK).
  - Devuelve `'ok' | 'ritmo' | 'tope_dia' | 'techo'`.
  - **Sin `raise`**: la anotación debe confirmarse también cuando se rechaza (la misma lección de `contar_intento_dinero`).
- **`public.mia_devolver(p_uid)`** (opcional): resta 1 al día si Claude falla por su lado (→ D-12).

**Sobre §7.1:** ninguna tabla guarda texto. `mia_intentos` guarda horas, no contenido. Para que el normativo no diga «solo un contador», el corpus de privacidad debe decirlo así: «un contador y la hora de cada mensaje, sin su texto».

### Corpus en caché
- **Dónde:** un archivo del repo junto a la función, `supabase/functions/mia/corpus.md` (o `.js` que lo exporte), aprobado por Victor (§9). Viaja con el despliegue y es **idéntico al byte** en cada llamada, que es la condición del acierto de caché.
- **Mínimo cacheable de Haiku 5.5:** 512 tokens. El corpus será mucho mayor, pero debe quedar **por debajo de 100K tokens de prompt**: por encima, Haiku 5.5 pasa a la tarifa de USD 0,50 / 2,50.
- **Precios (referencia de la API, consultada en sesión):** coinciden con §7.3: USD 0,10 de entrada, 0,50 de salida, lectura de caché 0,1× = 0,01. La escritura en caché cuesta **1,25×** con TTL de 5 min y **2×** con TTL de 1 h.
- **TTL:** con tráfico continuo (mensajes a menos de 5 min unos de otros) basta el de 5 min, porque cada lectura lo renueva. Con huecos largos, se valora el de 1 h. Se decide con el tráfico medido en el paso 7.
- **Comprobación:** `usage.cache_read_input_tokens` > 0 desde la segunda llamada; queda en el registro sin texto.
- **Versión del corpus:** cada cambio del corpus es un despliegue de la función. Así lo pide el mantenimiento de §9: «actualizar el corpus de Mia» al cierre de cada campaña.

---

## 7 · B6 · El cliente

### Montaje
- **El punto natural es `conVideo` de `src/App.jsx:1029-1034`**, el marco que ya envuelve **exactamente** las pantallas con barra:
  - lobby, `retar-ias`, `sala-opciones`, `armar-mesa`, `sala-espera`, `perfil`, `rankings`, `tienda` y `como-se-juega` (con su índice);
  - ver `App.jsx:1037-1039, 1052-1319`.
- **Fuera del marco**, por construcción, quedan `table` (mesa IA), `partida-pvp`, `guiada`, `ruta`, `capitulo` y `sumamente`, y toda la Portada y el Bautizo (la cascada no llega a `COMPLETO`).
- Un `<Mia pantalla={screen} … />` hermano de `{pantalla}` dentro de `MarcoVideo` **no se desmonta al pasar de una pantalla con barra a otra**: la forma del árbol es la misma, igual que el video (`MarcoVideo.jsx:10-16`).
- **Ni `App.jsx` ni `MarcoVideo.jsx` son protegidos** (lista v1.9: los 7 son motor, IA, mazo, `seatLayouts`, `opponentPanel.css`, `gameTable.css` y `pozos`).
- **Ningún óvalo se toca:** la burbuja es una capa `position: absolute` anclada al contenedor raíz (regla de CLAUDE.md).
- **En qué pantalla está el jugador:** `screen` de `App` → banco: `lobby` → Lobby + «Reglas y mesa»; `tienda`; `rankings`; `perfil`; `sala-espera`. Las demás pantallas con barra están fuera de §1 (→ D-3).
- **Si la hoja del ⚙ está abierta:** la hoja ya pone o quita **`body.lobby-hoja-abierta`** (`HojaConfiguracion.jsx:116, 121`). Mia la lee con un `MutationObserver` sobre `document.body` (`useSyncExternalStore`). Así se **evita tocar las 11 pantallas** que montan la hoja y la propia hoja (→ D-15).

### La mesa
- **Mia no aparece nunca en la mesa:** lo garantiza el sitio del montaje (fuera de `conVideo`).
- **Vigilante propuesto:** una prueba vitest que lea `App.jsx`, al estilo de `scripts/testMesaDiferida.test.js`, y un modo del arnés en el paso 8 que cuente 0 nodos de Mia en `table` y `partida-pvp` (mesas 5/4/3 y 2).
- **La ventana se cierra al entrar:**
  - al salir de `conVideo`, Mia se desmonta;
  - su estado (`abierta`, la conversación, las ideas ya usadas) vive en un **almacén de módulo en memoria**, con el patrón del canal del video (`lib/controlVideo` + `useSyncExternalStore`);
  - al volver, la conversación sigue y la ventana nace cerrada; se fuerza con un efecto como `video.cerrarPorMesa()` (`App.jsx:497`);
  - **sin `localStorage` ni `sessionStorage`**, para que recargar borre la conversación (§4) y no añada claves al censo de INV-12.

### Datos
- El nombre de usuario está en `auth.perfil?.username`, que `App` pasa como `cuenta.username` (`App.jsx:987-988`).
- **El servidor no lo necesita del cliente:** lo lee del JWT (B5).
- El cliente solo lo usaría si el saludo se pinta en el cliente (→ D-10).

### Peso (`1.8b`)
- **Medido hoy:** `node scripts/arnes/peso.mjs --sin-build` dio **VERDE · 183,9 KiB** en el cable. Techo 200 KiB: quedan **16,1 KiB**. Desglose: JS 155,2 · CSS 22,0 · HTML 2,1 · resto 4,6.
- **Receta** (la de la franja de la Noche, NOC-1: «de la entrada solo viaja el cargador y la ranura», `src/lib/trozos.js:39-41`):
  - nuevo trozo **`trozos.mia`**, con `import('../components/Mia')`, que lleva el componente, su CSS, los textos y la imagen;
  - en la entrada, solo el cargador y una ranura;
  - el lobby lo pide al montarse, en `ociosoDelNavegador`, como pide la guiada y la Noche;
  - la ventana, si pesa, puede ir en un segundo trozo que se pida al primer toque, como la hoja (`trozos.hoja`).
- **Imagen:** `Mia.png` **no está en el repo** (no encontrado). Hay que sacar un WebP pequeño, de unos 174 px para 58 px @3, más el de la cabecera, que viaje con el trozo.
- **Guardianes:** `scripts/testEntradaLigera.test.js` (INV-84) y `1.8b`.

### Textos
- **Convención (INV-84):** los textos de un trozo viajan con él, en `textos.<trozo>.es.js`, y se suman al cargarse con `sumarTextos` (`src/config/textos.js:46-55`).
- **Propuesta:** `src/config/textos.mia.es.js`, con claves `mia.*`:
  - la cabecera «Mia · Asistente de AJILEI»;
  - «Ideas para preguntar ▾»;
  - «Pregúntale a Mia lo que quieras»;
  - «¿Te ayudo?»;
  - los 7 saludos de §8.1;
  - los bancos de §8.2;
  - los textos fijos del tope y del rechazo.
- Así IDI-1 los traduce con el resto.
- **Correo de soporte:** sale de `CORREO_SOPORTE` (`src/config/soporte.js:7`), cuyo comentario ya prevé que Mia lo reutilice.

---

## 8 · B7 · Decisiones para el rector

| # | Decisión | Recomendación de Claude Code | Por qué |
|---|---|---|---|
| **D-1** | Posición de la burbuja | **Abajo a la derecha, a 12 px del borde.** En teléfono vertical sube sobre la barra del lobby (74–80 px) y sobre la banda «Tu posición» de Rankings (77–78 px). En el resto, 12 px | Es la única esquina libre en todas las pantallas una vez salvadas las dos barras de ancho completo. Una altura única de ~80 px pisa el «Jugar ya» a 360×640 (B3) |
| **D-2** | Contenido que se desplaza bajo la burbuja (cuadrícula de la Tienda y lista de Rankings) | Reservar al final de la zona desplazable un hueco de ≈ 78 px (58 + 12 + 8), con **CSS aditivo** en `tienda`/`rankings`, para que el último elemento nunca quede debajo | Sin ese hueco, el último precio o la última fila puede quedar bajo la burbuja sin forma de sacarlo. Es un cambio de geometría en esas pantallas: necesita autorización expresa |
| **D-3** | Pantallas con barra que §1 no nombra: «Retar a las IAS», «Jugar contra jugadores» (SalaOpciones), «Armar una mesa», «Cómo se juega» y su índice | **Mia en todas las pantallas con barra**, con el banco más cercano: Reglas y mesa en Retar y Cómo se juega; Sala de espera en SalaOpciones y ArmarMesa | Regla simple y comprobable («donde hay barra superior»), que coincide con el sitio del montaje. Si el rector prefiere ceñirse a §1, el componente filtra por `screen` sin coste |
| **D-4** | La tarjeta «Pregúntale a Mia · Pronto» de «Cómo se juega» (`ComoSeJuega.jsx:94-104`) | Que **abra la ventana de Mia** cuando Mia exista y pierda el «Pronto» | Ya es una puerta que existe y que el jugador ve. Dejarla en «Pronto» con Mia viva sería mentir |
| **D-5** | Ajustes del banco §8.2 según B2 | (a) «¿Para qué sirve el signo de interrogación de la mesa?» → «¿Qué es "Cómo se juega" en el ⋮ de la mesa?». (b) «¿Qué es La Noche de AJILEI?» → «¿Qué es La Noche?». (c) «¿Qué hay dentro de las configuraciones?» → «¿Qué hay en Configuración?». El resto se queda; el corpus da los rótulos reales («Los grandes maestros», «De dónde eres», «Acerca de», la cabecera de la hoja para el perfil) | La app es la verdad (B2). Ninguna pregunta cae en «no existe hoy» |
| **D-6** | La Noche nace apagada (`encendida = false`) y la franja no se pinta mientras lo esté; su estado en producción no está en el repo | El corpus la explica en condicional («los sábados de 16:00 a 20:00, hora de Chicago, cuando está activa; lo verás anunciado bajo los botones del lobby»). Victor confirma la fecha de encendido (Noche v1.0 §3: 12-dic) | Mia no debe prometer algo que hoy puede no verse (§6.4) |
| **D-7** | Normativos que §9 cita y que van por detrás de la app: Menú v1.7, Configuración v1.5, Rankings v1.4 §6–7, ECO-1 v1.3 §11 G3, Modos v1.1 §6.1 y Tapetes v1.2 | **El corpus v1.0 se escribe desde el mapa de esta Fase 0** (la app) y no copia los pasajes viejos. Las actualizaciones de esos normativos se anotan como pendiente para otra campaña | Un solo frente activo. Mia no puede repetir datos viejos (§6.4) |
| **D-8** | El «Tutorial v1.6» citado en el código no existe en `docs/` | El corpus toma los capítulos de `textos.tut.es.js` (la app). Pendiente para quien cierre la v1.6 | Manda la app |
| **D-9** | Dónde vive el contador | Tablas nuevas `mia_uso` (día) y `mia_intentos` (minuto), y RPC `mia_contar(p_uid)` solo para `service_role`. **No** reutilizar `intentos_dinero` | `contar_intento_dinero` depende de `auth.uid()` (nulo con la llave de servicio) y es del dinero. Separadas, se borran y se miden solas |
| **D-10** | Quién pinta el saludo (§8.1) y los textos fijos (tope, rechazo) | **El cliente**, desde `textos.mia.es.js`: elige el saludo de la lista, con «¡Hola de nuevo…!» solo si ya habló en la sesión, y lo antepone a la primera respuesta. El servidor indica al modelo que no salude y devuelve `motivo` en los topes | Textos traducibles con IDI-1, cero tokens en lo fijo, y la regla «el saludo no lo inventa la IA» se cumple por construcción |
| **D-11** | Pensamiento, `effort` y `max_tokens` de Haiku 5.5; TTL de la caché | Empezar con `effort: 'low'` (o el pensamiento apagado), `max_tokens` ≈ 400 y TTL de 5 min, y medir en el paso 7 (`usage`, aciertos de caché, coste por mensaje) | El pensamiento factura como salida y gasta `max_tokens`. Para 2–3 frases no aporta. El TTL de 1 h solo compensa con huecos de 5–60 min |
| **D-12** | ¿Se descuenta el mensaje si Claude falla? | Contar **antes** de llamar (protege del abuso) y **devolver** el mensaje con `mia_devolver` si el fallo es nuestro o de Anthropic (5xx, timeout). Los rechazos del modelo cuentan | No castigar al jugador por un fallo del servicio, sin abrir una puerta para saltarse el ritmo |
| **D-13** | Lista CORS de `mia` | La de `eliminar_cuenta` (incluye `192.168.x.x` y los túneles) | Las pruebas del S25 contra preview en la red de casa (paso 8) |
| **D-14** | Hoja del ⚙ abierta | La burbuja queda **por encima del velo**, en su sitio, y en ese estado abre el banco «Configuraciones». En **teléfono horizontal** la esquina derecha pisa las filas de la hoja: la lámina debe elegir entre pasar la burbuja a la izquierda mientras la hoja esté abierta o dejarla y aceptar el solape | Es el único estado medido en que la esquina derecha no está libre (S25 horizontal) |
| **D-15** | Cómo sabe Mia que la hoja está abierta | Leer la clase `body.lobby-hoja-abierta` que ya existe | Cero cambios en las 11 pantallas y en la hoja |
| **D-16** | `Mia.png` | Que Victor la añada (o la pase) para la lámina; se derivan WebP de 58 px @3 y de la cabecera | No está en el repo |

---

## 9 · Fuera de alcance (anotado, no tocado)

1. **`aria-label` de la barra inferior del lobby:** dice «Configuración» y debería ser algo como «Navegación» (`Lobby.jsx:273`).
2. **Texto del capítulo 9:** `tut.cap9.p1` llama tocable a la píldora del saldo, que no lo es (TUT:197).
3. **Hora de La Noche:** la franja la muestra en la zona del aparato, mientras la ventana se define en Chicago (NOC:7-8). Un jugador lejos de Chicago no verá «16:00».
4. **Rótulos [JSX] fuera de los archivos de textos:**
   - del ⋮: «Sonido», «Reacciones», «Utilidades»;
   - «Mano», «Pie», «Turno»;
   - del editor de nombre: «Cambiar nombre», «Confirmar», «Guardando…»;
   - «by HEPTACREATION»;
   - el prefijo «AJ-».

   Para IDI-1.
5. **Normativos desfasados:** los de B4/D-7, y los nombres de archivo que no coinciden con la versión interna (MOT-1 Contrato v1.0 → v1.8; Sistema de Diseño v1.2 → v1.3).
6. **Claves de texto que nadie pinta:**
   - `tie.premium.al_mes`, `tie.premium.total`;
   - `tie.pack.mejor`;
   - `tie.ava.*.uso/tuyo`, `tie.ava.pendiente`;
   - `tie.rev.comprar`;
   - `video.hoja.paquetes`;
   - `lob.cta.pronto`.

---

## 10 · Tiempos, pruebas y aforo

**Tiempos (reloj de la sesión, `date`)**
- Comprobaciones de §0: 11:17.
- Cierre del informe: ≈ 11:30.
- Duración de los lectores: 4,6 / 5,6 / 5,7 / 7,1 min (mesa, normativos, lobby y tienda, Rankings y demás), en paralelo.
- **Dentro del tope de 60 min.**

**Pruebas corridas**
- `npm run build`: compila sin errores (solo el aviso de trozos > 500 kB de siempre).
- `node scripts/arnes/peso.mjs --sin-build`: **`1.8b` VERDE · 183,9 KiB** (techo 200).
- Sonda B3: **42/42 casos medidos, 0 fallos**.
  - Las tres primeras pasadas se cortaron: la primera, por la ruta de `.env.local`; la segunda, por la forma de lo que devuelve `contextoCap`; la tercera, porque la oferta de la guiada tapaba el lobby.
  - Se corrigió el andamio y se relanzó en paralelo por tamaño.
- **No se corrieron `npx eslint .` ni `npx vitest run`:** esta fase no cambia código.

**Limpieza**
- `vite preview` (4173) y `vite` (5173): al detenerlos quedaron vivos los procesos hijos `node` (PID 5188 y 14948). Se pararon a mano y los dos puertos quedaron libres.
- `dist/` queda regenerado por el build (está ignorado).
- La sonda y sus capturas viven solo en el scratchpad.

**Aforo:** el plan no cortó la sesión antes del STOP-0.
