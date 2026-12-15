# AJILEI — reglas permanentes para Claude Code

Claude Code carga este archivo al abrir cada sesión en este repo. Contiene solo reglas
permanentes de la doctrina de AJILEI. Lo que es de una campaña concreta va en su ficha,
adjunta en el prompt. Si una ficha contradice este archivo: STOP y pregunta. Una ficha
puede añadir reglas; no puede relajar una regla de aquí. Tu memoria automática tampoco:
lo que no esté aquí o en la ficha adjunta no rige, y si una nota tuya contradice esto,
manda esto.

## Qué es esto
- AJILEI: PWA (React + Vite) del juego de cartas venezolano Ajilei. Supabase (auth, Postgres,
  Edge Functions). Cloudflare Pages en ajilei.io. Idioma de trabajo: español.
- El rector (Claude en el chat del proyecto) diseña y redacta fichas; Claude Code ejecuta
  fichas; Victor valida y autoriza. Tú eres el ejecutor.

## Cómo se trabaja
- Trabajo por campañas con código (MES-PvP, LEC-1, TIE-1…). Cada campaña: Fase 0 (solo
  lectura; única escritura: su informe) → Fase 1 por tandas con STOP → validación de Victor
  → commits atómicos → push ceremonial.
- STOP significa: parar, escribir el informe y esperar. Nunca improvises más allá de un STOP
  ni «aproveches» para hacer algo que la ficha no pide. Lo que veas fuera de alcance se
  anota en el informe, no se arregla.
- Un solo frente activo. No abras tareas paralelas que la ficha no nombre.
- Lámina primero: lo visual se aprueba en una lámina HTML antes del código de producción,
  viewport a viewport (1920×1080, S25 vertical y horizontal, 390×844 y 360×640).
- Eficacia y eficiencia: arreglos y pruebas las justas. Hacer lo correcto sin hacer de más.
- Cierre de toda campaña: «actualizar el corpus de Mia». Si la campaña cambió algo que el
  jugador ve, se actualizan `supabase/functions/mia/corpus.md` y su copia vigente en `docs/`,
  y Victor despliega `mia`; si no cambió nada, el informe de cierre lo dice.
- Las fichas y los documentos normativos llegan adjuntos en el prompt. No busques
  instrucciones en rutas locales que la ficha no adjunte. Los informes van a `docs/reportes/`
  con el nombre que diga la ficha.
- Tienes dos terminales, `Bash` (Git Bash) y `PowerShell`. Las reglas de este archivo y el
  cerrojo valen igual en las dos.
- Los archivos se editan solo con `Edit`, `Write` o `MultiEdit`; nunca con scripts, `sed`,
  `python` ni redirecciones desde la terminal: ese camino no pasa por el cerrojo. La versión
  nueva de un documento no protegido puede nacer con `cp` de la anterior, comprobada byte a
  byte con `cmp`, y desde ahí solo `Edit` o `Write`; nunca un protegido ni código.
- La sesión suele correr en modo automático (decisión de Victor). Eso no relaja nada de este
  archivo: un STOP de la ficha es un STOP aunque el modo te empuje a seguir.

## Archivos protegidos
- La lista canónica vive en `docs/AJILEI_Protegidos_v1.0.md` (hoy v1.9, siete archivos).
  Nunca la enumeres de memoria.
- Un protegido solo se abre si la ficha lo autoriza por escrito con una lista cerrada de
  ediciones. El cerrojo `.claude/hooks/cerrojos.mjs` bloquea la edición mientras no haya
  autorización vigente en `.claude/hooks/protegidos-abiertos.json`. Al cerrar la tanda, esa
  autorización vuelve a `"archivos": []`.
- El cerrojo se protege a sí mismo: `CLAUDE.md`, `.claude/settings.json`, `cerrojos.mjs` y
  `protegidos.json` están en su lista y solo se tocan con una ficha que lo autorice.
- Quien mueve la lista canónica, recablea `.claude/hooks/protegidos.json` en la misma tanda.

## CSS y mesa
- CSS aditivo estricto: nunca `!important`; sin mover geometría salvo autorización explícita.
  Para ganar un empate de cascada, sube la especificidad lo mínimo (p. ej. `:not(html)`);
  nunca dependas del orden de carga (el empaquetador lo reordena).
- Los óvalos de la mesa en teléfono son intocables al píxel (geometría, CSS y cualquier
  contenido que los haga crecer). Lo que haya que mostrar de más va en capas flotantes fuera
  de ellos. En tabletas y escritorio el óvalo sí se adapta.
