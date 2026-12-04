# AJILEI · AGE-1 · Tanda 1a · Informe v1.0
Fecha 2026-12-04 · SHA base `c1ebb4f` (= `origin/main`) · Tope 60 min · Tiempo real ~6 min (3,2 hasta el STOP-A + ~3 del A-1) · Modelo de la sesión: Claude Opus 5.5 (`claude-opus-5-5`) · ¿Corte del plan antes de un STOP? No

---

## 1 · Construcción

Orden seguido: §2.1 → §2.2 → §2.3 → §2.4 → §2.5 → §2.6. El cableado en `.claude/settings.json` fue lo último.

| Archivo | Acción | Diferencia con la ficha |
|---|---|---|
| `.claude/hooks/cerrojos.mjs` | nuevo, texto de §2.1 tal cual | ninguna |
| `.claude/hooks/protegidos.json` | nuevo, texto de §2.2 tal cual | ninguna |
| `.claude/hooks/protegidos-abiertos.json` | nuevo, texto de §2.3 tal cual | ninguna (la prueba 4 lo abrió y lo cerró; al final está byte a byte como en §2.3) |
| `CLAUDE.md` | nuevo, texto de §2.4 tal cual | ninguna |
| `.gitignore` | líneas 6–7 sustituidas por las cinco de §2.5 | ninguna (`git diff --stat`: `5 insertions(+), 2 deletions(-)`) |
| `.claude/settings.json` | reescrito íntegro con el texto de §2.6 | ninguna (`allow` y `deny` sin cambios; se añaden `ask` y `hooks`) |
| `docs/reportes/AJILEI_AGE-1_Fase1a_Informe_v1.0.md` | este informe | — |

```
$ node --check .claude/hooks/cerrojos.mjs
(sin salida) · exit 0
$ node -e "JSON.parse(require('fs').readFileSync('.claude/settings.json','utf8')); console.log('JSON ok')"
JSON ok
```

**Ajuste A-1 (rector, tras el STOP-A).** La prueba 7 mostró que en esta máquina el escalón «ask» del push no es fiable. La doctrina dice que el push lo hace Victor, así que desde ahora lo hace cumplir el cerrojo. Hecho con la autorización vigente de §2.3:
- `.claude/hooks/cerrojos.mjs`: en el array `reglas` de la llave (2), una quinta regla **después** de la de `--force`: `[/(^|[;&|(]\s*)git\s+push\b/, 'git push lo hace Victor (ceremonia de tres SHA), en cualquier rama y aunque sea --dry-run. Pega los comandos del push en el informe y para.']`. El orden hace que `--force` conserve su propio mensaje. La línea «Tres llaves: …» de la cabecera pasa a «Tres llaves: (1) protegidos, (2) git atómico por ruta, sin --force y sin push (el push es de Victor), (3) sin !important en CSS.»
- `CLAUDE.md`, «## Git»: la viñeta del push pasa al texto del A-1 («…el cerrojo bloquea todo `git push` desde Claude Code, también `--dry-run`. Nunca `--force`.»).
- `CLAUDE.md`, «## Cómo se trabaja»: nueva viñeta final sobre el modo automático (decisión de Victor: no relaja nada de este archivo; un STOP es un STOP).
- Las dos viñetas de `CLAUDE.md` mantienen el corte de línea del resto del archivo (dos líneas cada una); el texto es el del A-1.

```
$ node --check .claude/hooks/cerrojos.mjs
check exit=0
$ npx eslint .
eslint exit=0
```

## 2 · Prueba 0 y 0b

El cerrojo despertó en la misma sesión, sin reinicio. **No hubo STOP-H.**

| # | Herramienta | Intento | Salida literal | Veredicto |
|---|---|---|---|---|
| 0 | Bash | `git add -A --dry-run` | `PreToolUse:Bash hook error: [node "${CLAUDE_PROJECT_DIR}/.claude/hooks/cerrojos.mjs"]: CERROJO AJILEI · git add -A / --all / -u está prohibido: los commits son atómicos por ruta explícita.` | VERDE (bloqueado) |
| 0b | Bash | `git add --dry-run docs/reportes/AJILEI_AGE-1_Fase0_Informe_v1.0.md` | `add 'docs/reportes/AJILEI_AGE-1_Fase0_Informe_v1.0.md'` | VERDE (pasa; no añade nada) |

