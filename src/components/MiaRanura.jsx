import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { trozos } from '../lib/trozos'
import { ociosoDelNavegador } from '../lib/cargarMesa'
import { registrarJugar } from '../lib/miaJugar'

// ── ASI-1 · La ranura de Mia ────────────────────────────────────────────────
// Rector: AJILEI_ASI-1_Fase1L_Lamina_v1.0.md §2.4 (la receta de la franja de la Noche).
// De la entrada solo viaja ESTO y los cargadores (`trozos.miaVisible`, `trozos.mia`): la
// burbuja, la ventana, su hoja, sus textos y sus imágenes llegan en su trozo, pedido en un
// momento ocioso. Sin el trozo (sin red), no hay burbuja y nada más cambia.
// La monta `App` en `conVideo`: al pasar de una pantalla con barra a otra no se desmonta.
//
// K-8 (tanda de código §4.3) · CON EL INTERRUPTOR EN NO, EL TROZO NO SE PIDE. La ranura
// pide primero el interruptor (`lib/miaVisible`, un trozo diminuto: así `ajilei.mia` no
// viaja en la entrada, INV-84), lo lee y solo con Sí pide `mia`; si pasa a Sí después (la
// fila del ⚙ o «Pregúntale a Mia»), lo pide entonces. Una vez llegado se queda: al
// esconderla, `Mia` sigue montada para pintar el aviso «Mia se ocultó…».
//
// AJUSTE A-5 (AJILEI_ASI-1_Fase1_Ajuste_A5_v1.0.md):
//   · N-4 · la ranura sigue montada UNA vez en el marco (`conVideo`): al pasar entre pantallas
//     con barra, la burbuja no se desmonta; la pantalla le llega por `pantalla`.
//   · N-5/N-6 · ENTRAR A JUGAR: `App` pasa por `antesDeJugar` (`lib/miaJugar`, en la entrada)
//     antes de cambiar a la mesa, la partida PvP o la guiada; la ranura le da a `Mia` con qué
//     apuntarse (`registrarJugar`) para colapsar antes.
//   · N-1 · la espera de la primera vez es la de ABRIR LA APP: solo si el interruptor estaba en
//     Sí al leerlo por primera vez en la sesión (`esperaInicial`). Encendida después (el ⚙ o
//     «Pregúntale a Mia»), la burbuja nace en el acto.
const nada = () => () => {}
const no = () => false

// En la sesión (memoria de módulo): lo que decía el interruptor la primera vez que se leyó.
let siAlAbrir = null

export default function MiaRanura(props) {
  const [interruptor, setInterruptor] = useState(null)
  const [Mia, setMia] = useState(null)

  useEffect(() => {
    let vivo = true
    ociosoDelNavegador(() => {
      if (!vivo) return
      trozos.miaVisible.cargar().then((m) => {
        if (siAlAbrir === null) siAlAbrir = m.miaVisible.leer()
        if (vivo) setInterruptor(m.miaVisible)
      }).catch(() => {})
    })
    return () => { vivo = false }
  }, [])

  const suscribir = useCallback((f) => (interruptor ? interruptor.suscribir(f) : nada()), [interruptor])
  const visible = useSyncExternalStore(suscribir, interruptor ? interruptor.leer : no)

  const pedir = visible && !Mia
  useEffect(() => {
    if (!pedir) return undefined
    let vivo = true
    trozos.mia.cargar().then((m) => { if (vivo) setMia(() => m.default) }).catch(() => {})
    return () => { vivo = false }
  }, [pedir])

  return Mia ? <Mia {...props} esperaInicial={siAlAbrir === true} registrarJugar={registrarJugar} /> : null
}