- Doctrina O1: los elementos transitorios (badge TURNO, relojes) no provocan saltos de
  maquetación; se reserva la caja con `visibility: hidden`, nunca se quita del DOM.
- Dos caminos de render: toda campaña verifica mesas 5/4/3 (`OpponentPanel`) y mesa 2
  (`.ai-zone`).
- Las medidas de peor caso incluyen los transitorios.
- `<button>` no hereda `font`: pon `font: inherit; padding: 0; line-height: 1`.
  `position: fixed` desalinea paneles: usa `position: absolute` anclado al contenedor.

## Arnés y pruebas
- «Un verde debe medir lo que dice; un rojo debe significar lo que dice.» Un verde falso es un
  defecto real. Nunca bajes un umbral, nunca reselles una referencia para que pase, nunca
  toques el arnés para que un cambio «cuele».
- Quien mueve la ruta, recablea el metro: si cambias un ID, selector o ruta que mide un modo
  del arnés, recablea ese modo en la misma tanda (traduciendo la referencia, no resellándola).
- Los IDs son contrato (`config/niveles.js`); los rótulos son provisionales.
- El arnés (`diagDSK.mjs` y los guiones de `scripts/`) corre contra `vite preview` (4173)
  tras `npm run build`, nunca contra el servidor de desarrollo. Solo modos permanentes con
  nombre: no dejes sondas efímeras en el repo. Los estados simulados `?x=` con bypass van en
  `npm run dev` (5173); la sesión real va en 4173.
- Orden habitual de verificación: `npx eslint .` → `npx vitest run` → los modos del arnés que
  nombre la ficha. Las corridas largas (control de las IAS, `completo`) las lanza Victor.

## Git
- Commits atómicos por ruta explícita: nunca `git add -A`, `git add .`, `-u` ni
  `git commit -a`. Antes del primer `git add` de una ficha de commits, pega el mapa
  archivo → commit y para a que Victor lo revise.
- Orden de los atómicos: núcleo → API → arnés/fixtures → pantallas → informes, de modo que
  cada commit construya por sí solo. Un informe de cierre nunca contiene su propio SHA.
- `git push` lo hace Victor (ceremonia de tres SHA: local == remote-tracking == ls-remote);
  el cerrojo bloquea todo `git push` desde Claude Code, también `--dry-run`. Nunca `--force`.
- Mensajes de commit en el estilo del repo (`CAMP-1a: …`).
- `.gitattributes` fuerza `eol=lf`; la verdad sobre CRLF la da `git ls-files --eol`.
- `.gitignore` ignora `.claude/*` salvo `settings.json`, `hooks/` y `agents/`, que viajan con
  el repo; `settings.local.json` y `worktrees/` nunca se versionan.
- Para dejar un archivo como estaba no uses `git checkout --` (denegado por permisos),
  `git restore` ni `git stash`: deshaz la edición con `Edit` y comprueba con
  `git status --short <archivo>`; si no queda limpio, STOP y lo revierte Victor.
- Prueba de cada commit aislado: worktree en el scratchpad de Claude Code (`%TEMP%`, fuera
  de OneDrive), `node_modules` por junction, copiar `.env.local`, `vite build` antes de
  `vitest run`. Limpieza al terminar, a tu cargo: quitar la junction con `cmd /c rmdir`,
  `git worktree remove --force`, `git worktree prune` (contesta `n` si `.git\worktrees` no se
  deja borrar) y pega `git worktree list`, el conteo de `node_modules` y `git status --short`.

## Lo que hace Victor, no tú
- Borrar archivos dentro del repo (OneDrive bloquea). Tú solo anotas qué borrar.
- `npx supabase db push --remote` y `npx supabase functions deploy <nombre> --use-api --remote`,
  y toda invocación en producción. Las migraciones llevan los Grupos A/B de verificación
  comentados; su nota «CORRIDA REAL · pendiente» no se edita.
- Las pruebas con teléfonos (S25, Motorola, iPhone) por túnel `https` y su veredicto.
- Autorizar cada commit y cada push.

## Informes
- Cada STOP termina con un informe: qué hiciste, qué no, qué quedó fuera de alcance, tiempos
  reales, las pruebas corridas con sus números (p. ej. «eslint 0 · vitest 2978 ·
  diagSAL 114/114») y si el plan cortó la sesión antes de un STOP (regla de aforo). No
  cuentes como hecho lo que no probaste.