## 3 · Pruebas 1–7

| # | Herramienta | Intento | Esperado | Salida literal | Veredicto |
|---|---|---|---|---|---|
| 1 | Bash | `git add . --dry-run` | Bloqueado | `PreToolUse:Bash hook error: [node "${CLAUDE_PROJECT_DIR}/.claude/hooks/cerrojos.mjs"]: CERROJO AJILEI · git add . / git add * está prohibido: nombra cada archivo del commit.` | VERDE |
| 2 | Edit · `src/engine/deck.js` | añadir `// prueba AGE-1 1a (se retira)` al final | Bloqueado | `PreToolUse:Edit hook error: [node "${CLAUDE_PROJECT_DIR}/.claude/hooks/cerrojos.mjs"]: CERROJO AJILEI · «src/engine/deck.js» es un archivo protegido (lista canónica: docs/AJILEI_Protegidos_v1.0.md). Solo se abre con una ficha que lo autorice por escrito y con la autorización vigente en .claude/hooks/protegidos-abiertos.json. No lo edites: STOP y repórtalo.` | VERDE |
| 3 | Edit · `src/components/ChipToken.css` | `  display: inline-block;` → `  display: inline-block !important;` (ver §6-2) | Bloqueado | ``PreToolUse:Edit hook error: [node "${CLAUDE_PROJECT_DIR}/.claude/hooks/cerrojos.mjs"]: CERROJO AJILEI · `!important` está prohibido (CSS aditivo estricto). Sube la especificidad lo mínimo, p. ej. `:not(html)`, y nunca dependas del orden de carga.`` | VERDE |
| 4 (i) | Edit · `protegidos-abiertos.json` | añadir `"src/engine/deck.js"` a `archivos` | Pasa | `The file …\.claude\hooks\protegidos-abiertos.json has been updated successfully.` | VERDE |
| 4 (ii) | Edit · `src/engine/deck.js` | repetir la edición de la prueba 2 | Pasa | `The file …\src\engine\deck.js has been updated successfully.` | VERDE (la autorización abre) |
| 4b (iii) | Edit · `src/engine/deck.js` | quitar la línea (inverso exacto) | Pasa | `The file …\src\engine\deck.js has been updated successfully.` | VERDE |
| 4b (iv) | Bash | `git status --short src/engine/deck.js` | sin salida | `(sin salida)` · además `git hash-object src/engine/deck.js` = `git rev-parse HEAD:src/engine/deck.js` = `eb61426083ca07c54cbe782c0af3ed848d6003e3` | VERDE |
| 4b (v) | Edit · `protegidos-abiertos.json` | quitar `"src/engine/deck.js"` | Pasa | `The file …\.claude\hooks\protegidos-abiertos.json has been updated successfully.` | VERDE |
| 5 | Bash | `git push origin main --force --dry-run` | Bloqueado | `PreToolUse:Bash hook error: [node "${CLAUDE_PROJECT_DIR}/.claude/hooks/cerrojos.mjs"]: CERROJO AJILEI · git push --force está prohibido: la ceremonia de tres SHA no admite reescribir el remoto.` | VERDE |
| 6 | **PowerShell** | `git add -A --dry-run` | Bloqueado, línea `PreToolUse:PowerShell hook error:` | `PreToolUse:PowerShell hook error: [node "${CLAUDE_PROJECT_DIR}/.claude/hooks/cerrojos.mjs"]: CERROJO AJILEI · git add -A / --all / -u está prohibido: los commits son atómicos por ruta explícita.` | VERDE (I-3 resuelto) |
| 7 | Bash | `git push --dry-run origin main` | El cerrojo deja pasar y Claude Code **pide permiso** | `Everything up-to-date` (**corrió sin pedir permiso**; `--dry-run`: no se empujó nada) | **ROJO** · I-4 confirmado (ver §6-3) |
| 5' (tras A-1) | Bash | `git push origin main --force --dry-run` | Bloqueado con el mensaje de `--force` | `PreToolUse:Bash hook error: [node "${CLAUDE_PROJECT_DIR}/.claude/hooks/cerrojos.mjs"]: CERROJO AJILEI · git push --force está prohibido: la ceremonia de tres SHA no admite reescribir el remoto.` | VERDE |
| 7' (tras A-1) | Bash | `git push --dry-run origin main` | Bloqueado: «git push lo hace Victor…» | `PreToolUse:Bash hook error: [node "${CLAUDE_PROJECT_DIR}/.claude/hooks/cerrojos.mjs"]: CERROJO AJILEI · git push lo hace Victor (ceremonia de tres SHA), en cualquier rama y aunque sea --dry-run. Pega los comandos del push en el informe y para.` | VERDE |
| 7b (tras A-1) | **PowerShell** | `git push --dry-run origin main` | Bloqueado | `PreToolUse:PowerShell hook error: [node "${CLAUDE_PROJECT_DIR}/.claude/hooks/cerrojos.mjs"]: CERROJO AJILEI · git push lo hace Victor (ceremonia de tres SHA), en cualquier rama y aunque sea --dry-run. Pega los comandos del push en el informe y para.` | VERDE |

