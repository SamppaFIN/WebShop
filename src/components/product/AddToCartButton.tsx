"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { QuantityStepper } from "@/components/product/QuantityStepper"
import { useCartStore } from "@/store/cartStore"
import { useUIStore } from "@/store/uiStore"
import type { Product } from "@/types"

export function AddToCartButton({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1)
  const inCart = useCartStore((s) => s.items.find((i) => i.productId === product.id)?.quantity ?? 0)
  const addItem = useCartStore((s) => s.addItem)
  const openCart = useUIStore((s) => s.openCart)
  const remaining = product.inventoryCount - inCart

  if (!product.available) {
    return (
      <Button size="lg" className="w-full" disabled>
        Loppu varastosta
      </Button>
    )
  }

  if (remaining <= 0) {
    return (
      <Button size="lg" variant="outline" className="w-full" onClick={openCart}>
        Kaikki kappaleet ovat korissasi
      </Button>
    )
  }

  const selected = Math.min(quantity, remaining)

  return (
    <div className="flex gap-3">
      <QuantityStepper label={product.title} value={selected} max={remaining} onChange={setQuantity} className="h-12" />
      <Button
        size="lg"
        className="flex-1"
        onClick={() => {
          addItem(product.id, selected)
          setQuantity(1)
          openCart()
        }}
      >
        Lisää koriin
      </Button>
    </div>
  )
}
