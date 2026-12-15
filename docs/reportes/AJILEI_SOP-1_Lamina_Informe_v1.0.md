# AJILEI · SOP-1 · Lámina corta · Informe (STOP-L) v1.0

**Fecha:** 14-dic-2026 · **Base:** `main` = `2a717bc` · **Ficha:** `AJILEI_SOP-1_Lamina_v1.0.md`
**Estado:** STOP-L. Sin commits. Falta el sello de Victor.

## 1. Resultado

El bloque de soporte está en la app real, detrás de `?sop=`, con sus seis escenas.

- **Δ = 0:** la caja mide **85,1 px** en los cuatro estados y en los cuatro tamaños de pantalla.
- **Acostado (640×360):** el bloque entero se ve sin desplazar, con el botón de 44 px completo. Lo que se corta es el principio de la respuesta.
- **Red:** ninguna petición fuera de `localhost` en todas las aperturas medidas.

Quedan tres decisiones para Victor (§6).

## 2. Para verlo

El servidor de 5173 quedó encendido en esta sesión. Si ya no responde: `npm run dev`.

| Escena | Dirección |
|---|---|
| Botón (el toque es real: 1,2 s y «Listo») | `http://localhost:5173/?sop=boton` |
| Enviando | `http://localhost:5173/?sop=enviando` |
| Listo | `http://localhost:5173/?sop=listo` |
| Error | `http://localhost:5173/?sop=error` |
| Dos bloques | `http://localhost:5173/?sop=dos` |
| Control, sin bloque | `http://localhost:5173/?sop=normal` |

- **S25 por túnel: se puede.** `vite.config.js` ya admite `.trycloudflare.com` en `server.allowedHosts`. No levanté el túnel ni probé el teléfono.
- **Mia tiene que estar en Sí en ese navegador.** Con el interruptor en No la app no pide el trozo de Mia, y el mando vive dentro de él. En un navegador sin nada guardado, está en Sí. Arreglarlo exigiría tocar `MiaRanura.jsx`, fuera de la lista.
- En un navegador nuevo sale detrás la tarjeta «Aprende en dos minutos». Es la oferta de la guiada de siempre; no la puso esta lámina.

## 3. Qué se tocó

| Archivo | Qué |
|---|---|
| `src/config/textos.mia.es.js` | Las cinco claves `mia.sop.*` de la ficha |
| `src/lib/miaCanal.js` | El estado `soporte` en cada mensaje, `enviarSoporte`, `ponerSoporte` y el mando `?sop=` |
| `src/components/Mia.jsx` | El bloque bajo la respuesta y el enganche del mando |
| `src/styles/mia.css` | Las reglas `.mia-sop*`, sin `!important`, sin animación ni transición |

`src/lib/miaCore.js` no hizo falta. Ninguna regla de CSS existente cambió.

**Dos cambios en código que ya existía:**

1. La conversación bajaba al final con cualquier cambio de los mensajes. Ahora baja cuando cambia **cuántos** hay. Sin esto, tocar el botón de una respuesta de más arriba habría mandado la conversación al final.
2. Con el mando puesto, los eventos de Mia (`mia_abrir` y los demás) no salen. Sin el mando, todo sigue igual.

**El mando no llega a producción.** Compilé aparte, fuera del repo, con el bypass encendido: las frases de las escenas no aparecen en ningún archivo, y los textos `mia.sop.*` solo están en el trozo de Mia, no en la entrada.

**Frases.** S-2 (`boton`, `enviando`, `listo`, `error`) y S-1 (segundo bloque de `dos`) son las del corpus, con el remate «, o toca Enviar a soporte». La respuesta de `normal` la redacté yo con lo que dice B.7, porque el corpus no trae una respuesta hecha para «¿Cómo se juega?». También es mía la segunda pregunta de `dos` («Se me cerró el juego en plena mano»).

## 4. Medidas

Edge, sin teclado abierto.

| Tamaño | Bloque, en los cuatro estados | Botón | Privacidad | Bloque a la vista al abrir |
|---|---|---|---|---|
| 1920×1080 | 85,1 | 155,6 × 44 | 2 renglones | Sí |
| 390×844 | 85,1 | 155,6 × 44 | 2 renglones | Sí |
| 360×640, completa | 85,1 | 155,6 × 44 | 2 renglones | Sí |
| 640×360, acostado | 85,1 | 155,6 × 44 | 2 renglones | Sí |
| 360×640, media | 85,1 | 155,6 × 44 | 2 renglones | Al final de la conversación, sí; recién achicada, no (§5) |

