# `scripts/avatares/` · La exportación de los avatares

TIE-1b 1b-ii (ficha `AJILEI_TIE-1b_Fase1b-ii_Avatares_v1.1.md` §1). Un guion, `exportar.mjs`, con dos órdenes. Necesita `sharp`, que ya está en `devDependencies`.

## Qué carpeta espera

La carpeta master de Victor, **fuera del repo** (hoy `C:\Users\victo\Downloads\Avatares master\`). El guion **solo la lee** y solo toma los 54 nombres del catálogo:

- 48 maestros con alfa, `ava_{base}_{tono}_s.png` (`f01…f06`, `m01…m06` × `t1…t4`);
- 6 animados ya hechos, `ava_{base}_{tono}_a.webp`, de 256 px.

Lo demás, como `catalogo_avatares.xlsx`, lo ignora. Si falta alguno de los 54, el guion para y no escribe nada.

## Las dos órdenes

```
npm run avatares:medir    -- "<carpeta master>" [--sin-normalizar id,…]
npm run avatares:exportar -- "<carpeta master>" [--sin-normalizar id,…]
```

### `avatares:medir`

No toca `public/`. Hace tres cosas:

- Mide la **caja del alfa** de cada PNG, es decir los píxeles con alfa > 16. La compara con la del **maestro de su base**, que es `t1`, salvo en `f06` y `m06`, donde es `t4`.
- Deja la medida en `scripts/avatares/medidas.json`.
- Dibuja tres hojas de contacto en `laminas/tie1b-ii/`, carpeta sin seguimiento de git:
  - **H1**: las 48 a 102 px;
  - **H2**: las 48 a 36 px;
  - **H3**: cada base con sus cuatro tonos, a 256 px.

En la consola sale la desviación de cada archivo, en % del lado del lienzo.

### `avatares:exportar`

- Escribe `public/avatares/{base}_{tono}_{512|256|128}.webp`: 144 archivos, unos 2,2 MiB, con lienzo cuadrado, alfa, calidad 85 y `effort` 6.
- Copia los 6 animados **sin tocarlos** a `scripts/avatares/salida-storage/animados/`. De ahí Victor los sube al bucket público `avatares` de Supabase Storage, carpeta `animados/`.
- Tarda unos 170 s.

**La normalización.** Se aplica cuando un borde de la caja se separa más del 4 % del de su maestro. Entonces el archivo se escala con **una sola** escala, para no deformar la cara, y se centra donde el maestro. Nunca recorta el alfa.

**`f01_t3` va siempre sin normalizar**: es `SIN_NORMALIZAR_SELLADO`, sellado por Victor en el STOP-X del 3-dic. `--sin-normalizar` añade más ids a esa lista.

**Es idempotente**: dos corridas dan los mismos bytes, porque no guarda ni fecha ni metadatos. **No se reescriben los 144 archivos de `public/avatares/` en un commit posterior** si no cambia un maestro.

## Qué sale y dónde

| Salida | Dónde | ¿En git? |
|---|---|---|
| Los 144 estáticos | `public/avatares/` | Sí, en el commit (a) de la 1b-ii |
| Las medidas | `scripts/avatares/medidas.json` | No, está en `.gitignore` |
| Los 6 animados para Storage | `scripts/avatares/salida-storage/animados/` | No, está en `.gitignore` |
| Las hojas H1–H3 | `laminas/tie1b-ii/` | No |

**Ojo:** dos cosas leen `salida-storage/`:
- el bypass de desarrollo (`src/dev/animadosLocales.js`);
- la sesión simulada del arnés (`scripts/cap/capMesa.mjs`), que sirve desde ahí los animados de Storage.

En un clon limpio esa carpeta no existe. Se rehace con `avatares:exportar`, que necesita la carpeta master.

## Las pruebas

`scripts/avatares/exportar.test.js` (en `npm test`) usa PNG sintéticos, uno centrado y otro desplazado un 10 %. Comprueba la medida, la normalización, los tres tamaños y que dos corridas dan los mismos bytes.
