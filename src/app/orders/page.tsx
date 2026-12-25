"use client"

import Link from "next/link"
import { OrderDetails } from "@/components/checkout/OrderDetails"
import { buttonVariants } from "@/components/ui/button"
import { useHydrated } from "@/lib/useHydrated"
import { useOrderStore } from "@/store/orderStore"
import { cn } from "@/lib/utils"

export default function OrdersPage() {
  const hydrated = useHydrated()
  const orders = useOrderStore((s) => s.orders)

  return (
    <div className="page-x min-h-[70vh] py-8 md:py-12">
      <h1 className="text-4xl md:text-5xl">Omat tilaukset</h1>
      <p className="mt-3 text-lg text-muted-foreground">Tällä selaimella tehdyt testitilaukset.</p>

      {hydrated && orders.length === 0 && (
        <div className="mt-8">
          <p className="text-lg">Et ole vielä tehnyt tilauksia.</p>
          <Link href="/products" className={cn(buttonVariants({ size: "lg", className: "mt-4" }))}>
            Katso tuotteet
          </Link>
        </div>
      )}

      {hydrated && (
        <ul className="mt-10 max-w-2xl space-y-12">
          {orders.map((order) => (
            <li key={order.id}>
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