- En media medí `boton`, `listo` y `error`; «Enviando…», no.
- **Por qué no cambia el alto:** los cuatro estados comparten la celda y los que no tocan quedan en `visibility: hidden` (O1). El error ocupa dos renglones a 360 (41,6 px) y cabe en los 44 del botón.
- **El toque, en `dos`:** la conversación y las dos cajas no se movieron ni un píxel entre botón, «Enviando…» y «Listo», en los cuatro tamaños, con la conversación subida 20 px.
- **Letra:** botón y estados, 16 px; privacidad, 13 px.
- **Cerrar y reabrir la ventana:** el estado se conserva (`boton`, `listo`, `error` y `dos`).
- **En `error`** no hay botón que tocar.

**Acostado, en detalle.** La conversación deja 168,1 px libres. El bloque y su separación gastan 95,1 y quedan 73 para la respuesta.

| Respuesta | Pide con el bloque | Falta |
|---|---|---|
| Tres líneas (91,4) | 186,5 | 18,4 |
| S-2, cuatro líneas (115,2) | 210,3 | 42,2 |

**Propuesta: dejarlo así.** El bloque y el botón se ven enteros, y la respuesta se lee subiendo un poco. Poner la privacidad en un renglón ganaría 17,6 px: ni siquiera alcanza para tres líneas (faltaría 0,8) y obligaría a recortar el texto.

## 5. Fuera de alcance, anotado y no arreglado

- **Al achicar la ventana a media con la barrita, la conversación no queda al final.** El bloque puede quedar por debajo hasta que el jugador desplace. Es anterior a SOP-1: pasa también sin bloque (quedaban 241 px por debajo). Causa probable: mientras el alto se anima, el anclaje del Ajuste A-4 cree que el jugador subió a leer. Las capturas en media están tomadas con la conversación desplazada al final.
- **La huella del mando falta en `scripts/testDistSinMoldes.test.js`.** Es archivo de `scripts/`, fuera de la lista. Para la tanda, si el mando se queda.
- **La primera respuesta real lleva saludo** («¡Hola, {nombre}!»). Las escenas no lo llevan, así que esa respuesta puede tener una línea más.

## 6. Preguntas para el sello

1. **¿La línea de privacidad se queda también tras el envío?** Hoy sí, porque la ficha solo cambia el botón. Bajo «No se pudo enviar» se lee «Se envía a soporte tu nombre…», que suena contradictorio. Recomiendo esconderla en «Listo» y en el error, guardando su hueco: el alto no cambia.
2. **¿El arreglo de la ventana media entra en la tanda?** Recomiendo que sí: el botón puede quedar escondido justo cuando hace falta.
3. **¿El mando se queda para la vara `sop`?** Recomiendo que sí, con su huella en la guardia de `dist`.

## 7. Verificación

- `npx eslint .`: **0**
- `npm test`: **139 archivos, 3567 pruebas, todas en verde** (las de Mia incluidas)
- No se corrió el arnés. No hubo `git add`, commits, `db push`, deploy ni `npm install`. No se leyó `.env.local` ni ningún secreto.
- `git status --short`:

```
 M src/components/Mia.jsx
 M src/config/textos.mia.es.js
 M src/lib/miaCanal.js
 M src/styles/mia.css
?? docs/reportes/AJILEI_SOP-1_Fase0_Informe_v1.0.md
?? docs/reportes/AJILEI_SOP-1_Lamina_Informe_v1.0.md
?? laminas/sop1/
```

`laminas/` no está en `.gitignore`: las capturas no tienen seguimiento, pero **sí salen en el `status`**. No toqué `.gitignore`.

**Capturas (`laminas/sop1/`, 22 más `medidas.json`):** `boton`, `listo` y `dos` en 1920×1080, 390×844, 640×360 y 360×640 (completa, media e icono); `normal` y `enviando` a 360×640; `error` a 360×640 y 640×360.

**Protegidos** (`docs/AJILEI_Protegidos_v1.0.md`; ninguno coincide con lo tocado):

1. `src/engine/gameEngine.js`
2. `src/engine/aiPlayer.js`
3. `src/engine/deck.js`
4. `src/config/seatLayouts.js`
5. `src/styles/opponentPanel.css`
6. `src/styles/gameTable.css`
7. `src/engine/pozos.js`

**Tiempo:** de 14:44 a 14:52, unos 8 minutos de los 45. El plan no cortó la sesión antes del STOP.
