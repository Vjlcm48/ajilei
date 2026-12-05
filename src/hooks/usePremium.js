import { useEffect, useRef, useState } from 'react'

// ── TIE-1b 1b-iii · Quién es Premium en la sala de espera ───────────────────
// Rector: AJILEI_TIE-1b_Fase1b-iii_Premium_v1.0.md §2.1–§2.2. Molde de `useAvataresDe`:
// UNA llamada a `premium_de` por carga de la sala con los nombres de las sillas (la propia
// incluida: el servidor contesta por todos, INV-97) y, si llegan sillas nuevas, otra solo
// con los nombres nuevos. Si la llamada falla, nadie lleva corona: nunca un hueco ni un error.
const claveDe = (nombre) => String(nombre).toLowerCase()

/** `(nombre) => boolean`: si ese nombre es Premium según `api.premiumDe` (`lib/premiumApi`). */
export function usePremiumDe(api, nombres) {
  const clave = [...new Set((Array.isArray(nombres) ? nombres : []).filter(Boolean).map(claveDe))].sort().join(',')
  const [mapa, setMapa] = useState(() => new Map())
  const pedidos = useRef(new Set())
  useEffect(() => {
    if (!api || !clave) return undefined
    const ya = pedidos.current
    const faltan = clave.split(',').filter((k) => !ya.has(k))
    if (!faltan.length) return undefined
    for (const k of faltan) ya.add(k)
    let resuelto = false
    api.premiumDe(faltan).then((m) => {
      resuelto = true
      if (m) setMapa((viejo) => new Map([...viejo, ...m]))
    })
    // StrictMode monta dos veces: lo que quedó en vuelo se vuelve a poder pedir.
    return () => { if (!resuelto) for (const k of faltan) ya.delete(k) }
  }, [api, clave])
  return (nombre) => nombre != null && mapa.get(claveDe(nombre)) === true
}
