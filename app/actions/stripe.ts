"use server"

import { stripe } from "../../lib/stripe"
import { PRODUCTS } from "../../lib/products"

export type CheckoutSessionResult = { clientSecret?: string; error?: string }

export async function startCheckoutSession(productId: string): Promise<CheckoutSessionResult> {
  if (!stripe) {
    console.error("Falta la variable de entorno STRIPE_SECRET_KEY")
    return { error: "El pago con tarjeta no está disponible en este momento porque falta la configuración de Stripe." }
  }

  const product = PRODUCTS.find((p) => p.id === productId)
  if (!product) {
    return { error: "El monto seleccionado no es válido. Elige otro monto e inténtalo de nuevo." }
  }

  try {
    const session = await stripe.checkout.sessions.create({
      ui_mode: "embedded",
      redirect_on_completion: "never",
      line_items: [
        {
          price_data: {
            currency: "cop",
            product_data: {
              name: product.name,
              description: product.description,
            },
            unit_amount: product.priceInCents,
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      locale: "es-419",
    })

    if (!session.client_secret) {
      return { error: "No se pudo iniciar la sesión de pago. Inténtalo de nuevo." }
    }

    return { clientSecret: session.client_secret }
  } catch (error) {
    console.error("Error al crear la sesión de pago de Stripe:", error)
    return { error: "No se pudo conectar con el servicio de pagos. Inténtalo de nuevo en unos segundos." }
  }
}
