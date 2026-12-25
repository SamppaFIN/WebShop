"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { OrderDetails } from "@/components/checkout/OrderDetails"
import { StageScene } from "@/components/stage/StageScene"
import { buttonVariants } from "@/components/ui/button"
import { useHydrated } from "@/lib/useHydrated"
import { useOrderStore } from "@/store/orderStore"
import { cn } from "@/lib/utils"

export function Confirmation() {
  const id = useSearchParams().get("id")
  const hydrated = useHydrated()
  const order = useOrderStore((s) => s.orders.find((o) => o.id === id))

  if (!hydrated) return <div className="min-h-[70vh]" aria-busy="true" />

  if (!order) {
    return (
      <div className="page-x page-top min-h-[60vh]">
        <StageScene mode="off" />
        <h1 className="text-4xl md:text-5xl">Tilausta ei löytynyt</h1>
        <p className="mt-4 max-w-[60ch] text-lg">
          Tilaukset tallentuvat vain siihen selaimeen, jolla ne tehtiin. Avaa sivu samalla selaimella tai tee uusi testitilaus.
        </p>
        <Link href="/products" className={cn(buttonVariants({ size: "lg", className: "mt-6" }))}>
          Katso tuotteet
        </Link>
      </div>
    )
  }

  return (
    <div className="pt-[44svh] side:page-x side:pt-36">
      <StageScene mode="cart" ids={order.items.map((i) => i.productId)} />
      <div className="rounded-t-[2rem] bg-card px-4 py-8 text-card-foreground side:w-[50vw] side:max-w-2xl side:rounded-[2rem] side:p-10">
        <h1 className="text-4xl md:text-5xl">Kiitos tilauksesta</h1>
        <p className="mt-4 text-lg">
          Testimaksu hyväksyttiin ja tilauksesi numero on <strong>{order.id}</strong>. Tämä on demo, joten mitään ei veloitettu, toimiteta tai
          lähetetä sähköpostiin.
        </p>
        <div className="mt-8 border-t">
          <OrderDetails order={order} />
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/orders" className={cn(buttonVariants({ size: "lg" }))}>
            Omat tilaukset
          </Link>
          <Link href="/products" className={cn(buttonVariants({ size: "lg", variant: "outline" }))}>
            Jatka ostoksia
          </Link>
        </div>
      </div>
    </div>
  )
}
