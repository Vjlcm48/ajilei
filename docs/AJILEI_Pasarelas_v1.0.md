# AJILEI · Pasarelas de pago y estructura de cobro

**Documento normativo** · `AJILEI_Pasarelas_v1.0.md`
**Versión:** 1.0 · **Fecha:** 2026-11-15 · **Estado:** sellado por Victor
**Sustituye a:** las decisiones de agosto de 2026 (Paddle + Coinbase Commerce) y la nota «cripto solo en planes prepagados»
**Documentos relacionados:** `AJILEI_Tienda_v1.0.md` (catálogo y precios) · `AJILEI_Ruta_2026-11-14.md` (cronograma) · ECO-1 (libro de movimientos)

---

## 0. Resumen ejecutivo

AJILEI cobra con **un solo proveedor: Stripe**, a nombre de **HEPTACREATION LLC** (Illinois, constitución prevista en enero de 2027).

- **Tarjetas, billeteras y suscripciones:** Stripe Checkout alojado + Stripe Billing.
- **Cripto desde el día uno:** método «Crypto» de Stripe, en **USDC**, liquidado en dólares.
- **Impuestos del comprador:** Stripe como *merchant of record* mediante **Managed Payments** (plan A). Si Stripe no concede la elegibilidad, **Stripe Tax** con venta inicial limitada a EE. UU. y Latinoamérica (plan B). En ambos casos el código es el mismo.
- **IVA / sales tax:** se **suma** al precio en el checkout (el precio de la tienda es neto).
- **Fuera:** Paddle (prohíbe moneda virtual), Coinbase Commerce (cerrado el 31-mar-2026), pasarelas offshore de USDT TRC-20 (zona gris).

---

## 1. Propósito y alcance

Define cómo entra el dinero real a AJILEI: la estructura legal y bancaria, el proveedor de cobro, los métodos de pago, la arquitectura técnica del cobro y las reglas de producto que mantienen a AJILEI en la categoría de **juego social de cartas con moneda virtual de circuito cerrado**.

No cubre: precios y catálogo (en `AJILEI_Tienda_v1.0.md`), publicidad con recompensa (ECO-1 1g), ni la contabilidad interna de la LLC.

---

## 2. Criterios rectores (Victor, 2026-11-15)

| # | Criterio | Consecuencia |
|---|---|---|
| C-1 | **Legalidad: zona lo más blanca posible** | Solo proveedores regulados en EE. UU. que admitan por escrito la moneda virtual de circuito cerrado. Ninguna pasarela offshore ni sin verificación. |
| C-2 | **Realizable para una empresa de una persona** | Un solo proveedor, una sola integración, una sola conciliación; el cumplimiento fiscal extranjero lo asume el proveedor. |
| C-3 | **Las comisiones son manejables** | Se acepta el sobrecoste del *merchant of record* (~6,4 % + $0,30) a cambio de C-1 y C-2. |
| C-4 | **Cripto desde el inicio, sí o sí** | USDC vía Stripe el día del lanzamiento; no se aplaza. |
| C-5 | **Una sola ruta para tarjetas, la más universal** | Stripe. |

---

## 3. Decisiones selladas

