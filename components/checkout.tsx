"use client"

import { useEffect, useState } from "react"
import { EmbeddedCheckout, EmbeddedCheckoutProvider } from "@stripe/react-stripe-js"
import { loadStripe } from "@stripe/stripe-js"
import { AlertCircle, Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { startCheckoutSession } from "@/app/actions/stripe"

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
const stripePromise = publishableKey ? loadStripe(publishableKey) : null

export default function Checkout({ productId, onComplete }: { productId: string; onComplete?: () => void }) {
  const [clientSecret, setClientSecret] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let ignore = false

    async function createSession() {
      setClientSecret(null)
      setError(null)

      if (!stripePromise) {
        console.error("Falta la variable de entorno NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY")
        setError("El pago con tarjeta no está disponible en este momento porque falta la configuración de Stripe.")
        return
      }

      try {
        const [stripe, result] = await Promise.all([stripePromise, startCheckoutSession(productId)])
        if (ignore) return

        if (!stripe) {
          setError("No se pudo cargar el formulario de pago. Inténtalo de nuevo.")
        } else if (result.clientSecret) {
          setClientSecret(result.clientSecret)
        } else {
          setError(result.error ?? "No se pudo iniciar el pago. Inténtalo de nuevo.")
        }
      } catch {
        if (!ignore) {
          setError("No se pudo conectar con el servicio de pagos. Revisa tu conexión e inténtalo de nuevo.")
        }
      }
    }

    createSession()

    return () => {
      ignore = true
    }
  }, [productId, attempt])

  if (error) {
    return (
      <div role="alert" className="flex flex-col items-center justify-center gap-4 py-12 text-center">
        <AlertCircle className="h-10 w-10 text-destructive" />
        <p className="max-w-md text-muted-foreground">{error}</p>
        <Button onClick={() => setAttempt((n) => n + 1)}>Reintentar</Button>
      </div>
    )
  }

  if (!clientSecret) {
    return (
      <div role="status" className="flex flex-col items-center justify-center gap-3 py-12 text-muted-foreground">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span>Preparando el pago seguro...</span>
      </div>
    )
  }

  return (
    <div id="checkout">
      <EmbeddedCheckoutProvider stripe={stripePromise} options={{ clientSecret, onComplete }}>
        <EmbeddedCheckout />
      </EmbeddedCheckoutProvider>
    </div>
  )
}
