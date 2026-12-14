// ── ASI-1 · mia ─────────────────────────────────────────────────────────────
// Ficha AJILEI_ASI-1_Fase1_Codigo_v1.0.md §3.2; diseño: informe de la Fase 0, §6 B5. La
// llama el cliente (`miaCanal`) con el JWT de la sesión. Aquí solo se lee el entorno y se
// crean los clientes: el recorrido vive en `nucleo.js`, con sus pruebas en
// `scripts/testFuncionMia.test.js`.
//
// EL SECRETO `ANTHROPIC_API_KEY` lo pone Victor (`npx supabase secrets set … --remote`),
// fuera del repo y del chat (normativo §7.4). Sin él, la función responde 500 `servidor` y lo
// deja en el registro. La clave no se escribe nunca en el registro ni en una respuesta.
// Las llaves de Supabase y `SUPABASE_JWKS` las inyecta Supabase, como en `partida`.
//
// SOP-1 · EL SECRETO `RESEND_API_KEY` (también de Victor) manda el aviso de cada ticket a
// soporte. Sin él el ticket se guarda igual y queda sin aviso.
//
// EL CORPUS (`corpus.md`) viaja como archivo estático (`static_files` en config.toml) y se
// lee UNA vez al arrancar: idéntico al byte en cada llamada, que es la condición de la caché.
//
// SE DESPLIEGA CON `verify_jwt = false`: verifica el token ella misma, en local.

import Anthropic from 'npm:@anthropic-ai/sdk@1.18.0'
import { createClient } from 'npm:@supabase/supabase-js@2.112.4'
import { createLocalJWKSet, jwtVerify } from 'npm:jose@6.2.12'
import { REINTENTOS_CLAUDE, TOPE_CLAUDE_MS, crearAvisador, crearManejador, crearVerificador } from './nucleo.js'

const env = (k: string): string | null => {
  try { return Deno.env.get(k) ?? null } catch { return null }
}

function llaveSecreta(): string | null {
  const legada = env('SUPABASE_SERVICE_ROLE_KEY')
  if (legada) return legada
  const nueva = env('SUPABASE_SECRET_KEYS')
  if (!nueva) return null
  try {
    const obj = JSON.parse(nueva)
    return obj.default ?? Object.values(obj)[0] ?? null
  } catch { return null }
}

// ── El corpus ───────────────────────────────────────────────────────────────
// La ruta de un archivo estático cambia según cómo lo monte el entorno: junto al módulo, o
// relativa a la raíz de `supabase/`. Se prueban las dos; si ninguna sirve, 500 y registro.
async function leerCorpus(): Promise<string | null> {
  const rutas: (string | URL)[] = [new URL('./corpus.md', import.meta.url), './functions/mia/corpus.md', './corpus.md']
  for (const ruta of rutas) {
    try {
      const texto = await Deno.readTextFile(ruta)
      if (texto.trim()) return texto
    } catch { /* la siguiente */ }
  }
  return null
}
const CORPUS = await leerCorpus()
if (CORPUS) console.log(`ASI-1 mia: corpus cargado · ${CORPUS.length} caracteres`)
else console.error('ASI-1 mia: no se encontró corpus.md')

// ── Los clientes, perezosos ─────────────────────────────────────────────────
let admin: ReturnType<typeof createClient> | null = null
function cliente() {
  const base = env('SUPABASE_URL')
  const secreta = llaveSecreta()
  if (!base || !secreta) throw new Error(`faltan variables · SUPABASE_URL=${!!base} · secreta=${!!secreta}`)
  admin ??= createClient(base, secreta, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })
  return admin
}

let claude: Anthropic | null = null
function anthropic(): Anthropic {
  const clave = env('ANTHROPIC_API_KEY')
  if (!clave) throw new Error('falta ANTHROPIC_API_KEY')
  claude ??= new Anthropic({ apiKey: clave, timeout: TOPE_CLAUDE_MS, maxRetries: REINTENTOS_CLAUDE })
  return claude
}

function datos({ data, error }: { data: unknown, error: { code?: string, message: string } | null }, que: string) {
  if (error) throw new Error(`${que}: ${error.code ?? ''} ${error.message}`)
  return data
}

Deno.serve(crearManejador({
  verificarToken: crearVerificador({ jwks: env('SUPABASE_JWKS'), createLocalJWKSet, jwtVerify }),

  // Por columnas (INV-83): solo el nombre.
  leerNombre: async (uid: string) => (datos(
    await cliente().from('profiles').select('username').eq('id', uid).maybeSingle(),
    'profiles',
  ) as { username?: string } | null)?.username ?? null,

  contar: async (uid: string) => datos(await cliente().rpc('mia_contar', { p_uid: uid }), 'mia_contar') as string,

  devolver: async (uid: string) => datos(await cliente().rpc('mia_devolver', { p_uid: uid }), 'mia_devolver'),

  // deno-lint-ignore no-explicit-any
  preguntar: (peticion: any) => anthropic().messages.create(peticion),

  corpus: () => CORPUS,

  hayClave: () => !!env('ANTHROPIC_API_KEY'),

  // ── SOP-1 · el ticket ─────────────────────────────────────────────────────
  ofrecer: async (uid: string, respuesta: string) => datos(
    await cliente().rpc('soporte_ofrecer', { p_jugador: uid, p_respuesta: respuesta }), 'soporte_ofrecer',
  ) as boolean,

  guardar: async (uid: string, t: { respuesta: string, pantalla: string, mensaje: string }) => datos(
    await cliente().rpc('soporte_guardar', { p_jugador: uid, p_respuesta: t.respuesta, p_pantalla: t.pantalla, p_mensaje: t.mensaje }),
    'soporte_guardar',
  ) as { ok: boolean, id?: number, repetido?: boolean, avisos_hoy?: number, motivo?: string },

  // El correo de la cuenta, para el `Reply-To`: se lee de Auth al mandar el aviso y no se guarda.
  leerCorreo: async (uid: string) => {
    const { data, error } = await cliente().auth.admin.getUserById(uid)
    if (error) throw error
    return data.user?.email ?? null
  },

  avisar: crearAvisador({ clave: () => env('RESEND_API_KEY'), pedir: fetch }),

  marcarAviso: async (id: number) => datos(await cliente().rpc('soporte_aviso', { p_id: id }), 'soporte_aviso'),
}))