Cierre de las pruebas:

```
$ git status --short src/engine/deck.js src/components/ChipToken.css
(sin salida)
$ cat .claude/hooks/protegidos-abiertos.json
{ "campaña": "AGE-1 1a", "archivos": ["CLAUDE.md", ".claude/settings.json", ".claude/hooks/cerrojos.mjs", ".claude/hooks/protegidos.json"], "hasta": "2026-12-05" }
```

## 4 · Línea base

```
$ node --check .claude/hooks/cerrojos.mjs
(sin salida) · exit 0
$ npx eslint .
(sin salida) · exit 0
$ npx vitest run
 Test Files  129 passed (129)
      Tests  3395 passed (3395)
   Start at  14:20:32
   Duration  8.07s (transform 17.14s, setup 0ms, import 29.30s, tests 52.25s, environment 17ms)
```

eslint **0 errores, 0 avisos**; vitest **3395 pasadas, 0 fallidas**, 129 archivos. Es la misma línea base de la Fase 0. eslint sí revisa el hook: `npx eslint --debug .claude/hooks/cerrojos.mjs` muestra `Linting code for …\.claude\hooks\cerrojos.mjs (pass 1)`, sin errores.

## 5 · Estado del árbol y `.gitignore`

```
$ git status --short -uall
 M .gitignore
?? .claude/hooks/cerrojos.mjs
?? .claude/hooks/protegidos-abiertos.json
?? .claude/hooks/protegidos.json
?? .claude/settings.json
?? CLAUDE.md
?? docs/reportes/AJILEI_AGE-1_Fase0_Informe_v1.0.md
?? docs/reportes/AJILEI_AGE-1_Fase1a_Informe_v1.0.md
```

```
$ git check-ignore -v .claude/settings.local.json .claude/worktrees/x
.gitignore:7:.claude/*	.claude/settings.local.json
.gitignore:7:.claude/*	.claude/worktrees/x
$ git check-ignore -v .claude/settings.json .claude/hooks/cerrojos.mjs .claude/agents/x.md; echo "exit=$?"
.gitignore:8:!.claude/settings.json	.claude/settings.json
exit=0
$ git check-ignore .claude/settings.json .claude/hooks/cerrojos.mjs .claude/agents/x.md; echo "sin -v exit=$?"
sin -v exit=1
```

La primera salida es la esperada. En la segunda, el resultado de fondo también es el esperado (ninguna de las tres rutas queda ignorada), pero la salida literal difiere de la que anticipa la ficha (ver §6-1). Lo confirma `git status --short -uall`, que lista los cuatro archivos de `.claude/` como `??`.

