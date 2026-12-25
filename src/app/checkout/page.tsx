"use client"

import { useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ContactFields } from "@/components/checkout/ContactFields"
import { OptionCard } from "@/components/checkout/OptionCard"
import { ProductImage } from "@/components/product/ProductImage"
import { Button, buttonVariants } from "@/components/ui/button"
import { validateContact, type ContactErrors } from "@/lib/checkout"
import { PaymentDeclinedError, payWithTestCard, testCards } from "@/lib/payment"
import { deliveryMethods, getCartLines, getShippingPrice, getTotals } from "@/lib/pricing"
import { useHydrated } from "@/lib/useHydrated"
import { cn, formatPrice } from "@/lib/utils"
import { useAccountStore } from "@/store/accountStore"
import { useCartStore } from "@/store/cartStore"
import { createOrderId, useOrderStore } from "@/store/orderStore"

type Status = "idle" | "paying" | "paid"

const priceLabel = (price: number) => (price === 0 ? "Ilmainen" : formatPrice(price))

export default function CheckoutPage() {
  const router = useRouter()
  const hydrated = useHydrated()
  const { items, clearCart } = useCartStore()
  const { user, saveUser } = useAccountStore()
  const addOrder = useOrderStore((s) => s.addOrder)

  const formRef = useRef<HTMLFormElement>(null)
  const [deliveryId, setDeliveryId] = useState(deliveryMethods[0].id)
  const [cardId, setCardId] = useState(testCards[0].id)
  const [errors, setErrors] = useState<ContactErrors>({})
  const [paymentError, setPaymentError] = useState("")
  const [status, setStatus] = useState<Status>("idle")

  if (!hydrated) return <div className="min-h-[70vh]" aria-busy="true" />

  if (status === "paid") {
    return (
      <p role="status" className="page-x min-h-[70vh] py-16 text-xl">
        Maksu hyväksytty. Avataan tilausvahvistus…
      </p>
    )
  }

  const lines = getCartLines(items)
  if (lines.length === 0) {
    return (
      <div className="page-x min-h-[60vh] py-16">
        <h1 className="text-4xl md:text-5xl">Kassa</h1>
        <p className="mt-4 text-lg">Ostoskorisi on tyhjä. Lisää koriin jotain, niin pääset maksamaan.</p>
        <Link href="/products" className={cn(buttonVariants({ size: "lg", className: "mt-6" }))}>
          Katso tuotteet
        </Link>
      </div>
    )
  }

  const delivery = deliveryMethods.find((m) => m.id === deliveryId) ?? deliveryMethods[0]
  const { subtotal, shipping, total, vat } = getTotals(lines, delivery)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (status !== "idle") return
    const form = new FormData(event.currentTarget)
    const { data, errors: contactErrors } = validateContact(form)
    setPaymentError("")
    setErrors(contactErrors ?? {})
    if (contactErrors) {
      const [firstInvalid] = Object.keys(contactErrors)
      formRef.current?.querySelector<HTMLInputElement>(`[name="${firstInvalid}"]`)?.focus()
      return
    }

    setStatus("paying")
    try {
      const paymentId = await payWithTestCard(cardId)
      const { email, ...shippingAddress } = data
      const id = createOrderId()
      addOrder({
        id,
        email,
        items: lines.map(({ product, quantity }) => ({
          productId: product.id,
          title: product.title,
          quantity,
          priceAtPurchase: product.price,
        })),
        subtotal,
        shipping,
        totalAmount: total,
        deliveryMethod: delivery.name,
        shippingAddress,
        paymentId,
        createdAt: new Date().toISOString(),
      })
      if (form.get("remember")) saveUser({ email, fullName: shippingAddress.fullName, address: shippingAddress })
      setStatus("paid")
      clearCart()
      router.push(`/checkout/success?id=${id}`)
    } catch (error) {
      setStatus("idle")
      setPaymentError(
        error instanceof PaymentDeclinedError
          ? `${error.message} Mitään ei veloitettu. Valitse toinen kortti ja yritä uudelleen.`
          : "Maksu keskeytyi. Yritä uudelleen."
      )
    }
  }

  return (
    <div className="page-x py-8 md:py-12">
      <h1 className="text-4xl md:text-5xl">Kassa</h1>
      <form ref={formRef} onSubmit={handleSubmit} noValidate className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-16">
        <div className="space-y-12">
          <section aria-labelledby="yhteystiedot">
            <h2 id="yhteystiedot" className="mb-5 text-2xl">
              Yhteystiedot ja osoite
            </h2>
            <ContactFields user={user} errors={errors} />
            <label className="mt-4 flex cursor-pointer items-center gap-3">
              <input type="checkbox" name="remember" defaultChecked={user !== null} className="size-5 accent-primary" />
              Muista tietoni tässä selaimessa
            </label>
          </section>

          <fieldset>
            <legend className="mb-5 font-heading text-2xl font-bold tracking-tight">Toimitustapa</legend>
            <div className="space-y-3">
              {deliveryMethods.map((method) => (
                <OptionCard
                  key={method.id}
                  name="delivery"
                  value={method.id}
                  checked={deliveryId === method.id}
                  onSelect={setDeliveryId}
                  title={method.name}
                  description={method.description}
                  aside={priceLabel(getShippingPrice(method, subtotal))}
                />
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-2 font-heading text-2xl font-bold tracking-tight">Maksu</legend>
            <p className="mb-5 max-w-[60ch] text-muted-foreground">
              Demokauppa ei kysy oikean kortin tietoja. Valitse testikortti sen mukaan, minkä lopputuloksen haluat nähdä.
            </p>
            <div className="space-y-3">
              {testCards.map((card) => (
                <OptionCard
                  key={card.id}
                  name="card"
                  value={card.id}
                  checked={cardId === card.id}
                  onSelect={setCardId}
                  title={card.number}
                  description={card.description}
                />
              ))}
            </div>
          </fieldset>
        </div>

        <section aria-labelledby="yhteenveto" className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-lg bg-muted p-5 md:p-7">
            <h2 id="yhteenveto" className="text-2xl">
              Tilauksesi
            </h2>
            <ul className="mt-4">
              {lines.map(({ product, quantity, lineTotal }) => (
                <li key={product.id} className="flex items-center gap-4 border-b py-3">
                  <ProductImage product={product} alt="" className="w-16 shrink-0" />
                  <p className="flex-1">
                    <span className="block font-medium">{product.title}</span>
                    <span className="text-muted-foreground">{quantity} kpl</span>
                  </p>
                  <p className="tabular-nums">{formatPrice(lineTotal)}</p>
                </li>
              ))}
            </ul>
            <dl className="mt-4 grid grid-cols-[1fr_auto] gap-y-1.5 tabular-nums">
              <dt>Välisumma</dt>
              <dd className="text-right">{formatPrice(subtotal)}</dd>
              <dt>{delivery.name}</dt>
              <dd className="text-right">{priceLabel(shipping)}</dd>
              <dt className="mt-2 text-xl font-semibold">Yhteensä</dt>
              <dd className="mt-2 text-right text-xl font-semibold">{formatPrice(total)}</dd>
              <dt className="text-muted-foreground">Sisältää ALV 25,5 %</dt>
              <dd className="text-right text-muted-foreground">{formatPrice(vat)}</dd>
            </dl>

            {paymentError && (
              <p role="alert" className="mt-5 rounded-lg border border-destructive p-3 text-destructive">
                {paymentError}
              </p>
            )}
            <Button type="submit" size="lg" className="mt-5 w-full" disabled={status === "paying"}>
              {status === "paying" ? "Käsitellään maksua…" : `Maksa ${formatPrice(total)}`}
            </Button>
          </div>
        </section>
      </form>
    </div>
  )
}