| ID | Decisión | Razón |
|---|---|---|
| D-1 | La entidad que cobra es **HEPTACREATION LLC** (Illinois), con EIN y cuenta bancaria propia. La cuenta de Stripe nace a nombre de la LLC, nunca a título personal. | Separación patrimonial; Stripe exige empresa de EE. UU. para recibir stablecoins; la revisión de Managed Payments considera el tipo de negocio. |
| D-2 | Objeto social: «desarrollo de software y aplicaciones» (o la fórmula amplia «cualquier actividad lícita» que Illinois admite). | No amarra a futuros productos (SumaMente, recepcionista IA, etc.). |
| D-3 | **Proveedor único de cobro: Stripe.** | Único gran procesador cuya política escribe la excepción de AJILEI: la venta de moneda o artículos dentro del juego solo está restringida «unless the business is the operator of the virtual world». Cubre tarjetas, billeteras, métodos locales, suscripciones y cripto en una cuenta. |
| D-4 | **Plan A: Managed Payments** (Stripe como merchant of record). **Plan B: Stripe Tax** con geografía de venta inicial = EE. UU. + Latinoamérica, abriendo Europa cuando el volumen justifique el registro en el IVA europeo (ventanilla única no-UE). | Con el plan A, Stripe (a través de *Sold through Link, LLC*) calcula, cobra y declara IVA/sales tax en 80+ países; HEPTACREATION no se registra ni declara fuera de EE. UU. El plan B mantiene la misma integración y mueve la carga fiscal a Victor, por eso se acota la geografía. |
| D-5 | **Cripto = método «Crypto» de Stripe, en USDC**, activo el día uno, para packs y Premium. Liquidación en dólares al saldo de Stripe (HEPTACREATION nunca custodia cripto). | Única vía blanca disponible; 1,5 % sin contracargos; Stripe ya admite suscripciones con stablecoin. |
| D-6 | **No se acepta USDT ni la red TRC-20.** | Ningún proveedor regulado de EE. UU. lo ofrece hoy; las pasarelas que lo hacen son offshore y rompen C-1. Se revisa si Stripe o Coinbase Business añaden USDT (Coinbase lo anuncia como «coming soon»). |
| D-7 | **Coinbase queda fuera del cobro.** Coinbase Commerce cerró el 31-mar-2026; Coinbase Business es custodial, solo USDC y no aporta nada que Stripe no dé. | Un proveedor menos. Si algún día se quiere tesorería en USDC, sería una cuenta Coinbase Business opcional, no una pasarela. |
| D-8 | **Paddle queda fuera y no se solicita.** | Su política prohíbe «virtual currency or stored value» y «games of chance» sin distinguir circuito cerrado: riesgo de cierre de cuenta con fondos retenidos. |
| D-9 | **El IVA / sales tax se suma al precio** en el checkout. El precio de la tienda ($1,99, $3,99…) es el precio neto en todos los países; el comprador ve el impuesto de su país añadido. | El neto de HEPTACREATION es igual en todo el mundo; precios de catálogo estables. |
| D-10 | La **regla de agosto «cripto solo en planes prepagados de 6 y 12 meses» cae**: con Stripe, Premium mensual también puede pagarse en USDC. | Stripe guarda la billetera como método de pago recurrente. |
| D-11 | El desarrollo de la tienda con dinero real **no espera** a Stripe: se construye y prueba en **modo de prueba** de Stripe; solo el **encendido en producción con Managed Payments** espera la revisión de elegibilidad. | El Checkout es el mismo con o sin `managed_payments[enabled]`. |

---

## 4. Estructura legal y bancaria

1. **LLC en Illinois** — primera quincena de enero de 2027 (Secretary of State; informe anual posterior). Unipersonal (*single-member*), tributación por defecto como *disregarded entity* salvo que el contador recomiende otra.
2. **EIN** del IRS (gratis, en línea, el mismo día).
3. **Cuenta bancaria de la LLC** en EE. UU. — recibe los pagos de Stripe (tarjetas y cripto, todo en dólares).
4. **Cuenta de Stripe** a nombre de la LLC — EIN, dirección de la empresa, cuenta bancaria, descripción del producto (ver §8.2), sitio `ajilei.io` con Términos, Privacidad y Reembolsos publicados.
5. **Activaciones en Stripe:** aceptar los términos de Managed Payments y solicitar la revisión; solicitar el método Crypto; configurar Stripe Billing (Premium); fijar «impuesto sumado al precio».
6. **Obligaciones que siguen siendo de HEPTACREATION:** impuesto sobre la renta federal e Illinois sobre el ingreso neto depositado; responsabilidad del producto (acreditar HC, política de reembolsos, soporte); contabilidad de la LLC.

