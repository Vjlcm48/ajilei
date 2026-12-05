// .claude/hooks/cerrojos.mjs — AGE-1 · Cerrojos de la doctrina AJILEI (hook PreToolUse)
// Entrada: el JSON del evento por stdin. Salida: nada (exit 0) o motivo por stderr + exit 2,
// que bloquea la herramienta antes de que actúe.
// Tres llaves: (1) protegidos, (2) git atómico por ruta, sin --force y sin push (el push es de Victor), (3) sin !important en CSS.
// Vigila las dos terminales de Claude Code en Windows: Bash (Git Bash) y PowerShell.
// Falla abierto: si el JSON no se puede leer, no bloquea (exit 0). El cerrojo nunca debe
// parar el trabajo por un error propio.

import { readFileSync, existsSync, writeSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));

let crudo = '';
process.stdin.setEncoding('utf8');
for await (const trozo of process.stdin) crudo += trozo;

let evento;
try { evento = JSON.parse(crudo); } catch { process.exit(0); }

const herramienta = String(evento.tool_name ?? '');
const entrada = evento.tool_input ?? {};
const EDITORES = new Set(['Edit', 'Write', 'MultiEdit']);
const TERMINALES = new Set(['Bash', 'PowerShell']);

const normaliza = (p) => String(p ?? '').replace(/\\/g, '/').replace(/\/+/g, '/').toLowerCase();
// Una ruta coincide con una entrada de la lista si es igual o termina en «/» + entrada.
const coincide = (ruta, p) => Boolean(p) && (ruta === p || ruta.endsWith('/' + p));

function leerJson(nombre, porDefecto) {
  const ruta = join(AQUI, nombre);
  if (!existsSync(ruta)) return porDefecto;
  try { return JSON.parse(readFileSync(ruta, 'utf8')); } catch { return porDefecto; }
}

function bloquear(motivo) {
  writeSync(2, `CERROJO AJILEI · ${motivo}\n`);
  process.exit(2);
}

// (1) Protegidos: solo se editan con autorización vigente
if (EDITORES.has(herramienta)) {
  const ruta = normaliza(entrada.file_path);
  const protegidos = leerJson('protegidos.json', {}).archivos ?? [];
  const abiertos = leerJson('protegidos-abiertos.json', {});
  const d = new Date();
  const hoy = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const vigente = !abiertos.hasta || String(abiertos.hasta) >= hoy;
  const autorizados = vigente ? (abiertos.archivos ?? []) : [];
  const tocado = protegidos.find((p) => coincide(ruta, normaliza(p)));
  if (tocado && !autorizados.some((a) => coincide(ruta, normaliza(a)))) {
    bloquear(`«${tocado}» es un archivo protegido (lista canónica: docs/AJILEI_Protegidos_v1.0.md). ` +
      'Solo se abre con una ficha que lo autorice por escrito y con la autorización vigente en ' +
      '.claude/hooks/protegidos-abiertos.json. No lo edites: STOP y repórtalo.');
  }
}

// (2) Git: commits atómicos por ruta explícita, push sin fuerza (Bash y PowerShell)
if (TERMINALES.has(herramienta)) {
  const cmd = String(entrada.command ?? '');
  const reglas = [
    [/\bgit\s+add\b[^;&|\n]*\s(-A|--all|-u|--update)\b/,
      'git add -A / --all / -u está prohibido: los commits son atómicos por ruta explícita.'],
    [/\bgit\s+add\s+(\.|\*)(\s|$)/,
      'git add . / git add * está prohibido: nombra cada archivo del commit.'],
    [/\bgit\s+commit\b[^;&|\n]*\s(-a|--all|-am)\b/,
      'git commit -a / -am está prohibido: solo entra lo añadido por ruta.'],
    [/\bgit\s+push\b[^;&|\n]*\s(-f|--force|--force-with-lease)\b/,
      'git push --force está prohibido: la ceremonia de tres SHA no admite reescribir el remoto.'],
    [/(^|[;&|(]\s*)git\s+push\b/,
      'git push lo hace Victor (ceremonia de tres SHA), en cualquier rama y aunque sea --dry-run. Pega los comandos del push en el informe y para.'],
  ];
  for (const [patron, motivo] of reglas) if (patron.test(cmd)) bloquear(motivo);
}

// (3) CSS aditivo estricto: nada de !important en el texto que entra. Los comentarios /* … */
// se quitan antes de buscar: un comentario que diga «sin !important» no es una declaración
// (rojo falso de la lámina TIE-1b 1b-iiiL; AGE-1f).
if (EDITORES.has(herramienta) && normaliza(entrada.file_path).endsWith('.css')) {
  const nuevo = [entrada.new_string, entrada.content, ...((entrada.edits ?? []).map((e) => e?.new_string))]
    .filter(Boolean).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
  if (/!\s*important\b/i.test(nuevo)) {
    bloquear('`!important` está prohibido (CSS aditivo estricto). Sube la especificidad lo mínimo, ' +
      'p. ej. `:not(html)`, y nunca dependas del orden de carga.');
  }
}

process.exit(0);
