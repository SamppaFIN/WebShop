"use client"

import { Plus } from "lucide-react"
import { useCartStore } from "@/store/cartStore"
import { useUIStore } from "@/store/uiStore"
import type { Product } from "@/types"

export function QuickAddButton({ product }: { product: Product }) {
  const addItem = useCartStore((s) => s.addItem)
  const openCart = useUIStore((s) => s.openCart)

  return (
    <button
      type="button"
      aria-label={`Lisää koriin: ${product.title}`}
      onClick={() => {
        addItem(product.id)
        openCart()
      }}
      className="absolute right-2 bottom-2 flex size-10 md:right-3 md:bottom-3 md:size-11 cursor-pointer items-center justify-center rounded-full bg-white text-[#12181b] transition-colors hover:bg-primary hover:text-primary-foreground"
    >
      <Plus className="size-5" aria-hidden />
    </button>
  )
}