> Nota: la cuenta de Stripe **no** se abre antes de la LLC. Abrirla a título personal y migrar después crea dos historiales y complica la revisión.

---

## 5. Proveedores evaluados (2026-11-15)

| Proveedor | Hallazgo verificado | Veredicto |
|---|---|---|
| **Stripe** | Restringe «sale of in-game currency or game items, **unless the business is the operator of the virtual world**». Prohíbe juegos de cartas «with a monetary or material prize» — AJILEI no tiene premios reales. Managed Payments: merchant of record para productos digitales, videojuegos elegibles, empresa en EE. UU. elegible, 80+ países cubiertos, 3,5 % adicional. Crypto: USDC en Tempo, Ethereum, Solana, Polygon y Base, 1,5 %, liquidación en USD, solo empresas de EE. UU. (excepto Nueva York). | **Elegido.** |
| **Xsolla** | Merchant of record nacido para videojuegos; módulo de moneda virtual; ~5 %. | Blanco, pero obligaría a un segundo proveedor para cripto y a una negociación comercial. Descartado por C-2 y C-5. |
| **Paddle** | Prohíbe «virtual currency or stored value» y «games of chance». | **Fuera.** |
| **Coinbase Commerce** | Cerrado el 31-mar-2026. | **Fuera.** |
| **Coinbase Business** | Sustituto de Commerce: custodial, KYB, solo USDC (USDT «coming soon»), redes EVM, 1 %. | Innecesario con Stripe. |
| **Pasarelas USDT TRC-20** (NOWPayments, Cryptomus, Aurpay y similares) | Offshore, poca o ninguna verificación. | **Fuera** por C-1. |

---

## 6. Arquitectura técnica del cobro

### 6.1 Flujo

```
Jugador (PWA)                Stripe                         Supabase
─────────────                ──────                         ────────
Tienda → «Comprar»  ──►  Checkout Session alojado
                          (managed_payments[enabled]=true
                           o Stripe Tax en plan B)
                          Paga: tarjeta / Apple Pay /
                          Google Pay / método local /
                          Crypto (USDC desde billetera)
                                   │
                                   ▼  webhook checkout.session.completed
                                                           ──► Edge Function `stripe-webhook`
                                                               · verifica firma del webhook
                                                               · clave idempotente =
                                                                 `stripe:<session_id>`
                                                               · acredita HC en el libro de ECO-1
                                                                 (misma familia que `comprar_articulo`)
                                                               · o activa Premium (Billing)
Vuelve a ajilei.io  ◄──  success_url                      ◄── el cliente relee el saldo
```

### 6.2 Reglas técnicas

- **Solo Checkout alojado** (requisito de Managed Payments; es además la superficie PCI más simple). Nada de Elements ni de formularios de tarjeta propios.
- **Un producto de Stripe por artículo de la tienda** (cuatro packs, tres planes Premium), cada uno con un **código fiscal de videojuegos** marcado «Eligible for Managed Payments» (familia `txcd_10201xxx`). Los precios en Stripe son la fuente de verdad del dinero; `AJILEI_Tienda_v1.0.md` la del catálogo. Una prueba del arnés verifica que coinciden (como ya hace el test de precios config ↔ servidor).
- **El cliente nunca acredita HC.** Solo el webhook, verificado por firma, escribe en el libro. Si el webhook llega dos veces, la clave idempotente devuelve `repetido` sin cobrar dos veces (misma regla que la 1a-i de TIE-1).
- **Premium** con Stripe Billing: suscripción mensual / semestral / anual; el webhook `invoice.paid` renueva el bono mensual de HC y `customer.subscription.deleted` apaga la corona.
- **Cripto:** el método Crypto se activa en el panel; Stripe lo muestra solo cuando corresponde (métodos dinámicos). El jugador conecta su billetera en `crypto.stripe.com`, paga USDC, y a HEPTACREATION le llegan dólares. No hay código distinto para cripto.
- **Modo de prueba primero:** tarjetas de prueba, webhook local con la CLI de Stripe, cripto simulado. El arnés gana un modo `pago` con los estados: pagado · cancelado · webhook repetido · firma inválida · Premium renovado · Premium cancelado.
- **Secretos:** la clave secreta de Stripe y el secreto del webhook viven solo en los secretos de la Edge Function (nunca en `src/`, nunca en Cloudflare Pages).

