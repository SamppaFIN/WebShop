"use client"

import Link from "next/link"
import { OrderDetails } from "@/components/checkout/OrderDetails"
import { StageScene } from "@/components/stage/StageScene"
import { buttonVariants } from "@/components/ui/button"
import { useHydrated } from "@/lib/useHydrated"
import { useOrderStore } from "@/store/orderStore"
import { cn } from "@/lib/utils"

export default function OrdersPage() {
  const hydrated = useHydrated()
  const orders = useOrderStore((s) => s.orders)

  return (
    <div className="page-x page-top min-h-[70vh]">
      <StageScene mode="off" />
      <h1 className="text-4xl md:text-5xl">Omat tilaukset</h1>
      <p className="mt-3 text-lg">Tällä selaimella tehdyt testitilaukset.</p>

      {hydrated && orders.length === 0 && (
        <div className="mt-8">
          <p className="text-lg">Et ole vielä tehnyt tilauksia.</p>
          <Link href="/products" className={cn(buttonVariants({ size: "lg", className: "mt-4" }))}>
            Katso tuotteet
          </Link>
        </div>
      )}

      {hydrated && orders.length > 0 && (
        <ul className="mt-8 max-w-3xl space-y-4">
          {orders.map((order) => (
            <li key={order.id} className="rounded-[2rem] bg-card p-5 text-card-foreground md:p-8">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-b pb-3">
                <h2 className="text-2xl">{order.id}</h2>
                <p>
                  {new Date(order.createdAt).toLocaleDateString("fi-FI")}, <span className="text-success">maksettu</span>
                </p>
              </div>
              <OrderDetails order={order} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