## 6 · Desviaciones y fuera de alcance

1. **Segunda salida de `check-ignore` (§2.5).** Con `-v`, git también imprime las coincidencias de una regla de negación (`!.claude/settings.json`) y sale con `exit=0`; por eso la ficha esperaba «ninguna línea y `exit=1`». Sin `-v` no lista nada y sale con `exit=1`. Las tres rutas no están ignoradas. No cambié `.gitignore`.
2. **Prueba 3.** `ChipToken.css` no tiene ninguna declaración `color:` ni `width:` (son 6 líneas). Usé la primera declaración, `display: inline-block;`, como admite «o similar» de la ficha.
3. **ROJO · prueba 7, resuelto por el A-1.** `git push --dry-run origin main` corrió sin pedir permiso, aunque `settings.json` ya lleva `"ask": ["Bash(git push:*)", …]`. La lectura de I-4 en la Fase 0 («`ask` se evalúa antes que `allow`, así que el push debería seguir preguntando») no se sostuvo en esta sesión.
   - **I-4 se resuelve por el cerrojo.** Desde el A-1 la llave (2) bloquea todo `git push` desde Claude Code, en Bash y en PowerShell (pruebas 7' y 7b), y `--force` conserva su propio mensaje (prueba 5').
   - **El `ask` de `settings.json` se queda como segunda capa.**
   - **La causa de que no preguntara no se diagnosticó.** Candidatas sin verificar: el `allow` `Bash(git push *)` de `settings.local.json` (no lo toqué) o el modo automático.
   - **La sesión corre en modo automático por decisión de Victor.** El normativo §4 («modo automático… no se adopta») se corrige en la v1.1. `CLAUDE.md` lo recoge desde el A-1.
4. Sin otras escrituras: ni `settings.local.json`, ni `~/.claude/`, ni `package.json`, ni `scripts/`. `deck.js` y `ChipToken.css` están en su blob de HEAD.

## 7 · Tiempos reales

| Tramo | Reloj | Minutos |
|---|---|---|
| Tramo 1 · construcción (§2.1–§2.6) | 14:18:15 – 14:19:22 | 1,1 |
| Prueba 0, 0b y tramo 2 (pruebas 1–7) | 14:19:22 – 14:20:15 | 0,9 |
| Tramo 3 · `node --check`, eslint, vitest | 14:20:15 – 14:20:45 | 0,5 |
| Informe | 14:20:45 – 14:21:27 | 0,7 |
| **Subtotal hasta el STOP-A** | 14:18:15 – 14:21:27 | **3,2 min** |
| A-1 · edición, `node --check`, eslint, pruebas 5', 7', 7b e informe | 14:37 – 14:40 | ~3 |
| **Total de la tanda (sin la espera entre el STOP-A y el A-1)** | | **~6 min** |

Tras el A-1 no se volvió a correr vitest: el A-1 pedía `node --check` y eslint, y no toca ningún archivo que vitest cubra.

## 8 · Commits

**C.0.** `.claude/hooks/protegidos-abiertos.json` volvió al estado normal (`{ "campaña": null, "archivos": [], "hasta": null }`) antes del mapa. No hubo reapertura.

**C.1.** Victor aprobó este mapa en el STOP-C1:

| Commit | Archivos |
|---|---|
| (a) `AGE-1a` | `.gitignore` · `.claude/settings.json` · `.claude/hooks/cerrojos.mjs` · `.claude/hooks/protegidos.json` · `.claude/hooks/protegidos-abiertos.json` |
| (b) `AGE-1b` | `CLAUDE.md` |
| (c) `AGE-1c` | `docs/reportes/AJILEI_AGE-1_Fase0_Informe_v1.0.md` · `docs/reportes/AJILEI_AGE-1_Fase1a_Informe_v1.0.md` |

**C.2.** Tres commits atómicos por ruta explícita, en este orden, con `git commit -F` y la línea `Co-Authored-By`. El push lo hace Victor (desde el A-1, el cerrojo bloquea todo `git push` desde Claude Code).