### 6.3 Comisiones de referencia (plan A)

Tarjeta: 2,9 % + $0,30 + 3,5 % (Managed Payments) ≈ **6,4 % + $0,30**. Cripto: **1,5 %** (más el 3,5 % si el pago cripto corre dentro de Managed Payments; por confirmar en la consulta 2).

| Pack / plan | Precio neto | Neto aprox. con tarjeta | Neto aprox. con USDC (sin MP) |
|---|---|---|---|
| 5.000 HC | $1,99 | $1,56 | $1,96 |
| 12.000 HC | $3,99 | $3,43 | $3,93 |
| 20.000 HC | $5,99 | $5,31 | $5,90 |
| 50.000 HC | $9,99 | $9,05 | $9,84 |
| Premium 1 mes | $2,99 | $2,50 | $2,95 |
| Premium 6 meses | $11,99 | $10,92 | $11,81 |
| Premium 1 año | $19,99 | $18,41 | $19,69 |

El IVA/sales tax del país del comprador se **suma** encima de estos precios (D-9) y lo declara Stripe. Ejemplo España (21 %): el pack de $1,99 se cobra $2,41.

---

## 7. Catálogo cobrable (referencia)

Lo que se vende con dinero real es exactamente lo sellado en `AJILEI_Tienda_v1.0.md`: los cuatro packs de Heptacoins y los tres planes Premium. Avatares, tapetes y reversos **se pagan solo en HC**, nunca en dinero. Ningún artículo se cobra en dinero fuera de Stripe.

---

## 8. Reglas de zona blanca (producto y textos legales)

### 8.1 Reglas de producto (invariantes)

| ID | Regla |
|---|---|
| ZB-1 | Las Heptacoins **no tienen valor monetario**, no son reembolsables en dinero, **no se transfieren entre cuentas** y **no se canjean** por nada fuera del juego. |
| ZB-2 | **Ningún premio real** en torneos, rankings ni eventos (ni dinero, ni objetos, ni tarjetas de regalo). Premios solo en HC o cosméticos. |
| ZB-3 | **Mayores de 18 años** en los Términos, por la mecánica de apuesta aunque la moneda sea virtual. |
| ZB-4 | Prohibido **vender, comprar o ceder cuentas o HC** fuera del juego; la detección de paso de HC entre cuentas en mesas privadas se trata como infracción de términos, no como función. |
| ZB-5 | Ninguna imagen de billetes o monedas reales junto a las HC; ningún texto «1.000 HC = $X» fuera del precio del pack en la tienda. |
| ZB-6 | La compra de HC es una compra de **contenido digital consumible dentro de un videojuego**; así se describe ante Stripe, en los Términos y en los códigos fiscales. |

### 8.2 Descripción canónica del producto (para Stripe y para los textos legales)

> AJILEI es un juego social de cartas tradicional venezolano (PWA en ajilei.io) para jugar contra la máquina o entre personas. Los jugadores usan una moneda virtual de circuito cerrado («Heptacoins») que se obtiene jugando, viendo anuncios o comprando packs; se gasta solo dentro del juego en apuestas con la moneda virtual y en cosméticos. Las Heptacoins no tienen valor monetario, no se canjean, no se transfieren ni se retiran. No hay premios en dinero ni en bienes. Mayores de 18 años. Operado por HEPTACREATION LLC (Illinois, EE. UU.).

### 8.3 Textos legales requeridos antes de abrir la cuenta

- **Términos de servicio** (con ZB-1 a ZB-5 explícitos).
- **Política de reembolsos**: HC no consumidas, plazo, vía `soporte@ajilei.io`; Premium según la ley aplicable del comprador (Stripe la exige publicada).
- **Política de privacidad**: incluye la huella del correo que guarda el bono de bienvenida y los datos que Stripe recibe (Stripe es responsable de los datos de pago).
- Pie de la tienda: «Los precios no incluyen impuestos; se calculan en el pago según tu país.»

---

## 9. Las dos consultas a Stripe (listas para enviar)

Enviar desde el panel de Stripe (soporte) **después** de crear la cuenta de la LLC y **antes** de integrar en producción. En inglés, que es el idioma del equipo de revisión.

### Consulta 1 · Elegibilidad de Managed Payments

> **Subject:** Managed Payments eligibility — in-game virtual currency and subscriptions for a social card game
>
> Hello, we are HEPTACREATION LLC (Illinois). We operate AJILEI (ajilei.io), a progressive web app of a traditional Venezuelan social card game, played against AI or between players.
>
> Players use a closed-loop virtual currency ("Heptacoins") that is earned by playing, by watching rewarded ads, or by purchasing coin packs. Heptacoins are spent only inside the game (virtual-currency stakes at the tables and cosmetic items). They have no monetary value, cannot be redeemed, transferred between accounts, or withdrawn, and there are no cash or material prizes of any kind. The service is for adults 18+.
>
> We intend to sell, through Stripe Checkout: (a) four one-time consumable coin packs ($1.99–$9.99) and (b) a "Premium" subscription (monthly, 6-month, annual) that removes ads and grants a monthly coin bonus.
>
> Questions:
> 1. Are these products eligible for Managed Payments, with Stripe as merchant of record, under the video-game tax codes (txcd_10201xxx)? If so, which tax code should we use for the consumable coin packs and which for the subscription?
> 2. Is there anything in our model that you would classify under "games of chance/skill with a prize" or "stored value"? We want to confirm our understanding that a closed-loop in-game currency sold by the operator of the game is permitted.
>
> We are happy to provide our Terms of Service, refund policy and a demo account. Thank you.

### Consulta 2 · Método Crypto dentro de Managed Payments

> **Subject:** Crypto (stablecoin) payment method within Managed Payments Checkout Sessions
>
> Hello, for the same account (HEPTACREATION LLC / AJILEI) we would like to accept stablecoin payments (USDC) from day one.
>
> Questions:
> 1. Can the Crypto payment method be presented in a Checkout Session created with `managed_payments[enabled]=true`? If not, is the supported pattern to run a standard Checkout Session (with Stripe Tax) for crypto alongside Managed Payments for cards?
> 2. Does the Crypto method support both our one-time coin packs and our Premium subscriptions through Stripe Billing?
> 3. Please confirm settlement currency (USD to our Stripe balance) and the fee that applies when Crypto is used inside Managed Payments.
>
> Thank you.

**Qué hacer con las respuestas**

| Respuesta | Acción |
|---|---|
| C1 sí · C2 sí | Plan A completo: todo por Managed Payments, un solo Checkout. |
| C1 sí · C2 no | Plan A para tarjetas; cripto por Checkout estándar con Stripe Tax en la misma cuenta (dos sesiones, un proveedor). |
| C1 no | Plan B: Stripe Tax, geografía inicial EE. UU. + Latinoamérica; se reevalúa Xsolla para tarjetas solo si el volumen europeo lo exige. |
| Cualquier objeción a «games of chance» | Se responde con la descripción canónica (§8.2) y los Términos; no se cambia el producto. |

---

## 10. Secuencia operativa

| Paso | Cuándo | Quién | Entregable |
|---|---|---|---|
| 1 | Primera quincena de enero 2027 | Victor | LLC Illinois + EIN + cuenta bancaria |
| 2 | Misma semana | Victor (con guía) | Cuenta de Stripe a nombre de la LLC; Términos, Privacidad y Reembolsos publicados en ajilei.io |
| 3 | Al abrir la cuenta | Victor | Consultas 1 y 2 enviadas |
| 4 | En paralelo, desde ya si se quiere | Claude Code (campaña **PAS-1**) | Edge Function `stripe-webhook`, productos en modo de prueba, acreditación en el libro ECO-1, Premium en Billing, modo `pago` del arnés, pruebas A/B/C |
| 5 | Con las respuestas | Victor | Activar Managed Payments y Crypto en producción; fijar «impuesto sumado»; configurar la cuenta bancaria de pagos |
| 6 | Antes de la ola de testers grande | Victor | Compra real de prueba con tarjeta y con USDC (cuenta desechable), reembolso de prueba, verificación del depósito en el banco |
| 7 | Lanzamiento | — | Tienda con dinero real encendida |

La campaña PAS-1 ocupa el lugar «pasarelas conectadas» de `AJILEI_Ruta_2026-11-14.md`; la ruta se actualiza al abrir la campaña.

---

## 11. Riesgos y contingencias

| Riesgo | Probabilidad | Mitigación |
|---|---|---|
| Stripe niega Managed Payments | Media | Plan B (D-4) sin cambiar código. |
| Crypto no entra en el Checkout de Managed Payments | Media | Dos sesiones de Checkout, un proveedor (§9). |
| Stripe pide más información en la revisión («games of chance») | Media | Descripción canónica, Términos, cuenta demo; nunca prometer premios reales. |
| Fricción del pago cripto (USDT → USDC → billetera) | Alta para el usuario venezolano | Lámina del tutorial y Mia explican los tres pasos; se mide la conversión en MED-1; se revisa cuando Stripe o Coinbase añadan USDT. |
| Retención de fondos por disputa de categoría | Baja con Stripe (excepción escrita) | Mantener ZB-1…ZB-6 sin excepciones; no vender fuera de Stripe. |
| Cambios de política de Stripe | Baja | Revisar `stripe.com/legal/restricted-businesses` en cada ruta trimestral. |

---

## 12. Decisiones abiertas

| # | Pendiente | Cuándo se decide |
|---|---|---|
| P-1 | Código fiscal exacto de los packs consumibles (lo indica Stripe en la consulta 1). | Con la respuesta. |
| P-2 | Si se activa el modo de prueba de Stripe antes de la LLC (cuenta de prueba a nombre de Victor, desechable) para adelantar PAS-1. | Al abrir PAS-1. |
| P-3 | Política de reembolso de HC: plazo y condición «no consumidas». | Al redactar los Términos. |
| P-4 | Revisión de USDT cuando un proveedor regulado lo ofrezca. | Trimestral. |

---

## 13. Fuentes verificadas (2026-11-15)

- Stripe — Prohibited and Restricted Businesses: https://stripe.com/legal/restricted-businesses
- Stripe — Managed Payments eligibility: https://docs.stripe.com/payments/managed-payments/eligibility
- Stripe — Managed Payments, update checkout: https://docs.stripe.com/payments/managed-payments/update-checkout
- Stripe — Accept stablecoin payments: https://docs.stripe.com/payments/accept-stablecoin-payments
- Stripe — Stablecoin payments for subscriptions: https://stripe.com/blog/introducing-stablecoin-payments-for-subscriptions
- Paddle — What am I not allowed to sell: https://paddle.com/help/start/intro-to-paddle/what-am-i-not-allowed-to-sell-on-paddle
- Coinbase — Transitioning from Commerce to Business: https://help.coinbase.com/transitioning-from-coinbase-commerce-to-coinbase-business
- Coinbase — Prohibited use: https://www.coinbase.com/legal/prohibited_use
- Xsolla — Partner support (módulos y merchant of record): https://go.xsolla.com/partner-support

---

*Fin de `AJILEI_Pasarelas_v1.0.md`.*
